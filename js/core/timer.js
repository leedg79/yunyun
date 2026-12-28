// 학습 시간: 화면이 보이고 30초 안에 조작(또는 소리 재생)이 있을 때만 셈
import { S, save } from './store.js';
import { day, dayNum } from './schedule.js';
export const IDLE = 30000;
let mode = null, last = 0, n = 0;
export const touch = () => { last = Date.now(); };
export function setMode(m) { if (mode && n) save(); mode = m; n = 0; touch(); }
export const active = (now, lastAct, hidden) => !hidden && now - lastAct < IDLE;
export function start() {
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, touch, { passive: true, capture: true });
  setInterval(() => { if (mode && active(Date.now(), last, document.hidden)) { const d = day(S, dayNum()); d[mode] = (d[mode] || 0) + 1; if (++n % 10 === 0) save(); } }, 1000);
  document.addEventListener('visibilitychange', () => { if (document.hidden && mode) save(); else touch(); });
}
