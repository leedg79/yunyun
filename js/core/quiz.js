// 문제 만들기. 새 문제 종류는 TYPES에 항목 하나를 추가하면 됨
export const shuffle = (a, r = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const lettersOnly = s => s.toLowerCase().replace(/[^a-z]/g, '');

export function prepBook(b) {
  const n = {};
  b.words.forEach((w, i) => { const x = w.word.toLowerCase(); n[x] = (n[x] || 0) + 1; w.k = n[x] > 1 ? x + '#' + n[x] : x; w.i = i; });
  b.byId = new Map(b.words.map(w => [w.id, w])); b.byK = new Map(b.words.map(w => [w.k, w]));
  b.letters = [...new Set(b.words.map(w => w.letter))];
  b.mates = { spell: new Map(), sound: new Map() };
  (b.groups || []).forEach((g, i) => { g.i = i; const m = b.mates[g.type]; if (m) for (const x of g.words) m.set(x, [...new Set([...(m.get(x) || []), ...g.words.filter(y => y !== x)])]); });
  return b;
}
const tok = m => m.replace(/\([^)]*\)/g, '').split(/[;,]/).map(s => s.trim()).filter(Boolean);
export const clash = (a, b) => a.id === b.id || (a.avoid || []).includes(b.id) || (b.avoid || []).includes(a.id) || tok(a.mean).some(x => tok(b.mean).includes(x));

function pick(w, book, first, ok, n, rnd) {
  const out = [], add = c => { if (out.length < n && ok(c) && !out.some(o => o === c || clash(o, c))) out.push(c); };
  shuffle(first, rnd).slice(0, 2).forEach(add);
  const near = shuffle(book.words.filter(x => Math.abs(x.i - w.i) < 250 && x.pos.split(',')[0] === w.pos.split(',')[0]), rnd);
  near.forEach(add); if (out.length < n) shuffle(book.words, rnd).forEach(add);
  return out;
}
const mates = (w, book, t) => (book.mates[t].get(w.id) || []).map(i => book.byId.get(i)).filter(Boolean);

// 빈칸 자리: 헷갈리는 짝이 있으면 다른 글자를, 없으면 가운데 모음을 우선
export function maskOf(w, book, rnd = Math.random) {
  const s = w.word, pos = [...s].map((c, i) => /[a-z]/i.test(c) ? i : -1).filter(i => i >= 0);
  if (pos.length < 3) return null;
  const m = mates(w, book, 'spell').filter(x => x.word.length === s.length)[0];
  if (m) { const d = pos.filter(i => m.word[i].toLowerCase() !== s[i].toLowerCase()); if (d.length && d.length <= 3) return d; }
  const n = pos.length <= 4 ? 1 : pos.length <= 7 ? 2 : 3, mid = pos.slice(1);
  const v = mid.filter(i => /[aeiou]/i.test(s[i]));
  return [...shuffle(v, rnd), ...shuffle(mid.filter(i => !v.includes(i)), rnd)].slice(0, n).sort((a, b) => a - b);
}

