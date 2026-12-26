// 복습 일정 계산. 화면·저장소를 모르는 순수 함수만 둠
export const IV = [1, 3, 7, 14, 30, 60, 90];
export const ROUND = 20;      // 체크 한 번의 문제 수
export const MARK_DAY = 30;   // '배움' 표시한 단어의 하루 첫 확인 수
export const BUNDLE = 5;      // 학습 한 묶음

export const dayNum = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
export const dayDate = n => new Date(n * 864e5); // UTC로 읽을 것
export const weekday = n => dayDate(n).getUTCDay();

export const emptyState = () => ({ v: 1, book: null, words: {}, daily: {}, sweep: [], sweepRes: {}, sweepDone: {}, asked: {}, groupSeen: {}, stars: {}, ls: null, wb: {},
  settings: { perDay: 15, weekend: false, auto: true, hideKo: false, hideEn: false, sound: 'less', input: 'pad' } });

// need: 뜻(mean)과 철자(form) 중 아직 확인하지 않은 쪽. 첫 확인을 한 문제로 줄이고 3일 뒤 반대쪽을 물음
export const other = side => side === 'form' ? 'mean' : 'form';
// 기록: st L 학습함 · M 배웠다고 표시(확인 전) · D 모든 간격 통과 / lv 간격 단계 / due 다음 날짜 / last 마지막으로 본 날 / wr 복습 필요
const base = t => ({ lv: 0, due: t + 1, last: t, ok: 0, ng: 0, lt: '', wr: 0 });
export const learnedRec = t => ({ st: 'L', ...base(t) });
export const knownRec = (t, side = '', type = '') => ({ st: 'L', ...base(t), lv: 1, due: t + IV[1], ok: 2, need: other(side), lt: type });
export const markedRec = t => ({ st: 'M', ...base(t), due: t });

export const day = (S, t) => (S.daily[t] ||= { learn: 0, review: 0, check: 0, book: 0, q: 0, ok: 0, nw: 0, kn: 0, mk: 0, rv: 0 });

// 체크 결과 반영. 그날 첫 답만 부르도록 화면에서 보장함
export function applyCheck(S, k, ok, t, { kind = 'due', type = '', side = '' } = {}) {
  const r = S.words[k], d = day(S, t);
  d.q++; if (ok) d.ok++;
  if (kind === 'mark') d.mk++;
  r.lt = type;
  if (!ok) { delete r.need; r.st = 'L'; r.ng++; r.lv = 0; r.due = t + 1; r.last = t; r.wr = 1; return r; }
  r.ok++;
  if (kind === 'sweep') return r;               // 누적 점검에서 맞힌 것은 원래 일정을 그대로 둠
  if (kind === 'mark') { r.st = 'L'; r.lv = 1; r.due = t + IV[1]; r.ok = Math.max(2, r.ok); r.need = other(side); }
  else if (delete r.need && r.lv + 1 >= IV.length) { r.st = 'D'; r.lv = IV.length; r.due = null; }
  else { r.lv++; r.due = t + IV[r.lv]; }
  r.last = t;
  return r;
}

const over = (r, t) => (t - r.last) / IV[Math.min(r.lv, IV.length - 1)];
export function dueWords(list, S, t) {
  return list.filter(w => { const r = S.words[w.k]; return r && r.st === 'L' && r.due <= t; })
    .sort((a, b) => over(S.words[b.k], t) - over(S.words[a.k], t) || a.i - b.i);
}
export const overdue = (list, S, t) => list.filter(w => { const r = S.words[w.k]; return r && r.st === 'L' && r.due < t; }).length;

export function checkQueue(list, S, t) {
  const due = dueWords(list, S, t).map(w => ({ w, kind: 'due' }));
  const left = Math.max(0, MARK_DAY - (S.daily[t]?.mk || 0));
  const mark = list.filter(w => S.words[w.k]?.st === 'M').slice(0, left).map(w => ({ w, kind: 'mark' }));
  const has = new Set(due.map(x => x.w.k)), by = new Map(list.map(w => [w.k, w]));
  const sweep = S.sweep.filter(k => by.has(k) && !has.has(k) && S.words[k] && S.words[k].st !== 'M').map(k => ({ w: by.get(k), kind: 'sweep' }));
  return [...due, ...mark, ...sweep];
}

