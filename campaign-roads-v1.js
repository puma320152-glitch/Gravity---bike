// Tilt Crest • 30 campaign road transitions and ten complete Highway races.
(()=>{
'use strict';
if(!window.THREE||!window.firstGasMaster||!window.gdRC||!window.TCPhysics||window.tcRoads)return;

const steerTrial=new URLSearchParams(window.location?.search||'').get('steer')==='1';
window.tcHelmet=(()=>{
 const T=window.THREE,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),tau=Math.PI*2;
 let enabled=false;
 try{enabled=localStorage.getItem('tc:helmet')==='1'}catch{}
 if(new URLSearchParams(window.location?.search||'').get('view')==='fp')enabled=true;
 let slope=0,last=0,view=null,rig=null,terrain=null,anchor=0,ref,theme,section=null;
 const on=()=>enabled&&mode==='play'&&!window.tcReel?.shot&&!window.tcReel?.active;
 function toggle(){enabled=!enabled;last=0;try{localStorage.setItem('tc:helmet',enabled?'1':'0')}catch{}}
 addEventListener('keydown',e=>{if(e.code==='KeyC'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&mode==='play'&&!paused)toggle()});
 function factoryFront({root,nodes:n}){
  if(!n.wheel_F&&!n.evFront)return null;
  root.updateMatrixWorld(true);
  const inv=root.matrixWorld.clone().invert(),local=o=>o.getWorldPosition(new T.Vector3()).applyMatrix4(inv);
  const hub=local(n.wheel_F||n.evFront),hand=local(n.grip_R||n.hand_R);
  const top=new T.Group(),stem=new T.Group(),rim=new T.Group();
  top.rotation.y=Math.PI/2;top.add(stem);stem.add(rim);
  stem.rotation.z=Math.atan2(hand.y-hub.y,hub.x-hand.x)-.196;
  stem.position.set(0,.055,0);stem.scale.z=.367/Math.abs(hand.z);
  rim.position.set(hub.x-hand.x,hub.y-hand.y,0);
  const v=new T.Vector3(),ev=!!n.evFront;
  if(n.bike175_body||n.bike220_body||ev&&Math.abs(hand.x-.27)<.002)stem.rotation.z+=.075;
  root.traverse(o=>{
    if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material))return;
    if(ev?![n.evFront,n.evFork,n.evBody].includes(o):!o.isSkinnedMesh||/rider|chain/i.test(o.name+' '+o.parent.name))return;
    const src=o.geometry,at=src.attributes,mat=inv.clone().multiply(o.matrixWorld);
    const pts=[],tags=[],size=at.position.count;
    for(let j=0;j<size;j++){
      o.getVertexPosition(j,v);v.applyMatrix4(mat);pts.push(v.x,v.y,v.z);
      const joint=ev?o.name:o.skeleton.bones[at.skinIndex.getX(j)]?.name;
      const rolling=joint==='wheel_F'||joint==='evFront';
      const cap=(v.x-hand.x)*Math.sin(stem.rotation.z)+(v.y-hand.y)*Math.cos(stem.rotation.z);
      const key=rolling?2:(cap<((n.bike175_body||n.bike220_body||ev&&Math.abs(hand.x-.27)<.002)&&Math.abs(v.z)<.065?.052:.117)&&(ev||/^(steer|fork_slide|grip_[LR])$/.test(joint))&&v.x>hand.x-.18&&v.x<.75&&(v.x<.48||Math.abs(v.z)>.044||v.y<.28)&&(v.y>hand.y-.2||Math.abs(v.z)>.043&&v.x>.31))?1:0;
      tags.push(key)
    }
    const ii=src.index?.array,sets=[[],[],[]];
    for(let i=0;i<(ii?.length||size);i+=3){
      let a=ii?ii[i]:i,b=ii?ii[i+1]:i+1,c=ii?ii[i+2]:i+2;
      const k=tags[a];if(k&&tags[b]===k&&tags[c]===k)sets[k].push(a,b,c)
    }
    for(let k of [1,2]){
      if(!sets[k].length)continue;
      const geo=new T.BufferGeometry(),origin=k===2?hub:hand,ids=new Map(),pos=[],uv=[],col=[],faces=[];
      for(let i of sets[k]){
        if(!ids.has(i)){
          ids.set(i,ids.size);pos.push(pts[3*i]-origin.x,pts[3*i+1]-origin.y,pts[3*i+2]);
          if(at.uv)uv.push(at.uv.getX(i),at.uv.getY(i));
          if(at.color)col.push(at.color.getX(i),at.color.getY(i),at.color.getZ(i))
        }
        faces.push(ids.get(i))
      }
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      if(uv.length)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      if(col.length)geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
      geo.setIndex(faces);geo.computeVertexNormals();
      const part=new T.Mesh(geo,o.material);(k===2?rim:stem).add(part);
    }
  });
  if(ev&&rim.children.length){
    // Thin staggered tread pads follow the actual rubber profile of each EV.
    let max=0,width=0;
    for(const o of rim.children){
      const p=o.geometry.attributes.position;
      for(let j=0;j<p.count;j++){
        const rad=Math.hypot(p.getX(j),p.getY(j));
        if(rad>.27){max=Math.max(max,rad);width=Math.max(width,Math.abs(p.getZ(j)))}
      }
    }
    if(max>.26&&max<.34){
      const o=new T.Object3D(),count=n.evBody.geometry.attributes.position.count%11+34;
      const tread=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({color:0x313135,roughness:.8}),count*2);
      tread.userData.disposeMat=true;
      for(let i=0;i<count*2;i++){
        const sign=i%2?1:-1,a=i*Math.PI/count;
        o.position.set(max*Math.cos(a),max*Math.sin(a),width*.26*sign);
        o.rotation.set(sign*.32,0,a,'ZXY');o.scale.set(.006,.012,width*.5);o.updateMatrix();tread.setMatrixAt(i,o.matrix)
      }
      rim.add(tread)
    }
  }
  return {top,rim,stem,rest:rim.position.clone(),radius:n.wheel_F?({bike140_body:.286,bike175_body:.275,bike220_body:.275}[Object.keys(n).find(k=>k.endsWith('_body'))]||.286):.289};
 }
 function build(){
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(48,2,.01,4),deck=new T.Group(),bars=new T.Group(),wheel=new T.Group();
  scene.add(deck,new T.HemisphereLight(0xf6fbff,0x8a6c62,1.18));deck.add(bars,wheel);
  const sun=new T.DirectionalLight(0xfff3de,2.35);sun.position.set(-2,4,3);scene.add(sun);
  const edge=new T.DirectionalLight(0x83caff,1.25);edge.position.set(2,2,-3);scene.add(edge);
  const colors=new Map(),cyl=new T.CylinderGeometry(1,1,1,16),cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,16,10);
  function material(col){if(col.isMaterial)return col;if(!colors.has(col))colors.set(col,new T.MeshStandardMaterial({color:col,roughness:col===steel?.26:.54,metalness:col===steel?.58:.17}));return colors.get(col)}
  function add(g,geo,col,x,y,z){let m=new T.Mesh(geo,material(col));m.position.set(x,y,z);g.add(m);return m}
  function box(g,col,x,y,z,w,h,d){const m=add(g,cube,col,x,y,z);m.scale.set(w,h,d);return m}
  function tube(g,col,a,b,r){const v=new T.Vector3(...a),u=new T.Vector3(...b),o=add(g,cyl,col,0,0,0);o.position.lerpVectors(v,u,.5);o.scale.set(r,v.distanceTo(u),r);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),u.sub(v).normalize());return o}
  const steel=0x9aaaba,carbon=0x12151d,grip=0x242732,accent=material(0xef4122),gloves=material(0xad2415);
  const trim=material(0xfef5ec);
  function wheelRig(){
    const front=new T.Group(),spin=new T.Group();spare.add(front);front.add(spin);
    front.position.set(0,-.113,-.433);
    for(const [radius,w,c] of [[.233,.056,0x14151b],[.181,.014,steel],[.192,.007,accent]]){
      add(spin,new T.TorusGeometry(radius,w,12,56),c,0,0,0).rotation.y=Math.PI/2
    }
    const tread=new T.InstancedMesh(cube,material(0x303039),96),obj=new T.Object3D();
    for(let i=0;i<48;i++)for(let j=0;j<2;j++){
      let q=tau*(i+j*.34)/48;
      obj.position.set(j?.023:-.023,.287*Math.cos(q),.287*Math.sin(q));
      obj.rotation.set(q,j?.32:-.32,0);obj.scale.set(.047,.014,.019);obj.updateMatrix();tread.setMatrixAt(i*2+j,obj.matrix)
    }
    spin.add(tread);
    for(let i=0;i<6;i++){
      let q=tau*i/6;tube(spin,steel,[0,0,0],[0,.18*Math.cos(q),.18*Math.sin(q)],.009)
    }
    for(let s of [-1,1]){
      tube(spare,steel,[s*.107,-.113,-.433],[s*.107,.046,-.142],.016);
      tube(spare,accent,[s*.107,-.033,-.286],[s*.107,.046,-.142],.022);
      box(spin,accent,s*.047,.266,0,.01,.015,.044)
    }
    return {front,spin}
  }
  const spare=new T.Group();bars.add(spare);
  const crown=new T.Group();bars.add(crown);
  add(crown,sphere,accent,0,-.245,.07).scale.set(.207,.194,.27);
  add(crown,sphere,carbon,0,-.239,.084).scale.set(.122,.191,.272);
  box(crown,carbon,0,-.067,.012,.175,.094,.079);
  for(let side of [-1,1]){
    tube(crown,steel,[side*.101,-.09,.012],[side*.101,-.03,.07],.026);
    tube(crown,carbon,[side*.101,-.04,.062],[side*.101,-.027,.078],.015);
    tube(crown,accent,[side*.132,-.118,.13],[side*.186,-.214,.198],.027)
  }
  const tyre=wheelRig();let fit=null,stamp=null;
  function install(actual,args,steer){
    const src=window.tcFrontSource;
    const model=src?.id===actual?src.model:null;
    if(stamp!==model||fit&&fit.paint!==window.tcPaint){
      if(fit){bars.remove(fit.top);fit.top.traverse(o=>{o.geometry?.dispose();if(o.userData.disposeMat){o.material.dispose();o.dispose?.()}})}
      stamp=model;fit=null;
      try{if(model)fit=factoryFront(model)}catch(e){console.warn('Front assembly',e)}
      if(fit){fit.paint=window.tcPaint;bars.add(fit.top)}
    }
    spare.visible=!fit&&actual!=='unicycle';
    if(fit){
      fit.rim.rotation.z=-(args.spin||0)*.30/fit.radius;
      fit.rim.position.copy(fit.rest).addScaledVector(new T.Vector3(-.44,.89,0),clamp(args.sag||0,0,.13));
      fit.top.rotation.y=Math.PI/2+(steerTrial?0:steer*.11);
    }
  }
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=108;
  const dial=new T.CanvasTexture(canvas);dial.encoding=T.sRGBEncoding;dial.minFilter=T.LinearFilter;dial.generateMipmaps=false;
  const pod=new T.Group();deck.add(pod);
  box(pod,carbon,0,.018,.001,.246,.124,.055);
  box(pod,0x465267,0,.022,.031,.221,.106,.012);
  add(pod,new T.PlaneGeometry(.21,.091),new T.MeshBasicMaterial({map:dial,toneMapped:false}),0,.022,.038);
  for(const s of [-1,1]){
   tube(spare,steel,[s*.075,-.05,0],[s*.287,.058,.014],.019);
   tube(spare,carbon,[s*.264,.049,.012],[s*.5,.056,.028],.023);
   tube(spare,accent,[s*.329,.052,.018],[s*.342,.052,.02],.029);
   tube(spare,steel,[s*.289,.079,-.01],[s*.477,.112,-.019],.009);
   box(spare,carbon,s*.293,.058,.022,.058,.081,.072);
   box(spare,s===1?0xff2612:0xffab23,s*.294,.076,.064,.031,.018,.012);
   const line=new T.CatmullRomCurve3([new T.Vector3(s*.28,.067,.006),new T.Vector3(s*.23,.106,-.013),new T.Vector3(s*.114,.064,-.058),new T.Vector3(0,-.06,-.06)]);
   add(spare,new T.TubeGeometry(line,16,.004,5,false),carbon,0,0,0);
   for(const parent of [wheel,bars]){
     const group=new T.Group();parent.add(group);group.userData.handSide=s;
     const x=parent===bars?.372:.314,y=parent===bars?.066:.091;
     tube(group,carbon,[s*x,y,.055],[s*(x+.053),-.19,.17],.061);
     tube(group,gloves,[s*x,y,.05],[s*(x+.017),y-.076,.095],.064);
     tube(group,trim,[s*(x+.016),y-.069,.092],[s*(x+.019),y-.081,.097],.066);
     add(group,sphere,gloves,s*x,y,.05).scale.set(.089,.065,.076);
     add(group,sphere,carbon,s*x,y+.019,.106).scale.set(.066,.039,.027);
     add(group,sphere,gloves,s*(x-.064),y-.021,.077).scale.set(.034,.046,.041);
     for(let i=0;i<4;i++){
       const f=s*(x-.052+i*.034);
       add(group,sphere,carbon,f,y+.049,.037).scale.set(.018,.029,.046);
       add(group,sphere,trim,f,y+.054,.078).scale.set(.014,.015,.012)
     }
     for(let i=0;i<2;i++)box(group,trim,s*(x+.005),y-.011-i*.016,.129,.056,.007,.008).rotation.z=-s*.32;
   }
   tube(wheel,steel,[s*.09,-.046,0],[s*.32,.083,-.011],.04)
  }
  add(wheel,new T.TorusGeometry(.33,.035,9,52),carbon,0,0,-.01);
  box(wheel,accent,0,.33,-.01,.046,.071,.072);
  let prev='',id='';
  // Dedicated cockpits. Keep shared asset buffers read-only: the side camera and garage still own them.
  const cabins=new Map();
  function makeCabin(id){
   const buggy=id==='buggy',mono=id==='unicycle',quad=id==='quad';
   const rig=new T.Group(),dash=new T.Group(),handle=new T.Group(),nose=new T.Group();
   rig.add(dash,nose);dash.add(handle);scene.add(rig);
   const key=buggy?'rockV8':mono?'monowheel_v2':'lift4';
   const base=mono?0x75ffc7:quad?0xdfff33:0xffac18,edge=material(base);
   const lacquer=material(mono?0xfc611b:quad?0x00a994:0xff4619);
   const black=0x0a1019,rubber=0x242830,al=0x697c95;
   const lit=new T.MeshBasicMaterial({color:base,toneMapped:false});
   const count=buggy?7:5;
   const rotors=[],coils=[],indicators=[],guides=[];
   let shell=null,source=null;
   function round(p,m,x,y,z,r,h=.016){
    let o=add(p,cyl,m,x,y,z);o.rotation.x=Math.PI/2;o.scale.set(r,h,r);return o
   }
   function arc(p,m,x,y,z,r,w,a=0,b=tau){
    const o=add(p,new T.TorusGeometry(r,w,7,Math.max(20,Math.ceil(b*10)),b),m,x,y,z);o.rotation.z=a;return o
   }
   function hose(p,m,pts,w){
    const c=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)));
    return add(p,new T.TubeGeometry(c,15,w,6,false),m,0,0,0)
   }
   function hand(p,s,x,y,z,twist){
    const palm=new T.Group();p.add(palm);palm.position.set(s*x,y,z);palm.rotation.z=s*twist;
    const shape=(m,a,b,c,w,h,d)=>{const o=add(palm,sphere,m,s*a,b,c);o.scale.set(w,h,d);return o};
    tube(palm,carbon,[0,-.016,.029],[s*.069,-.275,.21],.061);
    tube(palm,gloves,[0,0,.024],[s*.024,-.09,.09],.058);
    tube(palm,trim,[s*.021,-.075,.078],[s*.023,-.085,.086],.059);
    shape(gloves,0,.01,.021,.081,.055,.066);shape(black,.001,.015,.066,.065,.04,.022);
    shape(gloves,-.055,-.011,.045,.032,.043,.033).rotation.z=-s*.54;
    for(let i=0;i<4;i++){
     let d=(i-1.5)*.031;
     shape(rubber,d,.037,-.013,.018,.029,.041);shape(trim,d,.047,.035,.011,.011,.013)
    }
    for(let n=0;n<2;n++)box(palm,trim,s*.006,-.025-n*.014,.096,.052,.005,.006).rotation.z=-s*.29
   }
   const face=new T.Group();dash.add(face);
   face.position.set(0,buggy?-.219:mono?-.25:-.223,buggy?-.963:-.94);
   face.scale.setScalar(buggy?.845:mono?1.01:.95);
   box(face,black,0,0,-.014,.287,.139,.061);
   box(face,al,0,.002,.018,.265,.116,.014);
   add(face,new T.PlaneGeometry(.252,.106),new T.MeshBasicMaterial({map:dial,toneMapped:false}),0,.002,.027);
   for(let s of [-1,1])for(let k of [-1,1])round(face,steel,s*.134,k*.05,.022,.0045,.004);
   box(face,carbon,0,.076,-.007,.298,.012,.091).rotation.x=.14;
   for(let i=0;i<count;i++){
     const m=new T.MeshBasicMaterial({color:0x263540,toneMapped:false});
     indicators.push(m);box(face,m,(i-(count-1)/2)*.031,.077,.042,.025,.006,.004)
   }
   if(buggy){
    // Upper and lower longitudinal cage tubes, dash nacelles, column, paddle shifters.
    handle.position.set(0,-.298,-.765);handle.rotation.order='YXZ';
    arc(handle,black,0,0,0,.177,.022);arc(handle,rubber,0,0,.002,.177,.023,.43,2.28);
    box(handle,lit,0,.178,.004,.018,.046,.046);
    round(handle,black,0,0,.004,.061,.043);round(handle,al,0,0,.032,.043,.01);
    round(handle,carbon,0,0,.043,.033,.012);round(handle,edge,0,0,.051,.014,.005);
    for(let i=0;i<6;i++)round(handle,steel,.037*Math.sin(i*tau/6),.037*Math.cos(i*tau/6),.045,.004,.012);
    for(let i of [0,Math.PI,-Math.PI/2]){
      let hub=new T.Group();hub.rotation.z=i;handle.add(hub);
      box(hub,al,.104,-.006,0,.13,.043,.018);box(hub,black,.101,-.006,.011,.05,.016,.01);
      round(hub,steel,.143,-.006,.015,.007,.01)
    }
    for(let s of [-1,1]){
     box(handle,carbon,s*.131,.012,-.035,.048,.12,.015);
     hand(handle,s,.173,.013,0,-.16);
     tube(rig,carbon,[s*.406,-.247,-.677],[s*.536,.293,-.706],.033);
     tube(rig,lacquer,[s*.437,-.245,-.697],[s*.57,.299,-.732],.028);
     tube(rig,steel,[s*.437,-.131,-.68],[s*.441,-.11,-.683],.037);
     tube(rig,black,[s*.399,-.251,-.71],[s*.689,-.312,-1.57],.04);
     round(dash,carbon,s*.226,-.219,-1.006,.061,.066);round(dash,al,s*.226,-.219,-.971,.051,.01);
     round(dash,black,s*.226,-.219,-.963,.046,.009);
     for(let j=0;j<9;j++){
      const a=j*.57-.7;
      box(dash,j===8?lit:trim,s*.226+.038*Math.cos(a),-.219+.038*Math.sin(a),-.954,.003,.008,.005).rotation.z=a-Math.PI/2
     }
     const dialHand=new T.Group();dash.add(dialHand);dialHand.position.set(s*.226,-.219,-.948);
     box(dialHand,lit,.014,0,0,.048,.004,.005);guides.push(dialHand)
    }
    tube(rig,black,[-.54,.27,-.702],[.54,.27,-.702],.036);
    tube(rig,lacquer,[-.54,.259,-.73],[.54,.259,-.73],.021);
    box(dash,carbon,0,-.385,-1.12,1.27,.38,.25);
    for(let i=-3;i<=3;i++)box(dash,i===0?lit:al,.047*i,-.29,-.976,.026,.014,.04);
   }else{
    handle.position.set(0,mono?-.244:-.231,-.94);
    for(let s of [-1,1]){
      const x=mono?.309:.377;
      if(quad){
       hose(handle,steel,[[0,-.073,-.043],[s*.145,-.055,-.035],[s*.224,.009,0],[s*.454,.013,.028]],.017);
       tube(handle,rubber,[s*.298,.012,.018],[s*.469,.014,.029],.026);
       tube(handle,al,[s*.266,.029,.004],[s*.464,.065,-.023],.009);
       tube(handle,black,[s*.078,-.083,-.026],[s*.083,-.022,-.017],.021);
       hose(handle,carbon,[[s*.29,.03,.032],[s*.194,.092,-.014],[s*.075,.065,-.087],[0,-.062,-.119]],.006);
       box(handle,black,s*.268,.015,.022,.065,.067,.071);
       box(handle,s>0?0xe72821:edge,s*.256,.027,.061,.024,.024,.014);
       box(handle,lacquer,s*.404,.032,-.056,.22,.066,.034).rotation.z=s*.1;
       box(handle,edge,s*.425,.052,-.035,.139,.009,.018).rotation.z=s*.1
      }else{
       tube(handle,al,[s*.105,-.087,-.026],[s*.277,-.06,.022],.027);
       tube(handle,black,[s*.274,-.063,.02],[s*.328,.069,.007],.03);
       box(handle,edge,s*.327,.072,.008,.057,.022,.048);
       box(handle,carbon,s*.205,-.017,-.014,.07,.133,.05).rotation.z=-s*.19;
       for(let j=0;j<4;j++)box(handle,lit,s*(.211-.004*j),.021-j*.017,.015,.038,.006,.005).rotation.z=-s*.19
      }
      hand(handle,s,x,.017,.021,mono?-.36:0)
    }
   }
   if(!mono){
    const z=buggy?-1.73:-1.44,y=buggy?-.642:-.611;
    for(let s of [-1,1]){
     const pivot=new T.Group(),rotor=new T.Group();nose.add(pivot);pivot.add(rotor);
     pivot.position.set(s*(buggy?.857:.775),y,z);rotors.push({pivot,rotor,s,y});
     const shock=new T.Group();nose.add(shock);coils.push(shock);
     shock.position.set(s*(buggy?.575:.535),buggy?-.202:-.224,z+.105);shock.rotation.z=s*.29;
     tube(shock,al,[0,0,0],[0,-.39,0],.031);
     tube(shock,black,[0,0,0],[0,-.049,0],.056);
     for(let i=0;i<6;i++)arc(shock,edge,0,-.064-i*.032,0,.041,.009).rotation.x=Math.PI/2;
     tube(nose,carbon,[s*.264,-.335,z],[s*.748,-.525,z],.032);
     if(quad){
      box(nose,lacquer,s*.475,-.307,-1.344,.299,.129,.646).rotation.z=-s*.24;
      box(nose,edge,s*.481,-.227,-1.36,.047,.018,.37);
      tube(nose,carbon,[s*.338,-.179,-1.32],[s*.338,-.179,-1.72],.014)
     }
    }
    if(quad)for(let i=0;i<4;i++)tube(nose,carbon,[-.351,-.178,-1.32-.131*i],[.351,-.178,-1.32-.131*i],.013);
    else{
     box(nose,carbon,0,-.356,-1.66,1.164,.158,.95);
     for(const s of [-1,1]){
      box(nose,lacquer,s*.405,-.269,-1.75,.2,.032,.83);
      for(let j=0;j<4;j++)box(nose,black,s*.21,-.259,-1.618-.065*j,.122,.034,.036).rotation.x=.19
     }
    }
   }else{
     // Anchor the controls to the lower cradle. Keep both returns beyond the top of the visor.
     box(nose,black,0,-.422,-1.03,.536,.183,.238);
     box(nose,lacquer,0,-.349,-.989,.434,.056,.128);
     box(nose,carbon,0,-.357,-1.079,.152,.155,.108);
     for(let s of [-1,1]){
       hose(nose,black,[[s*.753,-.289,-1.033],[s*.667,-.353,-1.014],[s*.453,-.398,-1.012],[s*.155,-.369,-1.021]],.062);
       hose(nose,al,[[s*.753,-.289,-.997],[s*.662,-.349,-.978],[s*.453,-.394,-.974],[s*.155,-.365,-.986]],.033);
       hose(nose,black,[[s*.754,.292,-1.033],[s*.811,.371,-1.049],[s*.93,.527,-1.095]],.074);
       hose(nose,edge,[[s*.753,.292,-.964],[s*.811,.371,-.98],[s*.93,.527,-1.026]],.008);
       tube(nose,steel,[s*.446,-.391,-1.031],[s*.188,-.299,-1.087],.024);
       tube(nose,black,[s*.419,-.382,-1.037],[s*.261,-.326,-1.072],.031);
       for(let side of [-1,1]){
        const x=s*.735,y=side*.286;
        round(nose,carbon,x,y,-.965,.081,.061);round(nose,steel,x,y,-.93,.055,.016);
        round(nose,black,x,y,-.918,.046,.017);round(nose,edge,x,y,-.905,.027,.013);
        round(nose,carbon,x,y,-.895,.019,.01)
       }
     }
     // Split the outer casing into two side guides. The centre is an optical cutaway.
     for(const s of [-1,1]){
      const rail=new T.Group();rig.add(rail);rail.position.set(s*.99,0,-1.03);
      rail.rotation.z=s>0?0:Math.PI;
      arc(rail,carbon,0,0,0,.384,.073,Math.PI-.96,1.92);
      arc(rail,al,0,0,.047,.41,.038,Math.PI-.93,1.86);
      arc(rail,lit,0,0,.072,.394,.007,Math.PI-.91,1.82);
      const belt=new T.Group();rail.add(belt);guides.push(belt);
      for(let j=0;j<16;j++){let o=box(belt,j%4?rubber:edge,0,0,.082,.037,.009,.008);o.userData.index=j}
     }
   }
   // Batch static cockpit details once per rigid assembly; retain independent wheel and needle transforms.
   function batch(part){
    const groups=new Map();
    for(const o of part.children.slice()){
     if(o.isGroup){batch(o);continue}
     if(!o.isMesh||o.userData.index!=null||o.material.map||o.material.vertexColors||o.material.isMeshBasicMaterial)continue;
     const key=o.material===gloves||o.material===trim||o.material===lacquer?o.material:'fixed';
     if(!groups.has(key))groups.set(key,[]);groups.get(key).push(o)
    }
    for(const [mat,set] of groups){
     if(set.length<2)continue;
     const xyz=[],normals=[],indices=[],colors=[],v=new T.Vector3(),n=new T.Matrix3();
     for(const o of set){
      const a=o.geometry.attributes,off=xyz.length/3; o.updateMatrix(); n.getNormalMatrix(o.matrix);
      for(let i=0;i<a.position.count;i++){
       v.fromBufferAttribute(a.position,i).applyMatrix4(o.matrix);xyz.push(v.x,v.y,v.z);
       v.fromBufferAttribute(a.normal,i).applyNormalMatrix(n);normals.push(v.x,v.y,v.z);
       if(mat==='fixed')colors.push(o.material.color.r,o.material.color.g,o.material.color.b)
      }
      if(o.geometry.index)for(const j of o.geometry.index.array)indices.push(off+j);
      else for(let i=0;i<a.position.count;i++)indices.push(off+i);
      part.remove(o)
     }
     const m=new T.BufferGeometry();m.setIndex(indices);
     for(const [k,list] of [['position',xyz],['normal',normals],['color',colors]])if(list.length)m.setAttribute(k,new T.Float32BufferAttribute(list,3));
     part.add(new T.Mesh(m,mat==='fixed'?new T.MeshStandardMaterial({vertexColors:true,metalness:.29,roughness:.47}):mat))
    }
   }
   batch(rig);
   function mount(){
    const model=window.gdRC._models?.[key];if(!model||model===source)return;
    source=model;const n=model.nodes;
    if(!mono){
     const body=model.root.children.find(o=>o.isMesh&&o.geometry.attributes.color);
     if(body){
      // Take only the forward bonnet, never import a roof or the seat through the camera.
      const geo=body.geometry,xyz=geo.attributes.position,idx=geo.index.array,tri=[];
      for(let i=0;i<idx.length;i+=3){
       let ok=true;for(let j=0;j<3;j++){const k=idx[i+j];if(xyz.getX(k)<(buggy?.49:.43)||xyz.getY(k)>(buggy?.725:.786))ok=false}
       if(ok)tri.push(idx[i],idx[i+1],idx[i+2])
      }
      const clipped=new T.BufferGeometry();for(let k of ['position','normal','color'])clipped.setAttribute(k,geo.attributes[k]);clipped.setIndex(tri);
      shell=add(nose,clipped,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.56,metalness:.22}),0,buggy?-.80:-.866,buggy?-.825:-.803);
      shell.rotation.y=Math.PI/2;shell.scale.setScalar(buggy?.78:.89)
     }
     const tyre=n.fourFront?.children.find(o=>o.isGroup)?.children[0];
     if(tyre)for(let {rotor,s}of rotors){
       const obj=new T.Mesh(tyre.geometry,tyre.geometry.attributes.color?new T.MeshStandardMaterial({vertexColors:true,metalness:.09,roughness:.72,side:T.DoubleSide}):tyre.material);
       obj.scale.set(.94,.94,s*.94);rotor.add(obj);
       for(let i=0;i<12;i++){const a=i*tau/12;box(rotor,i%3?black:al,.40*Math.sin(a),.40*Math.cos(a),-.119*s,.071,.042,.024).rotation.z=-a}
       batch(rotor);
     }
    }else if(n.cockpit){
     shell=new T.Group();
     for(const obj of n.cockpit.children){
      if(!/cockpit_shell/.test(obj.name))continue;
      const panel=obj.clone(true);
      panel.traverse(m=>{if(m.isMesh&&/leather|halo/i.test(m.material.name))m.visible=false});
      shell.add(panel)
     }
     // Fit the imported seat shell behind the grips. Its original backrest is behind the rider.
     shell.rotation.y=Math.PI/2;
     const bounds=new T.Box3().setFromObject(shell),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
     if(!bounds.isEmpty()){
      const k=Math.min(.71/size.x,.275/size.y,.52/size.z,1);
      shell.scale.setScalar(k);shell.position.set(-center.x*k,-.416-center.y*k,-1.36-center.z*k);
      nose.add(shell)
     }
    }
   }
   function update(args,v,steer,air,paint){
    mount();rig.visible=true;
    lacquer.color.set(paint||(buggy?0xfa491a:quad?0x049e8c:0xfd7825));
    const q=mono?window.gdV7?.getPose?.()?.monowheel:null,swing=q?.cockpit?.swing||0;
    const sag=clamp(args.sag||0,0,.25),load=typeof tcFrame!=='undefined'&&tcFrame?tcFrame.load||0:0;
    const h=Math.max(.435,.75/cam.aspect)/.435;
    rig.scale.setScalar(h);rig.scale.z=1;
    rig.scale.x=Math.min(h,.435*h*cam.aspect/.86);
    rig.position.y=(args.touchDeck?.019:0)+h*(clamp(air,-1,1)*.05+swing*.061-.016*load+.009*Math.sin(raceTime*15)*Math.min(.38,v*.025));
    rig.rotation.z=-steer*(mono?.11:buggy?.018:.041);
    dash.rotation.x=mono?swing*.13:0;
    if(buggy)handle.rotation.z=-steer*.92;else handle.rotation.y=-steer*(mono?.135:.31);
    if(mono){
     const angle=q?.ring?.angle??(args.spin||0)*.3/.925;
     for(let side=0;side<2;side++)for(let o of guides[side].children){
       const u=o.userData.index/16+(side?-1:1)*angle/tau,t=u-Math.floor(u),a=Math.PI+1.79*(t-.5);
       o.position.set(.451*Math.cos(a),.451*Math.sin(a),.082);o.rotation.z=a;o.visible=t>.02&&t<.98
     }
    }else{
     for(let i=0;i<2;i++){
      const {pivot,rotor,s,y}=rotors[i],travel=sag*.48+s*steer*.027;
      pivot.position.y=y+travel;pivot.rotation.y=Math.PI/2-steer*.26;rotor.rotation.z=-(args.spin||0)*.30/(buggy?.421:.444);
      coils[i].scale.y=1-travel*2.12
     }
     if(buggy){guides[0].rotation.z=3.85-4.5*clamp(v/39,0,1);guides[1].rotation.z=3.85-4.5*clamp((typeof gdSim!=='undefined'&&gdSim?.transmission?.rpm||1200)/9900,0,1)}
    }
    for(let i=0;i<count;i++)indicators[i].color.set(i/count<clamp(v/35,0,1)?(i>=count-2?0xf94d16:base):0x293c44)
   }
   return {rig,update}
  }
  function cabinView(id,args,v,steer,air,paint){
   const special=id==='quad'||id==='buggy'||id==='unicycle';
   for(const [name,c] of cabins)c.rig.visible=special&&id===name;
   deck.visible=!special;
   if(special){
    if(!cabins.has(id))cabins.set(id,makeCabin(id));
    cabins.get(id).update(args,v,steer,air,paint)
   }
  }
  function draw(speed,args,steer,air){
   const fmx=window.tcFMX?.pose,release=fmx?.id===1?fmx.v:0;
   for(const o of bars.children)if(o.userData.handSide)o.position.set(o.userData.handSide*.35*release,.19*release,.115*release);
   const pilot=window.gdRC.pilot||'A';gloves.color.set({A:0xf279aa,B:0x7546c7,C:0xe24e21,D:0x0088ac}[pilot]);trim.color.set(pilot==='D'?0x63fff1:0xfff4fa);
   tyre.front.visible=window.gdRC.current()!=='quad';tyre.spin.rotation.x=-(args.spin??bike.x/(PX_PER_M*.3));tyre.front.position.y=-.113-(args.touchDeck?.045:0)+clamp(args.sag||0,0,.075)*.42;tyre.front.rotation.y=steerTrial?0:steer*.16;
   const actual=window.gdRC.current(),wide=actual==='buggy';
   install(actual,args,steer);
   if(steerTrial){bars.rotation.y=-steer*.245;wheel.rotation.z=-steer*.74}
   if(actual!==id){
     id=actual;bars.visible=!wide;wheel.visible=wide;
     const deep={electric:.276,trail:.185,yellow:.174,naked:.106}[id]||0;
     pod.scale.setScalar(1-deep);pod.position.set(0,.026*deep,deep);
   }
   const ink=window.tcClub.job(id).spec;
   const paint=ink.tank||ink.all;
   cabinView(id,args,speed,steer,air,paint&&window.tcClub.paints[paint]?.[1]);
   accent.color.set(paint&&window.tcClub.paints[paint]?.[1]||({moto140:'#ec4824',moto175:'#d33813',moto220:'#ed2839',trail:'#1f72ed',electric:'#eb4141',naked:'#b7e621',yellow:'#ffd032'})[id]||'#e74621');
   crown.scale.x=id==='trail'?.74:id==='naked'||id==='yellow'?1.25:1;
   const hint=args.flying&&Math.abs(args.balance)>.29?(args.balance>0?"ВПЕРЁД":"НАЗАД"):"";
   const label=Math.round(speed*3.6),val=hint+label+'/'+id+'/'+gasVis;
   if(val!==prev){
    prev=val;const c=canvas.getContext('2d');c.fillStyle='#110f0e';c.fillRect(0,0,256,108);
    for(let i=0;i<22;i++){c.fillStyle=i>speed*.55?'#223340':i>16?'#ff5221':'#50ffcd';c.fillRect(8+i*11,8,8,12)}
    c.font='italic 900 68px Arial';c.fillStyle='white';c.textAlign='right';c.fillText(label,148,86);
    c.font='bold 20px Arial';c.fillStyle='#ff9f49';c.fillText('KM/H',232,85);
    c.fillStyle='#98d7fa';c.fillText(({moto140:'MX140',moto175:'MX175',moto220:'MX220',yellow:'YL',naked:'N-EV',electric:'EVO',trail:'TRAIL',buggy:'V8',quad:'4×4',unicycle:'MONO'})[id]||'TC',232,51);if(hint){c.fillStyle='#ffb44d';c.fillRect(0,0,256,108);c.fillStyle='#151224';c.font='900 47px Arial';c.textAlign='center';c.fillText(hint,128,72)}dial.needsUpdate=true
   }
  }
  return {scene,cam,deck,draw}
 }
 function dash(args,steer=0,air=0){
   if(!rig)rig=build();
   const r=args.renderer,{scene,cam,deck,draw}=rig,v=Math.abs(bike.vx/PX_PER_M);
   const aspect=args.camera.aspect;
   cam.aspect=aspect;cam.fov=2*Math.atan(Math.max(.435,.75/aspect))*180/Math.PI;cam.updateProjectionMatrix();
   const touchLift=args.touchDeck?.061:0;deck.scale.x=args.touchDeck?.85:1;
   draw(v,args,steer,air);deck.position.set(-steer*.009,touchLift-Math.max(.435,.75/aspect)*.704+.018*Math.sin(raceTime*8)*Math.min(.32,v*.026)+air*.086,-1+.065*air);
   deck.rotation.set(air*.26,steerTrial?0:steer*.055,-steer*.063);
   const old=r.autoClear;
   try{r.autoClear=false;r.clearDepth();r.render(scene,cam)}finally{r.autoClear=old}
 }
 function sample(a,x){
  let dist=x,y=a.ground(x),angle=0,loop=false;
  for(const l of a.plan?.loops||[]){
   if(x<l.a)break;
   if(x>l.b){dist-=l.b-l.a;continue}
   loop=true;angle=(x-l.a)/l.r;
   dist+=l.a-x+l.r*Math.sin(angle);y+=l.r*(1-Math.cos(angle));break
  }
  return {y,z:-dist,angle,loop}
 }
 function groundScene(a,x){
  if(terrain){terrain.traverse(o=>{if(o.isInstancedMesh)o.dispose?.();if(o.geometry&&!o.userData.shared)o.geometry.dispose();if(o.userData.own)o.material.dispose()})}
  ref=a.xs;theme=a.theme;anchor=Math.floor(x/64)*64;
  const T=THREE,s=terrain=new T.Scene(),night=theme==='night',snow=theme==='snow',sand=theme==='desert';
  s.background=new T.Color(night?0x101928:0xb2d5ed);s.fog=new T.FogExp2(night?0x142038:0xbcd3de,.015);
  s.add(new T.HemisphereLight(night?0xb0d3ff:0xfff9f2,0x685745,night?.61:1.22));
  const sun=new T.DirectionalLight(night?0x95bbff:0xffdfad,night?.62:1.47);sun.position.set(-3,5,2);s.add(sun);
  const lamp=new T.SpotLight(0xfff1c6,night?5:0,49,.55,.66,.8);s.add(lamp,lamp.target);s.userData.lamp=lamp;
  const start=anchor-56,end=anchor+245;
  if(a.plan?.season===5){
   s.fog.density=.012;
   s.background.setHex(night?0x192344:a.plan.theme==='desert'?0xffbf86:0x82c6ed);
   s.add(roofCity(T,a.plan,start,end,a.ground,true,t=>sample(a,t)));return
  }
  const hash=t=>{let n=Math.sin(t*172.826+4.5)*1456.76;return n-Math.floor(n)};
  const lane=2.08;
  function groundOffset(side,d){return (Math.sin(d*.091+side)*1.62+Math.cos(d*.24)*.6+1.55)*(side===1?1.07:.32)}
  const link=Number.isFinite(a.plan?.A)&&a.plan.N>0?a.plan:null,entry=link?.A,exit=entry+link?.N;
  const freeway=t=>!!link&&t>entry&&t<exit;
  const stations=[];
  for(let d=start;d<=end;d+=.5)stations.push(d);
  for(const d of a.xs||[])if(d>start&&d<end)stations.push(d);
  for(const d of [entry,exit])if(d>start&&d<end)stations.push(d);
  stations.sort((a,b)=>a-b);
  const rows=stations.filter((d,i)=>!i||d-stations[i-1]>1e-7);
  const lips=[];
  for(let i=1;i+1<rows.length;i++){
    const d=rows[i],l=rows[i-1],r=rows[i+1],y=a.ground(d);
    const up=(y-a.ground(l))/(d-l),ahead=(a.ground(r)-y)/(r-d);
    if(up>.46&&ahead<up-.4&&!freeway(d))lips.push(d)
  }
  function ribbon(kind,material){
   const pos=[],colors=[],uv=[],idx=[],xs=kind?[-84,-27,-11,-5,-lane,lane,5,11,27,84]:[-lane,-1.8,-1.56,-1.1,-.64,-.27,0,.27,.64,1.1,1.56,1.8,lane],n=xs.length;
   let row=0;
   for(const d of rows){
    const p=sample(a,d),join=link?Math.max(0,1-Math.min(Math.abs(d-entry),Math.abs(d-exit))/30):0;
    for(let i=0;i<n;i++){
     const u=xs[i],sign=Math.sign(u),far=Math.abs(u),h=kind?-.026+groundOffset(sign,d)*Math.min(1,(far-lane)*.25)+(far>7?Math.sin(d*.15+u)*.78+far*.14:0):0;
     const plain=a.ground(d);
     const margin=far<=2.09?.14*Math.sin(.85*d+sign)+.095*Math.sin(d*4.3):0;
     pos.push(u+sign*4.64*join*join*(3-2*join)*Math.min(1,far/lane)+margin*(1-join)*Math.pow(Math.min(1,far/lane),3),kind?plain+(1-join*join*(3-2*join))*(u< -lane?-.026-(far-lane)*1.65:h+Math.min(1,(far-lane)*.32)*(.48*Math.sin(.56*d+far)+.29*Math.sin(d*.93))):p.y,p.z);
     const tint=snow?[.95,1,1]:sand?[.92,.64,.36]:theme==='mud'?[.36,.31,.16]:[.32,.46,.15];
     const shadow=sand?1:.54+.46*clamp(.48+.47*Math.sin(d*.88+u*.46)+.22*Math.sin(d*2.77+u*1.74)+hash(17*d+i)*.27,0,1);
     const k=far<3?.25:.39+hash(i+d)*.25;
     const t=(far>1.8?.29:far>1.52?.88:far>.85?.55:.72+hash(d+i)*.11)*(.5+.5*shadow)*(.79+.23*hash(d*8+i*2.1));
     colors.push(...(kind?tint.map(v=>v*k*shadow):[t,t*.92,t*.88]));
     uv.push(d/(kind?3.7:4.7),kind?u/4:.5+u/(lane*2));
     if(row&&i&&!freeway((rows[row-1]+d)/2)&&!(kind&&i===5)){
      const j=row*n+i;idx.push(j-n-1,j-n,j,j-n-1,j,j-1)
     }
    }
    row++
   }
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
   if(!kind)geo.userData.roadRows=rows;
   const mesh=new T.Mesh(geo,material);mesh.userData.own=!kind;s.add(mesh)
  }
  const road=a.mat.ground.clone();road.vertexColors=true;
  road.flatShading=true;
  if(link)road.onBeforeCompile=sh=>{
   sh.uniforms.passBounds={value:new T.Vector2(entry,exit)};
   sh.fragmentShader='uniform vec2 passBounds;\n'+sh.fragmentShader.replace('#include <dithering_fragment>',`#include <dithering_fragment>
     #ifdef USE_MAP
     float meters=vUv.x*4.7;
     float delta=min(abs(meters-passBounds.x),abs(meters-passBounds.y));
     float wetMix=1.-smoothstep(.0,15.,delta);
     float stone=fract(113.9*fract(dot(floor(vUv*500.),vec2(.047,.391))));
     gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.151,.164,.183)+.069*stone,wetMix*.97);
     #endif`)
  };
  ribbon(0,road);ribbon(1,a.mat.bank);
  const marks=[],tints=[];
  for(let i=1;i<rows.length;i++){
    const d=rows[i],l=rows[i-1],p=sample(a,d),q=sample(a,l);
    if(p.loop||q.loop||freeway((d+l)/2)||link&&Math.min(Math.abs(entry-d),Math.abs(exit-d))<30)continue;
    const gradient=(p.y-q.y)/(d-l);
    for(const side of [-1,1]){
      const stripe=(ua,ub,ta,tb,c)=>{
        for(const [u,t] of [[ua,ta],[ub,ta],[ub,tb],[ua,ta],[ub,tb],[ua,tb]]){
          marks.push(side*u,q.y+(p.y-q.y)*t+.014,q.z+(p.z-q.z)*t);tints.push(...c)
        }
      };
      const steep=Math.abs(gradient)>.46;
      stripe(1.68,1.68+(steep?.105:.051),0,1,steep?[1,.35,.04]:[.76,.6,.36]);
      if(lips.includes(d)){
        const delta=Math.min(1,.103/(d-l));
        for(let j=0;j<5;j++)stripe(.2+j*.29,.4+j*.29,1-delta,1,[1,.75,.34])
      }
    }
  }
  if(marks.length){
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(marks,3));geo.setAttribute('color',new T.Float32BufferAttribute(tints,3));
    const m=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));m.userData.own=true;s.add(m)
  }
  const list={},signs=[],v=new T.Object3D(),color=new T.Color();
  // Weathered ledges, talus, timber and grass clumps. World-space seeds keep overlapping sectors identical.
  const rockP=[],rockC=[],rockUV=[],rockI=[];
  const stone=sand?[.74,.36,.16]:snow?[.49,.56,.64]:[.43,.375,.32];
  function crag(x,y,z,w,h,d,seed,wood=false){
    const n=wood?5:8,skew=(hash(seed+18)-.5)*.7;
    let last=-1;
    for(let k=0;k<4;k++){
      const row=rockP.length/3;
      for(let j=0;j<=n;j++){
        const u=j%n,q=tau*u/n+seed,noise=hash(seed+u*13.45);
        const f=wood?(1-.16*k):(.72+noise*.32)*[1,1.025,.9,.68][k];
        const ex=w*(Math.cos(q)*f+skew*k/3),ez=d*Math.sin(q)*f;
        const ey=wood?h*k/3:h*([-.18,.3,.83,1][k]+ex/w*.12+.115*(hash(seed+k+u)-.5));
        rockP.push(x+ex,y+ey,z+ez);
        const tint=wood?[.21,.11,.055]:snow&&k===3?[.96,.98,1]:stone;
        const shade=wood?.7:[.27,.52,.78,1.04][k]*(.69+.44*hash(u+seed));
        rockC.push(...tint.map(c=>c*shade));rockUV.push((x+ex+z+ez)*.6,(ey+y)*1.45);
        if(j&&last>=0){const a=last+j,b=row+j;rockI.push(a-1,b-1,b,a-1,b,a)}
      }
      last=row
    }
    for(let j=1;j<n-1;j++)rockI.push(last,last+j+1,last+j)
  }
  for(let k=start;k<end;k++){
    const p=sample(a,k);if(p.loop||freeway(k)||link&&Math.min(Math.abs(k-entry),Math.abs(k-exit))<30)continue;
    const f=hash(k+.71),b=hash(k+2.14),z=p.z;
    for(let j=0;j<3;j++){
      const m=hash(k+j*.32),u=(j%2?1:-1)*(j===2?.17+m*1.21:1.46+m*.51);
      const q=sample(a,k+.57*m);
      if(!q.loop)crag(u,q.y-.006,q.z,.018+m*.047,.019+m*.029,.025+.035*m,k+j)
    }
    if(k%3===0&&Math.sin(k*.078)+b>.43){
      const height=1.1+f*3.2;
      for(let j=0;j<3;j++)crag(4.75+1.45*b+j*.72,p.y-.82+j*height*.59,z+j*.39,1.28+b,height*(1-j*.09),1.46+f,k+j*.46)
    }
    for(let side of [-1,1]){
      if(f>.21)crag(side*(2.47+b*.65),p.y+(side<0?-.23:-.035),z+b,.13+f*.24,.12+.44*f,.1+b*.44,k*3.32+side);
      if(k%6===0&&side<0&&b>.63)crag(-4.16,p.y-2.86,z,1.38,3.05+f*1.13,1.36,k+.7)
    }
    if(k%4===0&&Math.sin(k*.13)>.15){
      const y=p.y-.12;crag(-2.43,y,z,.068,1.12,.068,k,true);
      if(Math.sin((k+4)*.13)>.15&&!sample(a,k+4).loop){
        const t=sample(a,k+4);
        for(let step of [.42,.85]){
          v.position.set(-2.43,(p.y+t.y)/2+step,(z+t.z)/2);
          v.rotation.set(Math.atan2(t.y-p.y,z-t.z),0,0);v.scale.set(.105,.12,Math.hypot(z-t.z,t.y-p.y));v.updateMatrix();
          (s.userData.fence||=[]).push(v.matrix.clone())
        }
      }
    }
  }
  if(s.userData.fence){
    const beams=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({color:0x935234}),s.userData.fence.length);
    s.userData.fence.forEach((m,i)=>beams.setMatrixAt(i,m));beams.userData.own=true;beams.frustumCulled=false;s.add(beams)
  }
  const rockGeo=new T.BufferGeometry();
  for(const [key,arr,size] of [['position',rockP,3],['color',rockC,3],['uv',rockUV,2]])rockGeo.setAttribute(key,new T.Float32BufferAttribute(arr,size));
  rockGeo.setIndex(rockI);rockGeo.computeVertexNormals();
  const cliff=new T.Mesh(rockGeo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,map:a.mat.bank.map||null,flatShading:true,roughness:.97}));
  cliff.userData.own=true;s.add(cliff);
  for(let k=start;k<end;k++)for(let side of [-1,1]){
    if(freeway(k)||link&&Math.min(Math.abs(k-entry),Math.abs(k-exit))<30)continue;
    let seed=k*3+side*.47;
    const p=sample(a,k),q=p.angle;
    if(k%4===0){const z=p.z+.39*Math.sin(q),y=p.y+.39*Math.cos(q);signs.push([side*2.05,y,z,q,k%8===0])}
    if(p.loop)continue;
    for(let j=0;j<3;j++){
     const u=hash(seed+j),far=j===0?2.26+u*.52:j===1?3.42+u*3.1:7+u*16;
     if(side<0&&j&&(j===2||hash(k+.1)<.83||Math.cos(k*.081)<.2))continue;
     if(j&&hash(seed+j+6)>(sand?.075:j===2?.76:side>0?.38:.15))continue;
     const name=j===0?'grass'+(k%2?1:3):sand?'bush0':('fir'+Math.floor(3*hash(seed+j*.27)));
     const h=(j===0?.45:sand?.77:j===1?4.1:7)*(1+hash(seed+2.7));
     const y=side<0?p.y-(j?(far-lane)*1.58:.26):p.y+groundOffset(side,k)*Math.min(1,(far-lane)*.25)+(far>7?far*.14-.88:0)-.08;
     const items=list[name]||=[];items.push([side*far,y,p.z,h,hash(seed+.132)]);
     if(j!==2)items.push([side*far,y,p.z,h,hash(seed+.132)+1.72])
    }
  }
  for(const name in list){
   const R=a.spr[name];if(!R)continue;const items=list[name],g=new T.PlaneGeometry(R[4],1);g.translate(0,.5,0);
   const uv=g.attributes.uv;for(let j=0;j<4;j++)uv.setXY(j,uv.getX(j)?R[2]:R[0],uv.getY(j)?R[3]:R[1]);
   const m=new T.InstancedMesh(g,a.mat.sprite,items.length);m.frustumCulled=false;
   items.forEach(([x,y,z,h,u],i)=>{v.position.set(x,y,z);v.rotation.set(0,u*.8-.4,0);v.scale.setScalar(h);v.updateMatrix();m.setMatrixAt(i,v.matrix);m.setColorAt(i,color.setScalar(.47+u*.4))});s.add(m)
  }
  for(let j=0;j<2;j++){
   const m=new T.InstancedMesh(new T.BoxGeometry(.078,j?.18:.67,.09),new T.MeshBasicMaterial(),signs.length);m.userData.own=true;m.frustumCulled=false;
   signs.forEach(([x,y,z,q,odd],i)=>{v.position.set(x,y+(j?.39:0)*Math.cos(q),z+(j?.39:0)*Math.sin(q));v.rotation.set(q,0,0);v.scale.setScalar(1);v.updateMatrix();m.setMatrixAt(i,v.matrix);m.setColorAt(i,color.setHex(j?(odd?0xff5a14:0xffcb33):night?0xacc8fd:0xeee6d9))});s.add(m)
  }

  // Objects reside in trail coordinates. A single draw per family, also on mobile.
  const batch=[],spruce=[],glow=[],slopeEdge=d=>link?Math.min(Math.abs(d-entry),Math.abs(d-exit)):500;
  const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
  function block(x,y,z,w,h,l,col,rz=0,ry=0,rx=0,lights=false){
    v.position.set(x,y,z);v.scale.set(w,h,l);v.rotation.set(rx,ry,rz,'YXZ');v.updateMatrix();
    (lights?glow:batch).push([v.matrix.clone(),col])
  }
  function fill(geo,items,mat){
    if(!items.length){mat.dispose();geo.dispose();return}
    const m=new T.InstancedMesh(geo,mat,items.length);m.frustumCulled=false;m.userData.own=true;
    items.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,color.setHex(c))});s.add(m)
  }
  const timber=0x75482d,iron=0x40454b,cream=0xe2c591;
  const seasonSeed=(a.plan?.index||0)*13+(a.plan?.season||1)*7;
  for(let k=start;k<end;k++){
   const p=sample(a,k),e=slopeEdge(k);
   if(p.loop||freeway(k))continue;
   const z=p.z,y=p.y,m=hash(k+seasonSeed),side=m<.48?-1:1;
   if(e<31&&k%4===0){
    for(const b of [-1,1]){
     const u=b*(2.37+4.51*smooth(1-e/30));
     block(u,y+.27,z,.118,1.26,.12,iron);
     block(u,y+.8,z,.19,.18,.19,b<0?0xff8835:0xfff0cb,0,0,0,true);
     if(k%12===0&&b>0){
      block(u+.42,y+2.4,z,.122,5.4,.122,iron);
      block(u-.32,y+5.04,z,1.58,.095,.11,iron,-.14);
      block(u-1.16,y+5.11,z,.7,.115,.34,0xffcc7d,0,0,0,true)
     }
    }
   }
   if(e<30)continue;
   if((k+seasonSeed)%76===27||k===32&&(32+seasonSeed)%76>36){
     // Raised alpine shelter with twin roof panels, illuminated panes and balcony.
     const x=-6.9,h=y+1.55,deck=1.65,wood=sand?0xcb8541:0x875436;
     for(const a of [-1,1])for(const b of [-1,1])block(x+1.55*a,y-4,z+b*1.52,.26,9,.26,timber);
     block(x,y+.05,z,5.4,.3,5.1,iron);block(x,h,z,4.1,2.84,3.95,wood);
     for(let j=-1;j<=1;j++){
      block(x+j*1.24,h,z+1.995,.94,1.42,.07,iron);
      block(x+j*1.24,h,z+2.04,.79,1.21,.05,night?0xffba4b:0x8ba4ab,0,0,0,true);
      block(x+j*1.24,h,z+2.08,.066,1.36,.08,timber)
     }
     for(const b of [-1,1]){
       block(x+1.22*b,y+3.43,z,2.83,.26,4.99,snow?0xf5faff:sand?0x99361c:0xab3626,-b*.465);
       block(x+2.12*b,h,z,.12,2.96,4.03,timber)
     }
     block(x-.94,y+3.83,z-.62,.48,1.87,.49,iron);
     for(let j=0;j<4;j++)block(x+2.4,y+.59,z-2+j*1.33,.085,1,.085,cream);
     block(x+2.4,y+1,z,.12,.13,4.66,cream);
     block(x,y+2.8,z+2.1,4.4,.16,.16,timber)
   }
   if(k%3===0&&m>.26&&k>0){
    const x=side*(3.25+3.7*hash(k+3)),size=.64+m*.85,base=side<0?y-(Math.abs(x)-lane)*1.53:y+groundOffset(side,k)*Math.min(1,(x-lane)*.25)-.56;
    if(sand){
     block(x,base+size,z,.24,2.6*size,.28,0x39734b);
     for(const b of [-1,1]){block(x+b*.22,base+size*(1+.26*b),z,.57,.16,.19,0x477641);block(x+b*.49,base+size*(1.32+.26*b),z,.18,size*.76,.21,0x396c40)}
    }else{
     block(x,base+2*size,z,.18,5*size,.17,0x583b2d);
     v.position.set(x,base,z);v.rotation.set(0,m*6,.045*Math.cos(k));v.scale.setScalar(size);v.updateMatrix();spruce.push([v.matrix.clone(),snow?0xd8ecff:m>.67?0x93be76:0x66957c])
    }
   }
  }
  const pine=[],tint=[];
  for(let j=0;j<86;j++){
   const u=j/86,h=1.05+u*4.4,w=(1-u)*1.31+.13,t=j*2.4,dx=Math.sin(t)*w,dz=Math.cos(t)*w;
   const a=[0,h+.57,0],b=[dx*.65-dz*.39,h-.27,dz*.65+dx*.39],c=[dx,h-.36,dz],d=[dx*.65+dz*.39,h-.27,dz*.65-dx*.39],f=[dx*.52,h+.12,dz*.52];
   for(const p of [a,b,f,b,c,f,f,c,d,f,d,a]){pine.push(...p);const l=.25+.39*hash(j+2)+.26*u;tint.push(...(snow&&p===f?[1,1,1]:[l*.54,l,l*.69]))}
  }
  const crown=new T.BufferGeometry();crown.setAttribute('position',new T.Float32BufferAttribute(pine,3));crown.setAttribute('color',new T.Float32BufferAttribute(tint,3));crown.computeVertexNormals();
  fill(crown,spruce,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  fill(new T.BoxGeometry(),batch,new T.MeshLambertMaterial());
  fill(new T.BoxGeometry(),glow,new T.MeshBasicMaterial());
  const flock=window.tcFlock?.(T,s,false);if(flock)s.children[s.children.length-1].userData.own=true;
  const fauna=[],map=window.tcTrailAtlas?.();
  if(map)for(let i=0;i<5;i++){
    const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map,transparent:true,alphaTest:.21,depthWrite:false,color:night?0xadc2eb:0xffffff}));
    m.userData.own=true;m.visible=false;s.add(m);fauna.push(m)
  }
  s.userData.life=(x,cam)=>{
    const t=typeof raceTime==='number'?raceTime:0;
    const j=Math.floor((x+29)/78),b=j*78+34,at=sample(a,b);
    flock?.(Math.sin(t*.61+j)*9,at.y+6.5+Math.cos(t*.49)*1.5,at.z,t,Math.cos(t*.61+j)>0?1:-1,night,freeway(b)||at.loop?0:4);
    let used=0;
    for(const m of fauna)m.visible=false;
    if(!map?.image)return;
    for(let i=Math.max(0,Math.floor((x-10)/29));i<=(x+76)/29;i++){
      const k=16+i*29+hash(i+seasonSeed)*4;
      if(freeway(k)||slopeEdge(k)<16||used>=fauna.length)continue;
      const id=(night?[5,1,2,5,3,4]:sand?[2,1,3,1,2,4]:[1,2,4,3,1,2])[(i+seasonSeed)%6];
      const gap=k-x,flee=smooth((13-gap)/13),bird=id===5;
      const u=k+1.2*Math.sin(t*1.43+i),p=sample(a,u);
      if(p.loop||gap< -2)continue;
      const m=fauna[used++],frame=Math.floor(t*(bird?17:12)+i*3+flee*14)%12;
      const scale=[0,.82/51,.68/68,1.12/68,.52/68,.58/68][id];
      const uv=m.geometry.attributes.uv,flip=(i%2===1)!==(flee>.1);
      for(let q=0;q<4;q++)uv.setXY(q,(frame+((q%2)^Number(flip)))/12,1-(id+(q>>1))/9);
      uv.needsUpdate=true;
      const side=i%3===1?-1:1,r=2.13+flee*1.75;
      const h=bird?2.21+.42*Math.sin(t*3)+flee:side>0?groundOffset(side,u)*(r-lane)*.25:-(r-lane)*1.65;
      m.position.set(side*r,p.y+h+45*scale+.045+.22*Math.abs(Math.sin(flee*9)),p.z);
      m.scale.set(160*scale,120*scale,1);m.quaternion.copy(cam.quaternion);m.visible=true
    }
  };
 }
 const eye={x:0,y:0,nose:0,fov:50};
 function hills(a){
  const x=bike.x/PX_PER_M,base=a.ground(x),p=sample(a,x),v=Math.abs(bike.vx/PX_PER_M);
  if(!view)view=new T.PerspectiveCamera(56,2,.048,610);
  const focus=a.edgeX??x;
  if(!terrain||ref!==a.xs||theme!==a.theme||focus<anchor-12||focus>anchor+82)groundScene(a,focus);
  if(a.plan?.season===5){a.vista=roofViews.get(a.plan)||null;a.photoMesh=null}let pano=terrain.userData.pano;
  if(a.vista&&!pano){
    const geo=new T.PlaneGeometry(1,1,64,1),pos=geo.attributes.position;
    for(let i=0;i<pos.count;i++){
      const phi=pos.getX(i)*2.95;
      pos.setXYZ(i,160*Math.sin(phi),pos.getY(i)*(a.plan?.season===5?149:230)-4,-160*Math.cos(phi))
    }
    pano=new T.Mesh(geo,new T.MeshBasicMaterial({map:a.vista,fog:false,toneMapped:false,depthWrite:false,transparent:true,side:T.DoubleSide}));
    pano.userData.own=true;pano.frustumCulled=false;pano.renderOrder=-950;terrain.userData.pano=pano;terrain.add(pano)
  }
  if(pano){pano.visible=!!a.vista;if(a.vista)pano.material.map=a.vista}
  let sky=terrain.userData.sky;
  if(!sky&&a.photoMesh){sky=a.photoMesh.clone();sky.userData.shared=true;terrain.userData.sky=sky;terrain.add(sky)}
  const t=performance.now(),dt=clamp((t-last)/1000,0,.09);
  const contact=a.contact??false,body=a.framePitch??-bike.a,rate=a.bodyRate||0;
  const id=window.gdRC.current(),mono=id==='unicycle',chassis=-bike.y/PX_PER_M;
  const tire=mono?.925:id==='quad'?.444:id==='buggy'?.421:.32;
  const air=contact?0:Math.max(0,chassis-base-tire);
  const reset=!last||t-last>450||eye.ref!==a.xs||Math.abs(x-eye.x)>9;
  const mid=chassis+(mono?.39:id==='quad'?1.25:id==='buggy'?1.01:1.12);
  const low=contact?base+1.16:base+.9;
  const eyeGoal=Math.max(low,mid)+.06*Math.sin(body);
  const ahead=clamp(4.3+v*.24,4.3,11.4),vy=-(bike.vy||0)/PX_PER_M;
  let land=0,hang=0;
  if(!contact){
    for(let i=1;i<=82;i++){
      const sec=i*.032,d=sec*bike.vx/PX_PER_M;
      if(chassis+vy*sec-.5*(a.fallG||12.8)*sec*sec<=a.ground(x+d)+tire){land=d;hang=sec;break}
    }
  }
  const look=Math.max(ahead,Math.min(34,land));
  const nearGrade=Math.atan2(a.ground(x+1.65)-a.ground(x-.6),2.25);
  const farGrade=Math.atan2(a.ground(x+look)+.25-eyeGoal,look);
  const longGrade=Math.atan2(a.ground(x+look*1.48)+.19-eyeGoal,look*1.48);
  const touchdown=land||.25;
  const target=Math.atan2(a.ground(x+touchdown+.65)-a.ground(x+touchdown-.65),1.3);
  const err=body-target;
  a.balance=p.loop?0:Math.atan2(Math.sin(err),Math.cos(err));
  a.flying=!contact&&air>.13&&hang<.67;
  const groundWeight=contact?.27:.03;
  const pathAngle=clamp(Math.atan2(vy,Math.max(5,v)),-.88,.69);
  const follow=contact?0:clamp(hang*1.2,0,.29);
  const roadAngle=(farGrade*.71+longGrade*.29)*(1-groundWeight)+groundWeight*(nearGrade-.17);
  const gaze=clamp(roadAngle*(1-follow)+(pathAngle-.12)*follow+.092*Math.sin(body),-.91,.78);
  const pitchError=body-(contact?.77*nearGrade:.48*target);
  const nose=Math.tanh(1.87*Math.sin(pitchError)+.052*clamp(rate,-5,5));
  const smooth=(a,b,k)=>reset?b:a+(b-a)*(1-Math.exp(-k*dt));
  if(reset)eye.dip=0;
  else if(contact&&!eye.contact)eye.dip=clamp(-eye.vy*.013,0,.095);
  else eye.dip*=Math.exp(-dt*11);
  // Independent helmet motion, in metres. Limit acceleration spikes at road joins.
  const accel=reset?0:clamp((v-eye.speed)/Math.max(.012,dt),-14,14);
  eye.speed=v;
  eye.surge=smooth(eye.surge,accel/14,7);
  eye.reach=smooth(eye.reach,-eye.surge*.115+.036*Math.sin(body),12);
  eye.lift=smooth(eye.lift,contact?0:clamp(vy*.009,-.067,.056),8);
  eye.vy=vy;eye.contact=contact;
  eye.y=Math.max(low,smooth(eye.y,eyeGoal-eye.dip+eye.lift,16));eye.nose=smooth(eye.nose,nose+.072*eye.surge,18);
  eye.fov=smooth(eye.fov,clamp(100/a.camera.aspect,46,69)+12*Math.tanh(v/20),6);
  eye.ref=a.xs;eye.x=x;slope=smooth(slope,gaze+.024*eye.surge,contact?10:8);last=t;
  const h=eye.y-base;
  view.aspect=a.camera.aspect;view.fov=eye.fov;view.updateProjectionMatrix();
  view.position.set(0,p.y+h*Math.cos(p.angle),p.z+h*Math.sin(p.angle)-(p.loop?0:eye.reach));
  view.rotation.set(p.loop?p.angle+.34:slope,0,0);
  const link=a.cityPass?.(view);
  terrain.fog.color.setHex(a.theme==='night'?0x142038:0xbcd3de);
  if(link?.haze)terrain.fog.color.lerp(link.haze,1-link.mix);
  if(pano){pano.material.opacity=link?.mix??1;pano.position.copy(view.position);pano.rotation.y=.08*Math.sin(x/80)}
  if(sky){sky.visible=!a.vista&&!link;sky.position.copy(view.position);sky.position.y-=29;sky.rotation.y=0}
  const lamp=terrain.userData.lamp;lamp.position.copy(view.position);lamp.target.position.set(0,base-.14,p.z-8);
  terrain.userData.life?.(x,view);
  const draw=()=>a.renderer.render(terrain,view),bg=terrain.background,auto=a.renderer.autoClear;
  try{
    if(link){terrain.background=null;a.renderer.autoClear=false}
    if(!link?.onRoad&&window.tcArcade?.visor)window.tcArcade.visor(terrain,draw,u=>sample(a,u));else draw();
  }finally{terrain.background=bg;a.renderer.autoClear=auto}
  window.tcWeather.camera(view,1,!!link?.onRoad);
  dash(a,link?.turn||0,p.loop?0:link?link.nose*(1-link.weight)+eye.nose*link.weight:eye.nose);

 }
 return {on,toggle,hills,dash,get enabled(){return enabled}}
})();

