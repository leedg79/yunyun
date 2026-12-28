// 문법 수업 내용 읽기와 진행 계산. 화면을 모르는 순수 함수만 둠
// 내용 형식(한 줄에 하나, | 로 나눔):
// @ 수업 | 장 | 단원 | 제목      ! 설명 제목 | 설명 | 예문 = 해석 ; 예문 = 해석
// e 예문 / t 해석할 문장: 영어 덩어리 | 덩어리 뜻 | 설명(e) 또는 헷갈리는 뜻(t) | 우리말 순서 | 자연스러운 해석
// g 글 제목 | 찾을 것   > 글의 문장: 영어 덩어리 | 덩어리 뜻 | 우리말 순서 | 자연스러운 해석
// q 문제 ___ | 보기(첫째가 정답) | 해석 | 이유      w 영어 문장 | 해석
// 우리말 순서: 비우면 주어 다음은 거꾸로, r은 전체를 거꾸로, 숫자는 그 순서. *낱말*은 볼 곳 표시
export const SKIP = '(해석 안 함)';
const f = l => l.split('|').map(x => x.trim());
export const plain = s => s.replace(/\*/g, '');
export function sentence(en, ko, order = '', full = '') {
  const two = en.includes('//'), a = en.replace('//', '/').split('/').map(x => x.trim()), b = ko.replace('//', '/').split('/').map(x => x.trim());
  if (a.length !== b.length) throw new Error('덩어리 수가 다름: ' + en + ' | ' + ko);
  const n = a.length, ids = [...b.keys()], o = order === 'r' ? ids.reverse() : order ? [...order].map(Number) : two ? ids : [0, ...ids.slice(1).reverse()];
  if (o.some(i => !(i < n)) || new Set(o).size !== o.length) throw new Error('순서가 이상함: ' + en + ' ' + order);
  return { chunks: a, means: b, order: o.filter(i => b[i] !== SKIP), text: plain(a.join(' ')), ko: full || o.filter(i => b[i] !== SKIP).map(i => b[i]).join(' '), full: !!full || two };
}
export function parse(src) {
  const out = []; let L, G;
  for (const raw of src.split('\n')) { const l = raw.trim(); if (!l) continue; const k = l[0], x = f(l.slice(1));
    if (k === '@') { L = { id: x[0], ch: +x[1], unit: +x[2], title: x[3], cards: [], ex: [], tr: [], text: null, q: [], w: [] }; G = null; out.push(L); }
    else if (k === '!') L.cards.push({ title: x[0], text: x[1], ex: (x[2] || '').split(/\s;\s/).filter(Boolean).map(s => { const i = s.indexOf(' = '); return { en: s.slice(0, i).trim(), ko: s.slice(i + 3).trim() }; }) });
    else if (k === 'e') L.ex.push({ ...sentence(x[0], x[1], x[3], x[4]), note: x[2] });
    else if (k === 't') L.tr.push({ ...sentence(x[0], x[1], x[3], x[4]), wrong: x[2].split('/').map(s => s.trim()).filter(Boolean) });
    else if (k === 'g') L.text = G = { title: x[0], find: x[1], s: [] };
    else if (k === '>') G.s.push(sentence(x[0], x[1], x[2], x[3]));
    else if (k === 'q') L.q.push({ ask: x[0], opts: x[1].split(/,\s*/), ko: x[2], why: x[3] });
    else if (k === 'w') { const m = x[0].match(/^(.*?)([.!?])$/); L.w.push({ tokens: m[1].split(' '), end: m[2], en: x[0], ko: x[1] }); }
    else throw new Error('모르는 줄: ' + l); }
  return out;
}

// ---- 진행 ----
export const emptyGram = () => ({ at: {}, done: {}, read: {}, miss: {}, check: {} });
export const STAGES = ['설명', '예문', '해석', '글', '연습'];
// 수업 한 번의 순서. 글에서는 덩어리가 많은 두 문장을 해석해 봄
export function steps(L) {
  const a = (k, xs, s) => xs.map((_, i) => ({ k, i, s })), T = L.text, long = T ? T.s.map((x, i) => ({ i, n: x.full ? 0 : x.chunks.length })).filter(x => x.n > 2).sort((p, q) => q.n - p.n || p.i - q.i).slice(0, 2).map(x => x.i).sort((p, q) => p - q) : [];
  return [...a('card', L.cards, 0), ...a('ex', L.ex, 1), ...a('tr', L.tr, 2), ...(T ? [{ k: 'text', i: 0, s: 3 }, { k: 'find', i: 0, s: 3 }, ...long.map(i => ({ k: 'gt', i, s: 3 }))] : []), ...a('q', L.q, 4), ...a('w', L.w, 4)];
}
export const item = (L, s) => ({ card: L.cards, ex: L.ex, tr: L.tr, gt: L.text?.s, q: L.q, w: L.w })[s.k]?.[s.i];
export const key = (L, s) => `${L.id}|${s.k}|${s.i}`;
export const sentences = L => [...L.ex, ...L.tr, ...(L.text?.s || [])];
export const nextLesson = (G, lessons) => lessons.find(l => !G.done[l.id]) || null;
export const readCount = G => Object.keys(G.read).length;
// 수업을 시작할 때 지난 문장 다섯 개: 틀렸던 것 먼저, 그다음 최근에 배운 수업에서
export function warmup(G, lessons, id, n = 5, rnd = Math.random) {
  const before = lessons.filter(l => l.id !== id && G.done[l.id]), all = before.flatMap(L => L.tr.map((_, i) => ({ L, s: { k: 'tr', i, s: 2 }, m: G.miss[key(L, { k: 'tr', i })] || 0, t: G.done[L.id].t, r: rnd() })));
  const last = before.at(-1)?.id; return all.sort((a, b) => b.m - a.m || (b.L.id === last) - (a.L.id === last) || a.r - b.r).slice(0, n).map(({ L, s }) => ({ L, s }));
}
// 챕터 점검: 해석 4, 연습 8, 문장 만들기 3을 수업마다 고르게
export function chapterCheck(lessons, rnd = Math.random) {
  const take = (k, f, n) => { const by = lessons.map(L => f(L).map((_, i) => ({ L, s: { k, i }, r: rnd() })).sort((a, b) => a.r - b.r)), out = []; for (let i = 0; out.length < n && by.some(x => x[i]); i++) for (const x of by.map(x => x[i]).filter(Boolean).sort((a, b) => a.r - b.r)) if (out.length < n) out.push(x); return out; };
  return [...take('tr', L => L.tr, 4), ...take('q', L => L.q, 8), ...take('w', L => L.w, 3)].map(({ L, s }) => ({ L, s }));
}
// *표시*가 있는 낱말을 나눔: [{ t: 낱말, on: 표시 여부 }]
export function words(en) { const out = []; let on = false, w = '', f = false; for (const c of en + ' ') { if (c === '*') { on = !on; continue; } if (c === ' ') { if (w) out.push({ t: w, on: f }); w = ''; f = false; continue; } w += c; if (on && /[\w']/.test(c)) f = true; } return out; }
// 우리말 순서는 자유로워서 끝에 오는 말(동사)만 맞으면 맞은 것으로 봄
export const goodOrder = (x, got) => got.length === x.order.length && got.at(-1) === x.order.at(-1);
