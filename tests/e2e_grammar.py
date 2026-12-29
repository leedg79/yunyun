# 문법 화면 점검: python3 tests/e2e_grammar.py [캡처 폴더]. 모든 수업을 아이패드 크기로, 일부를 아이폰 크기로 끝까지 풀어 봄.
# 수업이 많아 나눠 돌림: LESSONS=0:19 처럼 범위를 주면 그 수업만(앞뒤 수업은 마친 것으로 둠). SIZE=ph면 아이폰 크기로만
import os,sys,datetime,threading,http.server,functools,random
from playwright.sync_api import sync_playwright
A,B=map(int,os.environ.get('LESSONS','0:19').split(':'));PH=os.environ.get('SIZE')=='ph';OUT=sys.argv[1] if len(sys.argv)>1 else None;errs=[];random.seed(5)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('localhost',0),functools.partial(H,directory='.'));threading.Thread(target=srv.serve_forever,daemon=True).start();URL=f'http://localhost:{srv.server_port}/'
FIT="""()=>{const o=[],W=innerWidth,Ht=innerHeight;for(const e of document.querySelectorAll('#view *')){if(e.closest('svg'))continue;const s=e.closest('.scroll');if(s&&s!==e)continue;const r=e.getBoundingClientRect();if(!r.width||!r.height)continue;if(r.left<-1||r.top<-1||r.right>W+1||r.bottom>Ht+1)o.push(e.className+' '+(e.textContent||'').slice(0,24))}
const f=document.querySelector('.stage>.foot,.stage>.opts');if(f){const t=f.getBoundingClientRect().top;for(const e of document.querySelectorAll('.ask>*,.gtext>*,.gcard>*')){const r=e.getBoundingClientRect();if(r.height&&r.bottom>t+2)o.push('겹침 '+e.className+' '+(e.textContent||'').slice(0,24))}const b=document.querySelector('.bar').getBoundingClientRect().bottom;for(const e of document.querySelectorAll('.ask>*,.gtext>*,.gcard>*')){const r=e.getBoundingClientRect();if(r.height&&r.top<b-2)o.push('위로 넘침 '+e.className+' '+(e.textContent||'').slice(0,24))}}return o.slice(0,4)}"""
def fit(p,n):
    r=p.evaluate(FIT)
    if r:
        errs.append((n,r));print('  넘침',n,r)
        if OUT:p.screenshot(path=f'{OUT}/bad-{len(errs)}.png')
def play(p,n,wrong=.15):
    """지금 나온 화면을 풀고 다음으로. 화면 종류를 돌려줌"""
    fit(p,n)
    if p.query_selector('.gcard'):p.click('.foot .go');return 'card'
    if p.query_selector('.sen'):p.locator('.sen').last.click();fit(p,n);p.click('.foot .go');return 'text'
    if p.query_selector('.fw'):
        if random.random()<wrong:p.locator('.fw:not([data-on])').first.click()
        for i in range(p.locator('.fw[data-on]').count()):p.locator('.fw[data-on]').nth(i).click()
        fit(p,n);p.click('.foot .go');return 'find'
    if p.query_selector('.opts'):
        p.locator('.opt').nth(random.randrange(p.locator('.opt').count())).click();p.wait_for_selector('.res');fit(p,n);p.click('.foot .go');return 'q'
    if p.query_selector('.foot .go:has-text("해석 보기")'):
        p.locator('.ask .chk').first.click();p.query_selector('.why') or p.click('.foot .go');fit(p,n);assert p.query_selector('.why');p.click('.foot .go');return 'ex'
    en=p.evaluate("()=>[...document.querySelectorAll('.chk .en')].map(e=>e.textContent)")
    if en:
        x=p.evaluate("async(en)=>{const g=await import('./js/grammar/index.js'),c=await import('./js/core/grammar.js');for(const L of g.ALL)for(const s of c.sentences(L))if(s.chunks.length===en.length&&s.chunks.every((k,i)=>c.plain(k)===en[i]))return s}",en);assert x,en
        for i,m in enumerate(x['means']):
            T=p.locator('.pool .tok')
            if random.random()<wrong:
                for j in range(T.count()):
                    if T.nth(j).inner_text()!=m:T.nth(j).click();break
            p.locator('.pool .tok').get_by_text(m,exact=True).first.click()
        if not x['full'] and len(x['order'])>2:
            fit(p,n);o=x['order'];
            if random.random()<wrong:
                for k in o[::-1]:p.locator('.pool .tok:not(.used)').get_by_text(x['means'][k],exact=True).first.click()
                p.wait_for_timeout(650);fit(p,n)
            for k in [*sorted(o[:-1],key=lambda _:random.random()),o[-1]]:p.locator('.pool .tok:not(.used)').get_by_text(x['means'][k],exact=True).first.click()
        p.wait_for_selector('.ask .gko');assert p.inner_text('.ask .gko')==x['ko'];fit(p,n);p.click('.foot .go');return 'tr'
    ko=p.inner_text('.ask .gko');T=p.evaluate("async(ko)=>{const g=await import('./js/grammar/index.js');for(const L of g.ALL)for(const w of L.w)if(w.ko===ko)return w.tokens}",ko);good=random.random()>wrong
    for t in (T if good else T[::-1]):p.locator('.pool .tok:not(.used)').get_by_text(t,exact=True).first.click()
    fit(p,n);p.click('.foot .go');p.wait_for_selector('.res');assert (p.query_selector('.res.good') is not None)==good;fit(p,n);p.click('.foot .go');return 'w'