// Weather is driven by race time. No simulation forces or independent animation timers.
window.tcWeather=(()=>{
 const clamp=x=>Math.min(1,Math.max(0,x)),fract=x=>x-Math.floor(x);
 const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 let seed=49153;const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
 const drops=Array.from({length:208},()=>[rand(),rand(),rand(),rand()]);
 const spray=Array.from({length:54},()=>({life:0}));
 const projected=new THREE.Vector3(),spots=[{},{}];
 let last=null,time=0,dt=0,age=0,camView=null,rear=0,cursor=0,road=false,theme='',storm=false,day=false;
 const state={rain:0,snow:0,flash:0,wet:0,wind:0,begin,camera,draw};
 function begin(){
  const level=LEVELS[lvl],t=raceTime||0;
  camView=null;rear=0;road=false;
  if(!level||mode!=='play'){last=null;state.rain=state.snow=state.wet=state.flash=0;return}
  if(level!==last||t<time){
   for(const p of spray)p.life=0;
   time=t;last=level;age=0;cursor=0
  }
  dt=paused?0:Math.min(.075,Math.max(0,t-time));time=t;age+=dt;
  const season=SETS[setIdx]?.season||0,idx=season*11+lvl;
  theme=level.infinite?['meadow','desert','snow','night'][Math.floor(Math.max(0,bike.x/50)/360)%4]:level.theme;
  const highway=!!level.highway;
  day=theme!=='night';
  const snow=theme==='snow'||(highway&&lvl===6),mud=theme==='mud';
  storm=(mud&&(season===2||season===3||lvl===7))||(highway&&(lvl===7||lvl===9));
  let wave=.49+.24*Math.sin(t*.207+idx*2.16)+.21*Math.cos(t*.113+idx)+.09*Math.sin(t*.77+idx*.3);
  const rain=mud||(!day&&!snow)||highway&&lvl===1;
  const squall=clamp((wave-.23)*2.05);
  state.wind=.53*Math.sin(t*.53+idx)+.37*Math.sin(t*.136+idx*2);
  state.snow=snow?.32+.63*clamp(wave):0;
  state.rain=rain?(storm?.47+.51*clamp(wave):mud?.26+.6*clamp(wave):.7*squall):0;
  state.wet=rain?.38+.62*state.rain:0;
  const pulse=(t+idx%6+14)%23;
  state.flash=storm&&!reduce?.matches&&t>1?Math.sin(Math.PI*clamp(pulse/.76))**2:0;
 }
 function camera(view,orbit=0,asphalt=false){camView=view;rear=orbit;road=asphalt}
 function foot(i){
  const w=wheelDrawPos(i===0?-1:1),p=spots[i];
  const y=terrainY(w.x);
  if(camView){
   projected.set(w.x/PX_PER_M,-y/PX_PER_M,0).project(camView);
   p.x=(projected.x+1)*W*.5;p.y=(1-projected.y)*H*.5
  }else{p.x=sx(w.x);p.y=sy(y)}
  return p
 }
 function wheels(speed){
  if(window.tcHelmet?.on()||!gdPose||!gdSim||!started)return;
  const mud=theme==='mud'&&!road,sand=theme==='desert'&&!road;
  const powder=state.snow>.01,water=state.wet>.02&&!mud;
  const hit=gdSim.flags().ground;
  const scale=Math.min(W/800,H/370),v=clamp(speed/(road?22:8));
  const front=foot(1);
  if(!day&&rear<.65){
   const beam=ctx.createRadialGradient(front.x,front.y-12*scale,0,front.x,front.y-12*scale,148*scale);
   beam.addColorStop(0,'rgba(255,241,186,.31)');beam.addColorStop(.45,'rgba(255,223,153,.125)');beam.addColorStop(1,'rgba(255,228,183,0)');
   ctx.fillStyle=beam;ctx.globalAlpha=1-rear;ctx.beginPath();ctx.moveTo(front.x-3*scale,front.y-25*scale);
   ctx.lineTo(front.x+155*scale,front.y-43*scale);ctx.lineTo(front.x+155*scale,front.y+38*scale);ctx.closePath();ctx.fill()
  }
  if(!mud&&!sand&&!powder&&!water&&!spray.some(p=>p.life>0))return;
  const sideDir=Math.sign(bike.vx)||1;
  for(let i=0;i<2;i++){
   const p=foot(i);
   if(!hit[i?1:2]||!dt||speed<1||(!mud&&!sand&&!water&&!powder))continue;
   const amount=dt*(i?19:64)*v*(reduce?.matches?.36:1);
   for(let n=0;n<Math.floor(amount+rand());n++){
    const q=spray[cursor++%spray.length],s=rand()>.5?1:-1;
    q.x=p.x+rear*s*scale*(window.tcFour?49:5);q.y=p.y;
    q.vx=scale*(.38+v*.62)*(-(1-rear)*sideDir*(66+rand()*177)+rear*s*(57+rand()*132));
    q.vy=scale*(-32-rand()*112+rear*75);q.g=scale*(410+rear*195);
    q.r=scale*(.73+rand()*(mud?2.15:1.54));q.life=q.total=.16+rand()*.23;
    q.color=mud?(rand()>.43?'#78401e':'#bd8550'):sand?'#e8b16c':powder?'#f4fbff':day?'#cdf1ff':'#93c8eb'
   }
  }
  for(const q of spray)if(q.life>0){
   q.life-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=q.g*dt;
   ctx.globalAlpha=clamp(q.life/q.total)*(water?.74:.96);ctx.fillStyle=q.color;
   ctx.beginPath();ctx.ellipse(q.x,q.y,q.r*(water?1.9:1.22),q.r,Math.atan2(q.vy,q.vx),0,6.284);ctx.fill()
  }
 }
 function draw(){
  if(mode!=='play'||paused||!last)return;
  const speed=Math.abs(bike.vx/PX_PER_M),v=clamp(speed/26),snow=state.snow>0,amount=snow?state.snow:state.rain;
  ctx.save();
  try{
   if(amount>.01){
    ctx.globalAlpha=amount;let haze=ctx.createLinearGradient(0,0,0,H*.82);
    haze.addColorStop(0,snow?'rgba(200,222,245,.26)':'rgba(19,35,62,.31)');
    haze.addColorStop(.46,snow?'rgba(191,217,239,.10)':'rgba(66,96,131,.084)');haze.addColorStop(1,'rgba(120,151,191,0)');
    ctx.fillStyle=haze;ctx.fillRect(0,0,W,H);
    if(state.flash>.001){
     ctx.globalAlpha=state.flash;let glow=ctx.createRadialGradient(W*.69,0,0,W*.69,0,W*.49);
     glow.addColorStop(0,'rgba(208,229,255,.43)');glow.addColorStop(1,'rgba(161,190,255,0)');
     ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
     ctx.strokeStyle='rgba(231,245,255,.8)';ctx.lineWidth=1.4;ctx.beginPath();
     for(let j=0;j<15;j++)ctx.lineTo(W*(.69-.0038*j+.026*(drops[j][0]-.5)),H*j*.016);
     ctx.stroke()
    }
    const count=Math.min(drops.length,Math.round((reduce?.matches?68:188)*amount*clamp(W*H/240000)));
    for(let k=0;k<3;k++){
     ctx.beginPath();ctx.lineWidth=(snow?1.1:.57)+k*(snow?.88:.28);ctx.lineCap='round';
     ctx.globalAlpha=(snow?.43:.23)+k*(snow?.135:.055);
     ctx.strokeStyle=snow?'#f0f8ff':day?'#e2effa':'#b9defe';
     for(let i=k;i<count;i+=3){
      const [a,b,c,h]=drops[i],drift=state.wind*.06;
      const y=fract(b+age*(snow?.095+.13*c:.96+c*.73))*(H+24)-12;
      const x=fract(a-age*(snow?.037:.13)+drift+Math.sin(age*(.56+c)+h*13)*(snow?.017:.001))*W;
      const len=snow?.85+k*.42:6+k*3+v*2;
      const dx=len*((snow?-.24:-.165)+.15*state.wind-.38*v*(1-rear)+rear*(x/W-.5)*v*1.96);
      ctx.moveTo(x,y);ctx.lineTo(x+dx,y+len)
     }
     ctx.stroke()
    }
   }
   ctx.globalAlpha=1;wheels(speed)
  }finally{ctx.restore()}
 }
 return state
})();

