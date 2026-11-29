const CACHE = 'mi-tienda-v2';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

function putInCache(request, response) {
  if (response && response.status === 200) {
    caches.open(CACHE).then((c) => c.put(request, response.clone()));
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  if (!event.request.url.startsWith(self.location.origin)) return;

  // The app shell (HTML) always tries the network first, so a new deploy
  // shows up on the very next load instead of waiting for a stale cache
  // to quietly refresh in the background. Only offline falls back to cache.
  const isAppShell = event.request.mode === 'navigate' ||
    (event.request.headers.get('accept') || '').includes('text/html');
  if (isAppShell) {
    event.respondWith(
      fetch(event.request)
        .then((resp) => putInCache(event.request, resp))
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // Other static assets (icons, manifest): cache-first, refreshed in the background.
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const fetchPromise = fetch(event.request)
        .then((resp) => putInCache(event.request, resp))
        .catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
