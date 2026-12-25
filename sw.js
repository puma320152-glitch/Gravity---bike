// Service worker для PWA «Tilt Crest»: всё берём из кэша, сеть — только если в кэше нет.
// Имя кэша — оболочка tilt-crest-shell-1149hud; при смене версии старые кэши удаляются.
const VERSION = '1149hud';
const CACHE = 'gravity-bike-3d7-' + VERSION + '-cresticon1';
// v7_6: models-core.bin (≈2 МБ) — в предзагрузке; полный models.bin (11 МБ) докачивается позже и кэшируется при первом запросе. v7_5: гараж с прокачкой. v7_3: игра разбита на game.js и models.bin — все файлы в списке, чтобы работали без сети.
// Все пути относительные — работает и в подпапке GitHub Pages
const SHELL = 'tilt-crest-shell-1149hud';
const previousShell126='tilt-crest-shell-1148route';
const required126={
  "./paddock136.webp": "c43727a8eaab239b36df0bcb4b9f4141dd8eb6af8681f7835f6a67d82c947001",
  "./pilot135.js": "621901b71e3838ebed98990f22839f21c9b50aa2b7a4c7cec5a54e640acd262d",
  "./moto134.js": "de5ab8baf1366e9386789d6e297772cc9d0ff31773e1f38bb37eae236d50278e",
  "./world/ember134.dat": "a91fd61374031c2c2370f8cd342443b1a5a3db53dfab2f5cb28ccd8c067af547",
  "./world/seraph134.dat": "78a65ef5fc30c1cf864b6cb93075f3314de0f0df6e3180bf14cd9abf3bacb88f",
  "./world/kraken134.dat": "3fa8bf64fc5cad945a9bd5830d52323a5ec1b8bf01055f97d4fd9fda2e853e00",
  "./world/onyx132.dat": "472db746906cd14368716c52345a5506ab8661739d7792db7c88c3de00b22810",
  "./world/ronin132.dat": "091aa1aeb5dec34939e41d93a0497852fa2cdc21effcdb944914899626e26b4c",
  "./world/mantis132.dat": "29908c3447951ab6598e2d5f88013c096bd7f38d94b70e470c2bd3c5466ede3c",
  "./world/vesper132.dat": "650d70056964449cd73f07b6edc2c259d6b52533ab181b5bdf199f7805621c4f",
  "./world/solstice131.dat": "934dcd5b3be6ac5ebdc5d2a507c6f7d5ff1071ad9f92a331165752aacac3f0b1",
  "./world/pulse131.dat": "367b82f16194e1a9719f2a011bf7037e21ac438da317cf41d7186df14a1b1ff1",
  "./world/jackal131.dat": "b7d67f12302e784bfa71e72ec579bf08b4a5422bfb388f996761a9141f8335a9",
  "./world/helios131.dat": "ad99f9f7bde9bc52cd9d23334a0e0fc2f6606b12d4152c3a971ce97d604f7fa5",
  "./models-core.bin": "5d533840405973fbe4a30ee023577b20d1942285854c6dd64bf17c264319bc72",
  "./data/ev-gold.bin": "665985918a0a196d62d963f4fd4f47cfddb719a3244447a7e5459a8e75a3fa64",
  "./data/ev-trail.bin": "45d67c45496958d96bd4825a276742607c09c8b4a1bfdcac90723af10d03c7b7",
  "./data/ev-naked.bin": "b4e9e8662c21e3c6b320d515902d45cf322dcca4bf9cc0da856a6689bb3699ce",
  "./data/ev-rest.bin": "b5ed2276a899b1cd17e259e325a7971bf30563f376d6ac63a6c5d593b6d5a941",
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
  './campaign-roads-v1.js',
  './models-core.bin',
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
  const [page,module,game,quad,buggy]=await Promise.all([get('./index.html?v=1149hud'),get(moduleName+'?v=1149hud'),get('./game.js?v=1149hud'),get('./atv.dat'),get('./buggy.dat')]);
  const html=await page.clone().text();
  const air=await get('./air110.js?v=1149hud');
  if(!html.includes('air110.js?v=1149hud')||!(await air.clone().text()).includes('mirror=ctl.gas.x<left'))throw Error('Missing air show');
  if(!(await air.clone().text()).includes('coast139'))throw Error('Incomplete balance');
  await cache.put('./air110.js',air);
  const crew=await get('./pit-crew107.js?v=1149hud');
  if(!html.includes('pit-crew107.js?v=1149hud')||!(await crew.clone().text()).includes('function attachTablet120('))throw Error('Waiting for workshop');
  await cache.put('./pit-crew107.js',crew);
  const gameText120=await game.clone().text();
  const helmetSrc=await module.clone().text();if(!helmetSrc.includes('const guide128=')||!helmetSrc.includes('function blendCity127(')||!helmetSrc.includes('function links125(')||!helmetSrc.includes('function trickFov123(')||!helmetSrc.includes('function refreshTrail122(')||!helmetSrc.includes('function warmRoad(')||!helmetSrc.includes('window.tcGap124=')||!helmetSrc.includes('!n.evFront.geometry.userData.section114'))throw Error('Waiting for tyres');
  if(!gameText120.includes('daily125:true')||!gameText120.includes('track.ridge124')||!gameText120.includes('function drawBike123(')||!gameText120.includes('function resetLanding122(')||!gameText120.includes('dailyGen:F.dailyGen')||!html.includes('src="ysdk.js?v=1149hud"')||!html.includes('src="game.js?v=1149hud"')||!html.includes('src="campaign-roads-v1.js?v=1149hud"')||!gameText120.includes("const move=window.tcFMX.style110(")||!gameText120.includes("if(st)releaseStand();")||!["const raw110=shot?.fmx","function contactGrid107(","const padTone=","function shutter105(","float grainPatch103=","function lightDeck103(","function housing103(","function visorStreet103(","function wildMesh103(","function skylineHelmet103("].every(marker=>helmetSrc.includes(marker)))throw Error('Waiting for checkpoint support');
  await Promise.all([cache.put('./game.js',game),cache.put('./atv.dat',quad),cache.put('./buggy.dat',buggy)]);
  if(!/javascript/i.test(module.headers.get('Content-Type')||''))throw Error('Incomplete rollout');
  await cache.put(moduleName,module);
  const ysdkFile=await get('./ysdk.js?v=1149hud');
  if(!(await ysdkFile.clone().text()).includes('gdf:tricks:')||!(await ysdkFile.clone().text()).includes('showRewardedAd'))throw Error('Missing Yandex wrapper');
  await cache.put('./ysdk.js',ysdkFile);
  const world=await get('./world/index.html?v=1149hud');
  if(!helmetSrc.includes('const drag139=')||!gameText120.includes('window.tcContact139='))throw Error('Incomplete traffic contact');
  if(!helmetSrc.includes('function field140(')||!gameText120.includes('function guide140('))throw Error('Incomplete arcade physics');
  const worldPage120=await world.clone().text();
  if(!worldPage120.includes('id="retry121"')||!['ride55.js?v=1149hud','garage62.js?v=1149hud','pit-crew107.js?v=1149hud'].every(p=>worldPage120.includes(p)))throw Error('World page is not current');
  const ride=await get('./world/ride55.js?v=1149hud');
  const worldSource116=await ride.clone().text();if(!['function steer122(','function signals122(','function simulate122(','function hudText121(','window.worldLoadError121(','m.trick=m.air=m.high=0','const nodes120=','let planted120=','ink[0]??ink.tank','function sampleClock116(','function parkFans116(','function floor116('].every(part=>worldSource116.includes(part)))throw Error('World controls are not current');
  const rig=await get('./world/garage62.js?v=1149hud');
  const rigSource119=await rig.clone().text();
  if(!rigSource119.includes('steering122')||!rigSource119.includes('function workshopPose120(')||!gameText120.includes('function workshopPose120(')||!gameText120.includes('function gridSupport120(')||!rigSource119.includes('chainMaterial118?.map?.clone()')||!rigSource119.includes('function stopStep119(')||!gameText120.includes('function stopStep119('))throw Error('Waiting for support leg update');
  if(!gameText120.includes('/* tc-release-1149hud */'))throw Error('Incomplete game.js');
  if(!worldSource116.includes('/* tc-release-1149hud */'))throw Error('Incomplete world/ride55.js');
  if(!rigSource119.includes('tcStore135')||!helmetSrc.includes('tcCockpit135')||!worldSource116.includes('tcTour135')||!gameText120.includes('tcSurface135'))throw Error('Waiting for workshop');
  if(!worldPage120.includes('pilot135.js?v=1149hud')||!html.includes('pilot135.js?v=1149hud')||!gameText120.includes('tcPilot135')||!rigSource119.includes('tcPilot135'))throw Error('Waiting for pilot profile');
  if(!gameText120.includes('tcCareer136')||!worldSource116.includes('highland136')||!helmetSrc.includes('tcNeedles136')||!rigSource119.includes('clubPrint136'))throw Error('Incomplete riding update');
  if(!worldSource116.includes('sprint137.tick')||!worldSource116.includes('showStage137'))throw Error('Incomplete sprint');
  if(!gameText120.includes('fitting138')||!worldSource116.includes('showStage137'))throw Error('Incomplete studio');
  if(!gameText120.includes('style139')||!worldSource116.includes('style139'))throw Error('Incomplete pilot traits');
  if(!worldSource116.includes('function packWorld140('))throw Error('Incomplete open road AI');
  if(!worldSource116.includes('function blockades144(')||!gameText120.includes('scoreObserver149')||!gameText120.includes('function courseTicks148(')||!gameText120.includes('function flagKit147(')||!gameText120.includes('function finishRoute146(')||!gameText120.includes('function canStart144(')||!gameText120.includes('function timingHut143(')||!helmetSrc.includes('function tintTrail143(')||!helmetSrc.includes('function stake143(')||!helmetSrc.includes('bankHeight142=function(')||!helmetSrc.includes('function livery141(')||!helmetSrc.includes('function broad141(')||
     ![gameText120,rigSource119].every(src=>src.includes('tcKit141.fabric')&&src.includes('clubNumber141'))||
     !worldSource116.includes('const sidewalk141='))throw Error('Incomplete track materials');
  await cache.put('./world/garage62.js',rig);
  await cache.put('./world/ride55.js',ride);
  await cache.put('./world/index.html',world);
  if(!gameText120.includes('turbo134')||!['ember','seraph','kraken'].every(id=>rigSource119.includes(id)&&helmetSrc.includes(id+':')&&worldSource116.includes(id))||!gameText120.includes('rpmScale132')||!rigSource119.includes('tune132')||!helmetSrc.includes('vesper:')||!gameText120.includes('window.tcMoto131.load(name)')||!rigSource119.includes('tcMoto131.load(')||!helmetSrc.includes('roofRatios131(')||!worldPage120.includes('moto134.js?v=1149hud')||!html.includes('moto134.js?v=1149hud'))throw Error('Incomplete workshop');
  await Promise.all(["./paddock136.webp","./pilot135.js","./moto134.js","./world/ember134.dat","./world/seraph134.dat","./world/kraken134.dat","./world/onyx132.dat","./world/ronin132.dat","./world/mantis132.dat","./world/vesper132.dat","./world/solstice131.dat","./world/pulse131.dat","./world/jackal131.dat","./world/helios131.dat"].map(async name=>cache.put(name,await get(name))));
  for(const name of ['./models-core.bin','./world/three149.js','./world/profiles.js','./world/motor.js']){
    await cache.put(name,await get(name));
  }
  // The previous shell answers unknown URLs from its general cache. A wrong body must not
  // abort this update; the fetch handler checks the hash and stores the real file afterwards.
  for(const name of ['./data/ev-gold.bin','./data/ev-trail.bin','./data/ev-naked.bin','./data/ev-rest.bin']){
    try{await cache.put(name,await get(name))}catch(e){if(!String(e&&e.message).includes('Incomplete asset'))throw e}
  }
  await Promise.all(ASSETS.filter(f=>!core.includes(f)).map(async f=>{
    const refresh=f.includes('/icons/')||f.includes('manifest.webmanifest');
    if(refresh||!await assets.match(f))await assets.add(new Request(f,{cache:'reload'})).catch(()=>{});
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
        const key='./'+(worldFile||'index.html');
        const hit=req.cache==='reload'?null:await cache.match(key);
        if(hit)return hit;
        const fresh=await fetch(req);
        if(fresh.ok&&required126[key]){
          const buf=await fresh.clone().arrayBuffer();
          const digest=await crypto.subtle.digest('SHA-256',buf);
          const hex=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');
          if(hex!==required126[key])return new Response('',{status:502});
        }
        if(fresh.ok)await cache.put(key,fresh.clone()).catch(()=>{});
        return fresh;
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

