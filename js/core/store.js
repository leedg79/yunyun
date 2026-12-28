// IndexedDB 저장. 상태(학습 기록)·교재·음원
import { openZip, readEntry, packEntries } from './zip.js';
import { emptyState } from './schedule.js';
import { prepBook } from './quiz.js';
let db;
const open = () => db ||= new Promise((ok, no) => { const r = indexedDB.open('yunyun-vocab', 1); r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('audio'); }; r.onsuccess = () => ok(r.result); r.onerror = () => { db = null; no(r.error); }; });
const tx = async (st, mode, f) => { const d = await open(); return new Promise((ok, no) => { const t = d.transaction(st, mode), q = f(t.objectStore(st)); t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => no(t.error || q?.error); }); };
export const get = (st, k) => tx(st, 'readonly', s => s.get(k));
export const put = (st, k, v) => tx(st, 'readwrite', s => s.put(v, k));

export let S = emptyState();
export let book = null;
export function migrate(o) { const e = emptyState(); if (o?.ls) o = { ...o, ls: null }; return { ...e, ...o, gram: { ...e.gram, ...(o?.gram || {}) }, settings: { ...e.settings, ...(o?.settings || {}) } }; }
export async function load() {
  S = migrate(await get('kv', 'state'));
  if (S.book) { const b = await get('kv', 'book:' + S.book); book = b ? prepBook(b) : null; }
}
let busy = null, again = false, onFail = () => {};
export const setFail = f => { onFail = f; };
export function save() {
  if (busy) { again = true; return busy; }
  return busy = put('kv', 'state', JSON.parse(JSON.stringify(S))).catch(e => onFail(e)).finally(() => { busy = null; if (again) { again = false; return save(); } });
}
export async function replaceState(o) { const keep = S.book; S = migrate(o); if (keep) S.book = keep; await save(); }
export async function listBooks() { return (await get('kv', 'books')) || []; }
export async function useBook(id) { const b = await get('kv', 'book:' + id); if (!b) return false; book = prepBook(b); S.book = id; S.today = null; await save(); return true; }

export const GROUP = 100;
export async function importBook(file, onStep) {
  let es; try { es = await openZip(file); } catch { throw new Error('교재 파일(zip)이 아니에요. 받은 zip 파일을 풀지 말고 그대로 골라 주세요.'); }
  const bj = es.find(e => e.name === 'book.json'); if (!bj) throw new Error('교재 정보가 없는 파일이에요. 초등영단어_교재파일.zip을 골라 주세요.');
  const b = JSON.parse(new TextDecoder().decode(await readEntry(file, bj)));
  if (b.format !== 'vocab-book' || !Array.isArray(b.words) || !b.words.length) throw new Error('이 앱에서 쓰는 교재 파일이 아니에요.');
  const g = new Map();
  for (const e of es) { const m = e.name.match(/^audio\/([ws])\/0*(\d+)\.mp3$/); if (m) { const k = `${b.id}/${m[1]}/${Math.floor(m[2] / GROUP)}`; (g.get(k) || g.set(k, []).get(k)).push({ id: +m[2], e }); } }
  let n = 0; for (const [k, l] of g) { await put('audio', k, await packEntries(file, l)); onStep?.(++n / g.size); }
  await put('kv', 'book:' + b.id, b);
  const bs = (await listBooks()).filter(x => x.id !== b.id); bs.push({ id: b.id, title: b.title, n: b.words.length }); await put('kv', 'books', bs);
  await useBook(b.id); navigator.storage?.persist?.().catch(() => {});
  return b;
}
const cache = new Map();
export async function clip(id, t) {
  const k = `${book.id}/${t}/${Math.floor(id / GROUP)}`; let g = cache.get(k);
  if (!g) { g = await get('audio', k); if (!g) return null; cache.set(k, g); if (cache.size > 6) cache.delete(cache.keys().next().value); }
  const x = g.idx[id]; return x ? new Blob([new Uint8Array(g.buf, x[0], x[1])], { type: 'audio/mpeg' }) : null;
}
