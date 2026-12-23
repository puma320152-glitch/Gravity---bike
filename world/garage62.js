// Open world • read-only mirror of campaign vehicle meshes, paint, installed parts and crew IK.
window.worldGarage=(()=>{
'use strict';
const T=THREE, mode='play',started=true,tcFrame={compression:[0,0],load:0};
let rcLean=0,swing=0;
const wpos=o=>o?o.getWorldPosition(new T.Vector3()):null;
 const key='tc:career:v1',crew=['Alice','Riley','Zoe','Suzanne'],levels=['Лёгкий','Средний','Сложный'],names=['Первые горы','Пустыня и лёд','Чёрная гравитация','Шоссе'];
 function read(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
const LSg=read;
const CAT = [
  { id: 'moto140', cc: 140, name: 'Мотокросс 140', plus: 'лёгкий и вёрткий', minus: 'самый слабый мотор из мотоциклов', model: 'bike140_mobile', approved: true },
  { id: 'moto175', cc: 175, name: 'Мотокросс 175', plus: 'мощнее и устойчивее', minus: 'на спусках надо раньше тормозить', model: 'bike175_mobile', approved: true },
  { id: 'moto220', cc: 220, name: 'Мотокросс 220', plus: 'самый быстрый в классе MX', minus: 'требует точного газа на трамплинах', model: 'bike220_mobile', approved: true },
  { id:'quad',name:'Lifted ATV',plus:'полный привод и высокий клиренс',minus:'короткая база на прыжках',model:'lift4',approved:true },
  { id: 'trail', name: 'E-Trail', plus: 'лёгкий и тихий', minus: 'скромная скорость на прямой', model: 'evTrail', approved: true },
  { id:'yellow', name:'Yellow Lightning', plus:'быстрый бензиновый байк', minus:'тормози заранее', model:'yellowSport', approved:true },
  { id:'buggy',name:'Rock Bouncer V8',plus:'мощный V8 и длинноходная подвеска',minus:'длинная база на гребнях',model:'rockV8',approved:true },
  { id: 'naked', name: 'NakedEV', plus: 'сильная тяга на подъёме', minus: 'резче реагирует на газ', model: 'evNaked', approved: true },
  { id: 'electric', name: 'Электробайк', plus: 'тихий ход и бодрый старт', minus: 'уступает 220 на прямой', model: 'evConcept', approved: true },
  { id: 'unicycle', name: 'Моноколесо', plus: 'быстрое и очень плавное', minus: 'тормозит плохо', model: 'monowheel_v2', approved: true },
  {id:'solstice',name:'Solstice',plus:'тяга на подъёмах и турбо',minus:'длинный тормозной путь',model:'solstice',approved:true},
  {id:'pulse',name:'Pulse',plus:'плавный электрический разгон',minus:'без турбо',model:'pulse',approved:true},
  {id:'jackal',name:'Jackal',plus:'цепкий на грунте',minus:'меньше скорость на шоссе',model:'jackal',approved:true},
  {id:'helios',name:'Helios',plus:'мощный спортивный мотор',minus:'тяжелее на бездорожье',model:'helios',approved:true},
  {id:'onyx',name:'Onyx',plus:'бронебайк держит прямую',minus:'тяжело менять наклон',model:'onyx',approved:true},
  {id:'ronin',name:'Ronin',plus:'кафе-рейсер легко наклонять',minus:'требует точной посадки',model:'ronin',approved:true},
  {id:'mantis',name:'Mantis',plus:'резкий разгон на шоссе',minus:'короткий ход подвески',model:'mantis',approved:true},
  {id:'vesper',name:'Vesper',plus:'чоппер с плавной тягой',minus:'ниже скорость на прямой',model:'vesper',approved:true},
  {id:'ember',name:'Ember',plus:'турбо с мощной тягой',minus:'тяжелее менять наклон',model:'ember',approved:true},
  {id:'seraph',name:'Seraph',plus:'быстрый и точный спортбайк',minus:'низкий клиренс',model:'seraph',approved:true},
  {id:'kraken',name:'Kraken',plus:'длинный ход подвески',minus:'ниже скорость на прямой',model:'kraken',approved:true},
];
const raw=read('gdv7:vehicle','moto'+read('gdf:class',140)),chosen=({cart:'electric',segway:'naked',bicycle:'trail',bmx:'yellow',escooter:'buggy'})[raw]||raw;
const specials=['yellow','naked','trail','electric'],titles=['Lightning R','Polar AWD','Wild Trail','Ion GT'];
const edition=read('tc:roam:edition',-1);
const rare=Number.isInteger(edition)&&specials[edition]&&read('tc:roam:found'+edition,false)===true;
const car=CAT.find(v=>v.id===(rare?specials[edition]:chosen))||CAT[0],id=car.id,M3={};
  let DRV_ID = LSg('gdv7:driver', 'A'); if (DRV_ID !== 'A' && DRV_ID !== 'B' && DRV_ID !== 'C' && DRV_ID !== 'D') DRV_ID = 'A';
window.gdRC={current:()=>id,pilot:DRV_ID,_models:M3};
window.gdV7={getPose:()=>({monowheel:{cockpit:{swing}}})};
  const PLASTIC = [['Красный', '#9e1a20', 0], ['Белый', '#e4e3de', 0], ['Синий', '#1f4fb5', 3], ['Зелёный', '#2f9a32', 6], ['Жёлтый', '#e8c21a', 9], ['Оранжевый', '#e86a12', 12], ['Чёрный', '#1d1d1f', 18], ['Фиолетовый', '#6a2fb0', 24]];
 const data=Object.assign({results:{},stats:{},paint:0},read(key,{}));
 const paints=[['Заводская','#a3b4ce','#c9d9e9'],['Янтарь','#ff891d','#fff291'],['Полярное сияние','#15efde','#6549ff'],['Чёрное золото','#241c36','#ffd959']];
 paints.push(...PLASTIC.map(([name,c])=>[name,c,c]));
paints.push(...(window.tcPilot135?.rewards||[]).map(([,name,base,glint])=>[name,base,glint]));
 const jobs=new Map(),current=()=>window.gdRC?.current()||'moto140';
 if(!data.liveries){data.liveries={[current()]:{all:data.paint||0}}}
 function job(id){
   if(jobs.has(id))return jobs.get(id);
   const spec={all:0,...data.liveries[id],...(rare&&id===car.id?{all:[1,2,4,3][edition],art:3,ink:5,art2:1,ink2:2,3:1}:{})},u={tcDots:{value:Array.from({length:24},()=>new THREE.Vector3())},tcSize:{value:0},tcDye:{value:new THREE.Color()},tcWing:{value:0},tcInk:{value:new THREE.Color()},tcArt:{value:0},tcTop:{value:0},tcInk2:{value:new THREE.Color()}};
   for(let j=0;j<4;j++){u['tcA'+j]={value:new THREE.Vector4()};u['tcB'+j]={value:new THREE.Color()}}
   function sync(){
    u.tcSize.value=Math.min(24,spec.dabs?.length||0);for(let i=0;i<u.tcSize.value;i++)u.tcDots.value[i].fromArray(spec.dabs[i]);u.tcDye.value.set(paints[spec.brush||4][1]).convertSRGBToLinear();
    u.tcTop.value=spec.art2||0;u.tcInk2.value.set(paints[spec.ink2||4][1]).convertSRGBToLinear();u.tcArt.value=spec.art||0;u.tcInk.value.set(paints[spec.ink||5][1]).convertSRGBToLinear();
    for(let j=0;j<4;j++){
      const i=spec[j]??(j===3?0:spec.all||0);
      const col=paints[i]||paints[0],b=u['tcB'+j].value.set(col[1]).convertSRGBToLinear();
      u['tcA'+j].value.set(b.r,b.g,b.b,i);b.set(col[2]).convertSRGBToLinear()
    }
   }
   sync();const rec={spec,u,sync};jobs.set(id,rec);return rec
 }
 function coat(root,id,studio=false){
  const j=job(id),mx=/^moto/.test(id),quad=id==='quad'||id==='buggy';
  root.traverse(o=>{
    if(!o.isMesh||/rider|chain/i.test(o.name))return;
    for(const m of [o.material].flat()){
     if(!m||!m.color||m.userData.tcLacquer)continue;
     const seat=mx&&/Seat/i.test(m.name),shell=mx&&/Paint/i.test(m.name),tank134=m.name==='M_Paint'&&['ember','seraph','kraken'].includes(id);
     if(studio&&m.isMeshStandardMaterial){
       m.envMapIntensity=seat?.24:shell?1.25:.78;
       if(shell){m.roughness=.245;m.metalness=.26}
       if(/Metal|Chrome|Steel/.test(m.name)){m.metalness=.8;m.roughness=.29}
     }
     if(mx&&!seat&&!shell||id==='unicycle'&&!/armor|paint/i.test(m.name))continue;
     m.userData.tcLacquer=true;
     const compile=m.onBeforeCompile,cache=m.customProgramCacheKey();
     m.onBeforeCompile=function(sh,r){
       compile.call(this,sh,r);
       if(!sh.fragmentShader.includes('#include <color_fragment>'))return;
       Object.assign(sh.uniforms,j.u);
       sh.vertexShader='varying vec3 tcPanel; uniform float tcWing;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       tcPanel=position;
       ${shell?`if(tcWing>.5){
         float front=smoothstep(.43,.81,position.x)*smoothstep(.26,.36,position.y)*(1.-smoothstep(.54,.65,position.y));
         float tail=smoothstep(.41,.76,-position.x)*smoothstep(.26,.36,position.y);
         transformed.x+=(front-tail)*(tcWing>1.5?.109:-.079);
         transformed.y+=(front+tail)*(tcWing>1.5?.051:-.028);
         transformed.z*=1.+(front+tail)*(tcWing>1.5?.36:-.14);
       }`:''}`);
       sh.fragmentShader='varying vec3 tcPanel; uniform vec4 tcA0,tcA1,tcA2,tcA3; uniform vec3 tcB0,tcB1,tcB2,tcB3,tcInk,tcInk2; uniform float tcArt,tcTop; uniform vec3 tcDots[24],tcDye; uniform int tcSize;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       {
         vec3 c=diffuseColor.rgb;
         float peak=max(c.r,max(c.g,c.b)),sat=peak-min(c.r,min(c.g,c.b));
         float x=tcPanel.x*${id==='buggy'?'0.56':'1.0'},y=tcPanel.y;
         vec4 a=tcA0;vec3 b=tcB0;
         if(x>.35||y>.67){a=tcA1;b=tcB1;}else if(x<-.265){a=tcA2;b=tcB2;}
         ${seat?'a=tcA3;b=tcB3;':''}
         float maskInk=${mx||tank134?'1.0':id==='ember'?'max(smoothstep(.025,.13,sat)*smoothstep(.045,.20,peak),smoothstep(.022,.067,peak)*smoothstep(.27,.38,y))':id==='pulse'||id==='onyx'?'max(smoothstep(.015,.083,sat)*smoothstep(.024,.08,peak),smoothstep(.16,.31,peak)*.6)':id==='unicycle'?'smoothstep(.015,.25,peak)':'max(smoothstep(.025,.13,sat)*smoothstep(.045,.20,peak),smoothstep(.075,.26,peak)*smoothstep(.21,.37,y))'};
         float band=fract(dot(tcPanel,vec3(1.9,-1.14,.08)));
         if(a.w>.5){
            vec3 enamel=mix(a.rgb,b,a.w<1.5?smoothstep(.6,.96,band):a.w<2.5?.5+.5*sin(x*5.+y*3.):step(.71,band));
            c=mix(c,enamel*${mx?'1.28':'(.57+.52*peak)'},maskInk);
         }
         for(int layer=0;layer<2;layer++){float styleId=layer==0?tcArt:tcTop;if(styleId>.5${seat?' && false':''}){
           float u=x-.58*y,v=y+.14*x;
           float d=abs(fract(4.*v+.37*fract(3.2*u))-.5);
           float ink=1.-smoothstep(.083,.11,d);
           if(styleId>1.5){float stripe=abs(fract(3.9*u)-.5);ink=1.-smoothstep(.125,.14,stripe)+1.-smoothstep(.025,.04,abs(stripe-.23));}
           if(styleId>2.5){float wave=v*27.+2.*sin(10.*x+v*8.)+.7*sin(32.*x+v*15.);ink=smoothstep(.0,.06,sin(wave)*.19+.16*cos(13.*v-3.*x)+x*.33-.035);}
           c=mix(c,layer==0?tcInk:tcInk2,ink*maskInk);}
         }
         for(int j=0;j<24;j++){if(j>=tcSize)break;float d=distance(tcPanel,tcDots[j]);c=mix(c,tcDye,(1.-smoothstep(.038,.048,d))*maskInk);}
         diffuseColor.rgb=c;
       }`)
     };m.customProgramCacheKey=()=>cache+'/tc-lacquer-'+id+(seat?'seat':tank134?'tank':'');m.needsUpdate=true
    }
   })
 }
window.tcClub={paints,job,coat};
const tcKit=(()=>{
 const T=THREE,live=new Map(),memory=new Map();
 const key=id=>'tc:parts:1:'+id,mono=id=>id==='unicycle',wide=id=>id==='quad'||id==='buggy';
 function options(id){
   let bug=id==='buggy',quad=id==='quad',e=['trail','naked','electric','pulse'].includes(id);
   return mono(id)?[['Обод','Сталь','Лазурь'],['Щиток','Ралли','Спорт'],['Кожух','Графит','Медь'],['Подножки','Сталь','Золото']]:
   [['Диски','Пять лучей','Турбина'],['Шины','Шоссе','Грунт'],[bug?'Арки':'Крылья','Спорт','Ралли'],[bug?'Крыша':quad?'Багажник':e?'Батарея':'Бак','Компакт','Туринг'],[bug?'Бампер':quad?'Дуги':'Вилка','Титан','Золото']]
 }
 function read(id){
  if(!memory.has(id)){let a;try{a=JSON.parse(localStorage.getItem(key(id)))}catch{}
   memory.set(id,options(id).map((_,i)=>[1,2].includes(a?.[i])?a[i]:0))}
  return [...memory.get(id)]
 }
 function apply(id,spec,save=false){
  if(save){memory.set(id,[...spec]);try{localStorage.setItem(key(id),JSON.stringify(spec))}catch{}window.tcPaint=(window.tcPaint||0)+1}
  for(const render of live.get(id)||[])render(spec)
 }
 function mount(root,id){
  if(!id||root.userData.tcBuilt)return;root.userData.tcBuilt=true;
  const bug=id==='buggy',quad=id==='quad',four=wide(id),mx=/^moto/.test(id),one=mono(id),L=bug?1.18:quad?.74:.64;
  const rad=bug?.421:quad?.444:id==='moto140'?.286:mx?.275:.289;
  const anchor=name=>root.getObjectByName(name),mounts=[],mat=new Map(),shape=new Map();
  function material(c){if(!mat.has(c))mat.set(c,new T.MeshStandardMaterial({color:c,metalness:.56,roughness:.26,side:T.DoubleSide}));return mat.get(c)}
  function geo(k,make){if(!shape.has(k))shape.set(k,make());return shape.get(k)}
  function add(parent,geometry,color,x=0,y=0,z=0){
   const m=new T.Mesh(geometry,material(color));m.position.set(x,y,z);m.castShadow=true;m.frustumCulled=false;parent.add(m);return m
  }
  function box(p,c,x,y,z,w,h,d,r=0){let m=add(p,geo('box',()=>new T.BoxGeometry()),c,x,y,z);m.scale.set(w,h,d);m.rotation.z=r;return m}
  function ring(p,c,r,t,z=0){let m=add(p,geo('r'+r+':'+t,()=>new T.TorusGeometry(r,t,6,48)),c,0,0,z);return m}
  function pipe(p,c,a,b,r){const v=new T.Vector3(...a),w=new T.Vector3(...b),m=add(p,geo('pipe',()=>new T.CylinderGeometry(1,1,1,10)),c);
   m.position.lerpVectors(v,w,.5);m.scale.set(r,v.distanceTo(w),r);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),w.sub(v).normalize())}
  const steel=0xb0c5d4,black=0x171d29,gold=0xff9217,blue=0x00caff;
  function attach(parent,mxWheel=false){const p=new T.Group();parent.add(p);if(mxWheel)p.rotation.x=Math.PI/2;mounts.push(p);return p}
  // Batch rigid trim per moving assembly, retaining independent wheel pivots.
  const finish=new T.MeshStandardMaterial({vertexColors:true,metalness:.49,roughness:.3,side:T.DoubleSide});
  function batch(group){
    if(group.children.length<2)return;
    const pos=[],norm=[],col=[],index=[],v=new T.Vector3(),n=new T.Matrix3();
    for(const m of group.children){
      const g=m.geometry,start=pos.length/3;m.updateMatrix();n.getNormalMatrix(m.matrix);
      const a=g.attributes;
      for(let i=0;i<a.position.count;i++){
       v.fromBufferAttribute(a.position,i).applyMatrix4(m.matrix).toArray(pos,pos.length);
       v.fromBufferAttribute(a.normal,i).applyNormalMatrix(n).toArray(norm,norm.length);
       m.material.color.toArray(col,col.length)
      }
      if(g.index)for(const idx of g.index.array)index.push(start+idx);
      else for(let i=0;i<a.position.count;i++)index.push(start+i)
    }
    const mesh=new T.BufferGeometry();for(const [key,buffer] of [['position',pos],['normal',norm],['color',col]])mesh.setAttribute(key,new T.Float32BufferAttribute(buffer,3));mesh.setIndex(index);
    group.clear();const part=new T.Mesh(mesh,finish);part.castShadow=true;part.frustumCulled=false;group.add(part);group.userData.batch=mesh
  }
  function build(a){
   for(const m of mounts){m.userData.batch?.dispose();m.parent?.remove(m)}mounts.length=0;
   if(mx&&window.tcClub)window.tcClub.job(id).u.tcWing.value=a[2];const part135=k=>window.tcStore135?.get(id,k),rim135=part135('rim'),spoke135=part135('spoke'),hub135=part135('hub'),line135=part135('line'),guard135=part135('guard');
   if(!a.some(Boolean)&&!(rim135||spoke135||hub135||line135||guard135))return;
   const body=attach(one?anchor('cockpit')||root:root);
   if(one){
    if(a[0]){let rim=attach(anchor('ring')||root);for(const s of [-1,1])ring(rim,a[0]===1?steel:blue,.813,.019,s*.161)}
    if(a[1])box(body,a[1]===1?gold:blue,.384,.012,0,.052,a[1]===1?.32:.22,.38,-.38);
    for(let s of [-1,1]){
     if(a[2])pipe(body,a[2]===1?black:0xef6023,[-.39,-.32,s*.21],[.38,-.47,s*.21],.041);
     if(a[3])box(body,a[3]===1?steel:gold,.38,-.45,s*.24,.26,.032,.17)
    }
    return
   }
   for(const sign of [-1,1]){
    const pivot=anchor(mx?(sign>0?'wheel_F':'wheel_R'):four?(sign>0?'fourFront':'fourRear'):(sign>0?'evFront':'evRear'));
    if(!pivot)continue;
    // Separate profiles for the front and rear shoulders and the taller chopper rotor.
    const width131=window.tcMoto131?.has(id)?pivot.geometry?.userData.section114?.[2]?.[1]:0;
    const wide132=width131&&['onyx','ronin','mantis','vesper','ember','seraph','kraken'].includes(id);
    const wall132=id==='kraken'?width131-.003:wide132&&id==='vesper'&&sign<0?width131-.005:width131;
    if(a[0]||a[1]||rim135||line135||spoke135||hub135)for(const side of [-1,1]){
     const rotor=four?pivot.children.find(o=>o.isGroup&&o.position.z*side>0):pivot;
     if(!rotor)continue;
     // The stock wheel covers sit proud of the tyre wall on the turbine and hubless rims.
     const offset132=id==='ember'?.028:id==='seraph'&&sign>0?.033:id==='kraken'?.016:id==='vesper'?.018:id==='onyx'?.004:id==='mantis'&&sign>0?.009:wide132?.002:0;
     const face131=width131?width131+(id==='solstice'?.015:id==='pulse'?.011:offset132):.068;
     const p=attach(rotor,mx),z=four?.177:side*face131,R=rad*(four?.445:.68),s=four?1:side;
     const face135=z+s*.016;
     if(rim135)ring(p,rim135.base,R*.96,.009,face135);
     if(line135)ring(p,line135.base,rad*(four?.80:.817),.005,z+s*.002);
     if(hub135){
       ring(p,hub135.base,R*.23,.012,face135+s*.007);
       const cap=geo('hub135'+R,()=>new T.CylinderGeometry(R*.185,R*.185,.016,8).rotateX(Math.PI/2));
       add(p,cap,hub135.trim,0,0,face135+s*.008)
     }
     if(spoke135){
       const N=spoke135.n+2;
       for(let i=0;i<N;i++){
         const t=i*Math.PI*2/N,rt=R*.95;
         for(const skew of [-.18,.18])pipe(p,spoke135.base,[R*.18*Math.cos(t),R*.18*Math.sin(t),face135],[rt*Math.cos(t+skew),rt*Math.sin(t+skew),face135],.0055)
       }
     }
     if(a[0]){
      const color=a[0]===1?steel:gold,N=a[0]===1?5:10;
      ring(p,color,R,.012,z);
      add(p,geo('cap'+R,()=>new T.CylinderGeometry(R*.96,R*.96,.006,40).rotateX(Math.PI/2)),black,0,0,z-.01*s);
      for(let i=0;i<N;i++){
       const t=i*Math.PI*2/N;box(p,color,.53*R*Math.cos(t),.53*R*Math.sin(t),z,R*.92,R*(N===5?.18:.105),.013,t+(N===5?0:.29))
      }
      ring(p,black,R*.21,.015,z+.009*s)
     }
     if(a[1]){if(a[1]===2)for(let t=0;t<32;t++){const angle=t*Math.PI/16;box(p,0x1a1b20,rad*.959*Math.cos(angle),rad*.959*Math.sin(angle),s*(four?.109:wide132?width131*.39:.037),rad*.082,rad*.126,four?.123:wide132?width131*.68:.057,angle+.19*s)}ring(p,a[1]===1?0xfff6dd:gold,rad*(four?.68:id==='kraken'?.765:.825),.007,four?.183:side*(wall132?wall132+.002:.076))}
    }
    if(a[2]&&!mx){
     const r=rad+(four?.105:.095),arc=a[2]===1?1.39:2.04,half132=four?.205:wide132?width131+.011:.0825;
     for(let z of four?[-.81,.81]:[0]){
      const c=a[2]===1?black:0xff4924;
      let m=add(body,geo('f'+arc+'/'+half132,()=>new T.CylinderGeometry(r,r,half132*2,28,1,true,-arc/2,arc)),c,sign*L,0,z);m.rotation.x=-Math.PI/2;
      for(const edge of [-1,1]){const strip=add(body,geo('s'+arc,()=>new T.TorusGeometry(r,.008,5,24,arc)),a[2]===1?steel:black,sign*L,0,z+edge*half132);strip.rotation.z=(Math.PI-arc)/2}
      if(four)pipe(body,black,[sign*L,.36,z*.6],[sign*L,r,z],.035);
      else pipe(body,black,[sign*.39,.29,0],[sign*.53,r-.018,0],.019)
     }
    }
   }
   const tall=id==='trail',h=tall?.74:id==='yellow'||id==='solstice'||id==='helios'?.48:id==='pulse'||id==='vesper'?.43:id==='onyx'?.46:id==='ronin'?.57:id==='mantis'?.54:id==='ember'?.535:mx?.495:.55;
   if(a[3]){
    const touring=a[3]===2,accent=touring?gold:steel;
    if(bug||quad){const y=bug?1.47:.83,x=bug?-.12:-.73,w=bug?1.43:.58;
     box(body,black,x,y,0,w,.062,1.14);
     for(const side of [-1,1])box(body,accent,x,y+.03,side*.56,w,.047,.047);
     if(touring)for(let i=-2;i<=2;i++)box(body,accent,x+i*w/5,y+.094,0,.04,.055,1.14)
    }else{
     const profile=touring?.19:.157;
     const shape=geo('tank'+profile,()=>{
       const g=new T.SphereGeometry(1,32,20),v=g.attributes.position;
       for(let i=0;i<v.count;i++){
         let x=v.getX(i),y=v.getY(i),z=v.getZ(i);
         const round=t=>Math.sign(t)*Math.pow(Math.abs(t),.77);
         v.setXYZ(i,.127+round(x)*(touring?.188:.164),h-.011+round(y)*(touring?.127:.096)+x*.038,round(z)*profile*(1+.13*x));
       }
       g.computeVertexNormals();return g
     });
     const skin=material(touring?0x3e5163:0x263249);skin.name='M_Paint';
     const panel=attach(root);
     const tank=new T.Mesh(shape,skin);tank.castShadow=true;panel.add(tank);
     window.tcClub?.coat(panel,id);
     for(let s of [-1,1]){
       const z=s*profile;
       pipe(body,accent,[.065,h-.037,z*.95],[.178,h-.012,z*1.023],.008);
       pipe(body,steel,[.18,h-.012,z*1.023],[.214,h-.016,z*.97],.006)
     }
     if(!['electric','trail','naked','pulse'].includes(id)){
       const y=h+(touring?.126:.096);
       pipe(body,steel,[.149,y-.033,0],[.149,y,0],.037);
       pipe(body,black,[.149,y,0],[.149,y+.004,0],.025)
     }

    }
   }
   if(guard135){
     if(four){
       for(const h of [.13,.185])pipe(body,guard135.base,[L+.327,h,-.51],[L+.327,h,.51],.028);
       for(const z of [-.41,.41])pipe(body,guard135.trim,[L-.15,.31,z],[L+.331,.14,z],.025)
     }else for(const s of [-1,1]){
       const z=s*(id==='kraken'?.165:id==='ember'||id==='seraph'?.134:.108);
       const top=tall?.845:id==='kraken'?.65:mx?.683:.6;
       const pt=u=>[.579-.214*u,.145+(top-.145)*u,z];
       pipe(body,guard135.base,pt(.24),pt(.78),.035);
       for(const u of [.25,.32,.74])pipe(body,guard135.trim,pt(u),pt(u+.036),.036)
     }
   }
   if(a[4]){
    const c=a[4]===1?steel:gold;
    if(four){for(let s of [-1,1])pipe(body,c,[L-.28,.36,s*.55],[L+.33,.12,s*.5],.043);
     pipe(body,c,[L+.33,.12,-.54],[L+.33,.12,.54],.054);
    }else for(let s of [-1,1]){
     const z=s*(id==='kraken'?.165:id==='ember'||id==='seraph'?.134:.108),top=tall?.845:id==='kraken'?.65:mx?.683:.6;
     pipe(body,c,[.579,.145,z],[.365,top,z],.031);
     pipe(body,black,[.511,.145+(top-.145)*.32,z],[.492,.145+(top-.145)*.405,z],.036)
    }
   }
  }
  if(!live.has(id))live.set(id,[]);
  const update=a=>{build(a);mounts.forEach(batch)};live.get(id).push(update);update(read(id))
 }
 window.addEventListener('tcLoadout135',e=>{const id=e.detail.id;apply(id,read(id))});
 return {read,apply,mount,options}
})();

