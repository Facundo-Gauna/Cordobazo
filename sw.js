// Guarda una copia de la página para abrirla sin conexión.
// Siempre intenta la red primero, así que cada deploy nuevo se ve al recargar.
// Si cambiás la lista de archivos, subí el número de VERSION.
const VERSION = 'mapa-v9';
const FILES = ['./', 'index.html', 'css/styles.css', 'js/data.js', 'js/study.js', 'js/ai.js', 'js/app.js', 'js/lab.js', 'img/guilloche.svg', 'img/guilloche-ink.svg', 'img/guilloche-night.svg', 'icon.svg', 'favicon-32.png', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then(r => r || caches.match('index.html')))
  );
});
