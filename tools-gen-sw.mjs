// Genera sw.js con la lista de todos los archivos estáticos (correr: node tools-gen-sw.mjs).
import fs from 'node:fs'; import path from 'node:path';
const roots = ['index.html', 'manifest.json', 'css', 'js', 'icons'];
const files = [];
const walk = (p) => { const s = fs.statSync(p); if (s.isDirectory()) for (const f of fs.readdirSync(p).sort()) walk(path.join(p, f)); else files.push('./' + p.split(path.sep).join('/')); };
for (const r of roots) if (fs.existsSync(r)) walk(r);
const version = 'horas-prop-' + new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '');
fs.writeFileSync('sw.js', `/* sw.js — generado por tools-gen-sw.mjs. Cachea todo para uso sin conexión. */
const CACHE = '${version}';
const ASSETS = ${JSON.stringify(['./', ...files], null, 1)};
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request).then((resp) => { const copy = resp.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return resp; }).catch(() => caches.match('./index.html'))));
});
`);
console.log('sw.js', files.length + 1, 'archivos', version);
