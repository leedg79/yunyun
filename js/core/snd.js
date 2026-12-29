// 앱에 든 소리(파닉스, 읽기 글). 묶음 파일 하나를 받아 조각을 꺼내 씀. 받은 묶음은 이 기기에 보관해 인터넷 없이도 나옴
import { INDEX } from '../snd-index.js'; import { playBlob, sayText, stop } from './audio.js'; import { get, put, clipOf } from './store.js'; import { G } from './guide.js'; import { touch } from './timer.js';
const BOX = 'snd-1', url = p => `snd/${p}.bin?h=${INDEX[p].h}`, mem = new Map();
async function box() { try { return globalThis.caches ? await caches.open(BOX) : null; } catch { return null; } }
async function buf(p) {
  if (!mem.has(p)) mem.set(p, (async () => { const b = await box(), u = url(p); let r = await b?.match(u); if (!r) { r = await fetch(u); if (!r.ok) throw new Error('snd'); await b?.put(u, r.clone()).catch(() => {}); } return r.arrayBuffer(); })().catch(e => { mem.delete(p); throw e; }));
  return mem.get(p);
}
export async function part(p, k) { const x = INDEX[p]?.i[k]; if (!x) return null; const b = await buf(p); return new Blob([new Uint8Array(b, x[0], x[1])], { type: 'audio/mpeg' }); }
let n = 0; const start = () => { stop(); touch(); return ++n; };
// 앱에 든 소리를 내고, 없거나 받지 못했으면 기기 목소리로 읽음
export async function say(p, k, text = k, lang = p === 'ko' ? 'ko' : 'en') { const me = start(); let b = null; try { b = await part(p, k); } catch { /* 받지 못함 */ } if (me !== n) return false; const ok = b ? await playBlob(b) : await sayText(text, lang); touch(); return ok; }
export const own = k => get('kv', 'mysnd:' + k);
export const setOwn = async (k, blob) => put('kv', 'mysnd:' + k, blob ? { type: blob.type, buf: await blob.arrayBuffer() } : null);
// 낱소리. 집에서 녹음해 둔 소리가 있으면 그것을 씀
export async function sayLetter(ch, short) { const me = start(), o = await own(ch).catch(() => null); if (me !== n) return false; if (o) return playBlob(new Blob([o.buf], { type: o.type })); return say('ph', (short ? '~' : '/') + ch, ch); }
// 파닉스 낱말. 이 기기에 단어 교재가 있으면 그 안의 사람 녹음을 먼저 씀
export async function sayPh(w) { const me = start(), b = await clipOf(w).catch(() => null); if (me !== n) return false; return b ? playBlob(b) : say('ph', w); }
// 우리말 안내
export const guide = k => say('ko', k, G[k]);
// 쉬는 동안 모든 묶음을 받아 두고, 예전 묶음은 치움
export async function prefetch() { const b = await box(); if (!b) return; const keep = new Set(Object.keys(INDEX).map(p => new URL(url(p), document.baseURI).href)); for (const r of await b.keys()) if (!keep.has(r.url)) await b.delete(r); for (const p of Object.keys(INDEX)) if (!await b.match(url(p))) { const r = await fetch(url(p)); if (r.ok) await b.put(url(p), r); } }