const tcPit=(()=>{
 const cache=new Map(),key=id=>'tilt:setup1:'+id;
 function get(id){
  if(!cache.has(id)){
   let raw=null;try{raw=JSON.parse(localStorage.getItem(key(id)))}catch{}
   const read=k=>Math.min(1,Math.max(-1,Number(raw?.[k])||0));
   cache.set(id,{engine:read('engine'),spring:read('spring'),bias:read('bias'),brake:read('brake'),damping:read('damping'),pressure:read('pressure')})
  }
  return {...cache.get(id)}
 }
 function put(id,value){
  cache.set(id,{...value});
  try{localStorage.setItem(key(id),JSON.stringify(value));return true}catch{return false}
 }
 return {get,put}
})();
  const UPG_KEY = 'gdv8:upg', UPG_MAX = 5, UPG_PRICES = [100, 200, 350, 550, 800];
  function upgLv() {
    const u = LSg(UPG_KEY, {}) || {}, f = k => Math.max(0, Math.min(UPG_MAX, Math.floor(+u[k]) || 0));
    return { engine: f('engine'), susp: f('susp'),brakes:f('brakes'),tires:f('tires') };
  }
const BIKE140 = { WHEEL_R_PHYS: 0.32, WHEEL_R_VIS: 0.286, HUB_OFFSET: 0.034, VR_UNITS: 14.3, K_UNITS: 1.7, WHEELBASE: 1.28 };
function createBike140Driver(THREE, root, opt = {}) {
  const N = n => root.getObjectByName(n);
  const B = {}; ['wheel_F', 'wheel_R', 'sprocket_F', 'steer', 'fork_slide', 'swingarm', 'shock_top', 'shock_bot', 'shock_spring'].forEach(n => {
    const o = N(n); B[n] = { o, q: o.quaternion.clone(), p: o.position.clone(), s: o.scale.clone() }; });
  const Y = new THREE.Vector3(0, 1, 0), qa = new THREE.Quaternion(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), m4 = new THREE.Matrix4();
  // геометрия привязки (из bike140_stats.json)
  // ось маятника и задняя ось берутся из узлов модели в покое (в пространстве корня), можно переопределить opt.pivot / opt.axleR
  root.updateMatrixWorld(true); const rootInv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const PIV = opt.pivot ? new THREE.Vector3(...opt.pivot) : N('swingarm').getWorldPosition(new THREE.Vector3()).applyMatrix4(rootInv);
  const AXR = opt.axleR ? new THREE.Vector3(...opt.axleR) : N('wheel_R').getWorldPosition(new THREE.Vector3()).applyMatrix4(rootInv);
  const L = Math.hypot(AXR.x - PIV.x, AXR.y - PIV.y), b0 = Math.atan2(AXR.y - PIV.y, AXR.x - PIV.x);
  const TEETH = opt.teeth || [13, 48], TRAVEL = opt.travel || 0.30;
  const restShock = () => { root.updateMatrixWorld(true); return N('shock_top').getWorldPosition(v1).distanceTo(N('shock_bot').getWorldPosition(v2)); };
  const shockRest = restShock();
  // повернуть кость так, чтобы её локальная +Y (ось кости) смотрела в мировую точку target
  function aimY(b, target) {
    const o = b.o; o.quaternion.copy(b.q); o.updateMatrixWorld(true);
    const par = o.parent; m4.copy(par.matrixWorld).invert();
    const cur = v1.copy(Y).applyQuaternion(b.q);                      // ось кости в покое (в пространстве родителя)
    const want = v2.copy(target).applyMatrix4(m4).sub(o.position).normalize();
    o.quaternion.copy(qa.setFromUnitVectors(cur, want).multiply(b.q));
  }
  // угол маятника (рад, вокруг локальной Y кости swingarm), поднимающий ось заднего колеса на rise м
  function swingAngle(rise) {
    const y = Math.max(-L, Math.min(L, AXR.y - PIV.y + rise)); const b = Math.PI - Math.asin(y / L);
    let d = b - b0; d = ((d + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; return d;
  }
  return {
    swingAngle,
    // spin — угол качения колёс, рад (вперёд > 0); travelF/travelR — ход 0…0.30 м; steer — рад (влево > 0)
    set({ spin = 0, spinR = spin, travelF = 0, travelR = 0, steer = 0 } = {}) {
      travelF = Math.max(0, Math.min(TRAVEL, travelF)); travelR = Math.max(0, Math.min(TRAVEL, travelR));
      B.wheel_F.o.quaternion.copy(B.wheel_F.q).multiply(qa.setFromAxisAngle(Y, -spin));
      B.wheel_R.o.quaternion.copy(B.wheel_R.q).multiply(qa.setFromAxisAngle(Y, -spinR));
      B.sprocket_F.o.quaternion.copy(B.sprocket_F.q).multiply(qa.setFromAxisAngle(Y, -spinR * TEETH[1] / TEETH[0]));
      B.steer.o.quaternion.copy(B.steer.q).multiply(qa.setFromAxisAngle(Y, steer));
      B.fork_slide.o.position.copy(B.fork_slide.p).addScaledVector(Y, travelF);        // вдоль оси колонки (локальная Y руля)
      B.swingarm.o.quaternion.copy(B.swingarm.q).multiply(qa.setFromAxisAngle(Y, swingAngle(travelR)));
      root.updateMatrixWorld(true);
      const top = N('shock_top').getWorldPosition(new THREE.Vector3()), bot = N('shock_bot').getWorldPosition(new THREE.Vector3());
      aimY(B.shock_top, bot); aimY(B.shock_bot, top);
      B.shock_spring.o.scale.set(1, top.distanceTo(bot) / shockRest, 1);
    },
    // прокрутка цепи: материал M_Chain (map клонировать один раз: chainMat.map = chainMat.map.clone())
    chainOffset(spin) { return -spin * (opt.sprocketR || 0.09081) * (opt.chainUPerM || 2.27608); },
  };
}


// Прямое управление узлами bike220.glb из игры (Three.js r149), без клипов. Подключение: см. README.md.
// Все величины — в метрах/радианах модели (+X вперёд, +Y вверх, +Z — правый борт).
// 220: видимые колёса меньше физического и разные, как на фото: переднее 21" — 0.275 м (13.75 ед.), заднее 18" — 0.264 м (13.2 ед.).
// Физика (GDPhysics) не меняется: радиус колеса 0.32 м (WHEEL_R = 16 ед.). Вся модель опускается на HUB_OFFSET (= сдвиг переднего колеса 0.045 м),
// заднее колесо дополнительно опускается маятником на REAR_DROOP = 0.011 м (travelR отрицательный, драйвер это допускает до −0.02 м).
const BIKE220 = { WHEEL_R_PHYS: 0.32, WHEEL_R_VIS_F: 0.275, WHEEL_R_VIS_R: 0.264, HUB_OFFSET: 0.045, HUB_OFFSET_F: 0.045, HUB_OFFSET_R: 0.056, REAR_DROOP: 0.011,
                  VR_UNITS_F: 13.75, VR_UNITS_R: 13.2, K_UNITS_F: 2.25, K_UNITS_R: 2.8, WHEELBASE: 1.28 };
function createBike220Driver(THREE, root, opt = {}) {
  const N = n => root.getObjectByName(n);
  const B = {}; ['wheel_F', 'wheel_R', 'sprocket_F', 'steer', 'fork_slide', 'swingarm', 'shock_top', 'shock_bot', 'shock_spring'].forEach(n => {
    const o = N(n); B[n] = { o, q: o.quaternion.clone(), p: o.position.clone(), s: o.scale.clone() }; });
  const Y = new THREE.Vector3(0, 1, 0), qa = new THREE.Quaternion(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), m4 = new THREE.Matrix4();
  // геометрия привязки (из bike220_stats.json)
  // ось маятника и задняя ось берутся из узлов модели в покое (в пространстве корня), можно переопределить opt.pivot / opt.axleR
  root.updateMatrixWorld(true); const rootInv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const PIV = opt.pivot ? new THREE.Vector3(...opt.pivot) : N('swingarm').getWorldPosition(new THREE.Vector3()).applyMatrix4(rootInv);
  const AXR = opt.axleR ? new THREE.Vector3(...opt.axleR) : N('wheel_R').getWorldPosition(new THREE.Vector3()).applyMatrix4(rootInv);
  const L = Math.hypot(AXR.x - PIV.x, AXR.y - PIV.y), b0 = Math.atan2(AXR.y - PIV.y, AXR.x - PIV.x);
  const TEETH = opt.teeth || [15, 45], TRAVEL = opt.travel || 0.30;
  const restShock = () => { root.updateMatrixWorld(true); return N('shock_top').getWorldPosition(v1).distanceTo(N('shock_bot').getWorldPosition(v2)); };
  const shockRest = restShock();
  // повернуть кость так, чтобы её локальная +Y (ось кости) смотрела в мировую точку target
  function aimY(b, target) {
    const o = b.o; o.quaternion.copy(b.q); o.updateMatrixWorld(true);
    const par = o.parent; m4.copy(par.matrixWorld).invert();
    const cur = v1.copy(Y).applyQuaternion(b.q);                      // ось кости в покое (в пространстве родителя)
    const want = v2.copy(target).applyMatrix4(m4).sub(o.position).normalize();
    o.quaternion.copy(qa.setFromUnitVectors(cur, want).multiply(b.q));
  }
  // угол маятника (рад, вокруг локальной Y кости swingarm), поднимающий ось заднего колеса на rise м
  function swingAngle(rise) {
    const y = Math.max(-L, Math.min(L, AXR.y - PIV.y + rise)); const b = Math.PI - Math.asin(y / L);
    let d = b - b0; d = ((d + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; return d;
  }
  return {
    swingAngle,
    // spin — угол качения переднего колеса, рад (вперёд > 0); spinR — заднего (по умолчанию spin · 0.275/0.264);
    // travelF — ход 0…0.30 м; travelR — −0.02…0.30 м (отрицательный = маятник ниже покоя, для REAR_DROOP); steer — рад (влево > 0)
    set({ spin = 0, spinR, travelF = 0, travelR = 0, steer = 0 } = {}) {
      if (spinR === undefined) spinR = spin * BIKE220.WHEEL_R_VIS_F / BIKE220.WHEEL_R_VIS_R;
      travelF = Math.max(0, Math.min(TRAVEL, travelF)); travelR = Math.max(-0.02, Math.min(TRAVEL, travelR));
      B.wheel_F.o.quaternion.copy(B.wheel_F.q).multiply(qa.setFromAxisAngle(Y, -spin));
      B.wheel_R.o.quaternion.copy(B.wheel_R.q).multiply(qa.setFromAxisAngle(Y, -spinR));
      B.sprocket_F.o.quaternion.copy(B.sprocket_F.q).multiply(qa.setFromAxisAngle(Y, -spinR * TEETH[1] / TEETH[0]));
      B.steer.o.quaternion.copy(B.steer.q).multiply(qa.setFromAxisAngle(Y, steer));
      B.fork_slide.o.position.copy(B.fork_slide.p).addScaledVector(Y, travelF);        // вдоль оси колонки (локальная Y руля)
      B.swingarm.o.quaternion.copy(B.swingarm.q).multiply(qa.setFromAxisAngle(Y, swingAngle(travelR)));
      root.updateMatrixWorld(true);
      const top = N('shock_top').getWorldPosition(new THREE.Vector3()), bot = N('shock_bot').getWorldPosition(new THREE.Vector3());
      aimY(B.shock_top, bot); aimY(B.shock_bot, top);
      B.shock_spring.o.scale.set(1, top.distanceTo(bot) / shockRest, 1);
    },
    // прокрутка цепи: материал M_Chain (map клонировать один раз: chainMat.map = chainMat.map.clone())
    chainOffset(spinR) { return -spinR * (opt.sprocketR || 0.07887) * (opt.chainUPerM || 2.62057); },
  };
}


// Прямое управление узлами bike175.glb из игры (Three.js r149), без клипов. Подключение: см. README.md.
// Все величины — в метрах/радианах модели (+X вперёд, +Y вверх, +Z — правый борт).
// 175: видимое колесо меньше физического. Физика (GDPhysics, встроена в v6_1/index_3d.html) не меняется: радиус колеса 0.32 м (WHEEL_R = 16 ед.),
// модель рисует колесо 0.275 м (13.75 ед.). Ступицы/модель опускаются на HUB_OFFSET вдоль нормали земли — как hubW() с VR3.
const BIKE175 = { WHEEL_R_PHYS: 0.32, WHEEL_R_VIS: 0.275, HUB_OFFSET: 0.045, VR_UNITS: 13.75, K_UNITS: 2.25, WHEELBASE: 1.28 };
function createBike175Driver(THREE, root, opt = {}) {
  const N = n => root.getObjectByName(n);
  const B = {}; ['wheel_F', 'wheel_R', 'sprocket_F', 'steer', 'fork_slide', 'swingarm', 'shock_top', 'shock_bot', 'shock_spring'].forEach(n => {
    const o = N(n); B[n] = { o, q: o.quaternion.clone(), p: o.position.clone(), s: o.scale.clone() }; });
  const Y = new THREE.Vector3(0, 1, 0), qa = new THREE.Quaternion(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), m4 = new THREE.Matrix4();
  // геометрия привязки (из bike175_stats.json)
  // ось маятника и задняя ось берутся из узлов модели в покое (в пространстве корня), можно переопределить opt.pivot / opt.axleR
  root.updateMatrixWorld(true); const rootInv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const PIV = opt.pivot ? new THREE.Vector3(...opt.pivot) : N('swingarm').getWorldPosition(new THREE.Vector3()).applyMatrix4(rootInv);
  const AXR = opt.axleR ? new THREE.Vector3(...opt.axleR) : N('wheel_R').getWorldPosition(new THREE.Vector3()).applyMatrix4(rootInv);
  const L = Math.hypot(AXR.x - PIV.x, AXR.y - PIV.y), b0 = Math.atan2(AXR.y - PIV.y, AXR.x - PIV.x);
  const TEETH = opt.teeth || [15, 45], TRAVEL = opt.travel || 0.30;
  const restShock = () => { root.updateMatrixWorld(true); return N('shock_top').getWorldPosition(v1).distanceTo(N('shock_bot').getWorldPosition(v2)); };
  const shockRest = restShock();
  // повернуть кость так, чтобы её локальная +Y (ось кости) смотрела в мировую точку target
  function aimY(b, target) {
    const o = b.o; o.quaternion.copy(b.q); o.updateMatrixWorld(true);
    const par = o.parent; m4.copy(par.matrixWorld).invert();
    const cur = v1.copy(Y).applyQuaternion(b.q);                      // ось кости в покое (в пространстве родителя)
    const want = v2.copy(target).applyMatrix4(m4).sub(o.position).normalize();
    o.quaternion.copy(qa.setFromUnitVectors(cur, want).multiply(b.q));
  }
  // угол маятника (рад, вокруг локальной Y кости swingarm), поднимающий ось заднего колеса на rise м
  function swingAngle(rise) {
    const y = Math.max(-L, Math.min(L, AXR.y - PIV.y + rise)); const b = Math.PI - Math.asin(y / L);
    let d = b - b0; d = ((d + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; return d;
  }
  return {
    swingAngle,
    // spin — угол качения колёс, рад (вперёд > 0); travelF/travelR — ход 0…0.30 м; steer — рад (влево > 0)
    set({ spin = 0, spinR = spin, travelF = 0, travelR = 0, steer = 0 } = {}) {
      travelF = Math.max(0, Math.min(TRAVEL, travelF)); travelR = Math.max(0, Math.min(TRAVEL, travelR));
      B.wheel_F.o.quaternion.copy(B.wheel_F.q).multiply(qa.setFromAxisAngle(Y, -spin));
      B.wheel_R.o.quaternion.copy(B.wheel_R.q).multiply(qa.setFromAxisAngle(Y, -spinR));
      B.sprocket_F.o.quaternion.copy(B.sprocket_F.q).multiply(qa.setFromAxisAngle(Y, -spinR * TEETH[1] / TEETH[0]));
      B.steer.o.quaternion.copy(B.steer.q).multiply(qa.setFromAxisAngle(Y, steer));
      B.fork_slide.o.position.copy(B.fork_slide.p).addScaledVector(Y, travelF);        // вдоль оси колонки (локальная Y руля)
      B.swingarm.o.quaternion.copy(B.swingarm.q).multiply(qa.setFromAxisAngle(Y, swingAngle(travelR)));
      root.updateMatrixWorld(true);
      const top = N('shock_top').getWorldPosition(new THREE.Vector3()), bot = N('shock_bot').getWorldPosition(new THREE.Vector3());
      aimY(B.shock_top, bot); aimY(B.shock_bot, top);
      B.shock_spring.o.scale.set(1, top.distanceTo(bot) / shockRest, 1);
    },
    // прокрутка цепи: материал M_Chain (map клонировать один раз: chainMat.map = chainMat.map.clone())
    chainOffset(spin) { return -spin * (opt.sprocketR || 0.09081) * (opt.chainUPerM || 2.27608); },
  };
}
  const partsByModel={};
// Mobile chassis kits adapted from the supplied Lifted ATV and Rock Bouncer by UnforgettableName.
// https://sketchfab.com/3d-models/rock-crawler-rock-bouncer-off-road-buggy-13ea501d3e724b589d1cfbeefa0dc4bf
const tc4Cache=new Map();
async function makeFour(model){
 const T=THREE,B=model==='rockV8',L=B?1.18:.74,R=B?.421:.444,Z=B?.81:.825;
 if(!tc4Cache.has(model)){
  const p=(async()=>{
   const r=await fetch(B?'../buggy.dat':'../atv.dat');
   if(!r.ok)throw Error(model);
   const buf=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
   let at=0;
   const palette=[0x191d25,0x1e2731,0x5c6980,B?0xff4916:0x00bbaa,B?0xffbd13:0xf8e02d,0xc1cddd,0xff5420,0xc9faff,B?0x22c0ff:0xff6134,0x393f49,0x11151d].map(c=>new T.Color(c));
   return [0,1].map(k=>{
    const v=new DataView(buf,at),nv=v.getUint32(0,true),ni=v.getUint32(4,true);at+=8;
    const a=new Int16Array(buf,at,nv*4),g=new T.BufferGeometry(),xyz=new Float32Array(nv*3),rgb=new Float32Array(nv*3);at+=nv*8;
    for(let i=0;i<nv;i++){
     for(let j=0;j<3;j++)xyz[3*i+j]=a[4*i+j]/10000;
     palette[a[4*i+3]].toArray(rgb,3*i)
    }
    g.setAttribute('position',new T.BufferAttribute(xyz,3));g.setAttribute('color',new T.BufferAttribute(rgb,3));
    g.setIndex(new T.BufferAttribute(new Uint16Array(buf,at,ni),1));at+=ni*2;g.computeVertexNormals();return g
   })
  })();tc4Cache.set(model,p);p.catch(()=>tc4Cache.delete(model))
 }
 const root=new T.Group(),box=new T.BoxGeometry(),colors={};
 function add(p,g,m,x=0,y=0,z=0,name=''){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);o.name=name;p.add(o);return o
 }
 function mat(c,glow=false){
  return colors[c]||(colors[c]=glow?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,metalness:.32,roughness:.38}))
 }
 function bar(p,x,y,z,w,h,d,c,glow=false){
  const o=add(p,box,mat(c,glow),x,y,z);o.scale.set(w,h,d);return o
 }
 function pin(n,x,y,z){const p=new T.Object3D();p.name=n;p.position.set(x,y,z);root.add(p)}
 const steel=0xb6bfce,coal=0x192332,paint=B?0xf95011:0x00baac,trim=B?0xffab14:0xecff45;
 const enamel=new T.MeshStandardMaterial({vertexColors:true,metalness:.23,roughness:.51,side:T.DoubleSide});
 let body,tyre;
 try{[body,tyre]=await tc4Cache.get(model)}catch(e){console.warn('Offroad fallback',model)}
 if(body)add(root,body,enamel);
 else{
  bar(root,0,.36,0,L*2.3,.39,1.1,paint);bar(root,-.26,.6,0,.57,.22,.6,coal);
  if(B){for(let x of [-.68,.53])for(let z of [-.48,.48])bar(root,x,1,z,.07,1,.07,paint);bar(root,-.09,1.49,0,1.36,.09,1.1,coal)}
 }
 const disc=new T.CylinderGeometry(R*.32,R*.32,.045,20).rotateX(Math.PI/2);
 const ring=new T.TorusGeometry(R*.41,.018,5,28);
 const steelBar=new T.CylinderGeometry(.026,.026,1,8);
 const rubber=new T.TorusGeometry(.292,R-.292,10,32);
 for(const side of [-1,1]){
  const axle=new T.Group();axle.name=side>0?'fourFront':'fourRear';axle.position.set(side*L,0,0);root.add(axle);
  bar(axle,0,0,0,.12,.12,1.6,coal);
  for(const edge of [-1,1]){
   const wheel=new T.Group();wheel.position.z=Z*edge;wheel.scale.z=edge;axle.add(wheel);
   if(tyre)add(wheel,tyre,enamel);else add(wheel,rubber,mat(0x1b2027));
   add(wheel,disc,mat(coal),0,0,.14);
   add(wheel,ring,mat(trim),0,0,.152);
   bar(wheel,0,0,.18,.105,.105,.045,steel).rotation.z=.785;
   for(let i=0;i<5;i++){
    const a=i*1.256637;bar(wheel,.106*Math.cos(a),.106*Math.sin(a),.168,.099,.034,.021,steel).rotation.z=a
   }
   const strut=add(root,steelBar,mat(steel),0,0,0,'strut'+side+'_'+edge);
   const x=side*(L-.22),y=B?.71:.56,z=edge*.49;
   strut.userData.p=[x,y,z];
   strut.position.set((x+side*L)/2,y/2,edge*.575);
   strut.scale.y=Math.hypot(.22,y,.17);strut.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(side*.22,-y,edge*.17).normalize());
  }
 }
 const light=B?1.15:.812;
 for(let e of [-1,1]){
  bar(root,light,B?.54:.69,e*.285,.054,.076,.216,0xd9fbff,true);
  bar(root,-(B?1.12:.98),B?.58:.765,e*.319,.06,.086,.18,0xff2910,true);
  if(!B)bar(root,0,.3,e*.431,.58,.066,.2,coal);
 }
 if(B){
  bar(root,-.025,1.315,0,.87,.05,.84,coal);
  bar(root,.41,1.355,0,.065,.077,.796,0x18212d);
  for(let i=0;i<8;i++)bar(root,.45,1.357,(i-3.5)*.095,.031,.045,.077,0xffeab0,true);
  bar(root,-.29,.52,.158,.12,.6,.36,coal).rotation.z=.17;
  bar(root,-.16,.318,.158,.42,.116,.4,coal);
  const rim=new T.Group();rim.name='steering122';rim.position.set(.207,.677,.158);root.add(rim);
  add(rim,new T.TorusGeometry(.168,.021,6,18),mat(coal)).rotation.y=Math.PI/2;
  bar(rim,0,0,0,.04,.03,.336,steel);
  bar(rim,0,-.084,0,.038,.168,.027,coal);
 }
 pin('hips',B?-.14:-.108,B?.442:.925,B?.16:0);
 for(const [n,s] of [['L',-1],['R',1]]){
  pin('hand_'+n,B?.207:.354,B?.69:1.014,B?.16+s*.158:s*.327);
  pin('foot_'+n,B?.28:.031,B?.15:.314,B?.16+s*.124:s*.405)
 }
 return {scene:root,animations:[]}
}
  // Yellow Lightning. Closed tyre and split-spoke wheel in local axle coordinates.
  function lightningRear113(T,front){
    const xyz=[],rgb=[],idx=[],tau=Math.PI*2;
    function point(a,r,z,c){
      xyz.push(Math.cos(a)*r,Math.sin(a)*r,z);
      const red=c>>16,green=c>>8&255,blue=c&255;
      rgb.push((red/255)**2.2,(green/255)**2.2,(blue/255)**2.2);
      return xyz.length/3-1
    }
    function face(a,b,c,d){idx.push(a,b,c,a,c,d)}
    function lathe(profile,n=48){
      const first=xyz.length/3,h=profile.length;
      for(let i=0;i<n;i++)for(let j=0;j<h;j++){
        const [r,z,c]=profile[j];point(tau*i/n,r,z,c);
        const a=first+h*i,b=first+h*((i+1)%n),k=(j+1)%h;
        face(a+j,b+j,b+k,a+k)
      }
    }
    // A crowned 194 mm rear tyre. The seam shares indices even at the shoulder.
    const half=[[.289,0,0x33343a],[.287,.028,0x303136],[.281,.055,0x2a2b32],
      [.271,.075,0x252630],[.257,.09,0x202128],[.243,.097,0x1c1e24],
      [.224,.096,0x17181e],[.211,.087,0x202126],[.198,.077,0x111218]];
    lathe([...half.slice(1).reverse().map(([r,z,c])=>[r,-z,c]),...half],64);
    lathe([[.18,-.066,0x16191c],[.204,-.066,0x4f5158],[.204,.066,0x494b54],[.18,.066,0x171922]],48);
    lathe([[.018,-.089,0x252730],[.045,-.067,0x70737c],[.045,.067,0x797c83],[.018,.089,0x292b35]],24);
    for(const s of [-1,1]){
      lathe([[.179,s*.062,0x272832],[.185,s*.073,0x83858b],[.192,s*.073,0xb4b3b2],[.196,s*.073,0x17181e],[.199,s*.079,0xffbd1c],[.203,s*.079,0xe6950a],[.206,s*.073,0x282a31]],48);
      // Offset rotor and cap. Keep the sprocket and swingarm clear.
      lathe([[.088,.047*s,0x353942],[.091,.051*s,0x93969a],[.114,.051*s,0x787a80],[.116,.047*s,0x31323d]],32);
      lathe([[.001,.085*s,0xa6a9a9],[.017,.092*s,0x7b7d83],[.022,.086*s,0x18191d],[.026,.074*s,0x848795]],16);
      for(let i=0;i<18;i++){
        const t=i*tau/18,c=0x13141a;
        face(point(t-.043,.098,.052*s,c),point(t+.038,.098,.052*s,c),point(t+.071,.109,.052*s,c),point(t-.01,.109,.052*s,c))
      }
      // Staggered tread sipes, baked into the same draw call.
      for(let i=0;i<24;i++)for(let k=0;k<4;k++){
        const t=(i+(s>0?.44:0))*tau/24;
        function mark(j,d){const [r,z]=half[j];return point(t+.039*j+d,r+.00052,z*s,0x14151b)}
        face(mark(k,0),mark(k,.016),mark(k+1,.016),mark(k+1,0))
      }
    }
    function spoke(a,r,w,z,b,R,W,Z){
      const h=xyz.length/3;
      for(const s of [-1,1]){
        point(a-w,r,s*z,0x333741);point(b-W,R,s*Z,0x292c36);
        point(b+W,R,s*Z,0x787c84);point(a+w,r,s*z,0x575a63)
      }
      face(h,h+1,h+2,h+3);face(h+4,h+7,h+6,h+5);
      for(let j=0;j<4;j++){const k=(j+1)%4;face(h+j,h+k,h+4+k,h+4+j)}
    }
    for(let i=0;i<5;i++){
      const a=i*tau/5;
      spoke(a,.031,.43,.034,a+.12,.108,.14,.028);
      for(const q of [-1,1])spoke(a+.106+.05*q,.093,.083,.028,a+.23*q+.2,.19,.038,.044)
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    if(front)geo.scale(1,1,.695);geo.userData.section114=half.map(([r,z])=>[r,z*(front?.695:1)]);geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere();
    return geo
  }
  // Section dimensions in metres. Each tyre has its own width, bead and crown.
  function casing114(T,id,front){
    const [radius,bead,width,blocks,paint]=({
      moto140:front?[.286,.229,.040,30,0xa6b6bf]:[.286,.207,.051,28,0xa6b6bf],
      moto175:front?[.275,.211,.040,34,0xd99c32]:[.275,.181,.055,32,0xd99c32],
      moto220:front?[.275,.199,.040,28,0xe05137]:[.264,.170,.058,26,0xe05137],
      evTrail:[.289,.213,.041,38,0x3fa7ef],
      evNaked:front?[.289,.204,.073,0,0xa2cc30]:[.289,.204,.100,0,0xa2cc30],
      evConcept:[.289,.250,.113,0,0xff512a]
    })[id];
    const pos=[],colors=[],index=[],tau=Math.PI*2;
    function point(t,r,z,c){
      pos.push(Math.cos(t)*r,Math.sin(t)*r,z);
      colors.push(((c>>16)/255)**2.2,((c>>8&255)/255)**2.2,((c&255)/255)**2.2);
      return pos.length/3-1
    }
    function quad(a,b,c,d){index.push(a,b,c,a,c,d)}
    const R=radius,W=width,depth=R-bead,edge=blocks?.0055:.0004;
    const half=[[R-edge,0,0x303139],[R-edge-.001,W*.38,0x2b2e34],[R-edge-depth*.09,W*.69,0x282a31],
      [R-depth*.27,W*.91,0x22242a],[R-depth*.46,W,0x1a1c22],
      [bead+depth*.175,W*.957,0x15171b],[bead+depth*.113,W*.94,0x282a2f],
      [bead+depth*.073,W*.94,paint],[bead+depth*.053,W*.94,paint],[bead,W*.9,0x131418]];
    const rings=[...half.slice(1).reverse().map(([r,z,c])=>[r,-z,c]),...half],N=blocks?blocks*2:64,h=rings.length;
    for(let i=0;i<N;i++)for(let j=0;j<h;j++){
      const a=i*h,b=((i+1)%N)*h,k=(j+1)%h;
      point(i*tau/N,...rings[j]);quad(a+j,b+j,b+k,a+k)
    }
    if(blocks){
      // Interleave centre blocks with independent shoulder lugs.
      for(let i=0;i<blocks;i++)for(let q of [-1,0,1]){
        const t=(i+(q?.46:0))*tau/blocks,arc=(q?.235:.31)*tau/blocks;
        const mid=q*.648*W,reach=(q?.278:.355)*W;
        const start=pos.length/3;
        for(let high=0;high<2;high++)for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
          const lean=q||((i%2)*2-1);
          const a=t+arc*(u*(high?.86:1)+v*lean*(id==='moto220'?.46:.23));
          const z=mid+v*reach*(high?.9:1);
          const r=R-(q?depth*(.122+.084*v*q):0)-(high?0:.012);
          point(a,r,z,high?(q?0x313339:0x393b42):0x17191f)
        }
        for(let j=0;j<4;j++){let k=(j+1)%4;quad(start+j,start+k,start+k+4,start+j+4)}
        quad(start+4,start+5,start+6,start+7)
      }
    }else{
      const count=id==='evNaked'?22:30;
      for(let i=0;i<count;i++)for(const side of [-1,1])for(let j=0;j<4;j++){
        const t=(i+(side<0?.46:0))*tau/count;
        const line=(k,d)=>point(t+d+(id==='evNaked'?.038*k:.013*k*k),half[k][0]+.00038,side*half[k][1],0x111217);
        quad(line(j,0),line(j,.018),line(j+1,.018),line(j+1,0))
      }
    }
    return {pos,colors,index,half,blocks,bead,radius,width}
  }
  function electricRim114(T,name,front,g){
    const q=casing114(T,name,front),p=g.attributes.position,c=g.attributes.color,ii=g.index.array;
    const ids=new Map(),limit=name==='evTrail'?.232:name==='evConcept'?.273:.219;
    const keep=i=>Math.hypot(p.getX(i),p.getY(i))<=limit;
    function copy(i){
      if(ids.has(i))return ids.get(i);
      const id=q.pos.length/3;ids.set(i,id);
      q.pos.push(p.getX(i),p.getY(i),p.getZ(i));q.colors.push(c.getX(i),c.getY(i),c.getZ(i));return id
    }
    for(let j=0;j<ii.length;j+=3){
      const a=ii[j],b=ii[j+1],d=ii[j+2];
      if(keep(a)&&keep(b)&&keep(d))q.index.push(copy(a),copy(b),copy(d))
    }
    if(name!=='evConcept'){
      const dirt=name==='evTrail',inner=dirt?.203:.184,outer=q.bead+.002,w=dirt?.018:front?.053:.075;
      const point=(a,r,z,c)=>{q.pos.push(r*Math.cos(a),r*Math.sin(a),z);q.colors.push(...c);return q.pos.length/3-1};
      function face(a,b,c,d){q.index.push(a,b,c,a,c,d)}
      const rim=q.pos.length/3,mid=[.078,.092,.12],bright=[.32,.35,.38],dark=[.023,.026,.035];
      for(let j=0;j<48;j++){
        const a=j*Math.PI/24,b=rim+j*6,c=rim+((j+1)%48)*6;
        for(const [r,z,col] of [[inner,-w,mid],[outer-.005,-w,bright],[outer,-w,dark],[outer,w,dark],[outer-.005,w,bright],[inner,w,mid]])point(a,r,z,col);
        for(let i=0;i<6;i++){let k=(i+1)%6;face(b+i,c+i,c+k,b+k)}
      }
      const N=dirt?(front?32:0):7;
      for(let j=0;j<N;j++){
        const a=j*Math.PI*2/N,b=a+(dirt?j%2?.56:-.56:.24),z0=dirt?(j%2?.019:-.019):0;
        const base=q.pos.length/3;
        for(let z of [-1,1]){
          const y=z0+z*(dirt?.0018:.019),t=z*(dirt?.0018:.031);
          point(b-(dirt?.049:.26),.031,y,mid);point(a-(dirt?.008:.089),inner+.003,t,dark);
          point(a+(dirt?.008:.033),inner+.003,t,bright);point(b+(dirt?.049:.24),.031,y,bright)
        }
        face(base,base+1,base+2,base+3);face(base+4,base+7,base+6,base+5);
        for(let j=0;j<4;j++){const k=(j+1)%4;face(base+j,base+k,base+k+4,base+j+4)}
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(q.pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(q.colors,3));geo.setIndex(q.index);geo.computeVertexNormals();
    geo.userData.section114=q.half.map(r=>r.slice(0,2));
    if(q.blocks)geo.userData.section114.push([q.radius,.32*q.width],[q.radius-(q.radius-q.bead)*.038,q.width*.397],[q.radius-(q.radius-q.bead)*.206,q.width*.899]);
    return geo
  }
  function motocross114(T,root,n,id){
    if(!n.wheel_R||!n.wheel_F||!/^moto(140|175|220)$/.test(id))return;
    const mesh=n['bike'+id.slice(4)+'_body_1'];
    if(!mesh?.isSkinnedMesh||mesh.material.name!=='M_Rubber')return;
    const g=mesh.geometry,at=g.attributes,ii=g.index.array,bi=at.skinIndex;
    const bones=[n.wheel_R,n.wheel_F].map(b=>mesh.skeleton.bones.indexOf(b));
    if(bones.some(k=>k<0))return;
    const keep=[],pos=[],col=[],ix=[],joints=[],weights=[],sections=[];
    for(let i=0;i<ii.length;i+=3){
      const k=bi.getX(ii[i]);
      if(!bones.includes(k)||bi.getX(ii[i+1])!==k||bi.getX(ii[i+2])!==k)keep.push(ii[i],ii[i+1],ii[i+2])
    }
    if(keep.length===ii.length)return;
    for(let f=0;f<2;f++){
      const tyre=casing114(T,id,f),origin=pos.length/3;
      const section=tyre.half.map(v=>v.slice(0,2));section.push([tyre.radius,tyre.width*.32],[tyre.radius-(tyre.radius-tyre.bead)*.038,tyre.width*.397],[tyre.radius-(tyre.radius-tyre.bead)*.206,tyre.width*.899]);sections.push(section);
      for(let i=0;i<tyre.pos.length;i+=3){
        pos.push(tyre.pos[i]+(f?.64:-.64),tyre.pos[i+1],tyre.pos[i+2]);
        joints.push(bones[f],0,0,0);weights.push(1,0,0,0)
      }
      for(const c of tyre.colors)col.push(c);
      for(const i of tyre.index)ix.push(i+origin)
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
    geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4));
    geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
    geo.setIndex(ix);geo.computeVertexNormals();
    const skin=mesh.clone(false);skin.name='MX_Tread114';skin.geometry=geo;skin.frustumCulled=false;
    skin.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});
    skin.userData.sections114=sections;
    g.setIndex(keep);mesh.parent.add(skin);n[skin.name]=skin
  }
  async function buildElectric(name){
    const gold=name==='yellowSport',trail=name==='evTrail',naked=name==='evNaked';let electricParts=partsByModel[name];
    const T=THREE,scene=new T.Group();
    if(!electricParts){
      const data=new DataView(await bytes(name+'34.dat'));
      let cursor=0;
      const trailRotor114={xyz:[],rgb:[],idx:[]};
      electricParts=partsByModel[name]=[];
      for(let i=0;i<5;i++){
        const n=data.getUint32(cursor,true),count=data.getUint32(cursor+4,true);cursor+=8;
        if(gold&&(i===1||i===2)){cursor+=9*n+2*count;electricParts.push(lightningRear113(T,i===1));continue}
        const pos=new Float32Array(3*n),col=new Float32Array(3*n),idx=new Uint16Array(count);
        for(let j=0;j<n;j++){
          for(let k=0;k<3;k++){
            pos[3*j+k]=data.getInt16(cursor+2*k,true)/10000;
            const value=data.getUint8(cursor+6+k)/255;
            // Re-centre each tyre before spin. The chassis longitudinal scale must not deform the wheels.
            if(k===1 && (i===1||i===2)){
              const side=i===1?1:-1;
              const [cx,cy,rx,ry]=gold?(i===1?[-.001,.003,.274,.289]:[-.001,.005,.28,.293]):naked?(i===1?[-.00155,.0022,.23185,.288]:[-.0004,.0003,.2577,.288]):trail?[.0003,.0003,.2903,.2899]:[.0001,.0003,.261,.2896];
              let x=(pos[3*j]-side*.64-cx)*.289/rx,y=(pos[3*j+1]-cy)*.289/ry;
              const radius=Math.hypot(x,y);
              const scale=radius>(gold?.268:.286)? .289/radius:1;
              pos[3*j]=side*.64+x*scale;pos[3*j+1]=y*scale;
            }
            const rim=(i===1||i===2)&&Math.hypot(pos[3*j]-(i===1?.64:-.64),data.getInt16(cursor+2,true)/10000)>(gold?.208:.25);
            const darkGrid=naked&&i===0&&value>.86&&value<.92&&Math.abs(pos[j*3])<.38;
            col[3*j+k]=rim?.012:darkGrid?[.055,.077,.091][k]:Math.pow(value,gold?3.4:trail?2.2:naked?2.75:5.3);
          }
          cursor+=9;
        }
        const vertexStart114=cursor-n*9;
        for(let j=0;j<count;j++,cursor+=2)idx[j]=data.getUint16(cursor,true);
        const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3));g.setIndex(new T.BufferAttribute(idx,1));
        if(i===1||i===2)g.translate(i===1?-.64:.64,0,0);
        g.computeVertexNormals();
        for(let j=0;j<n;j++){
          const norm=g.attributes.normal;
          const light=.5+.36*Math.max(0,norm.getY(j))+.23*Math.abs(norm.getZ(j));
          for(let k=0;k<3;k++)col[j*3+k]=.004+col[j*3+k]*light;
        }
        if(trail&&i===0){
          // evTrail34 stores the front wires and rear brake disc in evBody.
          // Recover original colours before the vertex-baked lighting pass.
          const body={xyz:[],rgb:[],idx:[]},remap=new Map();
          for(let j=0;j<count;j+=3){
            const k=idx[j],off=vertexStart114+k*9,c=data.getUint32(off+5,false)&0xffffff;
            const x=pos[k*3],y=pos[k*3+1],z=pos[k*3+2];
            if(c===0x202336&&Math.hypot(x-.64,y)<.30&&Math.abs(z)<.02)continue;
            const rotor=c===0xbacadf&&Math.hypot(x+.64,y)<.12&&z<-.03;
            const dst=rotor?trailRotor114:body;
            for(let t=j;t<j+3;t++){
              const a=idx[t],v=3*a;
              if(!remap.has(a)){
                remap.set(a,dst.xyz.length/3);
                dst.xyz.push(pos[v]+(rotor?.64:0),pos[v+1],pos[v+2]);
                dst.rgb.push(col[v],col[v+1],col[v+2])
              }
              dst.idx.push(remap.get(a))
            }
          }
          g.setAttribute('position',new T.Float32BufferAttribute(body.xyz,3));
          g.setAttribute('color',new T.Float32BufferAttribute(body.rgb,3));
          g.deleteAttribute('normal');g.setIndex(body.idx);g.computeVertexNormals()
        }
        electricParts.push(i===1||i===2?electricRim114(T,name,i===1,g):g);
        if(trail&&i===2&&trailRotor114.idx.length){
          const wheel=electricParts[2],a=wheel.attributes,n=a.position.count;
          wheel.setAttribute('position',new T.Float32BufferAttribute([...a.position.array,...trailRotor114.xyz],3));
          wheel.setAttribute('color',new T.Float32BufferAttribute([...a.color.array,...trailRotor114.rgb],3));
          wheel.setIndex([...wheel.index.array,...trailRotor114.idx.map(k=>k+n)]);
          wheel.deleteAttribute('normal');wheel.computeVertexNormals();wheel.computeBoundingSphere()
        }
      }
    }
    const mat=new T.MeshBasicMaterial({vertexColors:true,fog:false,toneMapped:false,side:T.DoubleSide});
    electricParts.forEach((geo,i)=>{
      const m=new T.Mesh(geo,mat);m.name=['evBody','evFront','evRear','evFork','evArm'][i];
      m.position.x=i===1?.64:i===2?-.64:0;scene.add(m);
    });
    function pin(name,x,y,z){const p=new T.Object3D();p.position.set(x,y,z);p.name=name;scene.add(p)}
    pin('hips',gold?-.21:trail?-.33:naked?-.29:-.22,gold?.49:trail?.85:naked?.54:.61,0);
    for(const side of [-1,1]){
      const name=side<0?'L':'R';pin('hand_'+name,gold?.33:trail?.32:naked?.25:.27,gold?.545:trail?.77:naked?.64:.69,side*.28);pin('foot_'+name,gold?-.10:trail?-.15:.045,trail?.115:.005,side*.155);
    }
    return {scene,animations:[]};
  }
  function prep(g,name) {
    const root = g.scene, nodes = {}; root.traverse(o => { if (o.name) nodes[o.name] = o; if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
    if(name){const id=CAT.find(v=>v.model===name)?.id||curId();motocross114(THREE,root,nodes,id);window.tcClub?.coat(root,id);tcKit.mount(root,id)}
    const mixer = new THREE.AnimationMixer(root), acts = {};
    for (const clip of g.animations) { const a = mixer.clipAction(clip); a.play(); a.paused = true; acts[clip.name] = { a, d: clip.duration }; }
    root.visible = false; return { root, nodes, mixer, acts, added: false };
  }
  const DSIDE = ['L', 'R'], DLIMB = ['upperarm', 'forearm', 'hand', 'thigh', 'shin', 'foot'];
  const DNAMES = ['hips', 'spine', 'chest', 'neck', 'head'].concat(...DSIDE.map(s => DLIMB.map(n => n + '_' + s)));
  const DNEXT = { hips: 'spine', spine: 'chest', chest: 'neck', neck: 'head' }; for (const s of DSIDE) { DNEXT['upperarm_' + s] = 'forearm_' + s; DNEXT['forearm_' + s] = 'hand_' + s; DNEXT['thigh_' + s] = 'shin_' + s; DNEXT['shin_' + s] = 'foot_' + s; }
  const DEND = { head: [0.39, 0.92, 0], hand_L: [0.215, -0.096, 0.109], hand_R: [0.215, -0.096, -0.109], foot_L: [0.345, -0.181, 0], foot_R: [0.345, -0.181, 0] };
  // Rider liveries. U=0 at the rear seam, U=.5 at the visor.
  const crewKit={
    A:['#ed2866','#fff5e7','#381931','#72eaff','07'],
    B:['#1264e8','#65f7e0','#0a1941','#ffbd48','21'],
    C:['#ff5618','#ffe257','#251926','#a2f3fe','38'],
    D:['#8331dd','#30ffda','#14152e','#ff50af','94']
  };
  const helmetCache={};
  const gearOn=id=>LSg('tc:gear:'+id,false)!==false;
  function makeHelmet(id){
    const T=THREE;
    const kit135=window.tcStore135?.helmet(id,crewKit[id])||crewKit[id],token=id+kit135.join('');
    if(helmetCache[token])return helmetCache[token].clone();
    const [paint,trim,dark,glass,num]=kit135,cv=document.createElement('canvas');
    const clubPrint136=window.tcStore135?.get(id,'helmet')?.n||0;
    cv.width=512;cv.height=256;
    const c=cv.getContext('2d');
    const path=(pts,color)=>{c.fillStyle=color;c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fill()};
    c.fillStyle=dark;c.fillRect(0,0,512,256);
    const shell=c.createLinearGradient(0,0,0,256);
    for(const [t,col]of [[0,trim],[.17,paint],[.57,dark],[.84,paint],[1,dark]])shell.addColorStop(t,col);
    c.fillStyle=shell;c.fillRect(0,0,512,239);
    for(const flip of [false,true]){
      c.save();if(flip){c.translate(512,0);c.scale(-1,1)}
      const h=id==='A'?14:id==='C'?-14:0;
      path([0,35,132,46+h,208,9,164,66,82,85,0,62],trim);
      path([0,53,133,64+h,168,44,87,110,0,97],dark);
      path([0,95,114,151,175,134,105,177,0,136],paint);
      path([0,155,122,191-h,201,161,188,175,117,211,0,174],trim);
      if(clubPrint136){
        const win=clubPrint136>=13;
        // Four factory graphics and five championship helmets.
        const cut=win?clubPrint136-13:(clubPrint136-1)%4;
        if(cut===0){
          for(let j=0;j<4;j++){
             const x=j*39;
             path([x,72,x+23,22,x+44,80,x+24,50,x+12,75],j%2?'#ffffff':trim)
          }
          path([0,15,134,3,196,24,157,42,111,21,0,37],dark)
        }else if(cut===1){
          for(let j=0;j<3;j++){
            const y=23+13*j;
            path([0,y+16,56,y+6,102,y+25,193,y-13,104,y+35,57,y+16,0,y+24],j===1?dark:trim)
          }
        }else if(cut===2){
          path([0,10,117,5,88,28,151,20,28,80,73,42,0,59],'#eff7fe');
          path([0,27,72,20,62,27,119,28,53,53,77,33,0,44],trim)
        }else if(cut===3){
          c.save();c.transform(1,.17,-.24,1,10,6);
          for(let r=0;r<4;r++)for(let k=0;k<11;k++){c.fillStyle=(k+r)%2?trim:dark;c.fillRect(k*16,r*15,16.4,15.4)}
          c.restore()
        }else{
          c.fillStyle='#0c1825';c.fillRect(0,0,156,89);
          for(let i=0;i<17;i++){
            const h=10+(i*47+i*i*11)%55;
            c.fillStyle=i%4?trim:'#fff3bf';c.fillRect(i*9,88-h,6,h);
            c.fillStyle=dark;for(let y=83;y>90-h;y-=6)c.fillRect(i*9+1,y,2.5,2)
          }
        }
        c.strokeStyle=win?'#ffdc6b':'#0d182e';c.lineWidth=win?5:3;
        c.beginPath();c.moveTo(0,168);c.lineTo(116,205);c.lineTo(182,173);c.stroke();
        if(win){
          const foil=c.createLinearGradient(0,105,0,227);
          foil.addColorStop(0,'#744312');foil.addColorStop(.5,'#ffe691');foil.addColorStop(1,'#f7aa31');
          path([0,195,118,219,130,209,200,189,130,226,32,221,0,210],foil);
          path([13,92,94,92,104,109,84,142,12,145],dark)
        }
      }
      for(let k=0;k<3;k++){const x=180+12*k;path([x,194,x+8,191,x+3,209,x-6,211],'#0a101c')}
      c.fillStyle=dark;c.beginPath();c.arc(138,119,22,0,7);c.fill();
      c.fillStyle='#cbdae8';c.beginPath();c.arc(138,119,10,0,7);c.fill();
      c.fillStyle='#101c2d';c.beginPath();c.arc(138,119,6,0,7);c.fill();
      c.restore()
    }
    const visor=c.createLinearGradient(0,72,0,161);
    for(const [t,col]of [[0,'#080d21'],[.15,glass],[.36,'#eafcff'],[.41,glass],[.51,'#283757'],[.65,'#0a1529'],[1,'#294464']])visor.addColorStop(t,col);
    path([142,94,186,64,326,64,370,94,339,149,296,169,216,169,173,149],'#060c17');
    path([152,96,188,72,324,72,360,96,335,143,292,159,220,159,177,143],visor);
    path([190,79,222,75,190,144,181,140],'#ffffff43');
    path([298,78,308,79,291,153,283,154],'#ffffff44');
    path([220,190,292,190,281,219,231,219],'#10121b');
    c.fillStyle=trim;for(let i=0;i<3;i++)c.fillRect(236,196+i*6,40,2);
    c.font='italic 900 45px Arial';c.textAlign='center';c.fillStyle='#fff';
    for(const x of [59,453])c.fillText(num,x,133);
    if(clubPrint136>=13){
      c.textAlign='center';c.font='italic 900 16px Arial';c.fillStyle='#ffde85';
      for(const x of [60,452])c.fillText('CUP  0'+(clubPrint136-12),x,159)
    }
    const gloss=c.createLinearGradient(0,1,0,252);
    for(const [k,v] of [[0,'#fcffff77'],[.2,'#f1ffff11'],[.6,'#00000000'],[.8,'#15121c12'],[1,'#00000055']])gloss.addColorStop(k,v);
    c.fillStyle=gloss;c.fillRect(0,0,512,256);
    const map=new T.CanvasTexture(cv);map.encoding=T.sRGBEncoding;map.anisotropy=2;
    // Rings specify height above neck, rear, chin and half-width.
    const rows=[[-.047,-.052,.098,.074],[-.038,-.075,.158,.094],[-.021,-.098,.175,.106],[.01,-.11,.17,.116],[.04,-.123,.156,.121],[.083,-.128,.157,.124],[.121,-.12,.147,.122],[.142,-.112,.145,.115],[.15,-.117,.158,.112],[.159,-.104,.133,.108],[.185,-.081,.103,.087],[.206,-.044,.064,.052],[.215,.006,.01,.002]];
    const pos=[],uv=[],idx=[],segments=40;
    for(let j=0;j<rows.length;j++){
      const [y,back,front,w]=rows[j];
      for(let i=0;i<=segments;i++){
        const u=i/segments,a=(u-.5)*Math.PI*2,q=Math.cos(a),s=Math.sin(a);
        const lip=(id==='B'||id==='C')&&j===8?.052*Math.max(q,0)**3:0;
        pos.push((front+back)*.5+(front-back)*.5*q+lip,y-.012*Math.max(q,0)**3*(j<4?1:0),w*s);
        uv.push(u,(y+.047)/.262);
        if(j&&i){const k=j*(segments+1)+i,l=k-segments-1;idx.push(l-1,k-1,k,k,l,l-1)}
      }
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
    const cap=new T.Mesh(geo,new T.MeshPhongMaterial({map,emissiveMap:map,emissive:0x969696,color:0xa2a2a2,shininess:36,specular:0x404858,toneMapped:false,fog:false,side:T.DoubleSide}));
    cap.name='TC Helmet '+num;
    const collar=new T.Mesh(new T.CylinderGeometry(.079,.061,.116,18),new T.MeshBasicMaterial({color:0x232a40,toneMapped:false}));
    collar.position.set(-.007,-.048,0);cap.add(collar);
    for(const old in helmetCache)if(old[0]===id&&old!==token){const stale=helmetCache[old];stale.material.map.dispose();delete helmetCache[old]}
    helmetCache[token]=cap;return cap.clone()
  }
  function dressRider(root,b,id){
    const kit=crewKit[id],uniform={value:1},capOn={value:1},pattern={value:0},hair=[];
    const colors=kit.slice(0,3).map(hex=>new THREE.Color(hex).convertSRGBToLinear());
    root.traverse(o=>{
      if(!o.isSkinnedMesh)return;
      if(/hair|bangs|earbuds|eyelashes|^eyes$/i.test(o.name+' '+o.material.name))hair.push(o);
      for(const m of [o.material].flat()){
        if(!m.map||m.userData.tcKit)continue;
        const original=m.onBeforeCompile;
        m.userData.tcKit=true;
        m.customProgramCacheKey=()=>'TC racing kit 1';
        m.onBeforeCompile=sh=>{
          original.call(m,sh);
          sh.uniforms.teamOn=uniform;sh.uniforms.capOn=capOn;sh.uniforms.cutType=pattern;
          colors.forEach((value,i)=>sh.uniforms['team'+i]={value});
          sh.vertexShader='varying vec3 restKit;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrestKit=position;');
          sh.fragmentShader='varying vec3 restKit; uniform float teamOn, capOn, cutType; uniform vec3 team0,team1,team2;\n'+sh.fragmentShader.replace('#include <output_fragment>',`
            if(teamOn>.5 && (capOn>.5 || restKit.y<1.013)){
              float y=restKit.y, w=abs(restKit.z);
              if(capOn>.5&&y>1.049)discard;
              float stripe=y+.32*w+.11*restKit.x;
              float chevron=abs(stripe-.971);
              float stripe2=abs(y-.4*restKit.x-.38);
              vec3 panel=team2;
              if(y>.68 || w>.186) panel=team0;
              if(chevron<.032 || stripe2<.021 || abs(y-.195)<.013) panel=team1;
              if(y>.985 || (y<.19&&restKit.x<0.) || (restKit.x>.14&&y<.83)) panel=team2;
              if(w>.114&&y<.63&&y>.21&&restKit.x>-.06)panel=team0;
              if(cutType>.5 && cutType<1.5){
                panel=mix(team2,team0,smoothstep(.61,.63,y));
                if(w>.172)panel=mix(team0,team1,.14);
                if(abs(y-.66)<.027||abs(y-.31)<.017||abs(w-.18)<.013)panel=team1;
              }else if(cutType>1.5){
                panel=mix(team0,team2,step(.5,fract((y+.26*w)*6.))*step(.68,y)*.64);
                if(y<.6||w>.215)panel=team2;
                if(abs(w-.111)<.018||abs(y-.65)<.024)panel=team1;
              }
              float seam=.03*step(.5,fract((y+restKit.x)*142.));
              float rim=pow(1.-abs(clamp(normal.z,-1.,1.)),3.);
              float form=clamp(.63+.41*dot(normal,normalize(vec3(.41,.8,.45))),.29,1.);
              outgoingLight=panel*(form+seam)*(.65+.35*min(1.,value*2.2))+.12*outgoingLight+.075*rim*team1;
            }
            #include <output_fragment>`)
        };
        m.needsUpdate=true
      }
    });
    const helmet=makeHelmet(id);helmet.quaternion.copy(b.head.getWorldQuaternion(new THREE.Quaternion())).invert();
    helmet.position.y=-.012;helmet.scale.setScalar(id==='B'?1:.96);b.head.add(helmet);
    return (enabled,dye,cut=0)=>{capOn.value=+enabled;pattern.value=cut;colors[0].set(dye||LSg('tc:suit:'+id,kit[0])).convertSRGBToLinear();helmet.visible=enabled;uniform.value=enabled||dye||cut?1:0;for(const o of hair)o.visible=!enabled}
  }
  // Club crew. One atlas shared between garage, races and opponents, independent skeletons.
  const clubFiles=['Alice43.glb','Riley43.glb','Zoe43.glb','Suzanne43.glb'],clubBuffers=new Map();
  let clubPortraits;
  async function clubModel(key,base){
    const src=base+'race-models/'+clubFiles['ABCD'.indexOf(key[7])];
    if(!clubBuffers.has(src))clubBuffers.set(src,fetch(src).then(r=>{
      if(!r.ok)throw Error(src+' '+r.status);return r.arrayBuffer()
    }).catch(e=>{clubBuffers.delete(src);throw e}));
    if(!clubPortraits)clubPortraits=new THREE.TextureLoader().loadAsync(base+'living/roster.jpg').then(t=>{
      t.flipY=false;t.encoding=THREE.sRGBEncoding;t.anisotropy=4;t.needsUpdate=true;return t
    }).catch(e=>{clubPortraits=null;throw e});
    const [buf,map]=await Promise.all([clubBuffers.get(src),clubPortraits]);
    const g=await new THREE.GLTFLoader().parseAsync(buf,'');
    if(!g.scene.userData.club43)throw Error('Crew data '+key);
    g.scene.traverse(o=>{if(o.material?.name==='Visage')o.material.map=map});
    return g
  }
  const clubEnds={head:[0,1,0],foot_L:[1,-.21,0],foot_R:[1,-.21,0],hand_L:[.08,-1,.025],hand_R:[.08,-1,-.025]};
  function clubDress(root,b,id){
    const body=[],detail135={value:new THREE.Color()},paint={value:new THREE.Color()},tint={value:0},cut={value:0};
    root.traverse(o=>{
      if(!o.isSkinnedMesh)return;
      const m=o.material,face=m.name==='Visage',suit=m.name==='Leathers';
      body.push(o);m.toneMapped=false;m.fog=false;
      m.customProgramCacheKey=()=>'tc141-'+m.name;
      m.onBeforeCompile=sh=>{
        if(suit){
          Object.assign(sh.uniforms,{clubNumber141:{value:tcKit141.badge(THREE,crewKit[id][4])},clubPaint:paint,clubTint:tint,clubCut:cut,clubDetail:detail135});
          sh.vertexShader='varying vec3 clubBind;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nclubBind=position;');
          sh.fragmentShader='varying vec3 clubBind;uniform sampler2D clubNumber141;uniform vec3 clubPaint,clubDetail;uniform float clubTint,clubCut;\n'+sh.fragmentShader
        }
        const shade=face?
        'outgoingLight=diffuseColor.rgb*(.94+.06*max(normal.z,0.));':
        `vec3 cloth=diffuseColor.rgb;
         ${suit?`if(clubBind.y<1.395){
           float v=max(cloth.r,max(cloth.g,cloth.b));
           float band=clubBind.y-.29*abs(clubBind.z);
           if(clubTint>.5&&v>.065)cloth=mix(cloth,clubPaint*(.22+.89*v),.85);
           if(clubCut>.5&&clubCut<1.5&&abs(band-1.17)<.028)cloth=vec3(.85,.89,.97);
           if(clubCut>1.5&&clubCut<2.5&&clubBind.y>.93&&fract(7.*band)<.33)cloth*=.34;
           if(clubCut>2.5){
             float x=abs(clubBind.z),y=clubBind.y;
             float motif=mod(clubCut-3.,4.);
             float trace=motif<.5?band:motif<1.5?y+.47*x:motif<2.5?y-.73*abs(clubBind.x):y+.88*clubBind.z;
             float bar=abs(trace-1.18);
             if(y<.945&&y>.28)bar=abs(abs(clubBind.x)-.072)+.018*sin(18.*y);
             if(y>.27&&v>.048){
                if(bar<.022||abs(bar-.056)<.006)cloth=clubDetail*(.45+v*.61);
                else if(bar<.052||abs(y-.933)<.028||abs(y-.516)<.048)cloth*=.31;
                if(y>1.30&&x>.12)cloth=mix(cloth,clubDetail,.67);
                if(abs(clubBind.z)<.016&&y>1.005&&clubBind.x>.01)cloth*=.49;
                if(y<.73&&y>.43&&abs(clubBind.z)>.06)cloth*=.78+.17*step(.35,fract(37.*y));
                if(y>1.136&&y<1.28&&clubBind.x<-.07&&x<.075){
                  // Vertical dorsal reinforcement and twin reflective piping.
                  cloth=mix(cloth,vec3(.025,.032,.045),.7);
                  if(abs(x-.063)<.009||abs(y-1.23)<.011)cloth=clubDetail;
                }
                float seam=abs(fract(43.*trace)-.5);
                if(seam<.14&&abs(bar-.073)<.004)cloth+=vec3(.16);
             }
           }
         }
         ${tcKit141.fabric}`:''}
         float key=max(0.,dot(normal,normalize(vec3(.28,.82,.58))));
         float edge=pow(1.-min(1.,abs(normal.z)),3.);
         outgoingLight=cloth*(.55+.47*key)+.17*min(outgoingLight,vec3(.88))+edge*vec3(.044,.054,.092);`;
        sh.fragmentShader=sh.fragmentShader.replace('#include <output_fragment>',shade+'\n#include <output_fragment>')
      }
    });
    const helmet=makeHelmet(id);helmet.material=helmet.material.clone();
    helmet.quaternion.copy(b.head.getWorldQuaternion(new THREE.Quaternion())).invert();
    helmet.position.set(.003,.016,0).applyQuaternion(helmet.quaternion);
    b.head.add(helmet);
    return (on,dye,pattern=0)=>{
      const selection=window.tcStore135?.get(id,'suit');
      const color=selection?.base||dye||LSg('tc:suit:'+id,null);
      if(selection){pattern=3+(selection.n-1)%4;detail135.value.set(selection.trim).convertSRGBToLinear()}
      const surface=makeHelmet(id).material.map;
      if(helmet.material.map!==surface){helmet.material.map=helmet.material.emissiveMap=surface;helmet.material.needsUpdate=true}
      tint.value=color?1:0;paint.value.set(color||crewKit[id][0]).convertSRGBToLinear();cut.value=pattern;
      helmet.visible=!!on;
      for(const o of body){
        const n=on?root.userData.club43[o.material.name]:o.geometry.index.count;
        o.visible=n>0;o.geometry.setDrawRange(0,n)
      }
    }
  }
  // Keep the sole parallel to the floor independently of the shin rotation.
  function clubBoot(D,side,angle,yaw){
    const b=D.b['foot_'+side];
    b.parent.getWorldQuaternion(_q1);
    _q2.setFromAxisAngle(_Z,angle).multiply(new THREE.Quaternion().setFromAxisAngle(UPV,yaw)).multiply(D.bindFeet[side]);
    b.quaternion.copy(_q1.invert().multiply(_q2));b.updateMatrixWorld(true)
  }
  function workshopPose120(D,hip,face,hands,feet,job,pitch,gesture){
  const V=THREE.Vector3,Q=THREE.Quaternion,g=gesture||{},up=new V(0,1,0);
  const clamp=x=>Math.max(0,Math.min(1,x)),low=clamp((.845-hip.y)/.32);
  const look=Math.max(-.86,Math.min(.86,g.look||0));
  const pad=job==='map'||job==='scan'||job==='photo';
  const gaze=face.clone().sub(hip).normalize(),sideways=clamp(Math.abs(gaze.z)*3);
  restDriver(D);D.wrap.scale.setScalar(1);D.wrap.quaternion.identity();
  D.wrap.position.copy(hip).sub(D.H0);D.wrap.updateMatrixWorld(true);
  function twist(joint,axis,rad){
    if(!rad)return;
    const b=D.b[joint];
    const turn=b.getWorldQuaternion(new Q()).premultiply(new Q().setFromAxisAngle(axis,rad));
    b.quaternion.copy(b.parent.getWorldQuaternion(new Q()).invert().multiply(turn));b.updateMatrixWorld(true)
  }
  // The gaze leads the shoulders. The pelvis stays centred over the planted boot.
  daim(D,'hips',up.clone().lerp(gaze,.22+.16*low));
  daim(D,'spine',gaze);
  daim(D,'chest',up.clone().lerp(gaze,.86+.08*low));
  twist('chest',up,look*.24);
  daim(D,'neck',up.clone().lerp(gaze,.57));
  daim(D,'head',up.clone().lerp(gaze,.26));
  bendWorldZ(D,'head',pitch||0);twist('head',up,look*.76);
  // Project the hips onto the leg/arm reach spheres before solving joints.
  // Feet have the last word so an extended tool never pulls a boot off the floor.
  const links=[],shift=new V(),delta=new V();
  for(const leg of [false,true])for(let i=0;i<2;i++){
    const s=DSIDE[i],a=(leg?'thigh_':'upperarm_')+s,b=(leg?'shin_':'forearm_')+s;
    const diff=(leg?feet:hands)[i].clone().sub(dpos(D,a));
    links.push([diff,(D.len[a]+D.len[b])*(leg?.991:.994)])
  }
  for(let pass=0;pass<6;pass++){
    let valid=true;
    for(const [target,r] of links){
      delta.copy(target).sub(shift);
      const d=delta.length();
      if(d>r+.00001){shift.addScaledVector(delta,1-r/d);valid=false}
    }
    if(valid)break
  }
  if(shift.lengthSq()>1e-10){D.wrap.position.add(shift);D.wrap.updateMatrixWorld(true)}
  for(let i=0;i<2;i++){
    const s=DSIDE[i],side=i?1:-1,leg='thigh_'+s,shin='shin_'+s;
    const P=dpos(D,leg),step=clamp((feet[i].y-.095)*9);
    const knee=new V(1,.045+.18*step,side*(.138+.245*low+.08*sideways));
    const [K,F]=twoBone(P,feet[i],D.len[leg],D.len[shin],knee);
    daim(D,leg,K.clone().sub(P));daim(D,shin,F.clone().sub(K));
    clubBoot(D,s,-.18*step,-side*(.105+.19*low));
    const upper='upperarm_'+s,fore='forearm_'+s,hand='hand_'+s;
    const A=dpos(D,upper),goal=hands[i],raise=clamp((goal.y-A.y+.42)/.35);
    // Continuous pole through chin height avoids the former binary elbow snap.
    const pole=new V(-.97+.67*raise,-.24-.76*raise,side*(.24+.26*raise+.23*low));
    const [E,W]=twoBone(A,goal,D.len[upper],D.len[fore],pole);
    daim(D,upper,E.clone().sub(A));daim(D,fore,W.clone().sub(E));
    const hint=i?g.right:g.left;
    if(hint&&hint.lengthSq()>1e-7){
      // Neutral grip: thumb up for a forward reach, palms facing each other.
      const axis=hint.clone().normalize(),y=axis.clone().negate();
      const z=new V(0,0,1).addScaledVector(y,-y.z);
      if(z.lengthSq()<.002)z.set(1,0,0).addScaledVector(y,-y.x);
      z.normalize();
      const x=new V().crossVectors(y,z).normalize();
      const q=new Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));
      const rest=new V(.08,-1,-side*.025).normalize();
      q.multiply(new Q().setFromUnitVectors(rest,new V(0,-1,0)));
      q.premultiply(new Q().setFromAxisAngle(axis,(i?g.rollR:g.rollL)||0));
      q.multiply(D.bindHands[s]);
      const wrist=D.b[hand];
      wrist.quaternion.copy(wrist.parent.getWorldQuaternion(new Q()).invert().multiply(q));
      wrist.updateMatrixWorld(true)
    }else{
      const dir=W.clone().sub(E).normalize().lerp(new V(.11,-1,0),.64-.46*raise);
      if(job==='coffee'&&i)dir.set(.9,.26,-.1);
      if(pad)dir.set(1,0,-side*.3);
      daim(D,hand,dir)
    }
  }
  D.wrap.visible=true;D.wrap.updateMatrixWorld(true)
}
  function clubStand(D,hip,head,hands,feet,task=''){
    const V=THREE.Vector3,u=new V(0,1,0);
    restDriver(D);D.wrap.scale.setScalar(1);D.wrap.quaternion.identity();
    D.wrap.position.copy(hip).sub(D.H0);D.wrap.updateMatrixWorld(true);
    const d=head.clone().sub(hip).normalize();
    daim(D,'hips',u.clone().lerp(d,.24));daim(D,'spine',d);daim(D,'chest',u.clone().lerp(d,.83));
    daim(D,'neck',u.clone().lerp(d,.58));daim(D,'head',u.clone().lerp(d,.29));
    for(let i=0;i<2;i++){
      const s=DSIDE[i],side=i?1:-1,leg='thigh_'+s,shin='shin_'+s,arm='upperarm_'+s,fore='forearm_'+s;
      const P=dpos(D,leg),[K,F]=twoBone(P,feet[i],D.len[leg],D.len[shin],new V(1,.03,side*.12));
      daim(D,leg,K.clone().sub(P));daim(D,shin,F.clone().sub(K));
      clubBoot(D,s,0,-side*.105);
      const A=dpos(D,arm),raised=hands[i].y>A.y-.32;
      const pole=raised?new V(-.36,-1,side*.38):new V(-1,-.26,side*.17);
      const [E,W]=twoBone(A,hands[i],D.len[arm],D.len[fore],pole);
      daim(D,arm,E.clone().sub(A));daim(D,fore,W.clone().sub(E));
      const dir=W.clone().sub(E).normalize().lerp(new V(.11,-1,0),raised?.26:.7);
      if(task==='coffee'&&i)dir.set(.9,.26,-.1);
      if(task==='map')dir.set(1,0,-side*.3);
      daim(D,'hand_'+s,dir)
    }
    D.wrap.visible=true;D.wrap.updateMatrixWorld(true)
  }
  // Visual support only. Separate thresholds prevent foot chatter at crawling speed.
  function support116(rider,id,speed,allowed){
    if(!rider?.modern)return 0;
    const now=performance.now(),v=Math.abs(speed),s=rider.plant116??={time:now,id,t:0,down:false};
    const dt=Math.max(0,Math.min(.08,(now-s.time)/1000));s.time=now;
    if(id!==s.id||!allowed||!(v<2.35)){
      s.id=id;s.t=0;s.down=false;return 0
    }
    s.down=v<(s.down?.76:.32);
    s.t=Math.max(0,Math.min(1,s.t+(s.down?dt/.36:-dt/.21)));
    return s.t*s.t*(3-2*s.t)
  }
  // Position the boot on the road at full leg reach, in the leaned frame.
  // A lower saddle needs a longer step, not a deeper knee bend.
  function stopStep119(park,P,f,a,m,length){
    const pivot=new THREE.Vector3(a.cx||0,a.cy,0);
    const q=new THREE.Quaternion().setFromAxisAngle(f,a.roll);
    const hip=P.clone().sub(pivot).applyQuaternion(q).add(pivot);
    const ankle=park.foot;
    let road=a.floor(hip.x);
    for(let j=0;j<3;j++){
      const c=Math.cos(road.angle),s=Math.sin(road.angle);
      const height=(hip.y-road.y)*c-.093*m;
      const span=Math.sqrt(Math.max(0,length*length-height*height));
      const out=Math.min(span,Math.max(.105,.57*span));
      const along=Math.sqrt(Math.max(0,span*span-out*out));
      ankle.set(hip.x+s*height+c*along,hip.y-c*height+s*along,hip.z+out);
      const next=a.floor(ankle.x),gap=next.y+.093*m/Math.max(.65,Math.cos(next.angle))-ankle.y;
      park.angle=next.angle;
      if(Math.abs(gap)<.0003)break;
      road={y:next.y+(hip.x-ankle.x)*Math.tan(next.angle),angle:next.angle};
    }
    ankle.sub(pivot).applyQuaternion(q.invert()).add(pivot)
  }
  function plantLegs116(D,seat,tg,m,f,u,mono){
    const a=tg.plant116,w=a.w,roll=a.roll,V=THREE.Vector3;
    const feet=[null,null],offset=mono?0:tg.vid==='trail'?.109:.04;
    const side=mono?.299:tg.vid==='trail'?.291:.269;
    const co=Math.cos(roll),si=Math.sin(roll);
    seat.z+=w*offset;
    let drop=0;
    for(let i=mono?0:1;i<2;i++){
      const out=i?1:-1,z=side*out,sideKey=DSIDE[i];
      const x=seat.x+(mono?.074+out*.037:.047)*f.x;
      const ground=a.floor(x),ankle=ground.y+.093*m/Math.max(.65,Math.cos(ground.angle));
      // Invert the visual lean so that the sole ends up on the road after the rig rolls.
      const foot=new V(x,a.cy+(ankle-a.cy+z*si)/co,z);
      feet[i]={foot,angle:ground.angle};
      const reach=(D.len['thigh_'+sideKey]+D.len['shin_'+sideKey])*m*.982;
      const dz=z-(seat.z+out*.084*m),dx=x-seat.x;
      const span=Math.sqrt(Math.max(.01,reach*reach-dz*dz-dx*dx));
      drop=Math.max(drop,seat.y-.012*m-foot.y-span+.013);
    }
    seat.y-=w*Math.min(.245,Math.max(mono?.046:.008,drop));
    return {feet,roll,w}
  }
  function clubSeat(D,hip,k,tg,th){
    const V=THREE.Vector3,mono=tg.vid==='unicycle',bug=tg.vid==='buggy';
    const az=mono?th:tg.fwd?Math.atan2(tg.fwd.y,tg.fwd.x):th;
    const f=new V(Math.cos(az),Math.sin(az),0),u=new V(-f.y,f.x,0);
    const tilt=a=>u.clone().multiplyScalar(Math.cos(a)).addScaledVector(f,Math.sin(a));
    const lean=tg.noLean||!tg.live?0:leanStep(D);
    const rideScale=k*(mono?.69:bug?.86:.845);
    const back=({ember:-.015,seraph:-.018,kraken:-.01,onyx:-.018,ronin:-.019,mantis:-.024,vesper:-.01,solstice:-.025,pulse:-.035,jackal:-.01,helios:-.039,moto140:-.118,moto175:-.097,moto220:-.077,trail:.066,yellow:-.042,naked:-.022,electric:-.035})[tg.vid]||0;
    const seat=hip.clone().addScaledVector(f,(back+.047*lean)*k).addScaledVector(u,(mono?0:bug?-.051:.024)*rideScale);
    // Board from the left. Reach the bars, load the near foot, clear the tail and settle.
    const b=tg.board,boarding=b!==undefined;
    const ease=(a,z)=>{const t=Math.max(0,Math.min(1,(b-a)/(z-a)));return t*t*(3-2*t)};
    const transfer=boarding?ease(.24,.79):1,down=boarding?ease(.69,1):1,hold=boarding?ease(.02,.42):1;
    const m=boarding?1+(rideScale-1)*ease(0,.88):rideScale;
    const deck=tg.deck??-({moto140:.265,moto175:.254,moto220:.254,quad:.423}[tg.vid]||.268);
    const sideGap=bug?1.29:tg.four?.82:.465;
    const local=(x,y,z)=>new V(x,y,z).applyAxisAngle(_Z,az).add(origin);
    const origin=tg.axle||new V();
    const x0=seat.dot(f)-origin.dot(f),y0=seat.dot(u)-origin.dot(u);
    if(boarding){
      const sy=deck+.898,high=Math.max(y0+.142,sy+.058);
      const y=bug?sy+(y0-sy)*ease(.03,.73):sy+(high-sy)*ease(.18,.57)+(y0-high)*down;
      seat.copy(local(x0-.021*(1-transfer),y,seat.z*transfer-sideGap*(1-transfer)));
      for(let i=0;i<2;i++){
        const grip=tg.hands[i];if(!grip)continue;
        const hang=local(x0+.061,sy-.126,-sideGap+(i?.209:-.209));
        grip.lerp(hang,bug?1-ease(.2,.84):1-ease(i?.04:.0,i?.46:.375))
      }
    }

    const trick=window.tcFMX.resolve110(tg.live&&!boarding?tg.trick:null), mod110=trick?.mod;
    const action=trick?.id||0,amp=trick?.v||0,phase=trick?.u||0,beat=Math.sin(2*Math.PI*phase);
    // Photo poses use the bike's rotating frame. Move the pelvis first,
    // switch grips during the extension, tuck knees before regaining the pegs.
    const photo=action>=16&&action<=22;
    const splitV=action===16,tailFlip=action===17,pike=action===18,
          bird=action===19,tail=action===20,cross=action===21,hook=action===22;
    const mount=seat.clone(),pulse=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
    const motion=(a,b)=>pulse(phase/a)*pulse((1-phase)/b);
    const reachOut=photo?Math.min(amp,motion(.44,.36)):0;
    const weight110=tg.live&&!tg.guest&&!boarding&&!mono&&!tg.four&&!action?tg.balance110||0:0;
    const wheel110=pulse(weight110/.82),stop110=pulse(-weight110/.62);
    if(weight110)seat.addScaledVector(f,m*(.198*stop110-.096*wheel110)).addScaledVector(u,m*(.145*stop110+.025*wheel110));
    const air110=action>=23&&action<=44&&amp>0&&tg.hands?.every(Boolean)?buildAirRig110():null;
    const streetPose110=tg.live&&!tg.guest&&!boarding&&!mono&&!tg.four&&!action&&!tg.waving&&
      tg.street110?.v>0&&[1,2,3,4,5].includes(tg.street110.id)&&tg.feet?.every(Boolean)&&tg.hands?.every(Boolean)
      ?buildStreetRig110(tg.street110):null;
    function buildStreetRig110(state){
      const surf=state.id===1,pegs=state.id===2,one=state.id===3;
      const chair=state.id===4,special=state.id===5;
      const w=Math.min(1,state.v),t=state.u||0,rock=Math.sin(2.3*t),sway=Math.sin(3.1*t+.64);
      const moving=Math.sin(Math.PI*w);
      const offset=(x,y,z=0)=>f.clone().multiplyScalar(x*m).addScaledVector(u,y*m).add(new V(0,0,z*m));
      const from=(base,x,y,z)=>base.clone().add(offset(x,y,z));
      const bar=tg.hands[0].clone().lerp(tg.hands[1],.5);
      const reach=bar.clone().sub(mount).multiplyScalar(1/m);
      const foot=tg.feet[0].clone().lerp(tg.feet[1],.5).sub(mount).multiplyScalar(1/m);
      const ankleX=foot.dot(f)-.045,ankleY=foot.dot(u)+.087-.06/m;
      // Contact patches sampled on each bike mesh, relative to the seated hips.
      // Front and rear boots are staggered along the crown of the saddle.
      let pads;
      if(surf){
        const [x1,y1,x2,y2,z]=({
          moto140:[.081,-.098,-.212,-.102,.048],
          moto175:[.084,-.074,-.195,-.036,.049],
          moto220:[.086,-.034,-.195,-.004,.047],
          yellow:[.023,-.074,-.158,-.029,.059],
          trail:[-.021,-.054,-.211,-.051,.035],
          naked:[-.018,-.127,-.173,-.082,.047],
          electric:[.058,-.077,-.202,-.061,.052],
          solstice:[.058,-.096,-.124,-.074,.046],pulse:[.057,-.106,-.107,-.084,.044],
          jackal:[.054,-.108,-.135,-.089,.049],helios:[.046,-.084,-.122,-.058,.049],
          ember:[.054,-.083,-.124,-.086,.05],seraph:[.054,-.089,-.124,-.094,.05],kraken:[.054,-.094,-.124,-.085,.05],
          onyx:[.048,-.086,-.127,-.066,.05],ronin:[.065,-.082,-.142,-.067,.05],
          mantis:[.047,-.089,-.117,-.078,.057],vesper:[.048,-.077,-.112,-.068,.042]
        })[tg.vid]||[.06,-.08,-.18,-.08,.05];
        const deck=from(mount,-.047*lean*k/m,0);
        pads=[from(deck,x1,y1+.091,-z),from(deck,x2,y2+.091,z)];
        const center=pads[0].clone().lerp(pads[1],.5);
        const rise=.28*pulse(w/.39)+.72*pulse((w-.33)/.67);
        const height=.775+.008*rock;
        seat.lerp(from(center,-.016+.017*sway,height,.018*rock),rise)
          .addScaledVector(f,.054*m*moving);
      }else if(pegs){
        // Leave a little travel in the knees and follow the handlebar height.
        const height=Math.min(ankleY+.767,reach.dot(u)+.322);
        const x=Math.min(.162,ankleX-.104)-.054*wheel110+.043*stop110;
        seat.lerp(from(mount,x+.012*rock,height+.011*sway,.012*rock),w)
      }else if(chair||special){
        const dx=reach.dot(f)-(chair?.186:.295);
        const dy=Math.max(.041,reach.dot(u)+(chair?.065:.042));
        seat.lerp(from(mount,dx,dy+.008*rock,special?.033:0),w)
            .addScaledVector(u,(chair?.088:.048)*m*moving);
      }else{
        seat.add(offset(-.026*w,.037*w,(-.032+.008*rock)*w))
      }
      function torso(bow){
        if(surf)return bow+(.045+.034*rock+.43*weight110-bow)*w+.28*moving;
        if(pegs)return Math.max(bow,.73*w+.075*moving)+.057*w;
        if(chair||special)return bow+((chair?-.078:.242)+.031*rock-bow)*w+.151*moving;
        return bow+.107*w
      }
      function support(){
        if(surf)return;
        // Settle the pelvis within reach of the occupied grips and pegs,
        // including long forks, low sport bars and the high E-Trail saddle.
        const links=[],shift=new V();
        for(let i=0;i<2;i++){
          const side=DSIDE[i],arm='upperarm_'+side,leg='thigh_'+side;
          if(!one||i)links.push([from(tg.hands[i],-.008,.056).sub(dpos(D,arm)),
                                    m*(D.len[arm]+D.len['forearm_'+side])*.989]);
          if(!chair&&(!special||i)){
            const ankle=from(tg.feet[i],-.045,.087).add(new V(0,-.06,i?.068:-.068));
            links.push([ankle.sub(dpos(D,leg)),m*(D.len[leg]+D.len['shin_'+side])*.991])
          }
        }
        const delta=new V();
        for(let pass=0;pass<3;pass++)for(const [target,radius] of links){
          delta.copy(target).sub(shift);
          const d=delta.length();
          if(d>radius)shift.addScaledVector(delta,1-radius/d)
        }
        if(shift.lengthSq()>1e-10){
          shift.multiplyScalar(Math.min(1,w*12));seat.add(shift);
          D.wrap.position.add(shift);D.wrap.updateMatrixWorld(true)
        }
      }
      function boot(i,T,pole,P,length){
        if(chair||special&&!i){
          // Tuck the boot past the bar before extending over the front fender.
          const side=i?1:-1,step=w,arc=Math.sin(Math.PI*step);
          const dir=offset(1,(chair?.185:.286)+.06*rock,special?.176:side*.058);
          const end=P.clone().add(dir.setLength(length*(chair?.981:.958)));
          T.lerp(end,step).add(offset(.151*arc,.342*arc,side*.068*arc));
          const r=T.clone().sub(P);
          pole.lerp(offset(-r.dot(u),r.dot(f),side*.132),arc);
          pole.addScaledVector(u,step*.81);
          return (chair?.91:1.06)*step
        }
        if(!surf)return 0;
        const step=i?pulse((w-.161)/.617):pulse(w/.564);
        const raise=Math.sin(Math.PI*step);
        T.lerp(pads[i],step).addScaledVector(u,.116*m*raise);
        T.z+=(i?1:-1)*.179*m*raise;
        pole.z+=(i?1:-1)*(.42*raise-.246*step);
        return 0
      }
      const lift=surf?pulse(w/.66):w;
      function arms(){
        if(!surf&&!one)return;
        for(let i=0;i<(one?1:2);i++){
          const side=DSIDE[i],sign=i?1:-1;
          const A=dpos(D,'upperarm_'+side),hand=tg.hands[i];
          const span=(D.len['upperarm_'+side]+D.len['forearm_'+side])*m;
          const ray=surf?offset(-sign*.25+.053*rock,.094+sign*.135*sway,sign):
            offset(-.3+.079*sway,.90+.18*rock,-.87);
          const wrist=A.clone().add(ray.setLength(span*.981));
          const arc=Math.sin(Math.PI*lift);
          hand.lerp(from(wrist,.008,-.056),lift).add(offset(.05*arc,.109*arc,sign*.121*arc));
          const delta=from(hand,-.008,.056).sub(A);
          if(delta.length()>span*.989)hand.copy(from(A,.008,-.056)).add(delta.setLength(span*.989))
        }
      }
      function hands(){
        if(!surf&&!one)return;
        for(let i=0;i<(one?1:2);i++){
          const side=DSIDE[i],name='hand_'+side;
          const ray=dpos(D,name).sub(dpos(D,'forearm_'+side)).normalize();
          daim(D,name,offset(.08,-1,i?-.025:.025).normalize().lerp(ray,lift))
        }
      }
      return {torso,support,boot,arms,hands}
    }
    function buildAirRig110(){
      const id=action,w=amp,sweep=Math.sin(Math.PI*w);
      const axis=(x,y,z=0)=>f.clone().multiplyScalar(x).addScaledVector(u,y).add(new V(0,0,z));
      const at=(base,x,y,z=0)=>base.clone().addScaledVector(axis(x,y,z),m);
      const grips=tg.hands.map(h=>h.clone());
      const bar=grips[0].clone().lerp(grips[1],.5);
      const scissor=Math.sin((phase-.36)*Math.PI*3.65);
      const swing=Math.cos(Math.PI*pulse((phase-.212)/.55));
      const lazy=id===25||id===40,whip=id===23||id===39,nac=id===33||id===34;
      const grab=id===36||id===37,vertical=id===27||id===28||id===41;
      let pitch,sideLean=0,look=0,hipTurn=1,arch=0;
      function travel(base,x,y,z,bow,arc=.12){
        seat.lerp(at(base,x,y,z),w).addScaledVector(u,arc*m*sweep);
        pitch=bow;
      }
      if(whip||id===24){
        const s=id===23?1:-1;
        travel(mount,.05,id===24?.126:.072,s*(id===24?.125:.103),id===24?1.04:.88,.025);
        sideLean=s*(id===24?.49:.235);look=-.53;hipTurn=.48
      }else if(lazy){
        travel(mount,.065,.083,0,id===25?-1.45:-1.54,.051);look=.31;
      }else if(id===26){
        travel(bar,.095,.415,0,-1.51,.23);look=.47;
      }else if(vertical){
        // Ruler continues past vertical as the bike pitches up. Keep the spine in line.
        if(id===28)travel(bar,.53,.677,0,3.86,.32);
        else if(id===27)travel(bar,.079,.967,0,3.03,.17);
        else travel(bar,.077,.667,0,2.86,.23);
        look=id===41?-.96:-.48;
      }else if(id===29||id===30){
        const s=id===30?swing:1;
        travel(bar,-.336,.305,.244*s,.94,.14);sideLean=-.24*s;look=-.56;hipTurn=.58
      }else if(id===31||id===32){
        travel(bar,-.277,.216,id===31?-.067:.081,.59,.118);
        look=-.28;hipTurn=.51
      }else if(nac){
        travel(bar,-.651,.311,-.306,1.58,.143);sideLean=.39;look=-.63;
      }else if(id===35){
        travel(bar,-.066,.195,0,-.257,.255);look=.29;hipTurn=.24
      }else if(grab){
        travel(bar,-.851,.286,.054,1.65,.13);look=-.76;
      }else if(id===38){
        travel(bar,-.154,.057,0,-1.026,.067);look=.58;hipTurn=.65;
      }else if(id===42){
        travel(bar,-.908,.233,0,1.68,.127);look=-.78;
      }else if(id===43){
        travel(bar,-.112,.775,0,-.112,.138);look=.25;
      }else if(id===44){
        travel(bar,.124,.334,0,-1.521,.188);arch=-.39;look=-.64;hipTurn=.37
      }
      function torso(bow){
        const pose=(joint,factor,target,side)=>{
          const angle=bow*factor+(target-bow*factor)*w;
          daim(D,joint,tilt(angle).add(new V(0,0,side*sideLean*w)));
        };
        pose('hips',.36,pitch*hipTurn,.6);
        pose('spine',.94,pitch-arch,.92);
        pose('chest',1.12,pitch+arch,1.12);
        pose('neck',.44,pitch+arch+look*.68,.68);
        pose('head',.15,pitch+arch+look,.24);
        if(vertical)tg.inverted110=Math.min(1,3.4*w)
      }
      function arms(){
        // Let go before reclining, catch again before landing. Only the right
        // hand changes anchor for a seat grab or clears the Saran Wrap.
        const free=lazy||id===43,wrap=id===32;
        const hand=Math.min(1,w*(free?1.42:1.18));
        const palms=[],shoulders=[],shift=new V();
        for(let i=0;i<2;i++){
          const out=i?1:-1,s=DSIDE[i],P=dpos(D,'upperarm_'+s),h=tg.hands[i];
          shoulders.push(P);
          const length=m*(D.len['upperarm_'+s]+D.len['forearm_'+s]);
          const open=free||wrap&&i;
          if(grab&&i){
            const t=pulse(Math.min(1,w*1.68));
            h.lerp(at(mount,-.149,.027,.108),t).addScaledVector(u,.169*m*Math.sin(Math.PI*t));
          }else if(open){
            const ray=id===43?axis(-.11,.98,out*.28):wrap?axis(-.47,.73,.64):
              axis(-1,id===25?.144:.005,out*(id===25?.233:.128));
            h.lerp(P.clone().add(ray.setLength(length*.982)).addScaledVector(u,-.056*m),hand)
              .addScaledVector(u,.256*m*Math.sin(Math.PI*hand));
          }
          palms.push({h,open,length});
        }
        // Project onto both arm-reach spheres before solving elbows and knees.
        // This moves the entire skeleton, so the grips stay fixed without rubber arms.
        for(let n=0;n<3;n++)for(let i=0;i<2;i++){
          const {h,open,length}=palms[i];if(open)continue;
          const delta=at(h,-.008,.056).sub(shoulders[i]).sub(shift),d=delta.length();
          if(d>length*.985)shift.addScaledVector(delta,(1-length*.985/d)*Math.min(1,w*8))
        }
        if(shift.lengthSq()>1e-10){
          D.wrap.position.add(shift);seat.add(shift);D.wrap.updateMatrixWorld(true);
        }
        for(let i=0;i<2;i++){
          const {h,open,length}=palms[i];if(!open)continue;
          const P=shoulders[i].add(shift),delta=at(h,-.008,.056).sub(P);
          if(delta.length()>length*.989)h.copy(at(P,.008,-.056)).add(delta.setLength(length*.989));
        }
      }
      function leg(i,P,T,pole,length){
        if(whip||id===24||id===31&&i||id===32&&!i)return 0;
        const out=i?1:-1;
        const e=w,tuck=Math.sin(Math.PI*e);
        let dx=1,dy=0,dz=out*.105,ext=.987,shoe=.83,kx=.48,ky=1,kz=out*.2;
        let lift=.22,wide=.16,target;
        if(lazy||id===38){
          dy=id===40?-.015:-.137;dz=out*.248;shoe=.66;lift=.122;wide=.24
        }else if(id===26||id===35||id===31||id===32){
          dy=id===26?.068:id===35?.252:id===31?.32:.265;
          dz=id===32?.17-.57*swing:id===31?.103:out*.09;
          T.addScaledVector(f,.29*tuck*m);
          lift=.382;wide=id===32?.27*swing:.066;shoe=1.05
        }else if(vertical){
          dx=id===28?.664:id===27?-.179:-.07;dy=id===28?.77:1;
          shoe=id===28?-3.73:-2.91;kx=-1;ky=-.3;lift=.09;
          // Sweep backwards to clear the seat before coming up into the handstand.
          T.addScaledVector(f,-.58*m*tuck);
        }else if(id===29||id===30){
          const s=id===30?swing:1;
          dx=id===30?-.28-.46*(1-s*s):.76;dy=id===30?-.36+.51*(1-s*s):-.31;
          dz=s*(.86+out*.157)+out*.109;shoe=.34;kz=s*.2+out*.5;lift=id===30?.19:.36;
          if(id===30){kx=1;ky=-.23;kz=s*.64}
        }else if(nac||grab||id===42){
          const split=(id===34||id===37)?scissor:0;
          dx=nac?-.83:-1;dy=(nac?.095:id===42?.159:.04)+out*split*.694;
          dz=(nac?-.72:0)+out*(.112-.34*Math.abs(split));
          kx=.112;ky=-1;shoe=-1.37-out*split*.46;lift=.102
        }else if(id===43||id===44){
          target=at(grips[i],-.068,-.019,-out*.062);shoe=id===43?.21:.72;
          lift=.331;wide=.181;kx=1;ky=.55
        }
        if(!target)target=P.clone().add(axis(dx,dy,dz).setLength(length*ext));
        T.lerp(target,e).addScaledVector(u,lift*m*tuck);
        T.z+=out*wide*m*tuck;
        pole.lerp(axis(kx,ky,kz),e);pole.z+=out*.32*tuck;
        if(id===26||id===31||id===32||id===35){
          const r=T.clone().sub(P);
          pole.lerp(axis(-r.dot(u),r.dot(f),out*.17),tuck)
        }
        return shoe*e
      }
      return {torso,arms,leg}
    }
    if(photo){
      const [dx,dy,dz]=[[.36,.38,0],[-.94,.49,0],[.55,.52,0],[-.65,.88,0],[-.78,.72,0],[-.55,.56,.22],[.035,.70,0]][action-16];
      seat.addScaledVector(f,m*dx*amp).addScaledVector(u,m*(dy*amp+.19*Math.sin(Math.PI*amp)));
      seat.z+=m*dz*amp
    }
    const can=action===10?amp:0,star=action===11?amp:0,nac=action===12?amp:0;
    const heel=action===13?amp:0,arc=action===14?amp:0,one=action===15?amp:0;
    seat.addScaledVector(u,m*(.32*can+.35*star+.23*nac+.38*heel+.41*arc));
    seat.addScaledVector(f,m*(.07*can-.21*heel+.35*arc-.13*nac));
    seat.z+=m*(can*.23-nac*.19);
    const rock=action===4?amp:0,split=action===5?amp:0,hart=action===6?amp:0,cliff=action===7?amp:0,shaolin=action===8?amp:0,indian=action===9?amp:0;
    const free=action===1?amp:0,kick=action===2?amp:0,fly=action===3?amp:rock||hart||indian||one;
    seat.addScaledVector(u,m*(.37*split+.47*shaolin+.82*cliff)).addScaledVector(f,m*(.39*cliff-.14*shaolin-.1*split));
    if(kick)seat.addScaledVector(u,kick*.146*m);
    if(fly&&tg.hands?.every(Boolean)){
      const above=tg.hands[0].clone().lerp(tg.hands[1],.5).addScaledVector(f,-.824*m).addScaledVector(u,.25*m);
      above.addScaledVector(u,m*(.42*hart+.1*indian)).addScaledVector(f,.32*hart*m);
      seat.lerp(above,fly)
    }
    const stance116=tg.plant116&&!boarding&&!amp&&!tg.four?plantLegs116(D,seat,tg,m,f,u,mono):null;
    D.wrap.scale.setScalar(m);D.wrap.rotation.set(0,0,az);
    D.wrap.position.copy(seat).sub(_rot.copy(D.H0).multiplyScalar(m).applyAxisAngle(_Z,az));
    D.wrap.updateMatrixWorld(true);
    const speed=tg.live?Math.min(1,Math.abs(bike.vx||0)/(PX_PER_M*10)):0;
    const reach=tg.hands?.[0]?.clone().sub(seat);
    if(reach&&tg.hands[1]&&!tg.waving)reach.lerp(tg.hands[1].clone().sub(seat),.5);
    const run=reach?reach.dot(f)/m:.5,rise=reach?reach.dot(u)/m:.16;
    const base=mono?.04:bug?.18:tg.sport?.81:tg.four?.36:Math.max(.28,Math.min(.85,.43+.94*(run-.51)-.68*(rise-.16)));
    let bow=Math.max(-.095,Math.min(1.12,base+.45*lean+(tg.noLean?0:speed*.095)-(tg.bow||0)));
    // Follow the outside grip in a turn. Aim the torso before extending either arm.
    if(!mono&&!bug&&!boarding)for(let i=0;i<(tg.waving?1:2);i++){
      const h=tg.hands?.[i];if(!h)continue;
      const d=h.clone().sub(seat).multiplyScalar(1/m),x=d.dot(f)-.008,y=d.dot(u)+.056;
      const z=d.z-(i?1:-1)*.148,r=.424,a=.522,L=Math.hypot(x,y);
      const cone=Math.acos(Math.max(-1,Math.min(1,(r*r+L*L+z*z-a*a)/(2*r*Math.max(.001,L)))));
      bow=Math.max(bow,Math.min(1.25,(Math.atan2(x,y)-cone)*1.18+.02))
    }
    if(boarding)bow=.044+(bow-.044)*hold+.164*Math.sin(Math.PI*hold)+.128*Math.sin(Math.PI*transfer);
    bow+=(1.49-bow)*fly+(.032-bow)*free;
    bow+=(.02-bow)*cliff+(.29-bow)*split+(.72-bow)*hart+(.22-bow)*shaolin;
    bow+=(.07-bow)*star+(.52-bow)*can+(.17-bow)*heel+(.81-bow)*nac+(-.54-bow)*arc;
    if(photo)bow+=([-.14,1.42,-.36,1.28,1.86,1.65,.87][action-16]-bow)*amp;
    if(weight110)bow+=wheel110*.04+stop110*(1.086-bow);
    if(streetPose110)bow=streetPose110.torso(bow);
    if(air110){air110.torso(bow);air110.arms()}
    else{
    daim(D,'hips',tilt(bow*.36));daim(D,'spine',tilt(bow*.94));daim(D,'chest',tilt(bow*1.12));
    daim(D,'neck',tilt(.44*bow));daim(D,'head',tilt(.15*bow-(tg.nod||0)));
    if(streetPose110)streetPose110.support();
    }
    if(photo&&tg.hands?.every(Boolean))for(let i=0;i<2;i++){
      const out=i?1:-1;
      if(splitV||pike||hook||cross&&i)continue;
      const palm=bird?dpos(D,'upperarm_'+DSIDE[i]).addScaledVector(u,.50*m).addScaledVector(f,-.16*m):
         mount.clone().addScaledVector(f,(cross?-.15:tailFlip?-.43:-.34)*m).addScaledVector(u,.052*m);
      palm.z+=out*m*(bird?.32:.116);
      const grab=motion(.30,.35);
      tg.hands[i].lerp(palm,grab).addScaledVector(u,.16*m*Math.sin(grab*Math.PI))
    }
    if((star||one)&&tg.hands?.every(Boolean))for(let i=0;i<2;i++){
      if(one&&!i)continue;
      const shoulder=dpos(D,'upperarm_'+DSIDE[i]);
      const palm=shoulder.addScaledVector(u,m*(star?.36:.52)).addScaledVector(f,m*(star?.18:-.29));
      palm.z+=(i?1:-1)*(star?.41:.25)*m;
      tg.hands[i].lerp(palm,amp)
    }
    if((free||rock||cliff)&&tg.hands?.every(Boolean))for(let i=0;i<2;i++){
      const shoulder=dpos(D,'upperarm_'+DSIDE[i]);
      const palm=shoulder.addScaledVector(u,(cliff?.49:rock?.092:.236)*m).addScaledVector(f,(rock?-.4:cliff?-.08:-.112)*m);
      palm.z+=(i?1:-1)*(rock?.3:cliff?.17:.416)*m;
      tg.hands[i].lerp(palm,rock?rock*Math.max(0,Math.min(1,(.36-Math.abs(phase-.5))*7)):amp)
    }
    if(streetPose110)streetPose110.arms();
    if(mod110&&amp&&tg.hands?.every(Boolean))for(let i=0;i<2;i++){
      const out=i?1:-1;
      if(!(mod110==='both'||mod110==='cross'||mod110==='suicide'||mod110==='wave'&&i||mod110==='left'&&!i))continue;
      const P=dpos(D,'upperarm_'+DSIDE[i]),ray=f.clone().multiplyScalar(mod110==='suicide'?-.94:mod110==='cross'?0:-.31);
      ray.addScaledVector(u,mod110==='suicide'?-.23:mod110==='cross'?.035:.67+.13*beat);
      ray.z=out*(mod110==='cross'?1:mod110==='suicide'?.25:.48);
      tg.hands[i].lerp(P.add(ray.setLength(.51*m)),amp)
    }
    // Solve the older air poses in the same rotating frame as the new ones.
    // Translate the rider before solving the knees, keeping occupied grips fixed.
    if(amp>0&&(action>0&&action<=22||mod110)&&tg.hands?.every(Boolean)){
      const wristLinks110=[],shift=new V(),delta=new V();
      const palm=f.clone().multiplyScalar(.008*m).addScaledVector(u,-.056*m);
      for(let i=0;i<2;i++){
        const s=DSIDE[i],upper='upperarm_'+s;
        const release=mod110==='both'||mod110==='cross'||mod110==='suicide'||
            mod110==='wave'&&i||mod110==='left'&&!i;
        const detached=free||cliff||star||bird||one&&i||release||
            rock&&Math.abs(phase-.5)<.36;
        const radius=(D.len[upper]+D.len['forearm_'+s])*m*.988;
        const base=dpos(D,upper).add(palm);
        wristLinks110.push({base,h:tg.hands[i],radius,detached});
      }
      // Average the first corrections to avoid bias towards the left grip.
      const correction=new V();
      for(let n=0;n<6;n++){
        let valid=true;
        correction.set(0,0,0);
        let outside=0;
        for(const {base,h,radius,detached} of wristLinks110){
          if(detached)continue;
          delta.copy(h).sub(base).sub(shift);
          const d=delta.length();
          if(d>radius+.00001){
            (n<3?correction:shift).addScaledVector(delta,1-radius/d);
            outside++;valid=false
          }
        }
        if(valid)break
        if(n<3)shift.addScaledVector(correction,1/outside)
      }
      if(shift.lengthSq()>1e-10){
        shift.multiplyScalar(Math.min(1,amp*16));
        seat.add(shift);D.wrap.position.add(shift);D.wrap.updateMatrixWorld(true)
      }
      for(const {base,h,radius,detached} of wristLinks110)if(detached){
        base.add(shift);h.addScaledVector(shift,amp);
        delta.copy(h).sub(base);
        if(delta.lengthSq()>radius*radius)h.copy(base).add(delta.setLength(radius))
      }
    }
    for(let i=0;i<2;i++){
      const side=DSIDE[i],out=i?1:-1,foot='foot_'+side,leg='thigh_'+side,shin='shin_'+side;
      const P=dpos(D,leg),raw=tg.feet?.[i];
      const T=raw?raw.clone().sub(new V(0,.06,0)).addScaledVector(u,.087*m).addScaledVector(f,-.045*m):seat.clone().addScaledVector(u,-.46*m);
      if(raw&&!tg.four)T.z+=out*.068;
      const pole=f.clone().addScaledVector(u,bug||mono?.84:.38);pole.z=out*(bug?.10:tg.four?.24:.32);
      let liftBoot=0;
      if(boarding&&(bug||mono)){
        const step=i?ease(.07,.63):ease(.38,.93);
        const plant=local(x0+(i?.071:-.039),deck+.107,-sideGap+(i?.095:-.099));
        T.lerp(plant,1-step).addScaledVector(u,(bug?.26:.17)*Math.sin(Math.PI*step));
      }else if(boarding){
        const onPeg=ease(i?.635:.51,i?.946:.83);
        const planted=local(x0+(i?.071:-.039),deck+.107,-sideGap+(i?.095:-.099));
        if(i){
          liftBoot=ease(.19,.50)*(1-ease(.6,.91));
          planted.addScaledVector(f,-liftBoot*(tg.four?.56:.70));
          planted.addScaledVector(u,(Math.max(y0+.215,deck+.996)-deck-.089)*liftBoot);
          planted.z+=(sideGap+.33)*ease(.36,.69)
        }else{
          const up=ease(.14,.39);
          planted.lerp(T,up);planted.addScaledVector(u,.06*Math.sin(Math.PI*up))
        }
        T.lerp(planted,1-onPeg);
        if(i)T.addScaledVector(u,.136*Math.sin(Math.PI*onPeg));
        if(i){const outTurn=ease(.08,.32)*(1-ease(.68,.93));pole.lerp(u.clone().multiplyScalar(.08).addScaledVector(f,.77).add(new V(0,0,1.42)),outTurn)}
      }
      if(photo){
        const len=(D.len[leg]+D.len[shin])*m,ext=reachOut;
        const [dx,dy,dz,r]=[
          [.70,.47,out*.82,.988],[-1,.12,out*.085,.99],[1,.18,out*.105,.99],
          [-.94,.55,out*.21,.76],[-.52,.91,out*.135,.77],[-.92,.24+out*.19,out*.42,.84],
          [.46,-.64,out*.22,.67]][action-16];
        const ray=f.clone().multiplyScalar(dx).addScaledVector(u,dy);ray.z=dz;
        const goal=hook&&tg.hands?.[i]?tg.hands[i].clone().addScaledVector(u,.08*m).addScaledVector(f,.115*m):P.clone().add(ray.setLength(len*r));
        const tuck=Math.sin(ext*Math.PI);
        T.lerp(goal,ext).addScaledVector(u,tuck*m*(hook?.52:.25));
        T.z+=out*tuck*m*(pike||splitV||hook?.40:.17);
        pole.lerp(f.clone().multiplyScalar(hook?1:bird||tail||cross?-.45:.2).addScaledVector(u,hook?.52:bird||tail||cross||tailFlip?-1:1),amp);
        pole.z=out*(.28+.32*tuck);
      }else if(star||heel||arc||(can&&!i)||(nac&&i)){
        const reach=(D.len[leg]+D.len[shin])*m*.98;
        const ray=f.clone().multiplyScalar(can?.94:star?-.42:nac?-1:heel?.92:.36);
        ray.addScaledVector(u,can?.05:star?-.5:nac?.27:heel?.42:1);
        ray.z=can?.51:star?out*.86:nac?-.38:heel?out*(.04+.58*Math.abs(beat)):out*.18;
        T.lerp(P.clone().add(ray.setLength(reach)),amp);
        pole.addScaledVector(u,(can||heel?1.12:-.77)*amp);
        pole.z+=amp*(can?.93:nac?-.68:out*.28)
      }else if(split||cliff||shaolin||hart||indian){
        const length=(D.len[leg]+D.len[shin])*m*.982;
        const dir=f.clone().multiplyScalar(split?out*.97*beat:cliff?.14:shaolin?.88:hart?-.28:-.96);
        dir.addScaledVector(u,split?-.40:cliff?-1:shaolin?.29:hart?.98:.19+out*.44*beat);
        dir.z=out*(shaolin?.6:indian?-.18:split?.34:.12);
        T.lerp(P.clone().add(dir.setLength(length)),amp);pole.addScaledVector(u,-1.1*(hart+indian));
      }else if(kick||fly){
        const reach=(D.len[leg]+D.len[shin])*m*.975;
        const ray=f.clone().multiplyScalar(fly?-1:.42).addScaledVector(u,fly?.106:-.21);
        ray.z=out*(fly?.087:.88);
        T.lerp(P.clone().add(ray.setLength(reach)),kick||fly);
        pole.addScaledVector(u,-1.5*fly)
      }
      const boot110=air110?air110.leg(i,P,T,pole,(D.len[leg]+D.len[shin])*m):0;
      const streetBoot110=streetPose110?streetPose110.boot(i,T,pole,P,(D.len[leg]+D.len[shin])*m):0;
      if(mod110&&amp){
        if(mod110==='indy'){
          const sc=Math.sin((phase-.36)*Math.PI*3.8)*amp;
          const vertical=action===27||action===6;
          T.addScaledVector(vertical?f:u,out*.48*sc*m);
          T.z-=out*amp*m*(.12+.27*Math.abs(sc));
          pole.z+=.22*out*sc
        }else if(mod110==='curl'||mod110==='can'||mod110==='vertical'){
          const v=mod110==='vertical',c=mod110==='curl';
          const target=P.clone().addScaledVector(f,m*(v?-.13:c?-.49:-.55)).addScaledVector(u,m*(v?.78:c?.21:.09));
          target.z+=(v||c?out*.115:.55+out*.09)*m;
          T.lerp(target,amp);pole.addScaledVector(u,amp*(c?1.4:-1.1))
        }
      }
      if(hart||bird||tail){
        // Sweep behind the saddle instead of folding the ankle through the hip.
        const arc=Math.sin(amp*Math.PI);
        T.addScaledVector(f,-.43*m*arc);
        T.z+=out*.12*m*arc;pole.z+=out*1.44*arc
      }
      const parked116=stance116?.feet[i];
      const support119=parked116&&!mono;
      if(support119)stopStep119(parked116,P,f,tg.plant116,m,(D.len[leg]+D.len[shin])*m*.99982);
      if(parked116){
        const w=stance116.w,arc=Math.sin(w*Math.PI);
        const fromZ=T.z;
        T.lerp(parked116.foot,w);
        T.z=fromZ+(parked116.foot.z-fromZ)*Math.min(1,w*1.65)+out*arc*(mono?.079:.049);
        T.addScaledVector(u,arc*(mono?.036:.064));
        pole.lerp(new V(.84,.09,out*(mono?.92:.52)),w)
      }
      const [K,end]=twoBone(P,T,D.len[leg]*m,D.len[shin]*m,pole,support119?.995+.00492*stance116.w:.995);
      daim(D,leg,K.clone().sub(P));daim(D,shin,end.clone().sub(K));
      if(parked116){
        const w=stance116.w;
        clubBoot(D,side,(az+(mono?.339:-.046))*(1-w)+parked116.angle*w,-out*(.064+.125*w));
        const ankle=D.b[foot],localQ=ankle.getWorldQuaternion(new THREE.Quaternion());
        const counter=new THREE.Quaternion().setFromAxisAngle(f,-stance116.roll*w);
        ankle.quaternion.copy(ankle.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(counter).multiply(localQ));
        ankle.updateMatrixWorld(true)
      }else clubBoot(D,side,az+boot110+streetBoot110+(bug||mono?.339:-.046)*down-.31*liftBoot-1.31*fly+reachOut*([.93,-1.37,1.13,-.82,-.65,-1.05,.55][action-16]||0),-out*(.064+.22*liftBoot));
    }
    if(tg.hands?.every(Boolean))alignGrips(D,tg,m,az);
    if(streetPose110)streetPose110.hands();
    D.wrap.visible=true;D.wrap.updateMatrixWorld(true);
    if(driverOK(D))D.good=true;
    else{D.badPose=(D.badPose||0)+1;restDriver(D);D.wrap.updateMatrixWorld(true)}
  }
  function makeDriver(g,driverId=DRV_ID) {
    if (!g) return null; const root = g.scene, b = {}, modern=!!root.userData.club43;
    root.traverse(o => { if (o.isBone) b[o.name] = o; if (o.isMesh) { o.frustumCulled = false; o.castShadow = true; } });
    if (DNAMES.some(n => !b[n])) return null;
    // Keep facial colours and gear readable in strong daylight and in moonlight.
    root.traverse(o=>{
      if(!o.isMesh||modern)return;
      if(driverId==='B'&&o.material.name==='Hair'){
        const geo=o.geometry=o.geometry.clone(),p=geo.attributes.position;
        for(let j=0;j<p.count;j++){
          const y=p.getY(j),x=p.getX(j),z=p.getZ(j);
          if(y<1.018)continue;
          const lift=Math.max(0,1-Math.abs(y-1.136)/.112)*Math.min(1,Math.max(0,(x-.058)*13));
          p.setXYZ(j,x+.009*lift,y+.017*lift,z*(1+.075*lift));
        }
        p.needsUpdate=true;geo.computeBoundingSphere()
      }
      for(const m of [o.material].flat()){
        if(!m.map||m.userData.pitLight)continue;
        m.userData.pitLight=true;m.toneMapped=false;m.fog=false;
        m.onBeforeCompile=shader=>{
          shader.fragmentShader=shader.fragmentShader.replace('#include <output_fragment>',[
          'vec3 suit = diffuseColor.rgb;',
          'float value = dot(suit, vec3(.2126,.7152,.0722));',
          'suit = max(vec3(0.),mix(vec3(value),suit,1.31));',
          'float edge = pow(1.0-clamp(abs(normal.z),0.,1.),3.);',
          'float key = smoothstep(-.55,1.,dot(normal,normalize(vec3(.46,.78,.48))));',
          'outgoingLight = suit * (.46+.55*key) + .13 * min(outgoingLight,vec3(.98)) + edge*vec3(.056,.078,.121);',
          '#include <output_fragment>'].join('\n'))
        }
      }
    });
    const wrap = new THREE.Group(); wrap.add(root); wrap.updateMatrixWorld(true);
    const ax = {}, len = {}, rq = {}, p0 = new THREE.Vector3(), p1 = new THREE.Vector3(), qq = new THREE.Quaternion();
    for (const n of DNAMES) { b[n].getWorldPosition(p0); b[n].getWorldQuaternion(qq); const d = DNEXT[n] ? b[DNEXT[n]].getWorldPosition(p1).sub(p0) : new THREE.Vector3(...(modern?clubEnds:DEND)[n]);
      len[n] = d.length(); ax[n] = d.normalize().applyQuaternion(qq.clone().invert()); rq[n] = b[n].quaternion.clone(); }
    const H0 = b.hips.getWorldPosition(new THREE.Vector3()); wrap.visible = false;
    const hd0 = b.head.getWorldPosition(new THREE.Vector3()).sub(H0), t0 = Math.atan2(hd0.y, hd0.x), fm0 = b.foot_L.getWorldPosition(new THREE.Vector3()).add(b.foot_R.getWorldPosition(new THREE.Vector3())).multiplyScalar(0.5);
    root.traverse(o => { if (o.isSkinnedMesh) { o.frustumCulled = false; o.matrixAutoUpdate = true; o.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5); o.geometry.boundingBox = new THREE.Box3(new THREE.Vector3(-1e5, -1e5, -1e5), new THREE.Vector3(1e5, 1e5, 1e5)); } });   // v7.1: ни при каком боксе отсечения туловище не пропадает
    const torso = b.head.getWorldPosition(new THREE.Vector3()).distanceTo(H0);
    const dress=(modern?clubDress:dressRider)(root,b,driverId);dress(gearOn(driverId));
    const bindHands={},bindFeet={},bindPos={};
    for(const s of DSIDE){bindFeet[s]=b['foot_'+s].getWorldQuaternion(new THREE.Quaternion());bindHands[s]=b['hand_'+s].getWorldQuaternion(new THREE.Quaternion());for(const part of ['forearm_','hand_'])bindPos[part+s]=b[part+s].position.clone()}
    return { modern, wrap, b, ax, len, rq, H0, t0, fm0, torso, id: driverId,helmet:b.head.children.find(o=>o.name.startsWith("TC Helmet ")),dress,bindFeet,bindHands,bindPos };
  }
  const _a = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3(), _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), UPV = new THREE.Vector3(0, 1, 0);
  function daim(D, n, dir) { const b = D.b[n]; b.updateWorldMatrix(true, false); b.getWorldQuaternion(_q1); _c.copy(D.ax[n]).applyQuaternion(_q1);
    _q2.setFromUnitVectors(_c, _d.copy(dir).normalize()); _q1.premultiply(_q2); b.parent.getWorldQuaternion(_q2); b.quaternion.copy(_q2.invert().multiply(_q1)); b.updateMatrixWorld(true); }
  function dpos(D, n) { return D.b[n].getWorldPosition(new THREE.Vector3()); }
  function twoBone(P, T, l1, l2, pole, extension=.995) { const u = T.clone().sub(P), D = Math.max(1e-3, Math.min(u.length(), (l1 + l2) * extension)); if (u.lengthSq() < 1e-8) u.set(0, -1, 0); u.normalize();
    const a = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(l1 * l1 - a * a, 0)); const pv = pole.clone().addScaledVector(u, -pole.dot(u)).normalize();
    return [P.clone().addScaledVector(u, a).addScaledVector(pv, h), P.clone().addScaledVector(u, D)]; }
  // hip, head — Vector3 (мир или локальное пространство родителя wrap); hands/feet — [левая(z−), правая(z+)]; knees — необязательные подсказки
  function poseDriver(D, hip, head, hands, feet, knees, ks) {
    if(D.modern)return clubStand(D,hip,head,hands,feet);
    const k = ks || 1; for (const n of DNAMES) D.b[n].quaternion.copy(D.rq[n]);
    D.wrap.scale.setScalar(k); D.wrap.quaternion.identity(); D.wrap.position.copy(hip).addScaledVector(D.H0, -k); D.wrap.updateMatrixWorld(true);
    const d = head.clone().sub(hip); if (d.length() < 1e-3) d.set(0.3, 0.9, 0); d.normalize();
    daim(D, 'hips', new THREE.Vector3().lerpVectors(UPV, d, 0.5)); daim(D, 'spine', d); daim(D, 'chest', d);
    daim(D, 'neck', new THREE.Vector3().lerpVectors(d, UPV, 0.3)); daim(D, 'head', new THREE.Vector3().lerpVectors(d, UPV, 0.5));
    for (let i = 0; i < 2; i++) { const s = DSIDE[i], out = i === 0 ? -1 : 1;
      let P = dpos(D, 'thigh_' + s), [K, T2] = twoBone(P, feet[i], D.len['thigh_' + s] * k, D.len['shin_' + s] * k, knees && knees[i] ? knees[i].clone().sub(P) : new THREE.Vector3(1, 0.3, out * 0.3));
      daim(D, 'thigh_' + s, K.clone().sub(P)); daim(D, 'shin_' + s, T2.clone().sub(K)); daim(D, 'foot_' + s, new THREE.Vector3(1, -0.2, 0));
      P = dpos(D, 'upperarm_' + s); let [E, T3] = twoBone(P, hands[i], D.len['upperarm_' + s] * k, D.len['forearm_' + s] * k, new THREE.Vector3(-0.3, -0.6, out));
      daim(D, 'upperarm_' + s, E.clone().sub(P)); daim(D, 'forearm_' + s, T3.clone().sub(E)); daim(D, 'hand_' + s, D.modern?T3.clone().sub(E):new THREE.Vector3(...DEND['hand_' + s]));
    }
    D.wrap.visible = true; D.wrap.updateMatrixWorld(true);
  }
  // v7.1: фиксированная посадка. Туловище/бёдра/голова жёсткие (поза из утверждённой посадки), от физики берётся только наклон (lean) и положение посадки;
  // руки/ноги лишь мягко тянутся к рукояти/подножкам (blend), без перекручивания корпуса. hip — точка таза в мире, lean — угол корпуса (рад, против часовой при взгляде с +z), k — масштаб.
  const _Z = new THREE.Vector3(0, 0, 1), _rot = new THREE.Vector3();
  function driverOK(D) { for (const n of DNAMES) { const m = D.b[n].matrixWorld.elements; for (let i = 0; i < 16; i++) if (!isFinite(m[i])) return false; } return D.b.chest.getWorldPosition(_rot).distanceTo(D.b.hips.getWorldPosition(_c)) > 0.05 * D.wrap.scale.x; }
  function restDriver(D) { for(const name in D.bindPos)D.b[name].position.copy(D.bindPos[name]);for (const n of DNAMES) D.b[n].quaternion.copy(D.rq[n]); }
  const palmOffsets={A:[.032,-.021,-.001],B:[.021,.003,-.018],C:[.015,-.072,.011],D:[.035,-.049,-.002]};
  function alignGrips(D,tg,k,th){
    if(!tg?.hands?.every(Boolean))return;
    const az=tg.fwd?Math.atan2(tg.fwd.y,tg.fwd.x):th;
    const [x,y,z]=D.modern?[.008,-.056,0]:palmOffsets[D.id];
    const wrists=DSIDE.map((side,i)=>{
      const name='hand_'+side, m=k*D.b[name].scale.x;
      return tg.hands[i].clone().sub(new THREE.Vector3(x,y,i?z:-z).multiplyScalar(m).applyAxisAngle(_Z,az));
    });
    // Reach with the torso before solving the elbows. All rotations are relative to the bike.
    if(!tg.noLean&&!D.modern){
      const shoulder=dpos(D,'upperarm_L'),pivot=dpos(D,'spine'),arm=(D.len.upperarm_L+D.len.forearm_L)*k*.97;
      const ray=shoulder.clone().sub(pivot),delta=wrists[0].clone().sub(pivot);
      const r=Math.hypot(ray.x,ray.y),d=Math.hypot(delta.x,delta.y);
      const angle=Math.atan2(ray.y*delta.x-ray.x*delta.y,ray.x*delta.x+ray.y*delta.y);
      const maxAngle=Math.acos(Math.min(1,Math.max(-1,(r*r+d*d+(ray.z-delta.z)**2-arm*arm)/Math.max(1e-6,2*r*d))));
      const pull=Math.min(.72,Math.max(0,angle-maxAngle));
      if(pull>0){bendWorldZ(D,'spine',-pull);bendWorldZ(D,'neck',pull*.64)}
    }
    for(let i=0;i<2;i++){
      const side=DSIDE[i],upper='upperarm_'+side,fore='forearm_'+side,hand='hand_'+side;
      const P=dpos(D,upper),T=wrists[i],a=D.len[upper]*k,b=D.len[fore]*k;
      if((i&&tg.waving||tg.board!==undefined)&&P.distanceTo(T)>(a+b)*.994)T.sub(P).setLength((a+b)*.994).add(P);
      const reach=Math.max(1,P.distanceTo(T)/((a+b)*.992));
      const pole=new THREE.Vector3(-.38,-.67,(i?1:-1)*(D.modern?.50:1)).applyAxisAngle(_Z,az);
      if(tg.inverted110){
        const ray=T.clone().sub(P).divideScalar(k);
        pole.lerp(new THREE.Vector3(ray.y,-ray.x,(i?1:-1)*.73),tg.inverted110)
      }
      if(tg.board!==undefined&&tg.board<.31){
        const t=tg.board/.31;
        pole.lerp(new THREE.Vector3(-1,-.26,i?.17:-.17).applyAxisAngle(_Z,az),1-t*t*(3-2*t))
      }
      const [elbow]=twoBone(P,T,a*reach,b*reach,pole);
      daim(D,upper,elbow.clone().sub(P));
      D.b[fore].position.copy(D.b[upper].worldToLocal(elbow.clone()));
      daim(D,fore,T.clone().sub(elbow));
      D.b[hand].position.copy(D.b[fore].worldToLocal(T.clone()));
      D.b[hand].parent.getWorldQuaternion(_q1);
      _q2.setFromAxisAngle(_Z,az).multiply(D.bindHands[side]);
      D.b[hand].quaternion.copy(_q1.invert().multiply(_q2));
      D.b[hand].updateMatrixWorld(true);
    }
  }

  const softMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  function crewAction(D,hip,k,tg){
    if(!tg?.sit||!tg.live)return hip;
    const intro=window.tcArrival||0,stage=1-intro;
    const az=Math.atan2(tg.fwd.y,tg.fwd.x),sin=Math.sin,pi=Math.PI;
    const offset=(x,y,z)=>new THREE.Vector3(x*k,y*k,z*k).applyAxisAngle(_Z,az);
    const who='ABCD'.indexOf(D.id),replay=window.tcReel?.shot;
    const t=raceTime*2.7+who*1.2;
    const e=softMotion?.matches?0:1;
    const swing=sin(stage*pi)*e;
    const finish=mode==='finish'&&!replay&&(!window.tcArcade?.order||window.tcArcade.rank===1);
    const wave=finish?Math.min(1,finishTimer*3.9)*e:0;
    const fall=mode==='crash'?Math.min(1,(replay?.fallAge??crashTimer)*3)*e:0;
    const hit=tcFrame?.compression||[.035,.035];
    const work=Math.max(-.028,Math.min(.045,(hit[0]+hit[1]-.07)*.45));
    const motion=(started?sin(t)*.006:sin(performance.now()*.003+who)*.009)*e;
    tg.bow=(tg.noLean?.4:1)*(-.22*swing-.18*fall+.12*wave+motion-work*1.35);
    tg.nod=.08*swing-.26*fall+.16*wave+motion*1.4;
    let lift=motion+.37*work-(tg.vid==='trail'?.045:0);
    if(!tg.four&&intro>0&&tg.feet?.every(Boolean)){
      const arc=stage*stage*(3-2*stage);
      const far=tg.feet[0],near=tg.feet[1];
      far.add(offset(-.37*intro-.42*swing,-.24*intro+.58*swing,(.37-far.z/k)*(1-arc)));
      near.add(offset(-.13*intro,-.24*intro,.15*intro));
      lift+=.014*intro+.069*swing
    }
    if(wave&&tg.hands?.[1]&&!tg.noLean){
      tg.waving=true;
      const hand=hip.clone().add(offset(-.037+.085*sin(finishTimer*8)*wave,.716-.016*who,.22));
      tg.hands[1].lerp(hand,wave)
    }
    return hip.clone().add(offset(.024*intro*(tg.four?0:tg.vid==='trail'?3:1),lift,tg.four?0:.128*intro))
  }
  function placeRider(D, hip, lean, k, tg) {
    if (!D) return; const ok = hip && isFinite(hip.x) && isFinite(hip.y) && isFinite(hip.z) && isFinite(lean) && isFinite(k) && k > 0.2;
    if (!ok) { D.badIn = (D.badIn || 0) + 1; if (D.good) { D.wrap.visible = true; } return; }
    restDriver(D);
    const board=D.modern&&tg?.live&&(tg.sit||tg.vid==='unicycle')&&!tg.guest&&window.tcArrival>0&&!softMotion?.matches;
    if(board)tg.board=1-window.tcArrival;
    else if(!tg?.guest)hip=crewAction(D,hip,k,tg);
    const th = Math.max(-1.3, Math.min(1.3, lean));
    if(D.modern&&tg)return clubSeat(D,hip,k,tg,th);
    { const hs = SIT.hipScale || 1, ih = 1 / hs; D.b.hips.scale.setScalar(hs); for (const n of ['spine', 'thigh_L', 'thigh_R']) D.b[n].scale.setScalar(ih); }   // v8: таз уже (меш был слишком объёмный), ноги и спина прежнего размера
    if (tg && tg.fwd && tg.sit) { hip = hip.clone().addScaledVector(tg.fwd, (tg.four?0:-(tg.vid==='trail'?-.123:tg.vid==='electric'||tg.vid==='naked'?.038:tg.sport?.094:.21) + SIT.hipLean * (D.ls || 0)) * k); }   // v8
    D.wrap.scale.setScalar(k); D.wrap.rotation.set(0, 0, th);
    if (tg && tg.feetAnchor) D.wrap.position.copy(tg.feetAnchor).sub(_rot.copy(D.fm0).multiplyScalar(k).applyAxisAngle(_Z, th));    // стоя: стопы на площадке
    else D.wrap.position.copy(hip).sub(_rot.copy(D.H0).multiplyScalar(k).applyAxisAngle(_Z, th));
    D.wrap.updateMatrixWorld(true);
    { const a = tg && tg.noLean ? 0 : LEAN_SIGN * LEAN_MAX * leanStep(D) + (tg && tg.sit ? (tg.sport?.045:.36)+(D.id==='A'?(tg.sport?.34:.22):D.id==='D'?.09:0) : 0); if (Math.abs(a) > 1e-4) { for (const nm of ['spine', 'chest', 'neck', 'head']) bendWorldZ(D, nm, a * LEAN_SPLIT[nm]); D.wrap.updateMatrixWorld(true); } }
    if(tg&&tg.sit){
      const speed=Math.min(1,Math.abs(bike.vx||0)/(PX_PER_M*9));
      const tuck=speed*.095+.061*(tcFrame?.load||0)+Math.max(-.07,Math.min(.07,(tcFrameSafe()-0.035)*1.18));
      bendWorldZ(D,'chest',-tuck+(tg.bow||0));bendWorldZ(D,'neck',tuck*.66+(tg.nod||0));
      function tcFrameSafe(){return typeof tcFrame!=='undefined'&&tcFrame?.compression?(tcFrame.compression[0]+tcFrame.compression[1])*.5:.035}

      for(const side of DSIDE)if(D.id==='C'||D.id==='D')D.b['hand_'+side].scale.setScalar(.81);const h=D.b.head;h.scale.setScalar(D.id==='A'?1.03:1.13);
      bendWorldZ(D,'neck',tg.sport?(D.id==='A'?.145:.32):.16);
      if(D.id==='B')bendWorldZ(D,'head',.08);
      h.updateWorldMatrix(true,false);h.getWorldQuaternion(_q1);
      _q2.setFromAxisAngle(new THREE.Vector3(0,1,0),-.32*turnInput);
      _q1.premultiply(_q2);h.parent.getWorldQuaternion(_q2);h.quaternion.copy(_q2.invert().multiply(_q1));
      D.wrap.updateMatrixWorld(true)
    }
    if(tg?.sit){
      alignGrips(D,tg,k,th);
      if(D.helmet.visible){
        const az=tg.fwd?Math.atan2(tg.fwd.y,tg.fwd.x):th;
        const yaw={A:-.17,B:-.09,C:-.2,D:-.13}[D.id];
        D.b.head.getWorldQuaternion(_q1);
        _q2.setFromAxisAngle(_Z,az-.045+(tg.nod||0)-.05*(D.ls||0));
        D.helmet.quaternion.copy(_q1.invert()).multiply(_q2).multiply(_q2.setFromAxisAngle(UPV,yaw))
      }
    }
    if (tg) for (let i = 0; i < 2; i++) { const s = DSIDE[i], out = i === 0 ? -1 : 1, f = tg.f == null ? 0.6 : tg.f;
      const pole = new THREE.Vector3(1, 0.3, out * 0.3).applyAxisAngle(_Z, th);
      if (tg.feet && tg.feet[i]) { const P = dpos(D, 'thigh_' + s), T0 = dpos(D, 'foot_' + s), T = T0.clone().lerp(tg.feet[i], tg.ff == null ? f : tg.ff); if (isFinite(T.x + T.y + T.z)) { const [K, T2] = twoBone(P, T, D.len['thigh_' + s] * k, D.len['shin_' + s] * k, pole);
          daim(D, 'thigh_' + s, K.clone().sub(P)); daim(D, 'shin_' + s, T2.clone().sub(K)); daim(D, 'foot_' + s, new THREE.Vector3(1, -0.2, 0)); } }
      if ((!tg.sit||!tg.hands?.every(Boolean)) && tg.hands && tg.hands[i]) { const P = dpos(D, 'upperarm_' + s), T0 = dpos(D, 'hand_' + s), T = T0.clone().lerp(tg.hands[i], f); if (isFinite(T.x + T.y + T.z)) { const [E, T3] = twoBone(P, T, D.len['upperarm_' + s] * k, D.len['forearm_' + s] * k, new THREE.Vector3(-0.3, -0.6, out));
          daim(D, 'upperarm_' + s, E.clone().sub(P)); daim(D, 'forearm_' + s, T3.clone().sub(E)); daim(D, 'hand_' + s, new THREE.Vector3(...DEND['hand_' + s])); } } }
    if (tg && tg.seated) { for (let i = 0; i < 2; i++) { const s = DSIDE[i], out = i === 0 ? -1 : 1;
        const P = dpos(D, 'thigh_' + s), Lt = D.len['thigh_' + s] * k, Ls = D.len['shin_' + s] * k;
        const thA = new THREE.Vector3(1, -0.12, 0).applyAxisAngle(_Z, th).normalize(); const knee = P.clone().addScaledVector(thA, Lt);
        let shA = new THREE.Vector3(PK.shinX, PK.shinY, 0).applyAxisAngle(_Z, th).normalize();
        const ft = dpos(D, 'foot_' + s); const footLow = 0.06 * k;   // низ обуви ниже кости стопы
        if (tg.floorY != null) { const floor = tg.floorY + 0.015; if (knee.y + shA.y * Ls - footLow < floor) { const need = Math.max(-0.99, Math.min(0.99, (floor + footLow - knee.y) / Ls)); shA.y = need; const l = Math.hypot(shA.x, shA.y); shA.x = Math.sign(shA.x || 1) * Math.sqrt(Math.max(0, 1 - need * need)); shA.normalize(); } }
        daim(D, 'thigh_' + s, thA); daim(D, 'shin_' + s, shA); daim(D, 'foot_' + s, new THREE.Vector3(1, -0.1, 0)); }
      D.wrap.updateMatrixWorld(true);
      if (tg.floorY != null) { const bb = new THREE.Box3().setFromObject(D.wrap); /* only legs measured: via shin/foot bones */ const lo = Math.min(dpos(D, 'foot_L').y, dpos(D, 'foot_R').y, dpos(D, 'shin_L').y, dpos(D, 'shin_R').y) - 0.06 * k; D.legLow = lo; D.floorY = tg.floorY; if (lo < tg.floorY + 0.005) { /* подъём голени/бедра уже ограничен выше */ } } }
    D.wrap.visible = true; D.wrap.updateMatrixWorld(true);
    if (!driverOK(D)) { D.badPose = (D.badPose || 0) + 1; restDriver(D); D.wrap.updateMatrixWorld(true); } else D.good = true;   // защита от NaN/схлопывания: откат на фиксированную позу
  }
  // v7.1: наклон корпуса по кнопкам равновесия: изгиб в пояснице/спине (бёдра на седле), сглаживание ~0.15 с; ±27° = LEAN_MAX
  const LEAN_MAX = 0.62, LEAN_SIGN = -1;   // v8: ±35° (было ±27°) — наклон по стрелкам теперь хорошо виден
  const SIT = { back: 0.62, hipBack: 0.28, hipLean: 0.05, hipScale: 0.7 };   window.__SIT = SIT;   // v8: нейтральная посадка: корпус разогнут назад на 15°, таз чуть назад; при наклоне таз сдвигается вместе с весом
    // вперёд (lean>0) = вперёд по ходу = по часовой при виде с +z, поэтому знак −
  const LEAN_SPLIT = { spine: .46, chest:.34, neck:.1, head:.1 };
  function bendWorldZ(D, name, ang) { const b = D.b[name]; b.updateWorldMatrix(true, false); b.getWorldQuaternion(_q1); _q2.setFromAxisAngle(_Z, ang); _q1.premultiply(_q2); b.parent.updateWorldMatrix(true, false); b.parent.getWorldQuaternion(_q2); b.quaternion.copy(_q2.invert().multiply(_q1)); b.updateMatrixWorld(true); }
  function leanStep(D) { const now = performance.now(), dt = Math.min(0.1, Math.max(0, (now - (D.lt || now)) / 1000)); D.lt = now; const wl = rcLean, src = typeof wl === 'number' ? wl : rcLean, tgt = isFinite(src) ? Math.max(-1, Math.min(1, src)) : 0;
    D.ls = (D.ls || 0) + (tgt - (D.ls || 0)) * (1 - Math.exp(-dt / 0.15)); return D.ls < 0 ? D.ls * 0.6 : D.ls; }   // назад — мягче (корпус не запрокидывается)
  const SEAT = { ember:{k:1.14,f:.94},seraph:{k:1.14,f:.94},kraken:{k:1.16,f:.92}, onyx:{k:1.14,f:.94},ronin:{k:1.14,f:.94},mantis:{k:1.14,f:.94},vesper:{k:1.14,f:.94}, solstice:{k:1.14,f:.94},pulse:{k:1.11,f:.95},jackal:{k:1.16,f:.92},helios:{k:1.14,f:.94}, moto140: { k: 1.2, f: 0.85 }, moto175: { k: 1.2, f: 0.85 }, moto220: { k: 1.2, f: 0.85 }, quad:{k:1.04,f:1},buggy:{k:.79,f:1}, trail: { k: 1.12, f: .92 }, yellow: { k: 1.14, f:.94 },
    escooter: { k: 1.2, stand: 1, f: 1 }, naked: { k: 1.15, f: .92 }, unicycle: { k: 1.2, up: 0.06, f: 0.6 }, electric: { k: 1.16, f: .9 } };
  const SQ = z => z * 0.6;   // руки/ноги к оси: техника уже, чем плечи водителя
  function rideTargets(n, vid, up) { const sp = SEAT[vid] || {}; const sq = o => { const v = wpos(o); return v; };
    const hl = sq(n.grip_L||n.hand_L), hr = sq(n.grip_R||n.hand_R), fl = sq(n.peg_L||n.foot_L), fr = sq(n.peg_R||n.foot_R); [fl, fr].forEach(v => { if (v && vid!=='quad'&&vid!=='buggy') v.z = SQ(v.z); }); [fl, fr].forEach(v => { if (v) v.y += 0.06; });
    return { vid,hands: [hl, hr], feet: [fl, fr], f: sp.f, ff: sp.ff, stand: sp.stand }; }   // v7.2: ff — отдельная доля подтяжки стоп к педалям (BMX/триал)
