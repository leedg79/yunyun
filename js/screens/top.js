// 첫 화면: 그래머와 보캐뷸러리
import { h, bar, icon } from '../ui.js'; import { ring } from './today.js'; import { refresh } from './home.js'; import * as up from '../core/update.js'; import { todayStat } from '../core/cycle.js'; import { dayDate, weekday } from '../core/schedule.js'; import { LEVELS } from '../grammar/index.js'; import { nextLesson, readCount } from '../core/grammar.js';
export default function (v, c) {
  const { S, book, t } = c, D = dayDate(t), G = S.gram, x = book && todayStat(book.words, S, t), lv = LEVELS.find(l => l.lessons.length && nextLesson(G, l.lessons)) || LEVELS[0], n = lv.lessons.filter(l => G.done[l.id]).length, nx = nextLesson(G, lv.lessons), today = Object.values(G.done).some(d => d.t === t);
  const rb = h('button.ib.rf', { onclick: () => refresh(rb, c), 'aria-label': '새 버전 확인하고 새로 고침' }, icon('sync')); up.check().then(y => rb.classList.toggle('new', y)).catch(() => {});
  const card = (id, name, sub, r, a, b) => h('button.big2', { onclick: () => c.go(id), 'data-go': id }, r, h('div', h('b', name), h('span.sub2', sub), h('p', a), b && h('p.muted', b)));
  v.append(h('div.bar', h('h1', `${D.getUTCMonth() + 1}월 ${D.getUTCDate()}일 ${'일월화수목금토'[D.getUTCDay()]}요일`), h('div.grow'), rb, h('button.ib', { onclick: () => c.go('settings', { from: 'top' }), 'aria-label': '설정' }, icon('gear'))),
    h('div.tops',
      card('glevels', '그래머', '문법', ring(Math.round(n / lv.lessons.length * 100), lv.name), today ? '오늘 수업을 마쳤어요' : [1, 3, 5].includes(weekday(t)) ? '오늘은 문법 하는 날이에요' : '원하면 수업을 할 수 있어요', nx ? `다음 수업: ${nx.title}` : `읽은 문장 ${readCount(G)}개`),
      card('home', '보캐뷸러리', '단어', ring(x ? x.pct : 0, !x ? '시작 전' : x.pct === null ? '쉬는 날' : '오늘 진도'), !x ? '교재 파일을 불러와 주세요' : x.check[1] > x.check[0] ? `체크할 문제 ${x.check[1] - x.check[0]}개` : x.goal ? `오늘의 단어 ${Math.min(x.goal, x.learned)} / ${x.goal}개` : '체크와 복습만 하는 날이에요', x && x.pct === 100 && '오늘 목표를 마쳤어요'))); c.save();
}