const plans=[{"env":"ny","N":1020,"A":123,"Y":-0.726,"label":"I‑95","start":121.8,"name":"Первый газ","theme":"meadow","season":1,"index":0,"density":9},{"env":"metro","N":820,"A":131.409,"Y":-4.019,"label":"Сити","start":86.816,"name":"Четверть трубы","theme":"meadow","season":1,"index":1,"density":7},{"env":"arc","N":820,"A":142.48,"Y":-2.428,"label":"Медный вираж","start":133.152,"name":"Ступени и петля","theme":"desert","season":1,"index":2,"density":7},{"env":"saba","N":840,"A":87.498,"Y":-10.11,"label":"Ущелье","start":56.792,"name":"Узкие полки","theme":"desert","season":1,"index":3,"density":8},{"env":"river","N":860,"A":168.802,"Y":-13.258,"label":"Снежная река","start":128.969,"name":"Каньон","theme":"snow","season":1,"index":4,"density":8},{"env":"arc","N":830,"A":125.658,"Y":-10.661,"label":"Северная дуга","start":74.697,"name":"Пила","theme":"snow","season":1,"index":5,"density":8},{"env":"ny","N":920,"A":265.972,"Y":-25.99,"label":"Эстакада","start":212.471,"name":"Карниз","theme":"mud","season":1,"index":6,"density":9},{"env":"river","N":910,"A":234.82,"Y":-11.977,"label":"Скальный спуск","start":174.728,"name":"Обвал","theme":"mud","season":1,"index":7,"density":9},{"env":"river","N":980,"A":165.334,"Y":-13.045,"label":"Звёздный склон","start":120.011,"name":"Горный перевал","theme":"night","season":1,"index":8,"density":11},{"env":"kow","N":860,"A":229.252,"Y":-15.176,"label":"Гавань","start":188.02,"name":"Гравитация","theme":"meadow-mountain","season":1,"index":9,"density":9},{"env":"arc","N":920,"A":115.339,"Y":-0.83,"label":"Дюны","start":114.139,"name":"Барханы","theme":"desert","season":2,"index":0,"density":9},{"env":"saba","N":920,"A":187.999,"Y":-7.728,"label":"Мар-Саба","start":149.119,"name":"Сухое русло","theme":"desert","season":2,"index":1,"density":9},{"env":"river","N":980,"A":235.03,"Y":-0.347,"label":"Белый склон","start":184.328,"name":"Ледяные ступени","theme":"snow","season":2,"index":2,"density":10},{"env":"arc","N":870,"A":250.883,"Y":-9.776,"label":"Охра","start":221.712,"name":"Глиняный склон","theme":"mud","season":2,"index":3,"density":9},{"env":"ny","N":1010,"A":274.06,"Y":-23.817,"label":"Огни I‑95","start":244.63,"name":"Ночной каньон","theme":"night","season":2,"index":4,"density":11},{"env":"saba","N":910,"A":220.89,"Y":-16.079,"label":"Песчаная гряда","start":177.538,"name":"Столовые горы","theme":"desert","season":2,"index":5,"density":10},{"env":"river","N":1070,"A":181.466,"Y":-24.466,"label":"Снежный спуск","start":129.897,"name":"Лавина","theme":"snow","season":2,"index":6,"density":13},{"env":"river","N":910,"A":195.355,"Y":-0.148,"label":"Речная долина","start":156.813,"name":"Болото","theme":"mud","season":2,"index":7,"density":11},{"env":"kow","N":930,"A":333.221,"Y":-24.432,"label":"Гонконг","start":304.486,"name":"Фонари","theme":"night","season":2,"index":8,"density":11},{"env":"river","N":1050,"A":363.351,"Y":-24.907,"label":"Верхняя дорога","start":330.141,"name":"Перевал ветров","theme":"snow","season":2,"index":9,"density":14},{"env":"metro","N":1100,"A":232.417,"Y":-24.447,"label":"Полночный город","start":179.815,"name":"Полночь","theme":"night","season":3,"index":0,"density":13},{"env":"saba","N":1000,"A":341.84,"Y":-30.656,"label":"Мираж","start":289.514,"name":"Миражи","theme":"desert","season":3,"index":1,"density":12},{"env":"river","N":1110,"A":230.437,"Y":-16.541,"label":"Ледяная река","start":186.86,"name":"Ледник","theme":"snow","season":3,"index":2,"density":14},{"env":"ny","N":1120,"A":348.183,"Y":-22.994,"label":"Мокрый мост","start":337.84,"name":"Трясина","theme":"mud","season":3,"index":3,"density":14},{"env":"arc","N":990,"A":333.239,"Y":-21.261,"label":"Жаркий вираж","start":288.32,"name":"Скорпион","theme":"desert","season":3,"index":4,"density":13},{"env":"metro","N":1040,"A":389.47,"Y":-34.204,"label":"Чёрный квартал","start":347.121,"name":"Затмение","theme":"night","season":3,"index":5,"density":14},{"env":"river","N":1150,"A":381.15,"Y":-17.351,"label":"Горное озеро","start":337.952,"name":"Сераки","theme":"snow","season":3,"index":6,"density":16},{"env":"arc","N":940,"A":229.658,"Y":-30.463,"label":"Крутой съезд","start":184.664,"name":"Оползень","theme":"mud","season":3,"index":7,"density":13},{"env":"saba","N":970,"A":330.916,"Y":-27.143,"label":"Красные скалы","start":320.098,"name":"Пекло","theme":"desert","season":3,"index":8,"density":14},{"env":"kow","N":1000,"A":403.233,"Y":-45.82,"label":"Неоновый порт","start":376.02,"name":"Чёрная гравитация","theme":"night","season":3,"index":9,"density":14}];

