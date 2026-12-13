// Tilt Crest · campaign roads. Only the 30 authored campaign levels have inserts.
(()=>{
'use strict';
if(!window.THREE||!window.firstGasMaster||!window.gdRC||!window.TCPhysics||window.tcRoads)return;
const plans=[{"env":"ny","N":508,"A":123,"Y":-0.726,"label":"I‑95","start":121.8,"name":"Первый газ","theme":"meadow","season":1,"index":0},{"env":"metro","N":412,"A":131.409,"Y":-4.019,"label":"Сити","start":86.816,"name":"Четверть трубы","theme":"meadow","season":1,"index":1},{"env":"arc","N":412,"A":142.48,"Y":-2.428,"label":"Медный вираж","start":133.152,"name":"Ступени и петля","theme":"desert","season":1,"index":2},{"env":"saba","N":421,"A":87.498,"Y":-10.11,"label":"Ущелье","start":56.792,"name":"Узкие полки","theme":"desert","season":1,"index":3},{"env":"river","N":430,"A":168.802,"Y":-13.258,"label":"Снежная река","start":128.969,"name":"Каньон","theme":"snow","season":1,"index":4},{"env":"arc","N":415,"A":125.658,"Y":-10.661,"label":"Северная дуга","start":74.697,"name":"Пила","theme":"snow","season":1,"index":5},{"env":"ny","N":458,"A":265.972,"Y":-25.99,"label":"Эстакада","start":212.471,"name":"Карниз","theme":"mud","season":1,"index":6},{"env":"river","N":456,"A":234.82,"Y":-11.977,"label":"Скальный спуск","start":174.728,"name":"Обвал","theme":"mud","season":1,"index":7},{"env":"river","N":491,"A":165.334,"Y":-13.045,"label":"Звёздный склон","start":120.011,"name":"Горный перевал","theme":"night","season":1,"index":8},{"env":"kow","N":430,"A":229.252,"Y":-15.176,"label":"Гавань","start":188.02,"name":"Гравитация","theme":"meadow-mountain","season":1,"index":9},{"env":"arc","N":427,"A":115.339,"Y":-0.83,"label":"Дюны","start":114.139,"name":"Барханы","theme":"desert","season":2,"index":0},{"env":"saba","N":427,"A":187.999,"Y":-7.728,"label":"Мар-Саба","start":149.119,"name":"Сухое русло","theme":"desert","season":2,"index":1},{"env":"river","N":459,"A":235.03,"Y":-0.347,"label":"Белый склон","start":184.328,"name":"Ледяные ступени","theme":"snow","season":2,"index":2},{"env":"arc","N":400,"A":250.883,"Y":-9.776,"label":"Охра","start":221.712,"name":"Глиняный склон","theme":"mud","season":2,"index":3},{"env":"ny","N":474,"A":274.06,"Y":-23.817,"label":"Огни I‑95","start":244.63,"name":"Ночной каньон","theme":"night","season":2,"index":4},{"env":"saba","N":424,"A":220.89,"Y":-16.079,"label":"Песчаная гряда","start":177.538,"name":"Столовые горы","theme":"desert","season":2,"index":5},{"env":"river","N":500,"A":181.466,"Y":-24.466,"label":"Снежный спуск","start":129.897,"name":"Лавина","theme":"snow","season":2,"index":6},{"env":"river","N":424,"A":195.355,"Y":-0.148,"label":"Речная долина","start":156.813,"name":"Болото","theme":"mud","season":2,"index":7},{"env":"kow","N":430,"A":333.221,"Y":-24.432,"label":"Гонконг","start":304.486,"name":"Фонари","theme":"night","season":2,"index":8},{"env":"river","N":490,"A":363.351,"Y":-24.907,"label":"Верхняя дорога","start":330.141,"name":"Перевал ветров","theme":"snow","season":2,"index":9},{"env":"metro","N":484,"A":232.417,"Y":-24.447,"label":"Полночный город","start":179.815,"name":"Полночь","theme":"night","season":3,"index":0},{"env":"saba","N":433,"A":341.84,"Y":-30.656,"label":"Мираж","start":289.514,"name":"Миражи","theme":"desert","season":3,"index":1},{"env":"river","N":491,"A":230.437,"Y":-16.541,"label":"Ледяная река","start":186.86,"name":"Ледник","theme":"snow","season":3,"index":2},{"env":"ny","N":492,"A":348.183,"Y":-22.994,"label":"Мокрый мост","start":337.84,"name":"Трясина","theme":"mud","season":3,"index":3},{"env":"arc","N":430,"A":333.239,"Y":-21.261,"label":"Жаркий вираж","start":288.32,"name":"Скорпион","theme":"desert","season":3,"index":4},{"env":"metro","N":453,"A":389.47,"Y":-34.204,"label":"Чёрный квартал","start":347.121,"name":"Затмение","theme":"night","season":3,"index":5},{"env":"river","N":510,"A":381.15,"Y":-17.351,"label":"Горное озеро","start":337.952,"name":"Сераки","theme":"snow","season":3,"index":6},{"env":"arc","N":403,"A":229.658,"Y":-30.463,"label":"Крутой съезд","start":184.664,"name":"Оползень","theme":"mud","season":3,"index":7},{"env":"saba","N":421,"A":330.916,"Y":-27.143,"label":"Красные скалы","start":320.098,"name":"Пекло","theme":"desert","season":3,"index":8},{"env":"kow","N":433,"A":403.233,"Y":-45.82,"label":"Неоновый порт","start":376.02,"name":"Чёрная гравитация","theme":"night","season":3,"index":9}];
const byLevel=new Map();
const tourSet=SETS.find(s=>s.season===4);if(tourSet)for(const def of tourSet.levels)plans.push(def.highway);
for(const plan of plans){
 const {A,Y,N,season,index}=plan, def=(plan.full?tourSet:SETS[season])?.levels?.[index];
 if(!def||def.name!==plan.name||!def.pts?.length||(!plan.full&&A<def.start)||A>=def.finish)return;
 byLevel.set(def,plan);
}
function extend(def,plan){
 const {A,Y,N}=plan;
 const oldPts=def.pts,at=oldPts.findIndex(([x])=>x>A);
def.pts=[...oldPts.slice(0,at),[A,Y],...[...Array(Math.ceil(N/8))].map((_,i)=>[A+Math.min(N,(i+1)*8),Y]),...oldPts.slice(at).map(([x,y])=>[x+N,y])];
def.finish+=N;def.len+=N;
def.checkpoints=[...def.checkpoints.map(x=>x>A?x+N:x),A+N-5].sort((a,b)=>a-b).filter((x,j,a)=>!j||x-a[j-1]>7);
for(const key of ['stars','stars100','stars140','stars220'])if(def[key])def[key]={gold:def[key].gold+Math.round(N/21+3),silver:def[key].silver+Math.round(N/16+4)};

 if(def.objects)def.objects=def.objects.map(o=>{
  const next={...o};
  for(const k of ['x','x1','x2'])if(o[k]>A)next[k]+=N;
  return next
 });
}
for(const [def,p] of byLevel)if(!p.full)extend(def,p);
const currentPlan=()=>byLevel.get(LEVELS[lvl]);
const clamp=n=>Math.min(1,Math.max(0,n)),mix=(a,b,k)=>a+(b-a)*k,ease=t=>{let u=clamp(t);return u*u*(3-2*u)};
// Longer routes have their own leaderboard and compatible replay data.
// Retain old PBs on disk, and keep existing stars, credits, unlocks and distance.
const timeKey=k=>/^gravity-top-[123]-[ce]-[0-9]$/.test(k)?k+'-tour1':k;
const getScore=store.getS,oldAddTime=window.addTime;
store.getS=(k,d)=>getScore(timeKey(k),d);
window.addTime=function(i,ms){
 const k=recKey('top',i);
 if(timeKey(k)===k)return oldAddTime(i,ms);
 const t=topTimes(i).concat(ms).sort((a,b)=>a-b).slice(0,5);
 store.set(timeKey(k),t.join(','));
 return t.indexOf(ms)+1;
};
const ls=window.gdFeatures?._internal?.LS;
if(ls){
 const key=k=>/^ghost:[123]-[0-9]$/.test(k)?'road1:'+k:k;
 for(const method of ['get','set','del']){
  const f=ls[method];ls[method]=(k,...args)=>f(key(k),...args)
 }
 const keys=ls.keys;
 ls.keys=prefix=>prefix==='ghost:'&&currentPlan()?keys('road1:ghost:').map(k=>k.slice(6)):keys(prefix);
}
const flare=document.createElement('div');flare.id='flare95';
flare.style.cssText='position:fixed;inset:0;pointer-events:none;background:#fff1c0;z-index:3;opacity:0';document.body.appendChild(flare);
const master=window.firstGasMaster,load=window.firstGasLoading,read=window.readInput,draw=window.draw;
let active=null;
const assist=TCPhysics.createBike;
TCPhysics.createBike=function(track,config){
 const b=assist(track,config),step=b.step,p=b.P,s=b.state;
 const vmax=p.electric?26:window.tcYellow?31:24+GD_LEAGUE*2;
 const r=p.wheelRadius,ratios=(p.ratios||TCPhysics.ratios).slice(),maxOmega=p.maxWheelOmega;
 let boosted=false;
 b.step=function(input){
  const plan=currentPlan(),d=plan?s.x/(.183*PX_PER_M/GD_S)-plan.A:-1;
  if(!plan||d<0||d>plan.N){
   if(boosted){if(!p.electric)p.ratios=ratios;p.maxWheelOmega=maxOmega;boosted=false}
   return step(input)
  }
  const {N}=plan;boosted=true;
  const high=plan.full?1:ease((d-8)/48)*ease((N-12-d)/Math.min(79,N*.37));
  if(!p.electric)p.ratios=ratios.map((v,i)=>i<2?v:v/(1+high*(i===2?.48:Math.max(.2,vmax*v/(8.45*r)-1))));
  p.maxWheelOmega=mix(maxOmega,vmax/r,high);
  const out=step(plan.full||d>=55&&d<=N-55?{...input,lean:0}:input);
  if((s.onGround[0]||s.onGround[1])&&s.vx>0){
   const limit=8+high*(vmax-8);
   let force=input.gas&&!input.brake&&!input.reverse?high*3.9*clamp((limit-s.vx)/3):0;
   if(d>N-Math.min(92,N*.45)&&s.vx>limit)force-=Math.min(7.5,(s.vx-limit)*1.6);
   if(plan.full&&active?.slowed&&s.vx>6)force=-14;   let dv=force*p.dt;
   s.vx+=dv;
   for(let i=0;i<2;i++){s.wvx[i]+=dv;s.ww[i]-=dv/r}
  }
  return out
 };
 return b
};

function createStage(plan){
const T=window.THREE,S=new T.Scene(),$=id=>document.getElementById(id);
const {env,A,N,Y,index,season,label,theme}=plan,full=!!plan.full,def=(full?tourSet:SETS[season]).levels[index],inStage=()=>LEVELS[lvl]===def;
const curved=['arc','saba','kow'].includes(env);
const lengthFactor=curved?N/162:full?N/(env==='river'?296:env==='metro'?279:297):env==='river'?1.39:env==='metro'?1.7:1.72;
let cancelled=false,ready=false;
const cancelJobs=new Set();
function packet(filename,accept){
 return new Promise((ok,fail)=>{
  if(cancelled){fail(Error('cancel'));return}
  const node=document.createElement('script');
  let received=false;
  node.onPacket=(...args)=>{accept(...args);received=true};
  const stop=()=>{clearTimeout(timer);cancelJobs.delete(stop);node.onPacket=node.onload=node.onerror=null;node.remove();received?ok():fail(Error(filename))};
  const timer=setTimeout(stop,6500);
  node.onload=node.onerror=stop;cancelJobs.add(stop);
  node.src='i95-drive/'+filename+'.js';document.head.appendChild(node)
 })
}

const sky=new T.Mesh(new T.SphereGeometry(560,32,16),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 dir;
 void main(){vec3 q=normalize(dir);float h=max(0.,q.y);
 vec3 c=mix(vec3(.87,.906,.93),vec3(.17,.52,.84),smoothstep(0.,.54,pow(h,.72)));
 float sun=max(0.,dot(q,normalize(vec3(.42,.84,.34))));
 gl_FragColor=vec4(c+vec3(1.,.82,.53)*pow(sun,16.)*.5,1.);}`
}));sky.renderOrder=-2;S.add(sky);
let deck;
const asphalt=[],probe=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,6);
function wheelAt(x,d){
 if(path){
  if(env!=='river')return .003;
  probe.ray.origin.set(x,1.1,-d);return probe.intersectObjects(asphalt,false)[0]?.point.y??0;
 }
 if(simple)return 0;
 if(d<221*lengthFactor)return groundAt(x,d);
 probe.ray.origin.set(x,3,-d);
 return probe.intersectObjects(asphalt,false)[0]?.point.y??groundAt(x,d);
}
function groundAt(x,d){
 if(simple)return 0;
 const fx=clamp((x+5)*.1)*10+1,fy=clamp(d/(300*lengthFactor))*600;
 const ix=Math.floor(fx),iy=Math.min(599,Math.floor(fy)),i=iy*13+ix;
 return mix(mix(deck[i],deck[i+1],fx-ix),mix(deck[i+13],deck[i+14],fx-ix),fy-iy)*.001;
}
async function installRoute(){
 const chips=[],loader=new T.TextureLoader();let done=0;
 const receive=(i,encoded)=>{
  const decoded=atob(encoded),bin=new Uint8Array(decoded.length);
  for(let j=0;j<bin.length;j++)bin[j]=decoded.charCodeAt(j);
  chips[i]=bin;
 };
 const request=i=>packet('ny-zone-'+i,receive);
 for(let i=0;i<16;i+=4)await Promise.all([0,1,2,3].map(k=>request(i+k).catch(()=>request(i+k))));
 if(cancelled)return;
 const bytes=new Uint8Array(await new Response(new Blob(chips).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
 chips.length=0;
 const n=new DataView(bytes.buffer).getUint32(0,true),list=JSON.parse(new TextDecoder().decode(bytes.subarray(4,4+n)));
 let cursor=4+n;function take(n){cursor+=n;return bytes.slice(cursor-n,cursor)}
 deck=new Int16Array(take(601*13*2).buffer);
 const map=take(640*64),rgba=new Uint8Array(map.length*4);
 for(let i=0;i<map.length;i++)rgba[i*4]=map[i];
 const cast=new T.DataTexture(rgba,64,640,T.RGBAFormat);cast.minFilter=cast.magFilter=T.LinearFilter;cast.needsUpdate=true;
 const surfaces=[];
 for(const [flag,nv,ni,len] of list){
  const buffer=take(nv*16).buffer,a=new Int16Array(buffer),uv=new Float32Array(buffer);
  const pos=new Float32Array(nv*3),tex=new Float32Array(nv*2),lum=new Float32Array(nv);
  for(let i=0;i<nv;i++){
   pos[3*i]=a[8*i]/100;pos[3*i+1]=a[8*i+1]/400+(flag===4?.005:0);pos[3*i+2]=(-200-a[8*i+2]/85)*lengthFactor;
   tex[2*i]=uv[4*i+2];tex[2*i+1]=uv[4*i+3];lum[i]=a[8*i+3]/200
  }
  const mesh=new T.BufferGeometry();mesh.setAttribute('position',new T.BufferAttribute(pos,3));mesh.setAttribute('uv',new T.BufferAttribute(tex,2));mesh.setAttribute('lum',new T.BufferAttribute(lum,1));mesh.setIndex(new T.BufferAttribute(new Uint16Array(take(ni*2).buffer),1));
  const raw=take(len);surfaces.push((async()=>{
   let t;if(len){
    const url=URL.createObjectURL(new Blob([raw],{type:'image/webp'}));
    try{t=await loader.loadAsync(url)}finally{URL.revokeObjectURL(url)}
   }else{t=new T.DataTexture(new Uint8Array([145,147,152,255]),1,1);t.needsUpdate=true}
   t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=flag>=3?8:2;
   const mat=new T.ShaderMaterial({
    side:T.DoubleSide,polygonOffset:flag===4,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
    uniforms:{base:{value:t},castMap:{value:cast},kind:{value:flag}},
    vertexShader:`attribute float lum;varying float light;varying vec2 st;varying vec3 p;
    void main(){p=position;st=uv;light=lum;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D base,castMap;uniform float kind;varying float light;varying vec2 st;varying vec3 p;
    void main(){
      vec4 pix=texture2D(base,st);
      if(pix.a<.41)discard;
      vec3 c=pix.rgb*sqrt(light)*vec3(1.035,1.015,.99);
      if(kind>=3.&&p.y<2.&&abs(p.x)<15.&&p.z<0.&&p.z> -560.){
       float shadow=texture2D(castMap,vec2((p.x+16.25)/32.,(.25-p.z/${lengthFactor.toFixed(5)})/320.)).r;
       c*=mix(vec3(1.),vec3(.57,.64,.75),shadow);
      }
      if(kind==2.)c=mix(c,vec3(.12,.45,.61),.48);
      c=mix(vec3(dot(c,vec3(.299,.587,.114))),c,1.13);
      float dist=length(cameraPosition-p);
      ${night?`
       float lx=abs(p.x-1.);
       float lamps=mod(-p.z+12.,24.)-12.;
       float lit=exp(-.025*(lamps*lamps+(lx-6.)*(lx-6.)));
       c*=vec3(.32,.47,.69);
       if(kind>=3. && p.y<2.5 && abs(p.x)<18.){
         c+=vec3(.49,.28,.095)*lit*(.72+.28*c.r);
         c+=vec3(.08,.106,.16)*exp(-.018*pow(abs(p.z-cameraPosition.z+11.),2.));
       }
       gl_FragColor=vec4(mix(c,vec3(.11,.175,.31),smoothstep(27.,214.,dist)),1.);
      `:wet?`if(kind>=3.)c*=vec3(.71,.78,.84);
       gl_FragColor=vec4(mix(c,vec3(.72,.81,.875),smoothstep(30.,275.,dist)),1.);`:`
       gl_FragColor=vec4(mix(c,vec3(.87,.906,.93),smoothstep(32.,318.,dist)),1.);`}

    }`
   });
   let o=new T.Mesh(mesh,mat);o.userData.flag=flag;if(flag===3)asphalt.push(o);S.add(o)
  })());
 }
 if(cursor!==bytes.length)throw Error('I-95');
 await Promise.all(surfaces);
}

const road=new T.Group();S.add(road);
const width=env==='river'?4.15:env==='metro'?3.15:env==='ny'?4.4:5.3;
const night=theme==='night',snow=theme==='snow',sand=theme==='desert',wet=theme==='mud',blackout=season===3&&index===5;
const routeSky=night?[.11,.175,.31]:sand?[.99,.845,.661]:snow?[.79,.873,.963]:[.82,.895,.94];
sky.material.fragmentShader=sky.material.fragmentShader.replace('vec3(.87,.906,.93)','vec3('+routeSky.join(',')+')').replace('vec3(.17,.52,.84)',night?'vec3(.008,.015,.081)':sand?'vec3(.15,.57,.9)':'vec3(.17,.52,.84)');
const vistas=['river','arc','saba'].includes(env);
if(vistas){
 sky.material.uniforms={vista:{value:null},ready:{value:0},yaw:{value:0}};
 sky.material.fragmentShader='uniform sampler2D vista;uniform float ready,yaw;'+sky.material.fragmentShader.replace('gl_FragColor=vec4(c+',`
 if(ready>.5){
  float u=.5+atan(q.x,-q.z)*.38+yaw*.38;
  vec2 loc=vec2(1.-abs(mod(u,2.)-1.),clamp(.555+q.y*.93,.29,.993));
  vec3 mountains=pow(max(texture2D(vista,loc).rgb,vec3(0.)),vec3(.455));
  c=mix(c,mountains,(1.-smoothstep(.31,.53,q.y))*.94);
 }
 gl_FragColor=vec4(c+`);
}
let path=null,simple=false;
function point(u){
 u/=lengthFactor;
 const i=Math.max(0,Math.min(path.length-2,Math.floor(u))),a=path[i],b=path[i+1];
 return new T.Vector3(mix(a[0],b[0],u-i),mix(a[2],b[2],u-i),-mix(a[1],b[1],u-i))
}
function angleAt(t){
 const v=point(t+2.4).sub(point(t-2.4));return Math.atan2(v.x,-v.z)
}
const startOffset=full?0:env==='river'?Math.min(70,(season*9+index*7)%77):env==='metro'?(index*5)%24:0;
function positionRoad(d){
 if(!path)return;
 const center=point(d+startOffset);
 road.rotation.y=angleAt(d+startOffset);if(vistas)sky.material.uniforms.yaw.value=road.rotation.y;
 road.position.copy(center).applyAxisAngle(up,road.rotation.y).negate();road.position.z-=d;
 road.updateMatrixWorld(true);
}
const up=new T.Vector3(0,1,0);
function loc(t,x=0){
 let k=t+startOffset,a=angleAt(k);
 let p=point(k);p.x+=x*Math.cos(a);p.z+=x*Math.sin(a);return p
}
async function routes(){
 const counts={"arc":2,"river":2,"metro":3,"kow":4,"saba":3};
 const names=env==='kow'||env==='saba'?['arc',env]:[env],chunks={},queue=[];
 let done=0;
 const receive=(name,i,v)=>{
  const a=atob(v),b=new Uint8Array(a.length);for(let k=0;k<a.length;k++)b[k]=a.charCodeAt(k);
  chunks[name][i]=b;
 };
 const get=(name,i)=>packet('r30-'+name+'-'+i,receive);
 for(let tag of names){chunks[tag]=[];for(let i=0;i<counts[tag];i++)queue.push([tag,i])}
 for(let j=0;j<queue.length;j+=4)await Promise.all(queue.slice(j,j+4).map(p=>get(...p).catch(()=>get(...p))));
 if(cancelled)return;
 for(const tag of names){
  const b=new Uint8Array(await new Response(new Blob(chunks[tag]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  let at=4+new DataView(b.buffer).getUint32(0,true);
  const [line,parts]=JSON.parse(new TextDecoder().decode(b.subarray(4,at)));
  if(line.length)path=line.map(([x,z,y])=>curved?[8.159+(x-8.159)*lengthFactor,15.096+(z-15.096)*lengthFactor,y]:[x,z*lengthFactor,y]);
  function take(n){let v=b.slice(at,at+n);at+=n;return v}
  const textures=[],loader=new T.TextureLoader(),area=new T.Group();road.add(area);
  if(tag==='kow'){area.scale.set(3.12,3.1,3.05);area.position.set(-7,1,4)}
  if(tag==='saba'){area.position.set(49,2,27-130*lengthFactor);area.scale.set(1.55,1.58,1.38)}
  for(let [kind,nv,ni,len,col,texId] of parts){
   const values=new Int16Array(take(nv*12).buffer),ix=new Uint16Array(take(ni*2).buffer);
   const pos=new Float32Array(nv*3),uv=new Float32Array(nv*2),lights=new Float32Array(nv);
   for(let i=0;i<nv;i++){
    pos[i*3]=values[i*6]/80;pos[i*3+1]=values[i*6+2]/140+(kind===4?.012:0);pos[i*3+2]=-150-values[i*6+1]/75;
    // Extend along the centreline, preserving the cross-section and barrier width.
    if(tag==='arc'){
     const x=pos[i*3],z=-pos[i*3+2];let best=Infinity,cx=x,cz=z;
     for(let j=1;j<line.length;j++){
      const a=line[j-1],b=line[j],dx=b[0]-a[0],dz=b[1]-a[1];
      const k=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1));
      const px=a[0]+dx*k,pz=a[1]+dz*k,gap=(x-px)**2+(z-pz)**2;
      if(gap<best){best=gap;cx=px;cz=pz}
     }
     pos[i*3]+=(cx-8.159)*(lengthFactor-1);pos[i*3+2]-=(cz-15.096)*(lengthFactor-1)
    }else if(tag==='metro'||tag==='river')pos[i*3+2]*=lengthFactor;
    lights[i]=values[i*6+3]/200;uv[i*2]=values[i*6+4]/2048;uv[i*2+1]=values[i*6+5]/2048
   }
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.setAttribute('lum',new T.BufferAttribute(lights,1));geo.setIndex(new T.BufferAttribute(ix,1));
   if(len){
    const url=URL.createObjectURL(new Blob([take(len)],{type:'image/webp'}));
    textures[texId]=loader.loadAsync(url).then(t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=kind===3?8:2;return t}).finally(()=>URL.revokeObjectURL(url))
   }
   let color;if(texId===undefined){color=new T.DataTexture(new Uint8Array([...col,255]),1,1);color.needsUpdate=true}
   const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{paint:{value:color},haze:{value:new T.Vector3(...routeSky)},kind:{value:kind},night:{value:+night},snow:{value:+snow},sand:{value:+sand},wet:{value:+wet},town:{value:+(tag==='metro'||tag==='kow')},alarm:{value:+blackout}},
    vertexShader:`attribute float lum;varying vec3 p;varying vec2 st;varying float sun;varying float dist;
    void main(){vec4 w=modelViewMatrix*vec4(position,1.);dist=length(w.xyz);p=position;sun=lum;st=uv;gl_Position=projectionMatrix*w;}`,
    fragmentShader:`uniform sampler2D paint;uniform vec3 haze;uniform float kind,night,snow,sand,wet,town,alarm;varying vec3 p;varying vec2 st;varying float sun;varying float dist;
    float hash(vec2 q){return fract(sin(dot(q,vec2(37.17,73.83)))*15731.73);}
    void main(){
      vec4 tx=texture2D(paint,st);if(tx.a<.36)discard;
      vec3 base=tx.rgb*sun;
      float grain=hash(floor(p.xz*24.))-.5;
      if(kind==2.)base=mix(vec3(.03,.32,.42),vec3(.14,.65,.74),.47+.15*grain+.25*sin(p.z*2.1+p.x*.16));
      if(kind==3.){
       base+=grain*.056;
       base=mix(base,vec3(.71,.81,.92)+grain*.1,snow*.35);
       base*=1.-wet*.21;
       base=mix(base,base*vec3(.52,.68,.86)+.08,night*.62);
      }else if(kind<1.)base=mix(base,vec3(.83,.9,.97),snow*clamp((sun-.67)*1.7,.1,.88));
      base*=mix(vec3(1.),vec3(1.08,.94,.81),sand*.75);
      float lamp=pow(max(0.,cos((p.z+p.x*.42)*.263)),4.);
      vec3 amber=mix(vec3(1.,.65,.29),vec3(1.,.1,.026),alarm);
      if(night>.5){
       vec3 emit=vec3(0.);
       if(town>.5&&p.y>3.){
        vec2 grid=vec2((p.z+p.x)/3.15,p.y/3.45)*${tag==='kow'?'2.55':'1.'};
        float room=hash(floor(grid));vec2 uv=fract(grid);
        if(room>.585+alarm*.28&&uv.x>.23&&uv.x<.76&&uv.y>.25&&uv.y<.73)emit=mix(amber,vec3(.35,.84,1.),step(.846,room))*.83;
       }
       base=base*vec3(.43,.55,.78)+emit;
       if(kind==3.)base+=amber*(.12+.19*lamp)+vec3(.04,.07,.15);
      }
      base=mix(vec3(dot(base,vec3(.23,.66,.11))),base,1.12);
      gl_FragColor=vec4(mix(base,haze,smoothstep(18.,night>.5?178.:295.,dist)),1.);
    }`
   });
   if(texId!==undefined)textures[texId].then(t=>mat.uniforms.paint.value=t);
   let obj=new T.Mesh(geo,mat);area.add(obj);if(kind===3||kind===4)asphalt.push(obj)
  }
  if(at!==b.length)throw Error('Повреждён участок');await Promise.all(textures)
 }
}


function paysage(){
 if(!path){
  if(night){
   const lamp=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),Math.ceil(N/24)*3);
   let n=0;
   for(let d=0;d<N;d+=24){
    for(let [x,y,w,h,c] of [[-8.66,3,.115,6,0x455673],[-7.05,5.94,3.31,.13,0x789299],[-5.65,5.8,.95,.155,0xffde8a]]){
     lamp.setMatrixAt(n,new T.Matrix4().makeScale(w,h,.26).setPosition(x,y+groundAt(-5,d),-d));lamp.setColorAt(n++,new T.Color(c))
    }
   }
   lamp.frustumCulled=false;S.add(lamp)
  }
  return
 }
 const envColor=hex=>new T.Color(hex).multiplyScalar(night?.28:1);
 const add=(geo,mat)=>{const o=new T.Mesh(geo,mat);road.add(o);return o};
 const plain=add(new T.PlaneGeometry(1400,1400),new T.MeshBasicMaterial({color:envColor(sand?0xbd8154:snow?0xc5d7e7:wet?0x5c6749:0x65885c)}));
 plain.rotation.x=-Math.PI/2;plain.position.y=env==='river'?-107:env==='metro'?-.07:-.49;
 if(env==='river')plain.visible=false;
 let seed=197*season+index+1;
 const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
 for(let k=0;k<(vistas?0:3);k++){
  let verts=[],c=[],faces=[];
  const color=envColor((snow?[0x7a9fc1,0x9bb4d0,0xd7e4f4]:sand?[0x99523b,0xb77451,0xe1ad81]:[0x375960,0x588087,0x92aeb7])[k]);
  for(let i=0;i<=164;i++){
   let a=i*Math.PI/82,dist=433+k*47,H=16+k*29+20*Math.sin(6*a+k)+7*Math.sin(19*a)+rand()*10;
   for(let j=0;j<3;j++){
    const r=dist-40*(2-j);
    verts.push(Math.sin(a)*r+25,j===0?-120:j===1?H*.25:H,Math.cos(a)*r-238);
    c.push(...color.clone().multiplyScalar(.72+.18*j+rand()*.21).toArray());
    if(i&&j){let m=i*3+j;faces.push(m-4,m-1,m-3,m-3,m-1,m)}
   }
  }
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(faces);
  add(g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
 }
 const batches=new Map();
 function batch(geo,color,vec,scale,rot=0){
  if(!batches.has(geo))batches.set(geo,[]);
  batches.get(geo).push([new T.Matrix4().compose(vec,new T.Quaternion().setFromAxisAngle(up,rot),new T.Vector3(...scale)),new T.Color(color)])
 }
 const box=new T.BoxGeometry(),limb=new T.ConeGeometry(1,1,28,1,true),rock=new T.DodecahedronGeometry(1,0);
 if(env==='river'){
  const a=limb.getAttribute('position');
  for(let i=0;i<a.count;i++)if(a.getY(i)<0){
   const r=i%2?.54+rand()*.25:1+rand()*.17;
   a.setXYZ(i,a.getX(i)*r,-.15-.42*r,a.getZ(i)*r)
  }
  limb.computeVertexNormals();
  for(let j=0;j<184;j++){
   const t=rand()*N,side=rand()>.42?-1:1,x=side*(11+rand()*9);
   const v=loc(t,x),ht=3+rand()*10;
   if(side>0&&rand()<.75)continue;
   batch(box,envColor(0x52362a),v.clone().add(new T.Vector3(0,-16,0)),[.22,ht*1.42+32,.22]);
   for(let k=0;k<7;k++){
    const y=ht*(.18+.114*k);
    batch(limb,envColor(snow?(k%2===1?0xcddee7:0x6d8e94):(k%2===1?0x315d46:0x23483c)),v.clone().add(new T.Vector3(0,y,0)),[ht*(.21-.024*k),ht*.39,ht*(.21-.024*k)],rand())
   }
  }
 }
 if(['saba','arc'].includes(env)){
  for(let j=0;j<72;j++){
   const t=rand()*N,x=(rand()<.65?-1:1)*(37+rand()*85),v=loc(t,x);
   if(env==='saba'&&v.x>-34&&v.x<108&&v.z< -75)continue;
   let r=3+rand()*10;v.y=-r*.35;
   batch(rock,envColor(sand?(rand()<.45?0xa55b3e:0xc57a4e):snow?0x9aaabd:0x6e6553),v,[r*1.75,r*(.46+.48*rand()),r*.86],rand()*6)
  }
 }
 if(night||env==='metro'||env==='kow'){
  for(let j=0;j<N;j+=13){
   let side=j%2===0?-1:1;
   const w=env==='metro'?6.57:env==='river'?6.8:10.75;
   const sideAt=(x,y)=>{const v=loc(j,side*x);v.y+=y;return v};
   batch(box,0x353c4d,sideAt(w,2.71),[.11,5.55,.11]);
   batch(box,0x485264,sideAt(w-.6,5.46),[1.29,.115,.16],-angleAt(j+startOffset));
   batch(box,blackout?0xff4228:side<0?0xffe1a0:0x99efff,sideAt(w-1,5.35),[.72,.09,.24],-angleAt(j+startOffset))
  }
 }
 for(let [geo,items] of batches){
  const o=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),items.length);
  items.forEach(([m,c],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,c)});o.frustumCulled=false;road.add(o)
 }
}



let offset=0,sideSpeed=0,trafficTime=0,turn=0,prev=0,flash=-1,fromRear=false;
const dNow=()=>bike.x/PX_PER_M-A;
const steering=d=>full||d>=55&&d<=N-55;

function readSteering(){
 const input=read();
 if(inStage()&&mode==='play'&&steering(dNow())){
   turn=input.lean;return {...input,lean:0}
 }
 turn=0;return input
};
function laneUpdate(d){
 const dt=clamp((raceTime-prev)*10)/10;prev=raceTime;
 if(d<0||d>N||raceTime===0){offset=sideSpeed=0;if(d<0||!raceTime)trafficTime=0}
 if(paused||mode!=='play'||!dt)return;
 if(d>=0&&d<N)trafficTime+=dt;
 let dir=turn;if(!CLASSIC&&steering(d))dir=(held.fwd||keys.ArrowRight?1:0)-(held.back||keys.ArrowLeft?1:0);
 const target=steering(d)?dir*Math.min(5.6,Math.abs(bike.vx/PX_PER_M)*.45):0;
 sideSpeed+=(target-sideSpeed)*(1-Math.exp(-dt*8));
 offset=Math.min(width,Math.max(-width,offset+dt*sideSpeed));
 if(Math.abs(offset)>=width&&sideSpeed*offset>0)sideSpeed=0;
}

function drawSteering(){
 if(!inStage()||mode!=='play'||paused||!steering(dNow())||!ctlActive())return;
 ctx.save();ctx.setTransform(DPR,0,0,DPR,0,0);
 for(const key of ['back','fwd']){
  const b=ctl[key];if(!b)continue;
  ctx.fillStyle='#11265c';const y=b.y+.715*b.h;
  ctx.fillRect(b.x+.08*b.w,y-.105*b.h,.84*b.w,.21*b.h);
  ctx.font='bold '+(.108*b.h)+'px system-ui';ctx.fillStyle='#d6f6ff';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(key==='back'?'ВЛЕВО':'ВПРАВО',b.x+b.w/2,y);
 }
 ctx.restore();
};
// A continuous open shoulder. Keep the mountain layer in the sky longer than at tyre height.
const valleyWeight={value:1};
const patched=new Set();
function shore(group){
 for(const obj of group.children){
  if(obj.isGroup){if(Math.min(dNow(),N-dNow())>0)obj.visible=false;continue}
  if(vistas&&obj.renderOrder===-2100&&obj.material?.map?.image){
   sky.material.uniforms.vista.value=obj.material.map;sky.material.uniforms.ready.value=1;
  }
  if(!obj.material||obj.userData.at95||![-2000,-2100].includes(obj.renderOrder))continue;
  obj.userData.at95=true;patched.add(obj);
  const skyLayer=obj.renderOrder===-2100,m=obj.material;
  m.transparent=true;m.depthWrite=false;
  m.customProgramCacheKey=()=>skyLayer?'95-distant-v3':'95-gravel-v3';
  m.onBeforeCompile=shader=>{
   shader.uniforms.valleyWeight=valleyWeight;
   shader.vertexShader='varying vec2 edgePos;\n'+shader.vertexShader.replace('#include <project_vertex>',
    '#include <project_vertex>\nedgePos=(modelMatrix*vec4(transformed,1.)).xy;');
   shader.fragmentShader='varying vec2 edgePos; uniform float valleyWeight;\n'+shader.fragmentShader.replace('#include <output_fragment>',`
    float roadSpan=min(edgePos.x-${A.toFixed(4)},${(A+N).toFixed(4)}-edgePos.x);
    float height=edgePos.y-(${Y.toFixed(4)});
    float grit=fract(sin(dot(floor(edgePos*36.),vec2(12.9898,78.233)))*4375.545);
    float mask=1.-smoothstep(-1.72,1.45,roadSpan+(grit-.5)*.68);
    ${skyLayer?`float horizon=smoothstep(.12,1.1,height);
    mask=mix(mask,1.-smoothstep(-8.,22.,roadSpan),horizon);
    mask*=valleyWeight;`:`mask*=1.-smoothstep(.32,1.45,roadSpan);`}
    diffuseColor.a*=mask;
    #include <output_fragment>`);
  };
  m.needsUpdate=true
 }
}
function roadSigns(exit){
 const group=new T.Group(),mid=exit?A+N-6:A+6;
 function block(x,y,z,w,h,depth,c){
  const o=new T.Mesh(new T.BoxGeometry(w,h,depth),new T.MeshBasicMaterial({color:c,fog:false,transparent:true,depthWrite:false}));
  o.position.set(mid+x,Y+y,z);o.renderOrder=-1770;group.add(o)
 }
 for(let i=-3;i<=3;i++){
  block(i*1.97,.34,-1.79,.078,.8,.1,0x49535a);
  block(i*1.97,.79,-1.68,.079,.095,.076,0xffad30)
 }
 for(const [dy,clr] of [[.42,0x47515c],[.48,0xaab8c4],[.54,0x647282],[.605,0xdde4ec]])block(0,dy,-1.67,11.98,.066,.11,clr);
 for(let s of [-1,1]){
  block(s*1.15,1.33,-1.63,.095,2.7,.08,0x36434b);
  block(s*1.15,1.33,-1.55,.045,2.7,.05,0xb6c4c9);
 }
 const c=document.createElement('canvas');c.width=768;c.height=256;const g=c.getContext('2d');
 function rect(color,x,y,w,h){g.fillStyle=color;g.fillRect(x,y,w,h)}
 rect('#132934',0,0,768,256);rect('#e1f1e5',5,5,758,246);rect('#056052',12,12,744,232);
 rect('#124740',14,182,740,60);
 g.fillStyle='white';g.font='bold 88px system-ui';g.fillText((exit?def.name:label).toUpperCase(),42,137,559);
 g.font='bold 34px system-ui';g.fillStyle='#cbe6dd';g.fillText((exit?'ВЫЕЗД   /   ':'СЕЗОН   '+season+'   /   ')+String(index+1).padStart(2,'0'),43,225);
 g.strokeStyle='#fff';g.lineWidth=18;g.beginPath();g.moveTo(633,150);g.lineTo(714,69);g.lineTo(645,69);g.moveTo(714,69);g.lineTo(714,138);g.stroke();
 const tex=new T.CanvasTexture(c);tex.encoding=T.sRGBEncoding;
 const sign=new T.Mesh(new T.PlaneGeometry(3.64,1.21),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,fog:false}));
 sign.position.set(mid,Y+2.41,-1.49);sign.renderOrder=-1760;group.add(sign);
 return group
}
function sedan(color){
 const group=new T.Group();
 function block(mat,x,y,z,w,h,l){
  const o=new T.Mesh(new T.BoxGeometry(w,h,l),new T.MeshBasicMaterial({color:mat}));
  o.position.set(x,y,z);group.add(o)
 }
 function hull(mat,rings){
  const g=new T.BufferGeometry(),p=[],ix=[];
  for(let [y,w,a,b] of rings)p.push(-w,y,a,w,y,a,w,y,b,-w,y,b);
  for(let i=4;i<p.length/3;i++){let j=4*Math.floor(i/4)+(i+1)%4;ix.push(i-4,j-4,j,i-4,j,i)}
  let n=p.length/3;ix.push(n-4,n-3,n-2,n-4,n-2,n-1);
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
  group.add(new T.Mesh(g,new T.MeshStandardMaterial({color:mat,side:T.DoubleSide,roughness:.38})))
 }
 hull(color,[[.23,.78,-1.98,1.97],[.56,.92,-2.14,2.15],[.87,.86,-2.03,2.06],[.95,.84,-1.33,1.63]]);
 hull(0x25364c,[[.95,.82,-1.34,1.6],[1.42,.69,-.5,.93]]);
 hull(color,[[1.42,.7,-.51,.97],[1.47,.67,-.46,.93]]);
 block(0x161c29,0,.42,2.108,1.74,.18,.09);block(0xffcf57,0,.59,2.16,.44,.16,.03);
 for(let s of [-1,1]){
  block(0xff2c20,s*.61,.76,2.11,.46,.128,.05);
  block(0xffb071,s*.58,.78,2.142,.36,.034,.012);
  block(0x131e2b,s*.91,1,-.79,.22,.12,.2);
  for(let z of [-1.32,1.32]){
   for(let r of [.32,.18]){
    let o=new T.Mesh(new T.CylinderGeometry(r,r,r>.2?.21:.226,16),new T.MeshBasicMaterial({color:r>.2?0x121421:0x81909c}));
    o.rotation.z=Math.PI/2;o.position.set(.814*s,.32,z);group.add(o)
   }
  }
 }
 let shade=new T.Mesh(new T.PlaneGeometry(1.98,4.26),new T.MeshBasicMaterial({color:0x092134,transparent:true,opacity:.41}));shade.rotation.x=-Math.PI/2;shade.position.y=.025;group.add(shade);
 S.add(group);return group
}
S.add(new T.HemisphereLight(0xffffff,0x8090a0,1.03));let keyLight=new T.DirectionalLight(0xfff4d7,1.33);keyLight.position.set(8,10,4);S.add(keyLight);

// Traffic uses race time, so pausing cannot move the pack or re-award a pass.
let lastD=-1,chain=0,closeCalls=0,passes=0,hits=0,score=0,lastPass=-9,slowUntil=-1;
const flow=[],flags=[];
function resetFlow(){
 lastD=-1;chain=closeCalls=passes=hits=score=0;lastPass=-9;slowUntil=-1;
 for(const f of flow){f.decided=false;f.swerve=0;f.gap=Infinity}
}
function createFlow(){
 const palette=[0xfabe27,0xf24a3e,0x59a6f5,0xf2f1f0,0x29c7b4,0x7d73af,0x394b61],templates=[];
 for(let j=0;j<palette.length;j++){
  const car=sedan(palette[j]);car.visible=false;
  for(const side of [-1,1]){
   const lamp=new T.Mesh(new T.BoxGeometry(.47,.135,.08),new T.MeshBasicMaterial({color:0xfff5c9}));
   lamp.position.set(side*.6,.76,-2.08);car.add(lamp)
  }
  templates.push(car)
 }
 const add=(z,lane,v,j)=>{
  const car=templates[(j+index)%templates.length].clone();S.add(car);
  if(j%4===1)car.scale.y=1.24;
  flow.push({car,z,lane,v})
 };
 const count=plan.density, laneW=width*.74;
 for(let j=0;j<count;j++){
  const z=58+j*(def.len-114)/count;
  add(z*.71+13,[0,laneW,laneW,0,0][(j+index)%5],5.3+(j%3)*.6,j);
 }
 for(let j=0;j<Math.floor(count*.75);j++){
  add(177+j*(def.len*1.65-170)/Math.floor(count*.75),-laneW, -9-(index%4),2*j+3)
 }
 // Checkerboard finish and split markers follow the same road tangent as the vehicles.
 for(const ratio of [.5,1]){
  const gate=new T.Group(),dist=def.start+ratio*def.len,w=width+1.12;
  const box=(x,y,dx,dy,color)=>{
   const o=new T.Mesh(new T.BoxGeometry(dx,dy,.2),new T.MeshBasicMaterial({color}));o.position.set(x,y,0);gate.add(o)
  };
  for(const side of [-1,1])box(side*w,2.1,.19,5.8,0x142638);
  box(0,4.97,w*2+.24,1.05,0x142638);
  const board=document.createElement('canvas');board.width=1024;board.height=112;
  const p=board.getContext('2d');p.fillStyle=ratio===1?'#ff6a0c':'#1564a2';p.fillRect(0,0,1024,112);
  for(let side of [0,800])for(let y=0;y<4;y++)for(let x=0;x<8;x++){p.fillStyle=(x+y)%2?'#fff':'#11192b';p.fillRect(side+28*x,28*y,28,28)}
  p.font='italic 900 74px Arial';p.fillStyle='#fff';p.textAlign='center';p.fillText(ratio===1?'ФИНИШ':'½  •  '+Math.round(def.len/2)+' М',512,83);
  const tex=new T.CanvasTexture(board);tex.encoding=T.sRGBEncoding;
  const face=new T.Mesh(new T.PlaneGeometry(w*2,.93),new T.MeshBasicMaterial({map:tex}));face.position.set(0,4.96,.12);gate.add(face);
  S.add(gate);flags.push({gate,dist})
 }
 resetFlow()
}
function positionItem(car,x,z,reverse){
 if(path){
  car.position.copy(loc(z,x)).applyMatrix4(road.matrixWorld);
  car.rotation.order='YXZ';car.rotation.y=road.rotation.y-angleAt(z+startOffset);
  car.rotation.x=Math.atan2(point(z+startOffset+1).y-point(z+startOffset-1).y,2)
 }else{car.position.set(x,simple?0:groundAt(x,z),-z);car.rotation.set(0,0,0)}
 if(reverse)car.rotateY(Math.PI)
}
function highwayTraffic(d,lat){
 if(!flow.length)createFlow();
 if(!raceTime&&lastD>0)resetFlow();
 for(const {gate,dist} of flags){gate.visible=dist-d<180&&dist-d>-10;if(gate.visible)positionItem(gate,0,dist,false)}
 for(const f of flow){
  const z=f.z+raceTime*f.v,delta=z-d,car=f.car;
  car.visible=delta<151&&delta>-14&&z<N-16&&z>3;
  if(!car.visible)continue;
  const gap=Math.abs(lat-f.lane),limit=window.tcFour?1.84:1.18;
  if(!f.decided&&delta<5&&delta>-2&&d>lastD&&started&&mode==='play'&&!paused){
   f.gap=Math.min(f.gap,gap);
   const hit=gap<limit&&delta<4.3;
   if(hit||delta<.45){
    f.decided=true;
    if(hit){
     hits++;chain=0;slowUntil=raceTime+.88;
     f.swerve=(lat>f.lane?-1:1)*(limit+.55);
     gdFeatures.popup('Контакт · потеря скорости','#ff8065')
    }else{
     const near=f.gap<limit+.95;
     if(f.v>0)passes++;
     if(near)closeCalls++;
     if(near||f.v>0){
      chain=near?(raceTime-lastPass<4?Math.min(4,chain+1):1):0;
      if(near)lastPass=raceTime;
      const bonus=near?(f.v<0?5:3)*chain:1;
      score+=bonus;gdFeatures._internal.F.run.score+=bonus;
      if(near)gdFeatures.popup((f.v<0?'Встречная':'Впритирку')+(chain>1?' ×'+chain:'')+'  +'+bonus,'#79ffe6')
     }
    }
   }
  }
  const x=f.lane+f.swerve*ease((5-delta)/3);
  positionItem(car,x,z,f.v<0)
 }
 lastD=d
}

const cars=full||blackout?[]:[[sedan(0xffac20),N*.225,-width*.8,4.3],[sedan(0x2962ad),N*.43,width*.8,5.3],[sedan(0xc9d3de),N*.595,-width*.8,4.1]];
function traffic(d,lat){
 for(const [car,base,lane,speed] of cars){
  const z=base+trafficTime*speed;
  car.visible=z<N-14&&d-z<14&&Math.min(d,N-d)>20;
  if(!car.visible)continue;
  const slide=ease((37-Math.abs(z-d))/29)*ease((2.75-Math.abs(lat-lane))/1.55);
  const x=lane+Math.sign(lane)*2.2*slide;
  if(path){
    car.position.copy(loc(z,x)).applyMatrix4(road.matrixWorld);
    car.rotation.y=road.rotation.y-angleAt(z+startOffset);
    car.rotation.x=Math.atan2(point(z+startOffset+1).y-point(z+startOffset-1).y,2)
  }else car.position.set(x,groundAt(x,z),-z);
 }
}
const shade=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0x080e18,transparent:true,opacity:.39}));
shade.scale.set(.39,1.04,1);S.add(shade);