Object.assign(SFX7.mp3,{"scooter_motor_loop":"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","atv_engine_loop":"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","unicycle_ring_loop":"SUQzBAAAAAAAIlRTU0UAAAAOAAADTGF2ZjYxLjcuMTAzAAAAAAAAAAAAAAD/83DAAAAAAAAAAAAASW5mbwAAAA8AAABPAAAxFAAGCg0QEBMWGh0dICMmKiotMDM2Njk9QEBDRklNTVBTVllZXWBjZmZpbXBwc3Z5fX2Ag4aJiY2Qk5aWmZygoKOmqayssLO2ubm8wMPGxsnM0NDT1tnc3ODj5unp7PDz9vb5/P8AAAAATGF2YzYxLjE5AAAAAAAAAAAAAAAAJAM8AAAAAAAAMRS9n64RAAAAAAAAAAAAAAAAAP/zYMQAFMgC3P9DGAAIAnJLbtwfD+CYPg+FwfBAMYJg/wQggCBmD4Pg+CAIAgCAJg+D4Pg+CAIAg5Pu6QfB8Hw+CGoBg+D4Ph8EAx/Of/lwfB99QIAgc/8uH//ggCGnyiqAAAAOXf23RsgAgThaZFomiQXQPKomLpvIXSNPMoCtlOtVRYZHYjoRpKW4ppH2HwjtGolNF6V/LyibX//zYsQ7LiJavR2YeAEl2/47f8nKODTdHNwCi335hBB4EamUS5U0zw9Hu5RtVvIfLleWFWr+Mzw1lHvj/j4hVy+3Bkj5lzLt9bP3um65h1tSsWtL7i/fv8YxqmMXgQfXe8QHtTaGni6NgbkfbniDDnojpQvDV0yk+6+PmJtVpRW59NW9rC/eBQohFooSQRgHKgERHEi9kq0hoG/xCVT/82LEEiNCprXZ2GgBCi1CoquG9kwpPV+otl/5SpSp1QAdArQc4exJAjyQSzVda2Z6PGIk/+29EfS03oput3QTMzRX2Saqtder3RmGjWp2Wm1S10WRd33atJl0F0XSZbKUzLs1upDMk/V8I7WWWRDSvxiNxhTlZCpWmVClv27t/denfzOfzjvzGM4CK0RcJZizmwjwMdZsVeXWdFGc//NixBUj63a1OMNHDT5URCnabH/1VS3p5Q1qW5Y5LCx17OpFFJk60Aqw2LOMpJ1PqR4zjreEejHUuIs+ENxCMjRnZ+WZHf7izFESqgxsnDKbH+FM4IExAaMYiV4pQyUkMn3Do7u9Ic3L7KRkLczkPVOQuoAFENPnroO5VO8si2Dqfwjd5jvX1QBQVLQeRgVioqxB9CIm93S5pDTTa//zYMQVInJWtnjKhw1hv+aetypTIO8/V1J1OMwfXbUQn4g2FAVf6K12qC6OMi3u5k+aagkgqs7UDqKgqtJThN9t+GbXbJmXPmoNP9ckITTXKsEJS7VItsSaSMJ24LAZTPXdTO8yMf6750b45NwNQd7J4uKjleL6x8zY+5vzfxjLTW0ANhk4sZFYgaPkWw8ev07kj/yQCefMlHXVmP/zYsQaIbqatdjChw2E95/5wyTDEdX3sdxrFQIDba31PfdzDT6L5ykzTyELREVImbMZ+MVJ7LISukNjIjKdP4z/Djp4RmhZ3IKRCaSqoLz13oCdqM+/Lg9nPVZZLnsHYnpttYuKijSUu4oWsDeSje6bvPFWa9fb/5mqAFC4ISdYkC2TMSaySIt9/3XXdS5IuKF/9lPg04jEDWM6vHT/82LEIx/p1r58zAbQCLgni41LUs4KFNpvqW7spFrqFcJBS7J1dbwniCmyuCtI6YUNO0v7r0ttMu5mWTfiAuGl6azsYZHHUMDm+mipc6wmx0ucO7E2ui6hY8RtbUKmUyJwiASwj0CYJniVgGGLGh1QwnhU7GireE2Ih2o/5VKKx/22BS0tennOZ6gaQcEHlFLmzcQiahtVdCrRDFY8//NixDMe0VKwmMwG0LrUyuf7ozM3sRGtVEqC2LOmxUHg4dcLUEWHx1rzyM6UAsQg6QFyzKUBU4dYaYlF5MONvFnFnxMIlJdUQIJSptjiJ23rLJzR6lUDBAkIkjOyBg+1bLEMd0AWgqeLWCUCMXeUw0uBY1j3/0SieZiKJUjvZ2IVr36SToU1VLA6lOy3pyUilN6Zh1dPLyplWdKVSf/zYMRHHDGStdjDRwjq6g3rGrYoiTUKEhd1Kax6GRQXq2qMXF0LXJkW6C873WG9D1d99zOnMa0DhUoJ1zX9lQzTbKWHO8RzTqpbiqSos9QW0p/IT3mgBGJ4QUC5o6pk4vmtrU6KlTddQkA9WWu53yjXQw01DOw0E2iBVIuEispiBgkWdPiJA4SBgXfNv3JpGTi0rCcs4Qj4XieaOP/zYsRlHrGCwdrEBtCmnAsekTGRQBSgRoGxQ3Jl7ksm792lEMMqB+5CExCGgveIgF7UJTAMcYNRJEOTlwGMQpirrGPHsiIhYipks5Ev34fmv6VABmh5dP/7sYIdIgpSUGHbxbu4NwA96oXUCAX/md/O/tpCSzJUls+5cvwvcyvx76C3OGjQnGPUaFQgUiWE8VciMrnBbcasHvNIQab/82LEeiBCfr3akgckuYbDO4IJkwhiFTgj2tYqpER6yk18t3BwZCW6043dvO7fBlcfeazl+rqL6LYjnYgzWFzsvh023U99JdEzTWi60HSRZb64mhtSplFycEzF6AtjNnqC307aWnGsHDd+LARVRg9e5Dm6YnjGsXGimZTVjrCdqkpLp5my+8Cbty7r2hJEqLW0dsXgZlcLjH7CCYes//NixIkd+cbGeMtHDF1Qd8OwnMw5xIIL6w/oPwTzE8/Gf3+phzu6s+BKMjsWTqqJuGumcVHlY6iIG8iUt2zhQS7kLYiv3y055ly3l5mR7VuKYxlZrEosBR6SkKqD21BlraNXAg6LFjpq4LCAaXMzpImMXMAA/aUqUQWCa6yHSb5GZZa6s8K4IC0H/SnSw/TYUfKZ5bXNycCmHXJtXv/zYMShHtIqzbqCxyojDbd/oOs4GOGl/3VrsPyqxKgyGQIYMBiaF4Z81wxAkSWSUeIFmiNOk8KuHkEtQSMRkJCoufFCbzQTCRVdiBI20ETekyMuRSsmgDTN7rTZy08kzi8YigBgECAnWst0VTjRmwqQx+4VULTcaUoFpY8zlBfkby+rqB4CGAJxMy8ip4V7X7rrU6VbBZiQepT00P/zYsS0HqGGvTrEBtRJd2uLiEzHSMKMKsFmBpIEAsCIGCt42Taaggq3Qweu5qgalhNYGg61cJlMUEqwZcLH1lWrnbrmxlbleyFUvKsnXMo2VRDCAVRkVipOwB9CKGi7ZLLr2s5kg5Mjhtow0POQNZ7/6IRlXJUqikdi3YcJIfWj/0tYgJrv3zfvewPGzMLOSXZpZ1F6p8GLP04e7Gb/82LEyR8JTr56w0a4tgC45sLyQ/cy7CYYRbZmUTyYdKdgbsQ0g4jBgH7Iud61vSO+99+/4DS2n5m/5q36/vynfgoCCDjVECVDG4bgOEJU4fNmIKqGxKxwUeNsaiZcZ+ZZ3//BGZoTFEwq+uW8GR2NZf9UXtUeCINlpc1LfM/pBiRPfDvC1BnXORCRCmYJG4W9rHszkkSqOSPREcnW//NixNwgGUKtOMtRCQeOdEDtEcH0KHEuWiCBB1mBASHVDybhhhVqCRQc+KxrhJFZ1T2FIWkYS2iBSyzI6SujJV91Nx1XMRHj7SlAjGnm6gLGCJfVEByTJJxHwIh7/5fk1aGjUXE7WoX6zv/9TtKymIOMwD/LoOtXqml3ed6mRECA6jCA6SajLoOLuZayuKHWIfsJlSBNvg9vzVuRWf/zYMTrJxOuobjJxyU8zp7zhoP73p32O8tx2heLUffLuLkikEH9a90CBbo906v358Xi+LKRtzJDpiOoZYL/yGoVQgliAHVVCcKp2NIrfNLEh/K6GwDXpttRCIcd//IHcUYO8cCpniP5C4Uxn/H1fePLf5G/fepcZ/drxs/hDvndvjfmRuT2738ltOay0suZy5lEo8gZieWkm+DmTP/zYsTdIDFOtdrLyj3FzrubJeXnrN3DSMECjuX7x1KuCnV09SQwjqCX2Hj5sHxRsm0mRQRSnJXfQLSdUl4pB1E0EY30l7TSztv/ltjXaMp8stt57Y29t87aVRYHCDbRkbIBEYVUXAx7guptudDuBpeUBMBP5Pq6xERA4J47S060jogGurtqajWsLojFNEU03fpKf9xBkYtVOlV1W3j/82LE7CocEqk408x8fSPM5nMjz5zIzmaXORL+cKw8zVxqf9ovsyMln1qiFTzJXtw1ATgwaPybb+J3CtZ+JltAf96lXFWdgqs7v9uiI2rVAwxx8jI2VGKwykmBzV0qjVBe6lIUD/ceXW8LrWctxzQrhj5MqWpahRNfR10fD+Fv11PR0tIkNFSniWMo4ml5TiOZWO3mXn8XpFChz/v5//NgxNMhEr652MQGfR2TpXhrZaU9z5CpefJuhcvp0G6Ic9LGdf8X+oC5aWmpVILfxd/By33OM9L/7QIAIPsEpIcAh9JwOdpNzRlPJ6w9eKqRRtnUUXCLiIGnpA0AHsHfKZs1SwoTTnUk63UrULiKjrpan1650hKXfqcqyMfdz/tbu1bj32lc5Xs7ZdF72V963JppQzCMIbqW3bJD//NixN0essK5uMQG1ZpXl34TQw9Oqn3lXlINVT0kMLhyFPVb8xmTx8IyxdxTtNXW8so9wM3g00OjVq86DL4yqYZxV4d11jCAiPIUoysJvockf612UAp5PrG4SiES2el8gqh3nVpsf3pDsnkghb6T3ssdEQPfu//NO2uniRtLYnmd83HxeKw4XLKqtLDdA6dWeeRzKnvFHxn8tjlp5//zYsTyJsM+pbDMjLn78Mt9n+55/G/htTRYjHM/RiOS5HtGOZjt0qWWZ5kn7MedILISHKOqetvu3951bHHvsYMvVegOBf5KEJwkTIssqKY4GKG6PCAxBKiRLay2lRdzWQClYHkfO/vBHZmxQgWmcexT5wElmHZmu51SLJj2xVU29338BSEDEttBQxWO2XtTaWQvSEiR4oWIPknGGsf/82LE5yQ7GqiYysctQ2JA0go5wFjBV5s+LNJMcUKRuQUNGLNpuOvcXFUyhQcQIqKOnhfyyanVCnmaGI4Bq0RgKixcMg2HBrfIkYpcrbFrD9ORbxXkHS3lfqzlzthE95liK2TNy7cWBMvM9SGtk1uswBvQYCazrKXroIVJDOkjC+fbJhTYrMzdXMg7F9/8qilakuTvsM5iOrmFQUNR//NgxOYgoVKtGMtXBuuDYAiyLF6LIINlWMy3FPN0Y3Os8tQ13Oephp8VWwhR2CqjUcsW0yQ518sHjLZiAP7fDT2iNHsVCM9B42BcJVxKpWVAyz2kFllfY6UXHiK9RhZbKBIO7z9VRWFOMcRN5BCl5oo+6gHrQ3bZbMylgtY6c42ja7ukVslKmMxKOFzLPQzOp7mRFRcS5QzskOEz//NixPImm5qlONRHDRLHoL7EDAJ2uDpLdEFyvDK8p1Y0tlMAaGgZUY6SG/rk07JUMz/8tUcoDdiIOesdKK8o8p4E6Qv5v9kl/JUCBQgHkQFYsRgKwUFvamws9jlnIRMMxcmQqRikFSbWG5EzBCRbS06zixOuvqQsykqkw/U3oa6OpneZBmu9bxGpYnnO+7CddDfSFe0J5mtpw3m/9v/zYsTnJNNirTjLRw25a3IfX8jOvg4JZjWymhLxJTF2rU8Xtro6fC8/yQf9Vwhlx8OL+TzDy8x/4AIKKNWQKxBcbAqgxHDc0IIM5l2JVCUc/bYFO5e51nLcLaAfglxyq1qCRaH62U9FIMA3MmdSbZsjU1Tf7Z9jye8t/Km0eF5maFKGOoppG2NIhikMacxRG7BQinmDXYS5ZTWKkWH/82LE4x+5PrXYxER9kmhiii0h0lwm1IGOruv8yDzdc4ioCNEUsy2UqbMTsZ00yutffp92z24N0fnVow0ZAyGBx+RToaTy3ggTFiaEShUubAicMEiyKtQtAUEGdkNNkeJRanl1JU1XAmzTO/MnqkHMnPnr5JZq3D+mR7IVC9SKSkaq/Sd902dDGOZe2ZoDB9EGt4sEpciaOVM+mQdh//NgxPQkC/qtuMNG0Ro5V1CKkKs4kJSZdw+jMpeoPEmiGKtDsJliNnRdneOfb+eijWh9IfsAYAwcIiQHWcFIlqo8qt4VwoDahCXDJApEd5psr6IkZ+oCMA5APo5ykeSaE6ehrdaZeOG/WSZ9Km/6mZpWU+FY1pMbWrvuVpwTM/I0OujKaJ8dQVM2ZFxE4DyJQ33enuqg+IYPlQKY//NixPIiw2aoeMzGWSYfVuTkRUwQLdPPxFpl4YWR2WHu7fm8Q6TwnYcZgvK2sRZe8sNY5LN/N16VEJBaYBXFEwudHBKi13WbEnMyukAEaE2OwClCZGvWYA1hkguwQsNMtSswmh6v2WpSklsbh8omVZdTMPrqSWP5CqrBwjxBLAYCMBGZ9SOXDciUmOgs3swRz1FuYIwcooylS8U7wv/zYsT3JJN+pnjTRrl3MGKER0E0YhR4GORSpOOTljA2VByfdF2c3pj8wY2+jvrOU3aHgpUC5qhHK0pO3AaoJe8hlt+NYRoCBiilBQkEAIaqqi0CQ90lY3GVR+MsvpM24EQiHqfW9ALmUAqAkh1Ts4FHPrfU26FeoOiG22l2VGkSP3cv3XKtjqzMQgt9zIz/Nl38SxrKU9oU2NOVy3f/82LE9CcrspyY1Aa5hzEa7Ujb6flwrWp6l/ghnnoN8e1wc+Z3m9nonQeS6NKJ7FtGo5rsz5t5tP2tnZ5vez2945jlfLnq3/2Yzw3r6z0XC45yagFCELBjyohxKqGDvQnDhnMCoEouV3gTjw3Bkdlc9z//ZCORyktA02XS2XQ5DW+1VNCgD+KydS3pu+sdBN3caIRB8GQfB4/sE6gQ//NgxOcnE+6dsNNM1KErLLUwD3m4YM5B69rmiS2QYkex7Eij1k59V+f0uci8+9Ir+xOJ0kPx9REON0FKOrCZ6Hyw+XKEKssss5p2E0f8l48/Fa29awg4dsG9xJS07NDi3n/u1BesV09qvE9P26xglD0ky1zP2Ofq0reiJmVRHWnPipkZJdybTxHF2iGFiIRcniiwXenjMZdzJBaR//NixNkc2TK6esNPCDMMkqPMqiYfOMgaMiIqbXUdNi1pyljNV3eIsqOIgmXlGUghq5hmwtd59aBj9Vlh+CSnSJUQwYIzQGLIict/iY+/y0DhGI2sU/Chf9MbX1GIT3nDqCDA1jAoeDxt1oIpsb6JsZGyKaLoalOqit1EsaQs7C5muREZStc/cTuyK0I7rkYlDHYstCY6R0Rou5focf/zYsT1JhNiqRDMUNEP5WMFFHInNHzEwxJ2sVkNlb1yyfMgKA2W0Ui38YDWJmtG57RjvSvbHgsXB6FuaNwSDDxkDiZZGUvtGru5QBTE4t6DhBVrlQGcMUmUkeaBlQ3ZRS8P/v69AzXqKB5SlM+ZdPqGGFeVIszi0lf5DnXzNzfNfQ5KaEkTgnMqOSBdaOUIL5SCTTp4Xcnc7XcqhO3/82DE7CMDCrE4y0bVbNqTDEz8sJNUlT0PJ1IyFzGmubQzaGR/mXW1pngy/56zcvSOdxtlIw3AUA6vDNRVChAircbGF5a6JbWKoYeZduoEAuHm4VZ7nASQOwZ6OWTyKlqBBstfom5o9Swy+ikySS+6MiFhjrzzOJmWzUoc1Y7Hu4ISWShUGFGDAgMiZjHBWmOFNsE5iTbAyQNjCMP/82LE7yGz/rEYzIZ9CXKCyDAlBhRKdxSBjC3jCk8WNRpmM1QxxgoaI5FQ8EuJJH9StYGw6ZNAr8Y6MCeGaymYIzhlIqJY9Ml+G0GVMbCJmRWLGWJWSiF78jMRltrBny/s8IbFvPJU3//cQ7PMlCw5t5ynmFgU++pV0V0NMHSN6DJvjbTPIcqvniPx6qGzf95zpJPLKX8/kYz6hUt+//NixPgplBagcNRG0FPO50pdCz7lKmfhSUBhEInYDXlrTo9QvFlMfTQZedQ0JFYQH0oe5StLBelKM4zySoc3DSBwQMJllO+htyDw26kNMEr3EOpoCSqBbWOs5YJJuIjwtih1vagEbKut9FvUJYVvvoVOxw8Qxe65IpuMcIhoIntBEh4uwywt/qvRDZI5mspuUMMbFssNIMCEgtx3qP/zYsThHyp2sJjDRwglpSUSDisCA3cGqn6thMoog8SGNPRu/psPrS00DI45HcEzmhw58VSzYg31J5GqAuRVRbilAwIcBs4BTDB43grILJ2sILILVBH5iTxjxn5swB1Lzy/D/+qOmwO0E1CkfXeh2VQB7zbXuqghoBIiAZr2oN0mdxcUQyqAh1MOBQgFf+WJT+G/75czKZlm9zTSGcv/82DE9CXr3qBwzEcNe/SsoIw6aSWnMQovds/Esgg9XsB+RGTh6+y8R9JKCUPZgUu2LMKXpPq6Ht+zou5aa7QCt392/aqDj1wDKBCnCDSKK/y0ABGm2uLbJoPxYUHJvy21Ll/7Kgq3031PUXf16VHfs/8cS9myt5JW5a5vX0+JhgKNasfvdTUlDUfDJfT5a504RWFuyylZhfOuILb/82LE6yTLFqnYy0cNdZtxyO0ZpSqUDTUYzIJwLHZqw/TQTiokh4o9OTZlgIyMxZCsnb+A26hZizMypIYMDm1xO32VV1Yj8DiCUYYkSAzIBEeSAaY2/qJFNC/2NlFPwgNHIrUZen+RTRViRo2m/nBP9ff9fb1lfahwNxJ4FG19A+qfdLyfJVOLlVhpR9Fw45rFtX7kWf0y4hSFnvW///NixOckswKseMrHLSU/CkUvg9uO+7PlTXKkQRPpwUkD8NFhTMuL8msPYY6eTjGRHef6diCbSXj5g0LNFQETTOGDx7qTeaL1BFAox8lQWEGAoIroKQa1iEItxVMxKwpOPkVA+O1JuQEPOGpkyrUsZx7aqFaCb5wUIVF0HR1otdGobhaco9G7kecnUWXeHxRehgwRPH1L2pEsK+f5dv/zYsTkI5titRjDxr6nAr6lLmVf1KHwlQbyf765fS+fnLa/O3OnTUkyp16R0z+3Kz65EDAjnglE1AT8FPbxllaMqAWGDitkVSrZdbdB5Nj/l85+2MkxcO2WavtS63/6UURaLA4Jl2Oq5gHJNFPqtP1r2BOxerZJKrUlQTciFmHtI2yMxRIeqr3zMqVk7Mnn5rDeGrEt8NTpn6st/Kn/82DE5SKDcrpYkYeBpSNHamiFEuLU2LgeEJyMoRu5FEL3hn252NsgfK5Fj3ehqdYE3M7jpM9122h2bJX/VRFChRkpGag28hGWXWxzWqyWtQqooQ4Zt0SYbPA+Gf7qDoCzgcKxpf8UjbsV1x294f7Z6TeoST/33XSRFt3G97lGz5K841VGxlN7tjd0rpNcdm9OlkalC6xp5EJT/+//82LE6iLTSrU4w0cN7FIcpJ3vUvwn9ULRk86SDtSdbVOQ8kWmTbJ75vLrnRcQit5urXXw5mzc9eft3fdrzNOItLvpk/7f6LU/loBVFblVAtZpKdmjivIj2+xEO1mQEgQ+0p2hpwMnsPWe55Rd6uyAGZ1D0F0lx4eB4Y+f+Ih7Ii+BUNVe1rLhaoXfnw0+lgfGmEILG0CJSFNUmG0n//NixO4n086lKMqNKeazLzN45YbWXPrFmtFrVkkjrL0rUFrxyHlVXo3RjKbs7izPehCCwaQgXhGFH1SCMOVS/CSmLRsYltuIDyf8GZiy55KTf/+JCJkaGhoBCxYaiMBLDQ85rds7/GFLlXPY4sWED/zb6bw+Zi8s5tlG2hSoGgnk3rv2BeWxDK5cZUIYcWhMesIURSoZtHwpHtSroP/zYsTeHGkSudjD1jymXNsX7HfMyBOYkEamDHK5PegVFCBx7hto0PizjmR/a2nkXZbv+iCAeNAXB2MPiJQ0FLtSNhkqSNNthBF3+TPQMxGoFtc/9kp630PxoyK38KqgKrzvrambILrDllOh2a6G+cPHEW3WOlMKad8shdsR3sCXs4uTJ8JlpOERJaam9apQouqU19CHhkUQ0OQFY8//82DE/CSDHqU41AcBVqxh5AgyfGsPBGLVqqJnqDu1M/UqZ55cGIvGMa0QnsYFZ93wLeCbIxEzjRFYsXUulJNC9nHBDpFu1xohR/WbPAwpByu3WEkO2Gpi2nnpQ+zUOq6tJSBPhYaGnGhgYk+q2O84YQPIJBi9pYafiM0zL6TSEHOMrdhtW0U3U/1zFXdLI6q2VRB5mSCVHJgjsLz/82LE+SR7jqiYy0cNdlygqs2gLDvJ6+BtxmDiovxNKBJij2fgpbH+X2KesvvbeTDf/MJVAwYwqjArEDosgshA2x2ZMGFLZ+ZUxgmm7x9g695X6s5biEIUwTRZJxdGFpr0/7KfUJYraup0HNk2c2IeN70EZoDCsKDAYhs2jkznPwpwKD7nwMV9q5DFd5iUtcwTiYFXdMlBK0OGhslH//NixPcjUeq0+MQQty4wao+qhiqnXkuGOgD1ijkykKU1V9COswct3PMsQEUWKc7Lw2MK2pfIBPRnOlf7c6gQni1MCsOFj5ijiI+WFORMoi2sGNER2dRO8ssThLPzITwD0ESLJJ5ksLKmmHqrdWigKsYhmbnEk/eylrIeWmQNSwxxFmMFrZv6XOfPU2aHw7qR4hpC2NI0RFIxWL4huP/zYMT5JnuesbjMBtWz91GcmpGpELN12EAweihSSkHCmOHImTiECZ0Ixi1zRKglis2nXpGYjrRtojftCuhl6/LDuhFL4g7lGQ8B9Ih2WleNlAu7mAups/dPUzbfZSUQe6M5b1u4oss5AKuhz5y3Ug2dPrqUuiplhUSiz1pylPTaD2A0NJdQe55jQp4NjCoqkeskLpogAJlbyaPEgf/zYsTuJiwCsRjMRr3WLZJMNA6TUlxY3SCIoJwMEVwmgCgEApcFHBpMWY/e9FpBovXts70CAkgIpYGYwcP+kgKG1fUdBtKmT8xJ6lefXScHA5e917vM5QX/ghIRYlPhlV0Wi/8P9pq9kWOCtFdV///kDRxV8LQq0ADAKlJNchjcy86VkXV6vm1nHOH2EY8Rs2KYV0DDwx1sMYsfICT/82LE5R7xSr04w1EIjwGI7rWzjGzodvfhuq4sFc2DY9BxEk8wbhHkwjAor3zA/fU+tSgdKqoRgG2ChGJAO4igUMgS3UvFmiBtqpPC0ivYcoHYnsl2Pf7eEZ17AoCBSB9ZVMwEdA5Rm+1TuyZnWoVweHsyVVVDx8mqLWz/HvTPh+YXf755aLz+Gns1vW3awmnl6LimMR/opIzTyyaf//NixPkkWxKp2MoHKadE+tffSeShFKRm0Lm+7XkrJIMeRrIozCuia+IPOEv7eTc7Up2M9V4Y3GxtrDWlojCrN2SUpqLvUb8xPhKM4VUCBAgHrZFUqzLnbgPQzmcwDRnzv4R8ms3p8WGGY8u2sGukTI8C0ERPzFQhZ7akaLqbnQsbJHdN/PLQygWxjfOV1Sm09lM9NlyJMs531+7yZ//zYMT3KZuWnJDUDQ35RC4RyfRw/+2WcHIw63x2MO5FWShfR1xmM02/+5BmfrXg9vKWP970Mjv7l6v2QN3ZpbXin1BKR2QPPJQlo3N+mTCue2Mri58yul+od7h+q5AqnmDfClPOySwup6+iYNU7dMJqR0NkP6bvsmRjmGy3MgjuK5e6esmcLlSnkrwRmQ4YFUJMPmR1RY7RzTR6DP/zYsTfIKIqrdjMhrXSkZkEEo4JAj104r3YM1+hA8WkhqdpBiOHf/rEfe0Z0ZX1bKJThQlveU7mblCIw+gNQnVgwzQSAVIjQFlDkRrtKHj7XPjdJzbZSZ3/qRh0qfLm4FKCDBxhzVdxhy1NPoLtWb1mQQA3Mqir8lZ3dCl245RJa9+w9zzUrTuTwqRcDvzB6Uyd0lpk16ti45jkdnL/82LE7CR71qhwy0btJCWb22XKqawjJDPQgsSL5LlThRafFV4wRSCAAC+rzZCc0e+LrZ211vl2SXTiHQUoGpCSONLJxnDHgrdinQQtByuviRA6rqyIAVA3Ovd1GgZg/jAmzVoASgoIHvtSdpuaBOiQKdnNv70zqdc+AyPc0irG3PeFzhKZMWZZOu+UNTCIbHkUI1BfTuOvmUpKW3Wp//NixOoiAzqxOMtG0S+iSKhq0VoUNZtg68PhMaVLjwL81Bi+S2fpPb4nvVv5Qqvgf7wIi15GAEIQ7F6iRohaL6Vnaxv7giUgPh6ItVV7r6cePCa2P/u4o8r5L1PFzpBPv5tVfv9/0Up0Oc7som9SiBEfbfGg5GanSlbquzKzNxasuNtWNPcyEg11TRCSmwOERV98nkWRr0xKG6nVYf/zYMTyIrMStbjLRtcXUi6OYhEg6yomSqSGZQlp2UhwyMtSKdpEbyJAb8v9Q4JoezN4wo3u1jeb1yLVA4cptbRjosHXtKUoOdxTDARoFlbCRYf6g1sDgN7ax1XgBawZAKgkkf4h4DM19f5+7W8fMHTmLw1nT6K/h23XN/rVeuzXu4ogwVYgODDABWIVzMrmHQwCKDWMqYlpUOwQ5f/zYsT2JQuKsnjBRykzzJRXIbVcM6JZ1e1Ftct23XRa0qbYt3pW2/f6Pc7W7bWS9KbJ22UT//FWNFRDrSPMlRDSgevkViT4shfA0W9qVmJ6TOrsyRT1m+hHFz6HW9Z2Ab8moDKAakdqXZiDefNv0lo84EEOxJFTKt6l3WMVVQgRHiUdCmIhyon1pcqndw7ZNNF55k/eEhjHglYy8Df/82LE8SSzpr26w8TzE3KrPNbWX5gKGnTs4S3HdsGtjhR+ijdtfY/vGP9Qx+sfyWKed9nplX9VEIwzVAphRGLiCQEGB611sAikI/xalxIqeqEqhDBi5t5rOX6qjp2BXwRoluXOwCIyr3akuu6IavGDWk9HQbrWWBimpZPJJLM3NkykWC0XuS1a6vYDLtm5ECyrIcqLY9WJl5GEyp2A//NixO4h0VKtOMQTDch4+MN1lioDimdYUmIC1jZHIZCjYJ0Nq1ivyoprhpuWTw2Wwt8i/DazuJtn6/fuCuXcQcay2hCOOVAMmAlPGitO/9KZ6KP0tyqFHWeDhhoUIqb/9bIEW/TTQtnO875c/n2v/PMVkTUBK/9XehooBr7ET0HjTxeVHB9/75/K07R6bEVsQ+3t550nQhXqb0pE0P/zYMT2JuuSoRjUhxGQkRcgaiNGN+ZPBZKsgldgSkACPO5lv6ZPeAXzs7TCIEs52++6Nmdyz//2cNKU1UMNEQMxgQjpT9L9U9SJmYinD+o4TXbuKogoymgW1zcAugzgYYKlS7QBIea/3dGpQ/FtboK73szlRec7/90aXc3LfpmDn0uvnCUwQ3UNRBBAQMjJFCFsYJWHDrsigkGZEP/zYsTpIgqqqRjJxy37rmdwrnYQIkrmEK8QyIPKXwbIaVu3iTivToV4BeGU0y/SGWHPTKa/cpOawvRdgxYAQhDkI0ZGyRQ9FuqkOZzBDJS+LUkGESvupAFVBs9P/YvoPIDeLC+g4vyV69vyy3xEpxEBkiBPv6FSBCuNVJV7Bbqu+uaGfotOFLFvSU8kVLKpSloVUot4RGpfTIvRjIz/82LE8CQDlqh4y0bVraZMZvMPhD6cbdDMvGhUiO5Klqxyzn5L0t7l5HOwXbnHMDijHuWuz/XjlQIEGgexAVSxZ8YgTNsdxBI1dS2agx1t/BSEchgaz3/08EWZiumBp23YwEL2/0yW1T+KAdrxL7lJ6G1D4R/pz7sVGH8jsc5cierov9I219NR+m9RgthEsirRZFIwoVR4yxmOEDMq//NixPAik4q2eMPGkY27GQWRS9SFT+h6Su/T+gHYZc5pnDYw91nTBszEO2/ZdEqfjWdq0yoShSkH0IFUhsJnKoEwbn1y1qod3BsARJcIsMJAJTf+YAuw8AFAki3NuHy569v/95vnfp44YJD9RINXj0xrg2el8M9KkmZrdTn/mxrJ+f+8Vdpp/rd1Q1eoYptzwQo7e/u0oJbcIuRF0//zYMT1IwrGsdjCxwmobq+eRmqowzaZuq426LD7dAR/yMLNwCl1KC/nEaPtSDmkNIPi4wBAIKIiMiMsJsy+wc3l2NAFTD+wfADGhp5jkz0rFQM6uW//hfdGBGRiF3W9LBXE6Pe1a1ahUS//9yZbOY1P/j+2za7RuxslermI51PyqORfUXLRwkjm0yZ5b4VJVHUzLAmlLcdAvnYZdv/zYsT3I3s+rdjDxn1SWgdkvdrNSdZcHTdolh6eGNo00/LxV/y8VcrRNBYjHXcRFyJrmqjD8bLOZ4IPkSmzwSAwqMJDjcRyMCBqSSpir0wC8w8nFLnHk0/z3pg/HT1EzznYgvUvG/rBrEUUbgsBq9ZwQHVP+tF1o07CrGAm0yQrt3yMPIRDjhaxMIHN//+mexymdsP+X5meQxyA6UL/82LE+SnLqp5I000Jc6TKnrp9k2Ml6bEQFd4U1I1UnU8dysaVJn8Pu2b0yzzBBRqxt+Ef5cyVbFjtiz4ku8Xf54wiHEwAwAqpAZNAmLDuGao9EGRjWCmlliIERL5bbUdBofHGQMTE89R0R0uae3RS5Mnrbb/ZhuFSsrFrQCCDj6w/PENeMzY0+HiMuqevkY0KbU5SzC+V3bEk1rbG//NgxOEhgzKkeNTGufSels8OUeuvbb9yfZOfm+0mf5o/KNa3g1WvW/biFRHd/p8jI+SaRluko2UVIVKR1VLIgiIVuPeEP1iPQGGs6jWKuxJTdR6FnVcqhez95E3f7EF2pWauP8g4SvHOTWmcZgA33/cMZuNX87DlKtdH8zL+MXEItKyjHUi0483s7IkZAT+6DsArYa2aWpBY/z8///NixOolg8aceKGHlawIAeLA8Y35Gl/agrL+Ho47avvAVkAiOvrvPqIlH9TluQOOv9EHn++F82///vwAUBBgI8iNYkqnw3AeDYzuBQiIbvPrXRJ/Bu6XT8SDvP/rSVOUG2I1se1FhctDQepalHlS4BoFCxw/rSd2U6ljUQH81gRyOqjEuyP9fCuYWr9Ed2tJP2V3bcq7sT915+IUs//zYsTkIIFWrJjD1o3dlK6S2z2pAuREsA+A37h66KefdcMzTxZxU61P3cvtDe+Y1H/97+jfQVarMpBokBWHFxtBJxY+s6QaSWtjt62m6ybqGKP8/NrHW6yDC/k7VSv1S5VVAeOnq0U2ZBFzECDjxZaSlM0Zvv9jht5s7npo7Oe0zrYU0bsRG5EHRVdkkZ8fHlo15rIcmtXxN2bYvDr/82LE8iNCjrJ4w0cN501qvYmX09OPJjPenFFbpu5NfVSzVWYUpKDFMH5l91wzPqEPC/OLrvqeFwvvt48ZevF7VqiNfEX3+ezY8dZFakOQeNkZNxJ+XCg9/CbEUXM5uDWb6zbohS68jw7+6iOy/EbHckd7uob2hrpoKWt9YTUpqQ2+ZmuhmJnFsXkgwZ489ii2tfGrep0j26D+kRlp//NgxPUpJAKomMtNCZxlh28xB4T6RRrPQvmMioir7jz9wiGG3KrUG2WqoS7EYv8T+Etmt+IQct/pFZLG//97AwMpBvg6hwJ3VHRYLP5oAQJ+u9DLRyJPLF0hKOBYes5c7xCeTABZBFShub5AzXp+qybJKXEMR9be7X33ek5lSNDIgal6flZS/Yj6l9wX5g1+s5IcugUSRb9fUg29//NixN8genq0mMNHCdyplFIXJS0WZqjBWFjIRQkUqhOTVa+VtJdcip05KRqqgovnGpIfCNMZ5rlsvw82I+j25xECQj2Iz2QKHss9WpztgmWrFZ98Sif6bGkM7kHX+f+0n4Sm4iJLcuZwkWh6a+1Jh7H1KVURryjTpLSPO2+0CKvpNfarVt8rwjjXbmq/pSP868/hg/c/rUZGR7LU8f/zYsTtJAOerdDLRwn72W/5Tn91rrpJvpWUQhuVr8JPb/l63boilXh33+5DH0gQcIkZCxBBUh645NDGIw/hlSpmSaga6Tdw/feErafuht555xslNkAuIEQGqCIFwPYJgLDSfWbpumrQUmrWXz+6lqqW1F1OblxBaFmUtGs8YPUtbs9JBCg9FdbrUkpO6K16mZVlal0loumqltRshSX/82LE7R96LrU6w0cJusxUtFBS0aH1rUpBNSlJpp2W6mSYzZLooqRTQZaVSlovc0ciqEVQRCekOSD3sQVqxLUAkElVvyxRqd11iMjwpass3xJx2UenZy0uZra7Vo2pS5W1mxuMNKq2az++u58ILXjWl1U0slfZGIgsSQ0Z9df2SaQ7gRCRCCVU6SJatAKhGg4oE/8NMhbW/G3lvZzd//NgxP8oG0aomVmAAFh6KXZM/+pHKZhyoal7WYj2rjK5XYvZ1oxYlk3P09yWVJM4USizozMViVyzQQFK6trCGccKeUfyNym/SU1irFZfcnrFNd+rzHVNWzpavIzles39Ve5W6n3qa/SYUkf3frRipdv7ppiVY/TVr8pxs1srVX8dfrLOzzVfO9zf457xqZ/nU5uW19U9JlYu26ep//NixO1Am/7FHZjAA2MMbd3KxlzPLeOPK2XauNmtrK7FtKqETQCAQCRw4GCpYkAgEScFAKRoBAJHKJElgEBATUKAtqFARJMBLszN9Zj9VL1VfZm2Zm1VdQoLkFIgobFFxQXgV4Ud034pv4ivhHBQ3EF6CuhHQgroL0FNhDIQV4L8V3//////uxFeFcCjsTYoL4VwKG4m9FVMQU1FM//zYsR6HSlSAAXGGAEuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU="});

