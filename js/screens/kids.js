// 맨 처음 화면: 누가 공부하는지 고름. 이름은 앱에서 한 번 적으면 이 기기에만 남음
import { h, icon } from '../ui.js'; import { refresh } from './home.js'; import * as up from '../core/update.js'; import { names, setName, pick } from '../core/store.js'; import { dayDate } from '../core/schedule.js';
const PIC = ['📖', '🎈'], SUB = ['Grammar, Vocabulary, Reading', 'Phonics, Reading'], ORD = ['첫째', '둘째'];
export const kidName = i => names[i] || ORD[i];
export function askName(i, done) {
  const f = h('input.sent', { type: 'text', maxlength: 8, value: names[i], placeholder: '이름', 'aria-label': `${ORD[i]} 이름`, autocomplete: 'off', onkeydown: e => { if (e.key === 'Enter' && !e.isComposing) ok(); } });
  const ok = async () => { await setName(i, f.value.trim()); d.remove(); done(); }, d = h('div.dim', { role: 'dialog', 'aria-modal': 'true' }, h('div.dlg', h('h2', `${ORD[i]} 이름을 적어 주세요`), h('p.muted', '이름은 이 기기에만 저장돼요'), h('div.sentrow', f), h('div.row', h('button.sub', { onclick: () => d.remove() }, '취소'), h('button.go', { onclick: ok }, '저장'))));
  document.getElementById('layer').append(d); f.focus();
}
export default function (v, c) {
  const D = dayDate(c.t), rb = h('button.ib.rf', { onclick: () => refresh(rb, c), 'aria-label': '새 버전 확인하고 새로 고침' }, icon('sync')); up.check().then(y => rb.classList.toggle('new', y)).catch(() => {});
  const card = i => h('div.kid', h('button.kidgo', { 'data-kid': i, onclick: async () => { await pick(i); c.go('top'); } }, h('span.kpic', PIC[i]), h('b', kidName(i)), h('span', SUB[i])), h('button.kname', { onclick: () => askName(i, () => c.go('kids')) }, icon('pen'), names[i] ? '이름 바꾸기' : '이름 적기'));
  v.append(h('div.bar', h('h1', `${D.getUTCMonth() + 1}월 ${D.getUTCDate()}일 ${'일월화수목금토'[D.getUTCDay()]}요일`), h('div.grow'), rb), h('div.tops.kids', card(0), card(1)));
}