// Pasha / City Pack 5. Roof skyline, concrete parapets, utility buildings and aviation lamps.
// Perspective and side views use the same roof deck and building footprints.
// Material atlas shared by both perspectives. One skyline is resident per race.
let facadeTexture,trimPending;
const roofViews=new WeakMap();
function roofTexture(T){return facadeTexture}
function roofMaterials(T,p){
 const [name,row]=[['bay',0],['volt',0],['bay',1],['volt',1],['ice',0],['ice',1],['volt',2],['bay',2],['ice',2],['show',1]][p.index];
 const fetchMap=id=>new Promise(resolve=>{
   const limit=setTimeout(()=>resolve(null),11000);
   new T.TextureLoader().load('./roofs/'+id+'.jpg',tex=>{
     clearTimeout(limit);tex.encoding=T.sRGBEncoding;tex.anisotropy=4;resolve(tex)
   },undefined,()=>{clearTimeout(limit);resolve(null)})
 });
 if(!trimPending)trimPending=fetchMap('trim').then(t=>{facadeTexture=t;if(!t)trimPending=null});
 return Promise.all([trimPending,fetchMap(name).then(map=>{
    if(!map)return;
    map.wrapS=T.MirroredRepeatWrapping;map.repeat.set(1,.316);
    map.offset.y=(2-row)/3+.008;
    roofViews.set(p,map)
 })])
}







function roofCity(T,plan,beg,end,ground,visor,sample){
 const group=new T.Group(),hue=plan.light,night=plan.theme==='night',warm=plan.theme==='desert',iced=plan.theme==='snow';
 const hash=i=>{const t=Math.sin(i*34.971+plan.index*41.84)*17324.534;return t-Math.floor(t)};
 const flat=x=>{let s=x;for(const l of plan.loops)s-=Math.max(0,Math.min(x,l.b)-l.a);return s};
 function batch(mapped){
  const pos=[],color=[],uv=[],tri=[];
  function quad(a,b,c,d,col,id=0,u0=.002,u1=.998){
   const n=pos.length/3,k=new T.Color(col),u=u0,v=.008+id/3;
   for(const [x,y,z] of [a,b,c,d]){if(visor)pos.push(z,y,-x);else pos.push(x,y,z);color.push(k.r,k.g,k.b)}
   const top=v+.315;uv.push(u,v,u1,v,u1,top,u,top);tri.push(n,n+1,n+2,n,n+2,n+3)
  }
  function add(){
   const g=new T.BufferGeometry();
   for(const [key,a,n] of [['position',pos,3],['color',color,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(a,n));
   g.setIndex(tri);const mat=new T.MeshBasicMaterial({side:T.DoubleSide,fog:visor,vertexColors:true,map:mapped?roofTexture(T):null,toneMapped:false});
   const m=new T.Mesh(g,mat);m.userData.own=true;group.add(m)
  }
  return {quad,add}
 }
 const art=batch(true),metal=batch(false),q=metal.quad;
 function panel(x,y,z,w,h,c){q([x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z],c)}
 function tower(x,y,z,w,h,id,side=false){
   const d=w*.76,front=night?0xa197c9:warm?0xffceac:iced?0xcfe9ff:0xf1faff;
   const tint=facadeTexture?front:0x35536c;
   const t=z>0?z+d:z-d;
   for(let j=0;j<h;j+=4.6){
     let high=y-j,low=high-4.6;
     const face=(l,r,near,far,c,flip)=>{
       art.quad([l,low,near],[r,low,far],[r,high,far],[l,high,near],c,1,flip?.997:.003,flip?.003:.997)
     };
     face(x,x+w,z,z,tint,id%2);
     if(visor||side)for(const k of [x,x+w])face(k,k,z,t,night?0x817b98:0xb3c6dc,id%2);
     if(j<13&&night&&hash(x+j)>.47)panel(x+.3,high-.24,z+.027,w-.6,.055,hue)
   }
   if(visor||side)q([x,y,z],[x+w,y,z],[x+w,y,t],[x,y,t],iced?0xe6f0f8:0x495066);
   panel(x,y-.3,z+.034,w,.3,0x202e40);panel(x,y-.08,z+.038,w,.08,iced?0xffffff:0xbbc1ca);
   if(visor||z< -4){
      const b=x+.28+hash(x)*Math.max(0,w-5.7);
      art.quad([b,y,z],[b+4.9,y,z],[b+4.9,y+1.18,z],[b,y+1.18,z],tint,0);
      panel(b-.02,y+1.18,z+.031,4.94,.054,0x434d59);
   }













 }
 const left=flat(beg),right=flat(end);
 const real=s=>{for(const l of plan.loops)if(s>l.a)s+=l.b-l.a;return s};
 for(let i=Math.floor(left/18)-2;i<right/18+2;i++){
   const x=i*18,w=14+3*hash(i),y=ground(x+(beg-left));
   if(visor){
    for(let s of [-1,1]){
     const z=s*(6+hash(i+s)*10),top=-12+hash(i+45*s)*33;
     tower(x,top,z,w,58,Math.floor(hash(i*s+5)*5),true)
    }
   }else{
    let y0=0;for(let j=0;j<w;j+=1)y0=Math.min(y0,ground(real(x+j)));y0-=.68;
    tower(x,y0,-.85,w,31,Math.floor(hash(i+63)*8),true);
    panel(x+.15,y0-1,-.7,w-.3,.15,hue);
    for(let j=.35;j<w-.12;j+=2.4){
     const a=x+j,b=Math.min(x+w,x+j+2.4);
     const top=ground(real(a))-.38,endY=ground(real(b))-.38;
     panel(a,y0-.14,-.6,.14,Math.max(.2,top-y0+.14),0x233048);
     if(top>y0+.45)q([a,y0,-.61],[a+.15,y0,-.61],[b,endY,-.61],[b-.14,endY,-.61],0x45586c)
    }
    if(hash(i+36)>.71){
      const top=hash(i+24)*3.8-2.35,z=-6;
      tower(x,top,z,w,33,Math.floor(hash(i+1)*7));
      const mast=x+w-.93;
      panel(mast,top,z,.082,2.24,0x343e50);
      panel(mast-.046,top+2.21,z,.17,.13,0xff422e);
      if([3,5,9].includes(plan.index)){
        const bar=(x,y,b,h,w,c)=>q([x,y,z],[b,h,z],[b,h+w,z],[x,y+w,z],c);
        const c=plan.index===5?0xe87523:0x34364c;
        for(const dx of [0,1])panel(mast+dx,top,z,.1,6,c);
        for(let k=0;k<6;k++)bar(mast+k%2,top+k,mast+1-k%2,top+k+1,.1,c);
        bar(mast-7,top+5,mast+3,top+5,.22,c);bar(mast-7,top+5.2,mast,top+6,.058,0x334252);
        panel(mast-6.5,top+2,z,.045,3,0x2d3945);panel(mast-6.71,top+1.85,z,.45,.23,c)
      }


    }
   }
 }
 const col=iced?0xecf5fb:0x697b92;
 let prev;
 for(let j=Math.floor(beg*2);j<=Math.ceil(end*2);j++){
   const t=j*.5,cur=visor?sample(t):{y:ground(t),z:-flat(t),loop:false};
   if(prev&&!(visor&&t>plan.A&&t<=plan.A+plan.N)){
    const a=-prev.z,b=-cur.z,y=prev.y,h=cur.y;
    if(Math.abs(b-a)>.00001||visor){
     if(visor&&j%12===0&&!cur.loop){for(const i of [-1,1])tower(a,Math.min(y-1,-1),i*2.6,6,32,Math.floor(hash(a)*7))}
     const slice=((j%10)+10)%10,lo=.002+.0996*slice,hi=lo+.0996;
     if(visor){
       q([a,y,-2.42],[a,y,2.42],[b,h,2.42],[b,h,-2.42],iced?0xc8d9e2:0x374251);
       for(const s of [-1,1]){
         const z=s*2.39;
         art.quad([a,y-.65,z],[b,h-.65,z],[b,h,z],[a,y,z],0xffffff,2,lo,hi);
         for(const offset of [.54,1.15]){
           const p=s*offset;
           q([a,y+.009,p],[a,y+.009,p+s*.19],[b,h+.009,p+s*.19],[b,h+.009,p],iced?0xa2b6c6:0x2f3844)
         }
       }
     }
     for(const s of visor?[-1,1]:[1]){
      const z=s*(visor?2.42:.28);
      if(visor){
        q([a,y+.012,z],[a,y+.012,z-s*.15],[b,h+.012,z-s*.15],[b,h+.012,z],j%6<3?hue:0xffefd6);
        if(!cur.loop&&j%12===0)panel(a,y,z,.17,.72,hue)
      }else{
        const band=(l,r,c)=>q([a,y+l,z],[b,h+l,z],[b,h+r,z],[a,y+r,z],c);
        art.quad([a,y-.91,z],[b,h-.91,z],[b,h+.003,z],[a,y+.003,z],facadeTexture?(iced?0xcddfff:night?0xd5d7fc:0xffffff):0x475365,2,lo,hi);
        band(.004,iced?.092:.045,iced?0xedfbff:0xbac5c9);
        band(-.987,-.91,0x192532);
        if(j%12<9)band(-.96,-.92,hue);
        if(j%24===0&&y<1.6){
          panel(a,y-.05,-.64,.067,.68,0x1a2b38);panel(a-.02,y+.51,-.61,.104,.14,0xdfe7e9);
          panel(a-.03,y+.62,-.58,.126,.092,hue)
        }


       }
     }
    }
   }
   prev=cur
 }
 art.add();metal.add();return group
}

function roofSky(T,plan){
 const texture=roofViews.get(plan);
 if(texture){
   const mesh=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:texture,depthWrite:false,fog:false,toneMapped:false}));
   mesh.renderOrder=-2100;return mesh
 }
 const night=plan.theme==='night',warm=plan.theme==='desert',ice=plan.theme==='snow';
 const cv=document.createElement('canvas');cv.width=2048;cv.height=1024;
 const c=cv.getContext('2d'),g=c.createLinearGradient(0,0,0,1024);
 const colors=night?['#050e28','#26326d','#e04087','#38294d']:warm?['#663782','#ef7870','#ffda84','#4b2444']:ice?['#375298','#9dbbec','#ffe5cd','#415777']:['#115daf','#48b9df','#ffdb99','#31496c'];
 for(let i=0;i<4;i++)g.addColorStop([0,.32,.58,1][i],colors[i]);
 c.fillStyle=g;c.fillRect(0,0,2048,1024);
 let seed=917+plan.index*593;
 const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
 for(let j=0;j<140;j++){c.fillStyle='rgba(255,249,225,'+(.02+rnd()*.14)+')';c.fillRect(rnd()*1750,150+rnd()*440,night?2:rnd()*220,1+rnd()*4)}
 const x=1330+plan.index*48,y=night?302:405;
 let glow=c.createRadialGradient(x,y,34,x,y,262);
 glow.addColorStop(0,night?'#aceaffbb':'#ffe297ee');glow.addColorStop(1,'#fedba800');
 c.fillStyle=glow;c.fillRect(x-270,y-270,540,540);
 c.fillStyle=night?'#d8f5ff':'#fff8d3';c.beginPath();c.arc(x,y,night?36:62,0,Math.PI*2);c.fill();
 for(let layer=0;layer<3;layer++){
   for(let u=0;u<2048;){
     let w=18+Math.floor(rnd()*58),h=508+layer*107-rnd()**2*206;
     c.fillStyle=night?['#523565','#242949','#121e34'][layer]:warm?['#cf7973','#815175','#412d4b'][layer]:['#91a7bc','#64829e','#334e69'][layer];
     c.fillRect(u,h,w,1024-h);c.fillRect(u+w*.13,h-14,w*.64,15);if(rnd()>.5)c.fillRect(u+w*.41,h-56,2,57);
     c.fillStyle=night?'#ff8979':'#ffdebd';c.fillRect(u+w*.41,h-56,3,3);
     c.fillStyle='#0e163c44';c.fillRect(u,h,w*.25,1024-h);
     for(let i=4;i<w-2;i+=6)for(let j=h+7;j<945;j+=10)if(rnd()>.43){
      c.fillStyle=night?(rnd()>.8?'#ffd675':'#6de9ff80'):'#ffecca59';c.fillRect(u+i,j,3,4)
     }
     u+=w+1+rnd()*8
   }
 }
 const map=new T.CanvasTexture(cv);map.encoding=T.sRGBEncoding;map.wrapS=T.RepeatWrapping;
 const mesh=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map,depthWrite:false,fog:false,toneMapped:false}));
 mesh.renderOrder=-2100;return mesh
}

const byLevel=new Map();
const roofSet=SETS.find(s=>s.season===5);if(roofSet)for(const def of roofSet.levels)plans.push(def.highway);
const tourSet=SETS.find(s=>s.season===4);if(tourSet)for(const def of tourSet.levels)plans.push(def.highway);

for(const plan of plans){
 const {A,Y,N,season,index}=plan, def=(season===5?roofSet:season===4?tourSet:SETS[season])?.levels?.[index];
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

// Second asphalt sector reuses GPU resources, but has its own checkpoint span and traffic run.
function mountainLeg(def,p){
 const old=def.finish,base=def.pts,cut=base.findIndex(v=>v[0]>=old);
 const before=base[cut-1],after=base[cut],level=after?before[1]+(after[1]-before[1])*(old-before[0])/(after[0]-before[0]):base.at(-1)[1];
 const pts=base.filter(v=>v[0]<old),idx=p.index,seed=idx*2.89+p.season*7.47+(p.bonus?4:0);
 const long=p.season===4,L=long?1320+idx*68:690+idx*31+p.season*55;
 const final=long?750+idx*42:420+idx*27+p.season*47;
 const B=Math.ceil(old+L),end=B+p.N,finish=end+final;
 const fade=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
 const sin=Math.sin;
 function hill(t,len,j){
  const f=fade((t-12)/66)*fade((len-14-t)/64),u=t/len;
  const phase=seed+j*2.74,scale=long?1.72:1;
  const rise=sin(t*(.038+.004*sin(phase))/scale+phase);
  const hills=(6.1+idx*.24)*rise+2.25*sin(t*.101/scale+phase)+.78*sin(t*.172/scale+u*5);
  const rollers=Math.pow(.5+.5*sin(t*(.185+.032*sin(seed))/scale),2);
  const jump=2.9*rollers*fade((u-.25)*13)*fade((.71-u)*12);
  return f*(hills+jump+3.6*sin(u*16+phase))*.94;
 }
 pts.push([old,level]);
 for(let x=Math.floor(old)+1;x<B;x++)pts.push([x,level*(1-fade((x-old)/135))+hill(x-old,B-old,0)]);
 for(let x=B;x<end;x+=8)pts.push([x,0]);
 for(let x=end;x<=finish+48;x++)pts.push([x,hill(x-end,final,1)]);
 const checkpoints=[...def.checkpoints,old+5,Math.round((old+B)*.5),B-8,B+Math.round(p.N*.5),end+6,end+Math.round(final*.52)].sort((a,b)=>a-b).filter((x,i,arr)=>x<finish&&(!i||x-arr[i-1]>7));
 for(const key of ['stars','stars100','stars140','stars175','stars220'])if(def[key])for(const tier of ['gold','silver']){
   if(Number.isFinite(def[key][tier]))def[key][tier]+=Math.ceil((p.N/22+(L+final)/(long?16:9.8))*(tier==='gold'?1:1.31))
 }
 p.loops??=[];p.kickers??=[];p.B=B;p.turnAt=(B+p.A+p.N)/2;p.action=true;
 Object.assign(def,{pts,finish,checkpoints,len:Math.round(finish-def.start),tourStart:old,passes:p})
}
for(const [def,p] of byLevel)if(p.season!==5)mountainLeg(def,p);

const currentPlan=()=>byLevel.get(LEVELS[lvl]);
const clamp=n=>Math.min(1,Math.max(0,n)),mix=(a,b,k)=>a+(b-a)*k,ease=t=>{let u=clamp(t);return u*u*(3-2*u)};
// Longer routes have their own leaderboard and compatible replay data.
// Retain old PBs on disk, and keep existing stars, credits, unlocks and distance.
const timeKey=k=>/^gravity-top-[123]-[ce]-[0-9]$/.test(k)?k+'-tour2':k;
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
 const key=k=>/^ghost:[123]-[0-9]$/.test(k)?'road3:'+k:k;
 for(const method of ['get','set','del']){
  const f=ls[method];ls[method]=(k,...args)=>f(key(k),...args)
 }
 const keys=ls.keys;
 ls.keys=prefix=>prefix==='ghost:'&&currentPlan()?keys('road3:ghost:').map(k=>k.slice(6)):keys(prefix);
}
const flare=document.createElement('div');flare.id='flare95';
flare.style.cssText='position:fixed;inset:0;pointer-events:none;background:#fff1c0;z-index:3;opacity:0';document.body.appendChild(flare);
const master=window.firstGasMaster,load=window.firstGasLoading,read=window.readInput,draw=window.draw;
let active=null;
// The monowheel uses the six-point GD hub and pendulum, outside TCPhysics.
// Keep the controller instance local: replays, retries and vehicle changes never share a speed cap.
if(window.GDVehicles){
 const vehicles=window.GDVehicles,make=vehicles.createController;
 vehicles.createController=function(def,env){
  if(!def?.monowheel)return make(def,env);
  const C={...def.monowheel,inputLowPass:.115,brakeUp:4.1,brakeMax:1180,damping:660,climbAssist:.86};
  const ctrl=make({...def,monowheel:C},env),tick=ctrl.tickInput;
  ctrl.tickInput=function(sim,input,dt){
   const s=sim.state(),x=(s.x[1]+s.x[2])*.5,unit=GD_S/PX_PER_M,m=x*unit;
   const plan=currentPlan(),d=plan?m-(m>plan.turnAt?plan.B:plan.A):-1;
   const road=!!plan&&d>=0&&d<=plan.N,live=road&&d>55&&d<plan.N-55;
   const fly=live&&active?.jumping,nitro=live&&active?.nitro;
   const cruise=road?ease((plan.N-d)/68):0;
   const target=road?19+cruise*13+(nitro?8:0):11.6;
   C.speedCap=target;C.omegaMax=target/(unit*GD_TIME_SCALE*C.ringRadius)*1.1;
   const out=tick.call(this,sim,fly?{...input,lean:0,leanAxis:0,brake:false}:input,dt);
   const contact=sim.flags().ground;
   if(!(contact[1]||contact[2]))return out;
   const k=unit*GD_TIME_SCALE,v=(s.vx[1]+s.vx[2])*.5*k;
   const delta=(ax,ay)=>{for(let i=0;i<6;i++){s.vx[i]+=ax*dt/k;s.vy[i]+=ay*dt/k}};
   if(road){
     let assist=0;
     if(live&&active?.slowed)assist=v>7?-14:0;
     else if(fly)assist=clamp((20-v)/3)*12;
     else if(input.gas&&!input.brake)assist=(6.6+(nitro?9:0))*clamp((target-v)/4);
     if(!fly&&d>plan.N-64&&v>21)assist=Math.min(assist,-Math.min(9,(v-21)*1.8));
     delta(assist,0)
   }else if(input.gas&&!input.brake&&v<4){
     // Push along the tangent of the approaching shoulder only when the ring is touching it.
     const r=C.ringRadius,dy=sim.groundYAt(x+r*1.21)-sim.groundYAt(x);
     const step=Math.max(0,...[.25,.55,.85].map(t=>(sim.groundYAt(x+r*(t+.36))-sim.groundYAt(x+r*t))*unit));
     const u=clamp((dy*unit-.1)/.33)*clamp((4-v)/1.6)*(.66+.34*clamp((step-.18)/.14));
     if(u>0)delta(8*u,12*u)
   }
   return out
  };
  return ctrl
 }
}

const assist=TCPhysics.createBike;
TCPhysics.createBike=function(track,config){
 const b=assist(track,config),step=b.step,p=b.P,s=b.state;
 const vmax=p.electric?26:window.tcYellow?31:24+GD_LEAGUE*2;
 const r=p.wheelRadius,ratios=(p.ratios||TCPhysics.ratios).slice(),maxOmega=p.maxWheelOmega;
 let boosted=false;
 b.step=function(input){
  const plan=currentPlan(),x=s.x/(.183*PX_PER_M/GD_S),d=plan?x-(x>plan.turnAt?plan.B:plan.A):-1;
  if(!plan||(!plan.mixed&&(d<0||d>plan.N)&&!(boosted&&d>plan.N&&s.vx>8))){
   if(boosted){if(!p.electric)p.ratios=ratios;p.maxWheelOmega=maxOmega;boosted=false}
   return step(input)
  }
  const {N}=plan;boosted=true;
  const boost=(plan.action||plan.full)&&active?.nitro?1:0,airborne=(plan.action||plan.full)&&active?.jumping;
  const high=1;
  const rail=plan.loops?.find(l=>x>=l.a&&x<l.b);
  const onRoad=d>=0&&d<=N,angle=rail?(x-rail.a)/rail.r:0;
  const initial=s.vx;
  if(!p.electric)p.ratios=ratios.map((v,i)=>i<2?v:v/(1+high*(i===2?.48:Math.max(.2,(vmax+boost*6)*v/(8.45*r)-1))));
  p.maxWheelOmega=mix(maxOmega,(vmax+boost*6)/r,high);
  const out=step(airborne?{...input,brake:false,reverse:false,lean:0}:rail||d>=55&&d<=N-55?{...input,lean:0}:input);
  if((s.onGround[0]||s.onGround[1])&&s.vx>0){
   const limit=8+high*(vmax-8)+boost*6;
   let force=(onRoad||plan.mixed)&&input.gas&&!input.brake&&!input.reverse?high*(3.9+boost*6)*clamp((limit-s.vx)/3):0;
   if(rail)force-=p.gravity*Math.sin(angle)*.72;
   if(!rail&&!input.brake&&!input.reverse&&input.gas&&(Math.abs(d)<9||Math.abs(d-N)<10)&&Math.abs(s.a)<.12&&initial>s.vx)force=Math.max(force,(initial-s.vx)/p.dt);
   if((d>=62&&d<=N-86)&&active?.slowed&&s.vx>6)force=-14;   let dv=force*p.dt;
   if(airborne)dv=Math.max(dv,Math.min(28*p.dt,19-s.vx));
   // Ease out of motorway gearing only on the final straight, never on entry or in flight.
   if(!rail&&!airborne&&onRoad&&d>N-62){
     const t=(d-N+62)/62, slow=clamp((s.vx-20.8)*.25)*12*ease(t*4);
     dv=Math.min(dv,Math.max(-slow,(20.8-s.vx)*3)*p.dt);
   }
   s.vx+=dv;
   for(let i=0;i<2;i++){s.wvx[i]+=dv;s.ww[i]-=dv/r}
  }
  return out
 };
 return b
};

