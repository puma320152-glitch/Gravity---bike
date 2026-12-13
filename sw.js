// Service worker для PWA «Gravity Bike»: всё берём из кэша, сеть — только если в кэше нет.
// Имя кэша содержит версию: при новой сборке build_pwa.sh меняет v7_2-202612100508-492b2fe9, старые кэши удаляются.
const VERSION = 'v9_5_5-endless-20261213';
const CACHE = 'gravity-bike-3d7-' + VERSION;
// v7_6: models-core.bin (≈2 МБ) — в предзагрузке; полный models.bin (11 МБ) докачивается позже и кэшируется при первом запросе. v7_5: гараж с прокачкой. v7_3: игра разбита на game.js и models.bin — все файлы в списке, чтобы работали без сети.
// Все пути относительные — работает и в подпапке GitHub Pages
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/favicon-32.png',
  './game.js',
  './living/cast.webp',
  './first-gas/valley.webp',
  ...[0,1,2,3].map(i => './first-gas/bank' + i + '.webp'),
  './models-core.bin',
  './race-models/Alice.glb',
  './living/roster.jpg',
  // v9.1: 3D-деревья (Quaternius, CC0)
  ...['CommonTree_3', 'CommonTree_5', 'Pine_2', 'Pine_4', 'Bush_Common'].flatMap((n) => ['./nature/' + n + '.gltf', './nature/' + n + '.bin']),
  ...['Bark_NormalTree', 'Bark_NormalTree_Normal', 'Leaves_NormalTree_C', 'Leaf_Pine_C', 'Leaves_TwistedTree_C'].map((n) => './nature/' + n + '.png'),
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.all(ASSETS.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => (k.startsWith('gravity-bike-3d6') || k.startsWith('gravity-bike-3d7')) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('Range')) return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const base = new URL(self.registration.scope).pathname;
  if (!url.pathname.startsWith(base)) return;
  const path = url.pathname.slice(base.length);
  if (path.startsWith('first-gas-test/') || (req.mode==='navigate' && path && path!=='index.html')) return;
  if (path==='game.js') {
    e.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      try {
        const response=await fetch(new Request(req,{cache:'reload',signal:AbortSignal.timeout(12000)}));
        if(response.ok && /javascript/i.test(response.headers.get('Content-Type')||'')){
          const clone=response.clone();
          e.waitUntil(cache.put('./game.js',clone).catch(()=>{}));
          return response;
        }
      }catch{}
      return (await cache.match('./game.js')) || fetch(req);
    })());
    return;
  }
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      // Открытые страницы (в т.ч. «./» и «./index.html») — отдаём сохранённую index.html
      if (req.mode === 'navigate') {
        const page = (await cache.match('./index.html')) || (await cache.match('./'));
        if (page) {
          // Обновление в фоне, пока есть сеть
          e.waitUntil(fetch(new Request('./index.html', { cache: 'reload' })).then((r) => r && r.ok && cache.put('./index.html', r)).catch(() => {}));
          return page;
        }
        try { const r = await fetch(req); if (r && r.ok) cache.put('./index.html', r.clone()); return r; } catch (err) {
          return new Response('Нет сети и нет сохранённой копии игры.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
        }
      }
      const hit = await cache.match(req, { ignoreSearch: true });
      if (hit) return hit;
      try {
        const r = await fetch(req);
        if (r && r.ok && r.type === 'basic') cache.put(req, r.clone());
        return r;
      } catch (err) {
        return new Response('', { status: 504 });
      }
    })
  );
});
