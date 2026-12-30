// The file list and version come from `npm run build`, so an update can never forget a file.
importScripts('precache.js');
const { version, files } = self.TAKHTA_PRECACHE, CACHE = 'takhta-' + version;
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(files.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('message', e => { if (e.data === 'activate') self.skipWaiting(); if (e.data === 'version') e.ports[0].postMessage(version); });
// Other games share this origin on GitHub Pages: only touch our own caches.
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('takhta-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// The 3D character trial is not part of the first download: kept when first used.
const LATER = /\/(uji3d\.(html|css)|src\/c3d\/|src\/vendor\/three-c3d\.js|assets\/3d\/)/;
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/arkib/')) return;
  if (LATER.test(u.pathname)) return e.respondWith(caches.open(CACHE).then(async c => await c.match(e.request, { ignoreSearch: true }) || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })));
  e.respondWith(caches.open(CACHE).then(async c => await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await c.match('./')) || fetch(e.request)));
});
