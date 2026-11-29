// Red primero, caché de reserva: así las actualizaciones llegan al momento y la app abre sin conexión.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request)
      .then(r => { const c = r.clone(); caches.open("lufit").then(ch => ch.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request))
  );
});
