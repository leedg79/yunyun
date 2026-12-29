import { h, bar, mins } from '../ui.js'; import { plot, legend, radar } from '../chart.js';
export default function (v, c) {
  const { S, t } = c, box = h('div', { style: 'flex:1;min-height:0;display:flex' }), rad = h('div.rad'), say = h('p.muted'), sum = h('div.today'), seg = h('div.seg'); let n = 30;
  const draw = () => { const xs = Object.entries(S.daily).filter(([k]) => +k > t - n && +k <= t).map(([, d]) => d), a = f => xs.reduce((s, d) => s + (d[f] || 0), 0), q = a('q');
    sum.replaceChildren(...[['학습', mins(a('learn') + a('book'))], ['복습', mins(a('review'))], ['체크', mins(a('check'))], ['문법', mins(a('gram'))], ['읽기', mins(a('rd'))], ['점수', q ? Math.round(a('ok') / q * 100) + '점' : '-'], ['새 단어', a('nw') + '개'], ['학습한 날', xs.filter(d => d.learn + d.review + d.check + d.book >= 60 || d.q).length + '일']].map(([k, x]) => h('div', h('small', k), h('b', { style: 'font-size:1.2rem' }, x))));
    box.replaceChildren(plot(S, t, n)); rad.innerHTML = radar(xs); say.textContent = `말하기 연습 ${a('sp')}번`; seg.replaceChildren(...[[7, '7일'], [30, '30일'], [90, '90일']].map(([x, l]) => h('button' + (x === n ? '.on' : ''), { onclick: () => { n = x; draw(); } }, l))); };
  v.append(bar('지난 기록', () => c.go('home'), h('div.grow'), h('button.ib', { onclick: () => c.go('mine', { list: true }) }, '내가 쓴 문장'), seg), sum, h('div.hist', h('div.hl', h('div', { html: legend }), box), h('div.hr', h('b', '영역별 정답률'), rad, say))); draw();
}