const homo = (w, book) => { const bad = new Set(mates(w, book, 'sound').map(x => x.id)); return c => !bad.has(c.id) && c.word.toLowerCase() !== w.word.toLowerCase() && !clash(w, c); };
const four = (w, book, rnd, ok = c => !clash(w, c)) => shuffle([w, ...pick(w, book, mates(w, book, 'spell'), ok, 3, rnd)], rnd);
// ask: 무엇을 보여주는지(word 단어 · sound 소리 · mean 뜻 · ex 예문) / show: 보기 글자 / side: 확인하는 쪽 / easy: 갓 배운 단어에도 냄
export const TYPES = {
  mean: { name: '뜻 고르기', easy: true, side: 'mean', ask: 'word', can: () => true, make: (w, b, r) => ({ options: four(w, b, r), show: 'mean' }) },
  listen: { name: '듣고 단어 고르기', easy: true, side: 'mean', ask: 'sound', can: () => true, make: (w, b, r) => ({ options: four(w, b, r, homo(w, b)), show: 'word' }) },
  hear: { name: '듣고 뜻 고르기', easy: true, side: 'mean', ask: 'sound', can: () => true, make: (w, b, r) => ({ options: four(w, b, r, homo(w, b)), show: 'mean' }) },
  word: { name: '뜻 보고 단어 고르기', easy: true, side: 'mean', ask: 'mean', can: () => true, make: (w, b, r) => ({ options: four(w, b, r), show: 'word' }) },
  cloze: { name: '예문에 맞는 단어 고르기', easy: true, side: 'mean', ask: 'ex', can: w => !!blankSentence(w), make: (w, b, r) => ({ options: four(w, b, r), show: 'word', ex: blankSentence(w) }) },
  order: { name: '예문 완성하기', learnOnly: true, side: 'mean', ask: 'ko', can: w => !!orderTokens(w), make: (w, b, r) => { const o = orderTokens(w); let s = shuffle(o.tokens, r); for (let i = 0; i < 5 && s.join(' ') === o.tokens.join(' '); i++) s = shuffle(o.tokens, r); return { ...o, pool: s }; } },
  blank: { name: '빈칸 채우기', side: 'form', ask: 'mean', can: (w, b) => !!maskOf(w, b, () => .5), make: (w, b, r) => ({ mask: maskOf(w, b, r) }) },
  spell: { name: '철자 쓰기', side: 'form', ask: 'mean', can: w => lettersOnly(w.word).length > 1, make: w => ({ mask: [...w.word].map((c, i) => /[a-z]/i.test(c) ? i : -1).filter(i => i >= 0) }) }
};
export const typesFor = (w, r, book) => {
  const all = Object.keys(TYPES).filter(t => !TYPES[t].learnOnly && TYPES[t].can(w, book) && (r.st === 'M' || r.ok >= 2 || TYPES[t].easy));
  const side = r.need ? all.filter(t => TYPES[t].side === r.need) : all; return side.length ? side : all;
};
// 한 회의 문제 종류를 고르게 섞음: 바로 앞과 같은 종류, 그 단어의 지난번 종류를 피하고 적게 나온 종류를 먼저
export function planTypes(items, S, book, rnd = Math.random) {
  const n = {}; let prev = '';
  return items.map(({ w }) => { const r = S.words[w.k], c = typesFor(w, r, book), avoid = [t => t !== prev && t !== r.lt, t => t !== prev, () => true].map(f => c.filter(f)).find(x => x.length);
    const lo = Math.min(...avoid.map(t => n[t] || 0)), best = avoid.filter(t => (n[t] || 0) === lo); prev = best[Math.floor(rnd() * best.length)]; n[prev] = (n[prev] || 0) + 1; return prev; });
}
export const easyType = (w, book, prev = '', rnd = Math.random) => { const c = Object.keys(TYPES).filter(t => TYPES[t].easy && t !== prev && TYPES[t].can(w, book)); return c[Math.floor(rnd() * c.length)]; };
export const anyType = (w, book, prev = '', rnd = Math.random) => { const c = Object.keys(TYPES).filter(t => t !== prev && !TYPES[t].learnOnly && TYPES[t].can(w, book)); return c[Math.floor(rnd() * c.length)]; };
export const matesOf = (w, book) => mates(w, book, 'spell').slice(0, 3);
export const sameSound = (w, book) => [w, ...mates(w, book, 'sound')].map(x => lettersOnly(x.word));
export const makeQ = (w, type, book, rnd = Math.random) => ({ w, type, ...TYPES[type].make(w, book, rnd) });

// 집중 묶음: 배운 단어가 2개 이상인 묶음을 5~6단어까지. 철자가 비슷한 묶음은 각각 한 번 이상 맞힌 뒤에만
export function focusGroups(book, S, t, rnd = Math.random) {
  const known = (g, x) => { const w = book.byId.get(x), r = w && S.words[w.k]; return r && r.st !== 'M' && (g.type !== 'spell' || r.ok > 0) ? w : null; };
  const c = (book.groups || []).map(g => ({ g, ws: g.words.map(x => known(g, x)).filter(Boolean).slice(0, 6) })).filter(x => x.ws.length > 1)
    .map(x => ({ ...x, p: (S.groupSeen[book.id + ':' + x.g.i] ?? -999) - (x.ws.some(w => S.words[w.k].wr || S.words[w.k].ng > 0) ? 14 : 0) + rnd() * 5 })).sort((a, b) => a.p - b.p);
  const out = [], used = new Set(); let n = 0;
  for (const x of c) { if (n >= 5) break; if (n + x.ws.length > 6 || x.ws.some(w => used.has(w.k))) continue; out.push(x); x.ws.forEach(w => used.add(w.k)); n += x.ws.length; }
  return out;
}
// 예문 낱말 순서 맞추기: 한 문장, 낱말 3~8개만
export function orderTokens(w) {
  if (w.skipEx || !w.exKo || /[.!?,]./.test(w.ex.replace(/[.!?]$/, '').replace(/\d,\d/g, ''))) return null;
  const m = w.ex.match(/^(.*?)([.!?])$/); if (!m) return null; const tokens = m[1].split(/\s+/); return tokens.length >= 3 && tokens.length <= 8 ? { tokens, end: m[2] } : null;
}
export function blankSentence(w) {
  if (w.skipEx || /[ .,']/.test(w.word)) return null;
  const m = w.ex.match(new RegExp('\\b' + w.word.replace(/-/g, '\\-') + '\\b', 'i'));
  return m ? [w.ex.slice(0, m.index), w.ex.slice(m.index + m[0].length)] : null;
}
