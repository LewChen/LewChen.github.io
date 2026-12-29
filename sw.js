// Only refresh this site's pages and assets. Leave other GitHub Pages projects alone.
const paths = new Set([
  '/weather/', '/weather/index.html', '/weather/weather.css', '/weather/weather.js', '/weather/data.js',
  '/projects/fujian/', '/projects/fujian/index.html',
  '/projects/fujian/project.css', '/projects/fujian/project.js',
  '/', '/index.html', '/english/huawei/', '/english/huawei/index.html',
  '/english/huawei/practice.css', '/style.css', '/script.js', '/flame.png'
]);

self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || !paths.has(url.pathname)) return;

  // A fresh CDN key for the network request only. Keep the browser URL unchanged.
  url.searchParams.set('_fresh', Date.now());
  event.respondWith((async () => {
    try {
      const response = await fetch(url, {cache: 'no-store', mode: 'same-origin'});
      if (response.ok) return response;
    } catch {
      // Let the browser try the original URL and its normal HTTP cache.
    }
    return fetch(request);
  })());
});
