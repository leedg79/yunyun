// 첫째의 하루 한 페이지 읽기: 책장, 글 화면(준비 → 읽기 → 퀴즈 → 문장)
import { h, bar, icon, sayBtn, dialog } from '../ui.js'; import { stop, sayText, sayWord } from '../core/audio.js'; import { say } from '../core/snd.js'; import { shuffle } from '../core/quiz.js'; import { play } from './glesson.js'; import { art } from '../art.js';
import { TEXTS, text } from '../reading/index.js'; import { lookup, count, todayText, nextText, readWords, norm } from '../core/reading.js';
const STEPS = ['준비', '읽기', '퀴즈', '문장'];
export function list(v, c) {
  const { S, t } = c, D = S.read, now = todayText(D, TEXTS, t), n = TEXTS.filter(r => D.done[r.id]).length;
  v.append(bar('Reading', () => c.go('top'), h('div.grow'), h('span.muted', `읽은 글 ${n}편, ${readWords(D, TEXTS).toLocaleString()}단어`)),
    h('div.scroll.rgrid', TEXTS.map(r => { const d = D.done[r.id]; return h('button.rc' + (d ? '.done' : r === now ? '.next' : ''), { 'data-id': r.id, onclick: () => c.go('rpage', { id: r.id }) }, art(r.art), h('div', h('span', r.kind + (r === now && !d ? ', 오늘 읽을 글' : d ? `, ${d.n}문제 중 ${d.ok}개` : '')), h('b', { lang: 'en' }, r.title), h('small', r.titleKo))); })));
  setTimeout(() => v.querySelector('.rc.next')?.scrollIntoView({ block: 'nearest' }), 0);
}
export function page(v, c, p) {
  const { S } = c, R = text(p.id), D = S.read, box = h('div.stage.gm.rd'), segs = STEPS.map(n => h('span', h('u', h('i')), n)), back = () => c.go('rlist'); let live = true;
  const seg = (n, w = 0) => segs.forEach((e, i) => { e.querySelector('i').style.width = i < n ? '100%' : i === n ? w * 100 + '%' : 0; e.classList.toggle('on', i === n); });
  const hearS = i => say(R.id, String(i), R.s[i].en), taps = new Map((D.taps[R.id] || []).map(w => [w, 1]));
  const hearW = x => { const w = x.id && c.book?.words.find(y => y.id === x.id); return w && x.w.toLowerCase() === w.word.toLowerCase() ? sayWord(w) : sayText(x.w); };
  // 글 한 페이지. 낱말을 누르면 뜻, 이어서 그 문장의 뜻과 소리를 볼 수 있음
  function sheet(mark) {
    let run = 0; const low = h('div.rlow', h('span.muted', '모르는 낱말을 누르면 뜻이 보여요')), sen = R.s.map((s, i) => h('span.rs', { lang: 'en' }, s.en.split(/\s+/).flatMap(w => [h('button.rw', { onclick: e => tap(e.currentTarget, w, i) }, w), ' '])));
    const pick = i => sen.forEach((e, j) => e.classList.toggle('on', i === j)), tail = i => [h('button.ib', { onclick: () => { run++; pick(i); hearS(i); } }, icon('sound'), '문장'), h('button.ib', { onclick: () => { pick(i); low.replaceChildren(h('span.rm', R.s[i].ko), h('button.ib', { onclick: () => { run++; hearS(i); } }, icon('sound'), '문장')); } }, '문장 뜻')];
    function tap(b, w, i) { run++; box.querySelectorAll('.rw.on').forEach(e => e.classList.remove('on')); pick(-1); b.classList.add('on'); const x = lookup(R, c.book, w); if (x) { hearW(x); if (mark && !taps.has(x.w)) { taps.set(x.w, 1); D.taps[R.id] = [...taps.keys()]; c.save(); } } low.replaceChildren(h('span.rm', h('b', { lang: 'en' }, x ? x.w : norm(w)), x ? x.m : ''), ...tail(i)); }
    const all = async () => { const me = ++run; for (let i = 0; i < R.s.length; i++) { if (me !== run || !low.isConnected) return; pick(i); sen[i].scrollIntoView({ block: 'nearest' }); if (!await hearS(i)) return; } if (me === run) pick(-1); };
    return { el: h('div.rpg', h('div.rside', art(R.art, R.titleKo), h('b', { lang: 'en' }, R.title), h('span.muted', `${R.kind}, ${count(R)}단어`)), h('div.rmain', h('div.scroll.rtext', R.paras.map(q => h('p', q.map(i => sen[i])))), low)), all, quit: () => { run++; } };
  }
  // 한 페이지가 한눈에 들어오도록 글자 크기를 맞춤. 작은 화면에서는 읽기 좋은 크기까지만 줄이고 넘겨 봄
  const fitText = () => { const e = document.querySelector('.rtext'); if (!e?.clientHeight) return; e.style.fontSize = ''; const max = parseFloat(getComputedStyle(e).fontSize), min = max * (document.querySelector('.tall') ? .68 : .9); for (let z = max; e.scrollHeight > e.clientHeight + 1 && z > min; z -= .5) e.style.fontSize = z + 'px'; if (e.scrollHeight > e.clientHeight + 1) e.style.fontSize = ''; };
  addEventListener('refit', fitText);
  const intro = () => new Promise(ok => { const m = h('div.kcards', R.keys.map(k => h('button.kc', { onclick: e => { e.currentTarget.lastChild.classList.remove('hid'); const x = lookup(R, c.book, k.w); hearW({ ...x, w: k.w }); } }, h('b', { lang: 'en' }, k.w), h('span.hid', k.m))));
    box.replaceChildren(h('div.rintro', art(R.art, R.titleKo), h('div', h('span.sub2', R.kind), h('h1', { lang: 'en' }, R.title), h('p', R.titleKo), R.kind === '뉴스' && h('p.muted', '읽기 연습용으로 지은 기사예요'), h('p.muted', '글에 나오는 낱말이에요. 뜻을 떠올린 다음 눌러서 확인해요'), m)), h('div.foot', h('button.go', { onclick: ok }, '읽기 시작'))); });
  const read = () => new Promise(ok => { const s = sheet(true); box.replaceChildren(s.el, h('div.foot', h('button.sub', { onclick: s.all }, icon('sound'), ' 전체 듣기'), h('button.go', { onclick: () => { s.quit(); stop(); ok(); } }, '다 읽었어요'))); fitText(); });
  const quiz = (q, i) => new Promise(ok => { let used = false; const ko = h('p.rqko.hid', q.ko), koB = h('button.ib', { onclick: () => ko.classList.toggle('hid') }, '우리말로 보기'), again = h('button.ib', { onclick: () => { const s = sheet(false); dialog('', s.el, [['문제로 돌아가기', 1, true]], '.wide.rdlg').then(() => { s.quit(); stop(); }); } }, icon('book'), '글 다시 보기');
    const os = shuffle(q.opts).map(o => h('button.opt.en', { lang: 'en', 'data-ok': o === q.opts[0] ? 1 : null, onclick: e => { if (used) return; used = true; const y = o === q.opts[0]; e.currentTarget.classList.add(y ? 'good' : 'bad'); setTimeout(() => { if (!live) return; const s = R.s[q.n];
      box.replaceChildren(h('div.ask', h('strong.res.' + (y ? 'good' : 'bad'), y ? '○ 맞았어요' : '× 아쉬워요'), h('div.gen', { lang: 'en' }, q.en), h('div.mean', { lang: 'en' }, q.opts[0]), h('div.why.ev', h('span.muted', '글에서 찾아봐요'), h('div.en', { lang: 'en' }, s.en), h('div', s.ko)), sayBtn('듣기', () => hearS(q.n))), h('div.foot', h('button.go', { onclick: () => ok(y) }, '다음'))); }, y ? 300 : 600); } }, o));
    box.replaceChildren(h('div.ask', h('div.muted', `글을 잘 읽었는지 확인해요 (${i + 1} / ${R.q.length})`), h('div.gen', { lang: 'en' }, q.en), ko, h('div.row', koB, again)), h('div.opts.one', os)); });
  v.append(bar('', back, h('div.segs.grow', segs)), box); v.querySelector('h1').remove();
  (async () => {
    seg(0); await intro(); if (!live) return; seg(1); await read(); if (!live) return; let good = 0;
    for (let i = 0; i < R.q.length; i++) { seg(2, i / R.q.length); if (await quiz(R.q[i], i)) good++; if (!live) return; stop(); }
    // 퀴즈까지 마치면 읽은 글로 남김. 문장 해석은 이어서 함
    if (!D.done[R.id]) D.done[R.id] = { t: c.t, ok: good, n: R.q.length }; else Object.assign(D.done[R.id], { ok: Math.max(good, D.done[R.id].ok) }); c.save();
    for (let i = 0; i < R.t.length; i++) { seg(3, i / R.t.length); await play(box, { id: R.id, tr: R.t, ex: [] }, { k: 'tr', i }, S); if (!live) return; stop(); }
    seg(4); const ws = [...taps.keys()].map(w => lookup(R, c.book, w)).filter(Boolean), nx = nextText(D, TEXTS);
    v.replaceChildren(bar(R.title, back), h('div.center', h('h1', `퀴즈 ${R.q.length}문제 중 ${good}개를 맞혔어요`), h('p.muted', `지금까지 ${readWords(D, TEXTS).toLocaleString()}단어를 읽었어요`), ws.length > 0 && [h('p', '이 글에서 찾아본 낱말'), h('div.chips', ws.map(x => h('button', { onclick: () => hearW(x) }, h('b', { lang: 'en' }, x.w), ' ' + x.m)))],
      h('div.row', h('button.sub', { onclick: () => c.go('rpage', { id: R.id }) }, '다시 읽기'), nx && h('button.sub', { onclick: () => c.go('rpage', { id: nx.id }) }, '한 편 더 읽기'), h('button.go', { onclick: () => c.go('top') }, '오늘은 여기까지'))));
  })();
  return () => { live = false; removeEventListener('refit', fitText); stop(); c.save(); };
}
