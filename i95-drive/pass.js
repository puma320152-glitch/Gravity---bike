THREE.ColorManagement.legacyMode=false;const T=THREE,$=id=>document.getElementById(id),S=new T.Scene(),C=new T.PerspectiveCamera(54,2,.06,1350),G=new T.WebGLRenderer({antialias:true,alpha:false});
document.body.append(G.domElement);G.outputEncoding=T.sRGBEncoding;
function size(){C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix();G.setPixelRatio(Math.min(1.6,devicePixelRatio));G.setSize(innerWidth,innerHeight)}
size();onresize=size;S.background=new T.Color(0x98bedb);S.fog=new T.Fog(0xc7d9e4,70,330);
S.add(new T.HemisphereLight(0xfffafa,0x8798ac,1.27));let sun=new T.DirectionalLight(0xffe3bd,1.65);sun.position.set(-30,35,12);S.add(sun);
let pano=new T.TextureLoader().load('Hudson.jpg');pano.encoding=T.sRGBEncoding;pano.wrapS=T.RepeatWrapping;
let sky=new T.Mesh(new T.SphereGeometry(850,80,32),new T.MeshBasicMaterial({map:pano,side:T.BackSide,fog:false}));
let p=sky.geometry.attributes.position,uv=sky.geometry.attributes.uv;for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getZ(i),y=p.getY(i);uv.setXY(i,.5+Math.atan2(x,-z)/(2*Math.PI),(Math.asin(Math.min(1,y/850))+.155)/.7854)}
S.add(sky);
const cube=new T.BoxGeometry(),batches=new Map();
function box(col,x,y,z,w,h,l,angle=0){if(!batches.has(col))batches.set(col,[]);let o=new T.Object3D();o.position.set(x,y,z);o.scale.set(w,h,l);o.rotation.y=angle;o.updateMatrix();batches.get(col).push(o.matrix)}
let cn=document.createElement('canvas');cn.width=cn.height=512;let ctx=cn.getContext('2d'),im=ctx.createImageData(512,512);for(let i=0;i<im.data.length;i+=4){let n=72+Math.random()*38+6*Math.cos((i/4%512)*Math.PI/64);im.data.set([n,n+2,n+5,255],i)}ctx.putImageData(im,0,0);
for(let i=30;i<512;i+=128){ctx.fillStyle='#10182019';ctx.fillRect(i,0,15,512)}
let asphalt=new T.CanvasTexture(cn);asphalt.encoding=T.sRGBEncoding;asphalt.wrapS=asphalt.wrapT=T.RepeatWrapping;asphalt.repeat.set(2.5,46);asphalt.anisotropy=4;
let road=new T.Mesh(new T.PlaneGeometry(42,650),new T.MeshLambertMaterial({map:asphalt}));road.rotation.x=-Math.PI/2;road.position.set(-10,0,-120);S.add(road);
box(0x24546f,0,-19,0,1300,.1,1500);
for(let x of [-29,-9.5,9.5]){
 box(0x8c9396,x,.39,-120,.55,.83,640);box(0xccc8b9,x,.83,-120,.56,.08,640);
 box(0x394349,x,1.15,-120,.08,.08,640);
 for(let z=-410;z<200;z+=5){box(0x535a5e,x,1,z,.09,.34,.09);if(z%20===0)box(0xffaa43,x+.29,.59,z,.04,.12,.22)}
}
for(let x of [-8.9,8.9,-10.1,-28.4])box(x<0?0xf9b73b:0xffffff,x,.008,-120,.13,.012,630)
for(let x of [-5.4,-1.8,1.8,5.4,-13.5,-17.1,-20.7,-24.3])for(let z=-420;z<190;z+=10)box(0xe5e3d9,x,.008,z,.13,.01,3.4)
for(let z=-380;z<160;z+=32)for(let side of [-1,1]){let x=side*9.6;box(0x515b65,x,4.7,z,.14,9.4,.14);box(0x5f6970,x-side*1.3,9.4,z,2.7,.11,.12);box(0xe1dfcc,x-side*2.6,9.35,z,.95,.14,.42)}
for(let z of [-84,-205]){for(let x of [-9.45,9.45])box(0x495566,x,4,z,.27,8,.27);box(0x65757f,0,8,z,19,.32,.38);box(0x65757f,0,6.5,z,19,.23,.26);
let c=document.createElement('canvas');c.width=1024;c.height=256;let a=c.getContext('2d');a.fillStyle='#09624f';a.fillRect(0,0,1024,256);a.strokeStyle='white';a.lineWidth=7;a.strokeRect(8,8,1008,240);a.fillStyle='white';a.textAlign='center';a.font='bold 79px Arial';a.fillText(z===-84?'I-95   NORTH':'NEW YORK',512,111);a.font='54px Arial';a.fillText('↓     Manhattan     ↓',512,208);let tex=new T.CanvasTexture(c);tex.encoding=T.sRGBEncoding;let sign=new T.Mesh(new T.PlaneGeometry(9,2.25),new T.MeshBasicMaterial({map:tex}));sign.position.set(0,7.2,z+.26);S.add(sign)}
for(let j=0;j<2;j++){let z=-245-j*62;box(0x596570,0,7,z,124,1.5,11,.24);box(0xb4babc,0,8,z,124,.66,11,.24);for(let x of [-34,-12,13,36])box(0x7e8585,x,1,z-x*.245,2,13,5)}
for(let j=0;j<36;j++){let x=(j%2?1:-1)*(34+Math.random()*38),z=-195-j*5,h=12+Math.random()*31;box([0x927c70,0x818b97,0xbaa48e][j%3],x,h/2-7,z,14,h,13);for(let k=0;k<h-4;k+=3)box(0x465567,x,k-5,z,14.08,1.24,13.08)}
for(let [color,matrices] of batches){let mesh=new T.InstancedMesh(cube,new T.MeshLambertMaterial({color}),matrices.length);matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));S.add(mesh)}
let bike=new T.Group(),shade=new T.Mesh(new T.CircleGeometry(1,30),new T.MeshBasicMaterial({color:0x101420,transparent:true,opacity:.47}));shade.rotation.x=-Math.PI/2;shade.scale.set(.39,1.07,1);S.add(bike,shade);
let keys={},d=0,v=0,x=0,lat=0,angle=0,height=1.55,view=0,drag,ready=false,wheels=[],last=0;
function restart(){v=d=x=lat=angle=view=0;height=1.55;keys={};$('msg').textContent='Держи газ • На 45 м откроется мост';$('tip').hidden=false}
for(let k of ['gas','stop','L','R']){let b=$(k);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[k]=true;b.classList.add('on')};b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>{keys[k]=false;b.classList.remove('on')}}
onblur=()=>{keys={};drag=null;last=0};onkeydown=onkeyup=e=>{let k={ArrowLeft:'L',ArrowRight:'R',ArrowUp:'gas',ArrowDown:'stop',KeyW:'gas',KeyS:'stop',KeyA:'L',KeyD:'R'}[e.code];if(k)keys[k]=e.type==='keydown'};
$('reset').onclick=restart;$('cam').onclick=()=>{view=(view+1)%4;angle=[0,1.42,2.84,-.68][view];height=[1.55,.92,1.12,3.6][view]};
let el=G.domElement;el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,angle,height]};el.onpointermove=e=>{if(drag){angle=drag[2]+(e.clientX-drag[0])*.009;height=Math.min(6,Math.max(.52,drag[3]+(e.clientY-drag[1])*.014))}};el.onlostpointercapture=()=>drag=null;
const sideScene=new T.Scene(),sideCam=new T.OrthographicCamera(-10,10,5,-5,.01,90),sideBike=new T.Group();
sideScene.add(sideBike,sun.clone(),new T.HemisphereLight(0xfffafa,0x8798ac,1.4));
const land=[[0,0],[14,0],[17.754,-.852],[21.555,-1.463],[25.387,-1.831],[29.235,-1.954],[33.084,-1.856],[36.923,-1.562],[40.742,-1.072],[44.531,-.388],[48.771,-.408],[53.491,-.408],[57.706,.208],[61.921,-.408],[66.136,.208],[70.351,-.408],[74.566,.208],[78.781,-.408],[82.996,.208],[87.211,-.408],[90.654,-1.678],[94.208,-2.595],[97.836,-3.149],[101.501,-3.334],[105.168,-3.186],[108.811,-2.742],[112.406,-2.006],[115.93,-.982],[120.272,-.726],[125.152,-.726]];
function floorAt(q){let j=land.findIndex(a=>a[0]>=q);if(j<1)return 0;let [x,y]=land[j-1],[r,h]=land[j];return y+(q-x)*(h-y)/(r-x)}
const mapLoader=new T.TextureLoader(),layers=[];
for(let i=-1;i<4;i++)layers.push(mapLoader.loadAsync('../first-gas/'+(i<0?'valley':'master72-'+i)+'.webp').then(t=>{t.encoding=T.sRGBEncoding;if(i<0){sideScene.background=t;return}
t.offset.x=8/3040;t.repeat.x=3024/3040;let tile=new T.Mesh(new T.PlaneGeometry(42.002,25.06),new T.MeshBasicMaterial({map:t,transparent:true}));tile.position.set(5+42*i,0,-4);sideScene.add(tile)}))
let isSide=true,prevSide=true,flasht=0;
function showSide(){
let q=d<45?3+d:d-130,y=floorAt(q),a=Math.atan((floorAt(q+.64)-floorAt(q-.64))/1.28);
if(bike.parent!==sideScene)sideScene.add(bike);
bike.rotation.set(0,-Math.PI/2,a,'ZYX');bike.position.set(q,y+.293,0);
let width=Math.min(19,Math.max(12,8*C.aspect)),height=width/C.aspect;
Object.assign(sideCam,{left:-width/2,right:width/2,top:height/2,bottom:-height/2});sideCam.position.set(q+width*.105,y+1.35,12);sideCam.updateProjectionMatrix();
G.render(sideScene,sideCam)}
function phase(t){isSide=d<45||d>=179
if(isSide!==prevSide){prevSide=isSide;flasht=t;angle=view=lat=x=0;height=1.55;keys.L=keys.R=false}
if(flasht&&t-flasht<175)el.style.filter='brightness('+(1+1.25*(1-(t-flasht)/175))+')';else el.style.filter='';
for(let id of ['cam','L','R'])$(id).style.visibility=isSide?'hidden':'visible';
$('route').textContent=isSide?'01　 /　 ПЕРВЫЙ ГАЗ':'I-95　 /　 NEW YORK';
if(isSide)showSide();else{if(bike.parent!==S)S.add(bike);G.render(S,C)}}
function loop(t){let dt=last?Math.min(.06,(t-last)*.001):0;last=t;
if(ready&&d<236){v=Math.max(0,Math.min(33.33,v+dt*((keys.stop?-15:keys.gas?8:-1.8)-(isSide?.033:.004)*v*v)));d=Math.min(236,d+dt*v);if(d>0)$('tip').hidden=true;let dir=isSide?0:(keys.R?1:0)-(keys.L?1:0);lat+=(dir*Math.min(5.4,v*.36)-lat)*(1-Math.exp(-dt*6));x=Math.max(-6.65,Math.min(6.65,x+dt*lat));if(d===236){$('msg').textContent='Финиш • '+Math.round(v*3.6)+' км/ч　↻ Ещё раз';$('tip').hidden=false;v=lat=0}}
bike.position.set(x,.292,-d);bike.rotation.order='YXZ';bike.rotation.y=-Math.atan2(lat,v+1);bike.rotation.z=-lat*.069;shade.position.set(x+.09,.027,-d);for(let [b,q,axis] of wheels)b.quaternion.copy(q).multiply(new T.Quaternion().setFromAxisAngle(axis,d/.286));
let r=4.6+v*.012;C.position.set(x+Math.sin(angle)*r,height,-d+Math.cos(angle)*r);C.lookAt(x,.84,-d-.72*Math.cos(angle));sky.position.copy(C.position);$('m').textContent=Math.floor(d);$('v').textContent=Math.round(v*3.6);$('bar').value=d;phase(t);requestAnimationFrame(loop)}
async function init(){let b=await (await fetch('../models.bin?v=954ride')).arrayBuffer(),n=new DataView(b).getUint32(0,true),[a,l]=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))).bike140_mobile;
let g=await new T.GLTFLoader().parseAsync(b.slice(4+n+a,4+n+a+l),'');let root=g.scene;root.updateMatrixWorld(true);for(let k of ['wheel_F','wheel_R']){let bone=root.getObjectByName(k);if(bone)wheels.push([bone,bone.quaternion.clone(),new T.Vector3(0,0,1).applyQuaternion(bone.getWorldQuaternion(new T.Quaternion()).invert())])}
root.rotation.y=Math.PI/2;bike.add(root);await Promise.all(layers);ready=true;restart()}
requestAnimationFrame(loop);init().catch(e=>{$('msg').textContent='Ошибка загрузки • '+e.message;console.error(e)});


