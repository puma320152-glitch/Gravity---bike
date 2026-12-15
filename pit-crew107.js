// Common pit choreography. Metres in the standing rider's frame: X forward, Y up.
window.tcPitCrew107=(()=>{
 'use strict';
 const {sin,cos,PI,hypot,random,floor,min,max}=Math;
 const sat=x=>min(1,max(0,x)),ease=x=>sat(x)**2*(3-2*sat(x));
 const mix=(a,b,k)=>a+(b-a)*k,pick=a=>a[floor(random()*a.length)];
 // Along the bike, service height, prop, wheel anchor (-1 for bodywork).
 const jobs={
   ratchet:[-.64,.31,'key',0],brake:[.64,.31,'key',1],
   pressure:[.64,.31,'gauge',1],driver:[.29,.71,'driver',-1],
   brush:[-.37,.37,'brush',-1],inspect:[-.39,.56,'torch',-1],
   polish:[.12,.79,'cloth',-1],bars:[.46,.95,'cloth',-1],
   tune:[.15,1.15,'pad'],check:[-.45,1.15,'pad'],scan:[.41,1.15,'pad'],
   radio:[.13,1.23,'radio'],drink:[.41,1.1,'mug'],photo:[-.24,1.37,'phone'],
   glove:[-.12,1,''],stretch:[.43,1,''],signal:[.09,1,'']
 };
 const sequences=[
   ['ratchet','brush','inspect'],['pressure','brake','bars'],['driver','polish','inspect'],
   ['inspect','ratchet','pressure'],['bars','driver','polish'],['brush','inspect','driver']
 ];
 const support=[['check','radio','glove'],['photo','scan','drink'],['stretch','tune','radio'],['radio','photo','check']];
 const workshops=new WeakMap(),menu={};
 // One production clock per actual room. Everyone finishes a three-part operation
 // before the call and response. The clock is independent of actor iteration order.
 function workshop120(key,t){
   const room=key&&typeof key==='object'?key:menu;
   let w=workshops.get(room);
   if(!w||t<w.last-.01||t-w.last>2){
     w={start:t-1.65-random()*.63,index:0,last:t};
     workshops.set(room,w)
   }
   function plan(){
     w.lengths=[6.4+random()*1.5,6.6+random()*1.8,6.5+random()*1.7,4.55];
     w.total=w.lengths.reduce((a,b)=>a+b,0);
     w.call=pick([0,1,2].filter(v=>v!==w.call));
     w.index++
   }
   if(!w.total)plan();
   if(t>=w.start+w.total){w.start+=w.total;plan()}
   w.last=t;
   let i=0,s=t-w.start;
   while(i<3&&s>=w.lengths[i])s-=w.lengths[i++];
   return {room:w,index:w.index,i,s,duration:w.lengths[i],call:w.call}
 }
 function choose120(a,clock){
   const {role,mono,side}=a,crew=role%2===0;
   if(a.index!==clock.index){
     const pool=crew?sequences:support;
     let choices=pool.filter(s=>s[0]!==a.job&&s!==a.seq);
     if(mono&&crew)choices=[['pressure','ratchet','inspect'],['inspect','pressure','brake']].filter(s=>s[0]!==a.job);
     const used=clock.room[role>=2?'first':'other'];
     const list=choices.filter(s=>s!==used);
     a.seq=pick(list.length?list:choices);
     clock.room[role<2?'first':'other']=a.seq;
     a.index=clock.index
   }
   const i=clock.i;
   const name=i===3?'signal':a.seq[i],cfg=jobs[name],busy=cfg.length>3;
   const hub=busy&&cfg[3]>=0?a.hubs?.[cfg[3]]:null;
   const x=mono&&busy?0:hub?.x??cfg[0];
   const serviceZ=cfg[3]>=0?.176:.092;
   const target=[busy?x+side*serviceZ:cfg[0]*1.25,busy?0:.22+random()*.18];
   if(i===3&&a.end)target[0]=a.end[0]*.82;
   a.start=a.end||target;a.end=target;
   const d=hypot(target[0]-a.start[0],target[1]-a.start[1]);
   a.travel=d>.032?min(2.4,.32+d/1.04):0;
   a.phase=random()*PI*2;a.rate=.88+.24*random()+.022*a.n;
   a.y=hub?.y??(mono&&busy?cfg[1]*.74:cfg[1]);a.z=serviceZ;
   a.busy=busy;a.job=name;a.tool=cfg[2];a.stage=i
 }
 function makeTool120(a,type,g,T){
   if(a.tools[type])return a.tools[type];
   const o=a.tools[type]=new T.Group();o.name='pit120_'+type;g.add(o);
   const steel=0xc2d1e0,ink=0x161d28,rubber=0x333f51,red=0xff542a,ice=0x92faff,gold=0xffbc38;
   function add(c,x,y,z,w,h,d,axis='',lit=false){
     const geo=axis?new T.CylinderGeometry(w*.5,d*.5,h,12):new T.BoxGeometry(w,h,d);
     const mat=lit?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,metalness:c===steel?.72:.13,roughness:.43});
     const part=new T.Mesh(geo,mat);
     if(axis==='x')part.rotation.z=-PI/2;
     if(axis==='z')part.rotation.x=PI/2;
     part.position.set(x,y,z);o.add(part);return part
   }
   if(type==='key'){
     add(steel,0,.076,0,.026,.172,.023);add(red,0,0,0,.037,.124,.037,'y');
     add(steel,.019,.156,0,.065,.076,.065,'x');add(ink,.062,.156,0,.039,.022,.039,'x')
   }else if(type==='pad'){
     // The palm grips a side handle, outside the screen's width.
     add(ink,0,0,-.245,.033,.172,.033,'y');
     for(const h of [-.086,.086])add(rubber,0,h,-.207,.026,.021,.084);
     add(ink,0,0,0,.028,.232,.356);
     add(0x183955,-.015,0,0,.004,.203,.329,'',true);
     for(let i=0;i<4;i++)add(i===2?gold:ice,-.018,.066-.041*i,-.046+i*.008,.003,.011,.184-i*.026,'',true);
     o.cursor=add(red,-.019,0,.108,.004,.026,.045,'',true)
   }else if(type==='gauge'){
     add(ink,0,0,0,.036,.134,.036,'y');
     add(steel,.056,.064,0,.022,.145,.022,'x');
     add(red,.134,.064,0,.038,.025,.038,'x');
     add(ink,0,.106,0,.104,.045,.104,'x');
     add(0xf8f4de,-.024,.106,0,.086,.005,.086,'x');
     o.needle=add(red,-.029,.106,0,.006,.069,.006)
   }else if(type==='driver'){
     add(red,0,0,0,.047,.151,.047,'x');add(ink,0,.022,0,.105,.008,.016);
     add(steel,.134,0,0,.014,.127,.014,'x');add(ink,.2,0,0,.012,.012,.012,'x')
   }else if(type==='brush'){
     add(gold,.038,0,0,.189,.036,.039);add(ink,.116,0,0,.062,.041,.138);
     for(let i=-1;i<=1;i++)add(0xb5a075,.157,0,i*.047,.035,.03,.037)
   }else if(type==='torch'){
     add(ink,0,0,0,.052,.154,.052,'x');add(gold,.066,0,0,.078,.031,.078,'x');
     add(0xffffdf,.086,0,0,.069,.014,.069,'x',true)
   }else if(type==='cloth'){
     add(0x13b7c4,.04,0,0,.036,.149,.17);
     add(0x087680,.023,-.093,0,.033,.086,.157).rotation.z=-.41
   }else if(type==='radio'){
     add(ink,0,0,0,.047,.149,.057);add(ice,-.025,.042,0,.004,.023,.04,'',true);
     add(ink,.012,.111,.013,.012,.091,.012,'y');add(red,0,.021,-.028,.018,.028,.009)
   }else if(type==='phone'){
     add(ink,0,0,0,.017,.087,.179);add(0x6af1f5,-.011,0,0,.005,.072,.151,'',true);
     add(steel,.013,.02,-.061,.027,.012,.027,'x')
   }else{
     add(0xe6cdb1,0,.028,0,.094,.124,.081,'y');add(ink,0,.101,0,.1,.02,.1,'y');
     add(red,0,.033,0,.096,.053,.094,'y')
   }
   return o
 }
 // Coordinates in the screen frame. Its front is -X. Actual solved wrists are
 // used after IK so a short forearm cannot send the tapping hand through the LCD.
 function attachTablet120(o,left,right,normal,angle,cursor){
   o.position.copy(left);o.position.z+=.245;o.rotation.set(0,0,angle);
   const tip=right.clone().addScaledVector(normal,.139);
   const gap=tip.sub(o.position).dot(normal);
   if(gap>-.022&&Math.abs(tip.z)<.178*o.scale.x+.041)o.position.addScaledVector(normal,gap+.022);
   o.cursor.position.y=cursor
 }
 function animate(owner,T,D,g,t,n,role,key,mono,ik,hubs=null,side=1){
   let a=owner.shift107;
   const clock=workshop120(key,t);
   if(!a||a.key!==key||a.hubs!==hubs||a.role!==role||a.room!==clock.room||t<a.last||a.side!==side){
     if(a?.active)a.active.visible=false;
     owner.shift107=a={key,hubs,role,mono,side,n,room:clock.room,tools:a?.tools||{}}
   }
   if(a.stage!==clock.i||a.index!==clock.index)choose120(a,clock);
   a.last=t;
   const vec=(...b)=>new T.Vector3(...b);
   const u=a.travel?sat(clock.s/a.travel):1,v=max(0,clock.s-a.travel),span=clock.duration-a.travel;
   const w=ease(v/.88)*ease((span-v)/.82),walk=sin(PI*u),f=ease(u);
   const dx=a.end[0]-a.start[0],dz=a.end[1]-a.start[1],steps=max(1,Math.round(hypot(dx,dz)/.58));
   const cycle=2*PI*u*steps,x=mix(a.start[0],a.end[0],f),z=mix(a.start[1],a.end[1],f)+.105*walk;
   const b=t*2.18+n,breath=sin(b),r=v*a.rate,beat=sin(5.15*r+a.phase),loop=cos(5.15*r+a.phase);
   const hip=vec(0,.892+.006*breath-.035*walk+.019*walk*Math.abs(cos(cycle)),.021*sin(t*1.35+n));
   const face=vec(.053,1.56,.016*breath),hands=[],feet=[];
   for(const h of [-1,1]){
     const lift=max(0,h*cos(cycle))*walk;
     feet.push(vec(.057*h+.145*walk*sin(cycle)*h,.088+.085*lift,h*(.114+.063*walk*sin(cycle)*Math.sign(dx)*side)));
     hands.push(vec(.077-.161*h*sin(cycle)*walk,.87+.021*breath,h*.226))
   }
   const [L,R]=hands,tool=a.tool,y=a.y,job=a.job;
   const gesture={left:vec(.12,-1,0).normalize(),right:vec(.12,-1,0).normalize(),look:0};
   const normal=vec(1,0,0),palm=.063;
   let pitch=0,rx=0,rz=0,cursor=0;
   function aim(id,X,Y,Z,dir){
     const h=id?gesture.right:gesture.left;
     h.lerp(dir.normalize(),w).normalize();
     hands[id].lerp(vec(X,Y,Z).addScaledVector(dir,-palm),w)
   }
   if(a.busy){
     const low=y<.51,deep=low?.49:y<.69?.645:.81;
     const force=tool==='key'||tool==='brush'||tool==='driver';
     const press=force?.016*beat:.006*loop;
     hip.lerp(vec(-.107+press,deep+.012*loop,.032*beat),w);
     face.lerp(vec(.379+press,deep+.469+.021*loop,.055+.024*beat),w);
     feet[0].x+=w*(low?.22:.095);feet[1].x-=w*(low?.197:.084);
     aim(0,.46,y+(low?.246:.09),-.171,vec(.76,-.58,.11));
     pitch=-(low?.26:.2)*w;
     const reach=typeof key==='object'?.612:key==='unicycle'?.501:key==='quad'||key==='buggy'?.512:.566;
     if(tool==='key'){
       rx=2.18+.52*beat;
       aim(1,reach-.073,y-.156*cos(rx),a.z-.156*sin(rx),vec(.89,-.38,-.08))
     }else if(tool==='gauge'){
       const test=ease((v-.74)/.54)*ease((span-v-.79)/.61);
       aim(1,reach-.146-.1*(1-test),y+.115+.081*(1-test),a.z,vec(.85,-.48,0));
       gesture.look=-.146*w*(1-test)
     }else if(tool==='driver'){
       rx=1.02*beat;
       aim(1,reach-.205+.008*loop,y,a.z,vec(1,-.14,0));gesture.rollR=rx*w
     }else if(tool==='brush'){
       aim(1,reach-.171+.008*beat,y+.025*loop,a.z+.108*beat,vec(1,-.34,0))
     }else if(tool==='torch'){
       rz=-.33+.45*sin(r*2.2);
       aim(1,.408+.03*loop,y+.078*beat,a.z+.104*sin(r*2.2),vec(cos(rz),sin(rz),0));
       gesture.look=-.24*w*sin(r*2.2)
     }else{
       const sweep=job==='bars'?.09:.133;
       aim(1,reach-.063+.014*loop,y+.063*beat,a.z+sweep*sin(3.2*r),vec(.97,-.28,-.13));
       rz=.26*beat
     }
   }else if(tool==='pad'){
     const tap=ease((sin(4.35*r)+.22)*1.06),scan=job==='scan';
     rz=-.5+.044*sin(r*1.9);
     normal.set(cos(rz),sin(rz),0);
     cursor=scan?.065*sin(r*2):.044*loop;
     const base=vec(.37+.017*sin(r),1.162+.017*sin(r*1.33),-.239);
     aim(0,base.x,base.y,base.z,vec(1,.16,-.08));
     const target=base.clone().addScaledVector(normal,-.165-.054*(1-tap));
     target.x-=sin(rz)*cursor;target.y+=cos(rz)*cursor;target.z+=.245+.128;
     R.lerp(target,w);gesture.right.lerp(normal,w).normalize();
     // Make room for the tablet during the lift, before the wrist is solved.
     const clearance=L.clone().addScaledVector(gesture.left,palm).sub(R).dot(normal);
     R.addScaledVector(normal,-max(0,.164-clearance)*ease((w-.18)/.32));
     face.x+=.087*w;pitch=-w*(.31+.062*cos(r*1.8));
     gesture.look=w*(scan?.29*ease((v-2.15)/.55)*ease((span-v-1)/.64):.055*loop)
   }else if(tool==='mug'||tool==='radio'){
     const sip=ease((v-.85)/.83)*ease((span-v-.79)/.78),talk=tool==='radio';
     aim(1,.318-(talk?.105:.122)*sip,1.071+(talk?.323:.348)*sip,.182-(talk?.067:.122)*sip,vec(.91,.21,-.22));
     L.lerp(vec(.093,1.012,-.189),w);rz=talk?.1:.44*sip;pitch=(talk?.056*beat:.108)*sip;
     gesture.look=(talk?.39:.105)*sip*sin(r*1.38)
   }else if(tool==='phone'){
     const up=ease((v-.79)/.9)*ease((span-v-.72)/.8);
     const Y=1.12+.278*up,X=.361+.023*sin(r*1.32);
     aim(0,X,Y,-.107,vec(.82,.17,.26));aim(1,X,Y,.107,vec(.82,.17,-.26));
     pitch=w*(-.224+.157*up);gesture.look=.049*beat*w
   }else if(job==='signal'){
     const lead=role===0,lag=lead?0:role===2?.45:.74;
     const f=ease((v-.34-lag)/.53)*ease((span-v-.33)/.66),q=sin((v-lag)*5.86);
     const wave=clock.call===0||(!lead&&clock.call===2);
     const up=wave?1.693+.08*q:lead?1.408:1.264+.06*q;
     aim(1,.217+f*(wave?.06:.28),.98+f*(up-.98),.225+(wave?.101*q:.007)*f,vec(.72,wave?.88:.07,-.025));
     L.lerp(vec(.075,1.084,-.177),w);
     gesture.look=(lead?1:-1)*f*(.47+.16*cos(r));pitch=(lead?.032:-.088)*q*f;
     hip.z+=.045*f*side
   }else if(job==='stretch'){
     const f=ease(v/1.43)*ease((span-v)/1.43);
     for(let i=0;i<2;i++)aim(i,.109,1.14+.728*f,(i?1:-1)*(.29-.129*f),vec(.05,.86,i?-.16:.16));
     face.z+=.112*f*sin(r*1.9);pitch=.16*f
   }else{
     aim(0,.291,1.17,-.041,vec(.77,.24,.48));aim(1,.244+.029*loop,1.119+.024*beat,.05,vec(.62,.24,-.66));
     pitch=-.296*w
   }
   g.position.set(0,0,0);g.quaternion.identity();g.updateMatrixWorld(true);
   ik(D,hip,face,hands,feet,tool==='pad'?'map':tool==='mug'?'coffee':job,pitch+.022*breath,gesture);
   if(a.active)a.active.visible=false;
   if(tool&&w>.095){
     const o=makeTool120(a,tool,g,T);a.active=o;o.visible=true;
     o.scale.setScalar(ease((w-.095)/.51));
     const wrist=id=>g.worldToLocal(D.b[id?'hand_R':'hand_L'].getWorldPosition(vec()));
     const right=wrist(1);
     o.position.copy(right).addScaledVector(gesture.right,palm);
     o.rotation.set(rx,0,rz);
     if(tool==='pad'){
       const left=wrist(0).addScaledVector(gesture.left,palm);
       attachTablet120(o,left,right,normal,rz,cursor)
     }
     if(tool==='phone')o.position.lerp(wrist(0).addScaledVector(gesture.left,palm),.5);
     if(tool==='gauge')o.needle.rotation.x=.59*sin(r*2.39)
   }
   return {x,z,yaw:Math.sign(dx)*.78*walk+.115*sin(t*.83+n)*(1-w)+gesture.look*.19,job}
 }
 return {animate}
})();

