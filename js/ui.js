// 화면 도우미
export function h(tag, at, ...kids) {
  const [t, ...c] = tag.split('.'), e = document.createElement(t || 'div'); if (c.length) e.className = c.join(' ');
  if (at && (at.nodeType || typeof at !== 'object' || Array.isArray(at))) { kids.unshift(at); at = null; }
  for (const [k, v] of Object.entries(at || {})) { if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'html') e.innerHTML = v; else if (k === 'style') e.style.cssText = v; else e.setAttribute(k, v === true ? '' : v); }
  if (t === 'button' && !e.hasAttribute('type')) e.type = 'button';
  e.append(...kids.flat(9).filter(x => x != null && x !== false)); return e;
}
const P = { sync: 'M19.500 12a7.500 7.500 0 11-2.300-5.400M19.500 3.500v4h-4',back: 'M15 5l-7 7 7 7', gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5', sound: 'M4 9.5v5h3.5L12 18.5v-13L7.500 9.500zM15.500 9a4.200 4.200 0 010 6M18 6.500a7.800 7.800 0 010 11', mic: 'M12 3.500a2.700 2.700 0 00-2.700 2.700v5a2.700 2.700 0 005.400 0v-5A2.700 2.700 0 0012 3.500zM6 11a6 6 0 0012 0M12 17v3.500', check: 'M5 12.500l4.500 4.500L19 7.500', pen: 'M5 19l1-4L16.500 4.500l3 3L9 18z', redo: 'M5 12a7 7 0 107-7H8M10.500 2L7.500 5l3 3', book: 'M12 6.500C10 5 7 4.500 4 5v13.500c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.5-6 0-8 1.500zM12 6.500V20', star: 'M12 3.800l2.500 5.200 5.700.8-4.100 4 1 5.700-5.100-2.700-5.100 2.700 1-5.700-4.100-4 5.700-.8z', play: 'M8 5.500v13l10-6.500z', stop: 'M7 7h10v10H7z', eye: 'M3 12s3.500-6 9-6 9 6 9 6-3.500 6-9 6-9-6-9-6zM12 9.500a2.500 2.500 0 100 5 2.500 2.500 0 000-5z', flag: 'M6 20V4.500M6 5h11l-2.500 4L17 13H6' };
export const icon = n => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = `<path d="${P[n]}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`; return s; };
const layer = () => document.getElementById('layer');
export function dialog(title, body, buttons, cls = '') {
  return new Promise(ok => { const close = v => { d.remove(); ok(v); };
    const d = h('div.dim', { role: 'dialog', 'aria-modal': 'true' }, h('div.dlg' + cls, h('h2', title), body && h('div', body), h('div.row', buttons.map(([t, v, main]) => h(main ? 'button.go' : 'button.sub', { onclick: () => close(v) }, t))))); layer().append(d); d.querySelector('button.go,button')?.focus(); });
}
export const tell = (t, b) => dialog(t, b, [['확인', true, true]]);
export function toast(t) { layer().querySelector('.toast')?.remove(); const e = h('div.toast', { role: 'status' }, t); layer().append(e); setTimeout(() => e.remove(), 2600); }
export const bar = (title, back, ...right) => h('div.bar', h('button.ib', { onclick: back, 'aria-label': '홈으로' }, icon('back')), h('h1', title), ...right);
export const prog = (a, b) => h('div.prog', h('i', { style: `width:${b ? a / b * 100 : 0}%` }));
export const mins = s => s < 60 ? (s ? '1분 미만' : '0분') : Math.floor(s / 60) + '분';
export const wordEl = (w, big = true) => h('div.word' + (big ? '.big' : '') + (w.word.length > 11 ? '.long' : ''), { lang: 'en', style: `--n:${Math.max(4, w.word.length)}` }, w.word);
export const meanEl = w => h('div.mean', h('span.pos', w.pos), w.mean);
export function exEl(w) { const e = h('div.ex', { lang: 'en' }), m = w.ex.toLowerCase().indexOf(w.word.toLowerCase()); if (m < 0) e.append(w.ex); else e.append(w.ex.slice(0, m), h('b', w.ex.slice(m, m + w.word.length)), w.ex.slice(m + w.word.length)); return e; }
// 아이패드용 크기인지. 아이폰용 주소에서는 항상 아이폰 화면
export const fits = () => document.documentElement.dataset.device !== 'iphone' && Math.min(innerWidth, innerHeight) >= 600;
export const sayBtn = (label, f, cls = '') => h('button.say' + cls, { onclick: f, 'aria-label': label }, icon('sound'), cls ? null : label);
