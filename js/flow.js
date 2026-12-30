// 여러 영역으로 된 수업의 진행. 위의 영역 이름을 누르면 순서와 상관없이 그 영역을 함
// part = { 영역 번호: 점수 } 마친 영역. 나갔다 와도 이어지도록 부른 쪽에서 저장함
import { h, bar } from './ui.js'; import { stop } from './core/audio.js';
export function flow(v, { names, cls, back, part, run, save, end }) {
  let tok = 0, cur = 0, box = null; const segs = names.map((n, i) => h('button', { 'data-seg': i, onclick: () => go(i) }, h('u', h('i')), h('span', n)));
  const paint = w => segs.forEach((e, i) => { const d = i in part; e.querySelector('i').style.width = i === cur ? w * 100 + '%' : d ? '100%' : 0; e.classList.toggle('on', i === cur); e.classList.toggle('ok', d); e.setAttribute('aria-label', `${names[i]}${d ? ', 마침' : ''}`); });
  const left = from => names.map((_, k) => (from + k) % names.length).find(k => !(k in part));
  async function go(i) {
    const me = ++tok, on = () => me === tok; box?.stopRe?.(); stop(); const b = h(cls); box ? box.replaceWith(b) : v.append(b); box = b; cur = i; paint(0);
    const r = await run(i, { box: b, on, step: w => { if (on()) paint(w); } }); if (!on()) return; stop(); part[i] = r ?? 0; save(); const n = left(i + 1);
    if (n === undefined) { tok++; end(); } else go(n);
  }
  v.append(bar('', back, h('div.segs.pick.grow', { role: 'group', 'aria-label': '영역 고르기' }, segs))); v.querySelector('h1').remove(); go(left(0) ?? 0);
  return () => { tok++; box?.stopRe?.(); stop(); };
}
