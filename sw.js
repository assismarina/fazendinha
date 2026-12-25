/* Guarda as telas no celular para o aplicativo abrir sem internet. */
const NOME = 'fazendinha-10', TELAS = ['./', 'index.html', 'app.js', 'figuras.js', 'manifest.json', 'icone-192.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(NOME).then(c => c.addAll(TELAS.map(t => new Request(t, { cache: 'no-cache' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n !== NOME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !/^fonts\./.test(u.hostname))) return;
  // telas: pergunta sempre ao servidor se há versão nova
  e.respondWith((u.origin === location.origin ? fetch(e.request.url, { cache: 'no-cache' }) : fetch(e.request)).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(NOME).then(k => k.put(u.origin === location.origin ? u.pathname : e.request, c)); }
    return r;
  }).catch(() => caches.match(u.origin === location.origin ? u.pathname : e.request)));
});
