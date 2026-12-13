THREE.ColorManagement.legacyMode=false;
const T=THREE,$=id=>document.getElementById(id),S=new T.Scene(),C=new T.PerspectiveCamera(54,2,.06,1350),G=new T.WebGLRenderer({antialias:true,alpha:false});
document.body.append(G.domElement);G.outputEncoding=T.sRGBEncoding;
function size(){C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix();G.setPixelRatio(Math.min(1.55,devicePixelRatio));G.setSize(innerWidth,innerHeight)}
size();onresize=size;S.background=new T.Color(0x98bedb);
S.add(new T.HemisphereLight(0xfffafa,0x8798ac,1.3));let sun=new T.DirectionalLight(0xffe3bd,1.6);sun.position.set(26,35,12);S.add(sun);
const start=41.531,end=183.491,level=-.408,half=5.1;
const clamp=n=>Math.min(1,Math.max(0,n)),mix=(a,b,k)=>a+(b-a)*k,ease=t=>{let u=clamp(t);return u*u*(3-2*u)};
let seed=49;function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
const cube=new T.BoxGeometry(),batches=new Map(),front=[],depth=[],panels=[];
function beam(c,x,y,z,w,h,l,roll=0,pitch=0,near=false){
 let key=c+(near?0x1000000:0);if(!batches.has(key))batches.set(key,[]);
 let o=new T.Object3D();o.position.set(x,y+level,-z);o.scale.set(w,h,l);o.rotation.set(pitch,0,roll);o.updateMatrix();batches.get(key).push(o.matrix)
}
const cn=document.createElement('canvas');cn.width=1024;cn.height=512;
let ctx=cn.getContext('2d'),im=ctx.createImageData(1024,512);
for(let j=0;j<512;j++)for(let i=0;i<1024;i++){
 let grain=9*Math.sin(.55*j+3*Math.sin(.018*i+.05*j))+5*Math.cos(j*3+i*.02);
 let worn=16*Math.sin(Math.PI*i/256)**6;
 let v=108+grain+worn+Math.sin(Math.floor(j/32)*38)*15+rnd()*22;
 if(j%32<2)v*=.32;if(j%32===2)v+=36;
 im.data.set([v,v*.74,v*.51,255],4*(i+j*1024))
}
ctx.putImageData(im,0,0);
for(let j=16;j<512;j+=32)for(let i of [25,256,768,999]){ctx.fillStyle='#402e23';ctx.beginPath();ctx.arc(i,j,3,0,Math.PI*2);ctx.fill()}
let wood=new T.CanvasTexture(cn);wood.encoding=T.sRGBEncoding;wood.wrapT=T.RepeatWrapping;wood.repeat.y=30;wood.anisotropy=4;
let deck=new T.Mesh(new T.PlaneGeometry(half*2,end-start+.02),new T.MeshLambertMaterial({map:wood}));deck.rotation.x=-Math.PI/2;deck.position.set(0,level,-(start+end)/2);S.add(deck);
const iron=0x344042,ochre=0xb94017,cream=0xf1dfab;
beam(0x65442c,0,-.18,112.5,10.22,.35,142);
for(let side of [-1,1]){
 let a=side*half,n=side===1;
 beam(iron,a,-.45,112.5,.28,.4,142);
 for(let h of [.21,.57,1.02])beam(h===1.02?0xb77437:iron,a,h,112.5,.126,h===1.02?.145:.06,142,0,0,n);
 for(let k=0;k<=48;k++){
  let z=mix(start,end,k/48);beam(iron,a,.48,z,.15,1.16,.15,0,0,n);
  if(k%2===0)beam(cream,a,.86,z,.16,.12,.16,0,0,n);
  beam(iron,a,-.93,z,.24,.99,.2,0,0.04,n)
 }
 for(let z of [start,end]){
  beam(ochre,a,1.16,z,.37,2.32,.4,0,0,n);
  for(let h of [1.31,1.77])beam(cream,a,h,z,.385,.22,.412,0,0,n);
  beam(iron,a,2.37,z,.49,.14,.51,0,0,n)
 }
 for(let z of [81,143]){
  beam(0x535e61,a,-4,z,1.65,8,2);
  beam(ochre,a,6,z,.78,12,.92,0,0,n);
  beam(0x7d2815,a-side*.39,6,z,.04,12,.38,0,0,n);
  for(let h of [1.7,8,11.7])beam(iron,a,h,z,.87,.37,1.01,0,0,n);
  beam(ochre,a*.72,7.77,z,.43,4.55,.53,-side*.78,0,n)
 }
 const cable=z=>z<81?1+10.7*((z-start)/(81-start))**1.55:z>143?1+10.7*((end-z)/(end-143))**1.55:2.5+9.2*((z-112)/31)**2;
 for(let [lo,hi] of [[start,81],[81,143],[143,end]]){
  for(let k=0;k<24;k++){
   let dz=(hi-lo)/24,z=lo+dz*k,h=cable(z),h2=cable(z+dz);
   beam(iron,a,(h+h2)/2,z+dz/2,.118,.118,Math.hypot(h-h2,dz)+.03,0,Math.atan2(h2-h,dz),n);
   if(k%2===0&&h>1.1)beam(iron,a,(h+1)/2,z,.047,h-1,.047,0,0,n)
  }
 }
}
for(let z of [81,143]){
 for(let h of [9.2,11.45])beam(ochre,0,h,z,10.35,.62,.8);
 for(let x of [-3.6,-1.2,1.2,3.6])beam(ochre,x,10.3,z,.28,3.21,.38,x%2.4>0?-.82:.82);
 for(let j=0;j<7;j++)beam(j%2?0xf2dfac:0x282825,(j-3)*.72,8.89,z+j*.002,.72,.25,.856); 
}
for(let [k,ms] of batches){
 let m=new T.InstancedMesh(cube,new T.MeshLambertMaterial({color:k&0xffffff}),ms.length);
 ms.forEach((a,i)=>m.setMatrixAt(i,a));S.add(m);if(k>0xffffff)front.push(m)
}
// Pines on the abutments, outside the riding lane.
const tree=document.createElement('canvas');tree.width=384;tree.height=768;
let brush=tree.getContext('2d');brush.fillStyle='#533823';brush.fillRect(186,86,11,682);
for(let j=0;j<300;j++){
 let t=rnd(),side=rnd()>.5?1:-1,y=10+t*601,w=side*(15+146*t)*(.35+.65*rnd()),slope=20+44*rnd();
 brush.strokeStyle=['#092e25','#224529','#305732','#456828','#143a24','#244524'][Math.floor(rnd()*6)];brush.lineWidth=1.6+3*t;
 brush.beginPath();brush.moveTo(192,y);brush.lineTo(192+w,y+slope);
 for(let k=0;k<54;k++){let r=rnd();brush.moveTo(192+r*w,y+slope*r);brush.lineTo(192+r*w+side*(3+21*t)*rnd(),y+slope*r+(.5-rnd())*66*(1-r*.74))}brush.stroke()
}
let fir=new T.CanvasTexture(tree);fir.encoding=T.sRGBEncoding;
let pine=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:fir,side:T.DoubleSide,alphaTest:.41}),160);
for(let i=0;i<160;i++){
 let p=new T.Object3D(),h=5+rnd()*14;
 p.scale.set(.49*h,h,1);p.position.set((i%2?-1:1)*(6+rnd()*30),h*.5-.45,-(i<80?start-2-rnd()*41:end+2+rnd()*41));p.rotation.y=(rnd()-.5)*1.35;p.updateMatrix();
 pine.setMatrixAt(i,p.matrix);pine.setColorAt(i,new T.Color(.57+.48*rnd(),.57+.37*rnd(),.55+.36*rnd()))
}S.add(pine);depth.push(pine);
const bankMat=new T.MeshLambertMaterial({color:0x766044});
const banks=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),bankMat,196);
for(let j=0;j<196;j++){
 const side=j%2===0?1:-1,away=j%4<2?1:-1;
 const pos=away>0?end:start;
 const m=new T.Object3D(),near=j<114,dx=near?7+rnd()*38:rnd()*42;
 let h=near?2+rnd()*6:2.65+rnd()*2;
 m.scale.set(2+rnd()*4,h,2.4+rnd()*5);
 m.position.set(side*dx,near?level-h*.58:level-h-.16, -(pos+away*(near?rnd()*25:1.7+rnd()*2)));
 m.rotation.set(.1*rnd(),rnd(),rnd()*.2);m.updateMatrix();banks.setMatrixAt(j,m.matrix);
 let color=near&&rnd()>.45?new T.Color(0x7ca04e):new T.Color(0xa59990);banks.setColorAt(j,color.multiplyScalar(.54+rnd()*.8))
}
S.add(banks);depth.push(banks);
for(let i of [-1,1]){
 const dst=i>0?end:start;
 let shore=new T.Mesh(new T.BoxGeometry(82,7,85),new T.MeshLambertMaterial({color:0x414f1b}));
 shore.position.set(0,level-3.58,-dst-i*42.5);S.add(shore);depth.push(shore);
 let path=new T.Mesh(new T.PlaneGeometry(10.2,85),new T.MeshLambertMaterial({color:0x895329}));
 path.rotation.x=-Math.PI/2;path.position.set(0,level-.02,-dst-i*42.5);S.add(path);depth.push(path);
 for(let offset of [-2,2]){
 let rut=new T.Mesh(new T.PlaneGeometry(.63,85),new T.MeshLambertMaterial({color:0x6a3a1c}));
 rut.rotation.x=-Math.PI/2;rut.position.set(offset,level-.005,-dst-i*42.5);S.add(rut);depth.push(rut)
 }
}
const pool=new T.Mesh(new T.PlaneGeometry(660,660),new T.ShaderMaterial({
 uniforms:{fade:{value:1},tick:{value:0}},vertexShader:'varying vec3 w; void main(){vec4 v=modelMatrix*vec4(position,1.);w=v.xyz;gl_Position=projectionMatrix*viewMatrix*v;}',
 fragmentShader:`varying vec3 w;uniform float tick;uniform float fade;void main(){float h=distance(w,cameraPosition);float a=.5+.5*sin(w.z*10.+sin(w.x*3.+tick)+sin(w.x*.92+w.z*1.34)+tick);float b=.5+.5*sin(w.z*16.+w.x*1.4+tick);vec3 col=mix(vec3(.04,.5,.51),vec3(.29,.65,.7),smoothstep(0.,82.,h));col+=vec3(.35,.33,.24)*pow(a*b,7.)*(1.-smoothstep(12.,65.,h));gl_FragColor=vec4(col,fade*(1.-smoothstep(40.,130.,h)));}`
}));pool.rotation.x=-Math.PI/2;pool.material.depthWrite=false;pool.renderOrder=-3;pool.position.set(0,-6,-110);S.add(pool);depth.push(pool);
for(let z of [81,143]){
 let shadow=new T.Mesh(new T.PlaneGeometry(10.1,1.15),new T.MeshBasicMaterial({color:0x1d1624,transparent:true,opacity:.32}));shadow.rotation.x=-Math.PI/2;shadow.position.set(0,level+.008,-z-3.1);S.add(shadow)
}
let bike=new T.Group(),shade=new T.Mesh(new T.CircleGeometry(1,30),new T.MeshBasicMaterial({color:0x101420,transparent:true,opacity:.47}));shade.rotation.x=-Math.PI/2;shade.scale.set(.39,1.07,1);S.add(bike,shade);
let keys={},d=0,v=0,x=0,lat=0,angle=0,height=2.35,view=0,drag,ready=false,wheels=[],last=0;
function restart(){v=d=x=lat=angle=view=0;wasBehind=false;glint=-1;height=2.35;keys={};$('msg').textContent='Держи газ • Впереди мост через озеро';$('tip').hidden=false}
for(let k of ['gas','stop','L','R']){let b=$(k);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[k]=true;b.classList.add('on')};b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>{keys[k]=false;b.classList.remove('on')}}
onblur=()=>{keys={};drag=null;last=0};onkeydown=onkeyup=e=>{let k={ArrowLeft:'L',ArrowRight:'R',ArrowUp:'gas',ArrowDown:'stop',KeyW:'gas',KeyS:'stop',KeyA:'L',KeyD:'R'}[e.code];if(k)keys[k]=e.type==='keydown'};
$('reset').onclick=restart;$('cam').onclick=()=>{view=(view+1)%4;angle=[0,1.42,2.84,-.68][view];height=[2.35,1.6,1.85,4.8][view]};
let el=G.domElement;el.onpointerdown=e=>{if(!control)return;el.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,angle,height]};el.onpointermove=e=>{if(drag){angle=drag[2]+(e.clientX-drag[0])*.009;height=Math.min(6,Math.max(1.15,drag[3]+(e.clientY-drag[1])*.014))}};el.onlostpointercapture=()=>drag=null;
const land=[[0,0],[14,0],[17.754,-.852],[21.555,-1.463],[25.387,-1.831],[29.235,-1.954],[33.084,-1.856],[36.923,-1.562],[40.742,-1.072],[44.531,-.388],[48.771,-.408],[53.491,-.408],[57.706,.208],[61.921,-.408],[66.136,.208],[70.351,-.408],[74.566,.208],[78.781,-.408],[82.996,.208],[87.211,-.408],[90.654,-1.678],[94.208,-2.595],[97.836,-3.149],[101.501,-3.334],[105.168,-3.186],[108.811,-2.742],[112.406,-2.006],[115.93,-.982],[120.272,-.726],[125.152,-.726]];
function floorAt(q){let j=land.findIndex(a=>a[0]>=q);if(j<1)return 0;let [x,y]=land[j-1],[r,h]=land[j];return y+(q-x)*(h-y)/(r-x)}
const mapLoader=new T.TextureLoader(),layers=[];
let valley;
layers.push(mapLoader.loadAsync('../first-gas/valley.webp').then(t=>{
 t.encoding=T.sRGBEncoding;t.wrapS=T.MirroredRepeatWrapping;valley=S.background=t
}));
for(let i=0;i<4;i++)layers.push(mapLoader.loadAsync('../first-gas/master72-'+i+'.webp').then(t=>{
 t.encoding=T.sRGBEncoding;
 let left=42*i-16,right=left+42;
 for(let [lo,hi,shift] of [[left,Math.min(right,44.531),-3],[Math.max(left,53.491),right,130]]){
  if(hi<=lo)continue;
  const tex=t.clone();tex.offset.x=(8+72*(lo-left))/3040;tex.repeat.x=72*(hi-lo)/3040;tex.needsUpdate=true;
  let tile=new T.Mesh(new T.PlaneGeometry(hi-lo+.012,25.06),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));
  tile.rotation.y=Math.PI/2;tile.position.set(-.49,0,-((lo+hi)/2+shift));S.add(tile);panels.push(tile)
 }
 t.dispose()
}));
let isSide=true,control=false,swivel=0,wasBehind=false,glint=-1;
function phase(t,dt){
 const inBridge=d>=start&&d<end;
 const before=d<start;
 const q=before?d+3:d-130;
 const ground=inBridge?level:floorAt(q);
 const pitch=inBridge?0:Math.atan((floorAt(q+.64)-floorAt(q-.64))/1.28);
 // Rotate only after crossing the striped posts. Speed changes the duration within a narrow range.
 const enter=ease((d-48)/24),leave=ease((d-146)/29);
 swivel=enter*(1-leave);
 control=d>=70&&d<146;
 isSide=!inBridge;
 const behind=swivel>=.5;
 if(behind!==wasBehind){glint=t;wasBehind=behind}
 const pulse=(t-glint)/76;
 $('light').style.opacity=glint>=0&&pulse<=1?.13*Math.sin(Math.PI*pulse):0;
 for(let id of ['cam','L','R'])$(id).style.visibility=control?'visible':'hidden';
 $('route').textContent=inBridge?'01　 /　 ОЗЁРНЫЙ МОСТ':'01　 /　 ПЕРВЫЙ ГАЗ';
 if(!control){drag=null;keys.L=keys.R=false}
 if(isSide){angle=lat=view=x=0;height=2.35}
 const travel=x*(1-leave);
 bike.position.set(travel,ground+.29,-d);bike.rotation.set(pitch,-Math.atan2(lat,v+1),-lat*.057,'YXZ');
 shade.visible=inBridge;shade.position.set(travel+.065,ground+.017,-d);
 const W=Math.min(19,Math.max(11,8*C.aspect)),H=W/C.aspect;
 const custom=angle-2*Math.PI*Math.round(angle/(2*Math.PI));
 const yaw=(1-enter)*Math.PI/2+custom*enter+leave*Math.atan2(Math.cos(custom),Math.sin(custom));
 const sideLift=1.35,focusY=mix(sideLift,1.03,swivel);
 const headroom=mix(W*.105,1.5,swivel);
 const dist=1/mix(1/(H*10),1/(8.45+.014*v),Math.pow(swivel,.55));
 const lift=mix(sideLift,height,swivel);
 const radius=dist*Math.cos(Math.atan2(lift-focusY,dist));
 const ax=travel-.15*swivel,az=-d-headroom;
 C.position.set(ax+Math.sin(yaw)*radius,ground+lift,az+Math.cos(yaw)*radius);
 C.lookAt(ax,ground+focusY,az);
 C.fov=2*Math.atan(mix(H,7.35+.018*v,swivel)*.5/dist)*180/Math.PI;
 C.updateProjectionMatrix();
 if(valley){valley.repeat.set(.76,.735+.21*swivel);valley.offset.set(.09+.096*Math.cos(yaw)+.00015*d,.265-.21*swivel)}
 const nearVisibility=ease((swivel-.79)/.18);
 for(let o of front){
   let fade=nearVisibility*(1-ease((C.position.x-3.3)/1.5));
   o.visible=fade>.01;o.material.transparent=true;o.material.opacity=fade
 }
 for(let o of panels){o.visible=swivel<.3;o.material.opacity=1-ease((swivel-.13)/.17)}
 for(let o of depth){
   const fade=ease((swivel-.39)/.39);
   o.visible=fade>.001;o.material.transparent=true;o.material.opacity=fade;
   if(o===pool)o.material.uniforms.fade.value=fade
 }
 pool.material.uniforms.tick.value=t*.001;
 G.render(S,C)
}
function loop(t){let dt=last?Math.min(.06,(t-last)*.001):0;last=t;
if(ready&&d<236){v=Math.max(0,Math.min(33.33,v+dt*((keys.stop?-15:keys.gas?8:-1.8)-(isSide?.033:.004)*v*v)));d=Math.min(236,d+dt*v);if(d>0)$('tip').hidden=true;let dir=!control?0:(keys.R?1:0)-(keys.L?1:0);lat+=(dir*Math.min(5.4,v*.36)-lat)*(1-Math.exp(-dt*6));x=Math.max(-3.75,Math.min(3.75,x+dt*lat));if(d===236){$('msg').textContent='Финиш • '+Math.round(v*3.6)+' км/ч　↻ Ещё раз';$('tip').hidden=false;v=lat=0}}
for(let [b,q,axis] of wheels)b.quaternion.copy(q).multiply(new T.Quaternion().setFromAxisAngle(axis,d/.286));
$('m').textContent=Math.floor(d);$('v').textContent=Math.round(v*3.6);$('bar').value=d;phase(t,dt);requestAnimationFrame(loop)}
async function init(){let b=await (await fetch('../models.bin?v=954ride')).arrayBuffer(),n=new DataView(b).getUint32(0,true),[a,l]=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))).bike140_mobile;
let g=await new T.GLTFLoader().parseAsync(b.slice(4+n+a,4+n+a+l),'');let root=g.scene;root.updateMatrixWorld(true);for(let k of ['wheel_F','wheel_R']){let bone=root.getObjectByName(k);if(bone)wheels.push([bone,bone.quaternion.clone(),new T.Vector3(0,0,1).applyQuaternion(bone.getWorldQuaternion(new T.Quaternion()).invert())])}
root.rotation.y=Math.PI/2;bike.add(root);await Promise.all(layers);ready=true;restart()}
init().then(()=>requestAnimationFrame(loop)).catch(e=>{$('msg').textContent='Ошибка загрузки • '+e.message;console.error(e)});





