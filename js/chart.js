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

// 영역별 정답률. 문제가 5개보다 적은 영역은 점을 찍지 않음
export function radar(xs) {
  const A = [['mean', '뜻'], ['sound', '듣기'], ['form', '철자'], ['ex', '예문']], r = A.map(([k]) => { const q = xs.reduce((s, d) => s + (d.ar?.[k]?.[0] || 0), 0), ok = xs.reduce((s, d) => s + (d.ar?.[k]?.[1] || 0), 0); return q >= 5 ? Math.round(ok / q * 100) : null; });
  const R = 68, P = [[0, -1], [1, 0], [0, 1], [-1, 0]], at = (i, v) => `${130 + P[i][0] * R * v / 100} ${105 + P[i][1] * R * v / 100}`; let o = '';
  for (const v of [50, 100]) o += `<path d="M${P.map((_, i) => at(i, v)).join('L')}Z" fill="${v === 100 ? '#fbf4e8' : 'none'}" stroke="#e8d5ba"/>`; o += '<path d="M130 37V173M62 105H198" stroke="#e8d5ba"/>';
  if (r.every(v => v !== null)) o += `<path d="M${r.map((v, i) => at(i, v)).join('L')}Z" fill="#c98544" fill-opacity=".28" stroke="#b5712f" stroke-width="2.5" stroke-linejoin="round"/>`;
  r.forEach((v, i) => { if (v !== null) { const [x, y] = at(i, v).split(' '); o += `<circle cx="${x}" cy="${y}" r="4.500" fill="#b5712f" stroke="#fffdf8" stroke-width="1.500"/>`; } });
  const T = [[130, 14, 'middle', 0], [206, 101, 'start', 17], [130, 192, 'middle', 0], [54, 101, 'end', 17]];
  A.forEach(([, n], i) => { const [x, y, a, dy] = T[i], v = r[i] === null ? '-' : r[i] + '%'; o += dy ? `<text x="${x}" y="${y}" text-anchor="${a}" font-size="14" fill="#46290f"><tspan font-weight="700">${n}</tspan><tspan x="${x}" dy="${dy}" fill="#7d5a38">${v}</tspan></text>` : `<text x="${x}" y="${y + 6}" text-anchor="middle" font-size="14" fill="#46290f"><tspan font-weight="700">${n}</tspan><tspan dx="6" fill="#7d5a38">${v}</tspan></text>`; });
  return `<svg viewBox="0 0 260 204" role="img" aria-label="영역별 정답률: ${A.map(([, n], i) => n + ' ' + (r[i] === null ? '문제 적음' : r[i] + '%')).join(', ')}">${o}</svg>`;
}
