const CODE = 'wreathe-mobile-my9xc6li';
const SAVED = {"art":"70c789c7","art/backgrounds/ammeret":"a88cf4e3","art/backgrounds/hollow":"58222dcb","art/backgrounds/kethra":"1a911ac0","art/backgrounds/orrun":"84b1f8bc","art/backgrounds/sael":"ba152ad0","art/backgrounds/vey":"53614a3d","art/cards/beastwarden":"ea1c4240","art/cards/fusion":"23cd911c","art/cards/inkwright":"fa0e49fd","art/cards/ironwired":"d0f7a562","art/cards/junk":"b8a28da6","art/cards/skinchanger":"ac5c56db","art/cards/tidecaller":"8c30ced4","art/characters/beastwarden":"009c9f2d","art/characters/inkwright":"4b596c2a","art/characters/ironwired":"39824fd4","art/characters/shopkeepers":"eca26694","art/characters/skinchanger":"76a32338","art/characters/tidecaller":"864e31c7","art/depth/backgrounds/ammeret":"e5aa82d3","art/depth/backgrounds/hollow":"265738d6","art/depth/backgrounds/kethra":"d337341b","art/depth/backgrounds/orrun":"66c7637e","art/depth/backgrounds/sael":"79579bc7","art/depth/backgrounds/vey":"60e05eb8","art/depth/characters/beastwarden":"f8390856","art/depth/characters/inkwright":"ca5ce06c","art/depth/characters/ironwired":"3e6b8f72","art/depth/characters/shopkeepers":"f58806cc","art/depth/characters/skinchanger":"fa129add","art/depth/characters/tidecaller":"78b3cfda","art/depth/enemies/ammeret":"5c404f09","art/depth/enemies/hollow":"25a90a6b","art/depth/enemies/kethra":"5df6efeb","art/depth/enemies/orrun":"ac5fe6b4","art/depth/enemies/sael":"f7ad5c20","art/depth/enemies/vey":"c24ee6fd","art/depth/ui/tiles":"450357f1","art/enemies/ammeret":"e23638cb","art/enemies/hollow":"194758e9","art/enemies/kethra":"8e9a3ae6","art/enemies/orrun":"34ce3fa9","art/enemies/sael":"74adf057","art/enemies/vey":"f2937720","art/events":"372f53af","art/film/ammeret":"c90ca55b","art/film/bite":"30837651","art/film/kethra":"33e947fb","art/film/land":"d02792c3","art/film/orrun":"6139d7cd","art/film/sael":"ffc91cf4","art/film/singing":"890196d7","art/film/valley":"e7eeae98","art/film/vey":"2dfe18f7","art/heralds":"d15a4b65","art/icons/artifacts":"3eba8d4f","art/icons/badges":"76659a63","art/icons/drones":"fdc16693","art/icons/garden":"da31900f","art/icons/gifts":"b9e742d0","art/icons/intents":"cc47609d","art/icons/items":"888d2cb3","art/icons/map":"ecd62941","art/icons/powers":"b2845628","art/icons/rules":"c622c525","art/icons/signs":"bd586e3b","art/icons/spells":"c7afa81b","art/icons/status":"743c23d7","art/icons/ui":"ea312539","art/map":"8889c788","art/map/places/ammeret":"4e0b0153","art/map/places/kethra":"eb61fc60","art/map/places/orrun":"03bb6ed8","art/map/places/sael":"f6d8b03c","art/map/places/vey":"fdfe8b4a","art/near":"26dbfe2d","art/ui/arcade":"d3153112","art/ui":"c3235b26","art/ui/doors":"75f17dd0","art/ui/ranks":"5cc892d4","art/ui/tiles":"bbb0db59","art/vfx":"50c144b7","art/walkers/3d":"4a46191d","art/walkers":"e75723dc","audio":"1bea66f8"};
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