const city=new T.PerspectiveCamera(50,2,.15,670),riderView=new T.PerspectiveCamera(50,2,.15,670);
const roadToGame=new T.Matrix4(),bikeToGame=new T.Matrix4(),temp=new T.Matrix4();
let signs;
function renderStage(args,scene,view,d,shift){
 const r=args.renderer,terrain=scene.children[scene.children.length-1];
 const vx=view.position.x,cx=args.camLook.x+args.camera.position.x-args.camPos.x;
 const a=args.camera.aspect, h=view.top-view.bottom, nearGate=full?100:Math.min(d,N-d);
 const onRoad=nearGate>=-21;
 const travel=full?offset:offset*ease((d-26)/29)*ease((N-26-d)/29);
 const orbit=full?1:ease((d-26)/29)*ease((N-26-d)/29);
 const bend=orbit*Math.PI/2;
 const now=performance.now();
 if(fromRear!==(orbit>.5)){fromRear=orbit>.5;flash=now}
 $('flare95').style.opacity=flash>=0&&now-flash<75?.125*Math.sin(Math.PI*(now-flash)/75):0;
 if(!full&&!signs)signs=[roadSigns(false),roadSigns(true)];
 const sign=full?null:d<N/2?signs[0]:signs[1];
 if(nearGate>-17&&nearGate<26)scene.add(sign);
 shore(terrain);
 valleyWeight.value=1-ease((nearGate-8)/16);
 const pos=terrain.position.clone(),wasVisible=terrain.visible;
 const auto=r.autoClear,background=scene.background;
 try{
  if(!onRoad){
   view.position.x=cx;terrain.position.x=shift;
   r.render(scene,view);return
  }
  terrain.visible=nearGate<25;terrain.position.x=shift;view.position.x=cx;
  positionRoad(d);
  const ground=wheelAt(travel,d),pitch=Math.atan2(wheelAt(travel,d+.64)-wheelAt(travel,d-.64),1.28);
  const v=Math.abs(bike.vx/PX_PER_M);
  const lift=ease((nearGate-10)/14);
  const radius=7.05+orbit*(.53+v*.019);
  const targetX=mix(cx-A,d+1.55,orbit),targetY=mix(view.position.y-Y,1.03+pitch*1.5,orbit);
  const raise=mix(targetY+1.17,2.25+orbit*.8,lift);
  city.aspect=a;city.near=Math.max(.16,radius-6.45);city.far=750;
  city.fov=2*Math.atan(mix(h,7.3+v*.02,orbit)*.5/radius)*180/Math.PI;
  city.updateProjectionMatrix();
  city.position.set(travel*.86+Math.cos(bend)*radius,ground+raise,-targetX+Math.sin(bend)*radius);
  city.lookAt(travel*.86,ground+targetY,-targetX);
  city.updateMatrixWorld(true);
  sky.position.copy(city.position);
  if(full)highwayTraffic(d,travel);else traffic(d,travel);
  shade.visible=nearGate>0;shade.material.opacity=.39*ease(nearGate/1.8);shade.position.set(travel+.05,ground+.024,-d);shade.rotation.x=-Math.PI/2+pitch;
  r.render(S,city);
  r.autoClear=false;r.clearDepth();scene.background=null;
  if(nearGate<24){r.render(scene,view);return}
  // Same rig and wheels in both passes. Move the viewpoint into the original physics coordinate system.
  roadToGame.makeTranslation(A+d,Y,0);
  roadToGame.multiply(temp.makeRotationX(-sideSpeed*.05*orbit));
  roadToGame.multiply(temp.makeRotationZ(-pitch));
  roadToGame.multiply(temp.makeRotationY(-Math.PI/2+Math.atan2(sideSpeed,v+1)*orbit));
  roadToGame.multiply(temp.makeTranslation(-travel,-ground,d));
  bikeToGame.multiplyMatrices(roadToGame,city.matrixWorld);
  riderView.copy(city);bikeToGame.decompose(riderView.position,riderView.quaternion,riderView.scale);
  riderView.updateMatrixWorld(true);
  window.tcArcade?.highway(roadToGame,A,N,wheelAt,d,orbit,travel);
  r.render(scene,riderView);
 }finally{
  terrain.visible=wasVisible;terrain.position.copy(pos);view.position.x=vx;
  if(sign?.parent)scene.remove(sign);
  r.autoClear=auto;scene.background=background;
 }
}
function render(args){
 if(!inStage()||mode==='menu')return master(args);
 if(!ready)return true;
 const d=dNow();laneUpdate(d);
 const shift=d<N/2?0:N;
 const camLook=args.camLook.clone();
 camLook.x=camLook.x-shift;
 if(d>=0&&d<N)camLook.x=A+Math.max(-10,Math.min(10,camLook.x-A));
 const ground=x=>args.ground(x+shift);
 return master({...args,camLook,ground,renderer:{capabilities:args.renderer.capabilities,render:(scene,view)=>renderStage(args,scene,view,d,shift)}});
};


