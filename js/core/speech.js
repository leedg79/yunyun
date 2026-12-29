// 말해 보기: 음성 인식으로 어떤 단어로 들렸는지 확인. 점수에는 쓰지 않음
import { lettersOnly, sameSound } from './quiz.js';
const NUM = { 0: 'zero', 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten', 11: 'eleven', 100: 'hundred', 1000: 'thousand' };
export const norm = s => lettersOnly(s.trim().split(/\s+/).map(x => NUM[x.replace(/[,.]/g, '')] || x).join(''));
export const matches = (w, book, heard) => { const ok = sameSound(w, book); return heard.some(h => ok.includes(norm(h)) || h.trim().split(/\s+/).some(x => ok.includes(norm(x)))); };
// 파닉스 낱말: 소리가 같은 다른 철자로 들려도 맞게 봄
const ALT = { red: ['read'], sun: ['son'], web: ['webb'], ant: ['aunt'], van: ['vann'], jet: ['jett'], pup: ['pupp'], ox: ['oxe'], bin: ['been'], hop: ['hopp'], mug: ['mugg'], cap: ['capp'], bug: ['bugg'], pot: ['pott'], nut: ['nutt'], hat: ['hatt'] };
export const matchWord = (w, heard) => { const ok = [w, ...(ALT[w] || [])].map(norm); return heard.some(h => ok.includes(norm(h)) || h.trim().split(/\s+/).some(x => ok.includes(norm(x)))); };
// 문장: 들린 말에 없는 낱말 자리. 여러 후보 가운데 가장 많이 맞은 것을 씀
export function missed(en, heard) { const ws = en.split(/\s+/).map(norm), one = h => { const got = h.trim().split(/\s+/).map(norm), out = []; let at = 0; ws.forEach((w, i) => { const ok = [w, ...(ALT[w] || [])], j = got.findIndex((g, k) => k >= at && k < at + 4 && ok.includes(g)); if (j < 0) out.push(i); else at = j + 1; }); return out; }; return heard.map(one).sort((a, b) => a.length - b.length)[0] || ws.map((_, i) => i); }
const SR = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
export let broken = !SR; export const setBroken = () => { broken = true; };
// 결과: 들린 말 목록([] = 못 들음). 기능이 안 되면 오류
export function listen(ms = 7000) {
  return new Promise((ok, no) => { let done = false, heardSound = false; const r = new SR(), end = (f, v) => { if (done) return; done = true; clearTimeout(t); try { r.abort(); } catch { /* 이미 끝남 */ } f(v); };
    const t = setTimeout(() => heardSound ? end(ok, []) : end(no, new Error('timeout')), ms);
    r.lang = 'en-US'; r.maxAlternatives = 5; r.interimResults = false; r.continuous = false; r.onspeechstart = () => { heardSound = true; };
    r.onresult = e => end(ok, [...e.results[0]].map(x => x.transcript)); r.onnomatch = () => end(ok, []); r.onerror = e => e.error === 'no-speech' ? end(ok, []) : end(no, new Error(e.error)); r.onend = () => setTimeout(() => end(ok, []), 300);
    try { r.start(); } catch (e) { end(no, e); } });
}
