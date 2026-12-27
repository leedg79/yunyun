import { h, bar, prog, wordEl, meanEl, exEl, sayBtn } from '../ui.js'; import { sayWord, sayEx, autoSay } from '../core/audio.js'; import { day, BUNDLE } from '../core/schedule.js'; import { focusGroups, blankSentence, shuffle, makeQ, clash } from '../core/quiz.js'; import { drill, area } from '../core/cycle.js'; import { askQ } from './question.js'; import { gaugeBtn } from './today.js';
const TITLE = { spell: '철자가 비슷한 단어', sound: '소리가 같거나 비슷한 단어', rhyme: '끝소리가 같은 단어', family: '뜻이 이어지는 단어', compound: '합쳐진 단어' };
// 묶음 안에서 볼 곳을 표시: 철자 묶음은 다른 글자, 나머지는 함께 가진 부분
function mark(w, ws, type) {
  const s = w.word, e = h('div.word', { lang: 'en' });
  if (type === 'spell') { const o = ws.filter(x => x !== w).map(x => x.word.toLowerCase()); const same = o.length === 1 && o[0].length === s.length;
    if (same) { [...s].forEach((c, i) => e.append(c.toLowerCase() === o[0][i] ? c : h('em', c))); return e; }
    if (o.length === 1) { const a = s.toLowerCase(), b = o[0]; let i = 0; while (i < a.length && a[i] === b[i]) i++; let j = 0; while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++; e.append(s.slice(0, i), a.length - j > i ? h('em', s.slice(i, a.length - j)) : '', s.slice(a.length - j)); return e; } }
  if (type === 'rhyme') { let n = 1; const lo = ws.map(x => x.word.toLowerCase()); while (lo.every(x => x.length > n && x.slice(-n - 1) === lo[0].slice(-n - 1))) n++; e.append(s.slice(0, -n), h('s', s.slice(-n))); return e; }
  if (type === 'family' || type === 'compound') { const b = ws.map(x => x.word).filter(x => x !== s && s.toLowerCase().includes(x.toLowerCase())).sort((a, z) => z.length - a.length)[0]; if (b) { const i = s.toLowerCase().indexOf(b.toLowerCase()); e.append(s.slice(0, i), h('s', s.slice(i, i + b.length)), s.slice(i + b.length)); return e; } }
  e.append(s); return e;
}
// 한 묶음: 다시 보기 → 다시 풀기(다른 종류로 두 번) → 하루 한 번 헷갈리는 단어 비교. 점수와 다음 날짜에는 반영하지 않음
export default function (v, c, p) {
  const { S, book } = c, L = book.words, did = new Set(); let live = true, cur = null;
  const seen = w => S.words[w.k] && S.words[w.k].st !== 'M' && (!p.letter || w.letter === p.letter), wrong = () => L.filter(w => seen(w) && S.words[w.k].wr);
  // 틀린 단어가 없으면 오래 안 본 단어를 골라 줌
  const bundle = () => { const a = wrong(); return (a.length ? a : L.filter(w => seen(w) && !did.has(w.k)).sort((a, b) => S.words[b.k].ng - S.words[a.k].ng || S.words[a.k].last - S.words[b.k].last)).slice(0, BUNDLE); };
  const title = p.letter ? `${p.letter} 복습하기` : '복습하기', home = () => c.go('home');
  const top = h('div.grow', { style: 'display:flex' }), lab = h('span.muted'), box = h('div.stage'), g = gaugeBtn(c), show = (t, a, b) => { lab.textContent = t; top.replaceChildren(prog(a, b)); };
  const press = (...bs) => new Promise(ok => box.append(h('div.foot', bs.map(([t, val, main]) => h(main ? 'button.go' : 'button.sub', { onclick: () => ok(val) }, t)))));
  async function words(ws) {
    const total = ws.length * 3; for (let i = 0; i < ws.length; i++) { const w = ws[i]; show(`다시 보기 ${i + 1} / ${ws.length}`, i, total);
      box.replaceChildren(h('div.study', h('div.l', wordEl(w), w.chunks && h('div.chunks', w.chunks.join(' · ')), sayBtn('발음', () => sayWord(w))), h('div', meanEl(w), exEl(w), w.exKo && h('div.exko', w.exKo), h('div', sayBtn('예문 듣기', () => sayEx(w)))))); autoSay(w, 'first'); const a = await press(...(i ? [['이전', -1]] : []), ['다음', 1, true]); if (!live) return; if (a < 0) i -= 2; }
    const d = drill(ws, book); let n = 0;
    while (d.left) { show(`다시 풀기 ${ws.length - d.left} / ${ws.length}`, ws.length + n, total); const x = d.next(); cur = askQ(box, makeQ(x.w, x.type, book)); const ok = await cur; if (!live) return; area(S, c.t, x.type, ok); if (ok) n++;
      const w = d.done(ok); if (w) { did.add(w.k); if (S.words[w.k].wr) { S.words[w.k].wr = 0; const q = day(S, c.t); q.rw = (q.rw || 0) + 1; } g.upd(); } c.save(); }
  }
  async function groups() {
    const gs = focusGroups(book, S, c.t); for (const { g: gr, ws } of gs) { show(TITLE[gr.type], 0, ws.length + 1);
      box.replaceChildren(h('div.cmp' + (ws.length > 3 ? '.many' : ''), ws.map(x => h('button', { onclick: () => sayWord(x), 'aria-label': x.word + ' 듣기' }, mark(x, ws, gr.type), h('div.mean', x.mean)))), h('p.muted', { style: 'text-align:center' }, '단어를 누르면 소리를 들을 수 있어요')); await press(['다음', 1, true]); if (!live) return;
      const todo = shuffle(ws).filter(w => ws.filter(x => x === w || !clash(w, x)).length > 1); let n = 0; const all = todo.length;
      for (let i = 0; i < todo.length && i < all * 3; i++) { const w = todo[i], ex = blankSentence(w); show(TITLE[gr.type], ++n, todo.length + 1); cur = askQ(box, { w, type: ex ? 'cloze' : 'word', ex, show: 'word', options: shuffle(ws.filter(x => x === w || !clash(w, x))).sort((a, b) => (b === w) - (a === w)).slice(0, 4).sort(() => Math.random() - .5) }); const ok = await cur; if (!live) return; area(S, c.t, ex ? 'cloze' : 'word', ok); if (!ok) todo.push(w); }
      S.groupSeen[book.id + ':' + gr.i] = c.t; c.save(); }
    day(S, c.t).rv = 1; c.save(); g.upd();
  }
  async function run() {
    const ws = bundle(); v.replaceChildren(bar(title, home, top, lab, g), box); g.upd();
    if (ws.length) await words(ws); if (!live) return; if (!p.letter && !S.daily[c.t]?.rv) await groups(); if (!live) return;
    const rest = wrong().length, more = bundle().length;
    v.replaceChildren(bar(title, home, h('div.grow'), g), h('div.center', h('h1', rest ? `틀린 단어가 ${rest}개 남았어요` : '복습을 마쳤어요'), ws.length > 0 && h('div.chips', ws.map(w => h('button', { onclick: () => sayWord(w) }, h('span.en', w.word), ' ', w.mean.split(/[;,]/)[0]))), h('p.muted', rest ? '한 묶음씩 이어서 할 수 있어요' : '틀렸던 단어는 내일 체크하기에 다시 나와요'),
      h('div.row', h('button.sub', { onclick: home }, '홈으로'), more > 0 && h('button' + (rest ? '.go' : '.sub'), { onclick: run }, '한 묶음 더'), !rest && !p.letter && h('button.go', { onclick: () => c.go('learn') }, '학습하기'))));
  }
  if (!L.some(seen)) v.append(bar(title, home), h('div.center', h('h1', '아직 복습할 단어가 없어요'), h('p.muted', '단어를 배우고 체크하면 틀린 단어와 헷갈리는 단어가 여기에 모여요.'), h('button.go', { onclick: home }, '홈으로')));
  else run();
  return () => { live = false; cur?.cancel(); };
}
