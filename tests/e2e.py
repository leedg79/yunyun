# 화면 점검: python3 tests/e2e.py <교재 zip> [캡처 폴더]
import sys,datetime,threading,http.server,functools,random,re,shutil,tempfile,subprocess
from playwright.sync_api import sync_playwright
ZIP=sys.argv[1];OUT=sys.argv[2] if len(sys.argv)>2 else None
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
DIR=tempfile.mkdtemp()+'/app';shutil.copytree('.',DIR,ignore=shutil.ignore_patterns('.git','tests'))
# 점검용 사본에서만 지금 문제의 정답 자리를 알 수 있게 함
_f=DIR+'/js/screens/question.js';_s=open(_f).read();assert '  const { w } = q, T' in _s;open(_f,'w').write(_s.replace('  const { w } = q, T','  window.__q = q; const { w } = q, T',1))
srv=http.server.ThreadingHTTPServer(('localhost',0),functools.partial(H,directory=DIR));threading.Thread(target=srv.serve_forever,daemon=True).start()
URL=f'http://localhost:{srv.server_port}/';errs=[];random.seed(3)
def shot(p,n):
    if OUT:p.screenshot(path=f'{OUT}/{n}.png')
def fits(p,n):
    r=p.evaluate("""()=>{const a=document.getElementById('app').getBoundingClientRect(),o=[];for(const e of document.querySelectorAll('#view *')){if(e.closest('.scroll')&&!e.matches('.scroll'))continue;const r=e.getBoundingClientRect();if(!r.width||!r.height||e.closest('svg'))continue;if(r.left<a.left-1||r.top<a.top-1||r.right>a.right+1||r.bottom>a.bottom+1)o.push(e.tagName+'.'+e.className+' '+(e.textContent||'').slice(0,20));if(e.matches('button,h1,b,.word,.mean')&&e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline'&&!e.matches('.mk'))o.push('넘침 '+e.className+' '+e.textContent.slice(0,24))}
    const f=document.querySelector('#view .foot, #view .opts, #view .pad'),k=document.querySelector('#view .ask>*:first-child');return o.slice(0,6)}""")
    if not r:r=p.evaluate("""()=>{const o=[];for(const [a,b] of [['.ring','.gauge>p'],['.ring .in>b','.ring .in>span']]){const x=document.querySelector(a)?.getBoundingClientRect(),y=document.querySelector(b)?.getBoundingClientRect();if(x&&y&&x.right>y.left+1&&x.left<y.right-1&&x.bottom>y.top+1&&x.top<y.bottom-1)o.push('겹침 '+a+' '+b)}for(const w of document.querySelectorAll('.home .wrow')){const r=w.getBoundingClientRect();for(const c of w.children){const q=c.getBoundingClientRect();if(q.right>r.right+1)o.push('칸 넘침 '+w.textContent)}}return o}""")
    if r:errs.append((n,r));print('  화면 벗어남',n,r)
def op(p,path=''):
    p.goto(URL+path);p.click('[data-kid="0"]');p.click('[data-go=home]');p.wait_for_selector('.home,.center')
KIND={'뜻 고르기':'mean','듣고 단어 고르기':'listen','듣고 뜻 고르기':'hear','뜻 보고 단어 고르기':'word','예문에 맞는 단어 고르기':'cloze','빈칸 채우기':'blank','철자 쓰기':'spell'};cur={}
def kind(p):
    p.wait_for_selector('.ask .muted');return KIND[p.inner_text('.ask .muted >> nth=0').split(',')[0].strip()]
