const CACHE_NAME = 'qatia-rent-v2';

// Install Service Worker without failing on missing legacy asset paths
self.addEventListener('install', () => {
    self.skipWaiting();
});

// Fetch - Network First without intercepting cross-origin or media requests
self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;
    const url = new URL(event.request.url);
    if (url.origin !== self.location.origin) return;
    if (event.request.mode !== 'navigate') return;

    event.respondWith(fetch(event.request).catch(() => caches.match(event.request)));
});

// Activate - Clean old caches
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) =>
            Promise.all(cacheNames.filter((cache) => cache !== CACHE_NAME).map((cache) => caches.delete(cache))),
        ),
    );
});
