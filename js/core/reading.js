// 하루 한 페이지 읽기: 글 내용 읽기, 낱말 뜻 찾기, 진행 계산. 화면을 모르는 순수 함수만 둠
import { sentence } from './grammar.js';
const f = l => l.split('|').map(x => x.trim());
export function parse(src) {
  const out = []; let R, P;
  for (const raw of src.split('\n')) { const l = raw.trim(); if (!l) continue; const k = l[0], x = f(l.slice(1));
    if (k === '@') { R = { id: x[0], kind: x[1], title: x[2], titleKo: x[3], art: x[4], keys: [], gloss: {}, s: [], paras: [], t: [], q: [] }; P = null; out.push(R); }
    else if (k === 'k' || k === 'v') for (const p of l.slice(1).split(' ; ')) { const i = p.indexOf('='), w = p.slice(0, i).trim(), m = p.slice(i + 1).trim(); if (k === 'k') R.keys.push({ w, m }); R.gloss[w.toLowerCase()] = m; }
    else if (k === '-') P = null;
    else if (k === '>') { const b = l.slice(1), i = b.lastIndexOf(' = '); if (!P) R.paras.push(P = []); P.push(R.s.length); R.s.push({ en: b.slice(0, i).trim(), ko: b.slice(i + 3).trim() }); }
    else if (k === 't') { const n = +x[0] - 1, y = sentence(x[1], x[2], x[3], R.s[n].ko); R.t.push({ ...y, full: false, n, wrong: [] }); }
    else if (k === 'q') R.q.push({ en: x[0], ko: x[1], opts: x[2].split(' ; '), n: +x[3] - 1 });
    else throw new Error('모르는 줄: ' + l); }
  return out;
}
// 낱말을 사전 모양으로 되돌릴 후보. 먼저 나온 것부터 찾음
const IRR = { is: 'be', are: 'be', am: 'be', has: 'have', does: 'do', goes: 'go', children: 'child', people: 'people', men: 'man', women: 'woman', feet: 'foot', these: 'this', those: 'that', an: 'a', 'can\'t': 'can', cannot: 'can', says: 'say', went: 'go', heard: 'hear', put: 'put' };
export function bases(w) {
  const a = [w], add = x => { if (x.length > 1 && !a.includes(x)) a.push(x); }; if (IRR[w]) add(IRR[w]); w = w.replace(/'s$|'$/, ''); add(w);
  const two = x => /(.)\1$/.test(x) && add(x.slice(0, -1));
  if (/ies$/.test(w)) add(w.slice(0, -3) + 'y'); if (/es$/.test(w)) add(w.slice(0, -2)); if (/s$/.test(w)) add(w.slice(0, -1));
  if (/ied$/.test(w)) add(w.slice(0, -3) + 'y'); if (/ed$/.test(w)) { add(w.slice(0, -1)); add(w.slice(0, -2)); two(w.slice(0, -2)); }
  if (/ing$/.test(w)) { add(w.slice(0, -3)); add(w.slice(0, -3) + 'e'); two(w.slice(0, -3)); } if (/est$/.test(w)) add(w.slice(0, -3)); if (/er$/.test(w)) add(w.slice(0, -2)); if (/ly$/.test(w)) add(w.slice(0, -2));
  return a;
}
export const norm = t => { const w = t.toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9.]+$/g, ''); return /^mr?s?\.$/.test(w) ? w : w.replace(/[^a-z0-9]+$/, ''); };
// 어느 글에나 나오는 낱말의 풀이
const COMMON = Object.fromEntries('said=say(말하다)의 과거|gave=give(주다)의 과거|made=make(만들다)의 과거|won=win(이기다)의 과거|took=take(가져가다)의 과거|kept=keep(간직하다)의 과거|ran=run(달리다)의 과거|told=tell(말하다)의 과거|heard=hear(듣다)의 과거|went=go(가다)의 과거|melt=녹다|snowman=눈사람|snowflake=눈송이|text=글|okay=괜찮은|seventy=일흔(70)|visitors=찾아온 사람들|broken=고장 난|ten-year-old=열 살의|woo=우우(소리)|children\'s=아이들의|coco\'s=코코의'.split('|').map(x => x.split('=')));
const index = new WeakMap();
export function wordIndex(book) { if (!book) return new Map(); let m = index.get(book); if (!m) { index.set(book, m = new Map()); for (const w of book.words) for (const p of w.word.split(',')) { const k = p.trim().toLowerCase(); if (!m.has(k)) m.set(k, w); } } return m; }
// 글에 붙인 풀이가 먼저, 없으면 단어장에서 찾음 → { w, m, id }
export function lookup(R, book, token) {
  const raw = norm(token), ix = wordIndex(book), c = bases(raw), own = c.find(x => R.gloss[x]) || (COMMON[raw] && raw), e = c.find(x => ix.has(x)), w = e && ix.get(e);
  return own ? { w: own, m: R.gloss[own] || COMMON[own], id: w?.id } : w ? { w: e, m: w.mean, id: w.id } : null;
}
export const count = R => R.s.reduce((n, s) => n + s.en.split(/\s+/).length, 0);

// ---- 진행: S.read = { at: 단계, done: { 글: { t, ok, n } }, taps: { 글: [낱말] } } ----
export const emptyRead = () => ({ done: {}, taps: {} });
export const nextText = (D, texts) => texts.find(r => !D.done[r.id]) || null;
// 오늘 읽을 글: 오늘 마친 글이 있으면 그 글, 없으면 아직 안 읽은 첫 글
export const todayText = (D, texts, t) => texts.find(r => D.done[r.id]?.t === t) || nextText(D, texts);
export const readWords = (D, texts) => texts.filter(r => D.done[r.id]).reduce((n, r) => n + count(r), 0);
