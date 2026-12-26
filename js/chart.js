// 학습·복습 시간 막대와 체크 점수 선. 날짜 축을 맞춰 위아래로 그림
import { dayDate } from './core/schedule.js';
export function chart(S, t, days, W = 560, H = 210) {
  const xs = Array.from({ length: days }, (_, i) => t - days + 1 + i), d = xs.map(x => S.daily[x] || {}), L = 34, R = 8, step = (W - L - R) / days, bw = Math.min(26, step * .56);
  const lm = d.map(x => (x.learn || 0) + (x.book || 0)), rv = d.map(x => x.review || 0), max = Math.max(10, ...lm.map((v, i) => Math.ceil((v + rv[i]) / 60))), top = max <= 10 ? 10 : Math.ceil(max / 10) * 10;
  const b0 = Math.round(H * .55), bh = b0 - 16, s0 = H - 24, sh = s0 - b0 - 16, cx = i => L + step * (i + .5), ty = 'font-size="12" fill="#7d5a38"'; let o = '';
  for (const v of [0, top / 2, top]) { const y = b0 - v / top * bh; o += `<path d="M${L} ${y}H${W - R}" stroke="#eee0ca"/><text x="${L - 6}" y="${y + 4}" text-anchor="end" ${ty}>${v}</text>`; }
  for (const v of [50, 100]) { const y = s0 - v / 100 * sh; o += `<path d="M${L} ${y}H${W - R}" stroke="#eee0ca"/><text x="${L - 6}" y="${y + 4}" text-anchor="end" ${ty}>${v}</text>`; }
  d.forEach((x, i) => { const a = lm[i] / 60 / top * bh, b = rv[i] / 60 / top * bh, y = b0 - a, px = cx(i) - bw / 2;
    if (a) o += `<rect x="${px}" y="${y}" width="${bw}" height="${a}" rx="${Math.min(3, a / 2)}" fill="#c98544"/>`; if (b) o += `<rect x="${px}" y="${y - b - (a ? 2 : 0)}" width="${bw}" height="${b}" rx="${Math.min(3, b / 2)}" fill="#f2ca7a"/>`;
    const D = dayDate(xs[i]), wd = '일월화수목금토'[D.getUTCDay()], now = xs[i] === t; if (days <= 7 || i % 5 === (days - 1) % 5) o += `<text x="${cx(i)}" y="${H - 6}" text-anchor="middle" font-size="13" font-weight="${now ? 800 : 500}" fill="${now ? '#46290f' : '#7d5a38'}">${days <= 7 ? (now ? '오늘' : wd) : (D.getUTCMonth() + 1) + '/' + D.getUTCDate()}</text>`; });
  const pts = d.map((x, i) => x.q ? [cx(i), s0 - x.ok / x.q * sh, Math.round(x.ok / x.q * 100)] : null).filter(Boolean);
  if (pts.length > 1) o += `<path d="M${pts.map(p => p[0] + ' ' + p[1]).join('L')}" fill="none" stroke="#3f7f4a" stroke-width="2.5" stroke-linejoin="round"/>`;
  for (const p of pts) o += `<circle cx="${p[0]}" cy="${p[1]}" r="${days <= 7 ? 4.5 : 3}" fill="#3f7f4a" stroke="#fffdf8" stroke-width="1.5"/>` + (days <= 7 ? `<text x="${p[0]}" y="${p[1] < b0 + 30 ? p[1] + 18 : p[1] - 9}" text-anchor="middle" font-size="13" font-weight="700" fill="#3f7f4a">${p[2]}</text>` : '');
  const sum = `최근 ${days}일 학습 ${Math.round(lm.reduce((a, b) => a + b, 0) / 60)}분, 복습 ${Math.round(rv.reduce((a, b) => a + b, 0) / 60)}분`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${sum}">${o}</svg>`;
}
// 자리에 맞는 크기로 그리고, 화면 크기가 바뀌면 다시 그림
export function plot(S, t, days) { const e = document.createElement('div'); e.className = 'plot'; const f = () => { if (e.offsetWidth) e.innerHTML = chart(S, t, days, e.offsetWidth, e.offsetHeight); }; new ResizeObserver(f).observe(e); return e; }
export const legend = '<span class="key"><i style="background:#c98544"></i>학습(분)</span><span class="key"><i style="background:#f2ca7a"></i>복습(분)</span><span class="key"><i style="background:#3f7f4a;border-radius:9rem"></i>체크 점수</span>';
