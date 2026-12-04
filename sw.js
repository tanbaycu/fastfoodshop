/**
 * sw.js - Món Ngon Express Service Worker
 * Stale-while-revalidate for static assets; network-first with offline fallback for navigation.
 */

const CACHE_NAME = 'mne-v5';
const STATIC_ASSETS = [
  '/index.html',
  '/menu.html',
  '/shop.html',
  '/product.html',
  '/cart.html',
  '/checkout.html',
  '/thank-you.html',
  '/tracking.html',
  '/profile.html',
  '/wishlist.html',
  '/login.html',
  '/register.html',
  '/gioithieu.html',
  '/lienhe.html',
  '/app.js',
  '/auth.js',
  '/mne-ux.js',
  '/mne-fx.js',
  '/mne-delivery.js',
  '/mne-icons.js',
  '/products.js',
  '/shop-products.js',
  '/tailwind-config.js',
  '/styles.css',
  '/mne-minimalism.css',
  '/mne-editorial.css',
  '/skeleton.css',
  '/manifest.json',
  '/menu-hero.png',
  '/images/ui/fallback-food.svg',
];

// Install: pre-cache static assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        cache.addAll(
          STATIC_ASSETS.map((url) => new Request(url, { cache: 'reload' }))
        )
      )
      .then(() => self.skipWaiting())
  );
});

// Activate: remove outdated caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

// Fetch: stale-while-revalidate for static assets, network-first for navigation
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET and cross-origin requests
  if (request.method !== 'GET') return;
  if (url.origin !== location.origin) return;

  const isNavigation = request.mode === 'navigate';
  const isStaticAsset = /\.(css|js|png|jpg|jpeg|svg|webp|gif|ico|woff2?|ttf|json)$/i.test(
    url.pathname
  );

  if (isStaticAsset) {
    // Stale-while-revalidate: serve cache immediately if available, refresh in background
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(request).then((cached) => {
          const networkFetch = fetch(request)
            .then((response) => {
              if (response && response.status === 200) {
                cache.put(request, response.clone());
              }
              return response;
            })
            .catch(() => cached);
          return cached || networkFetch;
        })
      )
    );
  } else if (isNavigation) {
    // Network-first with offline cache fallback
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() =>
          caches
            .match(request)
            .then((cached) => cached || caches.match('/index.html'))
        )
    );
  } else {
    // Stale-while-revalidate for other same-origin GET requests
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(request).then((cached) => {
          const networkFetch = fetch(request)
            .then((response) => {
              if (response && response.status === 200) {
                cache.put(request, response.clone());
              }
              return response;
            })
            .catch(() => cached);
          return cached || networkFetch;
        })
      )
    );
  }
});