def answer(p,right=True):
    """무작위로 답하고 정답 화면이 맞는지 확인"""
    if p.query_selector('.opts'):p.locator('.opt').nth(p.evaluate('(r)=>{const i=__q.options.indexOf(__q.w);return r?i:(i+1)%__q.options.length}',right)).click()
    elif p.query_selector('.pen'):p.fill('.pen','wrong word');p.click('.foot .go')
    else:
        w=p.evaluate("""async()=>{const s=await import('./js/core/store.js');const m=document.querySelector('.ask .mean');const n=document.querySelectorAll('.slots span');const w=s.book.words.find(x=>m.textContent.endsWith(x.mean)&&x.word.length===n.length&&[...n].every((e,i)=>e.classList.contains('in')||e.textContent===x.word[i]));return [...n].map((e,i)=>e.classList.contains('in')?w.word[i].toLowerCase():null).filter(Boolean)}""")
        for c in w:p.click(f'.pad button:text-is("{c if right else "x"}")')
        p.click('.pad .ok')
    p.wait_for_selector('.ans');return p.query_selector('.res.good') is not None
def nxt(p):p.click('.ans ~ .foot .go')
def pct(p):return int(p.inner_text('.mini b')[:-1])
def study(p,tag,limit=None):
    """학습하기를 끝까지(또는 limit번) 진행. 게이지가 줄지 않는지 봄"""
    log=[];last=pct(p);shots=globals().setdefault('SH',set())
    def sh(n):
        if n not in shots:p.wait_for_timeout(120);shot(p,'04-'+n);fits(p,tag+'-'+n);shots.add(n)
    for _ in range(400):
        if limit and len(log)>=limit:break
        p.wait_for_selector('.foot,.opts,.pad,.center')
        if p.query_selector('.center'):break
        if p.query_selector('.study:not(.ans)'):sh('intro'+tag[:2]);log.append('intro');p.click('.foot .go');p.wait_for_timeout(15);continue
        t=p.inner_text('.ask .muted >> nth=0').split(',')[0].strip()
        if t=='소리 내어 말하기':
            sh('speak'+tag[:2]);assert p.is_disabled('.foot .go');p.click('.ask .say:has(svg) >> nth=1');p.wait_for_selector('.foot .go:not([disabled])');log.append('speak');p.click('.foot .go')
        elif t=='예문 완성하기':
            ok=random.random()>.12;ws=p.evaluate("async()=>{const s=await import('./js/core/store.js'),q=await import('./js/core/quiz.js');const m=document.querySelector('.ask .mean').textContent,pool=[...document.querySelectorAll('.pool .tok')].map(x=>x.textContent).sort().join();return s.book.words.filter(w=>w.exKo===m).map(w=>q.orderTokens(w)).find(o=>o&&[...o.tokens].sort().join()===pool).tokens}")
            if len(set(ws))<2:ok=True
            sh('order'+tag[:2])
            for x in (ws if ok else ws[::-1]):p.locator('.pool .tok:not(.used)').filter(has_text=re.compile('^'+re.escape(x)+'$')).first.click()
            if ok:sh('order-full'+tag[:2])
            p.click('.foot .go');p.wait_for_selector('.ans');log.append('order');r=p.query_selector('.res.good') is not None;assert r==ok or not ok,(ws,ok);nxt(p)
        else:
            k=KIND[t];sh(k+tag[:2]);answer(p,random.random()>.12);sh(k+'-ans'+tag[:2]);log.append(k);nxt(p)
        p.wait_for_timeout(25);n=pct(p) if p.query_selector('.mini b') else last;assert n>=last,('게이지가 줄어듦',last,n);last=n
    else:raise Exception('학습이 끝나지 않음')
    return log
