// Keeps the scorecard working offline. Bump VERSION when you publish changes,
// and change the matching vN label in index.html (class="ver") to the same number.
const VERSION = 'cs-v12';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Only the app's own files, its fonts and the Firebase library are kept for offline use; live game traffic is left alone.
  const h = new URL(e.request.url).hostname;
  if (h !== location.hostname && h !== 'www.gstatic.com' && h !== 'fonts.googleapis.com' && h !== 'fonts.gstatic.com') return;
  // Network first so updates show up; fall back to the saved copy when offline.
  // no-cache: always ask GitHub whether the file changed instead of reusing a stale copy.
  e.respondWith(fetch(e.request, {cache: 'no-cache'}).then(r => {
    if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(VERSION).then(k => k.put(e.request, c)); }
    return r;
  }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(m => m || caches.match('index.html'))));
});
