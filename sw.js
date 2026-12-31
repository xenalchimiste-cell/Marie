// Réseau d'abord (pour recevoir tes modifications), cache si hors ligne.
const N = "marie-4", F = ["./", "index.html", "style.css", "config.js", "app.js", "voor-jou.html", "papier.js", "icons/icon-180.png", "manifest.webmanifest", "fonts/marhey.woff2", "fonts/readex.woff2", "fonts/caveat.woff2", "icons/icon-192.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(N).then(c => c.addAll(F))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("marie-") && x !== N).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(N).then(c => c.put(e.request, k)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});

