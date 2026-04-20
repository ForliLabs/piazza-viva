/// <reference lib="webworker" />

const CACHE_NAME = "piazzaviva-v1";
const STATIC_ASSETS = [
  "/",
  "/events",
  "/calendar",
  "/map",
  "/manifest.json",
];

self.addEventListener("install", (event) => {
  const e = event;
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  const e = event;
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const e = event;
  const { request } = e;

  // Skip non-GET requests
  if (request.method !== "GET") return;

  // Skip API calls and auth routes
  const url = new URL(request.url);
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/auth/")) return;

  e.respondWith(
    caches.match(request).then((cached) => {
      const fetchPromise = fetch(request)
        .then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => {
          // Return offline fallback
          return cached || new Response("Offline — torna online per vedere i contenuti.", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          });
        });

      // Stale-while-revalidate: return cached immediately, update in background
      return cached || fetchPromise;
    })
  );
});

// Push notification handler
self.addEventListener("push", (event) => {
  const e = event;
  let data = { title: "PiazzaViva", body: "Nuovo evento a Forlì!", url: "/events" };

  try {
    if (e.data) {
      data = { ...data, ...e.data.json() };
    }
  } catch {
    // use defaults
  }

  e.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      data: { url: data.url },
      vibrate: [200, 100, 200],
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  const e = event;
  e.notification.close();
  const url = e.notification.data?.url || "/";
  e.waitUntil(self.clients.openWindow(url));
});