// 새 단어 수: 주말·밀린 복습·최근 점수를 반영
export function quota(list, S, t) {
  const s = S.settings, wd = weekday(t);
  if (!s.weekend && (wd === 0 || wd === 6)) return { n: 0, why: 'weekend' };
  let n = s.perDay, why = '';
  if (s.auto) {
    const sc = Object.keys(S.daily).map(Number).filter(x => x < t && S.daily[x].q >= 10).sort((a, b) => b - a).slice(0, 3).map(x => S.daily[x].ok / S.daily[x].q);
    if (sc.length === 3 && sc.every(x => x < .8) && n > 10) { n = 10; why = 'low'; }
    else if (sc.length === 3 && sc.every(x => x >= .9) && n < 20) { n = Math.min(20, n + 5); why = 'high'; }
    const o = overdue(list, S, t);
    if (o > 80) { n = 0; why = 'behind'; } else if (o > 30) { n = Math.min(n, 5); why = 'behind'; }
  }
  return { n, why };
}

// 글자를 끝낼 때마다(또는 100단어마다) 지난 글자에서 20문제. 오래 안 본 글자일수록 많이
export function sampleSweep(list, S, t, n = 20) {
  const by = new Map();
  for (const w of list) { const r = S.words[w.k]; if (r && r.st !== 'M' && !(r.st === 'L' && r.due <= t + 1)) (by.get(w.letter) || by.set(w.letter, []).get(w.letter)).push(w); }
  const L = [...by].map(([l, ws]) => ({ l, ws: ws.sort((a, b) => S.words[a.k].last - S.words[b.k].last), avg: ws.reduce((a, w) => a + S.words[w.k].last, 0) / ws.length })).sort((a, b) => a.avg - b.avg || (a.l < b.l ? -1 : 1));
  const sum = L.length * (L.length + 1) / 2, out = [];
  L.forEach((x, i) => { x.n = Math.min(x.ws.length, Math.round(n * (L.length - i) / sum)); });
  for (const x of L) out.push(...x.ws.slice(0, x.n));
  for (const x of L) for (const w of x.ws.slice(x.n)) { if (out.length >= n) break; out.push(w); }
  return out.slice(0, n).map(w => w.k);
}
function maybeSweep(list, S, w, t) {
  const ws = list.filter(x => x.letter === w.letter), done = ws.filter(x => S.words[x.k]).length;
  const tag = done === ws.length ? w.letter : done % 100 === 0 ? w.letter + done : '';
  if (!tag || S.sweepDone[tag]) return;
  S.sweepDone[tag] = t;
  S.sweep = [...new Set([...S.sweep, ...sampleSweep(list, S, t)])];
}
export function learn(list, S, w, t, known = null) {
  S.words[w.k] = known ? knownRec(t, known.side, known.type) : learnedRec(t);
  day(S, t)[known ? 'kn' : 'nw']++;
  maybeSweep(list, S, w, t);
}

// 누적 점검이 끝나면 정답률 80% 미만 글자의 복습일을 앞당김
export function sweepAnswer(list, S, w, ok, t) {
  S.sweep = S.sweep.filter(k => k !== w.k);
  const r = (S.sweepRes[w.letter] ||= [0, 0]); r[1]++; if (ok) r[0]++;
  if (S.sweep.length) return [];
  const weak = Object.entries(S.sweepRes).filter(([, [o, n]]) => n >= 2 && o / n < .8).map(([l]) => l);
  S.sweepRes = {};
  for (const l of weak) list.filter(x => x.letter === l && S.words[x.k]?.st === 'L' && S.words[x.k].due > t + 1)
    .sort((a, b) => S.words[a.k].last - S.words[b.k].last).forEach((x, i) => { const q = S.words[x.k]; q.due = Math.min(q.due, t + 1 + Math.floor(i / 20)); });
  return weak;
}

export const nextNew = (list, S, skip = []) => list.find(w => !S.words[w.k] && !skip.includes(w.k));

// 진도 표시
export function markUpTo(list, S, idx, t) { let n = 0; for (const w of list.slice(0, idx + 1)) if (!S.words[w.k]) { S.words[w.k] = markedRec(t); n++; } return n; }
export function unmarkAll(list, S) { let n = 0; for (const w of list) if (S.words[w.k]?.st === 'M') { delete S.words[w.k]; n++; } return n; }

export function letterStat(list, S, l, t) {
  const ws = list.filter(w => w.letter === l), rs = ws.map(w => S.words[w.k]).filter(Boolean);
  const mk = rs.filter(r => r.st === 'M').length, ck = rs.filter(r => r.st !== 'M' && r.ok + r.ng > 0);
  const ok = ck.reduce((a, r) => a + r.ok, 0), ng = ck.reduce((a, r) => a + r.ng, 0);
  const faded = rs.filter(r => r.wr || (r.st === 'L' && r.due < t)).length;
  return { total: ws.length, done: rs.length, marked: mk, acc: ok + ng ? ok / (ok + ng) : null, faded, last: ck.length ? Math.max(...ck.map(r => r.last)) : null };
}
