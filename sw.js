// Increment this version string every time you deploy an update.
// The browser sees a changed sw.js, installs the new worker, and
// activates it immediately (skipWaiting + clients.claim).
const VERSION = 'lifetrack-v7';
const ASSETS  = ['./index.html', './manifest.json'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(VERSION).then(c => c.addAll(ASSETS))
  );
  // Take over immediately without waiting for old tabs to close
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  // Delete every cache that isn't the current version
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  // Network-first: always try the network, fall back to cache.
  // This means updates load as soon as GitHub Pages serves them.
  e.respondWith(
    fetch(e.request)
      .then(res => {
        // Cache a fresh copy for offline use
        const clone = res.clone();
        caches.open(VERSION).then(c => c.put(e.request, clone));
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
