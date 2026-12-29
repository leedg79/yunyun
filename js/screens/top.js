// 아이마다 다른 첫 화면. 첫째: Grammar·Vocabulary·Reading, 둘째: Phonics·Reading
import { h, bar, icon } from '../ui.js'; import { ring } from './today.js'; import { refresh } from './home.js'; import * as up from '../core/update.js'; import { todayStat } from '../core/cycle.js'; import { dayDate, weekday } from '../core/schedule.js'; import { LEVELS } from '../grammar/index.js'; import { nextLesson, readCount } from '../core/grammar.js';
import { TEXTS } from '../reading/index.js'; import { todayText, readWords } from '../core/reading.js'; import { LESSONS } from '../phonics/index.js'; import { listReaders, getReader } from '../core/store.js'; import { kidName } from './kids.js';
export default function (v, c) {
  const { S, book, t } = c, D = dayDate(t), G = S.gram, x = book && todayStat(book.words, S, t), lv = LEVELS.find(l => l.lessons.length && nextLesson(G, l.lessons)) || LEVELS[0], n = lv.lessons.filter(l => G.done[l.id]).length, nx = nextLesson(G, lv.lessons), today = Object.values(G.done).some(d => d.t === t);
  const rb = h('button.ib.rf', { onclick: () => refresh(rb, c), 'aria-label': '새 버전 확인하고 새로 고침' }, icon('sync')); up.check().then(y => rb.classList.toggle('new', y)).catch(() => {});
  const card = (id, name, sub, r, a, b) => h('button.big2', { onclick: () => c.go(id), 'data-go': id }, r, h('div', h('b', name), h('span.sub2', sub), h('p', a), b && h('p.muted', b)));
  const head = h('div.bar', h('button.ib', { onclick: () => c.go('kids'), 'aria-label': '아이 고르기' }, icon('back')), h('h1', kidName(c.kid)), h('span.muted', `${D.getUTCMonth() + 1}월 ${D.getUTCDate()}일 ${'일월화수목금토'[D.getUTCDay()]}요일`), h('div.grow'), rb, h('button.ib', { onclick: () => c.go('settings', { from: 'top' }), 'aria-label': '설정' }, icon('gear')));
  if (c.kid) return second(v, c, head, card);
  const R = S.read, rn = TEXTS.filter(r => R.done[r.id]).length, rt = todayText(R, TEXTS, t), rok = rt && R.done[rt.id]?.t === t;
  v.append(head, h('div.tops.three',
      card('glevels', 'Grammar', '문법', ring(Math.round(n / lv.lessons.length * 100), lv.name), today ? '오늘 수업을 마쳤어요' : [1, 3, 5].includes(weekday(t)) ? '오늘은 문법 하는 날이에요' : '원하면 수업을 할 수 있어요', nx ? `다음 수업: ${nx.title}` : `읽은 문장 ${readCount(G)}개`),
      card('home', 'Vocabulary', '단어', ring(x ? x.pct : 0, !x ? '시작 전' : x.pct === null ? '쉬는 날' : '오늘 진도'), !x ? '교재 파일을 불러와 주세요' : x.check[1] > x.check[0] ? `체크할 문제 ${x.check[1] - x.check[0]}개` : x.goal ? `오늘의 단어 ${Math.min(x.goal, x.learned)} / ${x.goal}개` : '체크와 복습만 하는 날이에요', x && x.pct === 100 && '오늘 목표를 마쳤어요'),
      card('rlist', 'Reading', '읽기', ring(Math.round(rn / TEXTS.length * 100), `${rn} / ${TEXTS.length}편`), rok ? '오늘 글을 읽었어요' : rt ? '오늘 읽을 글이 있어요' : '모든 글을 읽었어요', rt && !rok ? rt.title : `지금까지 ${readWords(R, TEXTS).toLocaleString()}단어를 읽었어요`))); c.save();
}
function second(v, c, head, card) {
  const { S, t } = c, n = LESSONS.filter(l => S.ph.done[l.id]).length, nx = LESSONS.find(l => !S.ph.done[l.id]), today = Object.values(S.ph.done).some(d => d.t === t), slot = h('div', { style: 'display:contents' });
  const draw = (a, b, r) => slot.replaceChildren(card('shelf', 'Reading', '읽기', r, a, b));
  draw('리딩북을 불러와 주세요', null, ring(0, '시작 전')); listReaders().then(async l => { const bs = (await Promise.all(l.map(b => getReader(b.id)))).filter(Boolean), us = bs.flatMap(b => b.units.map(u => ({ b, u }))); if (!us.length) return; const d = us.filter(x => S.rb.done[`${x.b.id}/${x.u.id}`]).length, y = us.find(x => !S.rb.done[`${x.b.id}/${x.u.id}`]) || us[0]; draw(y.u.title, `${d} / ${us.length} 단원`, ring(Math.round(d / us.length * 100), '읽은 단원')); }).catch(() => {});
  v.append(head, h('div.tops', card('plist', 'Phonics', '소리와 글자', ring(Math.round(n / LESSONS.length * 100), `${n} / ${LESSONS.length}`), today ? '오늘 수업을 마쳤어요' : nx ? '오늘의 소리를 배워요' : '모든 수업을 마쳤어요', nx && `다음: ${nx.title}`), slot)); c.save();
}
