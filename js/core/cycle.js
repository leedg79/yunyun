// 순환 학습과 오늘의 목표. 화면을 모르는 순수 함수만 둠
import { nextNew, quota, checkQueue, learn, BUNDLE, day } from './schedule.js';
import { TYPES, shuffle } from './quiz.js';
export const CATS = ['mean', 'sound', 'speak', 'ex', 'form'];
export const CAT_NAME = { mean: '뜻', sound: '듣기', speak: '말하기', ex: '예문', form: '철자' };
// 체크 문제 종류가 어느 영역인지(지난 기록의 영역별 정답률)
export const AREA = { mean: 'mean', word: 'mean', listen: 'sound', hear: 'sound', cloze: 'ex', order: 'ex', blank: 'form', spell: 'form' };
const newOn = (r, t) => r && r.st === 'L' && r.last === t && r.ok + r.ng === 0;
export function area(S, t, type, ok) { const a = AREA[type]; if (!a) return; const d = day(S, t), x = (d.ar ||= {})[a] ||= [0, 0]; x[0]++; if (ok) x[1]++; }
// 내일 체크할 문제 수
export const tomorrow = (list, S, t) => list.filter(w => { const r = S.words[w.k]; return r && r.st === 'L' && r.due <= t + 1; }).length;
export const sum = a => a.reduce((x, y) => x + y, 0);
// 단어의 다섯 칸. 배운 단어는 모두 찬 것으로 봄
export const cellsOf = (S, k) => S.words[k] ? [1, 1, 1, 1, 1] : S.act[k] || [0, 0, 0, 0, 0];

// 오늘의 단어 목록: 기본 목표 + 추가 묶음. 끝내지 못한 단어는 기록이 없으므로 다음 날 맨 앞에 다시 옴
export function syncToday(list, S, t) {
  const goal = quota(list, S, t).n; let d = S.today; if (!d || d.t !== t) { d = S.today = { t, goal, extra: 0, words: [], pct: 0 }; S.miss = {}; } if (d.goal !== goal) d.pct = 0;
  const by = new Map(list.map(w => [w.k, w])), done = list.filter(w => newOn(S.words[w.k], t)).map(w => w.k);
  const keep = d.words.filter(k => by.has(k) && (newOn(S.words[k], t) || !S.words[k])), ws = [...new Set([...keep, ...done])];
  d.goal = goal; const n = goal + d.extra;
  while (ws.length > n) { const i = ws.findLastIndex(k => !S.words[k] && !sum(cellsOf(S, k))); if (i < 0) break; ws.splice(i, 1); }
  while (ws.length < n) { const w = nextNew(list, S, ws); if (!w) break; ws.push(w.k); }
  d.words = ws; return d;
}
export function addExtra(list, S, t) { const d = syncToday(list, S, t); d.extra = Math.max(d.extra, d.words.length - d.goal) + BUNDLE; return syncToday(list, S, t); }

export function todayStat(list, S, t) {
  const d = syncToday(list, S, t), x = S.daily[t] || {}, checkLeft = checkQueue(list, S, t).length, wrong = list.filter(w => S.words[w.k]?.wr).length;
  const known = list.filter(w => S.words[w.k] && S.words[w.k].st !== 'M' && !newOn(S.words[w.k], t)).length, focus = known > 1 && (x.q > 0 || wrong > 0) ? 1 : 0;
  const base = d.words.slice(0, d.goal), ex = d.words.slice(d.goal), cells = ks => Math.floor(sum(ks.map(k => sum(cellsOf(S, k)))));
  const check = [x.q || 0, (x.q || 0) + checkLeft], review = [(x.rw || 0) + (focus && x.rv ? 1 : 0), (x.rw || 0) + wrong + focus], study = [cells(base), base.length * 5];
  const a = check[0] + review[0] + study[0], b = check[1] + review[1] + study[1], left = b - a;
  // 틀린 단어가 생겨 할 일이 늘어도 게이지는 뒤로 가지 않음. 남은 일이 있으면 99%까지만
  const pct = !b ? null : left <= 0 || d.pct === 100 ? 100 : Math.min(99, Math.max(d.pct || 0, Math.floor(a / b * 100))); if (pct !== null) d.pct = pct;
  return { check, review, wrong, focus: focus && !x.rv, study, pct, goal: d.goal, words: d.words, learned: d.words.filter(k => S.words[k]).length, extra: [cells(ex), ex.length * 5], extraWords: ex.length };
}

