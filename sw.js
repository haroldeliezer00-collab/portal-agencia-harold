const API_BASE = "https://api-resultados-harold.agharoldjose.workers.dev";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// Recibe orden desde la app para lanzar notificación nativa del sistema + globito con número
self.addEventListener("message", (event) => {
  const data = event.data || {};
  if (data.type === "NUEVO_MENSAJE_CHAT") {
    const count = Number(data.unreadCount || 1);
    if ("setAppBadge" in self.navigator) {
      self.navigator.setAppBadge(count).catch(() => {});
    }
    event.waitUntil(
      self.registration.showNotification(data.titulo || "Centro de Apuestas Harold José", {
        body: data.cuerpo || "Tienes un mensaje nuevo en taquilla",
        icon: "logo.png",
        badge: "logo.png",
        vibrate: [300, 120, 300, 120, 400],
        tag: data.tag || "hj-chat-msg",
        renotify: true,
        requireInteraction: true,
        silent: false
      })
    );
  } else if (data.type === "LIMPIAR_BADGE") {
    if ("clearAppBadge" in self.navigator) {
      self.navigator.clearAppBadge().catch(() => {});
    }
  }
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ("focus" in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow("./index.html");
    })
  );
});
