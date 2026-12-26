import { h, icon, dialog, toast } from '../ui.js'; import { plot, legend } from '../chart.js';
import * as up from '../core/update.js'; import { VERSION } from '../version.js'; import { checkQueue, quota, letterStat, nextNew, dayDate, day } from '../core/schedule.js';
const WHY = { weekend: '주말은 체크와 복습만', low: '점수에 맞춰 줄였어요', high: '점수가 좋아 늘렸어요', behind: '복습이 밀려 줄였어요' };
export function plan(c) {
  const { S, book, t } = c, L = book.words, d = S.daily[t] || {}, check = checkQueue(L, S, t).length, q = quota(L, S, t);
  const wrong = L.filter(w => S.words[w.k]?.wr).length, any = L.some(w => S.words[w.k] && S.words[w.k].st !== 'M');
  const left = nextNew(L, S) ? Math.max(0, q.n - (d.nw || 0)) : 0;
  return { check, checked: d.q || 0, wrong, review: wrong > 0 || (any && !d.rv && (d.q > 0)), rv: d.rv, left, nw: d.nw || 0, why: q.why, q: q.n };
}
async function refresh(b, c) {
  b.disabled = true; b.classList.add('spin'); try { if (!await up.check(true)) toast(`최신 버전이에요 (${VERSION})`); else { toast('새 버전을 받고 있어요.'); await c.save(); if (!await up.apply()) toast('새 버전이 아직 준비 중이에요. 몇 분 뒤에 다시 눌러 주세요.'); } }
  catch { toast('인터넷 연결을 확인하고 다시 눌러 주세요.'); } b.disabled = false; b.classList.remove('spin');
}
export default function (v, c, p) {
  const rb = h('button.ib.rf', { onclick: () => refresh(rb, c), 'aria-label': '새 버전 확인하고 새로 고침' }, icon('sync')); up.check().then(n => rb.classList.toggle('new', n)).catch(() => {});
  const { S, book, t } = c, x = plan(c), d = S.daily[t] || day(S, t), D = dayDate(t);
  const next = x.check ? 'check' : x.review ? 'review' : x.left ? 'learn' : null;
  const step = (id, ic, name, txt, done) => h('button.step' + (id === next ? '.next' : done ? '.done' : ''), { onclick: () => c.go(id), 'data-go': id }, icon(done && id !== next ? 'check' : ic), h('b', name), h('span', txt));
  const today = (n, val, unit) => h('div', h('small', n), h('b', val), unit && h('i', unit));
  const num = s => s >= 60 ? [Math.floor(s / 60), '분'] : [s ? '<1' : '0', '분'];
  const nn = nextNew(book.words, S), now = nn?.letter;
  const index = h('div.index', { style: `grid-template-columns:repeat(${book.letters.length},minmax(0,1fr))` }, book.letters.map(l => { const s = letterStat(book.words, S, l, t), ver = s.done - s.marked;
    const cls = !s.done ? '' : s.faded > Math.max(2, s.done * .3) || (s.acc !== null && s.acc < .7) ? '.fade' : s.marked > ver ? '.mark' : ver && s.acc >= .8 ? '.sure' : '';
    return h('button.tab' + cls + (l === now ? '.now' : ''), { onclick: () => letter(l, s), 'aria-label': `${l} ${s.done}/${s.total}` }, h('u', { style: `height:${s.done / s.total * 100}%` }), h('span', l)); }));
  async function letter(l, s) {
    const lines = [`배운 단어 ${s.done} / ${s.total}`, s.marked && `아직 확인하지 않은 단어 ${s.marked}`, s.acc !== null && `체크 정답률 ${Math.round(s.acc * 100)}%`, s.last && `마지막 체크 ${t === s.last ? '오늘' : t - s.last + '일 전'}`, s.faded && `다시 볼 단어 ${s.faded}`].filter(Boolean);
    const r = await dialog(l, h('div', lines.map(a => h('p', a))), [['닫기', 0], ['단어장', 'wb'], ...(s.done - s.marked ? [['이 글자 복습', 'rv', true]] : [])]);
    if (r === 'wb') c.go('wordbook', { letter: l }); if (r === 'rv') c.go('review', { letter: l });
  }
  v.append(h('div.bar', h('h1', `${D.getUTCMonth() + 1}월 ${D.getUTCDate()}일 ${'일월화수목금토'[D.getUTCDay()]}요일`), h('span.muted.grow', nn ? `다음 단어 ${nn.word}` : '새 단어를 모두 배웠어요'), h('button.ib', { onclick: () => c.go('progress') }, icon('flag'), '배운 진도'), rb, h('button.ib', { onclick: () => c.go('settings'), 'aria-label': '설정' }, icon('gear'))),
    h('div.home', h('div.steps',
      step('check', 'pen', '체크하기', x.check ? `${x.check}문제` : x.checked ? '오늘 끝' : '아직 없음', !x.check && x.checked),
      step('review', 'redo', '복습하기', x.wrong ? `틀린 단어 ${x.wrong}개` : x.rv ? '오늘 끝' : x.review ? '집중 묶음' : '아직 없음', x.rv && !x.wrong),
      step('learn', 'flag', '학습하기', x.left ? (x.nw ? `${x.nw} / ${x.q}개` : `새 단어 ${x.left}개`) : x.nw ? '오늘 끝' : WHY[x.why] || '모두 배움', !x.left && x.nw),
      h('button.step.book', { onclick: () => c.go('wordbook') }, icon('book'), h('b', '단어장'), h('span', '혼자 외우기'))),
      h('button.stat', { onclick: () => c.go('history'), 'aria-label': '지난 기록 보기' },
        h('div.today', today('학습', ...num((d.learn || 0) + (d.book || 0))), today('복습', ...num(d.review || 0)), today('체크', d.q ? Math.round(d.ok / d.q * 100) : '-', d.q ? `점 (${d.q}문제)` : '')),
        h('div', { html: legend }), plot(S, t, 7))), index);
  if (p.first && !Object.keys(S.words).length) dialog('이미 배운 단어가 있나요?', '교재를 어디까지 배웠는지 표시하면, 그 부분은 새로 배우지 않고 확인만 해요.', [['처음부터 할게요', 0], ['진도 표시하기', 1, true]]).then(r => r && c.go('progress'));
}