// Only the selected machine and pilot are decoded. Reuse a single pack if both live there.
let pack,turnInput=0;
async function bytes(url){
 const response=await fetch(url);
 if(!response.ok)throw Error(url+' HTTP '+response.status);
 return response.arrayBuffer()
}
async function model(key){
 if(/^driver_[ABCD]_rigged$/.test(key))try{return await clubModel(key,'../')}catch(e){console.warn('World crew',e)}
 let buf;
 if(['bike175_mobile','bike220_mobile','driver_B_rigged','driver_A_rigged','driver_C_rigged'].includes(key)){
   const file=({driver_A_rigged:'Alice.glb',driver_C_rigged:'Zoe.glb?v=954ride'})[key]||key+'.glb';
   buf=await bytes('../race-models/'+file)
 }else{
   const b=await (key==='bike140_mobile'?bytes('../models-core.bin'):(pack??=bytes('../models.bin?v=954ride')));
   const h=new DataView(b).getUint32(0,true),start=4+h;
   const [offset,len]=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,h)))[key];
   buf=b.slice(start+offset,start+offset+len)
 }
 return new T.GLTFLoader().parseAsync(buf,'')
}
const four=id==='quad'||id==='buggy',mono=id==='unicycle',ev=['trail','electric','naked','pulse'].includes(id);
const setup=tcPit.get(id),up=upgLv();
// Actual ratios; steering response and lock are independent of the wheelbase.
const tune132={
 ember: {ratios:[.963,.716,.532,.403,.308],lock:.54,turn:.90,rate:9.9,lean:6,spring:1.09,damp:1.11,travel:.026,brake:19.4,eye:1.35,dirt:.64,turbo:.185},
 seraph:{ratios:[.914,.717,.556,.439,.349,.283],lock:.59,turn:1.10,rate:13.8,lean:8.3,spring:1.17,damp:1.08,travel:.020,brake:20.4,eye:1.32,dirt:.58},
 kraken:{ratios:[.996,.759,.584,.454,.368],lock:.61,turn:1.01,rate:11.1,lean:6.6,spring:.84,damp:1.18,travel:.114,brake:18.6,eye:1.46,dirt:.86,bass:1.32},
 onyx:  {ratios:[.981,.748,.568,.437,.347],lock:.55,turn:.91,rate:10.4,spring:1.08,damp:1.14,brake:17.8,eye:1.30,dirt:.69,bass:1.1},
 ronin: {ratios:[.954,.723,.544,.418,.334],lock:.61,turn:1.09,rate:13.3,spring:.98,damp:.96,brake:18.2,eye:1.40,dirt:.63},
 mantis:{ratios:[.915,.724,.56,.447,.355,.291],lock:.585,turn:1.04,rate:12.6,spring:1.13,damp:1.08,brake:20.2,eye:1.33,dirt:.59},
 vesper:{ratios:[.976,.692,.491,.359],lock:.495,turn:.85,rate:9.8,spring:.96,damp:1.10,brake:17.2,eye:1.27,dirt:.60,bass:1.45}
}[id];
const [vmax,thrust,radius,pitch]={
 ember:[54,13.75,.289,.89],seraph:[58,14.1,.289,1.21],kraken:[43,13.4,.289,.765],
 onyx:[46,13.9,.289,.86],ronin:[48,12.5,.289,1.045],mantis:[57,14,.289,1.17],vesper:[44,13.55,.289,.735],
 moto140:[42,10.6,.286,1],moto175:[45,11.4,.275,.94],moto220:[49,12.1,.275,.88],
 solstice:[50.5,13.7,.289,.79],pulse:[47,13.1,.289,1.04],jackal:[42,12.3,.289,.69],helios:[56,13.8,.289,1.21],
 yellow:[53,13.4,.289,1.15],trail:[35,9.5,.289,1.19],electric:[40,11.7,.289,.96],
 naked:[46,13.1,.289,.76],quad:[34,9.7,.444,1.03],buggy:[43,11.5,.421,.74],unicycle:[31,7.5,.925,.95]
}[id];
const drive={four,mono,radius,pitch,ev,tune132,base:id==='buggy'?2.36:four?1.48:mono?1:1.28,
 eye:tune132?tune132.eye:id==='buggy'?1.38:four?1.92:mono?1.22:({yellow:1.29,solstice:1.35,pulse:1.28,jackal:1.43,helios:1.30})[id]||1.52,
 max:vmax*(rare?1.09:1)*(1+.012*up.engine),force:thrust*(rare?1.14:1)*(1+.055*setup.engine+.035*up.engine),
 brake:(tune132?tune132.brake:mono?12:four?16:id==='helios'?20:id==='solstice'?17.3:id==='pulse'?18.9:18)*(1+.22*setup.brake+.04*up.brakes),
 bias:setup.bias,grip:1+.02*up.tires,pressure:setup.pressure,
 spring:(tune132?tune132.spring:id==='jackal'?.87:id==='helios'?1.11:1)+.145*setup.spring+.04*up.susp,damp:(tune132?tune132.damp:id==='jackal'?1.16:id==='pulse'?1.08:1)+.08*setup.spring+.23*setup.damping,
 sounds:tune132?.turbo?['mxIdle','mxRev','scooter_motor_loop']:tune132?.bass?['mxIdle','mxRev','atv_engine_loop']:four?['atv_engine_loop']:mono?['unicycle_ring_loop']:id==='pulse'?['scooter_motor_loop','unicycle_ring_loop']:ev?['scooter_motor_loop']:['mxIdle','mxRev']};