function fleet19(T,S,xlU,night){
function coachwork(hex,type){
 const suv=type===1||type===4,wagon=type===3,coupe=type===2||type===5;
 const paint=[hex>>16,(hex>>8)&255,hex&255].map(v=>v/255);
 const vs=[],cs=[],ids=[],fx=[],flat=[.038,.048,.063],alloy=[.49,.52,.55],rubber=[.045,.048,.057],rim=[.16,.17,.18],red=[1,.075,.035],led=[1,.35,.13],white=[.94,.978,1];
 const V=(v,c,k=0)=>{vs.push(...v);cs.push(...c);fx.push(k);return fx.length-1};
 function quad(a,b,c,d,col,k=0){let i=V(a,col,k);V(b,col,k);V(c,col,k);V(d,col,k);ids.push(i,i+1,i+2,i,i+2,i+3)}
 function cub(x,y,z,a,b,c,col,k=0){
  const P=(l,u,f)=>[x+l*a*.5,y+u*b*.5,z+f*c*.5];
  for(let i of [-1,1]){
   quad(P(-1,-1,i),P(1,-1,i),P(1,1,i),P(-1,1,i),col,k);
   quad(P(i,-1,-1),P(i,1,-1),P(i,1,1),P(i,-1,1),col,k);
   quad(P(-1,i,-1),P(-1,i,1),P(1,i,1),P(1,i,-1),col,k)
  }
 }
 const circ=(i,n=32)=>[Math.cos(Math.PI*2*i/n),Math.sin(Math.PI*2*i/n)];
 function shell(rows,c,k){
  let start=fx.length,n=40;
  for(let [y,w,b,h,r] of rows)for(let j=0;j<n;j++){
   let [a,d]=circ(j,n),x=Math.sign(a)*(w-r+Math.abs(a)*r),z=d>0?h-r+r*d:b+r+r*d;
   if(j%10===0){if(!(j%20))z=(b+h)/2;else x=0}
   V([x,y,z],c,k)
  }
  for(let i=0;i<rows.length-1;i++)for(let j=0;j<n;j++){let a=start+n*i+j,b=start+n*i+(j+1)%n;ids.push(a,a+n,b,b,a+n,b+n)}
  let j=start+n*(rows.length-1);for(let i=1;i<n-1;i++)ids.push(j,j+i+1,j+i)
 }
 const lift=suv?.15:0,hood=(coupe?.81:.94)+lift,H=hood+(suv?.71:coupe?.5:.59),back=suv||wagon?1.94:coupe?1.67:1.55,R=suv||wagon?1.7:coupe?.77:.96;
 shell([[.17+lift,.77,-1.92,1.93,.33],[.24+lift,.92,-2.11,2.13,.26],[.36+lift,.96,-2.155,2.19,.28]],flat,0);
 shell([[.31+lift,.95,-2.14,2.16,.23],[.39+lift,.968,-2.18,2.22,.23],[.52+lift,.96,-2.17,2.21,.24],[hood-.2,.98,-2.14,2.185,.265],[hood-.139,.977,-2.11,2.175,.27],[hood-.11,.956,-2.09,2.155,.27],[hood-.065,.934,-1.92,2.09,.26],[hood,.887,-1.19,back+.14,.18]],paint,1);
 shell([[hood-.006,.882,-1.18,back,.195],[hood+.048,.864,-1.126,back-.04,.16],[H-.098,.728,-.50,R+.12,.22],[H-.049,.71,-.39,R,.19]],flat,2);
 shell([[H-.065,.723,-.43,R+.06,.18],[H-.02,.703,-.359,R+.036,.23],[H+.02,.589,-.24,R-.105,.2],[H+.035,.43,-.07,R-.19,.19]],paint,1);
 const y=hood-.204;
 for(let s of [-1,1]){
  // A-pillar, door frames and belt line
  for(let [z0,z1,w,c] of [[-1.14,-.41,.086,paint],[.125,.125,.103,flat],[back-.06,R-.012,suv?.19:.115,paint]]){
   quad([.883*s,hood,z0-w],[.883*s,hood,z0],[.719*s,H-.045,z1],[.719*s,H-.045,z1-w],c,1)
  }
  cub(.893*s,hood-.009,.24,.018,.021,2.54,alloy,1);
  cub(.956*s,hood+.089,-.817,.212,.075,.109,flat);cub(1.052*s,hood+.137,-.811,.183,.111,.219,paint,1);
  cub(.964*s,hood-.17,.19,.018,.032,.191,alloy,1);
  if(!coupe)cub(.964*s,hood-.17,1,.018,.032,.185,alloy,1);
  if(suv||wagon)cub(.638*s,H+.018,.57,.055,.056,1.96,alloy,1);
  cub(.566*s,y,2.197,.664,.141,.046,[.26,.019,.015]);
  cub(.572*s,y+.037,2.226,.632,.037,.02,red,3);
  cub(.818*s,y-.006,2.225,.127,.095,.024,red,3);
  for(let k=0;k<3;k++)cub(s*(.58+.058*k),y-.028,2.225,.027,.046,.015,led,3);
  cub(.639*s,y,-2.119,.54,.135,.072,flat);
  cub(.64*s,y+.036,-2.16,.475,.031,.037,white,3);
  for(let k=0;k<2;k++)cub((.56+.17*k)*s,y-.02,-2.169,.124,.06,.023,white,3);
  cub(.68*s,.251+lift,2.169,.243,.084,.045,alloy,1);cub(.68*s,.251+lift,2.2,.186,.047,.015,flat);
  for(let z of [-1.372,1.365]){
   let r=suv?.409:.348;
   const P=(i,rad,x)=>{let [a,b]=circ(i,24);return [s*x,r+rad*b,z+rad*a]};
   for(let j=0;j<24;j++){
    for(let [a,b,c,d,col,mat] of [[r,.78,r,.97,rubber,0],[r,.97,r*.9,.99,rubber,0],[r*.9,.99,r*.646,.99,rubber,0],[r*.646,.99,r*.592,.996,alloy,1],[r*.592,.996,0,.996,rim,0]]){
     quad(P(j,a,b),P(j+1,a,b),P(j+1,c,d),P(j,c,d),col,mat)
    }
    if(j%3===0)quad(P(j,r*.622,.998),P(j+.66,r*.622,.998),P(j+.5,.03,.999),P(j-.75,.03,.999),alloy,1)
   }
  }
 }
 if(coupe){cub(0,hood+.043,1.924,1.76,.045,.205,flat);for(let s of [-1,1])cub(.584*s,hood-.018,1.904,.044,.142,.109,flat)}
 cub(0,hood+.08,back-.076,.345,.02,.059,red,3);
 cub(0,y,2.208,.165,.064,.026,alloy,1);
 cub(0,.55+lift,2.222,.493,.145,.028,white,3);
 for(let j=0;j<7;j++)cub(-.18+j*.059,.55+lift,2.241,.028,.069,.008,flat);
 cub(0,y-.114,-2.178,.804,.243,.05,flat);
 for(let j=0;j<4;j++)cub(0,y-.037-.05*j,-2.212,.751,.01,.015,alloy,1);
 const g=new T.BufferGeometry();
 for(const [key,a,n] of [['position',vs,3],['pigment',cs,3],['surface',fx,1]])g.setAttribute(key,new T.Float32BufferAttribute(a,n));
 g.setIndex(ids);g.computeVertexNormals();
 const mesh=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:xlU,
 vertexShader:`attribute vec3 pigment;attribute float surface;varying vec3 tint,n,p,world;varying float mat;
 void main(){tint=pigment;mat=surface;world=(modelMatrix*vec4(position,1.)).xyz;n=mat3(modelMatrix)*normal;p=position;
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
 fragmentShader:`varying vec3 tint,n,p,world;varying float mat;uniform vec3 mist;uniform float dark,odometer;
 void main(){
 vec3 eye=normalize(cameraPosition-world);vec3 N=normalize(n);if(dot(N,eye)<0.)N=-N;
 vec3 v=reflect(-eye,N);float grazing=pow(clamp(1.-dot(eye,N),0.,1.),3.);
 float h=fract((v.x+v.z*.4)*8.+odometer*.025);
 float stripe=smoothstep(.015,.055,h)*(1.-smoothstep(.07,.24,h));
 vec3 sky=mix(vec3(.81,.87,.98),vec3(.17,.35,.6),smoothstep(.02,.68,v.y));
 sky=mix(sky,vec3(.09,.123,.16),1.-smoothstep(.04+.12*stripe,.065+.12*stripe,v.y));
 sky*=1.-.66*dark;
 float shine=pow(max(0.,dot(v,normalize(vec3(-.59,.62,.51)))),70.);
 float key=max(0.,dot(N,normalize(vec3(-.59,.62,.51))));
 float row=pow(.5+.5*cos(odometer*.165+world.z*.165),3.);
 vec3 l=tint*mix(.51+.54*key+.2*N.y,.34+.38*row+.21*key,dark);
 if(mat>.5)l+=sky*(.23+.43*grazing)+vec3(.98,.84,.62)*shine;
 if(mat>1.5)l=sky*.74+vec3(.023,.045,.073)+.23*grazing+shine*.64;
 if(mat>2.5)l=tint;
 if(dark>.5&&mat>0.&&mat<2.5)l+=vec3(1.,.55,.19)*stripe*row*.42;
 gl_FragColor=vec4(mix(l,mist,smoothstep(53.,166.,distance(world,cameraPosition))),1.);
 }`}));
 mesh.scale.z=type===2?.95:1;
 const car=new T.Group();car.add(mesh);
 const plane=new T.Mesh(new T.PlaneGeometry(3.7,6.9),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:xlU,
 vertexShader:`varying vec2 t;void main(){t=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 t;void main(){vec2 a=abs(2.*t-1.);float k=length(max(a-vec2(.31,.53),vec2(0.)));gl_FragColor=vec4(.018,.022,.044,.74*(1.-smoothstep(.08,.44,k)));}`}));
 plane.rotation.x=-Math.PI/2;plane.position.y=.023;car.add(plane);
 if(night){
  let glow=new T.Mesh(new T.PlaneGeometry(3.6,11),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`varying vec2 t;void main(){t=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 t;void main(){float a=abs(abs(t.x-.5)-.17);float c=exp(-a*a*86.);gl_FragColor=vec4(t.y>.5?vec3(.37,.61,.98):vec3(.98,.05,.014),c*pow(1.-abs(t.y*2.-1.),1.6)*.61);}`}));
  glow.rotation.x=-Math.PI/2;glow.position.y=.017;car.add(glow)
 }
 S.add(car);return car
}

function convoyModel(kind,paint){
 const group=new T.Group(),pos=[],rgb=[];
 function slab(x,y,z,w,h,l,c,tilt=0,roll=0){
  const box=new T.BoxGeometry(w,h,l).toNonIndexed();box.rotateX(tilt);box.rotateZ(roll);box.translate(x,y,z);
  const a=box.attributes.position,ns=box.attributes.normal,col=new T.Color(c);
  for(let i=0;i<a.count;i++){const k=.77+.23*ns.getY(i)+.13*ns.getZ(i)-.08*ns.getX(i);pos.push(a.getX(i),a.getY(i),a.getZ(i));rgb.push(k*col.r,k*col.g,k*col.b)}
  box.dispose()
 }
 const steel=0x48505a,light=0xfdf5e2,dark=0x151820,orange=0xff6215;
 if(kind==='fence'){
   slab(0,.73,0,2.75,.68,.18,light);
   for(let i=-2;i<=2;i++)slab(i*.51,.73,.101,.26,.69,.02,orange,0,-.42);
   for(let i of [-1,1]){
    slab(i, .46,-.1,.13,.93,.15,steel);slab(i,.05,0,.45,.1,.57,dark);slab(i,1.16,0,.18,.19,.2,0xffb512)
   }
 }else{
  const ramp=kind==='ramp',z=ramp?-13:-4;
  slab(0,.61,z,2.46,.46,2.52,dark);slab(0,1.26,z,2.48,1.05,2.44,paint);
  slab(0,1.96,z,2.37,.78,2.26,0x1c2a39);slab(0,2.39,z,2.49,.14,2.42,paint);
  slab(0,1.01,z-1.25,2.38,.42,.09,dark);
  for(let side of [-1,1]){
   slab(side*1.27,1.89,z-.71,.29,.41,.14,steel);slab(side*.95,1.03,z-1.32,.42,.19,.1,light);
   for(let wheel of [z-.57,ramp?-9:2.86,ramp?-7.65:4.14]){
    slab(side*1.04,.45,wheel,.43,.87,.93,dark);slab(side*1.263,.46,wheel,.045,.5,.49,steel)
   }
  }
  if(ramp){
    const ang=Math.atan(2.75/12),len=Math.hypot(12,2.75);
    slab(0,1.295,-6,3.07,.165,len,steel,ang);
    for(let side of [-1,1]){
     slab(side*.91,1,-8,.14,1.66,4,dark);
     slab(side*1.45,1.41,-6,.14,.09,len,0xffbb18,ang);
     for(let i=0;i<5;i++)slab(side*1.452,.44+i*.43,-1.8-i*1.85,.19,.13,.42,light,ang)
    }
    for(let j=0;j<4;j++)for(let side of [-1,1]){
     const q=1.8+j*2.68;
     const b=new T.Mesh(new T.BoxGeometry(1.51,.07,.44),new T.MeshBasicMaterial({color:0x52ffcf}));b.rotation.order='XYZ';b.rotation.set(ang,side*-.48,0);b.position.set(.65*side,.078+q*2.75/12,-q);group.add(b)
    }
  }else{
    slab(0,2.23,1,2.52,2.95,8.87,paint);
    slab(0,.62,1,2.33,.28,8.87,dark);
    for(let i of [-1,1]){
     slab(i*.61,2.3,5.45,1.17,2.65,.06,light);slab(i*.51,2.3,5.51,.055,2.6,.045,steel);slab(i*.94,.69,5.48,.48,.18,.12,0xff2214);
     slab(i*1.275,1.36,1,.06,.26,8.6,light)
    }
    slab(0,1.38,5.51,2.38,.3,.09,paint)
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));group.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true})));return group
}
return {coachwork,convoyModel}}

// Campaign traffic only.

function createStage(plan){
const T=window.THREE,S=new T.Scene(),$=id=>document.getElementById(id);
let {A,Y}=plan,second=false;const {env,N,index,season,label,theme}=plan,full=!!(plan.action||plan.full),def=(season===5?roofSet:season===4?tourSet:SETS[season]).levels[index],inStage=()=>LEVELS[lvl]===def;
const curved=['arc','saba','kow'].includes(env);
const lengthFactor=1;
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
const wheelAt=()=>0;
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
 take(601*13*2+640*64); // Terrain and occlusion are now shared across routes.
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
   const mat=new T.ShaderMaterial({uniforms:{base:{value:t}}});
   let o=new T.Mesh(mesh,mat);o.userData.flag=flag;xlKit.add(o)
  })());
 }
 if(cursor!==bytes.length)throw Error('I-95');
 await Promise.all(surfaces);
}

const road=new T.Group();S.add(road);
const width=4.94;
const night=theme==='night',snow=theme==='snow',sand=theme==='desert',wet=theme==='mud',blackout=season===3&&index===5;
const vistas=['river','arc','saba'].includes(env);
let path=null,simple=false;
function point(t){return new T.Vector3(axisX(t),0,-t)}
function angleAt(t){
 const v=point(t+2.4).sub(point(t-2.4));return Math.atan2(v.x,-v.z)
}
const startOffset=0;
const birds=window.tcFlock?window.tcFlock(T,S,false):()=>{};
let flyStart=-1,flyId=-1;
function flight(d,ground,orbit){
 const flightId=Math.floor((d+6)/205),ahead=flightId*205+(full||flightId?52:99)-d;
 if(orbit<.75||ahead<0||ahead>54){birds();flyStart=-1;return}
 if(flyStart<0||flightId!==flyId||raceTime<flyStart){flyStart=raceTime;flyId=flightId}
 const t=raceTime-flyStart,dir=(index+flightId)%2?1:-1;
 if(t>3.6){birds();return}
 birds(dir*(-12+8.5*t),ground+4.8+1.38*t,-d-ahead-3*t,raceTime,dir,theme==='night',3+(flightId+index)%3)
}
function positionRoad(d){
 xlU.horizonSpan.value=window.tcHelmet?.on()&&!simple?N:0;
 xlPosition(d);
 if(!path)return;
 const center=point(d+startOffset);
 road.rotation.y=angleAt(d+startOffset);sky.material.uniforms.yaw.value=road.rotation.y;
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
 const names=[env],chunks={},queue=[];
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
  const textures=[],loader=new T.TextureLoader(),area=new T.Group();xlKit.add(area);
  for(let [kind,nv,ni,len,col,texId] of parts){
   const values=new Int16Array(take(nv*12).buffer),ix=new Uint16Array(take(ni*2).buffer);
   const pos=new Float32Array(nv*3),uv=new Float32Array(nv*2),lights=new Float32Array(nv);
   for(let i=0;i<nv;i++){
    pos[i*3]=values[i*6]/80;pos[i*3+1]=values[i*6+2]/140+(kind===4?.012:0);pos[i*3+2]=-150-values[i*6+1]/75;
    lights[i]=values[i*6+3]/200;uv[i*2]=values[i*6+4]/2048;uv[i*2+1]=values[i*6+5]/2048
   }
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.setAttribute('lum',new T.BufferAttribute(lights,1));geo.setIndex(new T.BufferAttribute(ix,1));
   if(len){
    const url=URL.createObjectURL(new Blob([take(len)],{type:'image/webp'}));
    textures[texId]=loader.loadAsync(url).then(t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=kind===3?8:2;return t}).finally(()=>URL.revokeObjectURL(url))
   }
   let color;if(texId===undefined){color=new T.DataTexture(new Uint8Array([...col,255]),1,1);color.needsUpdate=true}
   const mat=new T.ShaderMaterial({uniforms:{paint:{value:color},kind:{value:kind}}});
   if(texId!==undefined)textures[texId].then(t=>mat.uniforms.paint.value=t);
   let obj=new T.Mesh(geo,mat);area.add(obj)
  }
  if(at!==b.length)throw Error('Повреждён участок');await Promise.all(textures)
 }
}


let offset=0,sideSpeed=0,trafficTime=0,turn=0,prev=0,flash=-1,fromRear=false;
// Road-relative bicycle model. Positive yaw points toward the right shoulder.
// The centreline supplies the bend, the rider asks for a heading relative to it.
let bearing=0,fork=0,bank=0;
const physicalSteer=()=>steerTrial||!!window.tcFour||window.gdRC?.current?.()==='unicycle';
function steeringStep(dt,d,dir){
 const speed=Math.abs(bike.vx/PX_PER_M),four=window.tcFour;
 const mono=window.gdRC?.current?.()==='unicycle';
 const wheelbase=four==='buggy'?2.36:four?1.48:mono?.96:1.30;
 const angleLimit=four?.43:.52,accel=four==='buggy'?11.5:four?13:mono?11:16;
 const target=dir*Math.min(.425,Math.atan2(5.6,Math.max(.1,speed)));
 const slope=axisSlope(d),curve=steering(d)&&!simple?(axisSlope(d+1)-axisSlope(d-1))*.5/Math.pow(1+slope*slope,1.5):0;
 const lowSpeedRelease=dir===0&&speed<=6;
 const steps=Math.max(1,Math.ceil(dt*120-1e-7)),h=dt/steps;
 const limit=(v,m)=>Math.max(-m,Math.min(m,v));
 for(let i=0;i<steps;i++){
   if(launch&&launch.air!=null){
     // Once the wheels leave the ramp the rider cannot steer across the road.
     bank*=Math.exp(-h*3);fork*=Math.exp(-h*5);
   }else if(lowSpeedRelease){
     // At walking speed straighten the bars without countersteering to cancel residual yaw.
     fork*=Math.exp(-h*34);
     if(Math.abs(fork)<.001)fork=0;
     bearing*=Math.exp(-h*12);
     if(speed<.1||Math.abs(bearing)<.0001)bearing=0;
     sideSpeed=speed*Math.tan(bearing);
     bank*=Math.exp(-h*12);
   }else{
     if(launch)bearing=Math.atan2(sideSpeed,Math.max(.1,speed));
     const blocked=Math.abs(offset)>=width-1e-6&&dir*offset>0;
     const error=(blocked?0:target)-bearing;
     const want=limit(error*10/Math.max(.35,speed),accel/Math.max(1,speed*speed));
     const command=limit(Math.atan(wheelbase*(curve+want)),angleLimit);
     fork+=(command-fork)*(1-Math.exp(-h*24));
     const yawRate=limit(speed*(Math.tan(fork)/wheelbase-curve),accel/Math.max(1,speed));
     bearing+=yawRate*h;
     if(speed<1.2||!steering(d))bearing*=Math.exp(-h*10);
     bearing=limit(bearing,Math.min(.44,Math.atan2(5.65,Math.max(.1,speed))));
     sideSpeed=speed*Math.tan(bearing);
     const lean=limit(Math.atan((speed*speed*curve+speed*yawRate*.48+sideSpeed*.46)/9.81),.54);
     bank+=(lean*(four?.22:mono?.58:1)-bank)*(1-Math.exp(-h*9));
   }
   offset=limit(offset+h*sideSpeed,width);
   if(Math.abs(offset)>=width&&sideSpeed*offset>0){bearing=sideSpeed=0;fork=lowSpeedRelease?0:Math.atan(wheelbase*curve)}
 }
}
function barInput(){return physicalSteer()?Math.tanh(fork*3.5):sideSpeed/5.6}
const dNow=()=>bike.x/PX_PER_M-A;
let banked=null;const secondView={...plan,A:plan.B,Y:0};
const numbers=()=>({passes,hits,score,closeCalls,jumps,boosts,broken,escaped,gateHits});
function leg(x,shot){
 const next=x>plan.turnAt;
 if(next===second)return;
 second=next;A=next?plan.B:plan.A;Y=next?0:plan.Y;
 if(shot)return;
 banked=next?numbers():null;
 offset=sideSpeed=trafficTime=turn=bearing=fork=bank=0;prev=raceTime;resetFlow();
 for(const f of flow){
   if(f.origLane==null)f.origLane=f.lane;
   if(f.origLane>=0)f.lane=next?3.62-f.origLane:f.origLane
 }
}
function roadStats(){
 const m=numbers();if(second&&banked)for(const k in m)m[k]+=banked[k];return m
}
const steering=d=>d>=55&&d<=N-55;

function readSteering(){
 const input=read();
 if(inStage()&&mode==='play'&&steering(dNow())){
   turn=input.lean;return {...input,lean:0}
 }
 turn=0;return input
};
function laneUpdate(d){
 const dt=clamp((raceTime-prev)*10)/10;prev=raceTime;
 if(flow.length&&(!raceTime||flowRun!==gdFeatures._internal.F.run)&&lastD>=0){banked=null;resetFlow()}
 if(d<0||d>N||raceTime===0){offset=sideSpeed=bearing=fork=bank=0;if(d<0||!raceTime)trafficTime=0}
 if(paused||mode!=='play'||!dt)return;
 if(d>=55&&d<N-55)trafficTime+=dt;
 let dir=turn;if(!CLASSIC&&steering(d))dir=(held.fwd||keys.ArrowRight?1:0)-(held.back||keys.ArrowLeft?1:0);
 if(physicalSteer())return steeringStep(dt,d,steering(d)?dir:0);
 const target=steering(d)?dir*Math.min(5.6,Math.abs(bike.vx/PX_PER_M)*.45):0;
 sideSpeed+=(target-sideSpeed)*(1-Math.exp(-dt*8));
 offset=Math.min(width,Math.max(-width,offset+dt*sideSpeed));
 if(Math.abs(offset)>=width&&sideSpeed*offset>0)sideSpeed=0;
}

function drawSteering(){
 raceBadge();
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

// Long, camera-relative road. Keep the same lane coordinates for the tyres, cars and gates.
const xlUrban=['ny','kow','metro'].includes(env),xlPort=env==='kow',xlAlps=env==='river';
const xlHaze=night?xlAlps?[.17,.28,.42]:xlPort?[.235,.18,.34]:[.135,.203,.337]:sand?[.978,.784,.578]:snow?[.74,.843,.913]:xlPort?[.988,.748,.55]:[.823,.859,.909];
const xlU={returnPass:{value:0},horizonSpan:{value:0},weather:{value:new T.Vector3()},mist:{value:new T.Vector3(...xlHaze)},dark:{value:+night},odometer:{value:0},driver:{value:0},sunset:{value:+(xlPort||sand)},cold:{value:+snow},dry:{value:+sand},mountain:{value:+xlAlps},urban:{value:+xlUrban}};
const xlChunks=[],xlKit=new T.Group();
const corridor=sand?2:snow?1:env==='kow'?0:env==='ny'?3:(index+season)%4;
const names21=['Стальной пролёт','Горная галерея','Каменные террасы','Грузовой порт'];
let secondKit=null;
const xlAmp=env==='metro'?6:env==='ny'?8.5:sand?21:xlAlps?16:13;
function axisX(t){if(second)return 14*Math.sin(.014*t+season)+4.6*Math.sin(.026*t-index)+1.3*Math.sin(.042*t+index);return xlAmp*(Math.sin(t*.0113+index*.73)+.47*Math.sin(t*.0171-index)+.18*Math.sin(t*.023+2.1*index))}
function axisSlope(t){if(second)return .196*Math.cos(.014*t+season)+.1196*Math.cos(.026*t-index)+.0546*Math.cos(.042*t+index);return xlAmp*(.0113*Math.cos(t*.0113+index*.73)+.008037*Math.cos(t*.0171-index)+.00414*Math.cos(t*.023+2.1*index))}
function xyz(x,y,t){
 let k=axisSlope(t),w=x/Math.sqrt(1+k*k);return [axisX(t)+w,y,-t+w*k]
}
function xlPosition(d){
 if(second&&secondKit){
  const base=Math.floor(d/96)*96;
  for(let i=xlChunks.length-1;i>=0;i--){
   const c=xlChunks[i];if(c.userData.returning&&(c.userData.start<base-96||c.userData.start>base+384)){
    road.remove(c);for(const o of c.children)o.geometry.dispose();xlChunks.splice(i,1)
   }
  }
  for(let t=base-96;t<=base+384;t+=96)if(!xlChunks.some(c=>c.userData.returning&&c.userData.start===t))xlRegion(t,t+96,...secondKit)
 }
 xlU.sunset.value=second?+(corridor===3||sand):+(xlPort||sand);
 xlU.returnPass.value=second?1:0;
 xlU.urban.value=second?+(corridor===3):+xlUrban;
 const weather=window.tcWeather;
 xlU.weather.value.set(weather.wet,weather.snow,weather.flash);
 xlU.odometer.value=d;xlU.driver.value=offset;
 for(const c of xlChunks){
  c.visible=!!c.userData.returning===second&&c.userData.end>d-32&&c.userData.start<d+244;
  if(c.visible&&c.userData.imported){
   const dt=d-c.userData.start;
   for(const m of c.children){const b=m.userData;
    m.visible=b.max>dt-19&&b.min<dt+218&&b.x<Math.max(16,(b.max-dt+19)*2.05)
   }
  }
 }
}
function xlSky(){
 const mat=sky.material;
 Object.assign(mat.uniforms,xlU);
 mat.uniforms.yaw??={value:0};mat.uniforms.vista??={value:null};mat.uniforms.ready??={value:0};
 mat.fragmentShader=`
 varying vec3 dir;uniform vec3 mist,weather;uniform float dark,sunset,mountain,cold,dry,ready,yaw;uniform sampler2D vista;
 float rand(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float n(vec2 p){vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);
 return mix(mix(rand(i),rand(i+vec2(1.,0)),f.x),mix(rand(i+vec2(0,1.)),rand(i+1.),f.x),f.y);}
 void main(){
 vec3 v=normalize(dir);
 float q=atan(v.x,-v.z)+yaw,h=max(.001,v.y),e=smoothstep(.0,.44,h);
 vec3 top=mix(mix(vec3(.095,.396,.711),vec3(.19,.31,.55),sunset),vec3(.013,.027,.092),dark);
 vec3 c=mix(mist,top,sqrt(e));
 vec2 p=vec2(q*3.6,1./(h+.17)*2.1);
 float f=n(p)*.52+n(p*2.3)*.26+n(p*5.)*.139+n(p*11.8)*.075;
 float w=smoothstep(.45,.77,f)*smoothstep(.01,.13,h);
 c=mix(c,mix(vec3(1.,.97,.913),vec3(.255,.293,.469),dark),w*.76);
 if(ready>.5){
  vec2 st=vec2(1.-abs(mod(.5+q*.36,2.)-1.),clamp(.563+v.y*.97,.33,.99));
  vec3 hills=pow(max(texture2D(vista,st).rgb,vec3(0.)),vec3(.455));
  hills=mix(hills,hills*vec3(.34,.46,.65),dark);
  c=mix(c,mix(hills,mist,.14),.89*(1.-smoothstep(.155,.341,v.y)));
 }
 vec2 delta=vec2(q+.32,h-.124);
 float r=length(delta);
 c+=vec3(.99,.615,.27)*(exp(-r*5.1)*.64+exp(-r*19.)*.66+.61*(1.-smoothstep(.023,.026,r)))*(1.-dark);
 c+=vec3(.29,.47,.7)*(.76*(1.-smoothstep(.026,.029,r))+exp(-r*9.)*.26)*dark*mountain;
 c=mix(c,vec3(.238,.327,.43)+f*.31,weather.x*(.67-.49*dark));
 c=mix(c,vec3(.686,.765,.855)+f*.143,weather.y*.57);
 c+=vec3(.15,.19,.235)*weather.z;
 gl_FragColor=vec4(mix(mist,c,smoothstep(-.062,.011,v.y)),1.);
 }`;mat.needsUpdate=true;
}
function xlGrain(){
 // Mipmapped stone aggregate, bitumen repairs and damp patches in separate channels.
 let seed=3097183;const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
 const n=512,b=new Uint8Array(n*n*4);for(let i=0;i<b.length;i+=4){b[i]=rand()*255;b[i+1]=124;b[i+2]=255;b[i+3]=255}
 for(let m=4;m<=128;m*=2){
  let a=Float32Array.from({length:m*m},()=>rand()-.5);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const u=x*m/n,v=y*m/n,i=Math.floor(u),j=Math.floor(v),l=(i+1)%m,k=(j+1)%m;
   const s=mix(mix(a[i+j*m],a[l+j*m],u-i),mix(a[i+k*m],a[l+k*m],u-i),v-j);
   let idx=(y*n+x)*4+1;b[idx]=Math.max(0,Math.min(255,b[idx]+s*(m===4?104:56)))
  }
 }
 for(let j=0;j<14;j++){
  let x=rand()*n,y=rand()*n,a=rand()*6;
  for(let i=0;i<52+rand()*64;i++){
   a+=(rand()-.5)*.7;x+=Math.sin(a);y+=Math.cos(a);let k=((Math.floor(y+n)%n)*n+Math.floor(x+n)%n)*4;b[k+2]=84+rand()*111
  }
 }
 const t=new T.DataTexture(b,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.generateMipmaps=true;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;return t
}
const xlVert=`varying vec3 local;varying vec2 st;varying float dist;void main(){vec4 p=modelViewMatrix*vec4(position,1.);st=uv;local=position;dist=length(p.xyz);gl_Position=projectionMatrix*p;}`;
function xlSurface(){
 const mat=new T.ShaderMaterial({extensions:{derivatives:true},side:T.DoubleSide,uniforms:{...xlU,aggregate:{value:xlGrain()}},
 vertexShader:xlVert,
 fragmentShader:`uniform float returnPass,horizonSpan;uniform vec3 mist,weather;uniform sampler2D aggregate;uniform float dark,odometer,driver,sunset,cold,dry,mountain,urban;
 varying vec3 local;varying vec2 st;varying float dist;
 void main(){
  float x=st.x,t=st.y,ax=abs(x),g=t-odometer;
  if(horizonSpan>0.&&(t<-.045||t>horizonSpan+.045))discard;
  vec3 a=texture2D(aggregate,st*vec2(.157,.126)).rgb;
  float m=texture2D(aggregate,st*.022).g;
  float lane=abs(mod(x+1.81,3.62)-1.81);
  float track=exp(-pow(abs(lane-.846)*3.95,2.));
  float grain=.63*(a.r-.5)+.31*(a.g-.5);
  float rough=m*.16+grain*.22;
  float spec=pow(max(0.,1.-3./max(3.,dist)),4.);
  vec3 c=mix(vec3(.289,.302,.335),vec3(.126,.153,.191),dark)+rough-.084;
  c*=.66+.34*a.b;
  c+=vec3(.085,.11,.155)*spec;
  c+=returnPass*(vec3(.029,.042,.056)+.024*sin(t*.84));
  c-=.032*track+.042*(1.-smoothstep(.012,.046,abs(mod(t+.054*sin(x*3.),37.)-18.)));
  c-=.035*(1.-smoothstep(.012,.04,abs(lane-1.51)));
  float edge=max(.009,fwidth(x)*.55);
  float lines=1.-smoothstep(.065-edge,.074+edge,abs(lane-1.81));
  float dash=(1.-smoothstep(1.88,2.08,abs(mod(t,11.6)-5.8)))*(1.-smoothstep(90.,177.,dist));
  float bound=1.-smoothstep(.073-edge,.084+edge,abs(ax-5.56));
  float solid=1.-smoothstep(.032-edge,.04+edge,abs(abs(x+1.81)-.072));
  vec3 paint=mix(vec3(.94,.948,.91),vec3(1.,.666,.161),max(step(x,-1.),bound));
  float stripes=max(max(lines*dash*step(0.,x)*step(x,4.),solid),bound);
  c=mix(c,paint*(1.-.36*dark)*(.91+.35*grain-.31*(1.-a.b)),stripes);
  float shoulder=smoothstep(5.71,5.74,ax);
  c=mix(c,mix(vec3(.341,.348,.374),vec3(.125,.158,.206),dark)+grain*.23,shoulder*.66);
  c*=1.-.43*smoothstep(5.67,6.65,ax);
  if(dark>.5){
   float l=mod(t+19.,38.)-19.;
   float fall=exp(-.015*l*l);
   c*=.61;
   c+=mix(vec3(.28,.161,.084),vec3(.057,.21,.32),step(x,0.))*fall*(.52+rough);
   float z=abs(x-driver);
   float beam=(1.-smoothstep(1.6+g*.123,3.8+g*.18,z))*smoothstep(-1.,4.,g)*(1.-smoothstep(9.,32.,g));
   c+=vec3(.205,.238,.29)*beam*(.71+rough+stripes*.46);
   float refl=pow(max(.01,1.-abs(ax-4.21)*.214),6.)*(.28+1.13*fall)*(.21+a.g*.9);
   c+=mix(vec3(.58,.268,.066),vec3(.086,.34,.58),step(x,0.))*refl*spec;
   c+=vec3(.13,.185,.27)*pow(clamp(1.-abs(x-driver)*.21,0.,1.),4.)*spec*(.32+m);
  }else{
   float asphaltNoise=texture2D(aggregate,vec2(.142+x*.01,t*.009+x*.003)).g;
   float shadow=smoothstep(.27,.52,asphaltNoise)*.34+.66;
   float pole=mod(t+x*.71,38.);
   shadow*=.76+.24*smoothstep(.04,.16,abs(pole-3.9));
   c*=mix(vec3(.72,.81,.94),vec3(1.17,1.073,.954),shadow);
   c+=vec3(1.,.75,.414)*(.07+.12*sunset)*spec*exp(-abs(x+2.7)*.123)*(1.24-track*.33);
   c=mix(c,vec3(.785,.84,.93)+grain*.29,cold*.92*smoothstep(5.5,6.9,ax+a.g*.54));
  }
  float pools=smoothstep(.39,.78,m*.65+a.g*.35);
  float rainWet=weather.x*(.38+.62*pools);
  c*=1.-rainWet*.24*(1.-stripes);
  float ribbon=exp(-abs(ax-4.28)*1.54);
  vec3 shine=mix(vec3(.22,.33,.48),mix(vec3(.17,.51,.91),vec3(.81,.37,.11),step(0.,x)),dark);
  c+=rainWet*shine*(.19+.79*ribbon)*(.27+spec)*(.56+a.g);
  if(horizonSpan>0.)c=mix(vec3(.151,.164,.183)+.069*a.g,c,smoothstep(0.,14.,min(t,horizonSpan-t)));
  c+=weather.z*vec3(.074,.095,.123)*spec;
  c=mix(c,vec3(.724,.793,.865)+grain*.15,weather.y*(1.-track)*smoothstep(4.2,6.32,ax+a.g)*.66);
  gl_FragColor=vec4(mix(c,mist,smoothstep(54.,253.,dist)),1.);
 }`});
 return mat
}

function xlDetails(atlas){
 const shader=new T.ShaderMaterial({extensions:{derivatives:true},uniforms:{...xlU,plant:{value:atlas}},side:T.DoubleSide,vertexShader:`
 attribute vec3 pigment;attribute float feature;varying vec3 rgb,v;varying vec2 st;varying float dist,k;
 void main(){vec4 p=modelViewMatrix*vec4(position,1.);dist=length(p.xyz);st=uv;k=feature;v=position;rgb=pigment;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`uniform float horizonSpan;varying vec3 rgb,v;varying vec2 st;varying float dist,k;
 uniform vec3 mist;uniform float dark,sunset,cold,dry,mountain,urban;uniform sampler2D plant;
 float rnd(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 void main(){
  if(horizonSpan>0.&&(v.z>0.||-v.z>horizonSpan))discard;
 vec3 c=rgb;
 if(k<.5){c*=1.-.47*dark;}
 else if(k<1.5){ // metal
  c*=.53+.41*smoothstep(.02,.45,st.y)+.15*cos(st.y*13.);
  c+=vec3(.182,.196,.21)*pow(max(0.,cos(st.y*8.)),7.);
  c*=1.-.52*dark;
 }else if(k<2.5){c*=1.13;}
 else if(k<3.5){
  vec2 u=fract(st);float salt=rnd(floor(st));
  float w=step(.069,u.x)*step(u.x,.935)*step(.166,u.y)*step(u.y,.946);
  float sheen=.455+.34*sin(v.y*.064)+.213*cos(v.x*.17+v.z*.05);
  if(dark>.5){
    float deck=rnd(vec2(floor(st.y),floor(v.x*.035+v.z*.021)));
    c=c*.16+vec3(.009,.034,.068)+vec3(.044,.068,.103)*w;
    vec3 light=mix(vec3(1.,.684,.313),vec3(.367,.79,.986),step(.77,salt));
    float power=step(.625-.226*deck,salt)*(.16+.83*fract(salt*4.));
    c+=light*w*power*(.49+.397*step(u.y,.76));
  }else{float panel=rnd(floor(st/vec2(3.,5.)));float band=smoothstep(.29,.73,fract(st.y*.2));float cover=.69+.21*band+.07*panel;float moire=min(1.,max(fwidth(st.x),fwidth(st.y)));vec3 glass=mix(vec3(.084,.155,.203),vec3(.619,.788,.934),clamp(sheen*.81+.31*panel+.095*salt,.0,1.));glass=mix(glass,vec3(.987,.796,.569),sunset*.286);glass*=.81+.163*salt+.18*smoothstep(.587,.612,u.y);c=mix(c*cover,glass,mix(w,.75,moire));}
 }else if(k<4.5){
  vec4 tex=texture2D(plant,st);if(tex.a<.36)discard;
  c*=tex.rgb;
  c=mix(c,mix(vec3(.483,.578,.666),vec3(.984,.99,1.),tex.g)*smoothstep(.01,.38,st.y),cold*.615);
  c*=mix(vec3(1.),vec3(.4,.495,.69),dark);
 }else if(k<5.5){
  float y=st.y-.5;
  c=mix(vec3(.08,.292,.364),mist,clamp(.39+sin(v.z*.375+v.x*2.)*.086+sin(v.x*1.4+v.z*2.)*.075,.0,1.));
  c*=1.-.51*dark;
 }else if(k<6.5){
  float salt=rnd(floor(v.xz*3.5));
  c*=.78+.155*salt+.106*sin(v.x*.7+v.z*.3);
  c*=1.-.53*dark;
 }else if(k<7.5){
  float w=st.x*2.-1.;
  float h=abs(st.y-.5)*2.;
  c=mix(rgb,vec3(.98,.99,.91),1.-smoothstep(.115,.16,abs(w-.63+1.52*h)));
 }else if(k<8.5){
  float n=length(st*2.-1.);if(n>.95)discard;
  c*=.9*exp(-n*4.)+.074*(1.-n);
 }
 gl_FragColor=vec4(mix(c,mist,smoothstep(61.,246.,dist)),1.);
 }`});
 return shader
}
function xlRegion(begin,end,tar,kit,atlas){
 let seed=111917+index*827+begin*13;const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
 let chunk=new T.Group();chunk.userData={start:begin,end,returning:second};xlChunks.push(chunk);road.add(chunk);
 const v=[],tx=[],cc=[],id=[],kind=[];
 function face(a,b,c,d,rgb,k=0,uw=1,vh=1,ox=0){
  let i=v.length/3;v.push(...a,...b,...c,...d);id.push(i,i+1,i+2,i,i+2,i+3);
  tx.push(ox,0,ox+uw,0,ox+uw,vh,ox,vh);
  if(rgb){for(let h=0;h<4;h++){cc.push(...rgb);kind.push(k)}}
 }
 function bake(mat){
  if(!id.length)return;
  const g=new T.BufferGeometry();for(const [name,a,n]of[['position',v,3],['uv',tx,2],['pigment',cc,3],['feature',kind,1]])if(a.length){g.setAttribute(name,new T.Float32BufferAttribute(a,n));a.length=0}
  g.setIndex(id.slice());id.length=0;const mesh=new T.Mesh(g,mat);mesh.frustumCulled=false;chunk.add(mesh)
 }
 const P=xyz;
 for(let t=begin;t<end;){
  let z=Math.min(end,t+3,t<N?N:Infinity),w=6.72;
  face(P(-w,0,t),P(w,0,t),P(w,0,z),P(-w,0,z));
  tx.splice(tx.length-8,8,-w,t,w,t,w,z,-w,z);t=z
 }
 bake(tar);
 const concrete=[.43,.438,.471],steel=[.52,.58,.64],deep=[.107,.135,.165],warm=[1,.65,.26],ice=[.48,.87,1],white=[1,1,.945],sandbank=[.779,.515,.311];
 const cable=(x,y,x1,y1,z,l,col,k)=>face(P(x,y,z),P(x,y,z+l),P(x1,y1,z+l),P(x1,y1,z),col,k);
 function plane(x,t,y,w,h,col,k=0,skew=0,uv=1,o=0){
  face(P(x-w*.5,y,t-skew),P(x+w*.5,y,t+skew),P(x+w*.5,y+h,t+skew),P(x-w*.5,y+h,t-skew),col,k,uv,1,o)
 }
 function tower(side,t,r){
  const x=(16+r*32+rand()*29)*side,h=((xlPort?32:env==='ny'?18:26)+rand()*(xlPort?96:67))*(.08+.92*ease((Math.min(t,N-t)-34)/137)),w=10+rand()*15,l=12+rand()*17;
  const tone=.245+rand()*.38,col=[tone*.95,tone,tone*1.123],style=rand(),line=style>.57?[.24,.771,.971]:style>.29?[1,.53,.24]:[.93,.182,.27];
  let a=P(x,-2,t),b=P(x+w*side,-2,t),c=P(x,h,t),d=P(x+w*side,h,t);
  face(a,b,d,c,col,3,Math.ceil(w/1.56),Math.ceil(h/3.23));
  face(a,P(x,-2,t+l),P(x,h,t+l),c,col.map(z=>z*.68),3,Math.ceil(l/1.48),Math.ceil(h/3.23));
  if(night&&style>.44){
   plane(x+w*.5*side,t-.08,h-.89,w,.48,line,2);plane(x,t-.09,0,.39,h,line,2);
   cable(x-.07*side,h-.89,x-.07*side,h-.4,t,l,line,2)
  }
  plane(x+w*.49*side,t+2,h,w*.5,h*.061,col);
  if(style<.24){plane(x+w*.45*side,t+2,h,.248,10,steel);plane(x+w*.45*side,t+2,h+10,.358,.49,[1,.17,.09],2)}
 }
 for(let s of [-1,1]){
  const water=second?corridor===0:s===1&&(xlAlps||xlPort&&Math.sin(begin*.006+index)>.21);
  const bridge=second?corridor===0:xlUrban&&env!=='metro'||xlAlps;
  let x=6.57*s;
  for(let t=begin;t<end;t+=6){
   const L=Math.min(6,end-t);
   cable(6.56*s,-.022,6.88*s,.33,t,L,concrete,1);
   cable(6.88*s,.33,6.93*s,.69,t,L,concrete.map(v=>v*.82),1);
   cable(6.93*s,.69,7.29*s,.71,t,L,[.784,.795,.816],1);
   if(bridge){
    cable(6.97*s,.84,6.97*s,.958,t,L,steel,1);
    cable(6.97*s,.958,7.1*s,.968,t,L,[.74,.82,.848],1);
    plane(7.01*s,t,.69,.093,.25,deep)
   }
   plane(6.76*s,t,.29,.126,.186,s>0?white:warm,2);
   cable(6.73*s,-.27,25*s,water?-3:sand?1.19:-.18,t,L,sand?sandbank:coldTone(),6);
   cable(25*s,water?-3:sand?1.19:-.18,154*s,water?-5:sand?8.4:-.27,t,L,sand?sandbank:coldTone(),water?5:6);
  }
  function coldTone(){return snow?[.863,.892,.927]:xlUrban?[.232,.286,.331]:[.19,.296,.172]}
  if(xlUrban&&!second)for(let t=begin+rand()*12;t<end;t+=(env==='ny'?31:19)+rand()*18){
   if(Math.min(t,N-t)<38)continue;
   tower(s,t,water?2.4:0);if(xlPort||rand()>.41)tower(s,t+7,water?3:1)
  }

  if(second){
   // Four return corridors: steel truss, snow sheds, terraced cliffs, port gantries.
   const accent=corridor===3?[.96,.31,.09]:corridor===0?[.76,.14,.066]:[.62,.68,.71];
   const iceLamp=night?[.26,.81,1.]:[1.,.78,.42];
   const girder=(x,y,t,w,h,l,c,k=0)=>{
     const a=P(x-w/2,y,t),b=P(x+w/2,y,t),d=P(x-w/2,y+h,t),f=P(x+w/2,y+h,t);
     const a1=P(x-w/2,y,t+l),b1=P(x+w/2,y,t+l),d1=P(x-w/2,y+h,t+l),f1=P(x+w/2,y+h,t+l);
     face(a,b,f,d,c,k);face(d,f,f1,d1,c,k);face(a,b,b1,a1,c.map(v=>v*.45),k);
     face(a,d,d1,a1,c.map(v=>v*.72),k);face(b,f,f1,b1,c.map(v=>v*.58),k)
   };
   for(let t=begin;t<end;t+=12){
    if(t<28||t>N-32)continue;
    const block=Math.floor(t/96),phase=block%5;
    if(corridor===2){
      for(let j=0;j<4;j++){
       const height=(3+j*3.9)*(1+.33*Math.sin(.019*t+2*s))+.7*rand();
       const x=s*(12+2.55*j+2.1*Math.cos(t*.032+j));
       const tone=snow?[.49,.57,.62]:sand?[.72,.32,.13]:[.35,.35,.31];
       girder(x,-2,t,5.4,height+2,13,tone.map(z=>z*(.63+.54*rand())));
       girder(x,height,t,5.85,.32,13,snow?white:tone.map(z=>z*1.31))
      }
    }else if(corridor===3){
      for(let j=0;j<3;j++){
       const paint=[[.14,.32,.39],[.78,.25,.08],[.16,.44,.45],[.28,.29,.36],[.84,.65,.34]][Math.floor(rand()*5)];
       const x=s*(13+4*j);girder(x,-.4,t,3.45,3+3*Math.floor(rand()*3),11.6,paint)
      }
      if(t%48===0){
       girder(s*9,-1,t,1.06,22,2.48,accent);girder(s*12,19,t,22,1.9,2,accent);
       girder(s*4.9,12,t,.088,7,.16,deep);girder(s*4.9,11.68,t,1.24,.6,.8,iceLamp,2)
      }
    }else if(phase!==3){
     const bridge=corridor===0,h=bridge?13:10;
     girder(7.77*s,-.4,t,bridge?.69:1.19,h+.4,1,accent);
     girder(7.77*s,h-.49,t,.87,.56,12,steel);
     girder(3.96*s,h,t,8.08,.69,bridge?1.2:12,accent);
     if(bridge){
       const x=7.81*s,y=t%24===0?1:h-1,w=h-y;
       face(P(x,y,t),P(x,y+.64,t),P(x,w+.64,t+12),P(x,w,t+12),accent);
       girder(7.39*s,1.16,t,.28,.34,12,accent)
     }else{
       girder(7.65*s,.45,t+6,.7,h,1,concrete);
       girder(7.54*s,8.46,t,1.27,1.52,12,deep)
     }
     girder(5.2*s,h-.24,t,1.45,.22,1.2,iceLamp,2)
    }
   }
  }
  if(atlas&&!water&&(!second||corridor!==3)){
   const spacing=sand?6:xlAlps?2.8:env==='ny'?7:16;
   for(let t=begin+rand()*2;t<end;t+=spacing*(.6+rand())){
    if((sand||xlAlps)&&Math.sin(.023*t+s*2)<-.61)continue;
    const layered=xlAlps||sand?3:1;
    for(let j=0;j<layered;j++){
     const X=s*(10.3+j*9+rand()*6),rock=sand||xlAlps&&j>0&&rand()>.57;
     let tall=rock?9+rand()*9+j*7:5+rand()*7+j*2;
     if(rock){
      const face2=rand()<.54,span=tall*(face2?1.22:1.59),c=.77+rand()*.37;
      const color=sand?[1.42*c,.86*c,.564*c]:[.77*c,.81*c,.94*c];
      plane(X+s*span*.29,t,-1.43,span*.7,tall,color,4,span*.42*s,1/3,face2?2/3:1/3)
     }else{
      let shade=.77+rand()*.8;
      plane(X,t,-.6,tall*.54,tall,[shade,shade*1.1,shade*1.15],4,rand()*.82,1/6,rand()<.5?0:1/6)
     }
    }
   }
  }
  for(let t=Math.ceil(begin/38)*38;t<end;t+=38){
   if(!night&&s>0&&!xlUrban)continue;
   let h=xlUrban?8.55:7.36,p=s*7.187;
   plane(p,t,-.15,.152,h+.15,deep);plane(p-s*.041,t-.031,0,.042,h,steel);
   plane(p-1.12*s,t,h-.142,2.38,.139,steel);
   plane(p-2.014*s,t,h-.23,1.02,.125,night?s>0?warm:ice:deep,night?2:0);
   if(night){plane(p-2.04*s,t-.09,h-.276,1.075,.113,white,2)}
  }
  for(let t=Math.ceil(begin/17)*17;t<end;t+=17){
   let delta=axisSlope(t+17)-axisSlope(t-18);
   if(delta*s<-.074){
    plane(7.18*s,t,.64,.09,1.06,steel);
    plane(7.18*s,t-.09,1.21,-s*.76,.737,[.87,.28,.064],7)
   }
  }
 }
 bake(kit)
}

function xlArchitecture(){
 // Keep the imported bridge, city blocks, harbour and scan at their real scale.
 const kit=xlKit;
 const urban=env==='ny'||env==='metro',port=env==='kow',cliff=env==='saba',valley=env==='river',curve=env==='arc';
 const span=urban?304:port?221:cliff?972:valley?314:180;
 const blocks=new T.Group();kit.add(blocks);
 const worldVertex=`attribute float lum;varying vec2 st;varying float value,dist;varying vec3 site,roadSpace;
 uniform float horizonSpan;uniform float mode;
 void main(){
  vec3 p=position;vec3 q=(modelMatrix*vec4(p,1.)).xyz;
  float t=-q.z;
  float amp=${xlAmp.toFixed(3)};float idx=${index.toFixed(1)};
  float b=amp*(sin(t*.0113+idx*.73)+.47*sin(t*.0171-idx)+.18*sin(t*.023+2.1*idx));
  float a=amp*(.0113*cos(t*.0113+idx*.73)+.008037*cos(t*.0171-idx)+.00414*cos(t*.023+2.1*idx));
  float x=q.x*inversesqrt(1.+a*a);
  vec3 world=vec3(b+x,q.y,-t+x*a);
  if(horizonSpan>0.){
    float nearEnd=min(t,horizonSpan-t);
    world.y-=max(0.,world.y+3.)*(1.-smoothstep(17.,94.,nearEnd));
  }
  // Geometry is in road space, rebase it in the same way as the player camera.
  vec4 v=viewMatrix*course*vec4(world,1.);
  roadSpace=world;site=p;dist=length(v.xyz);value=lum;st=uv;gl_Position=projectionMatrix*v;
 }`.replace('uniform float mode;','uniform mat4 course;');
 const worldFragment=`uniform float horizonSpan;varying vec2 st;varying float value,dist;varying vec3 site,roadSpace;uniform sampler2D paint;uniform float dark,cold,urban,interval;
 uniform vec3 mist;
 float hash(vec2 p){vec3 v=fract(vec3(p.xyx)*.1031);v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
 void main(){if(horizonSpan>0.&&(roadSpace.z>0.||-roadSpace.z>horizonSpan||roadSpace.y< -1.8))discard;if(-site.z>interval||site.z>0.)discard;
 // A long straight span from the source scan can otherwise cut across the inside of a bend.
 if(roadSpace.y<4.7){
  float arcT=-roadSpace.z;
  float phase=${index.toFixed(1)};
  float centerX=${xlAmp.toFixed(3)}*(sin(arcT*.0113+phase*.73)+.47*sin(arcT*.0171-phase)+.18*sin(arcT*.023+2.1*phase));
  if(abs(roadSpace.x-centerX)<7.45)discard;
 }
 vec4 a=texture2D(paint,st);if(a.a<.5)discard;
 vec3 c=a.rgb*(value*1.06);c=mix(c,vec3(.796,.843,.88),cold*.39);
 if(dark>.5){
  c*=vec3(.355,.438,.621);
  if(urban>.5&&site.y>3.){
   vec2 grid=vec2((site.x+site.z)*.385,site.y*.318);
   vec2 cell=fract(grid);float salt=hash(floor(grid));
   float win=step(.565,salt)*step(.15,cell.x)*step(cell.x,.82)*step(.216,cell.y)*step(cell.y,.791);
   c+=win*mix(vec3(.963,.598,.268),vec3(.361,.759,1.),step(.82,salt))*(.34+.59*fract(13.*salt));
  }
 }
 gl_FragColor=vec4(mix(c,mist,smoothstep(54.,223.,dist)),1.);}`;
 for(const group of [...kit.children]){
  if(group===blocks)continue;
  const parts=group.isMesh?[group]:group.children;
  for(const obj of parts){
   const geo=obj.geometry,attr=geo.attributes.position,kind=obj.userData.flag??obj.material.uniforms.kind.value;
   if(!attr||!geo.index||kind===4||kind===2||kind===3&&!curve)continue;
   let dst=[],side=[];
   for(let i=0;i<attr.count;i++){
    let x=attr.getX(i),y=attr.getY(i),t=-attr.getZ(i);
    if(port){x=10.6+Math.max(-1,x)*1.31;t=(t-4)*1.32;y=y*1.46-.6}
    if(cliff){x=-16+(x-27)*1.68;t=95+(t-151)*1.72;y=y*1.66+1.1}
    if(valley){let idx=Math.max(0,Math.min(path.length-1,Math.round(t)));x=x-path[idx][0];x=x*.74-14;y=y*.64-.9}
    if(curve){
     let best=1e7,x0=0,t0=0;
     for(let j=0;j<path.length;j+=2){const q=path[j],r=(q[0]-x)**2+(q[1]-t)**2;if(r<best){best=r;x0=q[0];t0=j}}
     t=t0;x=(x-x0>0?1:-1)*(7.9+Math.sqrt(best)*.77);y-=.55
    }
    side.push(x);attr.setXYZ(i,x,y,-t)
   }
   const a=geo.index.array;
   for(let i=0;i<a.length;i+=3){
    const u=a[i],v=a[i+1],w=a[i+2],l=side[u],r=side[v],x=side[w];
    let low=Math.min(attr.getY(u),attr.getY(v),attr.getY(w)),high=Math.max(attr.getY(u),attr.getY(v),attr.getY(w));
    if(low<4.7&&Math.max(attr.getZ(u),attr.getZ(v),attr.getZ(w))-Math.min(attr.getZ(u),attr.getZ(v),attr.getZ(w))>52&&Math.min(Math.abs(l),Math.abs(r),Math.abs(x))<14)continue;
    if(high<-.4||(!curve&&high<.23)||Math.max(attr.getZ(u),attr.getZ(v),attr.getZ(w))< -span||Math.min(attr.getZ(u),attr.getZ(v),attr.getZ(w))>0)continue;
    if(!(Math.min(l,r,x)>7.24||Math.max(l,r,x)<-7.24||urban&&low>5.12))continue;
    if(curve&&Math.max(l,r,x)-Math.min(l,r,x)>7)continue;
    dst.push(u,v,w)
   }
   if(!dst.length)continue;
   geo.setIndex(dst);
   const u=obj.material.uniforms;
   const mat=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:worldVertex,fragmentShader:worldFragment,uniforms:{...xlU,interval:{value:span},paint:u.base||u.paint,course:{value:road.matrixWorld}}});
   const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;
   let lo=Infinity,hi=-Infinity,near=1e5;
   for(const i of dst){lo=Math.min(lo,-attr.getZ(i));hi=Math.max(hi,-attr.getZ(i));near=Math.min(near,Math.abs(attr.getX(i)))}
   mesh.userData={min:Math.max(0,lo),max:Math.min(span,hi),x:near};blocks.add(mesh);
  }
 }
 for(let z=cliff?165:0,j=0;z<N+200;z+=span,j++){
  if(curve&&j%4!==0)continue;
  if(port&&j%5===3)continue;
  const block=blocks.clone();block.position.z=-z;block.scale.x=valley||curve?1:(j%3===1?-1:1);
  block.scale.y=urban?(env==='metro'?.91+.128*(j%4):1):port?1+.18*(j%3):1;
  block.userData={imported:true,start:z,end:z+(cliff?294:span)};xlChunks.push(block);
  S.add(block)
 }
}
function xlReady(atlas,imported){
 if(imported)xlArchitecture();
 path=[];xlSky();
 let tar=xlSurface(),kit=xlDetails(atlas);secondKit=[tar,kit,atlas];
 for(let t=-96;t<N+288;t+=96)xlRegion(t,t+96,tar,kit,atlas);
}

