// 새 버전 확인과 새로 고침. 학습 기록과 교재(IndexedDB)는 건드리지 않음
import { VERSION } from '../version.js';
export let latest = null; let at = 0;
export async function check(force) {
  if (!force && Date.now() - at < 6e5) return latest !== null && latest !== VERSION; at = Date.now();
  if (navigator.onLine === false) throw new Error('offline');
  const r = await fetch('js/version.js?fresh=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw new Error('net');
  latest = (await r.text()).match(/'(.+?)'/)?.[1] || VERSION; return latest !== VERSION;
}
// 앱을 열 때 새 버전이 이미 받아져 있을 수도 있으므로, 새 버전의 저장본이 준비됐는지로 판단
export async function apply(ms = 25000) {
  const reg = await navigator.serviceWorker?.getRegistration(); if (!reg) { location.reload(); return true; }
  const ready = async () => await caches.has('yunyun-' + latest) && !reg.installing && !reg.waiting;
  if (!await ready()) await reg.update();
  for (let i = 0; i < ms / 250; i++) { if (await ready()) { location.reload(); return true; } if (i > 8 && !reg.installing && !reg.waiting) return false; await new Promise(ok => setTimeout(ok, 250)); }
  return false;
}
