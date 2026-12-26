import { h, bar, dialog, toast } from '../ui.js'; import { markUpTo, unmarkAll, markedRec, nextNew } from '../core/schedule.js';
export default function (v, c) {
  const { S, book } = c, L = book.words; let l = nextNew(L, S)?.letter || book.letters[0]; const lets = h('div.lets'), grid = h('div.marks.scroll'), info = h('p.muted');
  function draw() {
    lets.replaceChildren(...book.letters.map(x => h('button' + (x === l ? '.on' : ''), { onclick: () => { l = x; draw(); grid.scrollTop = 0; } }, x)));
    grid.replaceChildren(...L.filter(w => w.letter === l).map(w => { const r = S.words[w.k]; return h('button.mk' + (r ? r.st === 'M' ? '.m' : '.l' : ''), { onclick: () => tap(w), lang: 'en' }, w.word); }));
    const m = L.filter(w => S.words[w.k]?.st === 'M').length; info.textContent = m ? `배웠다고 표시한 단어 ${m}개. 체크하기에서 하루 30개씩 뜻과 철자를 확인해요.` : '교재에서 마지막으로 배운 단어를 누르면 그 앞의 단어를 한꺼번에 표시해요.';
  }
  async function tap(w) {
    const r = S.words[w.k], n = L.slice(0, w.i + 1).filter(x => !S.words[x.k]).length, bs = [['닫기', 0]];
    if (r?.st === 'M') bs.push(['이 단어 표시 지우기', 'un']); if (r && r.st !== 'M') bs.push(['처음부터 다시 배우기', 're']); if (!r) bs.push(['이 단어만 표시', 'one']); if (n > (r ? 0 : 1) || n === 1 && !r) bs.push(['여기까지 배웠어요', 'to', true]);
    const a = await dialog(w.word, h('div', h('p', w.mean), n > 0 && h('p.muted', `여기까지 표시하면 ${n}개가 새로 표시돼요.`)), bs); if (!a) return;
    if (a === 'to') toast(`${markUpTo(L, S, w.i, c.t)}개를 배운 단어로 표시했어요.`); if (a === 'one') S.words[w.k] = markedRec(c.t); if (a === 'un' || a === 're') delete S.words[w.k]; S.ls = null; c.save(); draw();
  }
  v.append(bar('배운 진도', () => c.go('home'), h('div.grow'), h('button.ib', { onclick: async () => { if (await dialog('표시를 모두 지울까요?', '아직 확인하지 않은 표시만 지워요. 앱에서 배우거나 체크한 기록은 그대로 있어요.', [['그대로 두기', 0], ['모두 지우기', 1, true]])) { toast(`${unmarkAll(L, S)}개의 표시를 지웠어요.`); c.save(); draw(); } } }, '표시 모두 지우기')), h('div.bar', lets), info, grid); draw();
}
