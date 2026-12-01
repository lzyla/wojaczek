import { clientsClaim, setCacheNameDetails } from 'workbox-core';
import { precacheAndRoute, matchPrecache, addPlugins } from 'workbox-precaching';
import { RangeRequestsPlugin } from 'workbox-range-requests';

setCacheNameDetails({ prefix: 'wojaczek-offline' });
clientsClaim();
addPlugins([new RangeRequestsPlugin()]);
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.mode === 'navigate' && url.origin === self.location.origin && url.pathname === '/') {
    event.respondWith(matchPrecache('/index.html'));
  }
});
precacheAndRoute(__PACK__, { directoryIndex: null });
