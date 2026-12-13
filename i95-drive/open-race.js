window.stage95=async function(machine){
'use strict';
const T=window.THREE,S=new T.Scene(),$=id=>document.getElementById(id);
const A=123,N=300,Y=-.726,def=SETS[1].levels[0],inStage=()=>LEVELS[lvl]===def;
if(!T||!window.firstGasMaster||!window.gdRC||!TCPhysics.createBike||Math.abs(def.finish-285.8)>.01)throw Error('Версия игры изменилась');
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
  chips[i]=bin;$('state').textContent='Нью-Йорк  /  '+Math.floor(++done/16*96)+'%';
 };
 function request(i){return new Promise((ok,fail)=>{
  let tag=document.createElement('script');tag.src='i95-drive/ny-zone-'+i+'.js';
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
      gl_FragColor=vec4(mix(c,vec3(.87,.906,.93),smoothstep(32.,318.,dist)),1.);
    }`
   });
   let o=new T.Mesh(mesh,mat);o.userData.flag=flag;if(flag===3)asphalt.push(o);S.add(o)
  })());
 }
 if(cursor!==bytes.length)throw Error('I-95');
 await Promise.all(surfaces);
}

await installRoute();
const oldPts=def.pts,at=oldPts.findIndex(([x])=>x>A);
def.pts=[...oldPts.slice(0,at),[A,Y],...[...Array(30)].map((_,i)=>[A+(i+1)*10,Y]),...oldPts.slice(at).map(([x,y])=>[x+N,y])];
def.finish+=N;def.len+=N;def.name='Первый газ × I‑95';
def.checkpoints=[...def.checkpoints,A+N-4];
for(const key of ['stars','stars100','stars140','stars220'])if(def[key])def[key]={gold:def[key].gold+16,silver:def[key].silver+22};
let offset=0,sideSpeed=0,trafficTime=0,turn=0,prev=0,flash=-1,fromRear=false;
const dNow=()=>bike.x/PX_PER_M-A;
const steering=d=>d>=55&&d<=245;
const assist=TCPhysics.createBike;
TCPhysics.createBike=function(track,config){
 const b=assist(track,config),step=b.step,p=b.P,s=b.state;
 const vmax=p.electric?26:machine==='yellow'?31:24+GD_LEAGUE*2;
 const r=p.wheelRadius,ratios=(p.ratios||TCPhysics.ratios).slice(),maxOmega=p.maxWheelOmega;
 b.step=function(input){
  const d=s.x/(.183*PX_PER_M/GD_S)-A;
  if(!inStage()||d<0||d>N)return step(input);
  const high=ease((d-8)/48)*ease((288-d)/79);
  if(!p.electric)p.ratios=ratios.map((v,i)=>i<2?v:v/(1+high*(i===2?.48:Math.max(.2,vmax*v/(8.45*r)-1))));
  p.maxWheelOmega=mix(maxOmega,vmax/r,high);
  const out=step(steering(d)?{...input,lean:0}:input);
  if((s.onGround[0]||s.onGround[1])&&s.vx>0){
   const limit=8+high*(vmax-8);
   let force=input.gas&&!input.brake&&!input.reverse?high*3.9*clamp((limit-s.vx)/3):0;
   if(d>208&&s.vx>limit)force-=Math.min(7.5,(s.vx-limit)*1.6);
   let dv=force*p.dt;
   s.vx+=dv;
   for(let i=0;i<2;i++){s.wvx[i]+=dv;s.ww[i]-=dv/r}
  }
  return out
 };
 return b
};
const read=window.readInput;
window.readInput=function(){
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
 offset=Math.min(4.4,Math.max(-4.4,offset+dt*sideSpeed));
 if(Math.abs(offset)>=4.4&&sideSpeed*offset>0)sideSpeed=0;
}
const originalDraw=window.draw;
window.draw=function(){
 originalDraw();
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
function shore(group){
 for(const obj of group.children){
  if(!obj.material||obj.userData.at95||![-2000,-2100].includes(obj.renderOrder))continue;
  obj.userData.at95=true;
  const skyLayer=obj.renderOrder===-2100,m=obj.material;
  m.transparent=true;m.depthWrite=false;
  m.customProgramCacheKey=()=>skyLayer?'95-distant-v3':'95-gravel-v3';
  m.onBeforeCompile=shader=>{
   shader.uniforms.valleyWeight=valleyWeight;
   shader.vertexShader='varying vec2 edgePos;\n'+shader.vertexShader.replace('#include <project_vertex>',
    '#include <project_vertex>\nedgePos=(modelMatrix*vec4(transformed,1.)).xy;');
   shader.fragmentShader='varying vec2 edgePos; uniform float valleyWeight;\n'+shader.fragmentShader.replace('#include <output_fragment>',`
    float roadSpan=min(edgePos.x-123.,423.-edgePos.x);
    float height=edgePos.y+.726;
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
 g.fillStyle='white';g.font='bold 88px system-ui';g.fillText(exit?'ПЕРВЫЙ ГАЗ':'NEW YORK',42,137);
 g.font='bold 34px system-ui';g.fillStyle='#cbe6dd';g.fillText(exit?'ВЫЕЗД    /    01':'I-95    /    NORTH',43,225);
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
const cars=[[sedan(0xffac20),65,-3.45,5.3],[sedan(0x2962ad),132,3.45,6.1]];
function traffic(d,lat){
 for(const [car,base,lane,speed] of cars){
  const z=base+trafficTime*speed;
  car.visible=z<284&&d-z<14;
  if(!car.visible)continue;
  const slide=ease((37-Math.abs(z-d))/29)*ease((2.75-Math.abs(lat-lane))/1.55);
  const x=lane+Math.sign(lane)*2.2*slide;
  car.position.set(x,groundAt(x,z),-z);
 }
}
const shade=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0x080e18,transparent:true,opacity:.39}));
shade.scale.set(.39,1.04,1);S.add(shade);

