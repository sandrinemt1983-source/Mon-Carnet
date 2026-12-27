// Mon carnet de parcours : garde l'appli disponible hors connexion.
// Aucune donnée personnelle ici : elles restent dans le navigateur de l'appareil.
const V = "carnet-v1";
const SHELL = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-180.png", "icon-maskable-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url);
  // La page : le réseau d'abord (pour les mises à jour), sinon la copie gardée.
  if (r.mode === "navigate") { e.respondWith(fetch(r).then(x => { const c = x.clone(); caches.open(V).then(k => k.put("index.html", c)); return x; }).catch(() => caches.match("index.html"))); return; }
  // Le reste (polices, générateur de PDF, icônes) : la copie gardée, mise à jour en arrière-plan.
  const okHost = u.origin === location.origin || /(^|\.)(fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs\.cloudflare\.com)$/.test(u.hostname);
  if (!okHost) return;
  e.respondWith(caches.match(r).then(hit => { const net = fetch(r).then(x => { if (x && (x.ok || x.type === "opaque")) caches.open(V).then(k => k.put(r, x.clone())); return x; }).catch(() => hit); return hit || net; }));
});
