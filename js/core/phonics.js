// 파닉스 수업 순서와 문제 만들기. 화면을 모르는 순수 함수만 둠
export const PARTS = { 1: ['소리', '쓰기', '듣기', '이어 읽기', '말하기', '만들기'], 2: ['이어 읽기', '말하기', '듣기', '그림', '만들기', '문장'] };
const mix = (a, r) => a.map(x => [r(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
const same = { c: 'k', k: 'c' }; // 소리가 같은 글자는 보기에 함께 넣지 않음
const others = (ch, pool, n, r) => mix([...new Set(pool)].filter(x => x !== ch && same[ch] !== x), r).slice(0, n);
// 지난 수업에서 아직 맞게 읽지 못한 낱말. 다음 수업의 말하기에 두 개까지 다시 나옴
export const retry = (say, L, LESSONS) => LESSONS.filter(l => l !== L).flatMap(l => l.words).filter((w, i, a) => say[w.w] === 0 && !L.words.some(x => x.w === w.w) && a.findIndex(x => x.w === w.w) === i).slice(0, 2);
export function steps(L, LESSONS, r = Math.random, old = []) {
  const at = LESSONS.indexOf(L), known = LESSONS.slice(0, at + 1), chs = known.flatMap(l => l.letters.map(x => x.ch)), all = chs.length < 4 ? [...chs, 'm', 'p', 'b'] : chs, ALPHA = LESSONS.flatMap(l => l.letters.map(x => x.ch));
  const blend = (w, s) => ({ k: 'blend', s, w }), build = (w, s) => { const need = [...w.w], ex = others('', (L.stage === 1 ? all : ALPHA).filter(c => !need.includes(c) && !need.includes(same[c])), 2, r); return { k: 'build', s, w, tiles: mix([...need, ...ex], r) }; };
  if (L.stage === 1) { const ls = L.letters;
    const hear = mix([...ls, ...ls], r).map(x => ({ k: 'hear', s: 2, ch: x.ch, opts: mix([x.ch, ...others(x.ch, all, 2, r)], r) }));
    const first = mix(ls.filter(x => x.ch !== 'x').flatMap(x => x.pics.map(p => ({ k: 'first', s: 2, ch: x.ch, p, opts: mix([x.ch, ...others(x.ch, all, 2, r)], r) }))), r).slice(0, 4);
    return [...ls.map(x => ({ k: 'card', s: 0, x })), ...ls.map(x => ({ k: 'trace', s: 1, ch: x.ch })), ...hear, ...first, ...L.words.map(w => blend(w, 3)), ...ls.map(x => ({ k: 'echo', s: 4, ch: x.ch })), ...[...old, ...L.words].map(w => ({ k: 'speak', s: 4, w })), ...L.words.map(w => build(w, 5))]; }
  // 보기 낱말: 같은 수업의 낱말과 모음만 다른 앞 수업 낱말에서
  const bank = known.filter(l => l.stage === 2 || l === L).flatMap(l => l.words), pick = (w, n) => { const o = []; for (const x of mix([...L.words, ...L.words, ...bank], r)) if (x.w !== w.w && x.pic !== w.pic && x.ko !== w.ko && !o.some(y => y.w === x.w || y.pic === x.pic)) o.push(x); return mix([w, ...o.slice(0, n)], r); };
  const [a, b] = [mix(L.words, r), mix(L.words, r)];
  return [...L.words.map(w => blend(w, 0)), ...[...old, ...mix(L.words, r).slice(0, 4)].map(w => ({ k: 'speak', s: 1, w })), ...a.slice(0, 5).map(w => ({ k: 'word', s: 2, w, opts: pick(w, 2) })), ...b.slice(0, 4).map(w => ({ k: 'pic', s: 3, w, opts: pick(w, 2) })), ...mix(L.words, r).slice(0, 4).map(w => build(w, 4)), ...L.sents.map(x => ({ k: 'read', s: 5, x }))];
}
