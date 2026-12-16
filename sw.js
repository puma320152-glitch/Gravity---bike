// Service worker для PWA «Tilt Crest»: всё берём из кэша, сеть — только если в кэше нет.
// Имя кэша — оболочка tilt-crest-shell-1131fleet-ysdk; при смене версии старые кэши удаляются.
const VERSION = '1131fleet-ysdk';
const CACHE = 'gravity-bike-3d7-' + VERSION;
// v7_6: models-core.bin (≈2 МБ) — в предзагрузке; полный models.bin (11 МБ) докачивается позже и кэшируется при первом запросе. v7_5: гараж с прокачкой. v7_3: игра разбита на game.js и models.bin — все файлы в списке, чтобы работали без сети.
// Все пути относительные — работает и в подпапке GitHub Pages
const SHELL = 'tilt-crest-shell-1131fleet-ysdk';
const previousShell126='tilt-crest-shell-1130resume';
const required126={
  "./moto131.js": "74341abe475b01e158da34fc877560ea47a76995fbbcaccdfe5bbefe96df5735",
  "./world/solstice131.dat": "934dcd5b3be6ac5ebdc5d2a507c6f7d5ff1071ad9f92a331165752aacac3f0b1",
  "./world/pulse131.dat": "367b82f16194e1a9719f2a011bf7037e21ac438da317cf41d7186df14a1b1ff1",
  "./world/jackal131.dat": "b7d67f12302e784bfa71e72ec579bf08b4a5422bfb388f996761a9141f8335a9",
  "./world/helios131.dat": "ad99f9f7bde9bc52cd9d23334a0e0fc2f6606b12d4152c3a971ce97d604f7fa5",
  "./models-core.bin": "5d533840405973fbe4a30ee023577b20d1942285854c6dd64bf17c264319bc72",
  "./atv.dat": "9473a08411ea7d2d3d88b147f0b623410319ee0688caae4c8df6b77ae69dc1d5",
  "./buggy.dat": "de0b0bdcfe7a9e670fa34b8be8d364a4f1de04a54656d396c968d96e1f07d3b8",
  "./world/three149.js": "6f47e38aa36753046d428408451c7b1f44842e656d2ae728a642f81b574d92ca",
  "./world/profiles.js": "a1becb94866738f207b0000888b12e1adb91f0fa831024cd01687e5c76cb97af",
  "./world/motor.js": "67d4fcf62259750d0fbcfd650e2f6aeed7ebc6c4d18b1d31cca7e699c2e55ffe"
};
const core = [...Object.keys(required126),'./','./index.html','./ysdk.js','./pit-crew107.js','./air110.js','./game.js','./campaign-roads-v1.js'];
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/favicon-32.png',
  './ysdk.js',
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
   if(required126[name]){
     const digest=await crypto.subtle.digest('SHA-256',await r.clone().arrayBuffer());
     const hex=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');
     if(hex!==required126[name])throw Error('Incomplete asset '+name);
   }
   return r;
  };
  const moduleName='./campaign-roads-v1.js';
  const [page,module,game,quad,buggy]=await Promise.all([get('./index.html?v=1131fleet-ysdk'),get(moduleName+'?v=1131fleet-ysdk'),get('./game.js?v=1131fleet-ysdk'),get('./atv.dat'),get('./buggy.dat')]);
  const html=await page.clone().text();
  const air=await get('./air110.js?v=1131fleet-ysdk');
  if(!html.includes('air110.js?v=1131fleet-ysdk')||!(await air.clone().text()).includes('mirror=ctl.gas.x<left'))throw Error('Missing air show');
  await cache.put('./air110.js',air);
  const crew=await get('./pit-crew107.js?v=1131fleet-ysdk');
  if(!html.includes('pit-crew107.js?v=1131fleet-ysdk')||!(await crew.clone().text()).includes('function attachTablet120('))throw Error('Waiting for workshop');
  await cache.put('./pit-crew107.js',crew);
  const gameText120=await game.clone().text();
  const helmetSrc=await module.clone().text();if(!helmetSrc.includes('const guide128=')||!helmetSrc.includes('function blendCity127(')||!helmetSrc.includes('function links125(')||!helmetSrc.includes('function trickFov123(')||!helmetSrc.includes('function refreshTrail122(')||!helmetSrc.includes('function warmRoad(')||!helmetSrc.includes('window.tcGap124=')||!helmetSrc.includes('!n.evFront.geometry.userData.section114'))throw Error('Waiting for tyres');
  if(!gameText120.includes('daily125:true')||!gameText120.includes('track.ridge124')||!gameText120.includes('function drawBike123(')||!gameText120.includes('function resetLanding122(')||!gameText120.includes('dailyGen:F.dailyGen')||!html.includes('src="ysdk.js?v=1131fleet-ysdk"')||!html.includes('src="game.js?v=1131fleet-ysdk"')||!html.includes('src="campaign-roads-v1.js?v=1131fleet-ysdk"')||!gameText120.includes("const move=window.tcFMX.style110(")||!gameText120.includes("if(st)releaseStand();")||!["const raw110=shot?.fmx","function contactGrid107(","const padTone=","function shutter105(","float grainPatch103=","function lightDeck103(","function housing103(","function visorStreet103(","function wildMesh103(","function skylineHelmet103("].every(marker=>helmetSrc.includes(marker)))throw Error('Waiting for checkpoint support');
  await Promise.all([cache.put('./game.js',game),cache.put('./atv.dat',quad),cache.put('./buggy.dat',buggy)]);
  if(!/javascript/i.test(module.headers.get('Content-Type')||''))throw Error('Incomplete rollout');
  await cache.put(moduleName,module);
  const ysdkFile=await get('./ysdk.js?v=1131fleet-ysdk');
  if(!(await ysdkFile.clone().text()).includes('showRewardedAd'))throw Error('Missing Yandex wrapper');
  await cache.put('./ysdk.js',ysdkFile);
  const world=await get('./world/index.html?v=1131fleet-ysdk');
  const worldPage120=await world.clone().text();
  if(!worldPage120.includes('id="retry121"')||!['ride55.js?v=1131fleet-ysdk','garage62.js?v=1131fleet-ysdk','pit-crew107.js?v=1131fleet-ysdk'].every(p=>worldPage120.includes(p)))throw Error('World page is not current');
  const ride=await get('./world/ride55.js?v=1131fleet-ysdk');
  const worldSource116=await ride.clone().text();if(!['function steer122(','function signals122(','function simulate122(','function hudText121(','window.worldLoadError121(','m.trick=m.air=m.high=0','const nodes120=','let planted120=','ink[0]??ink.tank','function sampleClock116(','function parkFans116(','function floor116('].every(part=>worldSource116.includes(part)))throw Error('World controls are not current');
  const rig=await get('./world/garage62.js?v=1131fleet-ysdk');
  const rigSource119=await rig.clone().text();
  if(!rigSource119.includes('steering122')||!rigSource119.includes('function workshopPose120(')||!gameText120.includes('function workshopPose120(')||!gameText120.includes('function gridSupport120(')||!rigSource119.includes('chainMaterial118?.map?.clone()')||!rigSource119.includes('function stopStep119(')||!gameText120.includes('function stopStep119('))throw Error('Waiting for support leg update');
  if(!gameText120.includes('/* tc-release-1131fleet */'))throw Error('Incomplete game.js');
  if(!worldSource116.includes('/* tc-release-1131fleet */'))throw Error('Incomplete world/ride55.js');
  await cache.put('./world/garage62.js',rig);
  await cache.put('./world/ride55.js',ride);
  await cache.put('./world/index.html',world);
  if(!gameText120.includes('window.tcMoto131.load(name)')||!rigSource119.includes('tcMoto131.load(')||!helmetSrc.includes('roofRatios131(')||!worldPage120.includes('moto131.js?v=1131fleet-ysdk')||!html.includes('moto131.js?v=1131fleet-ysdk'))throw Error('Incomplete workshop');
  await Promise.all(["./moto131.js","./world/solstice131.dat","./world/pulse131.dat","./world/jackal131.dat","./world/helios131.dat"].map(async name=>cache.put(name,await get(name))));
  for(const name of ['./models-core.bin','./world/three149.js','./world/profiles.js','./world/motor.js']){
    await cache.put(name,await get(name));
  }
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
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('tilt-crest-shell-') && k !== SHELL && k !== previousShell126).map((k) => caches.delete(k))))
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
  const worldFile=path==='world/'?'world/index.html':path;
  const isWorld=['world/index.html','world/garage62.js','world/ride55.js'].includes(worldFile);
  if(isWorld||core.includes('./'+path)){
    e.respondWith((async()=>{
      // Safari can temporarily deny storage. A working network must still boot the game.
      try{
        // An already open world tab can still be requesting its last script.
        if(path.endsWith('.js')&&'tilt-crest-shell-'+url.searchParams.get('v')===previousShell126){
          const old=await caches.match('./'+path,{cacheName:previousShell126}).catch(()=>null);
          if(old)return old;
        }
        const cache=await caches.open(SHELL);
        const hit=await cache.match('./'+(worldFile||'index.html'));
        if(hit)return hit;
      }catch{}
      return fetch(req);
    })());
    return;
  }
  if(path.startsWith('first-gas-test/')||req.mode==='navigate')return;
  e.respondWith(
    caches.open(CACHE).catch(()=>null).then(async (cache) => {
      const hit = cache && await cache.match(req, { ignoreSearch: true }).catch(()=>null);
      if (hit) return hit;
      try {
        const r = await fetch(req);
        if (cache && r && r.ok && r.type === 'basic') e.waitUntil(cache.put(req, r.clone()).catch(()=>{}));
        return r;
      } catch (err) {
        return new Response('', { status: 504 });
      }
    })
  );
});

