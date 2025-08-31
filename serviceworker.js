const CACHE_NAME = 'streamvault-cache-v1';
const FILES_TO_CACHE = ['./', './index.html', './manifest.json'];

// Install event: cache app shell
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(FILES_TO_CACHE))
  );
  self.skipWaiting();
});

// Activate event
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.map(key => key !== CACHE_NAME ? caches.delete(key) : null)
    ))
  );
  self.clients.claim();
});

// Fetch event: cache-first strategy
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // Only handle GET requests
  if(event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then(cached => {
      if(cached) return cached;
      return fetch(event.request).then(response => {
        return caches.open(CACHE_NAME).then(cache => {
          // Clone and store the response for offline
          cache.put(event.request, response.clone());
          return response;
        });
      }).catch(() => {
        // Optional: fallback offline page/video placeholder
        if(event.request.destination === 'video') {
          return new Response('Video unavailable offline', {status: 404});
        }
      });
    })
  );
});