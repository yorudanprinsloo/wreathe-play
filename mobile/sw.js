const CODE = 'wreathe-mobile-my1hn8ea';
const ART = 'wreathe-mobile-art-15ce6baf95';
self.addEventListener('install', () => {
  self.skipWaiting();
  fetch('./', { cache: 'reload' }).catch(() => {});
});
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('wreathe-mobile-') && k !== CODE && k !== ART).map((k) => caches.delete(k))))
    .then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || req.headers.has('range')) return;
  const kind = /\/(art|audio|assets)\//.exec(url.pathname)?.[1];
  if (!kind) return;
  e.respondWith(caches.open(kind === 'assets' ? CODE : ART).then(async (cache) => {
    const hit = await cache.match(req);
    if (hit) return hit;
    const res = await fetch(req);
    if (res.status === 200) cache.put(req, res.clone()).catch(() => {});
    return res;
  }));
});
