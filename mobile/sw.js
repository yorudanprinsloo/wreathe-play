const CODE = 'wreathe-mobile-my4bflt0';
const SAVED = {"art":"70c789c7","art/backgrounds/ammeret":"c7c329c4","art/backgrounds/hollow":"58222dcb","art/backgrounds/kethra":"99fd62f7","art/backgrounds/orrun":"bf37687f","art/backgrounds/sael":"640348fc","art/backgrounds/vey":"88de5f27","art/cards/beastwarden":"ea1c4240","art/cards/fusion":"23cd911c","art/cards/inkwright":"fa0e49fd","art/cards/ironwired":"d0f7a562","art/cards/junk":"b8a28da6","art/cards/skinchanger":"ac5c56db","art/cards/tidecaller":"8c30ced4","art/characters/beastwarden":"009c9f2d","art/characters/inkwright":"4b596c2a","art/characters/ironwired":"39824fd4","art/characters/shopkeepers":"eca26694","art/characters/skinchanger":"76a32338","art/characters/tidecaller":"864e31c7","art/depth/backgrounds/ammeret":"47211eed","art/depth/backgrounds/hollow":"265738d6","art/depth/backgrounds/kethra":"26eff321","art/depth/backgrounds/orrun":"2929aac6","art/depth/backgrounds/sael":"f3bb5d95","art/depth/backgrounds/vey":"3eb28186","art/depth/characters/beastwarden":"f8390856","art/depth/characters/inkwright":"ca5ce06c","art/depth/characters/ironwired":"3e6b8f72","art/depth/characters/shopkeepers":"f58806cc","art/depth/characters/skinchanger":"fa129add","art/depth/characters/tidecaller":"78b3cfda","art/depth/enemies/ammeret":"c3164e37","art/depth/enemies/hollow":"25a90a6b","art/depth/enemies/kethra":"bf15dbbe","art/depth/enemies/orrun":"71f581fb","art/depth/enemies/sael":"fdbed9a8","art/depth/enemies/vey":"52f33f64","art/depth/ui/tiles":"450357f1","art/enemies/ammeret":"b97771fe","art/enemies/hollow":"194758e9","art/enemies/kethra":"d8a7945b","art/enemies/orrun":"b7b71ac8","art/enemies/sael":"ab3bf6d8","art/enemies/vey":"6c09f51f","art/events":"372f53af","art/heralds":"d15a4b65","art/icons/artifacts":"3eba8d4f","art/icons/badges":"76659a63","art/icons/drones":"fdc16693","art/icons/garden":"da31900f","art/icons/gifts":"3f8f3b6e","art/icons/intents":"cc47609d","art/icons/items":"888d2cb3","art/icons/map":"fbf9876b","art/icons/powers":"b2845628","art/icons/spells":"c7afa81b","art/icons/status":"743c23d7","art/icons/ui":"ea312539","art/map":"b97b625d","art/map/places/ammeret":"6677f2fd","art/map/places/kethra":"31a530dd","art/map/places/orrun":"52300d0b","art/map/places/sael":"d882a48a","art/map/places/vey":"23844a22","art/near":"f0f8898a","art/ui":"3ced88fa","art/ui/doors/bent":"38e51222","art/ui/tiles":"bbb0db59","art/vfx":"2d4fed46","art/walkers":"e75723dc","audio":"51807af7"};
const HOME = new URL('./', location.href).href;
const shelf = (folder) => 'wreathe-mobile-art-' + folder + '-' + SAVED[folder];
const shelfOf = (path) => {
  if (path.startsWith('assets/')) return CODE;
  const folder = path.startsWith('audio/') ? 'audio' : path.slice(0, path.lastIndexOf('/'));
  return SAVED[folder] ? shelf(folder) : '';
};
self.addEventListener('install', () => {
  self.skipWaiting();
  fetch('./', { cache: 'reload' }).catch(() => {});
});
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys()
    .then((keys) => {
      const mine = new Set([CODE, ...Object.keys(SAVED).map(shelf)]);
      return Promise.all(keys.filter((k) => k.startsWith('wreathe-mobile-') && !mine.has(k)).map((k) => caches.delete(k)));
    })
    .then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(HOME) || req.headers.has('range')) return;
  const name = shelfOf(decodeURI(req.url.slice(HOME.length).split(/[?#]/)[0]));
  if (!name) return;
  e.respondWith(caches.open(name).then(async (cache) => {
    const hit = await cache.match(req);
    if (hit) return hit;
    // The browser's own copy of a picture may be ten minutes old, from before this release. So it asks whether that is still the one.
    const res = await fetch(req, name === CODE ? {} : { cache: 'no-cache' });
    if (res.status === 200) cache.put(req, res.clone()).catch(() => {});
    return res;
  }));
});