// An offline link stays rideable without large downloads or a second game loop.
function plainRoad(){
 simple=true;path=null;road.clear();asphalt.length=0;
 for(const child of [...S.children])if(child.userData.flag!=null)S.remove(child);
 function slab(x,y,z,w,h,l,color){
  const o=new T.Mesh(new T.BoxGeometry(w,h,l),new T.MeshBasicMaterial({color}));
  o.position.set(x,y,z);road.add(o)
 }
 slab(0,-.11,-N/2,17,.22,N+160,night?0x303f55:0x55565b);
 slab(0,-.5,-N/2,800,.15,N+760,sand?0xc58c58:snow?0xc0cede:0x48674e);
 for(let s of [-1,1]){
  slab(s*7.88,.35,-N/2,.25,.7,N+160,0x858a93);
  slab(s*7.16,.008,-N/2,.14,.012,N+155,0xf7b345);
  for(let i=-12;i<N+20;i+=10)slab(s*2.42,.01,-i,.128,.012,4,0xf4f4eb)
 }
}
function release(){
 cancelled=true;
 for(const cancel of [...cancelJobs])cancel();
 flare.style.opacity=0;
 for(const o of patched){
  delete o.userData.at95;
  const m=o.material;if(!m)continue;
  delete m.onBeforeCompile;delete m.customProgramCacheKey;m.needsUpdate=true;
 }
 patched.clear();
 const assets=new Set();
 const collect=o=>{
  if(o.geometry)assets.add(o.geometry);
  if(o.isInstancedMesh)assets.add(o);
  const m=o.material;
  if(m){
   assets.add(m);if(m.map)assets.add(m.map);
   for(const [k,v] of Object.entries(m.uniforms||{}))if(k!=='vista'&&v.value?.isTexture)assets.add(v.value);
  }
 };
 S.traverse(collect);if(signs)signs.forEach(g=>g.traverse(collect));
 for(const a of assets)a.dispose?.()
}
async function prepare(){
 let timer;
 try{
  const limit=new Promise((_,fail)=>{timer=setTimeout(()=>fail(Error('3D timeout')),15000)});
  if(typeof DecompressionStream==='undefined')throw Error('gzip unavailable');
  await Promise.race([env==='ny'?installRoute():routes(),limit]);
  if(!cancelled)paysage();
 }catch(e){
  if(cancelled)return;
  for(const cancel of [...cancelJobs])cancel();
  console.warn('Tilt Crest: using local roadway',e.message);plainRoad()
 }finally{clearTimeout(timer);ready=true}
}
const task=prepare();
return {get stats(){return full?{passes,hits,score,closeCalls}:null},get slowed(){return raceTime>0&&raceTime<slowUntil},plan,render,readSteering,drawSteering,release,task,get ready(){return ready},get fallback(){return simple}}
}
// A tag owns its payload even if the player changes stages while a request is in flight.
window.rideZone=window.mountRoute=(...args)=>document.currentScript?.onPacket?.(...args);
window.firstGasLoading=function(enabled){
 const p=enabled&&mode!=='menu'?currentPlan():null;
 if(active&&active.plan!==p){active.release();active=null}
 if(p&&!active)active=createStage(p);
 const busy=load(enabled);
 if(active&&!active.ready){window.tcMix?.loading(true);return true}
 return busy
};
window.firstGasMaster=args=>active&&active.plan===currentPlan()?active.render(args):master(args);
window.readInput=()=>active?active.readSteering():read();
window.draw=function(){draw();active?.drawSteering()};
window.tcRoads={version:'2.0',get stats(){return active?.stats},get arcadePlan(){return currentPlan()},get route(){return currentPlan()?.label},get ready(){return !!active?.ready}};
if(mode==='menu'&&currentPlan()){gdSim=null;gdCur=null;gdLevelKey='';loadLevel(lvl)}
})();