// Coachwork, glazing, lights, trim and wheels share a vertex stream and one draw call.
const {coachwork,convoyModel}=fleet19(T,S,xlU,night);
// Traffic uses race time, so pausing cannot move the pack or re-award a pass.
let flowRun=null,lastD=-1,chain=0,closeCalls=0,passes=0,hits=0,score=0,lastPass=-9,slowUntil=-1;
const flow=[],flags=[];
// tourAction: batched hard-surface props in road coordinates. Nose points to -Z.
// S4 timing sheets. A carrier has a dedicated pocket behind and ahead of it.
const card=full?[
 ['Школа полёта',75,3,0,0,6,1],
 ['Слалом в потоке',48,6,0,4,5,1],
 ['Ремонт на перевале',56,5,0,10,3,1],
 ['Встречный лёд',58,5,0,2,5,1.82],
 ['Портовые фуры',55,4,0,5,2,1],
 ['Каскад трамплинов',54,3,0,3,7,1.1],
 ['Снежный патруль',51,5,1,0,4,1.24],
 ['Погоня в ливень',50,5,2,4,5,1.15],
 ['Плотный поток',42,6,0,6,3,1.46],
 ['Финал под грозой',46,3,3,7,3,1.36]
][index]:null;if(season===5)card[0]=label;