INIT="window.__n=0;const pl=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(!/^blob/.test(this.src)||this.__u)window.__n++;else{this.__u=1}return pl.call(this)};window.__say='castle';class R{start(){setTimeout(()=>{if(window.__say===null)return this.onerror({error:'service-not-allowed'});this.onspeechstart?.();this.onresult({results:[[{transcript:window.__say}]]})},80)}abort(){}};window.webkitSpeechRecognition=R;delete window.SpeechRecognition;Object.defineProperty(window,'SpeechRecognition',{value:undefined})"
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    c=b.new_context(viewport={'width':1180,'height':820},device_scale_factor=1,has_touch=True,timezone_id='Asia/Seoul',locale='ko-KR');c.add_init_script(INIT);p=c.new_page()
    p.on('pageerror',lambda e:(errs.append(('오류',str(e))),print('PAGEERROR',e)));p.on('console',lambda m:(errs.append(('콘솔',m.text)),print('CONSOLE',m.text)) if m.type=='error' else None)
    D=datetime.datetime(2026,12,28,16,0)
    def setday(n):p.clock.set_fixed_time(D+datetime.timedelta(days=n));op(p)
    setday(0);shot(p,'01-setup')
    with p.expect_file_chooser() as f:p.click('.go')
    f.value.set_files(ZIP);p.wait_for_selector('.dlg',timeout=60000);shot(p,'02-first');p.click('.dlg .sub');fits(p,'home0')
    snd=p.evaluate("async()=>{const s=await import('./js/core/store.js');const a=await s.clip(1706,'s'),b=await s.clip(1,'w');const c=new AudioContext();return [a.size,b.size,(await c.decodeAudioData(await a.arrayBuffer())).duration]}");print('음원',snd);assert snd[2]>1
    st=lambda e:p.evaluate("async(e)=>{const s=await import('./js/core/store.js');const S=s.S,book=s.book;return eval(e)}",e)
    # 1일째: 순환 학습 15개
    p.click('[data-go=learn]');log=study(p,'day1');cats=[x for x in log if x!='intro'];print('학습 횟수',len(cats),{k:cats.count(k) for k in set(cats)},'새 단어 카드',log.count('intro'))
    assert log.count('intro')==15 and {'speak','order','spell','blank'}<=set(cats);shot(p,'07-learned');fits(p,'learned');assert not re.search('알아요|처음 봐요|떠올렸어요|생각이 안',p.inner_text('body'))
    d=st("Object.values(S.daily)[0]");print('첫날',d,p.inner_text('.mini b'));assert d['nw']==15 and p.inner_text('.mini b')=='100%'
    p.click('.sub:has-text("내 문장 쓰기")');p.fill('.sent','You like it');p.click('.sentrow .go');p.wait_for_selector('.toast:has-text("넣어서")');w=p.inner_text('.mw');p.fill('.sent',f'This is {w.split(",")[0]} for me.');shot(p,'31-sentence');fits(p,'mine');p.click('.sentrow .go');assert st("S.mine.length")==1;p.click('.ib:has-text("쓴 문장")');shot(p,'32-mine');fits(p,'mine-list');p.click('.bar .ib');p.click('.bar .ib')
    # 한 묶음 더: 두 문제만 풀고 나갔다가 이어서
    p.click('[data-go=learn]');p.click('.sub:has-text("한 묶음 더")');study(p,'extra',9);p.click('.bar .ib');p.wait_for_selector('.home');shot(p,'33-home-extra');fits(p,'home-extra');act=st("S.act");assert len(act)==5 and sum(sum(x) for x in act.values())>0;op(p);p.wait_for_selector('.home');assert st("S.act")==act
    p.click('[data-go=learn]');p.click('.mini');shot(p,'34-list');fits(p,'list');assert p.locator('.dlg .wrow').count()==20;p.click('.dlg .go');lg=study(p,'extra2');assert 'intro' not in lg;assert st("Object.values(S.daily)[0].nw")==20;p.click('.bar .ib');p.wait_for_selector('.home');assert '+5개' in p.inner_text('.ring');shot(p,'35-home-100');fits(p,'home1')
    # 안내 문구가 떠 있어도 버튼이 눌리는지
    p.evaluate("import('./js/ui.js').then(u=>u.toast('안내 문구'))");p.wait_for_selector('.toast');p.click('.step.book',timeout=1500);p.wait_for_selector('.wb');p.click('.bar .ib')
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
        nwr=st("Object.values(S.words).filter(r=>r.wr).length");p.click('[data-go=review]');rr=0
        while True:
            for _ in range(200):
                p.wait_for_selector('.foot,.opts,.pad,.center')
                if p.query_selector('.center'):break
                k='cmp' if p.query_selector('.cmp') else None
                if k:p.wait_for_timeout(60);shot(p,'14-cmp'+str(dd));fits(p,k);seen.add(k);p.click('.foot .go');continue
                if p.query_selector('.ask'):p.wait_for_timeout(20);answer(p,random.random()>.15);nxt(p)
                else:p.click('.foot .go')
            fits(p,'review-end');shot(p,'14-end');rr+=1;x=p.query_selector('.center .go:has-text("한 묶음 더")')
            if x and rr<12:x.click()
            else:break
        assert st("Object.values(S.words).filter(r=>r.wr).length")==0,'복습 뒤 남은 틀린 단어'
        p.click('.bar .ib');p.wait_for_selector('.home');pc=p.inner_text('.ring b');print('  복습 묶음',rr,'틀렸던 단어',nwr,'진도',pc)
        print(dd,'일째',st("({...Object.values(S.daily).at(-1)})"),p.inner_text('.steps').replace('\n',' '))
    print('본 문제 종류',seen);assert set(KIND.values())|{'cmp'}<=seen;print('종류별 문제 수',tot)
    sn=[x for x in snds[1:120]];q={(k in('listen','hear'),o):{d for k2,o2,d in sn if (k2 in('listen','hear'))==(k in('listen','hear')) and o2==o} for k,o,_ in sn};print('자동 발음 수 (듣기 문제, 맞힘)',q);assert q[(False,True)]=={0} and q[(False,False)]=={1} and max(q[(True,True)])<=1
    # 말해 보기·펜 입력
    p.click('.step.book');p.click('.bar .ib')
    r_=p.evaluate('''async()=>{const q=await import('./js/screens/question.js'),s=await import('./js/core/store.js'),z=await import('./js/core/quiz.js');const w=s.book.byK.get('castle');s.S.settings.input='pen';const b=document.createElement('div');b.style.cssText='flex:1;min-height:0;display:flex;flex-direction:column;gap:.5rem';b.id='tb';const v=document.querySelector('#view');v.replaceChildren(b);window.__r=q.askQ(b,z.makeQ(w,'spell',s.book));return document.querySelector('.pen').getAttribute('autocorrect')}''');assert r_=='off'
    shot(p,'25-pen-empty');p.fill('.pen','cas tle');shot(p,'25-pen');fits(p,'pen');p.click('.foot .go');p.wait_for_selector('.res.good');p.click('.say:has-text("말해 보기")');p.wait_for_selector('.heard.good');shot(p,'26-say');fits(p,'say');p.evaluate("window.__say='cattle'");p.click('.say:has-text("말해 보기")');p.wait_for_function("document.querySelector('.heard').textContent.startsWith('cattle')");p.evaluate("window.__say=null");p.click('.say:has-text("말해 보기")');p.wait_for_selector('.say:has-text("녹음해서 비교")',timeout=15000);p.click('.dlg .go') if p.query_selector('.dlg') else None;print('펜·말해 보기·대체 전환 정상')
    p.evaluate("async()=>{const q=await import('./js/screens/question.js'),s=await import('./js/core/store.js'),z=await import('./js/core/quiz.js');q.askQ(document.querySelector('#tb'),z.makeQ(s.book.byK.get('quiet'),'blank',s.book))}");shot(p,'27-pen-blank');fits(p,'pen-blank');p.click('.sub:has-text("글자판")');p.wait_for_selector('.pad');fits(p,'pad');p.evaluate("async()=>{const s=await import('./js/core/store.js');await s.save()}");op(p);p.wait_for_selector('.home')
    # 그래프에 시간이 있는 상태로 홈
    p.evaluate("async()=>{const s=await import('./js/core/store.js');let i=0;for(const d of Object.values(s.S.daily)){d.learn=300+i*97%400;d.review=180+i*61%260;i++}await s.save()}");op(p);p.wait_for_selector('.home');shot(p,'15-home');fits(p,'home')
    p.click('.index .tab');shot(p,'16-letter');p.click('.dlg .sub');p.click('.ib:has-text("지난 기록")');shot(p,'17-history');fits(p,'history');p.click('.bar .ib')
    p.click('.step.book');p.wait_for_timeout(150);shot(p,'18-wordbook');fits(p,'wordbook');p.click('.ib:has-text("뜻 가리기")');p.click('.lets button:text-is("S")');shot(p,'19-wordbook-hide');p.mouse.move(700,200);p.mouse.down();p.mouse.move(400,205);p.mouse.up();p.wait_for_timeout(80);a=p.inner_text('.wb .word >> nth=0');p.click('.ib:has-text("뜻 가리기")')
    before=st("[S.wb[book.id],book.words.find(w=>!S.words[w.k]).word]");op(p);p.wait_for_selector('.home');p.click('.step.book');assert p.inner_text('.wb .word >> nth=0')==a,'단어장 위치';print('단어장 위치 유지',a,before);p.click('.bar .ib')
    p.click('.ib[aria-label=설정]');shot(p,'20-settings');fits(p,'settings')
    with p.expect_download() as dl:p.click('.ib:has-text("파일로 저장")')
    dl.value.save_as('/tmp/bk.json');nw=st("Object.keys(S.words).length")
    p.click('.ib:has-text("모두 지우기")');p.click('.dlg .sub');p.wait_for_selector('.tops.three');p.click('[data-go=home]');p.wait_for_selector('.home');assert st("Object.keys(S.words).length")==0;p.click('.ib[aria-label=설정]')
    with p.expect_file_chooser() as f:p.click('.ib:text-is("불러오기")')
    f.value.set_files('/tmp/bk.json');p.click('.dlg .go');p.wait_for_selector('.tops.three');p.click('[data-go=home]');p.wait_for_selector('.home');assert st("Object.keys(S.words).length")==nw;print('백업·복원',nw)
    # 세로로 들면 안내만, 다시 가로로 돌리면 모든 버튼이 눌림
    HIT="()=>[...document.querySelectorAll('#view button:not([disabled])')].filter(b=>{const r=b.getBoundingClientRect();if(!r.width||b.closest('.scroll'))return false;const e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !(e===b||b.contains(e))}).map(b=>b.className)"
    p.set_viewport_size({'width':820,'height':1180});p.wait_for_timeout(200);assert p.is_visible('#turn') and not p.is_visible('.home');shot(p,'21-portrait')
    for w,h in ((1180,820),(820,1180),(1180,820)):p.set_viewport_size({'width':w,'height':h})
    p.wait_for_timeout(200);assert not p.is_visible('#turn');x=p.evaluate(HIT);assert not x,('안 눌리는 버튼',x);print('화면을 돌린 뒤 안 눌리는 버튼 0')
    for n,(w,h) in {'iphone':(844,390),'se':(667,375),'mini':(1133,744)}.items():
        p.set_viewport_size({'width':w,'height':h});p.wait_for_timeout(300);op(p);p.wait_for_selector('.home');assert not p.evaluate(HIT),n;shot(p,'23-'+n);fits(p,n);p.click('.step.book');p.wait_for_timeout(100);shot(p,'24-'+n);fits(p,n+'-wb');print(n,'카드',len(p.query_selector_all('.wc')));p.click('.bar .ib')
        for ty in KIND.values():
            p.evaluate("async(t)=>{const q=await import('./js/screens/question.js'),s=await import('./js/core/store.js'),z=await import('./js/core/quiz.js');const b=document.createElement('div');b.style.cssText='flex:1;min-height:0;display:flex;flex-direction:column;gap:.5rem';const v=document.querySelector('#view');v.replaceChildren(b);q.askQ(b,z.makeQ(s.book.byK.get('experiment'),t,s.book))}",ty);fits(p,n+'-'+ty)
        shot(p,'28-'+n+'-spell');p.click('.pad button:text-is("모르겠어요")');p.wait_for_selector('.ans');shot(p,'29-'+n+'-ans');fits(p,n+'-ans')
        for lw in ('department store','refrigerator','communication','hippopotamus'):
            p.evaluate("async(k)=>{const q=await import('./js/screens/question.js'),s=await import('./js/core/store.js');q.answerView(document.querySelector('#view>div'),s.book.byK.get(k),{ok:false,mine:'x'})}",lw);fits(p,n+'-'+lw)
    # 아이폰용 주소: 새로 시작해 교재 불러오기 → 5개 학습
    c2=b.new_context(viewport={'width':844,'height':390},device_scale_factor=2,has_touch=True,timezone_id='Asia/Seoul',locale='ko-KR');c2.add_init_script(INIT);q=c2.new_page();q.on('pageerror',lambda e:(errs.append(('아이폰 오류',str(e))),print('PAGEERROR',e)));q.on('console',lambda m:(errs.append(('아이폰 콘솔',m.text)),print('CONSOLE',m.text)) if m.type=='error' else None);q.clock.set_fixed_time(D);op(q,'iphone/');q.wait_for_selector('.center')
    with q.expect_file_chooser() as f:q.click('.go')
    f.value.set_files(ZIP);q.wait_for_selector('.dlg',timeout=60000);q.click('.dlg .sub');q.evaluate("async()=>{const s=await import('./js/core/store.js');s.S.settings.perDay=5;await s.save()}");op(q,'iphone/');q.wait_for_selector('.home');shot(q,'40-iphone');fits(q,'iphone-home');q.click('[data-go=learn]');lg=study(q,'p');shot(q,'41-iphone-end');fits(q,'iphone-end');print('아이폰용 학습',len(lg));q.click('.bar .ib');q.wait_for_selector('.home');assert not q.evaluate(HIT);shot(q,'42-iphone-home');q.click('.ib:has-text("지난 기록")');shot(q,'43-iphone-history');fits(q,'iphone-history')
    q.evaluate("navigator.serviceWorker.ready.then(()=>1)");q.wait_for_timeout(1500);q.reload();q.wait_for_selector('.tops');c2.set_offline(True);op(q,'iphone/');q.wait_for_selector('.home');assert q.evaluate("document.documentElement.dataset.device")=='iphone';print('아이폰용 오프라인 열림');c2.close()
    # 새로 고침 버튼
    p.set_viewport_size({'width':1180,'height':820});p.goto(URL);p.evaluate("navigator.serviceWorker.ready.then(()=>1)");p.reload();p.wait_for_selector('.tops');p.click('.rf');p.wait_for_selector('.toast:has-text("최신 버전")');n0=st("Object.keys(S.words).length")
    f_=DIR+'/js/version.js';open(f_,'w').write("export const VERSION = '9.9.9';\n");subprocess.run(['node','tools/build-sw.mjs'],cwd=DIR,check=True);p.goto(URL);p.wait_for_selector('.rf.new');p.wait_for_timeout(1500);shot(p,'30-refresh')
    with p.expect_navigation(timeout=30000):p.click('.rf')
    p.wait_for_selector('.tops');p.wait_for_timeout(300);p.click('.rf');p.wait_for_selector('.toast:has-text("9.9.9")');assert st("Object.keys(S.words).length")==n0;open(f_,'w').write("export const VERSION = '9.9.10';\n");subprocess.run(['node','tools/build-sw.mjs'],cwd=DIR,check=True)
    with p.expect_navigation(timeout=30000):p.click('.rf')
    p.wait_for_selector('.tops');p.wait_for_timeout(300);p.click('.rf');p.wait_for_selector('.toast:has-text("9.9.10")');print('새로 고침: 새 버전 적용, 기록 유지',n0)
    # 오프라인
    c.set_offline(True);srv.shutdown();p.reload();p.wait_for_selector('.tops');print('오프라인 열림');b.close()
print('문제',len(errs),errs[:10]);sys.exit(1 if errs else 0)
