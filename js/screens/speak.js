import { h, icon, toast } from '../ui.js'; import { sayWord, playBlob, record, stop } from '../core/audio.js'; import * as sp from '../core/speech.js'; import { touch } from '../core/timer.js';
// 말해 보기 버튼과 결과 한 줄. 음성 인식이 안 되면 녹음 비교로 바뀜
export function speakTry(w, book, onTry) {
  const label = () => sp.broken ? '녹음해서 비교' : '말해 보기', out = h('p.heard', { role: 'status' }), txt = h('span', label()), b = h('button.say', { onclick: run }, icon('mic'), txt);
  if (sp.broken && !(navigator.mediaDevices && globalThis.MediaRecorder)) return { btn: null, out: null };
  async function run() { await go(); onTry?.(); }
  async function go() { b.disabled = true; stop(); touch(); out.className = 'heard'; out.textContent = '';
    if (!sp.broken) { txt.textContent = '말해 보세요';
      try { const s = await sp.listen(); touch(); if (!s.length) out.textContent = '잘 못 들었어요. 조금 더 크게 말해 보세요.'; else if (sp.matches(w, book, s)) { out.textContent = `○ ${w.word}(으)로 들렸어요`; out.classList.add('good'); } else out.textContent = `${s[0]}(으)로 들렸어요. 다시 말해 볼까요?`; b.disabled = false; txt.textContent = label(); return; }
      catch (e) { if (e.message !== 'not-allowed') sp.setBroken(); if (e.message === 'not-allowed') { toast('마이크를 쓸 수 있게 허용해 주세요.'); b.disabled = false; txt.textContent = label(); return; } toast('음성 인식이 안 돼서 녹음으로 비교해요.'); } }
    try { txt.textContent = '말해 보세요'; const r = await record(); txt.textContent = '비교해 들어요'; await sayWord(w); await playBlob(r); touch(); } catch { toast('마이크를 쓸 수 없어요. 듣고 따라 말해 보세요.'); }
    b.disabled = false; txt.textContent = label(); }
  return { btn: b, out };
}
