// Retire the earlier, unconditional runtime cache. The downloadable pack uses /offline.js.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => {
  event.waitUntil(caches.delete('wojaczek-v3').then(() => self.registration.unregister()));
});
