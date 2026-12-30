# 아이 고르기·파닉스·읽기 점검: python3 tests/e2e_kids.py <리딩북 zip> [캡처 폴더]. SIZE=ph 작은 아이폰, PART=kids,ph,rd,rb 로 나눠 돌릴 수 있음
import os,sys,datetime,threading,http.server,functools,random
from playwright.sync_api import sync_playwright
ZIP=sys.argv[1];OUT=sys.argv[2] if len(sys.argv)>2 else None;PH=os.environ.get('SIZE')=='ph';PART=os.environ.get('PART','kids,ph,rd,rb,mic').split(',');errs=[];random.seed(7);shots=set()
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('localhost',0),functools.partial(H,directory='.'));threading.Thread(target=srv.serve_forever,daemon=True).start();URL=f'http://localhost:{srv.server_port}/'+('iphone/' if PH else '')
FIT="""()=>{const o=[],W=innerWidth,H=innerHeight;for(const e of document.querySelectorAll('#view *,.dlg,.dlg *')){if(e.closest('svg')&&e.tagName!=='svg')continue;const s=e.closest('.scroll');if(s&&s!==e)continue;const r=e.getBoundingClientRect();if(!r.width||!r.height)continue;if(r.left<-1||r.top<-1||r.right>W+1||r.bottom>H+1)o.push('밖 '+e.className+' '+(e.textContent||'').slice(0,24));if(e.matches('button,.wcd,.rc,.kc,.opt')&&!e.matches('.rw')&&(e.scrollWidth>e.clientWidth+2||e.scrollHeight>e.clientHeight+3)&&getComputedStyle(e).display!=='inline')o.push('넘침 '+e.className+' '+(e.textContent||'').slice(0,24))}
const f=[...document.querySelectorAll('#view .foot,#view .opts,#view .popts')].map(x=>x.getBoundingClientRect()).filter(r=>r.height).sort((a,b)=>a.top-b.top)[0],b=document.querySelector('.bar')?.getBoundingClientRect().bottom;if(f)for(const e of document.querySelectorAll('.ask>*,.pcard>*,.rintro>*,.rpg>*,.rbook>*,.wcards>*')){if(e.closest('.dlg')||e.matches('.wcards.three>*'))continue;const r=e.getBoundingClientRect();if(r.height&&r.bottom>f.top+2)o.push('겹침 '+e.className+' '+(e.textContent||'').slice(0,24));if(r.height&&r.top<b-2)o.push('위로 '+e.className)}return o.slice(0,5)}"""
def look(p,n):
    r=p.evaluate(FIT)
    if r:errs.append((n,r));print('  배치',n,r);OUT and p.screenshot(path=f'{OUT}/bad-{len(errs)}.png')
    if OUT and n not in shots:shots.add(n);p.wait_for_timeout(150);p.screenshot(path=f'{OUT}/{"ph" if PH else "pad"}-{len(shots):02d}-{n}.png')
ST="async(e)=>{const m=await import('./js/core/store.js'),S=m.S;return eval(e)}"
def pick(p,i):p.goto(URL);p.wait_for_selector('.kidgo');p.click(f'[data-kid="{i}"]');p.wait_for_selector('.big2')
def right(p,sel):
    """가끔 틀린 보기를 먼저 누르고, 맞는 보기를 누름"""
    if random.random()<.3:p.locator(sel+':not([data-ok])').first.click();p.wait_for_timeout(30)
    p.click(sel+'[data-ok]')
