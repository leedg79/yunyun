// 문제 하나를 그리고 정답 여부를 돌려줌. 체크하기와 학습하기가 함께 씀
import { h, sayBtn, meanEl, exEl, wordEl } from '../ui.js'; import { sayWord } from '../core/audio.js'; import { TYPES } from '../core/quiz.js';
const wait = ms => new Promise(r => setTimeout(r, ms));
export function askQ(box, q, { sound = true } = {}) {
  const { w } = q; let off = () => {};
  const p = new Promise(done => {
    const finish = async ok => {
      off(); sayWord(w); const fb = h('div.fb.' + (ok ? 'good' : 'bad'), { role: 'status' }, h('strong', ok ? '○ 맞았어요' : '× 아쉬워요'), h('div.grow', h('div.word', { lang: 'en' }, w.word), h('div', w.mean)), sayBtn('듣기', () => sayWord(w)));
      if (q.mask) box.querySelector('.pad')?.replaceWith(fb); else box.append(fb), box.querySelector('.ask')?.classList.add('tight');
      let go; const next = new Promise(r => { go = r; }); fb.append(h('button.go', { onclick: () => go() }, '다음'));
      if (ok) await Promise.race([next, wait(1500)]); else await next; done(ok);
    };
    if (q.options) {
      let used = false;
      const btn = o => h('button.opt' + (q.show === 'word' ? '.en' : ''), { onclick: () => { if (used) return; used = true; const ok = o === w; for (const [x, b] of all) { b.style.pointerEvents = 'none'; if (x === w) b.classList.add('good'); else if (x === o) b.classList.add('bad'); } finish(ok); } }, q.show === 'word' ? o.word : o.mean);
      const all = q.options.map(o => [o, btn(o)]);
      box.replaceChildren(h('div.ask', h('div.muted', TYPES[q.type].name), q.show === 'word' ? sayBtn('다시 듣기', () => sayWord(w), '.xl') : [wordEl(w), sayBtn('듣기', () => sayWord(w))]), h('div.opts', all.map(x => x[1])));
      const kd = e => { const i = '1234'.indexOf(e.key); if (i >= 0) all[i]?.[1].click(); }; addEventListener('keydown', kd); off = () => removeEventListener('keydown', kd); if (sound) sayWord(w);
    } else {
      const val = {}; let i = 0, over = false; const m = q.mask, ch = [...w.word], slots = h('div.slots' + (ch.length > 10 ? '.long' : ''), { lang: 'en' });
      const draw = () => slots.replaceChildren(...ch.map((c, j) => { const a = m.indexOf(j); if (a < 0) return h('span', c); const got = val[a] || ''; if (over) return h('span.in.' + (got === c.toLowerCase() ? 'good' : 'bad'), got || '·'); return h('span.in' + (a === i ? '.cur' : ''), got); }));
      const put = c => { if (over || i >= m.length) return; val[i++] = c; draw(); if (i === m.length) okb.disabled = false; }, del = () => { if (!over && i > 0) { delete val[--i]; okb.disabled = true; draw(); } };
      const sub = () => { if (over || i < m.length) return; over = true; draw(); finish(m.every((j, a) => val[a] === ch[j].toLowerCase())); };
      const okb = h('button.w.ok', { onclick: sub, disabled: true }, '확인'), giveup = h('button.w', { onclick: () => { if (!over) { over = true; draw(); finish(false); } } }, '모르겠어요');
      const key = c => h('button', { onclick: () => put(c) }, c);
      const pad = h('div.pad', h('div', [...'qwertyuiop'].map(key)), h('div', [...'asdfghjkl'].map(key), h('button.w', { onclick: del, 'aria-label': '지우기' }, '지우기')), h('div', giveup, [...'zxcvbnm'].map(key), okb));
      const kd = e => { if (/^[a-z]$/i.test(e.key) && !e.metaKey && !e.ctrlKey) put(e.key.toLowerCase()); else if (e.key === 'Backspace') del(); else if (e.key === 'Enter') { e.preventDefault(); sub(); } };
      addEventListener('keydown', kd); off = () => removeEventListener('keydown', kd);
      box.replaceChildren(h('div.ask', h('div.row', meanEl(w), sayBtn('듣기', () => sayWord(w))), slots), pad); draw(); if (sound) sayWord(w);
    }
  });
  p.cancel = () => off(); return p;
}
