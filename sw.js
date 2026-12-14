// Cache dell'app per l'uso offline. Cambia VERSIONE quando modifichi i file dell'app.
const VERSIONE = 'studio-v1';
const FILE = ['./', 'index.html', 'app.js', 'logic.js', 'style.css', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png',
  'cards/c101.md', 'cards/flu.md', 'cards/lim.md', 'cards/cc.md', 'cards/extra.md'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSIONE).then(c => c.addAll(FILE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSIONE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Prima la rete (così gli aggiornamenti arrivano), se manca la rete la cache. Le API esterne non passano da qui.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => {
      const copia = r.clone();
      caches.open(VERSIONE).then(c => c.put(e.request, copia));
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