def go(p):p.click('.stage .foot .go:not([disabled])')
def phonics(p,id):
    kinds=[]
    for _ in range(80):
        p.wait_for_selector('.stage .foot,.center')
        if p.query_selector('.center'):break
        if p.query_selector('.pch'):look(p,'card');p.click('.pch');p.locator('.ppic').last.click();k='card';go(p)
        elif p.query_selector('.pcv'):
            b=p.locator('.pcv').bounding_box();assert p.is_disabled('.foot .go');p.mouse.move(b['x']+b['width']*.3,b['y']+20);p.mouse.down()
            for i in range(12):p.mouse.move(b['x']+b['width']*(.3+.35*(i%2)),b['y']+20+i*(b['height']-40)/12)
            p.mouse.up();look(p,'trace');k='trace';go(p)
        elif p.query_selector('.mic'):
            line=p.query_selector('.psent') is not None;w=p.inner_text('.psent' if line else '.pword').replace('\n',' ').strip();k='read' if line else 'echo' if len(w)==1 else 'speak';look(p,k);assert p.is_disabled('.foot .go')
            if k=='echo':p.click('.mic');p.wait_for_selector('.foot .go:not([disabled])');look(p,'echo2')
            else:
                bad=random.random()<.35
                if bad:
                    p.evaluate("x=>{window.__hear=x}",['zebra'] if not line else [' '.join(w.split()[:-1])]);p.click('.mic');p.wait_for_selector('.miss' if line else '.sayout .res.bad');look(p,k+'-again');assert p.is_disabled('.foot .go');p.wait_for_selector('.mic:not([disabled])')
                p.evaluate("x=>{window.__hear=x}",[w.lower().rstrip('.')]);p.click('.mic');p.wait_for_selector('.foot .go:not([disabled])');look(p,k+'-ok');assert '○' in p.inner_text('.pko' if line else '.sayout')
            go(p)
        elif p.query_selector('.popts'):k=p.inner_text('.ask .muted');look(p,'고르기-'+k[:5]);right(p,'.pop');p.wait_for_selector('.foot .go');look(p,'고른뒤-'+k[:5]);go(p)
        elif p.query_selector('.ps'):
            look(p,'build');w=p.evaluate("async()=>{const m=await import('./js/phonics/index.js'),pic=document.querySelector('.bigpic').textContent,t=[...document.querySelectorAll('.pt')].map(e=>e.textContent),n=document.querySelectorAll('.ps').length;return m.LESSONS.flatMap(l=>l.words).find(w=>w.pic===pic&&w.w.length===n&&[...w.w].every(c=>t.includes(c))).w}")
            if random.random()<.3:p.evaluate("w=>[...document.querySelectorAll('.pt')].find(e=>e.textContent!==w[0]).click()",w)
            for c in w:p.locator(f'.pt[data-l="{c}"]:not([disabled])').first.click()
            p.wait_for_selector('.foot .go');look(p,'built');k='build';go(p)
        else:
            look(p,'blend');assert p.is_disabled('.foot .go')
            for i in range(p.locator('.pt').count()):p.locator('.pt').nth(i).click()
            p.click('.foot .go');p.wait_for_selector('.pshow .bigpic');look(p,'blended');k='blend';go(p)
        kinds.append(k);p.wait_for_timeout(15)
    look(p,'phonics-end');assert p.evaluate(ST,f"!!S.ph.done['{id}']"),id;return kinds
