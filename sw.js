const CACHE_NAME = 'zenbudget-v4';
const FONT_CACHE = 'zenbudget-fonts-v1';

// Local app shell — the files that actually make the app run.
const APP_SHELL = [
  './index.html',
  './style.css',
  './app.js',
  './manifest.json'
];

// Static assets that never change between deploys.
const STATIC_ASSETS = [
  './logo-192x192.png',
  './logo-512x512.png',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css'
];

const FONT_ASSETS = [
  './fonts/Inter-Regular.woff2',
  './fonts/Inter-Medium.woff2',
  './fonts/Poppins-Regular.woff2',
  './fonts/Poppins-SemiBold.woff2',
  './fonts/Poppins-Bold.woff2'
];

// Files that should always try the network first so edits show up without a cache bump.
const NETWORK_FIRST = ['./index.html', './style.css', './app.js'];

const isNetworkFirst = (url) => {
  const path = new URL(url, self.location).pathname;
  return NETWORK_FIRST.some((p) => path.endsWith(p.replace('./', '/')));
};

// ---------- install ----------
self.addEventListener('install', (event) => {
  event.waitUntil(
    Promise.all([
      caches.open(CACHE_NAME).then((cache) => cache.addAll([...APP_SHELL, ...STATIC_ASSETS])),
      caches.open(FONT_CACHE).then((cache) => cache.addAll(FONT_ASSETS))
    ])
  );
  self.skipWaiting();
});

// ---------- activate ----------
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) =>
      Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME && cache !== FONT_CACHE) {
            return caches.delete(cache);
          }
        })
      )
    ).then(() => self.clients.claim())
  );
});

// ---------- fetch ----------
self.addEventListener('fetch', (event) => {
  const request = event.request;

  // Only handle GET requests; let the browser deal with the rest.
  if (request.method !== 'GET') return;

  // Never intercept non-http(s) schemes (extensions, chrome:, data:, etc.)
  if (!request.url.startsWith('http')) return;

  // App shell + local code: network first, fall back to cache, then offline page.
  if (isNetworkFirst(request.url)) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() =>
          caches.match(request).then((cached) => {
            if (cached) return cached;
            if (request.headers.get('accept')?.includes('text/html')) {
              return caches.match('./index.html');
            }
          })
        )
    );
    return;
  }

  // Everything else (fonts, images, CDN CSS): cache first, quietly refresh in background.
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkUpdate = fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const isFont = request.url.includes('/fonts/');
            const cacheName = isFont ? FONT_CACHE : CACHE_NAME;
            const copy = response.clone();
            caches.open(cacheName).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkUpdate;
    })
  );
});
