import * as store from './core/store.js'; import { unlock, stop } from './core/audio.js'; import * as timer from './core/timer.js'; import { dayNum } from './core/schedule.js';
import { toast, fits, h } from './ui.js';
import home from './screens/home.js'; import learn from './screens/learn.js'; import check from './screens/check.js'; import review from './screens/review.js'; import wordbook from './screens/wordbook.js';
import progress from './screens/progress.js'; import settings from './screens/settings.js'; import history from './screens/history.js'; import setup from './screens/setup.js'; import mine from './screens/mine.js';
import kids from './screens/kids.js'; import { list as rlist, page as rpage } from './screens/reading.js'; import { list as plist, lesson as plesson, sounds } from './screens/phonics.js'; import { shelf, unit } from './screens/reader.js'; import { prefetch } from './core/snd.js';
import top from './screens/top.js'; import { levels, level, notes } from './screens/grammar.js'; import { lessonScreen, checkScreen } from './screens/glesson.js';
// 화면 등록. 새 메뉴는 여기에 한 줄 추가. mode가 있으면 학습 시간을 기록함
const SCREENS = { home: [home], learn: [learn, 'learn'], check: [check, 'check'], review: [review, 'review'], wordbook: [wordbook, 'book'], progress: [progress], settings: [settings], history: [history], setup: [setup], mine: [mine, 'learn'],
  kids: [kids], rlist: [rlist], rpage: [rpage, 'rd'], plist: [plist], plesson: [plesson, 'ph'], sounds: [sounds], shelf: [shelf], unit: [unit, 'rd'],
  top: [top], glevels: [levels], glevel: [level], gnotes: [notes, 'gram'], glesson: [lessonScreen, 'gram'], gcheck: [checkScreen, 'gram'] };
// 교재 파일이 있어야 열리는 화면
const NEED = new Set(['home', 'learn', 'check', 'review', 'wordbook', 'progress', 'history', 'mine']);
const view = document.getElementById('view'); let clean = null, cur = 'kids', opened = dayNum();
export const ctx = { get S() { return store.S; }, get book() { return store.book; }, get t() { return dayNum(); }, get kid() { return store.kid; }, save: store.save, go };
function go(name, p = {}) {
  stop(); clean?.(); clean = null; if (!store.book && NEED.has(name)) name = 'setup';
  const [f, mode] = SCREENS[name]; cur = name; timer.setMode(mode || null); view.replaceChildren(); view.dataset.screen = name; clean = f(view, ctx, p) || null;
}
// 크기와 여백은 CSS가 화면에 맞춰 정함. 여기서는 아이패드·아이폰 배치만 고름
const root = document.documentElement;
function fit() {
  const tall = fits(); document.getElementById('app').classList.toggle('tall', tall);
  if (!tall && !document.querySelector('link[href="css/iphone.css"]')) document.head.append(h('link', { rel: 'stylesheet', href: 'css/iphone.css' }));
  document.getElementById('app').classList.toggle('short', !tall); dispatchEvent(new Event('refit'));
}
addEventListener('resize', fit); fit();
// 아이폰·아이패드는 회전하거나 글자판이 닫힌 뒤 화면이 밀린 채 남아 누르는 자리가 어긋날 수 있어 되돌림
const back0 = () => setTimeout(() => { if (scrollX || scrollY || root.scrollTop) scrollTo(0, 0); }, 300); addEventListener('orientationchange', back0); document.addEventListener('focusout', back0);
// 확대 막기
for (const e of ['gesturestart', 'gesturechange', 'dblclick', 'contextmenu']) document.addEventListener(e, x => x.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
addEventListener('pointerup', unlock, { capture: true }); addEventListener('keydown', unlock, { capture: true });
store.setFail(() => toast('저장하지 못했어요. 저장 공간을 확인해 주세요.'));
// 날짜가 바뀌면 홈을 새로 그림
document.addEventListener('visibilitychange', () => { if (!document.hidden && dayNum() !== opened) { opened = dayNum(); if (['home', 'top', 'kids'].includes(cur)) go(cur); } });
timer.start(); await store.load().catch(() => toast('기록을 불러오지 못했어요. 앱을 닫았다가 다시 열어 주세요.')); go('kids');
if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost') navigator.serviceWorker?.register('sw.js').catch(() => {});
setTimeout(() => prefetch().catch(() => {}), 4000);
