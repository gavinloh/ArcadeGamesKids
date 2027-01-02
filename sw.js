// Keeps a copy of the app on the device so it opens without internet.
// Each visit also fetches fresh files in the background for next time.
const CACHE = 'arcade-explorers-v7';
const FILES = [
  './', 'index.html', 'css/style.css', 'fonts/fredoka.woff2', 'manifest.webmanifest',
  'js/data.js', 'js/data-sea.js', 'js/data-numbers.js', 'js/data-garden.js', 'js/data-dino.js', 'js/art.js', 'js/art-sea.js', 'js/art-numbers.js', 'js/art-garden.js', 'js/art-dino.js', 'js/sound.js', 'js/engine.js',
  'js/space.js', 'js/sea.js', 'js/numbers.js', 'js/garden.js', 'js/dino.js', 'js/games.js', 'js/main.js',
  'icons/icon-192.png', 'icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('arcade-explorers-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (cache) => {
    const saved = await cache.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request).then((res) => {
      if (res.ok) cache.put(e.request, res.clone());
      return res;
    });
    if (!saved) return fresh;
    e.waitUntil(fresh.catch(() => {}));
    return saved;
  }));
});
