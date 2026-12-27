// Réseau d'abord (mises à jour immédiates), copie locale hors connexion.
const CACHE = "mots-f51f54f5";
const FICHIERS = ["./","index.html","index.css","index.js","nunito.woff2","config.js","langues.js","i18n.js","legal.html","legal.css","manifest.webmanifest","icone-192.png","icone-512.png","patrick-hand.woff2","pixelify.woff2","bangers.woff2"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok){ const copie = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copie)); }
    return r;
  }).catch(() => caches.match(e.request, {ignoreSearch:true})));
});
