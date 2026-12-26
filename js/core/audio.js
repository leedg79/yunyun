// 소리: 교재 음원 → 없으면 기기 음성. 요소 하나만 써서 아이폰의 자동 재생 제한을 피함
import { clip, S } from './store.js';
const el = typeof Audio !== 'undefined' ? new Audio() : null; let url = '', tok = 0;
const quiet = () => { const n = 800, b = new Uint8Array(44 + n), v = new DataView(b.buffer), w = (o, s) => [...s].forEach((c, i) => { b[o + i] = c.charCodeAt(0); });
  w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true); b.fill(128, 44); return URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); };
let open = false;
export function unlock() { if (open || !el) return; open = true; if (el.src && !el.paused) return; el.src = quiet(); el.play().catch(e => { if (e.name === 'NotAllowedError') open = false; }); }
export function stop() { tok++; if (el) el.pause(); globalThis.speechSynthesis?.cancel(); }
export function playBlob(blob) {
  stop(); const me = tok;
  return new Promise(ok => { if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(blob); el.src = url; el.onended = el.onerror = () => ok(me === tok);
    el.onpause = () => { if (me !== tok) ok(false); }; el.play().catch(() => ok(false)); });
}
function speak(text) { return new Promise(ok => { const s = globalThis.speechSynthesis; if (!s) return ok(false); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = .9; u.onend = () => ok(true); u.onerror = () => ok(false); s.speak(u); }); }
async function play(w, t, text) { stop(); const me = tok; let b = null; try { b = await clip(w.id, t); } catch { /* 음원 없음 */ } if (me !== tok) return false; return b ? playBlob(b) : speak(text); }
export const sayWord = w => play(w, 'w', w.word);
export const sayEx = w => play(w, 's', w.ex);
export async function record(ms = 2600) {
  const st = await navigator.mediaDevices.getUserMedia({ audio: true });
  try { const r = new MediaRecorder(st), c = []; r.ondataavailable = e => c.push(e.data); const end = new Promise(ok => { r.onstop = ok; }); r.start(); await new Promise(ok => setTimeout(ok, ms)); r.stop(); await end; return new Blob(c, { type: r.mimeType }); }
  finally { st.getTracks().forEach(t => t.stop()); }
}
// 자동 발음. 줄여서: 처음 볼 때와 틀렸을 때만 / 항상 / 끔(듣기 문제는 언제나 들려줌)
export const autoSay = (w, when) => { const m = S.settings.sound; if (when === 'listen' || m === 'all' || (m === 'less' && (when === 'first' || when === 'wrong'))) return sayWord(w); };
