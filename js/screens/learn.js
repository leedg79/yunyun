// 순환 학습: 5개씩 보고 들은 뒤, 배운 단어를 섞어 다섯 활동(뜻·듣기·말하기·예문·철자)을 돌림
import { h, bar, prog, wordEl, meanEl, exEl, sayBtn } from '../ui.js'; import { sayWord, sayEx, autoSay } from '../core/audio.js'; import { speakTry } from './speak.js';
import { nextNew } from '../core/schedule.js'; import { makeQ, anyType } from '../core/quiz.js'; import { askQ } from './question.js'; import { gaugeBtn, cellsEl, cellNames } from './today.js';
import { syncToday, addExtra, todayStat, pickNext, mark, newCycle, actType, cellsOf, area, tomorrow } from '../core/cycle.js';
const REST = 1800, MIN = 600;
export default function (v, c, p) {
  const { S, book } = c, L = book.words, cy = newCycle(), W = k => book.byK.get(k), home = () => c.go('home'); let live = true, cur = null, t0 = c.t, s0 = S.daily[t0]?.learn || 0;
  const spent = () => { if (c.t !== t0) { t0 = c.t; s0 = 0; } return (S.daily[t0]?.learn || 0) - s0; };
  const top = h('div.grow', { style: 'display:flex' }), now = h('div.now'), box = h('div.stage'), g = gaugeBtn(c);
  const frame = () => v.replaceChildren(bar('학습하기', home, top, now, g), box);
  const press = (...bs) => new Promise(ok => box.append(h('div.foot', bs.map(([t, val, main]) => h(main ? 'button.go' : 'button.sub', { onclick: () => ok(val) }, t)))));
  const gauge = k => { const x = todayStat(L, S, c.t), [a, b] = x.study[0] < x.study[1] || !x.extra[1] ? x.study : x.extra; top.replaceChildren(prog(a, b)); g.upd(); if (k) now.replaceChildren(cellNames('.on'), cellsEl(cellsOf(S, k))); };
  async function intro(ks) {
    for (let i = 0; i < ks.length; i++) { const w = W(ks[i]); gauge(); now.replaceChildren(h('span.muted', `새 단어 ${i + 1} / ${ks.length}`));
      box.replaceChildren(h('div.study', h('div.l', wordEl(w), w.chunks && h('div.chunks', w.chunks.join(' · ')), sayBtn('발음', () => sayWord(w))), h('div', meanEl(w), exEl(w), w.exKo && h('div.exko', w.exKo), h('div', sayBtn('예문 듣기', () => sayEx(w)))))); autoSay(w, 'first');
      const a = await press(...(i ? [['이전', -1]] : []), ['다음', 1, true]); if (!live) return; if (a < 0) i -= 2; }
    for (const k of ks) S.act[k] = [0, 0, 0, 0, 0]; c.save();
  }
  // 말하기: 인식 결과로 막지 않고, 말해 보면 넘어감
  function speak(w, hit) {
    return new Promise(done => { const next = h('button.go', { disabled: true, onclick: () => done(true) }, '다음'); let first = true;
      const tried = () => { next.disabled = false; if (first) { first = false; hit(true); } }, sp = speakTry(w, book, tried);
      box.replaceChildren(h('div.ask', h('div.muted', '소리 내어 말하기'), wordEl(w), meanEl(w), h('div.row', sayBtn('듣기', () => sayWord(w)), sp.btn), sp.out), h('div.foot', next));
      if (!sp.btn) sayWord(w).then(() => setTimeout(tried, 2000)); });
  }
  async function act(w, cat) {
    const type = cat === 'again' ? anyType(w, book) : actType(w, cat, S.act[w.k], book); gauge(w.k); let ok;
    const hit = r => { ok = r; area(S, c.t, type, r); mark(cy, S, L, w, cat, type, r, c.t); c.save(); gauge(w.k); };
    if (type === 'speak') await speak(w, hit); else { cur = askQ(box, makeQ(w, type, book), hit); await cur; } return ok;
  }
  async function run() {
    frame(); if (p.more && syncToday(L, S, c.t).words.every(k => S.words[k])) addExtra(L, S, c.t); p = {};
    const missed = () => S.today.words.filter(k => S.words[k] && S.miss[k] > 0);
    while (live) { const d = syncToday(L, S, c.t); if (spent() >= REST) return rest();
      const x = pickNext(cy, S, d.words); if (!x) break;
      if (x.intro) await intro(x.intro); else await act(W(x.k), x.cat); if (!live) return; }
    // 10분보다 일찍 끝나면 틀렸던 단어를 한 번 더
    let last = ''; while (live && spent() < MIN && (S.daily[c.t]?.learn || 0) < MIN && missed().length) { const m = missed(), k = m.find(x => x !== last) || m[0]; last = k; if (await act(W(k), 'again')) S.miss[k] = 0; else if (++S.miss[k] > 6) S.miss[k] = 0; if (!live) return; }
    if (live) end();
  }
  function rest() { s0 = S.daily[c.t]?.learn || 0; const x = todayStat(L, S, c.t); v.replaceChildren(bar('학습하기', home, h('div.grow'), g), h('div.center', h('h1', '30분 동안 공부했어요'), h('p.muted', `단어 ${x.learned}개를 다 배웠어요. 쉬었다가 이어서 하면 돼요.`), h('div.row', h('button.sub', { onclick: run }, '이어서 하기'), h('button.go', { onclick: home }, '홈으로')))); g.upd(); }
  function end() {
    const x = todayStat(L, S, c.t), ws = x.words.filter(k => S.words[k]).map(W), more = nextNew(L, S), n = tomorrow(L, S, c.t); g.upd(); c.save();
    v.replaceChildren(bar('학습하기', home, h('div.grow'), g), h('div.center', h('h1', ws.length ? `오늘 단어 ${ws.length}개를 배웠어요` : more ? '주말은 체크와 복습만 해요' : '새 단어를 모두 배웠어요'),
      ws.length > 0 && h('div.chips', ws.map(w => h('button', { onclick: () => sayWord(w) }, h('span.en', w.word), ' ', w.mean.split(/[;,]/)[0]))),
      h('p.muted', `내일 체크할 문제는 ${n}개예요.`, more && ` 한 묶음 더 하면 ${n + 5}개가 돼요.`),
      h('div.row', h('button' + (ws.length ? '.go' : '.sub'), { onclick: home }, '홈으로'), ws.length > 0 && h('button.sub', { onclick: () => c.go('mine') }, '내 문장 쓰기'), more && h('button' + (ws.length ? '.sub' : '.go'), { onclick: () => { p = { more: true }; run(); } }, '한 묶음 더'))));
  }
  run(); return () => { live = false; cur?.cancel(); c.save(); };
}
