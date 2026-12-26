import { h, bar, icon, meanEl, exEl, sayBtn, toast } from '../ui.js'; import { sayWord, sayEx, stop } from '../core/audio.js'; import { rot } from '../app.js'; import { touch } from '../core/timer.js';
export default function (v, c, p) {
  const { S, book } = c, set = S.settings, per = () => { const a = document.getElementById('app'); return a.offsetHeight >= 600 ? 3 : 2; };
  let n = per(), star = false, L = book.words, i = Math.max(0, book.words.findIndex(w => w.k === S.wb[book.id])), auto = 0; if (p.letter) i = L.findIndex(w => w.letter === p.letter);
  const grid = h('div.wb'), lets = h('div.lets'), pos = h('span.muted');
  const tog = (key, label) => { const b = h('button.ib' + (set[key] ? '.on' : ''), { 'aria-pressed': !!set[key] + '', onclick: () => { set[key] = !set[key]; b.classList.toggle('on', set[key]); b.setAttribute('aria-pressed', !!set[key] + ''); c.save(); draw(); } }, label); return b; };
  const sb = h('button.ib', { 'aria-label': '별표한 단어만', onclick: () => { const x = book.words.filter(w => S.stars[w.k]); if (!star && !x.length) return toast('별표한 단어가 없어요. 카드의 별을 눌러 모아 보세요.'); const k = L[i]?.k; star = !star; L = star ? x : book.words; i = star ? 0 : Math.max(0, L.findIndex(w => w.k === k)); sb.classList.toggle('on', star); draw(); } }, icon('star'));
  const ab = h('button.ib', { onclick: () => auto ? halt() : run() }, icon('play'), '이어 듣기');
  function halt() { auto++; auto = 0; stop(); ab.replaceChildren(icon('play'), '이어 듣기'); ab.classList.remove('on'); }
  async function run() { const me = auto = Date.now(); ab.replaceChildren(icon('stop'), '멈추기'); ab.classList.add('on'); const gap = ms => new Promise(r => setTimeout(r, ms));
    while (auto === me) { for (const w of L.slice(i, i + n)) { const el = grid.querySelector(`[data-k="${CSS.escape(w.k)}"]`); el && (el.style.borderColor = 'var(--caramel)'); touch(); await sayWord(w); if (auto !== me) return; await gap(900); if (auto !== me) return; await sayEx(w); if (auto !== me) return; await gap(1100); if (auto !== me) return; el && (el.style.borderColor = ''); } if (i + n >= L.length) return halt(); i += n; draw(); } }
  const hid = (e, on) => { if (on) { e.classList.add('hid'); e.addEventListener('click', () => e.classList.remove('hid'), { once: true }); } return e; };
  function draw() {
    i = Math.max(0, Math.min(i, L.length - 1)); if (!star) { S.wb[book.id] = L[i].k; } grid.style.gridTemplateColumns = `repeat(${n},minmax(0,1fr))`;
    grid.replaceChildren(...L.slice(i, i + n).map(w => { const st = h('button.star' + (S.stars[w.k] ? '.on' : ''), { 'aria-label': '별표', onclick: () => { if (S.stars[w.k]) delete S.stars[w.k]; else S.stars[w.k] = 1; st.classList.toggle('on', !!S.stars[w.k]); c.save(); } }, icon('star'));
      return h('div.wc', { 'data-k': w.k }, h('div.top', hid(h('div.word', { lang: 'en', style: `--n:${Math.max(4, w.word.length)}` }, w.word), set.hideEn), st), hid(meanEl(w), set.hideKo), h('div.rule'), h('div.scroll', { style: 'flex:1' }, hid(exEl(w), set.hideEn), hid(h('div.exko', w.exKo), set.hideKo)), h('div.row', { style: 'justify-content:flex-start' }, sayBtn('발음', () => { if (auto) halt(); sayWord(w); }), sayBtn('예문 듣기', () => { if (auto) halt(); sayEx(w); }))); }));
    pos.textContent = `${i + 1}-${Math.min(L.length, i + n)} / ${L.length.toLocaleString()}`; const l = L[i].letter; lets.replaceChildren(...book.letters.map(x => h('button' + (x === l ? '.on' : ''), { onclick: () => { const j = L.findIndex(w => w.letter === x); if (j < 0) return; if (auto) halt(); i = j; draw(); } }, x)));
    pv.disabled = i === 0; nx.disabled = i + n >= L.length;
  }
  const move = d => { if (auto) halt(); const j = i + d * n; if (j >= L.length || (d < 0 && i === 0)) return; i = Math.max(0, j); draw(); };
  const pv = h('button.ib', { onclick: () => move(-1) }, '이전'), nx = h('button.ib', { onclick: () => move(1) }, '다음');
  let sx = null; const at = e => rot.on ? [e.clientY, e.clientX] : [e.clientX, e.clientY];
  grid.addEventListener('pointerdown', e => { sx = at(e); }); grid.addEventListener('pointerup', e => { if (!sx) return; const [x, y] = at(e), dx = x - sx[0], dy = y - sx[1]; sx = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1); }); grid.addEventListener('pointercancel', () => { sx = null; }); grid.style.touchAction = 'pan-y'; 
  const kd = e => { if (e.key === 'ArrowRight') move(1); if (e.key === 'ArrowLeft') move(-1); }; addEventListener('keydown', kd); const rf = () => { const x = per(); if (x !== n) { n = x; draw(); } }; addEventListener('refit', rf);
  v.append(bar('단어장', () => c.go('home'), h('div.grow'), tog('hideEn', '철자 가리기'), tog('hideKo', '뜻 가리기'), sb, ab), grid, h('div.bar', pv, lets, pos, nx)); draw();
  return () => { auto = 0; removeEventListener('keydown', kd); removeEventListener('refit', rf); c.save(); };
}
