/* Guarda as telas no celular para o aplicativo abrir sem internet. */
const NOME = 'fazendinha-4', TELAS = ['./', 'index.html', 'app.js', 'figuras.js', 'manifest.json', 'icone-192.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(NOME).then(c => c.addAll(TELAS))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n !== NOME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !/^fonts\./.test(u.hostname))) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(NOME).then(k => k.put(u.origin === location.origin ? u.pathname : e.request, c)); }
    return r;
  }).catch(() => caches.match(u.origin === location.origin ? u.pathname : e.request)));
});
