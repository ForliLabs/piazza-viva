/// <reference lib="webworker" />

const CACHE_NAME = "piazzaviva-v2";
const EVENT_CACHE = "piazzaviva-events-v1";
const SYNC_QUEUE_KEY = "pv-sync-queue";
const MAX_CACHED_EVENTS = 50;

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
        keys
          .filter((k) => k !== CACHE_NAME && k !== EVENT_CACHE)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const e = event;
  const { request } = e;
  const url = new URL(request.url);

  // Handle offline action queue for POST/PUT/DELETE
  if (request.method !== "GET") {
    if (!navigator.onLine && isQueueableAction(url.pathname)) {
      e.respondWith(queueOfflineAction(request));
      return;
    }
    return;
  }

  // Cache event detail API responses for offline access
  if (url.pathname.startsWith("/api/events/") && !url.pathname.includes("/api/events/create")) {
    e.respondWith(cacheFirstWithRevalidate(request, EVENT_CACHE));
    return;
  }

  // Stale-while-revalidate for event listing APIs
  if (url.pathname === "/api/events") {
    e.respondWith(staleWhileRevalidate(request, EVENT_CACHE));
    return;
  }

  // Skip auth routes
  if (url.pathname.startsWith("/auth/")) return;

  // Skip other API calls
  if (url.pathname.startsWith("/api/")) return;

  // Pages: stale-while-revalidate
  e.respondWith(staleWhileRevalidate(request, CACHE_NAME));
});

// Stale-while-revalidate strategy
async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);

  const fetchPromise = fetch(request)
    .then((response) => {
      if (response.ok) {
        cache.put(request, response.clone());
      }
      return response;
    })
    .catch(() => {
      if (cached) return cached;
      return new Response(
        JSON.stringify({ offline: true, message: "Offline — mostrando dati salvati" }),
        { status: 503, headers: { "Content-Type": "application/json" } }
      );
    });

  return cached || fetchPromise;
}

// Cache-first with background revalidate for event details
async function cacheFirstWithRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);

  // Background revalidate
  fetch(request)
    .then((response) => {
      if (response.ok) {
        cache.put(request, response.clone());
        // Enforce max cached events
        evictOldEntries(cacheName, MAX_CACHED_EVENTS);
      }
    })
    .catch(() => {});

  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    return new Response(
      JSON.stringify({ offline: true, message: "Evento non disponibile offline" }),
      { status: 503, headers: { "Content-Type": "application/json" } }
    );
  }
}

async function evictOldEntries(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length > maxEntries) {
    const toDelete = keys.slice(0, keys.length - maxEntries);
    for (const key of toDelete) {
      await cache.delete(key);
    }
  }
}

// Queueable actions for offline sync
function isQueueableAction(pathname) {
  return (
    pathname.startsWith("/api/attendance") ||
    pathname.startsWith("/api/comments") ||
    pathname.startsWith("/api/waitlist")
  );
}

async function queueOfflineAction(request) {
  try {
    const body = await request.clone().text();
    const queueItem = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2),
      url: request.url,
      method: request.method,
      body,
      timestamp: Date.now(),
    };

    // Store in IDB via broadcast to main thread
    const clients = await self.clients.matchAll();
    for (const client of clients) {
      client.postMessage({
        type: "QUEUE_OFFLINE_ACTION",
        payload: queueItem,
      });
    }

    return new Response(
      JSON.stringify({ queued: true, message: "Azione salvata. Verrà inviata quando torni online." }),
      { status: 202, headers: { "Content-Type": "application/json" } }
    );
  } catch {
    return new Response(
      JSON.stringify({ error: "Impossibile salvare l'azione offline" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}

// Background sync handler
self.addEventListener("sync", (event) => {
  const e = event;
  if (e.tag === "pv-sync-queue") {
    e.waitUntil(processSyncQueue());
  }
});

async function processSyncQueue() {
  const clients = await self.clients.matchAll();
  for (const client of clients) {
    client.postMessage({ type: "PROCESS_SYNC_QUEUE" });
  }
}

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

// Message handler for sync operations
self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});
