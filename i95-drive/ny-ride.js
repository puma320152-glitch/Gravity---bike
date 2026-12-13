THREE.ColorManagement.legacyMode=false;
const T=THREE,$=id=>document.getElementById(id),S=new T.Scene(),C=new T.PerspectiveCamera(54,2,.135,650),G=new T.WebGLRenderer({antialias:true,alpha:false});
document.body.append(G.domElement);G.outputEncoding=T.sRGBEncoding;
function size(){C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix();G.setPixelRatio(Math.min(1.55,devicePixelRatio));G.setSize(innerWidth,innerHeight)}
size();onresize=size;S.background=new T.Color(0x98bedb);
S.add(new T.HemisphereLight(0xfffafa,0x8798ac,1.3));let sun=new T.DirectionalLight(0xffe3bd,1.6);sun.position.set(26,35,12);S.add(sun);
// Adapted for this playable route from 99.Miles' I-95. Game world: metres, Y up, forward -Z.
const clamp=n=>Math.min(1,Math.max(0,n)),mix=(a,b,k)=>a+(b-a)*k,ease=t=>{let u=clamp(t);return u*u*(3-2*u)};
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
 if(d<221)return groundAt(x,d);
 probe.ray.origin.set(x,3,-d);
 return probe.intersectObjects(asphalt,false)[0]?.point.y??groundAt(x,d);
}
function groundAt(x,d){
 const fx=clamp((x+5)*.1)*10+1,fy=clamp(d/300)*600;
 const ix=Math.floor(fx),iy=Math.min(599,Math.floor(fy)),i=iy*13+ix;
 return mix(mix(deck[i],deck[i+1],fx-ix),mix(deck[i+13],deck[i+14],fx-ix),fy-iy)*.001;
}
async function installRoute(){
 const chips=[],loader=new T.TextureLoader();let done=0;
 window.rideZone=(i,encoded)=>{
  const decoded=atob(encoded),bin=new Uint8Array(decoded.length);
  for(let j=0;j<bin.length;j++)bin[j]=decoded.charCodeAt(j);
  chips[i]=bin;$('msg').textContent='Нью-Йорк  /  '+Math.floor(++done/16*96)+'%';
 };
 function request(i){return new Promise((ok,fail)=>{
  let tag=document.createElement('script');tag.src='ny-zone-'+i+'.js';
  tag.onload=()=>{tag.remove();chips[i]?ok():fail(Error('I-95 '+i))};
  tag.onerror=()=>{tag.remove();fail(Error('I-95 '+i))};document.body.appendChild(tag)
 })}
 for(let i=0;i<16;i+=4)await Promise.all([0,1,2,3].map(k=>request(i+k).catch(()=>request(i+k))));
 delete window.rideZone;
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
   pos[3*i]=a[8*i]/100;pos[3*i+1]=a[8*i+1]/400+(flag===4?.005:0);pos[3*i+2]=-200-a[8*i+2]/85;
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
      if(kind>=3.&&p.y<2.&&abs(p.x)<15.&&p.z<0.&&p.z> -319.){
       float shadow=texture2D(castMap,vec2((p.x+16.25)/32.,(.25-p.z)/320.)).r;
       c*=mix(vec3(1.),vec3(.57,.64,.75),shadow);
      }
      if(kind==2.)c=mix(c,vec3(.12,.45,.61),.48);
      c=mix(vec3(dot(c,vec3(.299,.587,.114))),c,1.13);
      float dist=length(cameraPosition-p);
      gl_FragColor=vec4(mix(c,vec3(.87,.906,.93),smoothstep(14.,258.,dist)),1.);
    }`
   });
   let o=new T.Mesh(mesh,mat);o.userData.flag=flag;if(flag===3)asphalt.push(o);S.add(o)
  })());
 }
 if(cursor!==bytes.length)throw Error('I-95');
 await Promise.all(surfaces);
}
let bike=new T.Group(),shade=new T.Mesh(new T.CircleGeometry(1,30),new T.MeshBasicMaterial({color:0x101420,transparent:true,opacity:.47}));shade.rotation.x=-Math.PI/2;shade.scale.set(.39,1.07,1);S.add(bike,shade);
let keys={},d=0,v=0,x=0,lat=0,angle=0,height=2.35,view=0,drag,ready=false,wheels=[],last=0;
function restart(){v=d=x=lat=angle=view=0;wasBehind=false;glint=-1;height=2.35;keys={};$('msg').textContent='Держи газ • Впереди развязка I‑95';$('tip').hidden=false}
for(let k of ['gas','stop','L','R']){let b=$(k);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[k]=true;b.classList.add('on')};b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>{keys[k]=false;b.classList.remove('on')}}
onblur=()=>{keys={};drag=null;last=0};onkeydown=onkeyup=e=>{let k={ArrowLeft:'L',ArrowRight:'R',ArrowUp:'gas',ArrowDown:'stop',KeyW:'gas',KeyS:'stop',KeyA:'L',KeyD:'R'}[e.code];if(k)keys[k]=e.type==='keydown'};
$('reset').onclick=restart;$('cam').onclick=()=>{view=(view+1)%4;angle=[0,1.42,2.84,-.68][view];height=[2.35,1.6,1.85,4.8][view]};
let el=G.domElement;el.onpointerdown=e=>{if(!control)return;el.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,angle,height]};el.onpointermove=e=>{if(drag){angle=drag[2]+(e.clientX-drag[0])*.009;height=Math.min(6,Math.max(1.15,drag[3]+(e.clientY-drag[1])*.014))}};el.onlostpointercapture=()=>drag=null;
let isSide=true,control=false,swivel=0,wasBehind=false,glint=-1;
function phase(t,dt){
 const enter=ease((d-30)/36),leave=ease((d-251)/36);
 swivel=enter*(1-leave);
 control=d>=66&&d<251;isSide=swivel===0;
 const behind=swivel>=.5;
 if(behind!==wasBehind){glint=t;wasBehind=behind}
 const pulse=(t-glint)/76;
 $('light').style.opacity=glint>=0&&pulse<=1?.13*Math.sin(Math.PI*pulse):0;
 for(let id of ['cam','L','R'])$(id).style.visibility=control?'visible':'hidden';
 $('route').textContent=control?'I‑95　 /　 РАЗВЯЗКА':'I‑95　 /　 НЬЮ-ЙОРК';
 if(!control){drag=null;keys.L=keys.R=false}
 if(isSide){angle=lat=view=x=0;height=2.35}
 const travel=x*(1-leave);
 const back=wheelAt(travel,d-.64),nose=wheelAt(travel,d+.64),ground=(back+nose)*.5,pitch=Math.atan2(nose-back,1.28);
 const turn=lat*(1-leave);
 bike.position.set(travel,ground+.286,-d);bike.rotation.set(pitch,-Math.atan2(turn,v+1),-turn*.054,'YXZ');
 shade.position.set(travel+.055,ground+.022,-d);shade.rotation.x=-Math.PI/2+pitch;
 const custom=angle-2*Math.PI*Math.round(angle/(2*Math.PI));
 const yaw=(1-enter)*Math.PI/2+custom*enter+leave*Math.atan2(Math.cos(custom),Math.sin(custom));
 const focusY=mix(1.24,1.05,swivel);
 const radius=mix(6.8,7.7+.023*v,swivel);
 const lift=mix(2.06,height+.42,swivel);
 const ax=travel*.87,az=-d-mix(1.34,1.82,swivel);
 const dx=Math.sin(yaw)*radius;
 const fraction=Math.min(1,(7.22-Math.sign(dx)*ax)/(Math.abs(dx)+.00001));
 C.position.set(ax+dx*fraction,ground+lift,az+Math.cos(yaw)*radius*fraction);
 C.lookAt(ax,ground+focusY,az);
 C.fov=2*Math.atan(mix(Math.min(9.3,15.6/C.aspect),7.05+.027*v,swivel)*.5/(radius*fraction))*180/Math.PI;
 C.updateProjectionMatrix();sky.position.copy(C.position);
 G.render(S,C)
}
function loop(t){let dt=last?Math.min(.06,(t-last)*.001):0;last=t;
if(ready&&d<300){v=Math.max(0,Math.min(33.33,v+dt*((keys.stop?-15:keys.gas?8:-1.8)-(d<35?.022:.005)*v*v)));d=Math.min(300,d+dt*v);if(d>0)$('tip').hidden=true;let dir=!control?0:(keys.R?1:0)-(keys.L?1:0);lat+=(dir*Math.min(5.4,v*.36)-lat)*(1-Math.exp(-dt*6));x=Math.max(-4.15,Math.min(4.15,x+dt*lat));if(d===300){$('msg').textContent='Финиш • '+Math.round(v*3.6)+' км/ч　↻ Ещё раз';$('tip').hidden=false;v=lat=0}}
for(let [b,q,axis] of wheels)b.quaternion.copy(q).multiply(new T.Quaternion().setFromAxisAngle(axis,d/.286));
$('m').textContent=Math.floor(d);$('v').textContent=Math.round(v*3.6);$('bar').value=d;phase(t,dt);requestAnimationFrame(loop)}
async function init(){const street=installRoute();let b=await (await fetch('../models.bin?v=954ride')).arrayBuffer(),n=new DataView(b).getUint32(0,true),[a,l]=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))).bike140_mobile;
let g=await new T.GLTFLoader().parseAsync(b.slice(4+n+a,4+n+a+l),'');let root=g.scene;root.updateMatrixWorld(true);for(let k of ['wheel_F','wheel_R']){let bone=root.getObjectByName(k);if(bone)wheels.push([bone,bone.quaternion.clone(),new T.Vector3(0,0,1).applyQuaternion(bone.getWorldQuaternion(new T.Quaternion()).invert())])}
root.rotation.y=Math.PI/2;bike.add(root);await street;ready=true;restart()}
init().then(()=>requestAnimationFrame(loop)).catch(e=>{$('msg').textContent='Ошибка загрузки • '+e.message;console.error(e)});
