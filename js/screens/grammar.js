// 그래머: 레벨 고르기 → 챕터와 수업 → 문장 모음
import { h, bar, icon, sayBtn } from '../ui.js'; import { sayText } from '../core/audio.js'; import { LEVELS, level as getLevel, lesson } from '../grammar/index.js'; import { nextLesson, readCount, sentences, steps, plain, key } from '../core/grammar.js'; import { hl } from './glesson.js';
const last = {};
export function levels(v, c) {
  const G = c.S.gram;
  v.append(bar('Grammar', () => c.go('top'), h('div.grow'), h('span.muted', `읽은 문장 ${readCount(G)}개`)), h('div.lvs', LEVELS.map(l => { const n = l.lessons.filter(x => G.done[x.id]).length, m = l.lessons.length;
    return h('button.lv' + (m ? '' : '.off'), { onclick: () => c.go('glevel', { id: l.id }), 'data-lv': l.id }, h('b', l.name), h('span', l.about), h('u', h('i', { style: `width:${m ? n / m * 100 : 0}%` })), h('p.muted', m ? `수업 ${n} / ${m}개` : '차례만 볼 수 있어요. 수업은 준비 중이에요')); })));
}
export function level(v, c, p) {
  const G = c.S.gram, L = getLevel(p.id), nx = nextLesson(G, L.lessons); let ch = p.ch ?? last[L.id] ?? nx?.ch ?? 0; const left = h('div.chs.scroll'), right = h('div.scroll.les');
  const draw = () => { last[L.id] = ch;
    left.replaceChildren(...L.chapters.map((x, i) => { const ls = L.lessons.filter(y => y.ch === i), n = ls.filter(y => G.done[y.id]).length; return h('button.chb' + (i === ch ? '.on' : ''), { onclick: () => { ch = i; draw(); } }, h('b', i ? `${i}. ${x.title}` : x.title), h('span', ls.length ? n === ls.length ? '다 배움' : `${n} / ${ls.length}` : '준비 중')); }));
    const X = L.chapters[ch], ls = L.lessons.filter(y => y.ch === ch), ck = G.check[L.id + ch];
    right.replaceChildren(...X.units.map((u, i) => h('div.unit', h('p.muted', `단원 ${i + 1}  ${u}`), ls.filter(y => y.unit === i + 1).map(y => { const d = G.done[y.id], at = G.at[y.id] || 0, tot = steps(y).length;
      return h('div.lrow' + (y === nx ? '.next' : d ? '.done' : ''), h('button.lgo', { onclick: () => c.go('glesson', { id: y.id }), 'data-lesson': y.id }, icon(d ? 'check' : 'play'), h('b', y.title), h('span', at ? `${Math.round(at / tot * 100)}%까지 했어요` : d ? '다시 하기' : y === nx ? '다음 수업' : '')), (d || at > 0) && h('button.ib', { onclick: () => c.go('gnotes', { id: y.id }) }, '문장 모음')); }))),
      ls.length ? h('button.sub.ck', { onclick: () => c.go('gcheck', { lv: L.id, ch }) }, `챕터 점검${ck ? ` (지난번 ${ck.n}문제 중 ${ck.ok}개)` : ''}`) : h('p.muted', '이 챕터의 수업은 준비 중이에요.'));
    right.scrollTop = 0; };
  v.append(bar(L.name, () => c.go('glevels'), h('div.grow'), nx && h('button.go', { onclick: () => c.go('glesson', { id: nx.id }) }, G.at[nx.id] ? '이어서 하기' : '다음 수업')), h('div.lvl', left, right)); draw(); left.querySelector('.on')?.scrollIntoView({ block: 'nearest' });
}
// 배운 설명과 문장을 다시 보는 곳
export function notes(v, c, p) {
  const L = lesson(p.id), G = c.S.gram, box = h('div.scroll.nts', { style: 'flex:1' }); let hide = false, wrong = false;
  const bad = i => G.miss[key(L, { k: 'tr', i })];
  const tog = (label, f) => { const b = h('button.ib', { 'aria-pressed': 'false', onclick: () => { const on = f(); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on + ''); draw(); } }, label); return b; };
  function draw() { const rows = (wrong ? L.tr.filter((_, i) => bad(i)) : sentences(L)).map(x => { const k = h('span.nko' + (hide ? '.hid' : ''), { onclick: () => k.classList.remove('hid') }, x.ko); return h('div.nrow', sayBtn('듣기', () => sayText(x.text)), h('div', h('div.en', { lang: 'en' }, hl(x.chunks.join(' '))), k)); });
    box.replaceChildren(...(wrong ? [] : [h('div.ncards', L.cards.map(k => h('div.ncard', h('b', k.title), h('p', k.text))))]), ...(rows.length ? rows : [h('p.muted', { style: 'padding:1rem' }, '해석에서 틀린 문장이 없어요.')])); }
  v.append(bar(L.title, () => c.go('glevel', { id: L.level, ch: L.ch }), h('div.grow'), tog('해석 가리기', () => hide = !hide), tog('틀린 문장만', () => wrong = !wrong)), box); draw();
}
