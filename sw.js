/* Keeps the app's files on the device, so that it opens with no connection.
   Raise VERSION with each change of any file: the new files take over the next time the app is opened. */
const VERSION = 'argent-coast-1';
const FILES = ['./', 'index.html', 'combat.css', 'combat.js', 'store.js', 'app.js', 'manifest.webmanifest', 'vendor/Sortable.min.js', 'vendor/fonts.css',
  'vendor/alegreya-sans-latin-400-normal.woff2', 'vendor/alegreya-sans-latin-500-normal.woff2', 'vendor/alegreya-sans-latin-700-normal.woff2', 'vendor/grenze-gotisch-latin-600-normal.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('argent-coast-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async c => (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' && await c.match('./')) || fetch(e.request)));
});