// World-space slalom runs. A missed line only resets the current combo.
const gateRoutes=[
 [0,1,0,0,1,0], [1,0,1,0,-1,0], [0,-1,0,1,1,0], [-1,0,-1,0,1,0],
 [1,1,0,-1,0,0], [0,0,1,1,0,1], [1,0,-1,-1,0,1], [0,1,0,-1,0,1],
 [-1,0,1,0,1,0], [1,0,-1,0,-1,0]
];
let gates=[],streak=0,gateHits=0,lastGateD=-1,signal='',signalEnd=-1;
function makeGates(){
 const geometry=new T.BufferGeometry(),p=[],colors=[],idx=[];
 const rect=(x,y,z,w,h,d,a,c)=>{
   const n=p.length/3,cs=Math.cos(a),sn=Math.sin(a);
   for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    p.push(x+u*w*cs-v*d*sn,y+v*h,z+v*d*cs+u*w*sn);colors.push(...c)
   }
   idx.push(n,n+1,n+2,n,n+2,n+3)
 };
 for(const s of [-1,1]){
   rect(s*1.44,.82,0,.068,.82,0,0,[.04,.08,.11]);
   rect(s*1.44,1,-.01,.048,.58,0,0,[.06,1,.87]);
   rect(s*1.44,1,.02,.048,.58,0,0,[.06,1,.87]);
   for(let j=0;j<3;j++)rect(s*.46,.085,j*.76,.55,0,.113,s*.6,[.08,1,.95]);
   rect(s*1.36,.08,0,.039,0,1.8,0,[1,.83,.13])
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(p,3));geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.setIndex(idx);
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});
 const gap=[62,54,56,65,55,53,61,59,49,52][index];
 const pattern=gateRoutes[index],salt=Math.floor(Math.random()*pattern.length);
 for(let i=0,z=148;z<N-125;z+=gap+(++i%3===0?49:0)){
   const post=new T.Mesh(geometry,mat);post.visible=false;S.add(post);
   gates.push({z,x:pattern[(i+salt)%pattern.length]*3.62,post,used:false})
 }
}
function gatesAt(d,x,live){
 let ahead;
 for(const g of gates){
  const gap=g.z-d;
  g.post.visible=gap<132&&gap>-6&&!g.used;
  if(g.post.visible)positionItem(g.post,g.x,g.z,false);
  if(!live||g.used)continue;
  if(gap>0&&gap<60&&!ahead)ahead=g;
  if(gap<=0&&lastGateD>=0&&lastGateD<g.z){
   g.used=true;
   if(Math.abs(x-g.x)<1.36&&gap>-6){
    gateHits++;streak++;const burst=streak===3;const pts=burst?12:streak*2;
    reward(pts);if(burst){nitro(2);streak=0}
    signal=(burst?'СЕРИЯ!  ':'ВОРОТА  '+streak+'/3  ')+'+'+pts;signalEnd=raceTime+.86
   }else streak=0
  }
 }
 if(live){
  lastGateD=d;
  if(!callout&&raceTime<signalEnd)callout=signal;
  if(!callout&&ahead&&!chase&&!launch)callout='ВОРОТА '+(ahead.x>1?'↗':ahead.x< -1?'↖':'↑')+' '+Math.ceil(ahead.z-d)+' м'
 }
}

const fences=[],carriers=[];
let patrol,shards=[],boostEnd=-1,flightY=0,tilt=0,launch=null,jumps=0,escaped=0,alerts=0,broken=0,charge=0,boosts=0,chase=null,previousT=0,callout='',signalAt=0;
function clearAction(){
 streak=gateHits=0;lastGateD=-1;signalEnd=-1;for(const g of gates){g.used=false;g.post.visible=false}
 boostEnd=-1;flightY=tilt=jumps=escaped=alerts=broken=charge=boosts=previousT=0;launch=chase=null;callout='';
 for(const f of fences)f.burst=null;
 for(const f of carriers)f.taken=false
}
function lamp(o,x,y,z,w,col){
 const b=new T.Mesh(new T.BoxGeometry(w,.16,.12),new T.MeshBasicMaterial({color:col}));b.position.set(x,y,z);o.add(b);return b
}
function tourFlow(templates,rand){
 makeGates();
 const [,space,period,cops,count,cargo,contra]=card;const spacing=space*(season===1?1.16:1),every=season<4?Math.min(5,period):period;
 const truck=convoyModel('truck',0xdd4021),ramp=convoyModel('ramp',0xf95511);
 let id=0,rn=0;
 function insert(car,z,lane,v,props={}){
  const copy=car.clone();copy.visible=false;S.add(copy);const f={car:copy,z,lane,v,...props};flow.push(f);return f
 }
 const pick=()=>templates[Math.floor(rand()*templates.length)];
 const pace=4.2;
 for(let z=90;z<N*.87;id++){
  const lane=3.62*((id+index)%2),phase=rand()*6.28;
  if(id%every===(index===0||index===5?0:2)){
    const x=rn++%2?3.62:0;
    const f=insert(ramp,z,x,pace,{ramp:true});carriers.push(f);
    insert(pick(),z+20,x,pace,{payload:f});
    if(index===5||index===9)insert(pick(),z+26,x,pace,{payload:f});
    z+=Math.max(81,spacing);continue
  }
  const freight=id%cargo===1,duel=id%4===3||index===1&&id%3===1||index===8&&id%3===2;
  const base=insert(freight?truck:pick(),z,lane,pace,{truck:freight});
  if(duel){
    const car=insert(pick(),z,3.62-lane,pace,{race:phase});
    car.blink=lamp(car.car,lane?.76:-.76,.78,2.14,.32,0xffad17)
  }else if(!freight){
    base.shift=phase;base.blink=lamp(base.car,0,.79,2.14,.32,0xffa20a)
  }
  z+=spacing*(.91+rand()*.19)
 }
 const n=Math.ceil(plan.density*contra);
 for(let i=0;i<n;i++)insert(pick(),176+(i+rand()*.38)*N*1.69/n,-3.62,-10-index%4);
 if(count){
  const model=convoyModel('fence');
  for(let i=0;i<count;i++){
   const z=230+i*(N-410)/count,car=model.clone();S.add(car);
   const bits=Array.from({length:8},(_,j)=>{
    let o=new T.Mesh(new T.BoxGeometry(.53,.23,.12),new T.MeshBasicMaterial({color:j%2?0xff6814:0xfff2db}));S.add(o);return o
   });
   fences.push({z,car,bits})
  }
 }
 if(cops){
  const car=coachwork(0x112037,0);
  const red=lamp(car,-.37,1.51,0,.72,0xff2116),blue=lamp(car,.37,1.51,0,.72,0x269aff);
  for(let i of [-1,1]){const stripe=lamp(car,i*.937,.84,0,.035,0xfafafa);stripe.scale.set(1,3,21)}
  patrol={car,red,blue}
 }
}
function laneAt(f,t,z){
 let lane=f.lane;
 if(!full)return lane;
 if(f.shift!=null||f.race!=null){
   const duel=f.race!=null,a=.35*t+(duel?f.race:f.shift);
   const u=duel?Math.abs(Math.sin(a)):Math.sin(a),side=duel?-Math.sign(Math.sin(2*a)):Math.sign(Math.cos(a));
   const k=duel?ease((u-.68)/.31):ease((u+.47)/.94);
   const sign=side*(lane? -1:1);
   f.blink.position.x=.77*sign;
   f.blink.visible=(duel?u>.48:Math.abs(u)<.76)&&Math.sin(t*11)>0;
   lane=mix(lane,3.62-lane,k)
 }
 if(fences.length&&lane>0){
   for(const b of fences)if(Math.abs(z-b.z)<47)lane-=1.66*(lane/3.62)*ease((47-Math.abs(z-b.z))/27)
 }
 return lane
}
function reward(pts){
 score+=pts;gdFeatures._internal.F.run.score+=pts
}
function nitro(n){
 charge+=n;
 if(charge>=2){
   charge=0;boosts++;boostEnd=Math.max(raceTime,boostEnd)+2.4;boostEnd=Math.min(boostEnd,raceTime+4);
   gdFeatures.popup('НИТРО  ⚡','#72fff9','boost')
 }
}
function eventsAt(d,lat){
 const replay=window.tcReel?.shot,live=!replay&&started&&!paused&&mode==='play',t=raceTime;
 const dt=live?clamp((t-previousT)*8)/8:0;
 if(!replay)previousT=t;
 if(live){
  callout='';
  for(const f of carriers){
   const z=f.z+f.v*trafficTime,gap=z-d,x=laneAt(f,t,z);
   if(f.taken||z>N-112)continue;
   if(gap>0&&gap<84)callout='ТРАМПЛИН '+(x-lat>1?'↗':x-lat< -1?'↖':'↑')+' '+Math.ceil(gap)+' м';
   if(!launch&&gap<=0&&gap>-4&&d>lastD&&Math.abs(bike.vx/PX_PER_M)>7&&Math.abs(lat-x)<(window.tcFour?.96:1.24)){
     launch={f,dist:-gap,at:t,speed:Math.max(13,Math.abs(bike.vx/PX_PER_M)-f.v)};f.taken=true
   }
  }
  if(launch){
    const a=launch,q=d-a.f.z-a.f.v*trafficTime;
    a.dist=Math.max(q,a.dist+dt*10);
    if(a.dist<12){
     flightY=a.dist*2.75/12;tilt=.219*ease(a.dist/2);
     const x=laneAt(a.f,t,d);
     offset=mix(offset,x,clamp(dt*6));sideSpeed*=.68
    }else{
     if(a.air==null){a.air=t;a.v=5.3+clamp((a.speed-12)/17)*1.2}
     const u=t-a.air;flightY=Math.max(0,2.75+a.v*u-5.2*u*u);tilt=(.21-.28*u)*ease(flightY/1.2);
     if(!flightY){
       launch=null;signalAt=t;jumps++;reward(10);nitro(1);
       gdFeatures.popup('Перелёт  +10','#7fffee','flight')
     }
    }
  }
  if(patrol){
   if(!chase&&alerts<card[3]&&d>260+alerts*(N-680)/card[3]){
     alerts++;chase={start:d,lead:11,side:lat>0?-1:1,clock:t};
     gdFeatures.popup('Погоня! Удержи отрыв','#ffcb87','patrol')
   }
   if(chase){
    chase.lead+=dt*(Math.abs(bike.vx/PX_PER_M)-(index===6?17:19)+Math.sin(t)*1.5);
    if(chase.lead>47||d-chase.start>340||chase.lead<=0||d>N-88){
      if(chase.lead>0){escaped++;reward(15);gdFeatures.popup('Ушли от погони  +15','#88ffcd','escape')}
      else{slowUntil=t+.65;gdFeatures.popup('Патруль догнал','#ff794d','caught')}
      chase=null
    }
   }
  }
 }
 gatesAt(d,lat,live);
 const height=replay?.road?.[3]??flightY;
 for(const f of fences){
  const gap=f.z-d;
  if(live&&f.burst==null&&gap<1.2&&gap>-3&&lat>(window.tcFour?2.06:2.71)&&height<1.1&&d>lastD){
   f.burst=t;broken++;slowUntil=t+.37;chain=0;gdFeatures.popup('Ограждение · −скорость','#ff9679','break')
  }
  const age=f.burst==null?-1:t-f.burst;
  f.car.visible=age<0&&gap<133&&gap>-10;
  if(f.car.visible)positionItem(f.car,4.42,f.z,false);
  for(let j=0;j<f.bits.length;j++){
    const o=f.bits[j];o.visible=age>=0&&age<1.25;
    if(o.visible){
     positionItem(o,4.43+((j%4)-1.5)*(.55+age*2.38),f.z+age*(6+1.6*j),false);
     o.position.y+=Math.max(.1,.69+age*(3+j%5)-6*age*age);o.rotateZ(age*(4+j));o.rotateX(j+3*age)
    }
  }
 }
 if(patrol){
  const side=replay?replay.road?.[5]:chase?.side,lead=replay?replay.road?.[6]:chase?.lead;
  patrol.car.visible=!!side;
  if(side){
   const x=Math.min(4.61,Math.max(-4.61,lat+side*2.67));
   positionItem(patrol.car,x,d-1.45-clamp(lead/40)*3.4,false);
   const pulse=.5+.5*Math.sin(12*t);
   patrol.red.material.color.setRGB(1,.51*pulse,.47*pulse);
   patrol.blue.material.color.setRGB(.35*(1-pulse),.64*(1-pulse),1);
   patrol.red.scale.y=1+pulse;patrol.blue.scale.y=2-pulse
  }
 }
}
function raceBadge(){
 if(!full||!inStage()||paused||mode!=='play'||window.tcReel?.active)return;
 const left=boostEnd-raceTime;
 const activeRail=plan.loops.findIndex(p=>dNow()+A>p.a-28&&dNow()+A<p.b);const info=!steering(dNow())?(activeRail>=0?'ПЕТЛЯ  '+(activeRail+1)+' / '+plan.loops.length:''):callout||(launch?'ПОЛЁТ':chase?'ПОГОНЯ   '+Math.round(chase.lead)+' м':trafficTime<4?(second?'II · '+names21[corridor]:'I · '+card[0]):'');
 if(!steering(dNow())&&!info)return;const bar=left>0?'⚡ НИТРО  '+left.toFixed(1):'НИТРО   '+(charge?'◆ ◇':'◇ ◇');
 ctx.save();ctx.setTransform(DPR,0,0,DPR,0,0);
 const size=Math.min(14,Math.max(10,innerHeight*.027)),x=innerWidth-Math.max(16,innerWidth*.055),y=innerHeight*.225;
 ctx.textAlign='right';ctx.font='900 '+size+'px system-ui';ctx.lineWidth=4;ctx.lineJoin='round';ctx.strokeStyle='#080a12';
 for(const [s,c,dy]of [[bar,left>0?'#87fff9':'#fff',0],[info,chase?'#ffad80':'#ffda84',size*1.6]]){
   ctx.strokeText(s,x,y+dy);ctx.fillStyle=c;ctx.fillText(s,x,y+dy)
 }
 ctx.restore()
}
function resetFlow(){
 clearAction();flowRun=gdFeatures._internal.F.run;
 lastD=-1;chain=closeCalls=passes=hits=score=0;lastPass=-9;slowUntil=-1;
 for(const f of flow){f.decided=false;f.swerve=0;f.gap=Infinity}
}
function createFlow(){
 const palette=[0xfdad1e,0xca241e,0x1567b3,0xe9edef,0x327a80,0x88293b,0x273446,0x8e99ad,0xbfc5c4,0x262534,0xf15425],templates=[];
 for(let j=0;j<palette.length;j++){
  const car=coachwork(palette[j],j%6);car.visible=false;
  templates.push(car)
 }
 const add=(z,lane,v,j)=>{
  const car=templates[(j+index)%templates.length].clone();S.add(car);

  flow.push({car,z,lane,v})
 };
 const count=plan.density,laneW=3.62,runLength=full?N-130:N-175,lead=full?65:119;
 let seed=10427+index*1029+(full?0:season*4321);const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
 if(full)tourFlow(templates,rand);else{
 // Each lane travels at a fixed speed, so slower vehicles can never stack up.
 let lastLane=1;
 for(let j=0;j<count;j++){
  const u=(j+.12*rand())/count;
  let lane=(j===0?index%2:rand()<.65?1-lastLane:lastLane);lastLane=lane;
  const z=lead+(runLength*.76-46)*(u+.018*Math.sin(18.85*u+index*.6)-.018*Math.sin(index*.6));
  add(z,lane*laneW,lane?5.4:6.35,Math.floor(rand()*templates.length));
 }
 let incoming=Math.floor(count*.84);
 for(let j=0;j<incoming;j++)add((full?158:217)+(j+rand()*.46)*(runLength*1.62-142)/incoming,-laneW,-10-(index%4),Math.floor(rand()*templates.length));
 }
 // Checkerboard finish and split markers follow the same road tangent as the vehicles.
 for(const ratio of full?[.25,.5,.75,1]:[.5]){
  const gate=new T.Group(),dist=full?65+ratio*(N-130):N*.5,w=width+1.12;
  const box=(x,y,dx,dy,color)=>{
   const o=new T.Mesh(new T.BoxGeometry(dx,dy,.2),new T.MeshBasicMaterial({color}));o.position.set(x,y,0);gate.add(o)
  };
  for(const side of [-1,1])box(side*w,2.1,.19,5.8,0x142638);
  box(0,4.97,w*2+.24,1.05,0x142638);
  const board=document.createElement('canvas');board.width=1024;board.height=112;
  const p=board.getContext('2d');p.fillStyle=ratio===1?'#ff6a0c':'#1564a2';p.fillRect(0,0,1024,112);
  for(let side of [0,800])for(let y=0;y<4;y++)for(let x=0;x<8;x++){p.fillStyle=(x+y)%2?'#fff':'#11192b';p.fillRect(side+28*x,28*y,28,28)}
  p.font='italic 900 74px Arial';p.fillStyle='#fff';p.textAlign='center';p.fillText(ratio===1?'В ГОРЫ':(ratio===.25?'¼':ratio===.5?'½':'¾')+'  /  '+Math.round((full?def.len:N)*ratio)+' М',512,83);
  const tex=new T.CanvasTexture(board);tex.encoding=T.sRGBEncoding;
  const face=new T.Mesh(new T.PlaneGeometry(w*2,.93),new T.MeshBasicMaterial({map:tex}));face.position.set(0,4.96,.12);gate.add(face);
  if(full){for(const child of gate.children)if(child.position.y>4)child.position.y+=3.1;else{child.scale.y=1.57;child.position.y+=1.55}}S.add(gate);flags.push({gate,dist})
 }
 resetFlow()
}
function positionItem(car,x,z,reverse){
 if(path){
  car.position.copy(loc(z,x)).applyMatrix4(road.matrixWorld);
  car.rotation.order='YXZ';car.rotation.y=road.rotation.y-angleAt(z+startOffset);
  car.rotation.x=Math.atan2(point(z+startOffset+1).y-point(z+startOffset-1).y,2)
 }else{car.position.set(x,0,-z);car.rotation.set(0,0,0)}
 if(reverse)car.rotateY(Math.PI)
}
function highwayTraffic(d,lat){
 if(full&&(d<55||d>N-55)){for(const g of gates)g.post.visible=false;for(const f of flow)f.car.visible=false;for(const f of flags)f.gate.visible=false;for(const f of fences){f.car.visible=false;for(const b of f.bits)b.visible=false}if(patrol)patrol.car.visible=false;return}if(!flow.length){if(!full&&d>N-14)return;createFlow()}
 if(!window.tcReel?.shot&&!raceTime&&lastD>0)resetFlow();
 for(const {gate,dist} of flags){gate.visible=dist-d<180&&dist-d>-10;if(gate.visible)positionItem(gate,0,dist,false)}
 for(const f of flow){
  const z=f.z+trafficTime*f.v+(f.race!=null?13*Math.sin(.35*raceTime+f.race):0),delta=z-d,car=f.car;
  car.visible=delta<151&&delta>-14&&(full?z<N-62&&z>55:z<N-69&&z>60&&d>54&&d<N-55);
  if(!car.visible)continue;
  if((f.ramp||f.payload)&&(f.payload||f).z+f.v*trafficTime>N-112&&!f.taken&&!f.payload?.taken){car.visible=false;continue}
  const lane=laneAt(f,raceTime,z),gap=Math.abs(lat-lane),limit=(window.tcFour?1.84:1.18)+(f.truck?.36:0);
  if(f.ramp){positionItem(car,lane,z,false);continue}
  if(!window.tcReel?.shot&&(!full||(!launch&&flightY<=0))&&(full||d>72&&d<N-86)&&!f.decided&&delta<(f.truck?7:5)&&delta>(full?-4:-2)&&d>lastD&&started&&mode==='play'&&!paused){
   f.gap=Math.min(f.gap,gap);
   const hit=gap<limit&&delta<(f.truck?6.7:4.3);
   if(hit||delta<.45){
    f.decided=true;
    if(hit){
     hits++;chain=0;slowUntil=raceTime+.88;
     f.swerve=(lat>lane?-1:1)*(limit+.55);
     gdFeatures.popup('Контакт · −скорость','#ff6b6b','contact')
    }else{
     const near=f.gap<limit+.95;
     if(f.v>0)passes++;
     if(near){closeCalls++;if(full)nitro(f.v<0?2:1)}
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
  const x=lane+f.swerve*ease(((f.truck?8:5)-delta)/3);
  positionItem(car,x,z,f.v<0)
 }
 if(!window.tcReel?.shot)lastD=d
}

const shade=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0x080e18,transparent:true,opacity:.39}));
shade.scale.set(.39,1.04,1);S.add(shade);

