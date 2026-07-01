/* global self, caches */
const cacheName = "school-scheduler-v1";
const staticAssets = ["/", "/offline.html", "/manifest.webmanifest", "/icon.svg"];
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(staticAssets)));
  self.skipWaiting();
});
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== cacheName).map((key) => caches.delete(key)))));
  self.clients.claim();
});
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(fetch(event.request).then((response) => {
    const clone = response.clone();
    caches.open(cacheName).then((cache) => cache.put(event.request, clone));
    return response;
  }).catch(async () => {
    const cached = await caches.match(event.request);
    return cached || caches.match("/offline.html");
  }));
});
