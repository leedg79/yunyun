import { h, icon } from '../ui.js'; import { sayWord, playBlob } from '../core/audio.js'; import { take, canRec } from '../core/mic.js'; import * as sp from '../core/speech.js'; import { touch } from '../core/timer.js';
// 말해 보기 버튼과 결과 한 줄. 음성 인식이 안 되면 녹음 비교로 바뀜
export function speakTry(w, book, onTry) {
  const label = () => sp.broken ? '녹음해서 비교' : '말해 보기', out = h('p.heard', { role: 'status' }), txt = h('span', label()), b = h('button.say', { onclick: run }, icon('mic'), txt);
  if (sp.broken && !canRec()) return { btn: null, out: null };
  async function run() { await go(); onTry?.(); }
  async function go() { b.disabled = true; out.className = 'heard'; out.textContent = ''; const r = await take(t => { txt.textContent = t; }, 2600), s = r.heard;
    if (r.rec) { txt.textContent = '비교해 들어요'; await sayWord(w); await playBlob(r.rec); touch(); } else if (r.no) out.textContent = '듣고 따라 말해 보세요.';
    else if (!s.length) out.textContent = '잘 못 들었어요. 조금 더 크게 말해 보세요.'; else if (sp.matches(w, book, s)) { out.textContent = `○ ${w.word}(으)로 들렸어요`; out.classList.add('good'); } else out.textContent = `${s[0]}(으)로 들렸어요. 다시 말해 볼까요?`;
    b.disabled = false; txt.textContent = label(); }
  return { btn: b, out };
}