const city=new T.PerspectiveCamera(50,2,.15,670),riderView=new T.PerspectiveCamera(50,2,.15,670);
const roadToGame=new T.Matrix4(),bikeToGame=new T.Matrix4(),temp=new T.Matrix4();
let signs;
// A fixed rail guides wheel contact. Longitudinal position is arc length, not horizontal position.
const rings=[],markers=[];
function arch(l){
 const root=new T.Group(),r=l.r;
 const pos=[],col=[],idx=[];
 function panel(a,b,u,v,z,c){
  const k=pos.length/3,color=new T.Color(c);
  for(const [s,t] of [[a,u],[a,v],[b,v],[b,u]]){
   pos.push(Math.sin(s)*t,r-Math.cos(s)*t,z);
   const f=.85+.15*Math.cos(s+.65);
   col.push(color.r*f,color.g*f,color.b*f)
  }
  idx.push(k,k+1,k+2,k,k+2,k+3)
 }
 const accent=season===5?plan.light:[0xff4a20,0xffb12c,0x00e2ff][index%3];
 for(let j=0;j<144;j++){
  const a=j*Math.PI/72,b=(j+1)*Math.PI/72;
  panel(a,b,r,r+.39,-.75,0x171d24);
  panel(a,b,r,r+.065,-.73,0xffefc7);
  panel(a,b,r+.3,r+.38,-.72,accent);
  panel(a,b,r+.89,r+.97,-.77,0x222d38);
  if(j%3===0){
   panel(a,b+.035,r+.06,r+.21,-.7,accent);
   panel(a,a+.01,r+.35,r+.95,-.8,0x323942)
  }
  const d=pos.length/3;
  for(const [s,t]of[[a,r+.35],[a+.012,r+.35],[b+.064,r+.91],[b+.053,r+.91]]){
   pos.push(t*Math.sin(s),r-t*Math.cos(s),-.79);col.push(.082,.086,.1)
  }idx.push(d,d+1,d+2,d,d+2,d+3)
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(idx);
 root.add(new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})));
 if(season===5&&facadeTexture){
   const points=[],uv=[],indices=[];
   for(let j=0;j<144;j++){
     const n=points.length/3;
     for(const [p,t] of [[j,r+.37],[j+1,r+.37],[j+1,r+.065],[j,r+.065]]){
       const a=p*Math.PI/72;points.push(t*Math.sin(a),r-t*Math.cos(a),-.716);
       uv.push((j%9+(p-j))*.11+.004,t>r+.2?.68:.986)
     }
     indices.push(n,n+1,n+2,n,n+2,n+3)
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);
   root.add(new T.Mesh(g,new T.MeshBasicMaterial({map:facadeTexture,side:T.DoubleSide,toneMapped:false})))
 }
 for(let side of [-1,1]){
  const foot=new T.Mesh(new T.BoxGeometry(.23,r*.99,.39),new T.MeshBasicMaterial({color:0x302d2b}));foot.position.set(side*r*.96,r*.39,-1.12);foot.rotation.z=-side*.24;root.add(foot);
  const cap=new T.Mesh(new T.BoxGeometry(1.8,.58,.77),new T.MeshBasicMaterial({color:accent}));cap.position.set(side*r*.87,.1,-1.13);root.add(cap)
 }
 return root
}
if(full){
 for(const l of plan.loops)rings.push(arch(l));
 for(const k of plan.kickers){
  const strip=new T.Group();
  for(let j=0;j<6;j++){
   const u=.54+.075*j,dx=2*k.h*u/k.w;
   const o=new T.Mesh(new T.BoxGeometry(1.16,.16,.3),new T.MeshBasicMaterial({color:j%2?0xff531c:0xffefbc}));o.position.set(k.a+k.w*u,k.h*u*u+.03,-.47);o.rotation.z=Math.atan(dx);strip.add(o)
  }
  markers.push(strip)
 }
}
function railView(x){
 if(!full)return null;
 const aspect=typeof innerWidth==='number'?innerWidth/Math.max(1,innerHeight):2.1;
 let best=null;
 for(let i=0;i<plan.loops.length;i++){
  const l=plan.loops[i],center=Math.max(l.a,Math.min(l.b,x)),dist=x-center;
  if(best&&Math.abs(dist)>=Math.abs(best.dist))continue;
  const a=(center-l.a)/l.r,h=l.r*(1-Math.cos(a)),k=ease((40-Math.abs(dist))/36);
  if(k>0)best={l,center,a,h,k,dist,zoom:season===5?1+k*.24:1+k*(Math.min(3.9,Math.max(2,(l.r*2+5)*aspect/16.6))-1)}
 }
 for(const j of plan.kickers){
   const u=x-j.a,w=ease((u+20)/38)*ease((j.w+155-u)/42);
   if(season===5)continue;   if(w>.001&&(!best||best.zoom<1+w*1.02))best={zoom:1+w*1.02,jump:true}
 }
 return best
}
function showRail(scene,terrain,view,x,focus){
 const moved=[],extras=[];
 const attach=o=>{scene.add(o);extras.push(o)};
 const l=focus?.l,theta=l?focus.a:0;
 const activeLoop=l&&x>=l.a&&x<=l.b;
 try{
  for(let i=0;i<plan.loops.length;i++){
   const p=plan.loops[i],c=Math.max(p.a,Math.min(p.b,x));
   if(Math.abs(c-x)>62)continue;
   rings[i].position.x=c;attach(rings[i])
  }
  for(let i=0;i<markers.length;i++)if(Math.abs(x-plan.kickers[i].a)<80)attach(markers[i]);
  if(activeLoop){
   const pivot=new T.Matrix4().makeTranslation(x+l.r*Math.sin(theta),focus.h,0);
   pivot.multiply(new T.Matrix4().makeRotationZ(theta));pivot.multiply(new T.Matrix4().makeTranslation(-x,0,0));
   for(const o of scene.children){
     if(!o.visible||o===terrain||o.userData.arcRiders||extras.includes(o)||o.isLight||o.isCamera)continue;
     if(o.matrixAutoUpdate)o.updateMatrix();
     moved.push([o,o.matrix.clone(),o.matrixAutoUpdate]);o.matrixAutoUpdate=false;o.matrix.premultiply(pivot);o.matrixWorldNeedsUpdate=true
   }
  }
  const bg=terrain.children.find(m=>m.renderOrder===-2100&&m.visible);
  if(bg&&l){bg.position.x=mix(bg.position.x,view.position.x,l===focus.l?focus.k:0)}
  return ()=>{for(const [o,m,auto] of moved){o.matrix.copy(m);o.matrixAutoUpdate=auto;o.matrixWorldNeedsUpdate=true}for(const o of extras)scene.remove(o)}
 }catch(err){for(const o of extras)scene.remove(o);throw err}
}
function helmetRoad(args,d,shared){

 const a=args.camera.aspect,r=args.renderer,edge=Math.min(d,N-d);
 const k=ease((d-26)/29)*ease((N-26-d)/29),travel=offset*k;
 positionRoad(Math.max(0,d));
 const ground=wheelAt(travel,d),pitch=Math.atan2(wheelAt(travel,d+.64)-wheelAt(travel,d-.64),1.28);
 if(full&&d>=55&&d<N-55){if(!flow.length)createFlow();eventsAt(d,travel)}
 const jump=full?flightY:0,nose=full?tilt:0,v=Math.abs(bike.vx/PX_PER_M);
 city.aspect=a;city.near=.06;city.far=750;city.fov=Math.max(46,Math.min(69,100/a))+12*Math.tanh(v/20)+(full&&boostEnd>raceTime?4:0);city.updateProjectionMatrix();
 const seat=window.tcFour==='quad'?1.69:window.tcFour==='buggy'?1.43:window.gdRC?.current?.()==='unicycle'?1.315:1.37;
 city.position.set(travel,ground+seat+jump,-d);
 city.rotation.order='YXZ';city.rotation.set(pitch-.086+nose*.52,physicalSteer()?-bearing*.55*k:-sideSpeed*.015,physicalSteer()?-bank*.31*k:-sideSpeed*.017,'YXZ');city.updateMatrixWorld(true);
 const weight=1-ease(edge/25),onRoad=d>=0&&d<N;
 if(shared){
   city.near=shared.near;city.far=shared.far;city.fov=mix(city.fov,shared.fov,weight);
   city.position.y=mix(city.position.y,shared.position.y-Y,weight);
   // Express the visor in the tangent frame at the pavement seam, including earlier loop offsets.
   const exit=d>N/2,edgeT=exit?N:0;
   const edgeZ=-A-edgeT+(plan.loops||[]).reduce((v,l)=>v+(l.b<=A+edgeT?l.b-l.a:0),0);
   if(!exit)city.position.z=mix(-d,shared.position.z-edgeZ,weight);
   city.rotation.x=mix(city.rotation.x,shared.rotation.x,weight);
   city.updateProjectionMatrix();city.updateMatrixWorld(true);
   shared.aspect=city.aspect;shared.fov=city.fov;shared.position.x=travel;shared.position.y=Y+city.position.y;
   const pivot=point(edgeT).applyMatrix4(road.matrixWorld),yaw=road.rotation.y-angleAt(edgeT);
   const local=city.position.clone().sub(pivot).applyAxisAngle(up,-yaw);
   shared.position.set(local.x,Y+city.position.y,edgeZ+local.z);
   shared.quaternion.setFromAxisAngle(up,-yaw).multiply(city.quaternion);shared.updateProjectionMatrix();shared.updateMatrixWorld(true);
 }
 sky.position.copy(city.position);shade.visible=false;highwayTraffic(d,travel);if(onRoad)flight(d,ground,1);else birds();
 $('flare95').style.opacity=0;const draw=()=>r.render(S,city);if(onRoad&&window.tcArcade?.visor)window.tcArcade.visor(S,draw,null,{A,N,position:positionItem});else draw();
 if(shared)return {turn:barInput(),nose,weight,onRoad,haze:new T.Color(...xlHaze),mix:d<N/2?1-ease((d+54)/98):ease((d-N+185)/163)};
 window.tcWeather.camera(city,1,true);
 window.tcHelmet.dash(args,barInput(),nose);
 return true
}
let roofLayer,roofBackdrop,roofOrigin;
function skyline(scene,view,ground,x){
 if(!roofBackdrop)roofBackdrop=roofSky(T,plan);
 const origin=Math.floor(x/96)*96;
 if(!roofLayer||roofOrigin!==origin){
   roofLayer?.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});
   roofOrigin=origin;roofLayer=roofCity(T,plan,origin-100,origin+220,ground,false)
 }
 const traveled=plan.loops.reduce((s,l)=>s+Math.max(0,Math.min(x,l.b)-l.a),0);
 roofLayer.position.x=traveled;
  const w=view.right-view.left,h=view.top-view.bottom;
  const map=roofBackdrop.material.map;
  if(roofViews.has(plan)){
    const span=Math.max(w,4.72*h);
    roofBackdrop.scale.set(span,span/4.61,1);
    const origin=[.22,.28,.04,.18,.15,.017,.25,.42,.35,.25][index];
    map.offset.x=origin+(x-traveled)*.00146;
    if(index===9)map.offset.y=(x>A+N?0:1)/3+.008;
  }else{roofBackdrop.scale.set(Math.max(w,h*2),Math.max(w/2,h),1);map.offset.x=(x-traveled)*.0019}
  roofBackdrop.position.set(view.position.x,view.position.y,-40);


 scene.add(roofBackdrop,roofLayer);
 return ()=>scene.remove(roofBackdrop,roofLayer)
}
function renderStage(args,scene,view,d,shift){
 const r=args.renderer,terrain=scene.children[scene.children.length-1];
 const vx=view.position.x,cx=args.camLook.x+args.camera.position.x-args.camPos.x;
 const a=args.camera.aspect, h=view.top-view.bottom, nearGate=Math.min(d,N-d);
 const onRoad=nearGate>=-21;
 const travel=offset*ease((d-26)/29)*ease((N-26-d)/29);
 const orbit=ease((d-26)/29)*ease((N-26-d)/29);
 const shot=window.tcReel?.shot;
 const bend=orbit*(Math.PI/2+(shot?(shot.angle?.63:-.49)*(1+.25*shot.push)+.32*(shot.photo?.x||0):0));
 const now=performance.now();
 if(fromRear!==(orbit>.5)){fromRear=orbit>.5;flash=now}
 $('flare95').style.opacity=flash>=0&&now-flash<75?.125*Math.sin(Math.PI*(now-flash)/75):0;
 if(!signs)signs=[roadSigns(false),roadSigns(true)];
 const sign=d<N/2?signs[0]:signs[1];
 if(nearGate>-17&&nearGate<26)scene.add(sign);
 if(season!==5)shore(terrain);
 valleyWeight.value=1-ease((nearGate-8)/16);
 const pos=terrain.position.clone(),wasVisible=terrain.visible;
 const auto=r.autoClear,background=scene.background;
 try{
  if(!onRoad){
   view.position.x=cx;terrain.position.x=shift;
   if(season===5)terrain.visible=false;
   const undo=plan.full?showRail(scene,terrain,view,d+A,railView(d+A)):null;
   const clear=season===5?skyline(scene,view,args.ground,d+A):null;
   try{r.render(scene,view);window.tcWeather.camera(view)}finally{clear?.();undo?.()}return
  }
  terrain.visible=season!==5&&nearGate<25;terrain.position.x=shift;view.position.x=cx;
  positionRoad(d);
  const ground=wheelAt(travel,d),pitch=Math.atan2(wheelAt(travel,d+.64)-wheelAt(travel,d-.64),1.28);
  if(full&&d>=55&&d<N-55){if(!flow.length)createFlow();eventsAt(d,travel)}
  const jump=full?(shot?.road?.[3]??flightY):0,nose=full?(shot?.road?.[4]??tilt):0;
  const thrust=full?(shot?.road?.[7]??clamp((boostEnd-raceTime)*2)):0;
  const v=Math.abs(bike.vx/PX_PER_M);
  const lift=ease((nearGate-10)/14);
  const radius=7.05+orbit*(.53+v*.019)+.46*thrust+.17*jump;
  const targetX=mix(cx-A,d+1.55,orbit),targetY=mix(view.position.y-Y,1.03+pitch*1.5,orbit);
  const raise=mix(targetY+1.17,shot?Math.max(.85,(shot.angle?3.65:1.52)+(shot.photo?.y||0)):2.25+orbit*.8,lift);
  city.aspect=a;city.near=Math.max(.16,radius-6.45);city.far=750;
  city.fov=2*Math.atan(mix(h,shot?(5.9-shot.push*.85)/(shot?.photo?.z||1):7.3+v*.02+.43*jump+.81*thrust-2.1*(window.tcArrival||0),orbit)*.5/radius)*180/Math.PI;
  city.updateProjectionMatrix();
  city.position.set(travel*.86+Math.cos(bend)*radius,ground+raise+jump*.92,-targetX+Math.sin(bend)*radius);
  city.lookAt(travel*.86,ground+targetY+jump*.69,-targetX);
  city.updateMatrixWorld(true);
  sky.position.copy(city.position);
  highwayTraffic(d,travel);flight(d,ground,orbit);
  shade.visible=nearGate>0;shade.material.opacity=.39/(1+jump)*ease(nearGate/1.8);shade.position.set(travel+.05,ground+.024,-d);shade.rotation.x=-Math.PI/2+pitch;
  r.render(S,city);
  r.autoClear=false;r.clearDepth();scene.background=null;
  if(nearGate<24){r.render(scene,view);window.tcWeather.camera(view,0,d>=0&&d<N);return}
  // Same rig and wheels in both passes. Move the viewpoint into the original physics coordinate system.
  roadToGame.makeTranslation(A+d,Y,0);
  roadToGame.multiply(temp.makeRotationX(-(physicalSteer()?bank:sideSpeed*.05)*orbit));
  roadToGame.multiply(temp.makeRotationZ(-pitch-nose));
  roadToGame.multiply(temp.makeRotationY(-Math.PI/2+(physicalSteer()?bearing:Math.atan2(sideSpeed,v+1))*orbit));
  roadToGame.multiply(temp.makeTranslation(-travel,-ground-jump,d));
  bikeToGame.multiplyMatrices(roadToGame,city.matrixWorld);
  riderView.copy(city);bikeToGame.decompose(riderView.position,riderView.quaternion,riderView.scale);
  riderView.updateMatrixWorld(true);
  if(!window.tcReel?.shot)window.tcArcade?.highway(roadToGame,A,N,wheelAt,d,orbit,travel);
  r.render(scene,riderView);window.tcWeather.camera(riderView,orbit,true);
 }finally{
  terrain.visible=wasVisible;terrain.position.copy(pos);view.position.x=vx;
  if(sign?.parent)scene.remove(sign);
  r.autoClear=auto;scene.background=background;
 }
}
function render(args){
 if(!inStage()||mode==='menu')return master(args);
 if(!ready)return true;
 const shot=window.tcReel?.shot,oldLeg=second;leg(bike.x/PX_PER_M,shot);const d=dNow(),saved=shot?[offset,sideSpeed,trafficTime,fromRear,flash,flyStart,flyId,bearing,fork,bank]:null;
 if(shot){if(shot.road){[offset,sideSpeed,trafficTime]=shot.road;if(physicalSteer())[bearing,fork,bank]=shot.road.slice(-3)}}else laneUpdate(d);
 if(window.tcHelmet.on()){
  if(d>=0&&d<N&&(simple||d>=45&&d<N-190))return helmetRoad(args,d);
  if(!simple&&d>=-202&&d<N){
    const edgeX=d<0?A+d:d<N/2?A:A+N;
    window.tcHelmet.hills({...args,plan:second?secondView:plan,edgeX,cityPass:view=>helmetRoad(args,d,view)});return true
  }
  $('flare95').style.opacity=0;window.tcHelmet.hills({...args,plan:second?secondView:plan});return true
 }
 city.rotation.order='XYZ';
 const extension=!plan.full&&A+d>=def.tourStart;const shift=plan.full||extension||d<N/2?0:N;
 const camLook=args.camLook.clone();
 camLook.x=camLook.x-shift;
 if(!plan.full&&!extension&&d>=0&&d<N)camLook.x=A+Math.max(-10,Math.min(10,camLook.x-A));
 const ground=x=>args.ground(x+shift);
 const focus=railView(A+d);
 window.tcZoomRail=focus?.zoom||1;
 if(season===5&&!shot){
   // A follow shot through the loop, with the same point of contact as showRail().
   const f=focus?.l?focus:null,theta=f?.a||0,blend=f?.k||0;
   const near=ease((Math.max(-d,d-N)-24)/32);
   window.tcZoomRail=mix(1,.87+.19*blend,near);
   const dx=f?f.l.r*Math.sin(theta):0;
   camLook.x=mix(camLook.x,A+d+dx+1.83*(1-blend)+.64*blend*Math.cos(theta),near);
   const y=-bike.y/PX_PER_M;
   camLook.y=mix(camLook.y,y+.34+blend*((f?.h||0)-y*(1-Math.cos(theta))),near);
 }else
 if(focus?.l){
  const k=focus.k;
  camLook.x=mix(camLook.x,A+d+(shot?.photo?.x||0),k);
  camLook.y=mix(camLook.y,focus.l.r-.61+(shot?.photo?.y||0),k)
 }else if(focus?.jump){
   camLook.x=mix(camLook.x,A+d+5,(focus.zoom-1)*.66);
   camLook.y=mix(camLook.y,-bike.y/PX_PER_M+.24,(focus.zoom-1)*.86)
 }
 try{return master({...args,extension,camLook,ground,renderer:{capabilities:args.renderer.capabilities,render:(scene,view)=>renderStage(args,scene,view,d,shift)}})}
 finally{window.tcZoomRail=1;if(shot&&oldLeg!==second){second=oldLeg;A=second?plan.B:plan.A;Y=second?0:plan.Y}if(saved)[offset,sideSpeed,trafficTime,fromRear,flash,flyStart,flyId,bearing,fork,bank]=saved}
};


// An offline link stays rideable without large downloads or a second game loop.
function plainRoad(){
 simple=true;path=null;road.clear();for(const c of xlChunks)c.visible=false;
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
 roofLayer?.traverse(collect);roofBackdrop?.traverse(collect);S.traverse(collect);assets.delete(facadeTexture);for(const o of [...rings,...markers])o.traverse(collect);if(signs)signs.forEach(g=>g.traverse(collect));
  if(roofViews.has(plan)){assets.add(roofViews.get(plan));roofViews.delete(plan)}
 for(const a of assets)a.dispose?.()
}
async function prepare(){
 xlKit.visible=false;S.add(xlKit);
  let asphaltTimer,atlasTimer,imported=true;
  let plants=new Promise(ok=>{
   atlasTimer=setTimeout(()=>ok(null),8000);
   new T.TextureLoader().load('./alpine.webp',t=>{clearTimeout(atlasTimer);if(cancelled)t.dispose();ok(cancelled?null:t)},undefined,()=>ok(null))
  });
  try{
   await Promise.race([env==='ny'?installRoute():routes(),new Promise((_,fail)=>{asphaltTimer=setTimeout(()=>fail(Error('3D timeout')),14500)})])
  }catch(e){imported=false;for(const stop of [...cancelJobs])stop();console.warn('Road scenery',e.message)}
  finally{clearTimeout(asphaltTimer)}
  let [atlas]=await Promise.all([plants,roofReady]);clearTimeout(atlasTimer);if(cancelled){atlas?.dispose();roofViews.get(plan)?.dispose();roofViews.delete(plan);return}
  try{xlReady(atlas,imported)}
  catch(e){console.error('Highway scenery',e);plainRoad()}
  ready=true
}
const roofReady=season===5?roofMaterials(T,plan):null;const task=prepare();
return {get flying(){return launch?.air!=null&&flightY>0},fmxCredit(n){score+=n},get nitro(){return full&&raceTime<boostEnd},get jumping(){return !!launch},snapshot:()=>{const values=full?[offset,sideSpeed,trafficTime,flightY,tilt,chase?.side||0,chase?.lead||0,clamp((boostEnd-raceTime)*2),raceTime-signalAt<.15&&jumps?1:0]:[offset,sideSpeed,trafficTime];if(physicalSteer())values.push(bearing,fork,bank);return values},get stats(){if(plan.action)return roadStats();return full||(dNow()>24&&dNow()<N-24)?{passes,hits,score,closeCalls,...(full?{jumps,boosts,broken,escaped,gateHits}:{} )}:null},get slowed(){return raceTime>0&&raceTime<slowUntil},plan,render,readSteering,drawSteering,release,task,get ready(){return ready},get fallback(){return simple}}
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
window.firstGasMaster=args=>{
 const stage=active&&active.plan===currentPlan();
 try{
   if(window.tcHelmet.on()&&(!stage||active.ready))args.vista=window.tcVista?.();
   if(stage)return active.render(args);
   if(window.tcHelmet.on()){window.tcHelmet.hills(args);return true}
   return master(args)
 }catch(error){
   if(!window.tcHelmet.on())throw error;
   window.tcHelmet.toggle();console.error('Helmet view',error);return master(args)
 }
};
window.readInput=()=>active?active.readSteering():read();
window.draw=function(){draw();active?.drawSteering()};
window.tcRoads={version:'3.6',get flying(){return !!active?.flying},fmxCredit:n=>active?.fmxCredit(n),snapshot:()=>active?.snapshot(),get stats(){return active?.stats},get arcadePlan(){return currentPlan()},get route(){return currentPlan()?.label},get ready(){return !!active?.ready}};
if(mode==='menu'&&currentPlan()){gdSim=null;gdCur=null;gdLevelKey='';loadLevel(lvl)}
})();