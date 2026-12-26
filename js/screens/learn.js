import { h, bar, prog, icon, wordEl, meanEl, exEl, sayBtn, toast } from '../ui.js'; import { sayWord, sayEx, record, playBlob } from '../core/audio.js';
import { learn, nextNew, quota, BUNDLE } from '../core/schedule.js'; import { shuffle, makeQ } from '../core/quiz.js'; import { askQ } from './question.js';
export default function (v, c, p) {
  const { S, book } = c, L = book.words; let live = true, cur = null; const q = quota(L, S, c.t), d = S.daily[c.t] || { nw: 0 };
  const top = h('div.grow', { style: 'display:flex' }), lab = h('span.muted'), box = h('div', { style: 'flex:1;min-height:0;display:flex;flex-direction:column;gap:.5rem' });
  const s = S.ls && S.ls.ids.every(k => book.byK.has(k)) ? S.ls : (S.ls = null);
  if (!s && !nextNew(L, S)) return end('새 단어를 모두 배웠어요', '이제 체크와 복습으로 오래 기억하면 돼요.');
  if (!s && !p.more && d.nw >= q.n) return end(d.nw ? `오늘 새 단어 ${d.nw}개를 배웠어요` : { weekend: '주말은 체크와 복습만 해요', behind: '밀린 복습부터 해요' }[q.why] || '오늘은 새 단어가 없어요', '더 배우고 싶으면 다섯 개씩 더 할 수 있어요.', true);
  function end(a, b, more) { v.replaceChildren(bar('학습하기', () => c.go('home')), h('div.center', h('h1', a), h('p.muted', b), h('div.row', h('button.sub', { onclick: () => c.go('home') }, '홈으로'), more && nextNew(L, S) && h('button.go', { onclick: () => c.go('learn', { more: true }) }, '더 배우기')))); }
  v.append(bar('학습하기', () => c.go('home'), top, lab), box);
  const st = s || (S.ls = { phase: 'sift', ids: [], i: 0, todo: [] }), W = k => book.byK.get(k), show = (t, a, b) => { lab.textContent = t; top.replaceChildren(prog(a, b)); };
  const press = (...bs) => new Promise(ok => box.append(h('div.foot', bs.map(([t, val, main]) => h(main ? 'button.go' : 'button.sub', { onclick: () => ok(val) }, t)))));
  const phases = {
    // 1 아는 단어 거르기: 안다고 하면 뜻과 철자를 확인해 건너뜀
    async sift() {
      while (live && st.ids.length < BUNDLE) { const w = nextNew(L, S, st.ids); if (!w) break; show(`아는 단어인지 보기 ${st.ids.length + 1} / ${BUNDLE}`, st.ids.length, BUNDLE);
        box.replaceChildren(h('div.ask', wordEl(w), sayBtn('듣기', () => sayWord(w)))); sayWord(w); const a = await press(['처음 봐요', 0, true], ['알아요', 1]); if (!live) return;
        let ok = a; if (a) for (const t of ['mean', 'spell']) { cur = askQ(box, makeQ(w, t, book)); ok = await cur; if (!live) return; if (!ok) break; }
        if (ok) { learn(L, S, w, c.t, true); toast(`${w.word}: 7일 뒤에 다시 확인해요`); } else st.ids.push(w.k); c.save(); }
      st.phase = st.ids.length ? 'show' : 'end'; st.i = 0;
    },
    // 2 보고 듣기
    async show() {
      for (; st.i < st.ids.length && live; st.i++) { const w = W(st.ids[st.i]); c.save(); show(`보고 듣기 ${st.i + 1} / ${st.ids.length}`, st.i, st.ids.length);
        const rec = h('button.say', { onclick: async () => { rec.disabled = true; try { rec.lastChild.textContent = '말해 보세요'; const b = await record(); rec.lastChild.textContent = '비교해 들어요'; await sayWord(w); await playBlob(b); } catch { toast('마이크를 쓸 수 없어요. 듣고 따라 말해 보세요.'); } rec.disabled = false; rec.lastChild.textContent = '녹음해서 비교'; } }, icon('mic'), '녹음해서 비교');
        box.replaceChildren(h('div.study', h('div.l', wordEl(w), w.chunks && h('div.chunks', w.chunks.join(' · ')), h('div.row', sayBtn('발음', () => sayWord(w)), navigator.mediaDevices && globalThis.MediaRecorder && rec)), h('div', meanEl(w), exEl(w), w.exKo && h('div.exko', w.exKo), h('div', sayBtn('예문 듣기', () => sayEx(w)))))); sayWord(w);
        const a = await press(...(st.i ? [['이전', -1]] : []), ['다음', 1, true]); if (!live) return; if (a < 0) st.i -= 2; }
      if (live) { st.phase = 'flip'; st.todo = shuffle(st.ids); }
    },
    // 3 떠올리기
    async flip() {
      while (st.todo.length && live) { const w = W(st.todo[0]); c.save(); show(`떠올리기 ${st.ids.length - new Set(st.todo).size + 1} / ${st.ids.length}`, st.ids.length - new Set(st.todo).size, st.ids.length);
        box.replaceChildren(h('div.ask', wordEl(w), sayBtn('듣기', () => sayWord(w)), h('p.muted', '뜻을 먼저 떠올려 보세요'))); sayWord(w); await press(['뜻 보기', 1, true]); if (!live) return;
        box.replaceChildren(h('div.ask', wordEl(w), meanEl(w), exEl(w), h('div.exko', w.exKo))); const ok = await press(['생각이 안 났어요', 0], ['떠올렸어요', 1, true]); if (!live) return; st.todo.shift(); if (!ok) st.todo.push(w.k); }
      if (live) { st.phase = 'quiz'; st.todo = shuffle(st.ids); }
    },
    // 4 바로 확인: 맞힌 단어부터 배운 것으로 저장
    async quiz() {
      const left = () => st.ids.filter(k => !S.words[k]).length; st.todo = st.todo.filter(k => !S.words[k]);
      while (st.todo.length && live) { const w = W(st.todo[0]); show(`바로 확인 ${st.ids.length - left() + 1} / ${st.ids.length}`, st.ids.length - left(), st.ids.length);
        cur = askQ(box, makeQ(w, 'mean', book)); const ok = await cur; if (!live) return; st.todo.shift(); if (ok) learn(L, S, w, c.t); else st.todo.push(w.k); c.save(); }
      if (live) st.phase = 'end';
    }
  };
  (async () => {
    while (live && phases[st.phase]) await phases[st.phase](); if (!live) return;
    const ws = st.ids.map(W); S.ls = null; c.save(); const n = (S.daily[c.t]?.nw || 0), rest = q.n - n, more = nextNew(L, S);
    v.replaceChildren(bar('학습하기', () => c.go('home')), h('div.center', h('h1', ws.length ? `단어 ${ws.length}개를 배웠어요` : '아는 단어를 건너뛰었어요'), h('div.chips', ws.map(w => h('button', { onclick: () => sayWord(w) }, h('span.en', w.word), ' ', w.mean.split(/[;,]/)[0]))), h('p.muted', rest > 0 ? `오늘 ${rest}개가 남았어요` : '오늘 목표를 채웠어요. 내일 체크하기에서 다시 만나요.'), h('div.row', h('button' + (rest > 0 ? '.sub' : '.go'), { onclick: () => c.go('home') }, '홈으로'), more && h('button' + (rest > 0 ? '.go' : '.sub'), { onclick: () => c.go('learn', { more: true }) }, rest > 0 ? '이어서 배우기' : '더 배우기'))));
  })();
  return () => { live = false; cur?.cancel(); c.save(); };
}
