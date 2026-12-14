const API_BASE = "https://api-resultados-harold.agharoldjose.workers.dev";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// 1. Recibe notificaciones Web Push del servidor incluso si el APK/app está 100% cerrado
self.addEventListener("push", (event) => {
  let payload = {
    titulo: "Centro de Apuestas Harold José",
    cuerpo: "Tienes un mensaje nuevo en taquilla",
    unreadCount: 1,
    tag: "hj-chat-push"
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      payload = { ...payload, ...parsed };
    } catch (e) {
      payload.cuerpo = event.data.text() || payload.cuerpo;
    }
  }

  const count = Math.max(1, Number(payload.unreadCount || 1));
  if ("setAppBadge" in self.navigator) {
    self.navigator.setAppBadge(count).catch(() => {});
  }

  event.waitUntil(
    self.registration.showNotification(payload.titulo, {
      body: payload.cuerpo,
      icon: "logo.png",
      badge: "logo.png",
      vibrate: [300, 120, 300, 120, 450],
      tag: payload.tag || "hj-chat-push",
      renotify: true,
      requireInteraction: true,
      silent: false,
      data: { url: "./index.html" }
    })
  );
});

// 2. Recibe órdenes directas desde la app cuando está abierta o minimizada
self.addEventListener("message", (event) => {
  const data = event.data || {};
  if (data.type === "NUEVO_MENSAJE_CHAT") {
    const count = Math.max(1, Number(data.unreadCount || 1));
    if ("setAppBadge" in self.navigator) {
      self.navigator.setAppBadge(count).catch(() => {});
    }
    event.waitUntil(
      self.registration.showNotification(data.titulo || "Centro de Apuestas Harold José", {
        body: data.cuerpo || "Tienes un mensaje nuevo en taquilla",
        icon: "logo.png",
        badge: "logo.png",
        vibrate: [300, 120, 300, 120, 450],
        tag: data.tag || "hj-chat-msg",
        renotify: true,
        requireInteraction: true,
        silent: false,
        data: { url: "./index.html" }
      })
    );
  } else if (data.type === "LIMPIAR_BADGE") {
    if ("clearAppBadge" in self.navigator) {
      self.navigator.clearAppBadge().catch(() => {});
    }
  }
});

// 3. Al tocar la notificación en el teléfono, abre o enfoca la aplicación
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