def run(p,n,limit=999):
    log=[]
    while len(log)<limit:
        p.wait_for_selector('.stage>.foot,.stage>.opts,.center')
        if p.query_selector('.stage .center'):log.append('warm');p.click('.center .go');continue
        if p.query_selector('.center'):break
        log.append(play(p,n))
    return log
ST="async(e)=>{const S=(await import('./js/core/store.js')).S;return eval(e)}"
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for nm,w,h,path,cnt in ((('작은 아이폰',667,375,'iphone/',99),) if PH else (('아이패드',1180,820,'',99),) if A else (('아이패드',1180,820,'',99),('아이폰',844,390,'iphone/',6),('작은 아이폰',667,375,'iphone/',4),('아이패드 미니',1133,744,'',3))):
        c=b.new_context(viewport={'width':w,'height':h},timezone_id='Asia/Seoul',locale='ko-KR',has_touch=True);c.add_init_script("speechSynthesis.speak=u=>{(window.__say=window.__say||[]).push([u.lang,u.text]);setTimeout(()=>u.onend&&u.onend(),5)}")
        p=c.new_page();p.on('pageerror',lambda e:(errs.append(('오류',str(e))),print('PAGEERROR',e)));p.on('console',lambda m:(errs.append(('콘솔',m.text)),print('CONSOLE',m.text)) if m.type=='error' else None)
        D=datetime.datetime(2026,12,28,17,0);p.clock.set_fixed_time(D);p.goto(URL+path);p.click('[data-kid="0"]');p.wait_for_selector('.tops.three');p.evaluate("async([a,b])=>{const g=await import('./js/grammar/index.js'),s=await import('./js/core/store.js');g.ALL.forEach((l,i)=>{if(i<a||i>=b)s.S.gram.done[l.id]={t:1,n:1}});await s.save()}",[A,B]);p.goto(URL+path);p.click('[data-kid="0"]');p.wait_for_selector('.tops.three');fit(p,nm+' 첫 화면');p.click('[data-go=glevels]');fit(p,nm+' 레벨')
        for k in '123':
            p.click(f'[data-lv="{k}"]');fit(p,nm+' 레벨'+k);p.click('.bar .ib')
        p.click('[data-lv="S"]');fit(p,nm+' 챕터');ids=p.evaluate("async()=>(await import('./js/grammar/index.js')).ALL.map(l=>l.id)");ALLN=len(ids);ids=ids[A:B];tot={}
        for i,id in enumerate(ids[:cnt]):
            assert p.evaluate("async()=>{const g=await import('./js/grammar/index.js'),c=await import('./js/core/grammar.js'),S=(await import('./js/core/store.js')).S;return c.nextLesson(S.gram,g.level('S').lessons).id}")==id;p.click('.bar .go')
            if i==1:
                run(p,id,9);p.click('.bar .ib');assert '까지' in p.inner_text('.lrow.next');at=p.evaluate(ST,f"S.gram.at['{id}']");p.goto(URL+path);p.click('[data-kid="0"]');p.click('[data-go=glevels]');p.click('[data-lv="S"]');p.click('.lrow.next .lgo');p.wait_for_selector('.stage>.foot');assert at>0
            lg=run(p,id);assert '마쳤어요' in p.inner_text('.center h1');fit(p,id+' 끝');assert ('warm' in lg)==(i>1 or (i==0 and (A>0 or B<ALLN))),(id,lg[:3])
            for k in lg:tot[k]=tot.get(k,0)+1
            if '챕터 점검' in p.inner_text('.center') and w!=844:
                p.click('.sub:has-text("챕터 점검")');k=run(p,id+' 점검');assert len(k)==(15 if len(ids)>2 else len(k)),len(k);assert '문제 중' in p.inner_text('.center h1');fit(p,'점검 끝');p.click('.center>.go')
            else:p.click('.sub:has-text("문장 모음")');p.wait_for_selector('.nrow');fit(p,'문장 모음');p.click('.ib:has-text("해석 가리기")');p.locator('.nko').first.click();p.click('.ib:has-text("틀린 문장만")');p.click('.bar .ib')
            p.wait_for_selector('.lvl')
        g=p.evaluate(ST,"({done:Object.keys(S.gram.done).length,read:Object.keys(S.gram.read).length,at:Object.keys(S.gram.at).length,sec:Object.values(S.daily)[0].gram})");print(nm,len(ids[:cnt]),'수업',tot,g);assert g['done']==min(cnt,len(ids))+ALLN-len(ids) and g['at']==0 and g['sec']>0
        say=p.evaluate("__say");assert any(a=='ko-KR' for a,_ in say) and any(a=='en-US' for a,_ in say);assert not [t for a,t in say if a=='ko-KR' and any('a'<=ch.lower()<='z' for ch in t)];
        if w==1180:print('읽는 소리 보기',say[:8])
        p.click('.bar .ib');p.click('.bar .ib');p.wait_for_selector('.tops');fit(p,nm+' 첫 화면 뒤')
        if OUT:p.screenshot(path=f'{OUT}/gtop-{w}.png')
        c.close()
    b.close()
print('문제',len(errs));sys.exit(1 if errs else 0)
