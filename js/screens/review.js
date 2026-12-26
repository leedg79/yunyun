import { h, bar, prog, wordEl, meanEl, exEl, sayBtn } from '../ui.js'; import { sayWord, autoSay } from '../core/audio.js'; import { day } from '../core/schedule.js'; import { focusGroups, spaced, blankSentence, shuffle } from '../core/quiz.js';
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
export default function (v, c, p) {
  const { S, book } = c, L = book.words; let live = true;
  const seen = w => S.words[w.k] && S.words[w.k].st !== 'M';
  const wrong = p.letter ? L.filter(w => w.letter === p.letter && seen(w)).sort((a, b) => (S.words[b.k].wr - S.words[a.k].wr) || S.words[a.k].last - S.words[b.k].last).slice(0, 10) : L.filter(w => S.words[w.k]?.wr).slice(0, 20);
  const gs = p.letter ? [] : focusGroups(book, S, c.t), steps = [];
  for (const w of wrong) steps.push({ kind: 'card', w });
  for (const { g, ws } of gs) { steps.push({ kind: 'group', g, ws }); if (g.type === 'spell') for (const w of shuffle(ws)) { const b = blankSentence(w); if (b) steps.push({ kind: 'pick', w, ws, b }); } }
  const inB = gs.flatMap(x => x.ws); for (const w of spaced(inB)) steps.push({ kind: 'card', w });
  const title = p.letter ? `${p.letter} 복습하기` : '복습하기';
  if (!steps.length) { v.append(bar(title, () => c.go('home')), h('div.center', h('h1', '아직 복습할 단어가 없어요'), h('p.muted', '단어를 배우고 체크하면 틀린 단어와 헷갈리는 단어가 여기에 모여요.'), h('button.go', { onclick: () => c.go('home') }, '홈으로'))); return; }
  const top = h('div.grow', { style: 'display:flex' }), lab = h('span.muted'), box = h('div', { style: 'flex:1;min-height:0;display:flex;flex-direction:column;gap:.5rem' }); v.append(bar(title, () => c.go('home'), top, lab), box);
  const press = (...bs) => new Promise(ok => box.append(h('div.foot', bs.map(([t, val, main]) => h(main ? 'button.go' : 'button.sub', { onclick: () => ok(val) }, t)))));
  const again = {};
  (async () => {
    for (let i = 0; i < steps.length && live; i++) { const s = steps[i], { w } = s; top.replaceChildren(prog(i, steps.length)); lab.textContent = s.kind === 'group' ? TITLE[s.g.type] : S.words[w?.k]?.wr ? '틀린 단어' : '집중 묶음'; if (p.letter && s.kind === 'card') lab.textContent = `${i + 1} / ${steps.length}`;
      if (s.kind === 'group') { S.groupSeen[book.id + ':' + s.g.i] = c.t; box.replaceChildren(h('div.cmp' + (s.ws.length > 3 ? '.many' : ''), s.ws.map(x => h('button', { onclick: () => sayWord(x), 'aria-label': x.word + ' 듣기' }, mark(x, s.ws, s.g.type), h('div.mean', x.mean))))); box.append(h('p.muted', { style: 'text-align:center' }, '단어를 누르면 소리를 들을 수 있어요')); await press(['다음', 1, true]); }
      else if (s.kind === 'pick') { let ok; const pr = new Promise(r => { ok = r; }), bs = s.ws.map(x => h('button.opt.en', { onclick: () => { for (const [k, b] of bs.entries()) { b.style.pointerEvents = 'none'; if (s.ws[k] === w) b.classList.add('good'); else if (s.ws[k] === x) b.classList.add('bad'); } gap.textContent = w.word; autoSay(w, x === w ? 'right' : 'wrong'); ok(); } }, x.word)); const gap = h('b', '　　　　'); gap.style.borderBottom = '3px solid var(--caramel)';
        box.replaceChildren(h('div.ask', h('div.muted', '빈칸에 맞는 단어는?'), h('div.ex', { lang: 'en', style: 'font-size:1.5rem' }, s.b[0], gap, s.b[1]), h('div.exko', w.exKo)), h('div.opts', bs)); await pr; if (!live) return; await press(['다음', 1, true]); }
      else { box.replaceChildren(h('div.ask', wordEl(w), sayBtn('듣기', () => sayWord(w)))); autoSay(w, 'ask'); await press(['뜻 보기', 1, true]); if (!live) return;
        box.replaceChildren(h('div.ask', wordEl(w), meanEl(w), exEl(w), h('div.exko', w.exKo), sayBtn('듣기', () => sayWord(w)))); const ok = await press(['한 번 더 볼래요', 0], ['알겠어요', 1, true]); if (!live) return;
        if (ok) { S.words[w.k].wr = 0; } else if ((again[w.k] = (again[w.k] || 0) + 1) <= 3) steps.splice(Math.min(steps.length, i + 4), 0, { kind: 'card', w }); c.save(); } }
    if (!live) return; if (!p.letter && !L.some(w => S.words[w.k]?.wr)) day(S, c.t).rv = 1; c.save(); const rest = L.filter(w => S.words[w.k]?.wr).length;
    v.replaceChildren(bar(title, () => c.go('home')), h('div.center', h('h1', '복습을 마쳤어요'), h('p.muted', rest ? `틀린 단어가 ${rest}개 더 있어요` : '틀렸던 단어는 내일 체크하기에 다시 나와요.'), h('div.row', h('button.sub', { onclick: () => c.go('home') }, '홈으로'), rest ? h('button.go', { onclick: () => c.go('review') }, '이어서 복습') : !p.letter && h('button.go', { onclick: () => c.go('learn') }, '학습하기'))));
  })();
  return () => { live = false; };
}