async function load(id=window.worldGarage.id,pilot=DRV_ID,guest=false){
 const car=CAT.find(v=>v.id===id);
 const four=id==='quad'||id==='buggy',mono=id==='unicycle',ev=['trail','electric','naked','pulse'].includes(id),radius=guest?.289:drive.radius;
 const key=car.model;
 const [glb,person]=await Promise.all([four?makeFour(key):window.tcMoto131?.has(id)?window.tcMoto131.load(id):ev||id==='yellow'?buildElectric(key):model(key),model('driver_'+pilot+'_rigged')]);
 pack=null;
 const o=prep(glb,key),n=o.nodes,root=o.root,D=makeDriver(person,pilot);if(!guest)M3[key]=o;
 if(!D)throw Error('Crew rig '+DRV_ID);
 const frame=new T.Group();frame.add(root,D.wrap);root.visible=true;
 if(!guest&&!four&&!mono)window.tcFrontSource={id,model:o};
 const factory={moto140:createBike140Driver,moto175:createBike175Driver,moto220:createBike220Driver}[id];
 const cast=factory?.(T,root);
 const stock=n['bike'+car.cc+'_rider'];if(stock)stock.visible=false;
 // GLTFLoader shares the atlas across the whole bike. Only the chain UVs may scroll.
 const chainMaterial118=n['bike'+car.cc+'_chain']?.material;
 const chain=chainMaterial118?.map?.clone();
 if(chain){chainMaterial118.map=chain;chain.needsUpdate=true}
 const anchor=mono?n.seat:n.hips;
 if(!anchor)throw Error('Missing seat '+id);
 const handles=[n.hand_L,n.hand_R].map(h=>h&&h.position.clone());
 const axis=new T.Vector3(0,1,0);
 function animate(p,sag,plant116){
   const steer=-p.fork,spin=(p.front105??p.spin)*.30/radius;
   const spinR=p.spin*.30/(id==='moto220'?.264:radius),diff105=(p.diff105||0)*.30/radius;
   turnInput=p.fork;rcLean=Math.min(.24,Math.abs(p.v)*.005)+.05*gasVis;
   tcFrame.compression.fill(sag);tcFrame.load=gasVis;
   if(cast){
     cast.set({spin,spinR,travelF:sag/.88,travelR:sag,steer});
     if(chain)chain.offset.x=cast.chainOffset(spinR)
   }else if(four){
     if(n.steering122){
       const rim=n.steering122;
       rim.rotation.x=Math.tanh(p.fork*3)*.92;
       for(let i=0;i<2;i++){
         const h=i?n.hand_R:n.hand_L;
         h.position.copy(handles[i]).sub(rim.position).applyQuaternion(rim.quaternion).add(rim.position)
       }
     }
     for(const side of [-1,1]){
       const axle=side>0?n.fourFront:n.fourRear;
       axle.position.y=sag;
       for(const wheel of axle.children)if(wheel.isGroup&&wheel.position.z!==0){
         // The inside tyre follows a smaller radius. Keep the common rear axle centre.
         const yaw=side>0?Math.atan2(Math.sin(steer),Math.cos(steer)+wheel.position.z*Math.sin(steer)/(2*Math.abs(axle.position.x))):0;
         wheel.rotation.set(0,yaw,-(side>0?spin:spinR)-Math.sign(wheel.position.z)*diff105,'YXZ')
       }
       for(const e of [-1,1]){
         const strut=n['strut'+side+'_'+e],base=new T.Vector3(...strut.userData.p);
         const dir=new T.Vector3(axle.position.x,sag,e*.66).sub(base);
         strut.position.copy(base).addScaledVector(dir,.5);strut.scale.y=dir.length();
         strut.quaternion.setFromUnitVectors(axis,dir.normalize())
       }
     }
   }else if(mono){
     swing=-p.pitch*.45-.055*gasVis;
     n.ring.rotation.z=-spin;n.cockpit.rotation.z=swing
   }else{
     n.evFront.rotation.set(0,steer,-spin,'YXZ');n.evRear.rotation.z=-spinR;
     n.evFront.position.y=n.evRear.position.y=n.evFork.position.y=n.evArm.position.y=sag;
     n.evFork.rotation.y=steer;
     n.evFork.position.x=.64*(1-Math.cos(steer));n.evFork.position.z=.64*Math.sin(steer);
     for(let i=0;i<2;i++){
       const h=i?n.hand_R:n.hand_L,start=handles[i];
       h.position.copy(start).applyQuaternion(n.evFork.quaternion).add(n.evFork.position)
     }
   }
   frame.updateMatrixWorld(true);
   const hip=wpos(anchor);if(mono)hip.y+=.06;
   const goals=Object.assign(rideTargets(n,id),{sit:!mono,live:true,four,noLean:id==='buggy'||mono,sport:['yellow','solstice','pulse','helios','ronin','mantis','ember','seraph'].includes(id),f:1,fwd:new T.Vector3(1,0,0)});
   goals.guest=guest&&!p.fmx&&!p.street110&&!p.lift;goals.street110=p.street110;goals.balance110=p.lift;goals.trick=p.fmx;goals.deck=sag-radius;goals.plant116=plant116;
   placeRider(D,hip,mono?swing:0,SEAT[id].k,goals)
 }
 
// A world-only look, without changing the garage presets.
const heads=[],hues=['','#ff582c','#10d9ed','#a768ff','#ffbf31'];
person.scene.traverse(o=>{if(o.isMesh&&/hair|bangs/i.test(o.name+' '+o.material.name))heads.push(o)});
const bun=new T.Group();D.b.head.add(bun);
const shade=new T.MeshStandardMaterial({color:[0xdfb697,0x4f2d38,0xa83214,0x234166]['ABCD'.indexOf(pilot)],roughness:.66});
for(let j=0;j<6;j++){let b=new T.Mesh(new T.SphereGeometry(1,9,7),shade);b.scale.set(.055-j*.004,.061-j*.004,.055-j*.004);bun.add(b)}
function style(indoor=false){
 const look=read('tc:roam:look'+pilot,{})||{},hair=look.hair||0,hat=!indoor&&(window.tcStore135?.get(pilot,"helmet")?gearOn(pilot):look.hat??gearOn(pilot));
 D.dress(hat,hues[look.dye],look.cut);bun.visible=!!hair&&!hat;
 for(let i=0;i<6;i++){
   const b=bun.children[i];b.visible=hair===1||i<2;
   b.position.set(-.093-.04*i,.105-.011*i*i,.008*Math.sin(i));
   if(hair===2){b.scale.setScalar(.064);b.position.set(-.047,.136,i?.097:-.097)}
 }
 const cover=D.helmet.children.find(t=>t.material?.color)||D.helmet;
 if(cover.material?.color)cover.material.color.set(window.tcStore135?.get(pilot,"helmet")?0xffffff:hues[look.tint]||0xffffff);
}
style();
let stride=0;
function walk(v,dt,t,resting,activity=''){
  if(D.modern){
    const ix='ABCD'.indexOf(pilot),q=Math.min(1,Math.abs(v)/1.7),standing=1-q;
    stride+=v*dt*(4.68+ix*.075);
    const V=(...a)=>new T.Vector3(...a),s=Math.sin(stride),c=Math.cos(stride);
    const breath=Math.sin(t*2.12+ix),weight=ix%2?-1:1;
    const hip=V(0,.9-.058*q*s*s-.012*q+.003*breath,.045*standing*weight+.023*q*c);
    const face=V(.034+.086*q,1.56,.014*breath-.028*weight*standing);
    const hands=[],feet=[];
    for(const h of [-1,1]){
      const loaded=h===weight,rest=loaded?-.03:.114;
      feet.push(V(rest*standing+.268*q*s*h,.089+q*.115*Math.max(0,h*c),h*(loaded?.085:.118)));
      hands.push(V(.062-.24*q*h*s+.012*breath,.835+.026*q+.033*q*h*s+.005*breath,h*.205+hip.z*.58))
    }
    if(activity==='approach'){
      const k=1-q;
      hip.z*=q;hip.y-=.012*k;
      feet[0].lerp(V(-.039,.089,-.099),k);feet[1].lerp(V(.071,.089,.095),k);
    }
    if(!activity&&resting>.001){
      const a=weight>0?1:0;
      hands[a].lerp(V(.038,1.019+.006*breath,weight*.175),resting*.93);
      face.x+=.015*resting
    }
    if(activity==='coffee'){
      const sip=Math.max(0,Math.min(1,1.65*Math.sin(t*.82)-.41));
      hands[1].set(.319-.152*sip,1.07+.387*sip,.155-.112*sip);
      face.x+=.038*sip;
    }else if(activity==='map'){
      face.x=.15;hands[0].set(.365,1.139,-.205);hands[1].set(.386,1.15+.023*breath,.162);
    }else if(activity==='repair'){
      hip.y=.655;hip.x=-.127;face.set(.41,1.034+.03*breath,0);
      hands[0].set(.376,.53,-.127);hands[1].set(.423+.041*Math.cos(6*t),.567+.065*Math.sin(t*6),.105);
      feet[0].x=.17;feet[1].x=-.194
    }
    clubStand(D,hip,face,hands,feet,activity);
    bendWorldZ(D,'head',.018*breath-(activity==='map'?.31:activity==='repair'?.32:.012));
    return
  }

 const ix='ABCD'.indexOf(pilot),pace=[1,1.14,.92,1.06][ix],q=Math.min(1,Math.abs(v)/1.5);
 stride+=dt*v*pace*4.7;
 const s=Math.sin(stride),c=Math.cos(stride),wave=Math.sin(t*1.9+ix);
 const V=(...a)=>new T.Vector3(...a),hip=V(0,.87+.036*q*Math.abs(c)+.009*wave,0);
 restDriver(D);
 const hands=[],feet=[];
 for(const h of [-1,1]){
  feet.push(V(.265*s*h*q,.06+Math.max(0,h*c)*q*.135,.132*h));
  const rest=1-q;
  hands.push(V(-.26*h*s*q+rest*(ix===2?.19:.06),.82+rest*(ix===1?.37:ix===3?.21:.07)+.037*wave,h*(.225+.028*ix)))
 }
 if(resting>0){
   const mix=new T.Vector3(.09,.96+.039*wave,-.57);
   hands[0].lerp(mix,resting);
   hands[1].lerp(V(.13,1.08+.045*wave,.24),resting);
   feet[1].lerp(V(.18,.09,.18),resting)
 }
 const face=V(.07+.11*q,1.62,.014*wave-.18*resting);
 if(activity==='repair'){
   hip.y-=.24;hip.x-=.11;face.set(.38,1.02+.032*wave,0);
   hands[0].set(.44,.52,-.14);hands[1].set(.43+.06*Math.sin(t*6),.5+.09*Math.cos(t*6),.09);
   feet[0].x=.27;feet[1].x=-.22
 }else if(activity==='coffee'){
   const drink=Math.max(0,Math.min(1,1.7*Math.sin(t*.83)-.41));
   hands[1].set(.33-.14*drink,1.07+.4*drink,.17-.13*drink);face.x+=.032*drink
 }else if(activity==='map'){
   face.set(.24,1.54+.012*wave,0);
   hands[0].set(.41,1.13,-.21);
   hands[1].set(.4,1.14+.065*Math.cos(t*1.85),.16+.078*wave)
 }
 if(D.modern){hip.y+=.021-.065*q*Math.abs(s)-.03*q*Math.abs(c);hip.z+=.046*(1-q)*(ix%2?1:-1);for(let f of feet){f.y+=.029;f.z*=.84;f.x+=.092*(1-q)*Math.sign(f.z)}}
 poseDriver(D,hip,face,hands,feet,null,1.12);
 bendWorldZ(D,'neck',.045*wave);
 if(!D.modern&&D.helmet.visible){D.b.head.getWorldQuaternion(_q1);D.helmet.quaternion.copy(_q1.invert())}
}
function service107(actor,hip,face,hands,feet,task,pitch,gesture){
 if(actor.modern)return workshopPose120(actor,hip,face,hands,feet,task,pitch,gesture);
 else{restDriver(actor);poseDriver(actor,hip,face,hands,feet,null,1.12)}
 bendWorldZ(actor,'head',pitch)
}
return {frame,animate,model:o,crew:D,walk,style,service107,id,support116:(p,enabled)=>support116(D,id,p.v,enabled)}
}
return {id,drive,load,edition:rare?edition:-1,titles,pilot:DRV_ID,crew,cockpitMotion:p=>{swing=-p.pitch*.45-.055*gasVis},label:(rare?titles[edition]:car.name)+' · '+crew['ABCD'.indexOf(DRV_ID)]}
})();