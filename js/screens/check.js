import { h, bar, prog, dialog } from '../ui.js'; import { checkQueue, applyCheck, sweepAnswer, letterStat, ROUND } from '../core/schedule.js'; import { shuffle, planTypes, makeQ, TYPES } from '../core/quiz.js'; import { askQ } from './question.js'; import { gaugeBtn } from './today.js'; import { area } from '../core/cycle.js';
export default function (v, c) {
  const { S, book } = c, L = book.words, all = checkQueue(L, S, c.t); let live = true, cur = null;
  if (!all.length) { v.append(bar('체크하기', () => c.go('home')), h('div.center', h('h1', '지금 체크할 단어가 없어요'), h('p.muted', Object.keys(S.words).length ? '오늘 배운 단어는 내일부터 체크해요.' : '먼저 새 단어를 배우거나 배운 진도를 표시해 주세요.'), h('div.row', h('button.sub', { onclick: () => c.go('home') }, '홈으로'), h('button.go', { onclick: () => c.go('learn') }, '학습하기')))); return; }
  const items = shuffle(all.slice(0, ROUND)), box = h('div', { style: 'flex:1;min-height:0;display:flex;flex-direction:column;gap:.5rem' }), top = h('div.grow'), cnt = h('span.muted'), g = gaugeBtn(c);
  v.append(bar('체크하기', () => c.go('home'), top, cnt, g), box); top.style.display = 'flex';
  (async () => {
    const wrong = [], types = planTypes(items, S, book); let good = 0;
    for (let i = 0; i < items.length && live; i++) {
      const { w, kind } = items[i], r = S.words[w.k]; if (!r) continue; top.replaceChildren(prog(i, items.length)); cnt.textContent = `${i + 1} / ${items.length}`;
      const type = types[i]; cur = askQ(box, makeQ(w, type, book)); const ok = await cur; if (!live) return; area(S, c.t, type, ok);
      applyCheck(S, w.k, ok, c.t, { kind, type, side: TYPES[type].side }); if (kind === 'sweep') sweepAnswer(L, S, w, ok, c.t); c.save(); g.upd(); if (ok) good++; else wrong.push(w);
    }
    if (!live) return; await relearn(); if (!live) return; const rest = checkQueue(L, S, c.t).length;
    v.replaceChildren(bar('체크하기', () => c.go('home')), h('div.center', h('div.score', Math.round(good / items.length * 100), h('span', { style: 'font-size:1.3rem' }, '점')), h('p', `${items.length}문제 중 ${good}개를 맞혔어요`), wrong.length > 0 && h('div.chips', wrong.map(w => h('button', h('span.en', w.word), ' ', w.mean.split(/[;,]/)[0]))), h('div.row', rest > 0 && h('button' + (wrong.length ? '.sub' : '.go'), { onclick: () => c.go('check') }, `이어서 체크 (${rest}문제 남음)`), h('button' + (wrong.length || !rest ? '.go' : '.sub'), { onclick: () => c.go('review') }, wrong.length ? '틀린 단어 복습하기' : '복습하기'))));
  })();
  // 표시한 진도의 정답률이 60% 미만인 글자는 다시 배울지 물어봄
  async function relearn() {
    for (const l of new Set(items.filter(x => x.kind === 'mark').map(x => x.w.letter))) { const s = letterStat(L, S, l, c.t); if (S.asked[l] || s.done - s.marked < 10 || s.acc >= .6) continue; S.asked[l] = c.t;
      if (await dialog(`${l} 단어를 다시 배울까요?`, `지금까지 ${Math.round(s.acc * 100)}%를 맞혔어요. 다시 배우기를 고르면 ${l}에서 틀렸거나 아직 확인하지 않은 단어를 학습하기에 넣어요.`, [['그대로 할게요', 0], ['다시 배우기', 1, true]])) for (const w of L) { const r = S.words[w.k]; if (w.letter === l && r && (r.st === 'M' || r.wr)) delete S.words[w.k]; } c.save(); }
  }
  return () => { live = false; cur?.cancel(); };
}
