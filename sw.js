// Red primero, caché de reserva: así las actualizaciones llegan al momento y la app abre sin conexión.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request, new URL(e.request.url).origin === self.location.origin ? { cache: "no-cache" } : undefined)   // revalida siempre con el servidor (GitHub Pages cachea 10 min): las actualizaciones llegan al abrir
      .then(r => { if (r.ok && new URL(e.request.url).origin === self.location.origin) { const c = r.clone(); caches.open("lufit").then(ch => ch.put(e.request, c)); } return r; })
      .catch(() => caches.match(e.request))
  );
});
// Avisos al móvil (Web Push): llegan aunque la app esté cerrada. Se activan desde Social > Notificaciones.
self.addEventListener("push", e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: "Aviso", body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || "Aviso", { body: d.body || "", icon: "icon-192.png", badge: "icon-192.png", data: { url: d.url || "./" }, tag: d.tag }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    for (const c of list) if ("focus" in c) return c.focus();
    return clients.openWindow((e.notification.data && e.notification.data.url) || "./");
  }));
});
