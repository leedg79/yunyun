// 오늘의 학습 현황: 둥근 게이지, 단어마다 다섯 칸, 학습 중에 보는 작은 게이지
import { h, dialog } from '../ui.js'; import { todayStat, cellsOf, CATS, CAT_NAME } from '../core/cycle.js';
const C = 2 * Math.PI * 42;
const arc = p => `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" fill="none" stroke="#f1e2cb" stroke-width="13"/>${p ? `<circle cx="50" cy="50" r="42" fill="none" stroke="${p === 100 ? '#3f7f4a' : '#c98544'}" stroke-width="13" stroke-linecap="round" stroke-dasharray="${C * p / 100} ${C}" transform="rotate(-90 50 50)"/>` : ''}</svg>`;
// 최소 학습량을 넘겨 더 배운 단어 수
export const plus = (S, x) => { const n = x.words.slice(x.goal).filter(k => S.words[k]).length; return n ? `+${n}개` : ''; };
export const ring = (pct, label, add) => h('div.ring', { role: 'img', 'aria-label': `${label} ${pct ?? 0}%${add ? ' ' + add : ''}` }, h('div', { html: arc(pct || 0) }), h('div.in', h('b' + (pct === 100 ? '.full' : ''), pct === null ? '-' : String(pct), pct !== null && h('i', '%')), h('span', label), add && h('em', add)));
export const cellsEl = a => h('div.cells', { role: 'img', 'aria-label': CATS.map((c, i) => `${CAT_NAME[c]} ${a[i] === 1 ? '완료' : a[i] ? '절반' : '전'}`).join(', ') }, a.map(x => h('i' + (x === 1 ? '.on' : x ? '.half' : ''))));
export const cellNames = cls => h('div.cells.names' + cls, { 'aria-hidden': 'true' }, CATS.map(c => h('span', CAT_NAME[c])));
export function rows(c, ks) {
  const n = ks.filter(k => c.S.words[k]).length;
  // 목록이 길면 아직 안 끝난 단어가 보이게 내려 둠
  setTimeout(() => { const e = document.querySelector('.dlg .wrows') || document.querySelector('.wrows'), r = e?.querySelector('.wrow:not(.ok)'); if (r && r.offsetTop + r.offsetHeight > e.offsetTop + e.clientHeight) e.scrollTop = r.offsetTop - e.offsetTop - r.offsetHeight * 3; });
  return h('div.words', h('div.whead', h('b', '오늘의 단어'), h('span.muted.grow', `${n} / ${ks.length}개`), cellNames('')), h('div.wrows.scroll', { style: `--rows:${Math.max(10, Math.min(15, ks.length))}` }, ks.map(k => { const w = c.book.byK.get(k), a = cellsOf(c.S, k); return w && h('div.wrow' + (c.S.words[k] ? '.ok' : ''), h('span.en', { lang: 'en' }, w.word), h('span.m', w.mean), cellsEl(a)); })));
}
// 위 막대에 두는 작은 게이지. 누르면 오늘의 단어가 펼쳐짐
export function gaugeBtn(c) {
  const b = h('button.mini', { onclick: () => { const x = todayStat(c.book.words, c.S, c.t); dialog(`오늘 ${x.pct ?? 0}% ${plus(c.S, x)}`, x.words.length ? rows(c, x.words) : h('p', '오늘은 새 단어가 없어요'), [['닫기', 0, true]], '.wide'); } });
  b.upd = () => { const x = todayStat(c.book.words, c.S, c.t); b.replaceChildren(h('span', { html: arc(x.pct || 0) }), h('b', `${x.pct ?? 0}%`)); b.setAttribute('aria-label', `오늘 ${x.pct ?? 0}%, 오늘의 단어 보기`); }; b.upd(); return b;
}
