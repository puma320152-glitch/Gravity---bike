// Workshop choreography shared by the showroom and the open-world departure bay.
// All points are metres in a rider frame (+X forward, Y up). Bones are solved by each game's IK.
window.tcPitCrew107=(()=>{
 'use strict';
 const sat=x=>Math.min(1,Math.max(0,x)),ease=x=>sat(x)**2*(3-2*sat(x));
 const tasks={
   ratchet:[-.60,.35,6.8,'key'],brake:[.61,.39,5.9,'key'],polish:[.12,.79,6.3,'cloth'],
   inspect:[-.39,.58,4.8,'torch'],bars:[.48,.97,4.5,'cloth'],
   tune:[.15,1.1,5.4,'pad'],check:[-.45,1.15,4.7,'pad'],drink:[.41,1.1,4.3,'mug'],
   stretch:[.58,1,4.1,''],glove:[-.1,1,3.5,'']
 };
 const shifts=[
   ['ratchet','polish','brake','inspect','bars','tune','glove'],
   ['check','glove','tune','drink','stretch'],
   ['polish','inspect','bars','brake','ratchet','check','drink'],
   ['drink','stretch','check','glove','tune']
 ];
 function next(a,t,initial){
   const {role,n}=a,choices=shifts[role];
   if(!a.bag.length){
     a.bag=choices.slice();
     for(let i=a.bag.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[a.bag[k],a.bag[i]]=[a.bag[i],a.bag[k]]}
   }
   let k=initial?(role===0?(Math.random()<.6?0:2):role===2?(Math.random()<.5?0:1):Math.floor(Math.random()*4)):0;
   if(initial)k=a.bag.indexOf(choices[k]);
   if(!initial&&a.bag[k]===a.job&&a.bag.length>1)k++;
   const job=a.bag.splice(k,1)[0],cfg=tasks[job],tool=cfg[3],work=tool==='key'||tool==='cloth'||tool==='torch';
   const hub=tool==='key'?a.hubs?.[job==='brake'?1:0]:null;
   const along=a.mono&&work?0:hub?hub.x+.20*a.side:cfg[0]*(work?1:1.38);
   const target=[along,work?0:.21+Math.random()*.26];
   a.start=a.end||target;a.end=target;
   const dist=Math.hypot(a.start[0]-target[0],a.start[1]-target[1]);
   a.travel=initial?0:.41+dist/(.88+.21*Math.random());
   a.span=cfg[2]*(.87+.35*Math.random());a.begin=t-(initial?.96+Math.random()*1.25:0);
   a.busy=work;a.job=job;a.tool=tool;a.h=hub?hub.y+.065:cfg[1]*(a.mono&&work?.74:1);
   a.phase=Math.random()*6.283;a.beat=(.88+.28*Math.random())*(1+.03*n)
 }
 function props(a,type,group,T){
   if(!type)return;
   if(a.tools[type])return a.tools[type];
   const obj=new T.Group();group.add(obj);a.tools[type]=obj;
   function add(c,x,y,z,w,h,d,round=0,glow=false){
     const geo=round?new T.CylinderGeometry(w*.5,d*.5,h,10):new T.BoxGeometry(w,h,d);
     const m=glow?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,metalness:c===0xc2d1e0?.7:.09,roughness:.42});
     const part=new T.Mesh(geo,m);part.position.set(x,y,z);obj.add(part);return part
   }
   const metal=0xc2d1e0,black=0x161d28,orange=0xf34819;
   if(type==='key'){
     add(metal,0,.056,0,.026,.23,.023);
     add(orange,0,-.023,0,.039,.129,.04);
     add(metal,.024,.156,0,.064,.092,.064,1).rotation.z=1.571
   }else if(type==='pad'){
     add(black,0,0,0,.03,.24,.374);
     add(0x317a9d,-.017,0,0,.005,.211,.338,0,true);
     for(let i=0;i<3;i++)add(i===1?orange:0xbeffff,-.021,.064-.058*i,.03*i,.006,.014,.26-.06*i,0,true)
   }else if(type==='cloth'){
     add(0x11b9be,.026,-.015,0,.054,.14,.188);
     add(0x087680,.008,-.092,0,.042,.107,.178).rotation.z=-.41
   }else if(type==='torch'){
     add(black,0,0,0,.06,.17,.06,1).rotation.z=1.571;
     add(0xffffdf,.09,0,0,.078,.021,.078,1,true).rotation.z=1.571
   }else{
     add(0xe6cdb1,0,.028,0,.094,.124,.081,1);
     add(black,0,.101,0,.1,.02,.1,1);add(orange,0,.033,0,.094,.053,.092,1)
   }
   return obj
 }
 function animate(owner,T,D,g,t,n,role,key,mono,ik,hubs=null,side=1){
   let a=owner.shift107;
   if(!a||a.key!==key||a.hubs!==hubs||a.role!==role||t<a.last){
     if(a?.active)a.active.visible=false;
     owner.shift107=a={n,key,role,mono,hubs,side,tools:a?.tools||{},bag:[]};next(a,t,true)
   }
   a.last=t;
   if(t>=a.begin+a.span+a.travel)next(a,a.begin+a.span+a.travel,false);
   const local=t-a.begin,v=local-a.travel,p=a.travel?sat(local/a.travel):1;
   const w=ease(v/.85)*ease((a.span-v)/.84),move=Math.sin(p*Math.PI);
   const flow=ease(p),dir=Math.sign(a.end[0]-a.start[0])||1;
   const x=a.start[0]+flow*(a.end[0]-a.start[0]),z=a.start[1]+flow*(a.end[1]-a.start[1])+.16*move;
   const u=v*a.beat,beat=Math.sin(u*5.5+a.phase),loop=Math.cos(u*5.5+a.phase),breath=Math.sin(t*2.18+n);
   const cycle=Math.sin(p*Math.PI*2),sway=Math.sin(t*1.35+n)*.033;
   const vec=(...b)=>new T.Vector3(...b);
   const hip=vec(0,.892+.005*breath-.037*move,sway),face=vec(.053,1.56,.016*breath);
   const hands=[],feet=[];
   for(const h of [-1,1]){
     feet.push(vec(.067*h+.18*move*cycle*h,.088+.101*move*Math.max(0,h*Math.cos(2*p*Math.PI)),h*.114));
     hands.push(vec(.082-.177*h*cycle*move,.87+.02*breath,h*.217))
   }
   let pitch=0,angle=0,tool=a.tool;
   const L=hands[0],R=hands[1];
   if(tool==='key'||tool==='torch'){
     const low=tool==='key',reach=low?.47:.39;
     hip.lerp(vec(-.12,low?.485:.658,.034*beat),w);
     face.lerp(vec(.386+.028*loop,low?.93:1.078,.055),w);
     feet[0].x+=.225*w;feet[1].x-=.223*w;
     L.lerp(vec(.39,a.h+.125,-.132),w);
     angle=low?2.0+.48*beat:-.2+.41*Math.sin(u*2.8);
     R.lerp(vec(reach+(low?.045:.02*loop),a.h+(low?-.065-.156*Math.cos(angle):.052*beat),low?.20-.156*Math.sin(angle):.087+.043*loop),w);
     pitch=-.28*w
   }else if(tool==='cloth'){
     hip.lerp(vec(-.06,.834+.022*loop,.04*beat),w);
     face.lerp(vec(.394,1.31+.042*loop,.068*beat),w);
     L.lerp(vec(.44,a.h+.081,-.168),w);
     R.lerp(vec(.485+.052*loop,a.h+.065*beat,.077+.138*Math.sin(u*3.22)),w);
     pitch=-.22*w;angle=.23*beat
   }else if(tool==='pad'){
     const tap=ease(Math.sin(3.6*u)*1.6);
     L.lerp(vec(.319,1.155,-.146),w);R.lerp(vec(.268+.059*tap,1.168+.048*beat,.098+.05*loop),w);
     face.x+=.112*w;pitch=-w*(.31+.095*Math.cos(u*1.8));angle=-.47
   }else if(tool==='mug'){
     const sip=ease((v-.8)/.72)*ease((a.span-v-.62)/.78);
     R.lerp(vec(.328-.163*sip,1.067+.375*sip,.158-.12*sip),w);
     L.lerp(vec(.037,1.01,-.178),w);angle=.53*sip;pitch=.107*sip
   }else if(a.job==='stretch'){
     const f=ease(v/1.4)*ease((a.span-v)/1.4);
     L.lerp(vec(.135,1.14+.78*f,-.27+.168*f),w);R.lerp(vec(.135,1.14+.78*f,.27-.168*f),w);
     face.z+=.116*f*Math.sin(u*2);pitch=.19*f
   }else{
     L.lerp(vec(.308,1.19,.021),w);R.lerp(vec(.264+.038*loop,1.132+.035*beat,.048),w);
     pitch=-.32*w
   }
   g.position.set(0,0,0);g.quaternion.identity();g.updateMatrixWorld(true);
   ik(D,hip,face,hands,feet,tool==='pad'?'map':tool==='mug'?'coffee':a.job,pitch+.026*breath);
   if(a.active)a.active.visible=false;
   if(tool&&w>.08){
     const obj=props(a,tool,g,T);a.active=obj;obj.visible=true;obj.scale.setScalar(ease(w*2.9));
     D.b[tool==='pad'?'hand_L':'hand_R'].getWorldPosition(obj.position);
     obj.position.x+=.051;if(tool==='pad')obj.position.z+=.139;
     obj.rotation.set(tool==='key'?angle:0,0,tool==='key'?0:angle)
   }
   return {x,z,yaw:dir*.79*move+(a.busy?.038:.23)*Math.sin(t*.83+n),job:a.job}
 }
 return {animate}
})();