// 영역 → 문제 종류
export function actType(w, cat, act, book, rnd = Math.random) {
  const two = (a, b) => rnd() < .5 ? a : b, can = t => TYPES[t].can(w, book);
  if (cat === 'mean') return two('mean', 'word'); if (cat === 'sound') return two('listen', 'hear'); if (cat === 'speak') return 'speak';
  if (cat === 'ex') return can('order') ? 'order' : can('cloze') ? 'cloze' : 'word';
  return !act[4] && can('blank') ? 'blank' : can('spell') ? 'spell' : 'word';
}
// 지금 할 수 있는 영역: 예문은 뜻 다음, 빈칸은 뜻·듣기 다음, 전체 철자는 맨 마지막
export const openCats = a => CATS.filter((c, i) => a[i] < 1 && (i < 3 || (i === 3 && a[0]) || (i === 4 && (a[4] ? a[0] && a[1] && a[2] && a[3] : a[0] && a[1]))));

export const newCycle = () => ({ turn: 0, seen: {}, back: {}, prev: '', last: '' });
const GAP = 3;
export function pickNext(cy, S, words, rnd = Math.random) {
  const open = words.filter(k => !S.words[k]), active = open.filter(k => S.act[k]), wait = open.filter(k => !S.act[k]);
  if (wait.length && active.every(k => sum(S.act[k]) >= 2)) return { intro: wait.slice(0, BUNDLE) };
  if (!active.length) return null;
  const far = k => cy.seen[k] === undefined || cy.turn - cy.seen[k] > GAP, all = active.flatMap(k => openCats(S.act[k]).map(cat => ({ k, cat })));
  const back = all.filter(x => cy.back[x.k] <= cy.turn);
  let c = [all.filter(x => far(x.k) && x.cat !== cy.prev), all.filter(x => far(x.k))].find(x => x.length);
  if (!c) { // 남은 단어가 적어 간격이 안 나오면 오늘 배운 단어를 사이에 끼움
    const f = words.filter(k => S.words[k] && far(k)); if (f.length) return { k: f[Math.floor(rnd() * f.length)], cat: 'again' };
    const old = Math.max(...all.map(x => cy.turn - (cy.seen[x.k] ?? -99))); c = all.filter(x => cy.turn - (cy.seen[x.k] ?? -99) === old); const d = c.filter(x => x.cat !== cy.prev); if (d.length) c = d;
  } else { const b = c.filter(x => back.includes(x)); if (b.length) c = b; }
  // 철자는 맨 나중에만 열려 끝에 몰리므로, 열려 있으면 먼저 섞어 넣음
  const f = c.filter(x => x.cat === 'form'); if (f.length && f.length < c.length && rnd() < .7) c = f;
  const ks = [...new Set(c.map(x => x.k))], k = ks[Math.floor(rnd() * ks.length)], m = c.filter(x => x.k === k); return m[Math.floor(rnd() * m.length)];
}
export function mark(cy, S, list, w, cat, type, ok, t) {
  const k = w.k; cy.seen[k] = cy.turn++; cy.prev = cat; cy.last = k; delete cy.back[k];
  if (cat === 'speak') { const d = day(S, t); d.sp = (d.sp || 0) + 1; }
  if (cat === 'again') return false;
  if (!ok) { cy.back[k] = cy.turn + GAP; S.miss[k] = (S.miss[k] || 0) + 1; return false; }
  const a = S.act[k], i = CATS.indexOf(cat); a[i] = cat === 'form' && type === 'blank' ? .5 : 1;
  if (a.every(x => x === 1)) { delete S.act[k]; learn(list, S, w, t); return true; } return false;
}
// 복습 한 묶음의 순서: 단어마다 서로 다른 종류로 두 번, 틀리면 조금 뒤에 다시
export function drill(words, book, rnd = Math.random) {
  const q = shuffle(words, rnd).map(w => ({ w, n: 0 })), types = {};
  return { get left() { return q.length; }, next() { const x = q[0], can = t => TYPES[t].can(x.w, book) && t !== types[x.w.k], c = (x.n ? ['blank', 'spell'].filter(can) : []); const e = c.length ? c : ['mean', 'word', 'listen', 'hear', 'cloze'].filter(can); x.type = e[Math.floor(rnd() * e.length)]; return x; },
    done(ok) { const x = q.shift(); if (ok) { x.n++; types[x.w.k] = x.type; if (x.n >= 2) return x.w; q.push(x); } else q.splice(Math.min(q.length, GAP), 0, x); return null; } };
}
