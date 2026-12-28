// 문법 수업: 설명 듣기 → 문장에서 보기 → 해석하기 → 글 읽기 → 연습
import { h, bar, sayBtn } from '../ui.js'; import { sayText, stop } from '../core/audio.js'; import { shuffle } from '../core/quiz.js'; import { lesson, level as getLevel } from '../grammar/index.js';
import { steps, item, key, warmup, chapterCheck, words, goodOrder, nextLesson, plain, STAGES } from '../core/grammar.js';
// *표시*한 곳을 굵게
export const hl = s => s.split('*').map((x, i) => i % 2 ? h('b', x) : x);
const foot = (...bs) => h('div.foot', bs);
const nextBtn = (f, t = '다음') => h('button.go', { onclick: f }, t);
// 문장 하나를 다 보여 주는 정답 화면
const shown = (x, ok, note) => [ok != null && h('strong.res.' + (ok ? 'good' : 'bad'), ok ? '○ 맞았어요' : '정답을 확인해요'), h('div.gen', { lang: 'en' }, hl(x.chunks ? x.chunks.join(' ') : x.en)), h('div.gko', x.ko), note && h('p.why', note), sayBtn('듣기', () => sayText(x.text || plain(x.en)))];
const auto = S => S.settings.sound !== 'off';
const ACT = {
  card(box, x, S) { return new Promise(done => { const say = () => sayText(x.text, 'ko');
    box.replaceChildren(h('div.gcard', h('div.gl', h('h2', x.title), h('p', x.text), h('div.row', sayBtn('설명 듣기', say))), h('div.gr', x.ex.map(e => h('button.gex', { onclick: () => sayText(plain(e.en)), 'aria-label': plain(e.en) + ' 듣기' }, h('div.en', { lang: 'en' }, hl(e.en)), h('span', e.ko))))), foot(nextBtn(() => done(null)))); if (auto(S)) say(); }); },
  ex(box, x) { return new Promise(done => { let open = 0; const n = x.chunks.length, cs = x.chunks.map((c, i) => h('button.chk', { onclick: () => show(i) }, h('div.en', { lang: 'en' }, hl(c)), h('span.hid', x.means[i])));
    const res = h('div.exres'), show = i => { const s = cs[i].lastChild; if (s.classList.contains('hid')) { s.classList.remove('hid'); if (++open === n) all(); } }, all = () => { cs.forEach(b => b.lastChild.classList.remove('hid')); open = n; res.replaceChildren(h('div.gko', x.ko), h('p.why', x.note)); f.replaceChildren(nextBtn(() => done(null))); }, f = foot(h('button.go', { onclick: all }, '해석 보기'));
    box.replaceChildren(h('div.ask', h('div.muted', '덩어리를 누르면 뜻이 보여요'), h('div.chks', cs), sayBtn('듣기', () => sayText(x.text)), res), f); }); },
  // 덩어리마다 뜻을 고르고, 우리말 순서로 놓아 봄
  tr(box, x, S, L) { return new Promise(done => { let at = 0, ok = true; const n = x.chunks.length, cs = x.chunks.map(c => h('div.chk', h('div.en', { lang: 'en' }, hl(c)), h('span.slot', '')));
    const other = shuffle([...L.tr, ...L.ex].flatMap(y => y.means)).find(m => !x.means.includes(m) && !/~/.test(m)), extra = x.wrong?.length ? x.wrong : other ? [other] : [];
    let pool = shuffle([...x.means.map((m, i) => ({ m, i })), ...extra.filter(m => !x.means.includes(m)).map(m => ({ m, i: -1 }))]); const opts = h('div.pool'), lab = h('div.muted', '색이 있는 덩어리의 뜻을 골라요'), low = h('div.arr');
    const draw = () => { cs.forEach((b, i) => { b.classList.toggle('cur', i === at); }); opts.replaceChildren(...pool.map(o => { const b = h('button.tok.ko', { onclick: () => { if (o.m === x.means[at]) { cs[at].lastChild.textContent = o.m; pool = pool.filter(q => q !== o); at++; if (at < n) draw(); else arrange(); } else { ok = false; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); } } }, o.m); return b; })); };
    function arrange() { cs.forEach(b => b.classList.remove('cur')); if (x.full || x.order.length < 3) return end(); lab.textContent = '이제 우리말 순서로 놓아 보세요'; const put = []; const ks = shuffle(x.order), line = h('div.line.ko');
      const re = () => { line.replaceChildren(...put.map((k, j) => h('button.tok.ko', { onclick: () => { put.splice(j, 1); re(); } }, x.means[k]))); opts.replaceChildren(...ks.map(k => h('button.tok.ko' + (put.includes(k) ? '.used' : ''), { disabled: put.includes(k), onclick: () => { put.push(k); re(); if (put.length === ks.length) judge(); } }, x.means[k]))); };
      const judge = () => { if (goodOrder(x, put)) return end(); ok = false; lab.textContent = `우리말은 '${x.means[x.order.at(-1)]}'(이)가 맨 뒤에 와요. 다시 놓아 보세요`; put.length = 0; setTimeout(re, 500); }; low.replaceChildren(line); re(); }
    const end = () => { box.replaceChildren(h('div.ask', ...shown(x, ok)), foot(nextBtn(() => done(ok)))); };
    box.replaceChildren(h('div.ask', lab, h('div.chks', cs), low, opts), foot(h('button.sub', { onclick: () => { ok = false; end(); } }, '모르겠어요'))); draw(); }); },
  text(box, x) { return new Promise(done => { const ko = h('div.gko.tko', '문장을 누르면 해석이 보여요'); let run = 0; const ss = x.s.map(s => h('button.sen', { lang: 'en', onclick: () => { run++; pick(s); sayText(s.text); } }, s.text)), pick = s => { ss.forEach((b, i) => b.classList.toggle('on', x.s[i] === s)); ko.textContent = s.ko; };
    const all = async () => { const me = ++run; for (const s of x.s) { if (me !== run || !box.isConnected) return; pick(s); if (!await sayText(s.text)) return; } };
    box.replaceChildren(h('div.gtext', h('h2', x.title), h('div.para', ss), ko), foot(h('button.sub', { onclick: all }, '전체 듣기'), nextBtn(() => { run++; done(null); }))); }); },
  find(box, x) { return new Promise(done => { let left = 0, ok = true; const cnt = h('span.muted'), upd = () => { cnt.textContent = `남은 것 ${left}개`; };
    const para = x.s.map(s => words(s.chunks.join(' ')).map(w => { if (w.on) left++; const b = h('button.fw', { lang: 'en', 'data-on': w.on ? '1' : null, onclick: () => { if (b.dataset.hit) return; if (w.on) { b.dataset.hit = 1; b.classList.add('good'); left--; upd(); if (!left) end(); } else { ok = false; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); } } }, w.t); return b; })), f = foot(h('button.sub', { onclick: () => { ok = false; para.flat().forEach(b => b.dataset.on && b.classList.add('good')); end(); } }, '모두 보기'));
    const end = () => { cnt.textContent = ok ? '모두 찾았어요' : '초록색이 정답이에요'; f.replaceChildren(nextBtn(() => done(ok))); };
    box.replaceChildren(h('div.gtext', h('h2', x.find), h('div.para', para), cnt), f); upd(); }); },
  q(box, x) { return new Promise(done => { let used = false; const kor = /[가-힣]/.test(x.ask), full = x.ask.replace('___', x.opts[0]), os = shuffle(x.opts).map(o => { const b = h('button.opt' + (/[가-힣]/.test(o) ? '' : '.en'), { onclick: () => { if (used) return; used = true; const ok = o === x.opts[0]; b.classList.add(ok ? 'good' : 'bad'); setTimeout(() => { if (box.isConnected) box.replaceChildren(h('div.ask', h('strong.res.' + (ok ? 'good' : 'bad'), ok ? '○ 맞았어요' : '× 아쉬워요'), h('div.gen', { lang: 'en' }, x.ask.split('___')[0], h('b', x.opts[0]), x.ask.split('___')[1]), !kor && h('div.gko', x.ko), h('p.why', x.why), !kor && sayBtn('듣기', () => sayText(full))), foot(nextBtn(() => done(ok)))); }, ok ? 300 : 600); } }, o); return b; });
    box.replaceChildren(h('div.ask', h('div.muted', '알맞은 말을 골라요'), h('div.gen', { lang: 'en' }, x.ask.split('___')[0], h('span.nw', h('b.blk', '\u00a0'), x.ask.split('___')[1].match(/^\S*/)[0]), x.ask.split('___')[1].replace(/^\S*/, '')), !kor && h('div.gko', x.ko)), h('div.opts', os)); }); },
  w(box, x) { return new Promise(done => { const put = [], T = x.tokens, ks = shuffle(T.map((_, i) => i)), line = h('div.line', { lang: 'en' }), pool = h('div.pool', { lang: 'en' }), okb = h('button.go', { disabled: true, onclick: () => end(put.map(i => T[i]).join(' ') === T.join(' ')) }, '확인');
    const end = ok => box.replaceChildren(h('div.ask', ...shown(x, ok), !ok && put.length > 0 && h('p.muted', '내 답: ', put.map(i => T[i]).join(' '))), foot(nextBtn(() => done(ok))));
    const re = () => { okb.disabled = put.length < T.length; line.replaceChildren(...put.map((i, j) => h('button.tok', { onclick: () => { put.splice(j, 1); re(); } }, T[i])), h('span.tokend', x.end)); pool.replaceChildren(...ks.map(i => h('button.tok' + (put.includes(i) ? '.used' : ''), { disabled: put.includes(i), onclick: () => { put.push(i); re(); } }, T[i]))); };
    box.replaceChildren(h('div.ask', h('div.muted', '낱말을 눌러 문장을 만들어요'), h('div.gko', x.ko), line, pool), foot(h('button.sub', { onclick: () => end(false) }, '모르겠어요'), okb)); re(); }); }
};
ACT.gt = ACT.tr;
export const play = (box, L, s, S) => ACT[s.k](box, s.k === 'text' || s.k === 'find' ? L.text : item(L, s), S, L);
export function lessonScreen(v, c, p) {
  const { S } = c, G = S.gram, L = lesson(p.id), LS = getLevel(L.level).lessons, st = steps(L), box = h('div.stage.gm'), segs = STAGES.map(n => h('span', h('u', h('i')), n)), back = () => c.go('glevel', { id: L.level, ch: L.ch }); let live = true, i = G.at[L.id] || 0; if (i >= st.length) i = 0;
  const mark = (M, s, ok) => { if (ok === null) return; const k = key(M, s); if (ok) { if (G.miss[k]) G.miss[k]--; if (!G.miss[k]) delete G.miss[k]; } else G.miss[k] = 1; };
  const seg = () => segs.forEach((e, n) => { const a = st.filter(s => s.s === n).length, b = st.slice(0, i).filter(s => s.s === n).length; e.querySelector('i').style.width = b / a * 100 + '%'; e.classList.toggle('on', st[i]?.s === n); });
  const top = h('div.segs.grow', segs); v.append(bar('', back, top), box); v.querySelector('h1').remove();
  (async () => {
    if (!i) { const ws = warmup(G, LS, L.id); if (ws.length) { await new Promise(ok => box.replaceChildren(h('div.center', h('h1', L.title), h('p.muted', `지난 문장 ${ws.length}개를 먼저 해석해 볼까요?`), h('div.row', nextBtn(ok, '시작하기'))))); if (!live) return; for (const { L: M, s } of ws) { const ok = await play(box, M, s, S); if (!live) return; mark(M, s, ok); c.save(); } } }
    const again = [];
    for (; i < st.length; i++) { seg(); const s = st[i], ok = await play(box, L, s, S); if (!live) return; stop(); mark(L, s, ok); if (ok === false && s.k !== 'find') again.push(s);
      if (s.k === 'ex' || s.k === 'tr') G.read[key(L, s)] = 1; if (s.k === 'text') L.text.s.forEach((_, n) => { G.read[`${L.id}|g|${n}`] = 1; }); G.at[L.id] = i + 1; c.save(); }
    seg(); for (const s of again) { const ok = await play(box, L, s, S); if (!live) return; mark(L, s, ok); c.save(); }
    delete G.at[L.id]; G.done[L.id] = { t: c.t, n: (G.done[L.id]?.n || 0) + 1 }; c.save(); const nx = nextLesson(G, LS), end = LS.filter(x => x.ch === L.ch).every(x => G.done[x.id]);
    v.replaceChildren(bar(L.title, back), h('div.center', h('h1', '수업을 마쳤어요'), h('p', L.cards.map(k => k.title).join(', ')), h('p.muted', again.length ? `어려웠던 문장 ${again.length}개는 문장 모음에서 다시 볼 수 있어요` : '모든 문장을 잘 해석했어요'),
      h('div.row', h('button.sub', { onclick: () => c.go('gnotes', { id: L.id }) }, '문장 모음'), end && h('button.sub', { onclick: () => c.go('gcheck', { lv: L.level, ch: L.ch }) }, '챕터 점검'), nx && h('button.sub', { onclick: () => c.go('glesson', { id: nx.id }) }, '다음 수업'), h('button.go', { onclick: () => c.go('top') }, '오늘은 여기까지'))));
  })();
  return () => { live = false; stop(); c.save(); };
}
export function checkScreen(v, c, p) {
  const { S } = c, LV = getLevel(p.lv), ls = LV.lessons.filter(x => x.ch === p.ch), qs = chapterCheck(ls), box = h('div.stage.gm'), pr = h('i'), cnt = h('span.muted'), back = () => c.go('glevel', { id: p.lv, ch: p.ch }); let live = true;
  v.append(bar(`${LV.chapters[p.ch].title} 점검`, back, h('div.prog', pr), cnt), box);
  (async () => { let good = 0; const bad = new Map(); for (let i = 0; i < qs.length; i++) { cnt.textContent = `${i + 1} / ${qs.length}`; pr.style.width = i / qs.length * 100 + '%'; const { L, s } = qs[i], ok = await play(box, L, s, S); if (!live) return; if (ok) good++; else { bad.set(L, (bad.get(L) || 0) + 1); S.gram.miss[key(L, s)] = 1; c.save(); } }
    S.gram.check[p.lv + p.ch] = { t: c.t, ok: good, n: qs.length }; c.save();
    v.replaceChildren(bar(`${LV.chapters[p.ch].title} 점검`, back), h('div.center', h('h1', `${qs.length}문제 중 ${good}개를 바로 맞혔어요`), bad.size ? h('p.muted', '다시 보면 좋은 수업이에요') : h('p.muted', '이 챕터는 잘 알고 있어요'), h('div.row', [...bad].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([L]) => h('button.sub', { onclick: () => c.go('gnotes', { id: L.id }) }, L.title))), h('button.go', { onclick: back }, '챕터로 돌아가기'))); })();
  return () => { live = false; stop(); };
}
