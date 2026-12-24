// Travel Games offline support.
// The page itself is network-first: with internet you always get the newest version,
// in airplane mode or on a very slow connection it falls back to the saved copy. Icons and the Deep Cuts lists are cache-first.
// The lists carry a version (?v=) so a new page never reads an old list while there is internet.
const CACHE = 'travel-games-v40';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png',
  './deepcuts.js?v=__DC_VER__', './deepcuts-words.js?v=__DC_VER__'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const isPage = req.mode === 'navigate' || new URL(req.url).pathname.endsWith('/index.html');
  if (isPage) {
    const saved = () => caches.match('./index.html');
    let saving = Promise.resolve();
    const net = fetch(req, { cache: 'no-store' }).then(res => {
      if (!res.ok) throw new Error(res.status);
      const copy = res.clone(); saving = caches.open(CACHE).then(c => c.put('./index.html', copy)); return res;
    });
    // On a weak signal, don't leave a blank screen: after 2.5 seconds open the saved copy. The new one keeps loading for next time.
    const slow = new Promise(r => setTimeout(r, 2500)).then(saved).then(hit => hit || net);
    e.respondWith(Promise.race([net, slow]).catch(() => saved().then(hit => hit || Response.error())));
    e.waitUntil(net.then(() => saving).catch(() => {}));
    return;
  }
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(old => old || Response.error())))
  );
});
