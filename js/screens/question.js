// 문제 하나 → 답 → 정답 화면(뜻·예문) → 다음. 체크하기와 학습하기가 함께 씀
import { h, sayBtn, meanEl, exEl, wordEl, fits } from '../ui.js'; import { sayWord, sayEx, autoSay } from '../core/audio.js'; import { TYPES, lettersOnly, matesOf } from '../core/quiz.js'; import { S, book, save } from '../core/store.js'; import { speakTry } from './speak.js';
const wait = ms => new Promise(r => setTimeout(r, ms));
export function answerView(box, w, { ok, mine } = {}) {
  const sp = speakTry(w, book), ms = matesOf(w, book);
  return new Promise(done => box.replaceChildren(h('div.study.ans', { role: 'status' },
    h('div.l', ok != null && h('strong.res.' + (ok ? 'good' : 'bad'), ok ? '○ 맞았어요' : '× 아쉬워요'), wordEl(w), w.chunks && h('div.chunks', w.chunks.join(' · ')), !ok && mine && h('p.muted', '내 답: ', h('s', mine)), h('div.row', sayBtn('발음', () => sayWord(w)), sp.btn), sp.out),
    h('div', meanEl(w), !w.skipEx && [exEl(w), w.exKo && h('div.exko', w.exKo), h('div', sayBtn('예문 듣기', () => sayEx(w)))], ms.length > 0 && h('div.mates', h('span.muted', '헷갈리는 단어'), ms.map(m => h('button', { onclick: () => sayWord(m) }, h('span.en', m.word), ' ', m.mean.split(/[;,]/)[0]))))),
    h('div.foot', h('button.go', { onclick: () => done() }, '다음'))));
}
// onAnswer: 답한 바로 그때 부름(게이지를 바로 채우는 데 씀)
export function askQ(box, q, onAnswer) {
  const { w } = q, T = TYPES[q.type]; let off = () => {};
  const p = new Promise(done => {
    const finish = async (ok, mine) => { off(); onAnswer?.(ok); if (q.options) await wait(ok ? 350 : 700); if (!box.isConnected) return; autoSay(w, ok ? 'right' : 'wrong'); await answerView(box, w, { ok, mine }); done(ok); };
    const head = { word: () => wordEl(w), sound: () => sayBtn('다시 듣기', () => sayWord(w), '.xl'), mean: () => meanEl(w), ex: () => [h('div.ex.gap', { lang: 'en' }, q.ex?.[0], h('b', '　　　　'), q.ex?.[1]), h('div.exko', w.exKo)], ko: () => h('div.mean', w.exKo) }[T.ask];
    if (q.options) {
      let used = false; const say = o => q.show === 'word' ? o.word : o.mean;
      const all = q.options.map(o => [o, h('button.opt' + (q.show === 'word' ? '.en' : ''), { onclick: () => { if (used) return; used = true; const ok = o === w; for (const [x, b] of all) { b.style.pointerEvents = 'none'; if (x === w) b.classList.add('good'); else if (x === o) b.classList.add('bad'); } finish(ok, say(o)); } }, say(o))]);
      box.replaceChildren(h('div.ask', h('div.muted', T.name), head(), T.ask === 'word' && sayBtn('듣기', () => sayWord(w))), h('div.opts', all.map(x => x[1])));
      const kd = e => { const i = '1234'.indexOf(e.key); if (i >= 0) all[i]?.[1].click(); }; addEventListener('keydown', kd); off = () => removeEventListener('keydown', kd);
    } else if (q.type === 'order') order(); else if (S.settings.input === 'pen' && fits()) pen(); else pad();
    // 뜻이 비슷한 단어가 있으면 첫 글자를 알려 줌
    function top(...x) { const first = w.word.match(/[a-z]/i)?.[0]; return h('div.ask', h('div.muted', T.name, q.type === 'spell' && w.avoid?.length > 0 && `, ${first}로 시작해요`), h('div.row', head(), sayBtn('듣기', () => sayWord(w))), ...x); }
    // 섞인 낱말을 눌러 예문 만들기. 놓은 낱말을 누르면 돌아감
    function order() {
      const put = []; let over = false; const line = h('div.line', { lang: 'en' }), pool = h('div.pool', { lang: 'en' });
      const end = ok => { if (!over) { over = true; finish(ok, ok ? '' : put.map(i => q.pool[i]).join(' ')); } }, okb = h('button.go', { onclick: () => end(put.map(i => q.pool[i]).join(' ') === q.tokens.join(' ')), disabled: true }, '확인');
      const draw = () => { okb.disabled = put.length < q.pool.length; line.replaceChildren(...put.map((i, j) => h('button.tok', { onclick: () => { if (!over) { put.splice(j, 1); draw(); } } }, q.pool[i])), h('span.tokend', q.end)); pool.replaceChildren(...q.pool.map((x, i) => h('button.tok' + (put.includes(i) ? '.used' : ''), { disabled: put.includes(i), onclick: () => { if (!over && !put.includes(i)) { put.push(i); draw(); } } }, x))); };
      box.replaceChildren(h('div.ask', h('div.muted', T.name), head(), line, pool), h('div.foot', h('button.sub', { onclick: () => end(false) }, '모르겠어요'), okb)); draw();
    }
    function swap(to) { S.settings.input = to; save(); off(); to === 'pen' ? pen() : pad(); }
    function pad() {
      const val = {}; let i = 0, over = false; const m = q.mask, ch = [...w.word], slots = h('div.slots' + (ch.length > 10 ? '.long' : ''), { lang: 'en' });
      const draw = () => slots.replaceChildren(...ch.map((c, j) => { const a = m.indexOf(j); return a < 0 ? h('span', c) : h('span.in' + (a === i ? '.cur' : ''), val[a] || ''); }));
      const put = c => { if (over || i >= m.length) return; val[i++] = c; draw(); if (i === m.length) okb.disabled = false; }, del = () => { if (!over && i > 0) { delete val[--i]; okb.disabled = true; draw(); } };
      const mine = () => ch.map((c, j) => m.includes(j) ? val[m.indexOf(j)] || '_' : c).join('');
      const sub = () => { if (over || i < m.length) return; over = true; finish(m.every((j, a) => val[a] === ch[j].toLowerCase()), mine()); };
      const okb = h('button.w.ok', { onclick: sub, disabled: true }, '확인'), giveup = h('button.w', { onclick: () => { if (!over) { over = true; finish(false); } } }, '모르겠어요'), key = c => h('button', { onclick: () => put(c) }, c);
      const kd = e => { if (/^[a-z]$/i.test(e.key) && !e.metaKey && !e.ctrlKey) put(e.key.toLowerCase()); else if (e.key === 'Backspace') del(); else if (e.key === 'Enter') { e.preventDefault(); sub(); } };
      addEventListener('keydown', kd); off = () => removeEventListener('keydown', kd);
      box.replaceChildren(top(slots, fits() && h('button.sub', { onclick: () => swap('pen') }, '펜으로 쓰기')), h('div.pad', h('div', [...'qwertyuiop'].map(key)), h('div', [...'asdfghjkl'].map(key), h('button.w', { onclick: del }, '지우기')), h('div', giveup, [...'zxcvbnm'].map(key), okb))); draw();
    }
    // 애플 펜슬: 표준 입력 칸에 쓰면 아이패드가 글자로 바꿈. 바뀐 글자를 보고 확인을 눌러야 채점
    function pen() {
      let over = false; const hint = q.type === 'blank' && h('div.word.big', [...w.word].map((c, i) => q.mask.includes(i) ? '_' : c).join(' ').replace(/ {3}/g, '\u2003'));
      const inp = h('input.pen', { type: 'text', lang: 'en', autocomplete: 'off', autocorrect: 'off', autocapitalize: 'off', spellcheck: 'false', 'data-form-type': 'other', 'aria-label': '단어 쓰는 칸', placeholder: '여기에 단어 전체를 써 보세요' });
      const sub = () => { if (over || !lettersOnly(inp.value)) return; over = true; inp.blur(); finish(lettersOnly(inp.value) === lettersOnly(w.word), inp.value.replace(/\s+/g, ' ').trim()); }, okb = h('button.go', { onclick: sub, disabled: true }, '확인');
      inp.addEventListener('input', () => { okb.disabled = !lettersOnly(inp.value); }); inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); sub(); } });
      box.replaceChildren(top(hint), inp, h('div.foot', h('button.sub', { onclick: () => swap('pad') }, '글자판'), h('button.sub', { onclick: () => { if (!over) { over = true; inp.blur(); finish(false); } } }, '모르겠어요'), h('button.sub', { onclick: () => { inp.value = ''; okb.disabled = true; } }, '다시 쓰기'), okb));
    }
    if (T.ask === 'sound') autoSay(w, 'listen'); else autoSay(w, 'ask');
  });
  p.cancel = () => off(); return p;
}
