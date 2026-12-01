const CACHE_NAME = "cryptoparley-pwa-v8";
const APP_SHELL = ["/pwa", "/cryptoparley-logo.png", "/cryptoparley-icon.svg", "/cryptoparley-icon-192.png", "/cryptoparley-icon-512.png", "/apple-touch-icon.png", "/manifest.webmanifest?v=6", "/cryptoparley-iphone-frame.png", "/cryptoparley-phone-screen.svg", "/coin-logos/bitcoin.png", "/coin-logos/ethereum.png", "/coin-logos/tron.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).catch(() => undefined));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith("cryptoparley-pwa-") && key !== CACHE_NAME).map((key) => caches.delete(key)))));
  self.clients.claim();
});

self.addEventListener("push", (event) => {
  let message = {};
  try { message = event.data ? event.data.json() : {}; } catch { message = { body: event.data?.text() ?? "" }; }
  const title = message.title || "CryptoParlay update";
  const options = {
    body: message.body || "You have a new account notification.",
    icon: "/cryptoparley-icon-192.png",
    tag: message.notificationId || `cryptoparley-${Date.now()}`,
    data: { url: message.url || "/dashboard?view=notifications" },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "/dashboard?view=notifications", self.location.origin).href;
  event.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
    const existing = clients.find((client) => client.url.startsWith(self.location.origin));
    if (existing) return existing.navigate(target).then(() => existing.focus());
    return self.clients.openWindow(target);
  }));
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    if (url.pathname === "/admin" || url.pathname.startsWith("/admin/")) {
      // Keep admin pages network-only so private console data is never cached,
      // while still letting the service worker handle admin app navigation.
      event.respondWith(fetch(request));
      return;
    }
    if (url.pathname !== "/pwa") return;
    event.respondWith(fetch(request).then((response) => {
      if (response.ok) {
        event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(request, response.clone())));
      }
      return response;
    }).catch(async () => (await caches.match(request)) || (await caches.match("/pwa")) || Response.error()));
    return;
  }

  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/slides/") || url.pathname === "/cryptoparley-logo.png") {
    event.respondWith(caches.match(request).then(async (cached) => {
      const fresh = fetch(request).then((response) => {
        if (response.ok) event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(request, response.clone())));
        return response;
      });
      if (cached) {
        event.waitUntil(fresh.catch(() => undefined));
        return cached;
      }
      return fresh;
    }));
  }
});

