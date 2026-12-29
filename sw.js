/* Działanie bez internetu: najpierw sieć, w razie braku zapisana kopia. Moduł odczytu i czcionki od razu z kopii. */
const V = 'doradca-3';
const PLIKI = ['./', 'index.html', 'data.js', 'logika.js', 'app.js', 'wydarzenia.json', 'ogloszenia.json', 'manifest.webmanifest', 'ikona-192.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(PLIKI))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('doradca-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const zapisz = r => { if (r.ok) { const k = r.clone(); caches.open(V).then(c => c.put(e.request, k)); } return r; };
  if (/\/(ocr|czcionki)\//.test(u.pathname)) e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(zapisz)));
  else e.respondWith(fetch(e.request).then(zapisz).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
