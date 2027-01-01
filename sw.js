// Primero la red; sin conexión, la última copia guardada
const C = 'siteai-23';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'datos.js', 'livello.js', 'ia.js', 'pantallas.js', 'app.js', 'facturas.js', 'preventivi.js', 'materiali.js', 'listino.js', 'asist.js', 'impara.js', 'dialogo.js', 'carpeta.js', 'informe.js', 'voce.js', 'foto.js', 'attivo.js', 'iva.js', 'cliente.js', 'copia.js', 'norme.js', 'lingue.js', 'prueba.js', 'icono-192.png']))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C && x !== 'siteai-voz').map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || r.headers.has('range') || !(u.origin === location.origin || u.host === 'cdnjs.cloudflare.com')) return;
  const key = r.mode === 'navigate' ? './' : r; e.respondWith(fetch(r).then(x => { if (x.status === 200) { const y = x.clone(); caches.open(C).then(c => c.put(key, y)); } return x; }).catch(() => caches.match(key).then(x => x || Response.error()))); });
