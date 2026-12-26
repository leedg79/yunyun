# 화면 점검: python3 tests/e2e.py <교재 zip> [캡처 폴더]
import sys,datetime,threading,http.server,functools,random,re,shutil,tempfile,subprocess
from playwright.sync_api import sync_playwright
ZIP=sys.argv[1];OUT=sys.argv[2] if len(sys.argv)>2 else None
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
DIR=tempfile.mkdtemp()+'/app';shutil.copytree('.',DIR,ignore=shutil.ignore_patterns('.git','tests'))
srv=http.server.ThreadingHTTPServer(('localhost',0),functools.partial(H,directory=DIR));threading.Thread(target=srv.serve_forever,daemon=True).start()
URL=f'http://localhost:{srv.server_port}/';errs=[];random.seed(3)
def shot(p,n):
    if OUT:p.screenshot(path=f'{OUT}/{n}.png')
def fits(p,n):
    r=p.evaluate("""()=>{const a=document.getElementById('app').getBoundingClientRect(),o=[];for(const e of document.querySelectorAll('#view *')){if(e.closest('.scroll')&&!e.matches('.scroll'))continue;const r=e.getBoundingClientRect();if(!r.width||!r.height||e.closest('svg'))continue;if(r.left<a.left-1||r.top<a.top-1||r.right>a.right+1||r.bottom>a.bottom+1)o.push(e.tagName+'.'+e.className+' '+(e.textContent||'').slice(0,20));if(e.matches('button,h1,b,.word,.mean')&&e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline'&&!e.matches('.mk'))o.push('넘침 '+e.className+' '+e.textContent.slice(0,24))}
    const f=document.querySelector('#view .foot, #view .opts, #view .pad'),k=document.querySelector('#view .ask>*:first-child');return o.slice(0,6)}""")
    if r:errs.append((n,r));print('  화면 벗어남',n,r)
KIND={'뜻 고르기':'mean','듣고 단어 고르기':'listen','듣고 뜻 고르기':'hear','뜻 보고 단어 고르기':'word','예문에 맞는 단어 고르기':'cloze','빈칸 채우기':'blank','철자 쓰기':'spell'};cur={}
def kind(p):
    p.wait_for_selector('.ask .muted');return KIND[p.inner_text('.ask .muted >> nth=0').split(',')[0].strip()]
def answer(p,right=True):
    """무작위로 답하고 정답 화면이 맞는지 확인"""
    if p.query_selector('.opts'):p.locator('.opt').nth(random.randrange(4)).click()
    elif p.query_selector('.pen'):p.fill('.pen','wrong word');p.click('.foot .go')
    else:
        w=p.evaluate("""async()=>{const s=await import('./js/core/store.js');const m=document.querySelector('.ask .mean');const n=document.querySelectorAll('.slots span');const w=s.book.words.find(x=>m.textContent.endsWith(x.mean)&&x.word.length===n.length&&[...n].every((e,i)=>e.classList.contains('in')||e.textContent===x.word[i]));return [...n].map((e,i)=>e.classList.contains('in')?w.word[i].toLowerCase():null).filter(Boolean)}""")
        for c in w:p.click(f'.pad button:text-is("{c if right else "x"}")')
        p.click('.pad .ok')
    p.wait_for_selector('.ans');return p.query_selector('.res.good') is not None
