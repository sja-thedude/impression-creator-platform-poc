/* Keeps the creator app usable without a connection. Pages come from the network first,
   so a new release is never hidden. Hashed files never change, so they come from the cache. */
const CACHE = "icp-creator-v1";
const PAGES = ["/en/creator", "/ar/creator"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(PAGES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

// The page sends the files it already loaded, so the very first visit works offline too.
self.addEventListener("message", (event) => {
  const files = Array.isArray(event.data?.keep) ? event.data.keep : [];
  const own = files.filter((u) => typeof u === "string" && u.startsWith(`${self.location.origin}/_next/static/`));
  event.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(own.map((u) => c.add(u)))));
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;

  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      caches.match(request).then((hit) => hit || fetch(request).then((res) => {
        if (res.ok) { const copy = res.clone(); event.waitUntil(caches.open(CACHE).then((c) => c.put(request, copy))); }
        return res;
      })),
    );
    return;
  }
  if (request.mode === "navigate" && PAGES.includes(url.pathname)) {
    event.respondWith(
      fetch(request).then((res) => {
        if (res.ok) { const copy = res.clone(); event.waitUntil(caches.open(CACHE).then((c) => c.put(url.pathname, copy))); }
        return res;
      }).catch(() => caches.match(url.pathname).then((hit) => hit || Response.error())),
    );
  }
});
