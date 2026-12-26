# 화면 점검: python3 tests/e2e.py <교재 zip> [캡처 폴더]
import sys,datetime,threading,http.server,functools,random,re
from playwright.sync_api import sync_playwright
ZIP=sys.argv[1];OUT=sys.argv[2] if len(sys.argv)>2 else None
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('localhost',0),functools.partial(H,directory='.'));threading.Thread(target=srv.serve_forever,daemon=True).start()
URL=f'http://localhost:{srv.server_port}/';errs=[];random.seed(3)
def shot(p,n):
    if OUT:p.screenshot(path=f'{OUT}/{n}.png')
def fits(p,n):
    r=p.evaluate("""()=>{const a=document.getElementById('app').getBoundingClientRect(),o=[];for(const e of document.querySelectorAll('#view *')){if(e.closest('.scroll')&&!e.matches('.scroll'))continue;const r=e.getBoundingClientRect();if(!r.width||!r.height||e.closest('svg'))continue;if(r.left<a.left-1||r.top<a.top-1||r.right>a.right+1||r.bottom>a.bottom+1)o.push(e.tagName+'.'+e.className+' '+(e.textContent||'').slice(0,20));if(e.matches('button,h1,b,.word,.mean')&&e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline'&&!e.matches('.mk'))o.push('넘침 '+e.className+' '+e.textContent.slice(0,24))}
    const f=document.querySelector('#view .foot, #view .opts, #view .pad'),k=document.querySelector('#view .ask>*:first-child');return o.slice(0,6)}""")
    if r:errs.append((n,r));print('  화면 벗어남',n,r)
def answer(p,right=True):
    """지금 문제에 답함"""
    p.wait_for_selector('.opts,.pad');w=p.evaluate("""()=>{const a=window.__q;return a}""")
    if p.query_selector('.opts'):
        ok=p.evaluate("""async(right)=>{const s=await import('./js/core/store.js');const os=[...document.querySelectorAll('.opt')];const w=document.querySelector('.ask .word');let k=-1;if(w){const xs=s.book.words.filter(x=>x.word===w.textContent);k=os.findIndex(o=>xs.some(x=>x.mean===o.textContent))}else k=0;if(!right)k=(k+1)%os.length;os[k].click();return k}""",right)
    else:
        for c in p.evaluate("""async(right)=>{const s=await import('./js/core/store.js');const m=document.querySelector('.ask .mean');const n=document.querySelectorAll('.slots span');const w=s.book.words.find(x=>m.textContent.endsWith(x.mean)&&x.word.length===n.length&&[...n].every((e,i)=>e.classList.contains('in')||e.textContent===x.word[i]));return [...n].map((e,i)=>e.classList.contains('in')?w.word[i].toLowerCase():null).filter(Boolean).map(c=>right?c:'x')}""",right):p.click(f'.pad button:text-is("{c}")')
        p.click('.pad .ok')
    p.wait_for_selector('.fb');r=p.query_selector('.fb.good') is not None;return r
def nxt(p):
    try:p.click('.fb .go',timeout=900)
    except Exception:pass
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    c=b.new_context(viewport={'width':844,'height':390},device_scale_factor=2,has_touch=True,timezone_id='Asia/Seoul',locale='ko-KR');p=c.new_page()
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
            if '바로' in t:answer(p,random.random()>.2);nxt(p);p.wait_for_timeout(60)
            elif '아는' in t and bundle==0 and not sent:sent=1;p.click('.foot .sub');[ (answer(p),nxt(p),p.wait_for_timeout(1700 if i<1 else 60)) for i in range(2)]
            else:p.click('.foot .go');p.wait_for_timeout(30)
        shot(p,'07-learned');fits(p,'learned')
        if bundle<2:p.click('.foot .go,.center .go')
    st=lambda e:p.evaluate("async(e)=>{const s=await import('./js/core/store.js');const S=s.S,book=s.book;return eval(e)}",e)
    print('배운 수',st("[S.daily[Object.keys(S.daily)[0]].nw,S.daily[Object.keys(S.daily)[0]].kn]"));assert st("Object.values(S.daily)[0].nw")==15
    p.click('.center .go,.center .sub');p.wait_for_selector('.home');fits(p,'home1')
    # 진도 표시: C까지
    p.click('.ib:has-text("배운 진도")');p.click('.lets button:text-is("C")');shot(p,'08-progress');fits(p,'progress');p.click('.mk:text-is("cycling")');shot(p,'09-mark');p.click('.dlg .go');p.wait_for_timeout(200);print('표시',st("Object.values(S.words).filter(r=>r.st==='M').length"));p.click('.bar .ib')
    # 2~9일째
    seen=set()
    for dd in (1,2,3,4,7,8,9):
        setday(dd);p.wait_for_timeout(100)
        for rd in range(4):
            if not p.query_selector('[data-go=check].next'):break
            p.click('[data-go=check]')
            while True:
                p.wait_for_selector('.opts,.pad,.score')
                if p.query_selector('.score'):break
                k='pad' if p.query_selector('.pad') else 'listen' if p.query_selector('.say.xl') else 'mean'
                if k=='pad':k='blank' if p.query_selector('.slots span:not(.in)') and len(p.query_selector_all('.slots .in'))<=3 else 'spell'
                r=random.random()>.2
                if k not in seen:p.wait_for_timeout(120);shot(p,'10-'+k);fits(p,k)
                answer(p,r)
                if k not in seen:shot(p,'11-'+k+'-fb');fits(p,k+'-fb');seen.add(k)
                nxt(p);p.wait_for_timeout(20)
                for _ in range(100):
                    if not p.query_selector('.fb'):break
                    p.wait_for_timeout(30)
                if p.query_selector('.dlg'):shot(p,'12-relearn');p.click('.dlg .sub')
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
    print('본 문제 종류',seen);assert {'mean','listen','blank','spell','cmp'}<=seen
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
    for n,(w,h) in {'ipad':(1180,820),'se':(667,375),'max':(956,440)}.items():
        p.set_viewport_size({'width':w,'height':h});p.wait_for_timeout(300);p.goto(URL);p.wait_for_selector('.home');shot(p,'23-'+n);fits(p,n);p.click('.step.book');p.wait_for_timeout(100);shot(p,'24-'+n);fits(p,n+'-wb');print(n,'카드',len(p.query_selector_all('.wc')));p.click('.bar .ib');p.click('[data-go=learn]');p.wait_for_timeout(100);fits(p,n+'-learn')
    # 오프라인
    p.set_viewport_size({'width':844,'height':390});p.goto(URL);p.evaluate("navigator.serviceWorker.ready.then(()=>1)");p.reload();p.wait_for_selector('.home');c.set_offline(True);srv.shutdown();p.reload();p.wait_for_selector('.home');print('오프라인 열림');b.close()
print('문제',len(errs),errs[:10]);sys.exit(1 if errs else 0)
