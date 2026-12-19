// Bump the version number after changing any file so phones pick up the new copy.
const CACHE_NAME = 'orders-v21';
const APP_SHELL = ['./', './index.html', './waiter.html', './kitchen.html', './reports.html', './admin.html', './staff.html', './style.css', './config.js', './menu.js', './shared.js', './manifest.json', './manifest-kitchen.json', './manifest-waiter.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => Promise.allSettled(APP_SHELL.map((u) => c.add(u)))));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))));
  self.clients.claim();
});
// Network first so menu/price changes show up straight away; cached copy if offline.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin && !url.hostname.endsWith('gstatic.com')) return; // leave Firebase traffic alone
  // cache: 'no-cache' asks the server for the latest copy, otherwise the browser can reuse an old one for 10 minutes.
  const sameSite = url.origin === self.location.origin;
  e.respondWith(
    (sameSite ? fetch(req.url, { cache: 'no-cache', redirect: req.mode === 'navigate' ? 'manual' : 'follow' }) : fetch(req))
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true })),
  );
});
