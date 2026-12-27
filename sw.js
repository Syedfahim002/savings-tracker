const PREFIX = "savings-tracker-" + self.registration.scope;
const CACHE = PREFIX + "v3";
const ASSETS = ["./", "./index.html", "./style.css", "./app.js", "./manifest.webmanifest", "./icon.svg"];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(ASSETS);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  const appFile = url.origin === self.location.origin && url.href.startsWith(self.registration.scope);
  const sdkFile = url.origin === "https://www.gstatic.com" && url.pathname.startsWith("/firebasejs/11.6.0/") && request.destination === "script";
  if (request.method !== "GET" || (!appFile && !sdkFile)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request);
      if (response.ok) {
        try { await cache.put(request, response.clone()); } catch {}
      }
      return response;
    } catch {
      return (await cache.match(request)) || new Response("Offline", {status:503});
    }
  })());
});
