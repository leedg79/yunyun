// 파일 목록과 버전을 sw.js에 맞춤: node tools/build-sw.mjs
import fs from 'node:fs'; const v = fs.readFileSync('js/version.js', 'utf8').match(/'(.+?)'/)[1], walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d + '/' + e.name) : [d + '/' + e.name]);
const f = ['index.html', 'manifest.webmanifest', 'iphone/', ...['css', 'icons', 'iphone', 'js'].flatMap(walk)].sort();
fs.writeFileSync('sw.js', `// tools/build-sw.mjs가 만듦
const CACHE = 'yunyun-${v}';
const ASSETS = ['./', ${f.map(x => `'./${x}'`).join(', ')}];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('yunyun-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return; if (new URL(e.request.url).searchParams.has('fresh')) return; e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || (e.request.mode === 'navigate' ? caches.match(new URL(e.request.url).pathname.includes('/iphone') ? './iphone/' : './') : null) || fetch(e.request))); });
`);
