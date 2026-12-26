import * as store from './core/store.js'; import { unlock, stop } from './core/audio.js'; import * as timer from './core/timer.js'; import { dayNum } from './core/schedule.js';
import { toast } from './ui.js';
import home from './screens/home.js'; import learn from './screens/learn.js'; import check from './screens/check.js'; import review from './screens/review.js'; import wordbook from './screens/wordbook.js';
import progress from './screens/progress.js'; import settings from './screens/settings.js'; import history from './screens/history.js'; import setup from './screens/setup.js';
// 화면 등록. 새 메뉴는 여기에 한 줄 추가. mode가 있으면 학습 시간을 기록함
const SCREENS = { home: [home], learn: [learn, 'learn'], check: [check, 'check'], review: [review, 'review'], wordbook: [wordbook, 'book'], progress: [progress], settings: [settings], history: [history], setup: [setup] };
const view = document.getElementById('view'); let clean = null, cur = 'home', opened = dayNum();
export const ctx = { get S() { return store.S; }, get book() { return store.book; }, get t() { return dayNum(); }, save: store.save, go };
function go(name, p = {}) {
  stop(); clean?.(); clean = null; if (!store.book && !['setup', 'settings'].includes(name)) name = 'setup';
  const [f, mode] = SCREENS[name]; cur = name; timer.setMode(mode || null); view.replaceChildren(); view.dataset.screen = name; clean = f(view, ctx, p) || null;
}
// 항상 가로로 보이게: 세로로 들면 내용을 90도 돌림
const probe = document.createElement('div'); probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)'; document.body.append(probe);
export const rot = { on: false };
function fit() {
  const W = innerWidth, H = innerHeight, p = H > W, a = document.getElementById('app'), c = getComputedStyle(probe), [t, r, b, l] = ['Top', 'Right', 'Bottom', 'Left'].map(k => parseFloat(c['padding' + k]) || 0);
  rot.on = p; const w = p ? H : W, hh = p ? W : H; a.style.width = w + 'px'; a.style.height = hh + 'px'; a.style.transform = p ? `translateX(${W}px) rotate(90deg)` : '';
  const [pt, pr, pb, pl] = p ? [r, b, l, t] : [t, r, b, l], side = Math.max(pl, pr);
  for (const [k, v] of Object.entries({ pt, pb: Math.min(pb, 14), pl: side, pr: side })) a.style.setProperty('--' + k, v + 'px');
  a.classList.toggle('tall', Math.min(w, hh) >= 600);
  document.documentElement.style.fontSize = Math.max(13, Math.min(22, hh / 24, w / 46)) + 'px'; dispatchEvent(new Event('refit'));
}
addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 250)); fit();
// 확대 막기
for (const e of ['gesturestart', 'gesturechange', 'dblclick', 'contextmenu']) document.addEventListener(e, x => x.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
addEventListener('pointerup', unlock, { capture: true }); addEventListener('keydown', unlock, { capture: true });
store.setFail(() => toast('저장하지 못했어요. 저장 공간을 확인해 주세요.'));
// 날짜가 바뀌면 홈을 새로 그림
document.addEventListener('visibilitychange', () => { if (!document.hidden && dayNum() !== opened) { opened = dayNum(); if (cur === 'home') go('home'); } });
timer.start(); await store.load().catch(() => toast('기록을 불러오지 못했어요. 앱을 닫았다가 다시 열어 주세요.')); go('home');
if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost') navigator.serviceWorker?.register('sw.js').catch(() => {});