def reading(p,id):
    look(p,'intro');p.locator('.kc').first.click();p.click('.foot .go');p.wait_for_selector('.rtext')
    r=p.evaluate("()=>{const e=document.querySelector('.rtext');return [e.scrollHeight>e.clientHeight+1,parseFloat(getComputedStyle(e).fontSize)]}");look(p,'page')
    if not PH and r[0]:errs.append((id,'한 페이지에 안 들어감'));print('  글이 넘침',id,r)
    ws=p.locator('.rw');ws.nth(random.randrange(5,ws.count())).click();look(p,'tap');p.click('.rlow .ib:has-text("문장 뜻")');look(p,'sent');go(p);good=0
    for i in range(3):
        p.wait_for_selector('.opts.one');look(p,'quiz')
        if not i:p.click('.ib:has-text("우리말로")');p.click('.ib:has-text("글 다시")');p.wait_for_selector('.rdlg');look(p,'again');p.click('.rdlg .go')
        ok=random.random()>.3;good+=ok;p.locator('.opt[data-ok]' if ok else '.opt:not([data-ok])').first.click();p.wait_for_selector('.res');look(p,'quizans');go(p)
    p.wait_for_selector('.chk');assert p.evaluate(ST,f"S.read.done['{id}'].ok")==good
    for i in range(3):
        p.wait_for_selector('.pool .tok');look(p,'tr');x=p.evaluate("async([id,i])=>{const t=(await import('./js/reading/index.js')).text(id).t[i];return {m:t.means,o:t.order}}",[id,i])
        for m in x['m']:p.locator('.pool .tok').get_by_text(m,exact=True).first.click()
        if len(x['o'])>2:
            look(p,'arr')
            for k in x['o']:p.locator('.pool .tok:not(.used)').get_by_text(x['m'][k],exact=True).first.click()
        p.wait_for_selector('.res');look(p,'trans');go(p)
    p.wait_for_selector('.center');look(p,'read-end');return r[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);c=b.new_context(viewport={'width':667,'height':375} if PH else {'width':1180,'height':820},has_touch=True,timezone_id='Asia/Seoul',locale='ko-KR')
    c.add_init_script("speechSynthesis.speak=u=>{(window.__say=window.__say||[]).push(u.text);setTimeout(()=>u.onend&&u.onend(),3)};HTMLMediaElement.prototype.play=function(){window.__n=(window.__n||0)+1;const u=this.src;setTimeout(()=>{if(this.src===u)this.onended&&this.onended()},8);return Promise.resolve()};class R{start(){setTimeout(()=>{this.onspeechstart?.();this.onresult({results:[(window.__hear||[]).map(t=>({transcript:t}))]})},30)}abort(){}};window.webkitSpeechRecognition=R;Object.defineProperty(window,'SpeechRecognition',{value:undefined});class M{constructor(){this.mimeType='audio/mp4'}start(){}stop(){this.ondataavailable?.({data:new Blob(['x'])});this.onstop?.()}};window.MediaRecorder=M;const T=setTimeout;navigator.mediaDevices.getUserMedia=()=>Promise.resolve({getTracks:()=>[{stop(){}}]})")
    p=c.new_page();p.set_default_timeout(8000);p.on('pageerror',lambda e:(errs.append(('오류',str(e))),print('PAGEERROR',e)));p.on('console',lambda m:(errs.append(('콘솔',m.text)),print('CONSOLE',m.text)) if m.type=='error' else None);p.clock.set_fixed_time(datetime.datetime(2026,12,30,16,0))
    if 'kids' in PART:
        # 예전 판의 기록이 첫째 것으로 이어지는지
        p.goto(URL);p.wait_for_selector('.kidgo');p.evaluate("async()=>{const m=await import('./js/core/store.js');await m.put('kv','state',{v:1,words:{cat:{st:'L',lv:2}},daily:{},gram:{done:{'s1-1':{t:1,n:1}}},settings:{perDay:20}})}");look(p,'kids')
        p.click('.kname >> nth=0');p.fill('.dlg .sent','가나');look(p,'name');p.click('.dlg .go');p.wait_for_selector('.kidgo:has-text("가나")');pick(p,0);look(p,'top1');assert p.evaluate(ST,"[S.words.cat.lv,S.gram.done['s1-1'].n,S.settings.perDay,m.kid]")==[2,1,20,0]
        assert '가나' in p.inner_text('.bar');p.click('.bar .ib >> nth=0');p.click('[data-kid="1"]');p.wait_for_selector('[data-go=plist]');look(p,'top2');assert p.evaluate(ST,"[Object.keys(S.words).length,m.kid]")==[0,1]
        p.evaluate(ST,"S.ph.done.p01={t:1,n:1};m.save()");p.wait_for_timeout(100);pick(p,0);assert p.evaluate(ST,"[!!S.words.cat,!!S.ph.done.p01]")==[True,False];pick(p,1);assert p.evaluate(ST,"[!!S.words.cat,!!S.ph.done.p01]")==[False,True]
        p.click('[aria-label="설정"]');look(p,'set2');p.click('.ib:has-text("모두 지우기")');p.click('.dlg .sub:has-text("모두 지우기"), .dlg .go:has-text("모두 지우기")');p.wait_for_selector('[data-go=plist]');assert p.evaluate(ST,"Object.keys(S.ph.done).length")==0;pick(p,0);assert p.evaluate(ST,"!!S.words.cat");print('아이 나누기 통과')
        pick(p,1);p.click('[data-go=plist]');look(p,'plist');p.click('.ib:has-text("소리 바꾸기")');p.wait_for_selector('.srow');look(p,'sounds');assert p.locator('.srow').count()==26
    if 'ph' in PART:
        pick(p,1);ids=p.evaluate("async()=>(await import('./js/phonics/index.js')).LESSONS.map(l=>l.id)")
        for id in ids if not PH else [ids[0],ids[3],ids[7],ids[10],ids[18]]:
            p.click('[data-go=plist]') if p.query_selector('[data-go=plist]') else None;p.click(f'[data-id="{id}"]');k=phonics(p,id);print(id,len(k),end=' ',flush=True);p.click('.center .go');p.wait_for_selector('[data-go=plist]')
        say=p.evaluate("window.__say||[]");en=[x for x in say if not any('가'<=q<='힣' for q in x)];print('\n파닉스 통과, 기기 음성으로 읽은 영어',en[:5]);assert not en
    if 'rd' in PART:
        pick(p,0);ids=p.evaluate("async()=>(await import('./js/reading/index.js')).TEXTS.map(l=>l.id)")
        for id in ids if not PH else ids[::4]:
            p.click('[data-go=rlist]');p.wait_for_selector('.rc');look(p,'rlist');p.click(f'[data-id="{id}"]');print(id,round(reading(p,id),1),end=' ',flush=True);p.click('.center .go');p.wait_for_selector('[data-go=rlist]')
        print('\n읽기 통과');look(p,'top1-after')
    if 'rb' in PART:
        pick(p,1);p.click('[data-go=shelf]');p.wait_for_selector('.center');look(p,'shelf0')
        with p.expect_file_chooser() as f:p.click('.center .go')
        f.value.set_files(ZIP);p.wait_for_selector('.rc');p.wait_for_timeout(2700);look(p,'shelf');p.click('.rc');p.wait_for_selector('.wcards .wcd');assert p.locator('.wcd img').count()==10;p.wait_for_timeout(200);look(p,'rb-words');p.locator('.wcd').first.click();go(p)
        for i in range(10):
            p.wait_for_selector('.mic');p.wait_for_timeout(60);w=p.inner_text('.pword');look(p,'rb-say-word');assert p.is_disabled('.foot .go');p.evaluate('x=>{window.__hear=x}',[w]);p.click('.mic');p.wait_for_selector('.sayout .res.good');look(p,'rb-say-word2');go(p);p.wait_for_timeout(20)
        for _ in range(5):p.wait_for_selector('.wcards.three');p.wait_for_timeout(60);look(p,'rb-game');right(p,'.wcd');p.wait_for_selector('.foot .go');look(p,'rb-game2');go(p)
        n=0
        while True:
            p.wait_for_selector('.rbook,.popts')
            if p.query_selector('.popts'):break
            p.wait_for_timeout(80);p.locator('.rl').last.click();look(p,f'rb-page{n}');t=p.locator('.rl').last.inner_text();p.evaluate('x=>{window.__hear=x}',[t.lower() if n else 'they are']);p.click('.sub:has-text("따라 읽기")');p.wait_for_selector('.miss' if not n else '.pko:has-text("모두 잘 읽었어요")');look(p,f'rb-say{n}');p.wait_for_selector('.sub:has-text("따라 읽기"):not([disabled])');n+=1;go(p);p.wait_for_timeout(30)
        assert n==4
        for _ in range(7):p.wait_for_selector('.popts');look(p,'rb-quiz' if _<3 else 'rb-fill');right(p,'.pop');p.wait_for_selector('.foot .go');look(p,'rb-quiz2' if _<3 else 'rb-fill2');go(p);p.wait_for_timeout(30)
        p.wait_for_selector('.center');look(p,'rb-end');assert p.evaluate(ST,"S.rb.done['reader-1/u01'].n")==1;p.click('.center .go');p.wait_for_selector('[data-go=shelf]:has-text("1 / 1")');look(p,'top2-after');print('리딩북 통과')
        # 순서 바꿔 하기: 퀴즈부터 하고 나갔다 와도 마친 표시가 남고, 이어서 처음 안 한 영역으로 감
        p.click('[data-go=shelf]');p.click('.rc');p.wait_for_selector('.wcards');p.click('[data-seg="4"]')
        for _ in range(3):p.wait_for_selector('.popts');p.click('.pop[data-ok]');go(p);p.wait_for_timeout(30)
        p.wait_for_selector('[data-seg="4"].ok');p.wait_for_selector('[data-seg="5"].on');look(p,'jump');p.click('.bar .ib');p.wait_for_selector('.rc');p.click('.rc');p.wait_for_selector('[data-seg="0"].on');assert p.locator('.segs .ok').count()==1;p.click('[data-seg="3"]');p.wait_for_selector('.rbook');p.click('[data-seg="1"]');p.wait_for_selector('.mic');p.wait_for_timeout(300);assert p.locator('.rbook').count()==0
        for i in (2,0,3,5,1,2):p.click(f'[data-seg="{i}"]')
        p.wait_for_timeout(400);assert p.locator('.wcards.three').count()==1 and p.locator('.stage').count()==1;print('영역 고르기 통과')
    if 'mic' in PART:
        # 소리를 낸 뒤의 아이폰: 재생과 녹음으로 바꾸지 않으면 거절됨. 음성 인식이 막히면 녹음으로 바뀜. 정말 거절이면 안내
        p.goto(URL);p.wait_for_selector('.kidgo');p.evaluate("()=>{const a={type:'auto'};Object.defineProperty(navigator,'audioSession',{value:a,configurable:true});window.__log=[];const d=()=>Promise.reject(new DOMException('No AVAudioSessionCaptureDevice','NotAllowedError'));navigator.mediaDevices.getUserMedia=()=>{__log.push(a.type);return window.__deny||a.type!=='play-and-record'?d():Promise.resolve({getTracks:()=>[{stop(){}}]})};window.webkitSpeechRecognition.prototype.start=function(){__log.push('sr '+a.type);setTimeout(()=>this.onerror({error:'service-not-allowed'}),5)}}")
        p.click('[data-kid="1"]');p.click('[data-go=plist]');p.click('[data-id="p10"]');p.click('[data-seg="1"]');p.wait_for_selector('.mic');p.click('.mic');p.wait_for_selector('.sayout small',timeout=9000);look(p,'mic-ear');print(p.evaluate('__log'),p.inner_text('.sayout'));assert p.evaluate("navigator.audioSession.type")=='auto';assert p.locator('.dlg').count()==0;assert set(x.replace('sr ','') for x in p.evaluate('__log'))=={'play-and-record'}
        p.evaluate('window.__deny=1');p.wait_for_selector('.mic:not([disabled])');p.click('.mic');p.wait_for_selector('.dlg');look(p,'mic-deny');assert 'NotAllowedError' in p.inner_text('.dlg');p.click('.dlg .go');p.wait_for_selector('.foot .go:not([disabled])');print('마이크 통과')
    b.close()
print('문제',len(errs),errs[:8]);sys.exit(bool(errs))