def nxt(p):p.click('.ans ~ .foot .go')
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    c=b.new_context(viewport={'width':1180,'height':820},device_scale_factor=1,has_touch=True,timezone_id='Asia/Seoul',locale='ko-KR');c.add_init_script("window.__n=0;const pl=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(!/^blob/.test(this.src)||this.__u)window.__n++;else{this.__u=1}return pl.call(this)};window.__say='castle';class R{start(){setTimeout(()=>{if(window.__say===null)return this.onerror({error:'service-not-allowed'});this.onspeechstart?.();this.onresult({results:[[{transcript:window.__say}]]})},80)}abort(){}};window.webkitSpeechRecognition=R;delete window.SpeechRecognition;Object.defineProperty(window,'SpeechRecognition',{value:undefined})");p=c.new_page()
    p.on('pageerror',lambda e:(errs.append(('오류',str(e))),print('PAGEERROR',e)));p.on('console',lambda m:(errs.append(('콘솔',m.text)),print('CONSOLE',m.text)) if m.type=='error' else None)
    D=datetime.datetime(2026,12,28,16,0)
    def setday(n):p.clock.set_fixed_time(D+datetime.timedelta(days=n));p.goto(URL);p.wait_for_selector('.home,.center')
    setday(0);shot(p,'01-setup')
    with p.expect_file_chooser() as f:p.click('.go')
    f.value.set_files(ZIP);p.wait_for_selector('.dlg',timeout=60000);shot(p,'02-first');p.click('.dlg .sub');fits(p,'home0')
    snd=p.evaluate("async()=>{const s=await import('./js/core/store.js');const a=await s.clip(1706,'s'),b=await s.clip(1,'w');const c=new AudioContext();return [a.size,b.size,(await c.decodeAudioData(await a.arrayBuffer())).duration]}");print('음원',snd);assert snd[2]>1
    # 1일째: 학습 3묶음
    p.click('[data-go=learn]');sent=0
    for bundle in range(3):
        for _ in range(80):
            p.wait_for_selector('.foot,.opts,.pad,.chips')
            if p.query_selector('.chips'):break
            t=p.inner_text('.bar .muted')
            if bundle==0:
                n={'아는':'03-sift','보고':'04-show','떠올':'05-flip','바로':'06-quiz'}[t[:2]]
                if n not in globals():globals()[n]=1;p.wait_for_timeout(150);shot(p,n);fits(p,n)
            if '바로' in t:answer(p);nxt(p);p.wait_for_timeout(30)
            elif '아는' in t and bundle==0 and not sent:sent=1;p.click('.foot .sub');answer(p);nxt(p);p.wait_for_timeout(40)
            else:p.click('.foot .go');p.wait_for_timeout(30)
        shot(p,'07-learned');fits(p,'learned')
        if bundle<2:p.click('.foot .go,.center .go')
    st=lambda e:p.evaluate("async(e)=>{const s=await import('./js/core/store.js');const S=s.S,book=s.book;return eval(e)}",e)
    print('배운 수',st("[S.daily[Object.keys(S.daily)[0]].nw,S.daily[Object.keys(S.daily)[0]].kn]"));assert st("Object.values(S.daily)[0].nw")==15
    p.click('.center .go,.center .sub');p.wait_for_selector('.home');fits(p,'home1')
    # 진도 표시: C까지
    p.click('.ib:has-text("배운 진도")');p.click('.lets button:text-is("C")');shot(p,'08-progress');fits(p,'progress');p.click('.mk:text-is("cycling")');shot(p,'09-mark');p.click('.dlg .go');p.wait_for_timeout(200);print('표시',st("Object.values(S.words).filter(r=>r.st==='M').length"));p.click('.bar .ib')
    # 2~9일째
    seen=set();tot={};snds=[]
    for dd in (1,2,4,7):
        setday(dd);p.wait_for_timeout(100)
        for rd in range(4):
            if not p.query_selector('[data-go=check].next'):break
            p.click('[data-go=check]')
            prev='';ws=[]
            while True:
                p.wait_for_selector('.ask,.score,.dlg')
                if p.query_selector('.dlg'):shot(p,'12-relearn');p.click('.dlg .sub');continue
                if p.query_selector('.score'):break
                k=kind(p);assert k!=prev or k in('blank','spell'),('같은 종류 연속',k);prev=k;tot[k]=tot.get(k,0)+1
                p.wait_for_timeout(60 if len(snds)<120 else 0);n0=p.evaluate('__n')
                if k not in seen:p.wait_for_timeout(120);shot(p,'10-'+k);fits(p,k)
                ok=answer(p,random.random()>.25);w=p.inner_text('.ans .word');ws.append(w)
                if k not in seen:shot(p,'11-'+k+'-ans');fits(p,k+'-ans');seen.add(k)
                p.wait_for_timeout(110);d=p.evaluate('__n')-n0;snds.append((k,ok,d));nxt(p);p.wait_for_timeout(40);assert not p.query_selector('.ans') or p.query_selector('.dlg'),(k,ok,w)
            assert len(set(ws))==len(ws),'한 회에 같은 단어 반복'
            shot(p,'13-score');fits(p,'score');p.click('.bar .ib');p.wait_for_selector('.home')
        p.click('[data-go=review]')
        for _ in range(90):
            p.wait_for_selector('.foot,.opts,.center')
            if p.query_selector('.center'):break
            k='cmp' if p.query_selector('.cmp') else 'pick' if p.query_selector('.opts') else None
            if k and (k not in seen or k=='cmp'):p.wait_for_timeout(60);shot(p,'14-'+k+(str(dd) if k=='cmp' else ''));fits(p,k);seen.add(k)
            if p.query_selector('.opts') and not p.query_selector('.foot'):p.click('.opt')
            p.click('.foot .go');p.wait_for_timeout(15)
        p.click('.bar .ib');p.wait_for_selector('.home')
        print(dd,'일째',st("({...Object.values(S.daily).at(-1)})"),p.inner_text('.steps').replace('\n',' '))
    print('본 문제 종류',seen);assert set(KIND.values())|{'cmp'}<=seen;print('종류별 문제 수',tot)
    sn=[x for x in snds[1:120]];q={(k in('listen','hear'),o):{d for k2,o2,d in sn if (k2 in('listen','hear'))==(k in('listen','hear')) and o2==o} for k,o,_ in sn};print('자동 발음 수 (듣기 문제, 맞힘)',q);assert q[(False,True)]=={0} and q[(False,False)]=={1} and max(q[(True,True)])<=1
    # 말해 보기·펜 입력
    p.click('.step.book');p.click('.bar .ib')
    r_=p.evaluate('''async()=>{const q=await import('./js/screens/question.js'),s=await import('./js/core/store.js'),z=await import('./js/core/quiz.js');const w=s.book.byK.get('castle');s.S.settings.input='pen';const b=document.createElement('div');b.style.cssText='flex:1;min-height:0;display:flex;flex-direction:column;gap:.5rem';b.id='tb';const v=document.querySelector('#view');v.replaceChildren(b);window.__r=q.askQ(b,z.makeQ(w,'spell',s.book));return document.querySelector('.pen').getAttribute('autocorrect')}''');assert r_=='off'
    shot(p,'25-pen-empty');p.fill('.pen','cas tle');shot(p,'25-pen');fits(p,'pen');p.click('.foot .go');p.wait_for_selector('.res.good');p.click('.say:has-text("말해 보기")');p.wait_for_selector('.heard.good');shot(p,'26-say');fits(p,'say');p.evaluate("window.__say='cattle'");p.click('.say:has-text("말해 보기")');p.wait_for_function("document.querySelector('.heard').textContent.startsWith('cattle')");p.evaluate("window.__say=null");p.click('.say:has-text("말해 보기")');p.wait_for_selector('.say:has-text("녹음해서 비교")',timeout=15000);print('펜·말해 보기·대체 전환 정상')
    p.evaluate("async()=>{const q=await import('./js/screens/question.js'),s=await import('./js/core/store.js'),z=await import('./js/core/quiz.js');q.askQ(document.querySelector('#tb'),z.makeQ(s.book.byK.get('quiet'),'blank',s.book))}");shot(p,'27-pen-blank');fits(p,'pen-blank');p.click('.sub:has-text("글자판")');p.wait_for_selector('.pad');fits(p,'pad');p.evaluate("async()=>{const s=await import('./js/core/store.js');await s.save()}");p.goto(URL);p.wait_for_selector('.home')
    # 그래프에 시간이 있는 상태로 홈
    p.evaluate("async()=>{const s=await import('./js/core/store.js');let i=0;for(const d of Object.values(s.S.daily)){d.learn=300+i*97%400;d.review=180+i*61%260;i++}await s.save()}");p.goto(URL);p.wait_for_selector('.home');shot(p,'15-home');fits(p,'home')
    p.click('.index .tab');shot(p,'16-letter');p.click('.dlg .sub');p.click('.stat');shot(p,'17-history');fits(p,'history');p.click('.bar .ib')
    p.click('.step.book');p.wait_for_timeout(150);shot(p,'18-wordbook');fits(p,'wordbook');p.click('.ib:has-text("뜻 가리기")');p.click('.lets button:text-is("S")');shot(p,'19-wordbook-hide');p.mouse.move(700,200);p.mouse.down();p.mouse.move(400,205);p.mouse.up();p.wait_for_timeout(80);a=p.inner_text('.wb .word >> nth=0');p.click('.ib:has-text("뜻 가리기")')
    before=st("[S.wb[book.id],book.words.find(w=>!S.words[w.k]).word]");p.goto(URL);p.wait_for_selector('.home');p.click('.step.book');assert p.inner_text('.wb .word >> nth=0')==a,'단어장 위치';print('단어장 위치 유지',a,before);p.click('.bar .ib')
    p.click('.ib[aria-label=설정]');shot(p,'20-settings');fits(p,'settings')
    with p.expect_download() as dl:p.click('.ib:has-text("파일로 저장")')
    dl.value.save_as('/tmp/bk.json');nw=st("Object.keys(S.words).length")
    p.click('.ib:has-text("모두 지우기")');p.click('.dlg .sub');p.wait_for_selector('.home');assert st("Object.keys(S.words).length")==0;p.click('.ib[aria-label=설정]')
    with p.expect_file_chooser() as f:p.click('.ib:text-is("불러오기")')
    f.value.set_files('/tmp/bk.json');p.click('.dlg .go');p.wait_for_selector('.home');assert st("Object.keys(S.words).length")==nw;print('백업·복원',nw)
    # 세로로 들어도 가로
    p.set_viewport_size({'width':390,'height':844});p.wait_for_timeout(300);shot(p,'21-portrait');fits(p,'portrait');bx=p.evaluate("(()=>{const a=document.getElementById('app');return [a.offsetWidth,a.offsetHeight]})()");assert bx==[844,390],bx
    p.click('.step.book');p.wait_for_timeout(100);shot(p,'22-portrait-wb');p.click('.bar .ib')
    for n,(w,h) in {'iphone':(844,390),'se':(667,375),'mini':(1133,744)}.items():
        p.set_viewport_size({'width':w,'height':h});p.wait_for_timeout(300);p.goto(URL);p.wait_for_selector('.home');shot(p,'23-'+n);fits(p,n);p.click('.step.book');p.wait_for_timeout(100);shot(p,'24-'+n);fits(p,n+'-wb');print(n,'카드',len(p.query_selector_all('.wc')));p.click('.bar .ib')
        for ty in KIND.values():
            p.evaluate("async(t)=>{const q=await import('./js/screens/question.js'),s=await import('./js/core/store.js'),z=await import('./js/core/quiz.js');const b=document.createElement('div');b.style.cssText='flex:1;min-height:0;display:flex;flex-direction:column;gap:.5rem';const v=document.querySelector('#view');v.replaceChildren(b);q.askQ(b,z.makeQ(s.book.byK.get('experiment'),t,s.book))}",ty);fits(p,n+'-'+ty)
        shot(p,'28-'+n+'-spell');p.click('.pad button:text-is("모르겠어요")');p.wait_for_selector('.ans');shot(p,'29-'+n+'-ans');fits(p,n+'-ans')
        for lw in ('department store','refrigerator','communication','hippopotamus'):
            p.evaluate("async(k)=>{const q=await import('./js/screens/question.js'),s=await import('./js/core/store.js');q.answerView(document.querySelector('#view>div'),s.book.byK.get(k),{ok:false,mine:'x'})}",lw);fits(p,n+'-'+lw)
    # 새로 고침 버튼
    p.set_viewport_size({'width':1180,'height':820});p.goto(URL);p.evaluate("navigator.serviceWorker.ready.then(()=>1)");p.reload();p.wait_for_selector('.home');p.click('.rf');p.wait_for_selector('.toast:has-text("최신 버전")');n0=st("Object.keys(S.words).length")
    f_=DIR+'/js/version.js';open(f_,'w').write("export const VERSION = '9.9.9';\n");subprocess.run(['node','tools/build-sw.mjs'],cwd=DIR,check=True);p.goto(URL);p.wait_for_selector('.rf.new');p.wait_for_timeout(1500);shot(p,'30-refresh')
    with p.expect_navigation(timeout=30000):p.click('.rf')
    p.wait_for_selector('.home');p.wait_for_timeout(300);p.click('.rf');p.wait_for_selector('.toast:has-text("9.9.9")');assert st("Object.keys(S.words).length")==n0;open(f_,'w').write("export const VERSION = '9.9.10';\n");subprocess.run(['node','tools/build-sw.mjs'],cwd=DIR,check=True)
    with p.expect_navigation(timeout=30000):p.click('.rf')
    p.wait_for_selector('.home');p.wait_for_timeout(300);p.click('.rf');p.wait_for_selector('.toast:has-text("9.9.10")');print('새로 고침: 새 버전 적용, 기록 유지',n0)
    # 오프라인
    c.set_offline(True);srv.shutdown();p.reload();p.wait_for_selector('.home');print('오프라인 열림');b.close()
print('문제',len(errs),errs[:10]);sys.exit(1 if errs else 0)