const master=window.firstGasMaster;
const city=new T.PerspectiveCamera(50,2,.15,670),riderView=new T.PerspectiveCamera(50,2,.15,670);
const roadToGame=new T.Matrix4(),bikeToGame=new T.Matrix4(),temp=new T.Matrix4();
let signs;
function renderStage(args,scene,view,d,shift){
 const r=args.renderer,terrain=scene.children[scene.children.length-1];
 const vx=view.position.x,cx=args.camLook.x+args.camera.position.x-args.camPos.x;
 const a=args.camera.aspect, h=view.top-view.bottom, nearGate=Math.min(d,N-d);
 const onRoad=nearGate>=-21;
 const travel=offset*ease((d-26)/29)*ease((274-d)/29);
 const orbit=ease((d-26)/29)*ease((274-d)/29);
 const bend=orbit*Math.PI/2;
 const now=performance.now();
 if(fromRear!==(orbit>.5)){fromRear=orbit>.5;flash=now}
 $('flare95').style.opacity=flash>=0&&now-flash<75?.125*Math.sin(Math.PI*(now-flash)/75):0;
 if(!signs)signs=[roadSigns(false),roadSigns(true)];
 const sign=d<N/2?signs[0]:signs[1];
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
  const ground=wheelAt(travel,d),pitch=Math.atan2(wheelAt(travel,d+.64)-wheelAt(travel,d-.64),1.28);
  const v=Math.abs(bike.vx/PX_PER_M);
  const lift=ease((nearGate-10)/14);
  const radius=7.05+orbit*(.53+v*.019);
  const targetX=mix(cx-A,d+1.55,orbit),targetY=mix(view.position.y-Y,1.03,orbit);
  const raise=mix(targetY+1.17,2.25+orbit*.8,lift);
  city.aspect=a;city.near=Math.max(.16,radius-6.45);city.far=750;
  city.fov=2*Math.atan(mix(h,7.3+v*.02,orbit)*.5/radius)*180/Math.PI;
  city.updateProjectionMatrix();
  city.position.set(travel*.86+Math.cos(bend)*radius,ground+raise,-targetX+Math.sin(bend)*radius);
  city.lookAt(travel*.86,ground+targetY,-targetX);
  city.updateMatrixWorld(true);
  sky.position.copy(city.position);
  traffic(d,travel);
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
  r.render(scene,riderView);
 }finally{
  terrain.visible=wasVisible;terrain.position.copy(pos);view.position.x=vx;
  if(sign.parent)scene.remove(sign);
  r.autoClear=auto;scene.background=background;
 }
}
window.firstGasMaster=function(args){
 if(!inStage()||mode==='menu')return master(args);
 const d=dNow();laneUpdate(d);
 const shift=d<N/2?0:N;
 const camLook=args.camLook.clone();
 camLook.x=camLook.x-shift;
 if(d>=0&&d<N)camLook.x=A+Math.max(-10,Math.min(10,camLook.x-A));
 const ground=x=>args.ground(x+shift);
 return master({...args,camLook,ground,renderer:{capabilities:args.renderer.capabilities,render:(scene,view)=>renderStage(args,scene,view,d,shift)}});
};
const enter=()=>{setSet(1);gdRC.select(machine,{temp:true,force:true});gdSim=null;gdCur=null;startLevel(0)};
enter();
};