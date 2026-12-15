// Service worker для PWA «Gravity Bike»: всё берём из кэша, сеть — только если в кэше нет.
// Имя кэша содержит версию: при новой сборке build_pwa.sh меняет v7_2-202612100508-492b2fe9, старые кэши удаляются.
const VERSION = 'v9_5_5-endless-20261213';
const CACHE = 'gravity-bike-3d7-' + VERSION;
// v7_6: models-core.bin (≈2 МБ) — в предзагрузке; полный models.bin (11 МБ) докачивается позже и кэшируется при первом запросе. v7_5: гараж с прокачкой. v7_3: игра разбита на game.js и models.bin — все файлы в списке, чтобы работали без сети.
// Все пути относительные — работает и в подпапке GitHub Pages
const SHELL = 'tilt-crest-shell-1120pit';
const core = ['./','./index.html','./pit-crew107.js','./air110.js','./game.js','./campaign-roads-v1.js','./atv.dat','./buggy.dat'];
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
  './atv.dat', './buggy.dat',
  './campaign-roads-v1.js', './alpine.webp',
  './living/cast.webp', './stage175.webp', './stage220.webp',
  './first-gas/valley.webp',
  ...[0,1,2,3].map(i => './first-gas/bank' + i + '.webp'),
  './models-core.bin',
  ...['Alice','Riley','Zoe','Suzanne'].map(n=>'./race-models/'+n+'43.glb'),

  './living/roster.jpg',
  // v9.1: 3D-деревья (Quaternius, CC0)
  ...['CommonTree_3', 'CommonTree_5', 'Pine_2', 'Pine_4', 'Bush_Common'].flatMap((n) => ['./nature/' + n + '.gltf', './nature/' + n + '.bin']),
  ...['Bark_NormalTree', 'Bark_NormalTree_Normal', 'Leaves_NormalTree_C', 'Leaf_Pine_C', 'Leaves_TwistedTree_C'].map((n) => './nature/' + n + '.png'),
];

// Keep downloaded seasons on the device. Only activate the new shell as a complete pair.
self.addEventListener('install', e=>{
 e.waitUntil((async()=>{
  const cache=await caches.open(SHELL),assets=await caches.open(CACHE);
  const get=async name=>{
   const r=await fetch(new Request(name,{cache:'reload'}));
   if(!r.ok)throw Error(name);
   return r;
  };
  const moduleName='./campaign-roads-v1.js';
  const [page,module,game,quad,buggy]=await Promise.all([get('./index.html?v=1120pit'),get(moduleName+'?v=1114wheels'),get('./game.js?v=1120pit'),get('./atv.dat'),get('./buggy.dat')]);
  const html=await page.clone().text();
  const air=await get('./air110.js?v=1112resume');
  if(!html.includes('air110.js?v=1112resume')||!(await air.clone().text()).includes('function track112('))throw Error('Missing air show');
  await cache.put('./air110.js',air);
  const crew=await get('./pit-crew107.js?v=1120pit');
  if(!html.includes('pit-crew107.js?v=1120pit')||!(await crew.clone().text()).includes('function attachTablet120('))throw Error('Waiting for workshop');
  await cache.put('./pit-crew107.js',crew);
  const gameText120=await game.clone().text();
  const helmetSrc=await module.clone().text();if(!helmetSrc.includes('!n.evFront.geometry.userData.section114'))throw Error('Waiting for tyres');
  if(!html.includes('src="game.js?v=1120pit"')||!html.includes('src="campaign-roads-v1.js?v=1114wheels"')||!gameText120.includes("const move=window.tcFMX.style110(")||!gameText120.includes("if(st)releaseStand();")||!["const raw110=shot?.fmx","function contactGrid107(","const padTone=","function shutter105(","float grainPatch103=","function lightDeck103(","function housing103(","function visorStreet103(","function wildMesh103(","function skylineHelmet103("].every(marker=>helmetSrc.includes(marker)))throw Error('Waiting for checkpoint support');
  await Promise.all([cache.put('./game.js',game),cache.put('./atv.dat',quad),cache.put('./buggy.dat',buggy)]);
  if(!/javascript/i.test(module.headers.get('Content-Type')||''))throw Error('Incomplete rollout');
  await cache.put(moduleName,module);
  const world=await get('./world/index.html?v=1120pit');
  const worldPage120=await world.clone().text();
  if(!['ride55.js?v=1120pit','garage62.js?v=1120pit','pit-crew107.js?v=1120pit'].every(p=>worldPage120.includes(p)))throw Error('World page is not current');
  const ride=await get('./world/ride55.js?v=1120pit');
  const worldSource116=await ride.clone().text();if(!['const nodes120=','let planted120=','ink[0]??ink.tank','function sampleClock116(','function parkFans116(','function floor116('].every(part=>worldSource116.includes(part)))throw Error('World controls are not current');
  const rig=await get('./world/garage62.js?v=1120pit');
  const rigSource119=await rig.clone().text();
  if(!rigSource119.includes('function workshopPose120(')||!gameText120.includes('function workshopPose120(')||!gameText120.includes('function gridSupport120(')||!rigSource119.includes('chainMaterial118?.map?.clone()')||!rigSource119.includes('function stopStep119(')||!gameText120.includes('function stopStep119('))throw Error('Waiting for support leg update');
  await cache.put('./world/garage62.js',rig);
  await cache.put('./world/ride55.js',ride);
  await cache.put('./world/index.html',world);
  await Promise.all(ASSETS.filter(f=>!core.includes(f)).map(async f=>{
    if(!await assets.match(f))await assets.add(new Request(f,{cache:'reload'})).catch(()=>{});
  }));
  await cache.put('./',page.clone());
  await cache.put('./index.html',page);
  await self.skipWaiting();
 })());
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('tilt-crest-shell-') && k !== SHELL).map((k) => caches.delete(k))))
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
  if(path==='world/'||path==='world/index.html'){
    e.respondWith(caches.open(SHELL).then(async cache=>(await cache.match('./world/index.html'))||fetch(req)));
    return;
  }
  if(path==='world/garage62.js'){
    e.respondWith(caches.open(SHELL).then(async cache=>(await cache.match('./world/garage62.js'))||fetch(req)));
    return;
  }
  if(path==='world/ride55.js'){
    e.respondWith(caches.open(SHELL).then(async cache=>{
      const hit=await cache.match('./world/ride55.js');if(hit)return hit;
      const r=await fetch(new Request('./world/ride55.js?v=1120pit',{cache:'reload'}));
      if(r.ok)await cache.put('./world/ride55.js',r.clone()).catch(()=>{});
      return r;
    }));
    return;
  }
  if (path.startsWith('first-gas-test/') || (req.mode==='navigate' && path && path!=='index.html')) return;
  if (core.includes('./'+path)) {
    e.respondWith(caches.open(SHELL).then(async cache => {
      const hit = await cache.match('./'+(path || 'index.html'));
      return hit || fetch(req);
    }));
    return;
  }
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const hit = await cache.match(req, { ignoreSearch: true });
      if (hit) return hit;
      try {
        const r = await fetch(req);
        if (r && r.ok && r.type === 'basic') e.waitUntil(cache.put(req, r.clone()).catch(()=>{}));
        return r;
      } catch (err) {
        return new Response('', { status: 504 });
      }
    })
  );
});

