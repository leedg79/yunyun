// 내 문장 쓰기(선택): 배운 단어가 들어갔는지만 보고, 문장은 모아 둠
import { h, bar, dialog, toast, meanEl, sayBtn } from '../ui.js'; import { sayWord } from '../core/audio.js'; import { dayDate } from '../core/schedule.js'; import { syncToday } from '../core/cycle.js';
// a, an처럼 여러 꼴이면 하나만, make → making처럼 끝이 바뀐 꼴도 맞게 봄
export const used = (s, word) => word.toLowerCase().split(/\s*[,/]\s*/).some(x => new RegExp('(^|[^a-z])' + x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![a-z])').test(s.toLowerCase()) || (x.length > 3 && s.toLowerCase().includes(x.replace(/[ey]$/, ''))));
export default function (v, c, p) {
  const { S, book } = c, L = book.words, home = () => c.go(p.list ? 'history' : 'home');
  const list = () => { const e = h('div.scroll.mine', S.mine.map((m, i) => ({ m, i })).reverse().map(({ m, i }) => { const D = dayDate(m.t); return h('div.set', h('div', h('b.en', { lang: 'en' }, m.s), h('p', `${D.getUTCMonth() + 1}월 ${D.getUTCDate()}일 / ${book.byK.get(m.k)?.word || m.k}`)), h('button.ib', { onclick: async () => { if (await dialog('이 문장을 지울까요?', m.s, [['취소', 0], ['지우기', 1, true]])) { S.mine.splice(i, 1); c.save(); c.go('mine', p); } } }, '지우기')); })); return e; };
  if (p.list) { v.append(bar('내가 쓴 문장', home), S.mine.length ? list() : h('div.center', h('h1', '아직 쓴 문장이 없어요'), h('p.muted', '학습하기를 마치면 내 문장 쓰기를 할 수 있어요.'))); return; }
  const ws = syncToday(L, S, c.t).words.filter(k => S.words[k]).map(k => book.byK.get(k)); let w = ws.find(x => !S.mine.some(m => m.k === x.k)) || ws[0]; if (!w) return home();
  const inp = h('input.sent', { type: 'text', lang: 'en', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', maxlength: 160, 'data-form-type': 'other', 'aria-label': '내 문장', placeholder: '이 단어로 문장을 써 보세요' }), head = h('div.row.mhead'), picks = h('div.chips');
  const draw = () => { head.replaceChildren(h('span.word.mw', { lang: 'en' }, w.word), meanEl(w), sayBtn('듣기', () => sayWord(w))); picks.replaceChildren(...ws.map(x => h('button' + (x === w ? '.on' : ''), { onclick: () => { w = x; draw(); } }, h('span.en', x.word), S.mine.some(m => m.k === x.k) && ' ○'))); };
  const put = () => { const s = inp.value.replace(/\s+/g, ' ').trim(); if (!s) return; if (!used(s, w.word)) return toast(`${w.word} 단어를 넣어서 써 주세요.`); S.mine.push({ k: w.k, s, t: c.t }); c.save(); inp.value = ''; toast('문장을 저장했어요.'); w = ws.find(x => !S.mine.some(m => m.k === x.k)) || w; draw(); };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); put(); } });
  v.append(bar('내 문장 쓰기', home, h('div.grow'), h('button.ib', { onclick: () => c.go('mine', { list: true }) }, `쓴 문장 ${S.mine.length}개`)), head, h('div.sentrow', inp, h('button.go', { onclick: put }, '저장')), h('div.scroll', { style: 'flex:1' }, picks)); draw();
}
