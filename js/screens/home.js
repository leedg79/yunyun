import { h, bar, icon, dialog, toast } from '../ui.js'; import { ring, rows, plus } from './today.js'; import { todayStat, sum } from '../core/cycle.js';
import * as up from '../core/update.js'; import { VERSION } from '../version.js'; import { quota, letterStat, nextNew, dayDate } from '../core/schedule.js';
export async function refresh(b, c) {
  b.disabled = true; b.classList.add('spin'); try { if (!await up.check(true)) toast(`최신 버전이에요 (${VERSION})`); else { toast('새 버전을 받고 있어요.'); await c.save(); if (!await up.apply()) toast('새 버전이 아직 준비 중이에요. 몇 분 뒤에 다시 눌러 주세요.'); } }
  catch { toast('인터넷 연결을 확인하고 다시 눌러 주세요.'); } b.disabled = false; b.classList.remove('spin');
}
export default function (v, c, p) {
  const rb = h('button.ib.rf', { onclick: () => refresh(rb, c), 'aria-label': '새 버전 확인하고 새로 고침' }, icon('sync')); up.check().then(n => rb.classList.toggle('new', n)).catch(() => {});
  const { S, book, t } = c, x = todayStat(book.words, S, t), d = S.daily[t] || {}, D = dayDate(t), late = quota(book.words, S, t).why === 'behind', rest = ([a, b]) => b - a;
  const next = rest(x.check) ? 'check' : rest(x.review) ? 'review' : rest(x.study) || rest(x.extra) ? 'learn' : null;
  const step = (id, ic, name, txt, [a, b]) => h('button.step' + (id === next ? '.next' : b && a >= b ? '.done' : ''), { onclick: () => c.go(id), 'data-go': id }, icon(b && a >= b ? 'check' : ic), h('b', name), h('span', txt), h('u', h('i', { style: `width:${b ? a / b * 100 : 0}%` })));
  const nn = nextNew(book.words, S), now = nn?.letter;
  const index = h('div.index', { style: `grid-template-columns:repeat(${book.letters.length},minmax(0,1fr))` }, book.letters.map(l => { const s = letterStat(book.words, S, l, t), ver = s.done - s.marked;
    const cls = !s.done ? '' : s.faded > Math.max(2, s.done * .3) || (s.acc !== null && s.acc < .7) ? '.fade' : s.marked > ver ? '.mark' : ver && s.acc >= .8 ? '.sure' : '';
    return h('button.tab' + cls + (l === now ? '.now' : ''), { onclick: () => letter(l, s), 'aria-label': `${l} ${s.done}/${s.total}` }, h('u', { style: `height:${s.done / s.total * 100}%` }), h('span', l)); }));
  async function letter(l, s) {
    const lines = [`배운 단어 ${s.done} / ${s.total}`, s.marked && `아직 확인하지 않은 단어 ${s.marked}`, s.acc !== null && `체크 정답률 ${Math.round(s.acc * 100)}%`, s.last && `마지막 체크 ${t === s.last ? '오늘' : t - s.last + '일 전'}`, s.faded && `다시 볼 단어 ${s.faded}`].filter(Boolean);
    const r = await dialog(l, h('div', lines.map(a => h('p', a))), [['닫기', 0], ['단어장', 'wb'], ...(s.done - s.marked ? [['이 글자 복습', 'rv', true]] : [])]);
    if (r === 'wb') c.go('wordbook', { letter: l }); if (r === 'rv') c.go('review', { letter: l });
  }
  const time = Math.floor(sum(['learn', 'review', 'check', 'book'].map(k => d[k] || 0)) / 60), more = rest(x.extra), n = x.words.slice(0, x.goal).filter(k => S.words[k]).length;
  v.append(bar(`${D.getUTCMonth() + 1}월 ${D.getUTCDate()}일 ${'일월화수목금토'[D.getUTCDay()]}요일`, () => c.go('top'), h('span.muted.grow', late && rest(x.check) ? '밀린 체크가 있어요. 체크하기부터 해요' : ''), h('button.ib', { onclick: () => c.go('history') }, '지난 기록'), h('button.ib', { onclick: () => c.go('progress') }, '배운 진도'), rb, h('button.ib', { onclick: () => c.go('settings'), 'aria-label': '설정' }, icon('gear'))),
    h('div.home', h('div.gauge', ring(x.pct, x.pct === null ? '쉬는 날' : x.pct === 100 ? '오늘 목표 끝' : '오늘 진도', plus(S, x)), h('p.muted', `공부 ${time}분`, d.q > 0 && `\n체크 ${Math.round(d.ok / d.q * 100)}점`)),
      h('div.steps',
        step('check', 'pen', '체크하기', x.check[1] ? rest(x.check) ? `${rest(x.check)}문제 남음` : '오늘 끝' : '아직 없음', x.check),
        step('review', 'redo', '복습하기', x.wrong ? `틀린 단어 ${x.wrong}개` : x.focus ? '헷갈리는 단어' : x.review[1] ? '오늘 끝' : '아직 없음', x.review),
        step('learn', 'flag', '학습하기', more ? `추가 단어 ${x.extraWords}개` : x.goal ? n >= x.study[1] / 5 ? '오늘 끝' : `${n} / ${x.study[1] / 5}개` : nn ? '한 묶음씩 더 하기' : '모두 배움', more ? x.extra : x.study),
        h('button.step.book', { onclick: () => c.go('wordbook') }, icon('book'), h('b', '단어장'), h('span', '혼자 외우기'))),
      x.words.length ? rows(c, x.words) : h('div.center', h('p', nn ? '주말은 체크와 복습만 해요' : '새 단어를 모두 배웠어요'), nn && h('p.muted', '새 단어를 배우고 싶으면 학습하기를 눌러요'))), index); c.save();
  if (p.first && !Object.keys(S.words).length) dialog('이미 배운 단어가 있나요?', '교재를 어디까지 배웠는지 표시하면, 그 부분은 새로 배우지 않고 확인만 해요.', [['처음부터 할게요', 0], ['진도 표시하기', 1, true]]).then(r => r && c.go('progress'));
}
