import { h, bar, toast, fits } from '../ui.js'; import { importBook } from '../core/store.js';
export function pickBook(done, box) {
  const f = h('input', { type: 'file', accept: '.zip,application/zip', style: 'display:none' });
  f.addEventListener('change', async () => { const x = f.files[0]; if (!x) return; const p = h('p', { role: 'status' }, '교재를 불러오고 있어요. 앱을 닫지 마세요.'); box?.replaceChildren(p);
    try { const b = await importBook(x, r => { p.textContent = `교재를 불러오고 있어요. ${Math.round(r * 100)}%`; }); toast(`${b.title}, 단어 ${b.words.length.toLocaleString()}개를 불러왔어요.`); done(); }
    catch (e) { box?.replaceChildren(h('p', /Quota/.test(e.name) ? '저장 공간이 부족해요. 아이폰 저장 공간을 비우고 다시 불러와 주세요.' : e.message)); if (!box) toast(e.message); } });
  document.body.append(f); f.click(); setTimeout(() => f.remove(), 6e5);
}
export default function (v, c) {
  const msg = h('div.muted'); v.append(bar('Vocabulary', () => c.go('top')), h('div.center', h('div.word.big', 'Aa'), h('h1', '교재 파일을 불러오면 시작할 수 있어요'), h('p.muted', '받아 둔 초등영단어_교재파일.zip을 골라 주세요. 한 번만 하면 인터넷 없이도 쓸 수 있어요.'), h('button.go', { onclick: () => pickBook(() => c.go('home', { first: true }), msg) }, '교재 파일 고르기'), document.documentElement.dataset.device === 'ipad' && !fits() && h('button.sub', { onclick: () => { location.href = 'iphone/'; } }, '아이폰용으로 열기'), msg));
}
