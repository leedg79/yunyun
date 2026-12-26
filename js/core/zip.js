// zip 읽기(무압축·deflate). 파일 전체를 한꺼번에 메모리에 올리지 않음
export async function openZip(file) {
  const tail = Math.min(file.size, 66000), tb = await file.slice(file.size - tail).arrayBuffer(), tv = new DataView(tb);
  let p = tail - 22; while (p >= 0 && tv.getUint32(p, true) !== 0x06054b50) p--;
  if (p < 0) throw new Error('zip');
  const size = tv.getUint32(p + 12, true), off = tv.getUint32(p + 16, true);
  const cb = await file.slice(off, off + size).arrayBuffer(), v = new DataView(cb), td = new TextDecoder(), es = [];
  for (let q = 0; q + 46 <= size && v.getUint32(q, true) === 0x02014b50;) {
    const nl = v.getUint16(q + 28, true), xl = v.getUint16(q + 30, true), cl = v.getUint16(q + 32, true);
    es.push({ name: td.decode(new Uint8Array(cb, q + 46, nl)), method: v.getUint16(q + 10, true), csize: v.getUint32(q + 20, true), off: v.getUint32(q + 42, true) });
    q += 46 + nl + xl + cl;
  }
  return es;
}
const body = (buf, at, e) => { const v = new DataView(buf, at); const s = at + 30 + v.getUint16(26, true) + v.getUint16(28, true); return [s, e.csize]; };
export async function readEntry(file, e) {
  const buf = await file.slice(e.off, Math.min(file.size, e.off + 30 + 1024 + e.csize)).arrayBuffer(), [s, n] = body(buf, 0, e), raw = buf.slice(s, s + n);
  if (!e.method) return raw;
  return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
}
// 여러 항목을 버퍼 하나로 모음 → { buf, idx: { 번호: [시작, 길이] } }
export async function packEntries(file, list) {
  const parts = [], idx = {}; let at = 0;
  const lo = Math.min(...list.map(x => x.e.off)), hi = Math.max(...list.map(x => x.e.off + 30 + 1024 + x.e.csize));
  const plain = list.every(x => !x.e.method) && hi - lo < 2e7, big = plain && await file.slice(lo, Math.min(file.size, hi)).arrayBuffer();
  for (const { id, e } of list) {
    let u; if (plain) { const [s, n] = body(big, e.off - lo, e); u = new Uint8Array(big, s, n); } else u = new Uint8Array(await readEntry(file, e));
    parts.push(u); idx[id] = [at, u.length]; at += u.length;
  }
  const out = new Uint8Array(at); let q = 0; for (const u of parts) { out.set(u, q); q += u.length; }
  return { buf: out.buffer, idx };
}
