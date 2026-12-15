// Tilt Crest • 30 campaign road transitions and ten complete Highway races.
(()=>{
'use strict';
if(!window.THREE||!window.firstGasMaster||!window.gdRC||!window.TCPhysics||window.tcRoads)return;

const steerTrial=new URLSearchParams(window.location?.search||'').get('steer')==='1';
window.tcHelmet=(()=>{
 const T=window.THREE,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),tau=Math.PI*2;
 let enabled=false,inside=true;const roof=()=>mode!=='menu'&&LEVELS[lvl]?.highway?.roofOnly;
 try{enabled=localStorage.getItem('tc:helmet')==='1'}catch{}
 if(new URLSearchParams(window.location?.search||'').get('view')==='fp')enabled=true;
 let slope=0,last=0,view=null,rig=null,terrain=null,anchor=0,ref,theme,section=null;
 const on=()=>(roof()?inside:enabled)&&mode==='play'&&!window.tcReel?.shot&&!window.tcReel?.active;
 function toggle(){if(roof()){inside=!inside;return}enabled=!enabled;last=0;try{localStorage.setItem('tc:helmet',enabled?'1':'0')}catch{}}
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
  // Foreground boots pass above the bars on the V and pike.
  const boots=[-1,1].map(side=>{
    const g=new T.Group();deck.add(g);g.visible=false;
    const leg=tube(g,carbon,[0,-.04,.02],[0,-.32,.41],.062);
    tube(g,gloves,[0,-.03,.01],[0,-.2,.21],.071);
    for(const h of [.05,.11,.17])tube(g,trim,[0,-h,h],[0,-h-.019,h+.019],.073);
    add(g,sphere,carbon,0,.034,0).scale.set(.066,.128,.079);
    add(g,sphere,gloves,0,.102,.012).scale.set(.065,.064,.064);
    box(g,grip,0,.041,-.067,.124,.221,.025);
    return g
  });
  function draw(speed,args,steer,air){
   const fmx=window.tcFMX?.pose,release=[1,4,7,11,15,17,19,20,21].includes(fmx?.id)?fmx.v:0;
   for(let j=0;j<2;j++){
     const b=boots[j],s=j?1:-1;
     b.visible=fmx?.id===16||fmx?.id===18||fmx?.id===22;
     if(!b.visible)continue;
     const v=fmx.v,split=fmx.id===16,hook=fmx.id===22;
     const dx=split?.54:hook?.28:.12;
     b.position.set(s*(dx+.16*(1-v)),(hook?.03:split?.49:.40)*v-.47*(1-v),.05+.14*(1-v));
     b.rotation.set(-.07,0,-s*(split?.67:.09)*v)
   }
   for(const o of bars.children)if(o.userData.handSide){
     const amount=(fmx?.id===15&&o.userData.handSide<0||fmx?.id===21&&o.userData.handSide>0)?0:release;
     const rear=[17,20,21].includes(fmx?.id);o.position.set(o.userData.handSide*(rear?-.22:.35)*amount,(rear?-.19:.24)*amount,(rear?.29:.115)*amount)
   }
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
   if(window.tcFMX?.pose){
     const f=window.tcFMX?.pose,i=f?.id||0,v=f?.v||0,t=v*Math.sin((f?.u||0)*tau);
     deck.position.z-=[0,.065,.085,.26,.39,.15,.19,.16,.15,.27,.09,.33,.13,.17,.12,.37,.13,.49,.095,.48,.41,.29,.12][i]*v;
     deck.position.y-=[0,.028,.06,.043,.033,.046,.11,.075,.054,.044,.079,.09,.043,.09,.04,.056,.07,.048,.087,.09,.013,.05,.06][i]*v;
     deck.position.x+=[0,.01,-.04,.02,-.06,.13,.01,.03,-.058,.122,.17,.02,-.14,.01,0,.085,.012,-.04,0,.01,.015,-.24,.01][i]*([5,9].includes(i)?t:v);
     deck.rotation.x+=[0,.04,.12,-.09,-.12,.18,.36,.23,-.16,.15,.08,.13,-.04,-.15,.31,-.08,.14,-.17,.22,-.19,-.22,-.07,.29][i]*v;
     deck.rotation.z+=i===5?.23*t:i===9?-.21*t:i===10?.18*v:i===12?-.15*v:i===21?.34*v:.058*v
   }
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
  const art=ridgeLandmarks(T,a.plan,a.ground,true,t=>sample(a,t).z,start,end);if(art){s.add(art);s.userData.marks98=art}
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
  view.aspect=a.camera.aspect;view.fov=eye.fov-5.4*(window.tcLens||0);view.updateProjectionMatrix();
  view.position.set(0,p.y+h*Math.cos(p.angle),p.z+h*Math.sin(p.angle)-(p.loop?0:eye.reach));
  const fmxTilt=Math.atan2(Math.sin(body),Math.cos(body));
  view.rotation.set(p.loop?p.angle+.34:slope+(contact?0:fmxTilt*clamp((Math.abs(fmxTilt)-.64)/1.24,0,1)),0,0);
  const link=a.cityPass?.(view);
  terrain.fog.color.setHex(a.theme==='night'?0x142038:0xbcd3de);
  if(link?.haze)terrain.fog.color.lerp(link.haze,1-link.mix);
  if(pano){pano.material.opacity=link?.mix??1;pano.position.copy(view.position);pano.rotation.y=.08*Math.sin(x/80)}
  if(sky){sky.visible=!a.vista&&!link;sky.position.copy(view.position);sky.position.y-=29;sky.rotation.y=0}
  const lamp=terrain.userData.lamp;lamp.position.copy(view.position);lamp.target.position.set(0,base-.14,p.z-8);
  terrain.userData.life?.(x,view);
  terrain.userData.marks98?.userData.animate98(x,raceTime);
  const draw=()=>a.renderer.render(terrain,view),bg=terrain.background,auto=a.renderer.autoClear;
  try{
    if(link){terrain.background=null;a.renderer.autoClear=false}
    if(!link?.onRoad&&window.tcArcade?.visor)window.tcArcade.visor(terrain,draw,u=>sample(a,u));else draw();
  }finally{terrain.background=bg;a.renderer.autoClear=auto}
  window.tcWeather.camera(view,1,!!link?.onRoad);
  dash(a,link?.turn||0,p.loop?0:link?link.nose*(1-link.weight)+eye.nose*link.weight:eye.nose);

 }
 return {on,toggle,hills,dash,get enabled(){return roof()?inside:enabled}}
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
let facadeTexture,trimPending,roofPaving;
const roofViews=new WeakMap();
function roofTexture(T){return facadeTexture}
function roofMaterials(T,p){
 const [name,row]=[['bay',1],['bay',1],['volt',1],['bay',0],['ice',0],['bay',1],['volt',2],['volt',0],['bay',0],['show',1]][p.index];
 const fetchMap=id=>new Promise(resolve=>{
   const limit=setTimeout(()=>resolve(null),11000);
   new T.TextureLoader().load('./roofs/'+id+'.jpg',tex=>{
     clearTimeout(limit);tex.encoding=T.sRGBEncoding;tex.anisotropy=4;resolve(tex)
   },undefined,()=>{clearTimeout(limit);resolve(null)})
 });
 if(!trimPending)trimPending=Promise.all([fetchMap('trim'),fetchMap('pads')]).then(([t,p])=>{facadeTexture=t;roofPaving=p;if(!t||!p)trimPending=null});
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

const skyKit=[[[[-28,984,0,-442,993,0,-442,382,0],[-28,984,0,-442,382,0,-28,383,0],[350,991,0,-28,984,0,-28,383,0],[350,991,0,-28,383,0,344,383,0],[-442,8,0,-28,383,0,-442,382,0],[-442,8,0,-28,115,0,-28,383,0],[-34,383,0,344,115,0,344,383,0],[-500,1000,-502,-500,391,-336,-500,1000,-336],[-500,1000,-502,-500,391,-502,-500,391,-336],[-500,1000,-668,-500,391,-502,-500,1000,-502],[-500,1000,-668,-500,391,-668,-500,391,-502],[-500,1000,-834,-500,391,-668,-500,1000,-668],[-500,1000,-834,-500,391,-834,-500,391,-668],[-500,1000,-1000,-500,391,-834,-500,1000,-834],[-500,1000,-1000,-500,391,-1000,-500,391,-834],[499,393,-336,499,1000,-170,499,393,-170],[499,393,-336,499,1000,-336,499,1000,-170],[499,393,-502,499,1000,-336,499,393,-336],[499,393,-502,499,1000,-502,499,1000,-336],[499,393,-668,499,1000,-502,499,393,-502],[499,393,-668,499,1000,-668,499,1000,-502],[499,393,-834,499,1000,-668,499,393,-668],[499,393,-834,499,1000,-834,499,1000,-668],[499,393,-1000,499,1000,-834,499,393,-834],[499,393,-1000,499,1000,-1000,499,1000,-834],[-500,1000,-170,-500,391,-5,-500,1000,-5],[-500,1000,-170,-500,391,-170,-500,391,-5],[-500,1000,-336,-500,391,-171,-500,1000,-171],[-500,1000,-336,-500,391,-336,-500,391,-171],[499,393,-170,499,1000,-5,499,393,-5],[499,393,-170,499,1000,-170,499,1000,-5],[-34,383,0,-25,115,0,344,115,0],[-428,1000,-336,-14,1000,-336,-14,1000,-502],[-428,1000,-502,-14,1000,-502,-14,1000,-668],[-428,1000,-668,-14,1000,-668,-14,1000,-834],[-428,1000,-834,-14,1000,-834,-14,1000,-1000],[-428,1000,-336,-14,1000,-502,-427,1000,-502],[-428,1000,-502,-14,1000,-668,-427,1000,-668],[-428,1000,-668,-14,1000,-834,-427,1000,-834],[-428,1000,-834,-14,1000,-1000,-427,1000,-1000],[-428,1000,-5,-14,1000,-5,-14,1000,-170],[-428,1000,-171,-14,1000,-171,-14,1000,-336],[-428,1000,-5,-14,1000,-170,-427,1000,-170],[-428,1000,-171,-14,1000,-336,-427,1000,-336],[-14,1000,-171,363,1000,-170,363,1000,-336],[-14,1000,-336,363,1000,-336,363,1000,-502],[-14,1000,-336,363,1000,-502,-14,1000,-502],[-14,1000,-502,363,1000,-502,363,1000,-668],[-14,1000,-502,363,1000,-668,-14,1000,-668],[-14,1000,-668,363,1000,-668,363,1000,-834],[-14,1000,-668,363,1000,-834,-14,1000,-834],[-14,1000,-834,363,1000,-834,363,1000,-1000],[-14,1000,-834,363,1000,-1000,-14,1000,-1000],[-500,391,-502,-500,16,-336,-500,391,-336],[-500,391,-502,-500,16,-502,-500,16,-336],[-500,391,-668,-500,16,-502,-500,391,-502],[-500,391,-668,-500,16,-668,-500,16,-502],[-500,391,-834,-500,16,-668,-500,391,-668],[-500,391,-834,-500,16,-834,-500,16,-668],[-500,391,-1000,-500,16,-834,-500,391,-834],[-500,391,-1000,-500,16,-1000,-500,16,-834],[-14,1000,-5,363,1000,-5,363,1000,-170],[-14,1000,-5,363,1000,-170,-14,1000,-170],[-14,1000,-171,363,1000,-336,-14,1000,-336],[-500,391,-170,-500,16,-5,-500,391,-5],[-500,391,-170,-500,16,-170,-500,16,-5],[-500,391,-336,-500,16,-171,-500,391,-171],[-500,391,-336,-500,16,-336,-500,16,-171],[-28,115,0,-442,8,0,-28,0,0],[499,125,-336,499,393,-170,499,125,-170],[499,125,-336,499,393,-336,499,393,-170],[499,125,-502,499,393,-336,499,125,-336],[499,125,-502,499,393,-502,499,393,-336],[499,125,-668,499,393,-502,499,125,-502],[499,125,-668,499,393,-668,499,393,-502],[499,125,-834,499,393,-668,499,125,-668],[499,125,-834,499,393,-834,499,393,-668],[499,125,-1000,499,393,-834,499,125,-834],[499,125,-1000,499,393,-1000,499,393,-834],[499,125,-170,499,393,-5,499,125,-5],[499,125,-170,499,393,-170,499,393,-5],[-28,0,0,344,115,0,-28,115,0],[484,993,0,414,383,0,484,383,0],[415,993,0,344,383,0,414,383,0],[484,993,0,415,993,0,414,383,0],[-28,0,0,350,5,0,344,115,0],[415,993,0,350,991,0,344,383,0],[484,383,0,414,115,0,484,114,0],[484,383,0,414,383,0,414,115,0],[344,383,0,414,115,0,414,383,0],[344,383,0,344,115,0,414,115,0],[499,17,-336,499,125,-170,499,17,-170],[499,17,-336,499,125,-336,499,125,-170],[499,17,-502,499,125,-336,499,17,-336],[499,17,-502,499,125,-502,499,125,-336],[499,17,-668,499,125,-502,499,17,-502],[499,17,-668,499,125,-668,499,125,-502],[499,17,-834,499,125,-668,499,17,-668],[499,17,-834,499,125,-834,499,125,-668],[499,17,-1000,499,125,-834,499,17,-834],[499,17,-1000,499,125,-1000,499,125,-834],[499,17,-170,499,125,-5,499,17,-5],[499,17,-170,499,125,-170,499,125,-5],[-14,7,-364,-427,7,-364,-428,16,-336],[-14,7,-530,-427,7,-530,-428,16,-502],[-14,7,-696,-427,7,-696,-428,16,-668],[-14,7,-862,-427,7,-862,-428,16,-834],[-500,1000,-336,-427,1000,-502,-500,1000,-502],[-500,1000,-502,-427,1000,-668,-500,1000,-668],[-500,1000,-668,-427,1000,-834,-500,1000,-834],[-500,1000,-834,-427,1000,-1000,-500,1000,-1000],[-500,1000,-5,-427,1000,-170,-500,1000,-170],[-500,1000,-171,-427,1000,-336,-500,1000,-336],[-500,1000,-336,-428,1000,-336,-427,1000,-502],[-500,1000,-502,-428,1000,-502,-427,1000,-668],[-500,1000,-668,-428,1000,-668,-427,1000,-834],[-500,1000,-834,-428,1000,-834,-427,1000,-1000],[-500,1000,-5,-428,1000,-5,-427,1000,-170],[-500,1000,-171,-428,1000,-171,-427,1000,-336],[428,1000,-170,499,1000,-170,499,1000,-336],[428,1000,-170,499,1000,-336,428,1000,-336],[428,1000,-336,499,1000,-336,499,1000,-502],[428,1000,-336,499,1000,-502,428,1000,-502],[428,1000,-502,499,1000,-502,499,1000,-668],[428,1000,-502,499,1000,-668,428,1000,-668],[428,1000,-668,499,1000,-668,499,1000,-834],[428,1000,-668,499,1000,-834,428,1000,-834],[428,1000,-834,499,1000,-834,499,1000,-1000],[428,1000,-834,499,1000,-1000,428,1000,-1000],[-14,7,-32,-427,7,-32,-428,16,-5],[-14,7,-198,-427,7,-198,-428,16,-171],[428,1000,-5,499,1000,-5,499,1000,-170],[428,1000,-5,499,1000,-170,428,1000,-170],[-14,7,-198,-428,16,-171,-14,7,-170],[-14,7,-364,-428,16,-336,-14,7,-336],[-14,7,-530,-428,16,-502,-14,7,-502],[-14,7,-696,-428,16,-668,-14,7,-668],[-14,7,-862,-428,16,-834,-14,7,-834],[-14,7,-60,-427,7,-32,-14,7,-32],[-14,7,-60,-427,7,-60,-427,7,-32],[-14,7,-115,-427,7,-87,-14,7,-87],[-14,7,-115,-427,7,-115,-427,7,-87],[-14,7,-143,-427,7,-115,-14,7,-115],[-14,7,-143,-427,7,-143,-427,7,-115],[-14,7,-226,-427,7,-198,-14,7,-198],[-14,7,-226,-427,7,-226,-427,7,-198],[-14,7,-281,-427,7,-253,-14,7,-253],[-14,7,-281,-427,7,-281,-427,7,-253],[-14,7,-309,-427,7,-281,-14,7,-281],[-14,7,-309,-427,7,-309,-427,7,-281],[-14,7,-392,-427,7,-364,-14,7,-364],[-14,7,-392,-427,7,-392,-427,7,-364],[-14,7,-447,-427,7,-419,-14,7,-419],[-14,7,-447,-427,7,-447,-427,7,-419],[-14,7,-475,-427,7,-447,-14,7,-447],[-14,7,-475,-427,7,-475,-427,7,-447],[-14,7,-558,-427,7,-530,-14,7,-530],[-14,7,-558,-427,7,-558,-427,7,-530],[-14,7,-613,-427,7,-585,-14,7,-585],[-14,7,-613,-427,7,-613,-427,7,-585],[-14,7,-641,-427,7,-613,-14,7,-613],[-14,7,-641,-427,7,-641,-427,7,-613],[-14,7,-751,-427,7,-723,-14,7,-723],[-14,7,-751,-427,7,-751,-427,7,-723],[-14,7,-779,-427,7,-751,-14,7,-751],[-14,7,-779,-427,7,-779,-427,7,-751],[-14,7,-834,-427,7,-806,-14,7,-806],[-14,7,-834,-427,7,-834,-427,7,-806],[-14,7,-917,-427,7,-889,-14,7,-889],[-14,7,-917,-427,7,-917,-427,7,-889],[-14,7,-945,-427,7,-917,-14,7,-917],[-14,7,-945,-427,7,-945,-427,7,-917],[-14,7,-1000,-427,7,-972,-14,7,-972],[-14,7,-1000,-427,7,-1000,-427,7,-972],[-14,7,-32,-428,16,-5,-14,7,-5],[-14,7,-87,-427,7,-60,-14,7,-60],[-14,7,-87,-427,7,-87,-427,7,-60],[-14,7,-170,-427,7,-143,-14,7,-143],[-14,7,-170,-427,7,-170,-427,7,-143],[-14,7,-253,-427,7,-226,-14,7,-226],[-14,7,-253,-427,7,-253,-427,7,-226],[-14,7,-336,-427,7,-309,-14,7,-309],[-14,7,-336,-427,7,-336,-427,7,-309],[-14,7,-419,-427,7,-392,-14,7,-392],[-14,7,-419,-427,7,-419,-427,7,-392],[-14,7,-502,-427,7,-475,-14,7,-475],[-14,7,-502,-427,7,-502,-427,7,-475],[-14,7,-585,-427,7,-558,-14,7,-558],[-14,7,-585,-427,7,-585,-427,7,-558],[-14,7,-668,-427,7,-641,-14,7,-641],[-14,7,-668,-427,7,-668,-427,7,-641],[-14,7,-723,-427,7,-696,-14,7,-696],[-14,7,-723,-427,7,-723,-427,7,-696],[-14,7,-806,-427,7,-779,-14,7,-779],[-14,7,-806,-427,7,-806,-427,7,-779],[-14,7,-889,-427,7,-862,-14,7,-862],[-14,7,-889,-427,7,-889,-427,7,-862],[-14,7,-972,-427,7,-945,-14,7,-945],[-14,7,-972,-427,7,-972,-427,7,-945],[363,1000,-170,428,1000,-170,428,1000,-336],[363,1000,-170,428,1000,-336,363,1000,-336],[363,1000,-336,428,1000,-336,428,1000,-502],[363,1000,-336,428,1000,-502,363,1000,-502],[363,1000,-502,428,1000,-502,428,1000,-668],[363,1000,-502,428,1000,-668,363,1000,-668],[363,1000,-668,428,1000,-668,428,1000,-834],[363,1000,-668,428,1000,-834,363,1000,-834],[363,1000,-834,428,1000,-834,428,1000,-1000],[363,1000,-834,428,1000,-1000,363,1000,-1000],[363,1000,-5,428,1000,-5,428,1000,-170],[363,1000,-5,428,1000,-170,363,1000,-170],[-14,7,-60,361,7,-32,361,7,-60],[-14,7,-60,-14,7,-32,361,7,-32],[-14,7,-115,361,7,-87,361,7,-115],[-14,7,-115,-14,7,-87,361,7,-87],[-14,7,-143,361,7,-115,361,7,-143],[-14,7,-143,-14,7,-115,361,7,-115],[-14,7,-198,361,7,-170,361,7,-198],[-14,7,-198,-14,7,-170,361,7,-170],[-14,7,-226,361,7,-198,361,7,-226],[-14,7,-226,-14,7,-198,361,7,-198],[-14,7,-281,361,7,-253,361,7,-281],[-14,7,-281,-14,7,-253,361,7,-253],[-14,7,-309,361,7,-281,361,7,-309],[-14,7,-309,-14,7,-281,361,7,-281],[-14,7,-364,361,7,-336,361,7,-364],[-14,7,-364,-14,7,-336,361,7,-336],[-14,7,-392,361,7,-364,361,7,-392],[-14,7,-392,-14,7,-364,361,7,-364],[-14,7,-447,361,7,-419,361,7,-447],[-14,7,-447,-14,7,-419,361,7,-419],[-14,7,-475,361,7,-447,361,7,-475],[-14,7,-475,-14,7,-447,361,7,-447],[-14,7,-530,361,7,-502,361,7,-530],[-14,7,-530,-14,7,-502,361,7,-502],[-14,7,-558,361,7,-530,361,7,-558],[-14,7,-558,-14,7,-530,361,7,-530],[-14,7,-613,361,7,-585,361,7,-613],[-14,7,-613,-14,7,-585,361,7,-585],[-14,7,-641,361,7,-613,361,7,-641],[-14,7,-641,-14,7,-613,361,7,-613],[-14,7,-696,361,7,-668,361,7,-696],[-14,7,-696,-14,7,-668,361,7,-668],[-14,7,-751,361,7,-723,361,7,-751],[-14,7,-751,-14,7,-723,361,7,-723],[-14,7,-779,361,7,-751,361,7,-779],[-14,7,-779,-14,7,-751,361,7,-751],[-14,7,-834,361,7,-806,361,7,-834],[-14,7,-834,-14,7,-806,361,7,-806],[-14,7,-862,361,7,-834,361,7,-862],[-14,7,-862,-14,7,-834,361,7,-834],[-14,7,-917,361,7,-889,361,7,-917],[-14,7,-917,-14,7,-889,361,7,-889],[-14,7,-945,361,7,-917,361,7,-945],[-14,7,-945,-14,7,-917,361,7,-917],[-14,7,-1000,361,7,-972,361,7,-1000],[-14,7,-1000,-14,7,-972,361,7,-972],[-14,7,-32,361,7,-5,361,7,-32],[-14,7,-32,-14,7,-5,361,7,-5],[-14,7,-87,361,7,-60,361,7,-87],[-14,7,-87,-14,7,-60,361,7,-60],[-14,7,-170,361,7,-143,361,7,-170],[-14,7,-170,-14,7,-143,361,7,-143],[-14,7,-253,361,7,-226,361,7,-253],[-14,7,-253,-14,7,-226,361,7,-226],[-14,7,-336,361,7,-309,361,7,-336],[-14,7,-336,-14,7,-309,361,7,-309],[-14,7,-419,361,7,-392,361,7,-419],[-14,7,-419,-14,7,-392,361,7,-392],[-14,7,-502,361,7,-475,361,7,-502],[-14,7,-502,-14,7,-475,361,7,-475],[-14,7,-585,361,7,-558,361,7,-585],[-14,7,-585,-14,7,-558,361,7,-558],[-14,7,-668,361,7,-641,361,7,-668],[-14,7,-668,-14,7,-641,361,7,-641],[-14,7,-723,361,7,-696,361,7,-723],[-14,7,-723,-14,7,-696,361,7,-696],[-14,7,-806,361,7,-779,361,7,-806],[-14,7,-806,-14,7,-779,361,7,-779],[-14,7,-889,361,7,-862,361,7,-889],[-14,7,-889,-14,7,-862,361,7,-862],[-14,7,-972,361,7,-945,361,7,-972],[-14,7,-972,-14,7,-945,361,7,-945],[414,115,0,344,115,0,350,5,0],[484,114,0,414,115,0,416,7,0],[484,114,0,416,7,0,484,9,0],[414,115,0,350,5,0,416,7,0],[-442,993,-8,-28,984,0,-28,993,-8],[484,383,0,485,993,-8,484,993,0],[484,383,0,485,385,-8,485,993,-8],[-442,993,0,-442,384,-8,-442,382,0],[-442,993,0,-442,993,-8,-442,384,-8],[-28,993,-8,-28,984,0,350,991,0],[347,0,-8,-28,0,0,350,5,0],[-28,0,-8,-442,9,-8,-442,8,0],[-442,993,-8,-442,993,0,-28,984,0],[-28,0,-8,-442,8,0,-28,0,0],[-28,993,-8,350,991,0,349,993,-8],[347,0,-8,-28,0,-8,-28,0,0],[-442,384,-8,-442,9,-8,-442,8,0],[-442,384,-8,-442,8,0,-442,382,0],[484,114,0,485,385,-8,484,383,0],[484,114,0,485,117,-8,485,385,-8],[-427,7,-834,-500,16,-834,-499,7,-806],[-427,7,-1000,-500,16,-1000,-499,7,-972],[428,7,-198,499,17,-170,500,7,-198],[428,7,-364,499,17,-336,500,7,-364],[428,7,-530,499,17,-502,500,7,-530],[428,7,-696,499,17,-668,500,7,-696],[428,7,-862,499,17,-834,500,7,-862],[428,7,-834,500,7,-806,499,17,-834],[428,7,-1000,500,7,-972,499,17,-1000],[-427,7,-364,-499,7,-364,-500,16,-336],[-427,7,-364,-500,16,-336,-428,16,-336],[-427,7,-530,-499,7,-530,-500,16,-502],[-427,7,-530,-500,16,-502,-428,16,-502],[-427,7,-696,-499,7,-696,-500,16,-668],[-427,7,-696,-500,16,-668,-428,16,-668],[-427,7,-862,-499,7,-862,-500,16,-834],[-427,7,-862,-500,16,-834,-428,16,-834],[-427,7,-170,-500,16,-170,-499,7,-143],[-427,7,-336,-500,16,-336,-499,7,-309],[-427,7,-502,-500,16,-502,-499,7,-475],[-427,7,-668,-500,16,-668,-499,7,-641],[428,7,-32,499,17,-5,500,7,-32],[428,7,-170,500,7,-143,499,17,-170],[428,7,-336,500,7,-309,499,17,-336],[428,7,-502,500,7,-475,499,17,-502],[428,7,-668,500,7,-641,499,17,-668],[-427,7,-32,-499,7,-32,-500,16,-5],[-427,7,-32,-500,16,-5,-428,16,-5],[-427,7,-198,-499,7,-198,-500,16,-171],[-427,7,-198,-500,16,-171,-428,16,-171],[428,7,-60,500,7,-32,500,7,-60],[428,7,-60,428,7,-32,500,7,-32],[428,7,-115,500,7,-87,500,7,-115],[428,7,-115,428,7,-87,500,7,-87],[428,7,-143,500,7,-115,500,7,-143],[428,7,-143,428,7,-115,500,7,-115],[428,7,-226,500,7,-198,500,7,-226],[428,7,-226,428,7,-198,500,7,-198],[428,7,-281,500,7,-253,500,7,-281],[428,7,-281,428,7,-253,500,7,-253],[428,7,-309,500,7,-281,500,7,-309],[428,7,-309,428,7,-281,500,7,-281],[428,7,-392,500,7,-364,500,7,-392],[428,7,-392,428,7,-364,500,7,-364],[428,7,-447,500,7,-419,500,7,-447],[428,7,-447,428,7,-419,500,7,-419],[428,7,-475,500,7,-447,500,7,-475],[428,7,-475,428,7,-447,500,7,-447],[428,7,-558,500,7,-530,500,7,-558],[428,7,-558,428,7,-530,500,7,-530],[428,7,-613,500,7,-585,500,7,-613],[428,7,-613,428,7,-585,500,7,-585],[428,7,-641,500,7,-613,500,7,-641],[428,7,-641,428,7,-613,500,7,-613],[428,7,-751,500,7,-723,500,7,-751],[428,7,-751,428,7,-723,500,7,-723],[428,7,-779,500,7,-751,500,7,-779],[428,7,-779,428,7,-751,500,7,-751],[428,7,-834,428,7,-806,500,7,-806],[428,7,-917,500,7,-889,500,7,-917],[428,7,-917,428,7,-889,500,7,-889],[428,7,-945,500,7,-917,500,7,-945],[428,7,-945,428,7,-917,500,7,-917],[428,7,-1000,428,7,-972,500,7,-972],[-427,7,-60,-499,7,-32,-427,7,-32],[-427,7,-60,-499,7,-60,-499,7,-32],[-427,7,-115,-499,7,-87,-427,7,-87],[-427,7,-115,-499,7,-115,-499,7,-87],[-427,7,-143,-499,7,-115,-427,7,-115],[-427,7,-143,-499,7,-143,-499,7,-115],[-427,7,-226,-499,7,-198,-427,7,-198],[-427,7,-226,-499,7,-226,-499,7,-198],[-427,7,-281,-499,7,-253,-427,7,-253],[-427,7,-281,-499,7,-281,-499,7,-253],[-427,7,-309,-499,7,-281,-427,7,-281],[-427,7,-309,-499,7,-309,-499,7,-281],[-427,7,-392,-499,7,-364,-427,7,-364],[-427,7,-392,-499,7,-392,-499,7,-364],[-427,7,-447,-499,7,-419,-427,7,-419],[-427,7,-447,-499,7,-447,-499,7,-419],[-427,7,-475,-499,7,-447,-427,7,-447],[-427,7,-475,-499,7,-475,-499,7,-447],[-427,7,-558,-499,7,-530,-427,7,-530],[-427,7,-558,-499,7,-558,-499,7,-530],[-427,7,-613,-499,7,-585,-427,7,-585],[-427,7,-613,-499,7,-613,-499,7,-585],[-427,7,-641,-499,7,-613,-427,7,-613],[-427,7,-641,-499,7,-641,-499,7,-613],[-427,7,-751,-499,7,-723,-427,7,-723],[-427,7,-751,-499,7,-751,-499,7,-723],[-427,7,-779,-499,7,-751,-427,7,-751],[-427,7,-779,-499,7,-779,-499,7,-751],[-427,7,-834,-499,7,-806,-427,7,-806],[-427,7,-917,-499,7,-889,-427,7,-889],[-427,7,-917,-499,7,-917,-499,7,-889],[-427,7,-945,-499,7,-917,-427,7,-917],[-427,7,-945,-499,7,-945,-499,7,-917],[-427,7,-1000,-499,7,-972,-427,7,-972],[428,7,-198,428,7,-170,499,17,-170],[428,7,-364,428,7,-336,499,17,-336],[428,7,-530,428,7,-502,499,17,-502],[428,7,-696,428,7,-668,499,17,-668],[428,7,-862,428,7,-834,499,17,-834],[428,7,-87,500,7,-60,500,7,-87],[428,7,-87,428,7,-60,500,7,-60],[428,7,-170,428,7,-143,500,7,-143],[428,7,-253,500,7,-226,500,7,-253],[428,7,-253,428,7,-226,500,7,-226],[428,7,-336,428,7,-309,500,7,-309],[428,7,-419,500,7,-392,500,7,-419],[428,7,-419,428,7,-392,500,7,-392],[428,7,-502,428,7,-475,500,7,-475],[428,7,-585,500,7,-558,500,7,-585],[428,7,-585,428,7,-558,500,7,-558],[428,7,-668,428,7,-641,500,7,-641],[428,7,-723,500,7,-696,500,7,-723],[428,7,-723,428,7,-696,500,7,-696],[428,7,-806,500,7,-779,500,7,-806],[428,7,-806,428,7,-779,500,7,-779],[428,7,-889,500,7,-862,500,7,-889],[428,7,-889,428,7,-862,500,7,-862],[428,7,-972,500,7,-945,500,7,-972],[428,7,-972,428,7,-945,500,7,-945],[-427,7,-87,-499,7,-60,-427,7,-60],[-427,7,-87,-499,7,-87,-499,7,-60],[-427,7,-170,-499,7,-143,-427,7,-143],[-427,7,-253,-499,7,-226,-427,7,-226],[-427,7,-253,-499,7,-253,-499,7,-226],[-427,7,-336,-499,7,-309,-427,7,-309],[-427,7,-419,-499,7,-392,-427,7,-392],[-427,7,-419,-499,7,-419,-499,7,-392],[-427,7,-502,-499,7,-475,-427,7,-475],[-427,7,-585,-499,7,-558,-427,7,-558],[-427,7,-585,-499,7,-585,-499,7,-558],[-427,7,-668,-499,7,-641,-427,7,-641],[-427,7,-723,-499,7,-696,-427,7,-696],[-427,7,-723,-499,7,-723,-499,7,-696],[-427,7,-806,-499,7,-779,-427,7,-779],[-427,7,-806,-499,7,-806,-499,7,-779],[-427,7,-889,-499,7,-862,-427,7,-862],[-427,7,-889,-499,7,-889,-499,7,-862],[-427,7,-972,-499,7,-945,-427,7,-945],[-427,7,-972,-499,7,-972,-499,7,-945],[428,7,-32,428,7,-5,499,17,-5],[361,7,-60,428,7,-32,428,7,-60],[361,7,-60,361,7,-32,428,7,-32],[361,7,-115,428,7,-87,428,7,-115],[361,7,-115,361,7,-87,428,7,-87],[361,7,-143,428,7,-115,428,7,-143],[361,7,-143,361,7,-115,428,7,-115],[361,7,-198,428,7,-170,428,7,-198],[361,7,-198,361,7,-170,428,7,-170],[361,7,-226,428,7,-198,428,7,-226],[361,7,-226,361,7,-198,428,7,-198],[361,7,-281,428,7,-253,428,7,-281],[361,7,-281,361,7,-253,428,7,-253],[361,7,-309,428,7,-281,428,7,-309],[361,7,-309,361,7,-281,428,7,-281],[361,7,-364,428,7,-336,428,7,-364],[361,7,-364,361,7,-336,428,7,-336],[361,7,-392,428,7,-364,428,7,-392],[361,7,-392,361,7,-364,428,7,-364],[361,7,-447,428,7,-419,428,7,-447],[361,7,-447,361,7,-419,428,7,-419],[361,7,-475,428,7,-447,428,7,-475],[361,7,-475,361,7,-447,428,7,-447],[361,7,-530,428,7,-502,428,7,-530],[361,7,-530,361,7,-502,428,7,-502],[361,7,-558,428,7,-530,428,7,-558],[361,7,-558,361,7,-530,428,7,-530],[361,7,-613,428,7,-585,428,7,-613],[361,7,-613,361,7,-585,428,7,-585],[361,7,-641,428,7,-613,428,7,-641],[361,7,-641,361,7,-613,428,7,-613],[361,7,-696,428,7,-668,428,7,-696],[361,7,-696,361,7,-668,428,7,-668],[361,7,-751,428,7,-723,428,7,-751],[361,7,-751,361,7,-723,428,7,-723],[361,7,-779,428,7,-751,428,7,-779],[361,7,-779,361,7,-751,428,7,-751],[361,7,-834,428,7,-806,428,7,-834],[361,7,-834,361,7,-806,428,7,-806],[361,7,-862,428,7,-834,428,7,-862],[361,7,-862,361,7,-834,428,7,-834],[361,7,-917,428,7,-889,428,7,-917],[361,7,-917,361,7,-889,428,7,-889],[361,7,-945,428,7,-917,428,7,-945],[361,7,-945,361,7,-917,428,7,-917],[361,7,-1000,428,7,-972,428,7,-1000],[361,7,-1000,361,7,-972,428,7,-972],[361,7,-32,428,7,-5,428,7,-32],[361,7,-32,361,7,-5,428,7,-5],[361,7,-87,428,7,-60,428,7,-87],[361,7,-87,361,7,-60,428,7,-60],[361,7,-170,428,7,-143,428,7,-170],[361,7,-170,361,7,-143,428,7,-143],[361,7,-253,428,7,-226,428,7,-253],[361,7,-253,361,7,-226,428,7,-226],[361,7,-336,428,7,-309,428,7,-336],[361,7,-336,361,7,-309,428,7,-309],[361,7,-419,428,7,-392,428,7,-419],[361,7,-419,361,7,-392,428,7,-392],[361,7,-502,428,7,-475,428,7,-502],[361,7,-502,361,7,-475,428,7,-475],[361,7,-585,428,7,-558,428,7,-585],[361,7,-585,361,7,-558,428,7,-558],[361,7,-668,428,7,-641,428,7,-668],[361,7,-668,361,7,-641,428,7,-641],[361,7,-723,428,7,-696,428,7,-723],[361,7,-723,361,7,-696,428,7,-696],[361,7,-806,428,7,-779,428,7,-806],[361,7,-806,361,7,-779,428,7,-779],[361,7,-889,428,7,-862,428,7,-889],[361,7,-889,361,7,-862,428,7,-862],[361,7,-972,428,7,-945,428,7,-972],[361,7,-972,361,7,-945,428,7,-945],[-28,383,0,-25,115,0,-34,383,0],[484,9,0,485,10,-8,485,117,-8],[484,9,0,485,117,-8,484,114,0],[-28,383,0,-28,115,0,-25,115,0],[485,10,-8,415,0,-8,416,7,0],[415,0,-8,350,5,0,416,7,0],[415,0,-8,347,0,-8,350,5,0],[485,993,-8,415,993,-8,415,993,0],[485,993,-8,415,993,0,484,993,0],[485,10,-8,416,7,0,484,9,0],[349,993,-8,350,991,0,415,993,0],[349,993,-8,415,993,0,415,993,-8],[344,383,0,-28,383,0,-34,383,0],[344,115,0,-25,115,0,-28,115,0]],[[28,9,0,442,0,0,442,611,0],[28,9,0,442,611,0,28,611,0],[-350,1,0,28,9,0,28,611,0],[-350,1,0,28,611,0,-344,611,0],[442,986,0,28,611,0,442,611,0],[500,6,-602,500,616,-403,500,6,-403],[500,6,-602,500,616,-602,500,616,-403],[500,6,-801,500,616,-602,500,6,-602],[500,6,-801,500,616,-801,500,616,-602],[500,6,-1000,500,616,-801,500,6,-801],[500,6,-1000,500,616,-1000,500,616,-801],[-499,614,-204,-499,6,-5,-499,614,-5],[-499,614,-204,-499,6,-204,-499,6,-5],[-499,614,-403,-499,6,-204,-499,614,-204],[-499,614,-403,-499,6,-403,-499,6,-204],[-499,614,-602,-499,6,-403,-499,614,-403],[-499,614,-602,-499,6,-602,-499,6,-403],[-499,614,-801,-499,6,-602,-499,614,-602],[-499,614,-801,-499,6,-801,-499,6,-602],[-499,614,-1000,-499,6,-801,-499,614,-801],[-499,614,-1000,-499,6,-1000,-499,6,-801],[500,6,-204,500,616,-6,500,6,-6],[500,6,-204,500,616,-204,500,616,-6],[500,6,-403,500,616,-205,500,6,-205],[500,6,-403,500,616,-403,500,616,-205],[442,986,0,28,879,0,28,611,0],[34,611,0,-344,879,0,-344,611,0],[34,611,0,25,879,0,-344,879,0],[428,6,-205,14,6,-204,14,6,-403],[428,6,-403,14,6,-403,14,6,-602],[428,6,-602,14,6,-602,14,6,-801],[428,6,-801,14,6,-801,14,6,-1000],[428,6,-403,14,6,-602,427,6,-602],[428,6,-602,14,6,-801,427,6,-801],[428,6,-801,14,6,-1000,427,6,-1000],[428,6,-6,14,6,-6,14,6,-204],[428,6,-6,14,6,-204,427,6,-204],[428,6,-205,14,6,-403,427,6,-403],[14,6,-6,-363,6,-5,-363,6,-204],[14,6,-204,-363,6,-204,-363,6,-403],[14,6,-204,-363,6,-403,14,6,-403],[14,6,-403,-363,6,-403,-363,6,-602],[14,6,-403,-363,6,-602,14,6,-602],[14,6,-602,-363,6,-602,-363,6,-801],[14,6,-602,-363,6,-801,14,6,-801],[14,6,-801,-363,6,-801,-363,6,-1000],[14,6,-801,-363,6,-1000,14,6,-1000],[14,6,-6,-363,6,-204,14,6,-204],[500,616,-602,500,991,-403,500,616,-403],[500,616,-602,500,991,-602,500,991,-403],[500,616,-801,500,991,-602,500,616,-602],[500,616,-801,500,991,-801,500,991,-602],[500,616,-1000,500,991,-801,500,616,-801],[500,616,-1000,500,991,-1000,500,991,-801],[500,616,-204,500,991,-6,500,616,-6],[500,616,-204,500,991,-204,500,991,-6],[500,616,-403,500,991,-205,500,616,-205],[500,616,-403,500,991,-403,500,991,-205],[-499,883,-204,-499,614,-5,-499,883,-5],[-499,883,-204,-499,614,-204,-499,614,-5],[-499,883,-403,-499,614,-204,-499,883,-204],[-499,883,-403,-499,614,-403,-499,614,-204],[-499,883,-602,-499,614,-403,-499,883,-403],[-499,883,-602,-499,614,-602,-499,614,-403],[-499,883,-801,-499,614,-602,-499,883,-602],[-499,883,-801,-499,614,-801,-499,614,-602],[-499,883,-1000,-499,614,-801,-499,883,-801],[-499,883,-1000,-499,614,-1000,-499,614,-801],[28,879,0,442,986,0,28,994,0],[28,994,0,-344,879,0,28,879,0],[-415,0,0,-344,611,0,-414,611,0],[-484,0,0,-414,611,0,-484,610,0],[-484,0,0,-415,0,0,-414,611,0],[28,994,0,-350,989,0,-344,879,0],[-415,0,0,-350,1,0,-344,611,0],[-499,990,-204,-499,883,-5,-499,990,-5],[-499,990,-204,-499,883,-204,-499,883,-5],[-499,990,-403,-499,883,-204,-499,990,-204],[-499,990,-403,-499,883,-403,-499,883,-204],[-499,990,-602,-499,883,-403,-499,990,-403],[-499,990,-602,-499,883,-602,-499,883,-403],[-499,990,-801,-499,883,-602,-499,990,-602],[-499,990,-801,-499,883,-801,-499,883,-602],[-499,990,-1000,-499,883,-801,-499,990,-801],[-499,990,-1000,-499,883,-1000,-499,883,-801],[-484,610,0,-414,879,0,-484,879,0],[-344,611,0,-344,879,0,-414,879,0],[-344,611,0,-414,879,0,-414,611,0],[-484,610,0,-414,611,0,-414,879,0],[500,6,-403,427,6,-602,500,6,-602],[500,6,-602,427,6,-801,500,6,-801],[500,6,-801,427,6,-1000,500,6,-1000],[14,1000,-238,427,1000,-238,428,991,-204],[500,6,-6,427,6,-204,500,6,-204],[500,6,-205,427,6,-403,500,6,-403],[500,6,-403,428,6,-403,427,6,-602],[500,6,-602,428,6,-602,427,6,-801],[500,6,-801,428,6,-801,427,6,-1000],[500,6,-6,428,6,-6,427,6,-204],[500,6,-205,428,6,-205,427,6,-403],[-428,6,-5,-499,6,-5,-499,6,-204],[-428,6,-5,-499,6,-204,-428,6,-204],[-428,6,-204,-499,6,-204,-499,6,-403],[-428,6,-204,-499,6,-403,-428,6,-403],[-428,6,-403,-499,6,-403,-499,6,-602],[-428,6,-403,-499,6,-602,-428,6,-602],[-428,6,-602,-499,6,-602,-499,6,-801],[-428,6,-602,-499,6,-801,-428,6,-801],[-428,6,-801,-499,6,-801,-499,6,-1000],[-428,6,-801,-499,6,-1000,-428,6,-1000],[14,1000,-39,427,1000,-39,428,991,-6],[14,1000,-436,427,1000,-436,428,991,-403],[14,1000,-635,427,1000,-635,428,991,-602],[14,1000,-834,427,1000,-834,428,991,-801],[14,1000,-39,428,991,-6,14,1000,-5],[14,1000,-238,428,991,-204,14,1000,-204],[14,1000,-470,427,1000,-436,14,1000,-436],[14,1000,-470,427,1000,-470,427,1000,-436],[14,1000,-702,427,1000,-668,14,1000,-668],[14,1000,-702,427,1000,-702,427,1000,-668],[14,1000,-901,427,1000,-867,14,1000,-867],[14,1000,-901,427,1000,-901,427,1000,-867],[14,1000,-436,428,991,-403,14,1000,-403],[14,1000,-635,428,991,-602,14,1000,-602],[14,1000,-834,428,991,-801,14,1000,-801],[14,1000,-72,427,1000,-39,14,1000,-39],[14,1000,-72,427,1000,-72,427,1000,-39],[14,1000,-105,427,1000,-72,14,1000,-72],[14,1000,-105,427,1000,-105,427,1000,-72],[14,1000,-138,427,1000,-105,14,1000,-105],[14,1000,-138,427,1000,-138,427,1000,-105],[14,1000,-171,427,1000,-138,14,1000,-138],[14,1000,-171,427,1000,-171,427,1000,-138],[14,1000,-204,427,1000,-171,14,1000,-171],[14,1000,-204,427,1000,-204,427,1000,-171],[14,1000,-271,427,1000,-238,14,1000,-238],[14,1000,-271,427,1000,-271,427,1000,-238],[14,1000,-304,427,1000,-271,14,1000,-271],[14,1000,-304,427,1000,-304,427,1000,-271],[14,1000,-337,427,1000,-304,14,1000,-304],[14,1000,-337,427,1000,-337,427,1000,-304],[14,1000,-370,427,1000,-337,14,1000,-337],[14,1000,-370,427,1000,-370,427,1000,-337],[14,1000,-403,427,1000,-370,14,1000,-370],[14,1000,-403,427,1000,-403,427,1000,-370],[14,1000,-503,427,1000,-470,14,1000,-470],[14,1000,-503,427,1000,-503,427,1000,-470],[14,1000,-536,427,1000,-503,14,1000,-503],[14,1000,-536,427,1000,-536,427,1000,-503],[14,1000,-569,427,1000,-536,14,1000,-536],[14,1000,-569,427,1000,-569,427,1000,-536],[14,1000,-602,427,1000,-569,14,1000,-569],[14,1000,-602,427,1000,-602,427,1000,-569],[14,1000,-668,427,1000,-635,14,1000,-635],[14,1000,-668,427,1000,-668,427,1000,-635],[14,1000,-735,427,1000,-702,14,1000,-702],[14,1000,-735,427,1000,-735,427,1000,-702],[14,1000,-768,427,1000,-735,14,1000,-735],[14,1000,-768,427,1000,-768,427,1000,-735],[14,1000,-801,427,1000,-768,14,1000,-768],[14,1000,-801,427,1000,-801,427,1000,-768],[14,1000,-867,427,1000,-834,14,1000,-834],[14,1000,-867,427,1000,-867,427,1000,-834],[14,1000,-934,427,1000,-901,14,1000,-901],[14,1000,-934,427,1000,-934,427,1000,-901],[14,1000,-967,427,1000,-934,14,1000,-934],[14,1000,-967,427,1000,-967,427,1000,-934],[14,1000,-1000,427,1000,-967,14,1000,-967],[14,1000,-1000,427,1000,-1000,427,1000,-967],[-363,6,-5,-428,6,-5,-428,6,-204],[-363,6,-5,-428,6,-204,-363,6,-204],[-363,6,-204,-428,6,-204,-428,6,-403],[-363,6,-204,-428,6,-403,-363,6,-403],[-363,6,-403,-428,6,-403,-428,6,-602],[-363,6,-403,-428,6,-602,-363,6,-602],[-363,6,-602,-428,6,-602,-428,6,-801],[-363,6,-602,-428,6,-801,-363,6,-801],[-363,6,-801,-428,6,-801,-428,6,-1000],[-363,6,-801,-428,6,-1000,-363,6,-1000],[14,1000,-39,14,1000,-5,-361,1000,-5],[14,1000,-39,-361,1000,-5,-361,1000,-39],[14,1000,-238,14,1000,-204,-361,1000,-204],[14,1000,-238,-361,1000,-204,-361,1000,-238],[14,1000,-470,14,1000,-436,-361,1000,-436],[14,1000,-470,-361,1000,-436,-361,1000,-470],[14,1000,-702,14,1000,-668,-361,1000,-668],[14,1000,-702,-361,1000,-668,-361,1000,-702],[14,1000,-901,14,1000,-867,-361,1000,-867],[14,1000,-901,-361,1000,-867,-361,1000,-901],[14,1000,-72,14,1000,-39,-361,1000,-39],[14,1000,-72,-361,1000,-39,-361,1000,-72],[14,1000,-105,14,1000,-72,-361,1000,-72],[14,1000,-105,-361,1000,-72,-361,1000,-105],[14,1000,-138,14,1000,-105,-361,1000,-105],[14,1000,-138,-361,1000,-105,-361,1000,-138],[14,1000,-171,14,1000,-138,-361,1000,-138],[14,1000,-171,-361,1000,-138,-361,1000,-171],[14,1000,-204,14,1000,-171,-361,1000,-171],[14,1000,-204,-361,1000,-171,-361,1000,-204],[14,1000,-271,14,1000,-238,-361,1000,-238],[14,1000,-271,-361,1000,-238,-361,1000,-271],[14,1000,-304,14,1000,-271,-361,1000,-271],[14,1000,-304,-361,1000,-271,-361,1000,-304],[14,1000,-337,14,1000,-304,-361,1000,-304],[14,1000,-337,-361,1000,-304,-361,1000,-337],[14,1000,-370,14,1000,-337,-361,1000,-337],[14,1000,-370,-361,1000,-337,-361,1000,-370],[14,1000,-403,14,1000,-370,-361,1000,-370],[14,1000,-403,-361,1000,-370,-361,1000,-403],[14,1000,-436,14,1000,-403,-361,1000,-403],[14,1000,-436,-361,1000,-403,-361,1000,-436],[14,1000,-503,14,1000,-470,-361,1000,-470],[14,1000,-503,-361,1000,-470,-361,1000,-503],[14,1000,-536,14,1000,-503,-361,1000,-503],[14,1000,-536,-361,1000,-503,-361,1000,-536],[14,1000,-569,14,1000,-536,-361,1000,-536],[14,1000,-569,-361,1000,-536,-361,1000,-569],[14,1000,-602,14,1000,-569,-361,1000,-569],[14,1000,-602,-361,1000,-569,-361,1000,-602],[14,1000,-635,14,1000,-602,-361,1000,-602],[14,1000,-635,-361,1000,-602,-361,1000,-635],[14,1000,-668,14,1000,-635,-361,1000,-635],[14,1000,-668,-361,1000,-635,-361,1000,-668],[14,1000,-735,14,1000,-702,-361,1000,-702],[14,1000,-735,-361,1000,-702,-361,1000,-735],[14,1000,-768,14,1000,-735,-361,1000,-735],[14,1000,-768,-361,1000,-735,-361,1000,-768],[14,1000,-801,14,1000,-768,-361,1000,-768],[14,1000,-801,-361,1000,-768,-361,1000,-801],[14,1000,-834,14,1000,-801,-361,1000,-801],[14,1000,-834,-361,1000,-801,-361,1000,-834],[14,1000,-867,14,1000,-834,-361,1000,-834],[14,1000,-867,-361,1000,-834,-361,1000,-867],[14,1000,-934,14,1000,-901,-361,1000,-901],[14,1000,-934,-361,1000,-901,-361,1000,-934],[14,1000,-967,14,1000,-934,-361,1000,-934],[14,1000,-967,-361,1000,-934,-361,1000,-967],[14,1000,-1000,14,1000,-967,-361,1000,-967],[14,1000,-1000,-361,1000,-967,-361,1000,-1000],[-414,879,0,-344,879,0,-350,989,0],[-484,879,0,-414,879,0,-416,987,0],[-484,879,0,-416,987,0,-484,985,0],[-414,879,0,-350,989,0,-416,987,0],[-484,610,0,-485,0,-9,-484,0,0],[-484,610,0,-485,608,-9,-485,0,-9],[442,0,0,442,610,-9,442,611,0],[442,0,0,442,0,-9,442,610,-9],[442,0,-9,28,9,0,28,0,-9],[28,0,-9,28,9,0,-350,1,0],[-347,994,-9,28,994,0,-350,989,0],[28,994,-9,442,985,-9,442,986,0],[442,0,-9,442,0,0,28,9,0],[28,994,-9,442,986,0,28,994,0],[28,0,-9,-350,1,0,-349,0,-9],[442,610,-9,442,986,0,442,611,0],[442,610,-9,442,985,-9,442,986,0],[-347,994,-9,28,994,-9,28,994,0],[-428,1000,-39,-499,990,-5,-500,1000,-39],[-428,1000,-238,-499,990,-204,-500,1000,-238],[427,1000,-238,500,991,-205,428,991,-204],[427,1000,-204,500,991,-204,499,1000,-171],[427,1000,-403,500,991,-403,499,1000,-370],[427,1000,-602,500,991,-602,499,1000,-569],[427,1000,-801,500,991,-801,499,1000,-768],[427,1000,-1000,500,991,-1000,499,1000,-967],[-428,1000,-436,-499,990,-403,-500,1000,-436],[-428,1000,-635,-499,990,-602,-500,1000,-635],[-428,1000,-834,-499,990,-801,-500,1000,-834],[-428,1000,-204,-500,1000,-171,-499,990,-204],[-428,1000,-403,-500,1000,-370,-499,990,-403],[-428,1000,-602,-500,1000,-569,-499,990,-602],[-428,1000,-801,-500,1000,-768,-499,990,-801],[-428,1000,-1000,-500,1000,-967,-499,990,-1000],[427,1000,-39,500,991,-6,428,991,-6],[427,1000,-39,499,1000,-39,500,991,-6],[427,1000,-238,499,1000,-238,500,991,-205],[427,1000,-436,500,991,-403,428,991,-403],[427,1000,-436,499,1000,-436,500,991,-403],[427,1000,-635,500,991,-602,428,991,-602],[427,1000,-635,499,1000,-635,500,991,-602],[427,1000,-834,500,991,-801,428,991,-801],[427,1000,-834,499,1000,-834,500,991,-801],[427,1000,-470,499,1000,-436,427,1000,-436],[427,1000,-470,499,1000,-470,499,1000,-436],[427,1000,-702,499,1000,-668,427,1000,-668],[427,1000,-702,499,1000,-702,499,1000,-668],[427,1000,-901,499,1000,-867,427,1000,-867],[427,1000,-901,499,1000,-901,499,1000,-867],[-428,1000,-470,-428,1000,-436,-500,1000,-436],[-428,1000,-470,-500,1000,-436,-500,1000,-470],[-428,1000,-702,-428,1000,-668,-500,1000,-668],[-428,1000,-702,-500,1000,-668,-500,1000,-702],[-428,1000,-901,-428,1000,-867,-500,1000,-867],[-428,1000,-901,-500,1000,-867,-500,1000,-901],[-428,1000,-39,-428,1000,-5,-499,990,-5],[-428,1000,-238,-428,1000,-204,-499,990,-204],[-484,879,0,-485,877,-9,-485,608,-9],[-484,879,0,-485,608,-9,-484,610,0],[427,1000,-72,499,1000,-39,427,1000,-39],[427,1000,-72,499,1000,-72,499,1000,-39],[427,1000,-105,499,1000,-72,427,1000,-72],[427,1000,-105,499,1000,-105,499,1000,-72],[427,1000,-138,499,1000,-105,427,1000,-105],[427,1000,-138,499,1000,-138,499,1000,-105],[427,1000,-171,499,1000,-138,427,1000,-138],[427,1000,-171,499,1000,-171,499,1000,-138],[427,1000,-204,499,1000,-171,427,1000,-171],[427,1000,-271,499,1000,-238,427,1000,-238],[427,1000,-271,499,1000,-271,499,1000,-238],[427,1000,-304,499,1000,-271,427,1000,-271],[427,1000,-304,499,1000,-304,499,1000,-271],[427,1000,-337,499,1000,-304,427,1000,-304],[427,1000,-337,499,1000,-337,499,1000,-304],[427,1000,-370,499,1000,-337,427,1000,-337],[427,1000,-370,499,1000,-370,499,1000,-337],[427,1000,-403,499,1000,-370,427,1000,-370],[427,1000,-503,499,1000,-470,427,1000,-470],[427,1000,-503,499,1000,-503,499,1000,-470],[427,1000,-536,499,1000,-503,427,1000,-503],[427,1000,-536,499,1000,-536,499,1000,-503],[427,1000,-569,499,1000,-536,427,1000,-536],[427,1000,-569,499,1000,-569,499,1000,-536],[427,1000,-602,499,1000,-569,427,1000,-569],[427,1000,-668,499,1000,-635,427,1000,-635],[427,1000,-668,499,1000,-668,499,1000,-635],[427,1000,-735,499,1000,-702,427,1000,-702],[427,1000,-735,499,1000,-735,499,1000,-702],[427,1000,-768,499,1000,-735,427,1000,-735],[427,1000,-768,499,1000,-768,499,1000,-735],[427,1000,-801,499,1000,-768,427,1000,-768],[427,1000,-867,499,1000,-834,427,1000,-834],[427,1000,-867,499,1000,-867,499,1000,-834],[427,1000,-934,499,1000,-901,427,1000,-901],[427,1000,-934,499,1000,-934,499,1000,-901],[427,1000,-967,499,1000,-934,427,1000,-934],[427,1000,-967,499,1000,-967,499,1000,-934],[427,1000,-1000,499,1000,-967,427,1000,-967],[-428,1000,-72,-428,1000,-39,-500,1000,-39],[-428,1000,-72,-500,1000,-39,-500,1000,-72],[-428,1000,-105,-428,1000,-72,-500,1000,-72],[-428,1000,-105,-500,1000,-72,-500,1000,-105],[-428,1000,-138,-428,1000,-105,-500,1000,-105],[-428,1000,-138,-500,1000,-105,-500,1000,-138],[-428,1000,-171,-428,1000,-138,-500,1000,-138],[-428,1000,-171,-500,1000,-138,-500,1000,-171],[-428,1000,-204,-428,1000,-171,-500,1000,-171],[-428,1000,-271,-428,1000,-238,-500,1000,-238],[-428,1000,-271,-500,1000,-238,-500,1000,-271],[-428,1000,-304,-428,1000,-271,-500,1000,-271],[-428,1000,-304,-500,1000,-271,-500,1000,-304],[-428,1000,-337,-428,1000,-304,-500,1000,-304],[-428,1000,-337,-500,1000,-304,-500,1000,-337],[-428,1000,-370,-428,1000,-337,-500,1000,-337],[-428,1000,-370,-500,1000,-337,-500,1000,-370],[-428,1000,-403,-428,1000,-370,-500,1000,-370],[-428,1000,-503,-428,1000,-470,-500,1000,-470],[-428,1000,-503,-500,1000,-470,-500,1000,-503],[-428,1000,-536,-428,1000,-503,-500,1000,-503],[-428,1000,-536,-500,1000,-503,-500,1000,-536],[-428,1000,-569,-428,1000,-536,-500,1000,-536],[-428,1000,-569,-500,1000,-536,-500,1000,-569],[-428,1000,-602,-428,1000,-569,-500,1000,-569],[-428,1000,-668,-428,1000,-635,-500,1000,-635],[-428,1000,-668,-500,1000,-635,-500,1000,-668],[-428,1000,-735,-428,1000,-702,-500,1000,-702],[-428,1000,-735,-500,1000,-702,-500,1000,-735],[-428,1000,-768,-428,1000,-735,-500,1000,-735],[-428,1000,-768,-500,1000,-735,-500,1000,-768],[-428,1000,-801,-428,1000,-768,-500,1000,-768],[-428,1000,-867,-428,1000,-834,-500,1000,-834],[-428,1000,-867,-500,1000,-834,-500,1000,-867],[-428,1000,-934,-428,1000,-901,-500,1000,-901],[-428,1000,-934,-500,1000,-901,-500,1000,-934],[-428,1000,-967,-428,1000,-934,-500,1000,-934],[-428,1000,-967,-500,1000,-934,-500,1000,-967],[-428,1000,-1000,-428,1000,-967,-500,1000,-967],[-428,1000,-436,-428,1000,-403,-499,990,-403],[-428,1000,-635,-428,1000,-602,-499,990,-602],[-428,1000,-834,-428,1000,-801,-499,990,-801],[-361,1000,-39,-361,1000,-5,-428,1000,-5],[-361,1000,-39,-428,1000,-5,-428,1000,-39],[-361,1000,-238,-361,1000,-204,-428,1000,-204],[-361,1000,-238,-428,1000,-204,-428,1000,-238],[-361,1000,-470,-361,1000,-436,-428,1000,-436],[-361,1000,-470,-428,1000,-436,-428,1000,-470],[-361,1000,-702,-361,1000,-668,-428,1000,-668],[-361,1000,-702,-428,1000,-668,-428,1000,-702],[-361,1000,-901,-361,1000,-867,-428,1000,-867],[-361,1000,-901,-428,1000,-867,-428,1000,-901],[-361,1000,-72,-361,1000,-39,-428,1000,-39],[-361,1000,-72,-428,1000,-39,-428,1000,-72],[-361,1000,-105,-361,1000,-72,-428,1000,-72],[-361,1000,-105,-428,1000,-72,-428,1000,-105],[-361,1000,-138,-361,1000,-105,-428,1000,-105],[-361,1000,-138,-428,1000,-105,-428,1000,-138],[-361,1000,-171,-361,1000,-138,-428,1000,-138],[-361,1000,-171,-428,1000,-138,-428,1000,-171],[-361,1000,-204,-361,1000,-171,-428,1000,-171],[-361,1000,-204,-428,1000,-171,-428,1000,-204],[-361,1000,-271,-361,1000,-238,-428,1000,-238],[-361,1000,-271,-428,1000,-238,-428,1000,-271],[-361,1000,-304,-361,1000,-271,-428,1000,-271],[-361,1000,-304,-428,1000,-271,-428,1000,-304],[-361,1000,-337,-361,1000,-304,-428,1000,-304],[-361,1000,-337,-428,1000,-304,-428,1000,-337],[-361,1000,-370,-361,1000,-337,-428,1000,-337],[-361,1000,-370,-428,1000,-337,-428,1000,-370],[-361,1000,-403,-361,1000,-370,-428,1000,-370],[-361,1000,-403,-428,1000,-370,-428,1000,-403],[-361,1000,-436,-361,1000,-403,-428,1000,-403],[-361,1000,-436,-428,1000,-403,-428,1000,-436],[-361,1000,-503,-361,1000,-470,-428,1000,-470],[-361,1000,-503,-428,1000,-470,-428,1000,-503],[-361,1000,-536,-361,1000,-503,-428,1000,-503],[-361,1000,-536,-428,1000,-503,-428,1000,-536],[-361,1000,-569,-361,1000,-536,-428,1000,-536],[-361,1000,-569,-428,1000,-536,-428,1000,-569],[-361,1000,-602,-361,1000,-569,-428,1000,-569],[-361,1000,-602,-428,1000,-569,-428,1000,-602],[-361,1000,-635,-361,1000,-602,-428,1000,-602],[-361,1000,-635,-428,1000,-602,-428,1000,-635],[-361,1000,-668,-361,1000,-635,-428,1000,-635],[-361,1000,-668,-428,1000,-635,-428,1000,-668],[-361,1000,-735,-361,1000,-702,-428,1000,-702],[-361,1000,-735,-428,1000,-702,-428,1000,-735],[-361,1000,-768,-361,1000,-735,-428,1000,-735],[-361,1000,-768,-428,1000,-735,-428,1000,-768],[-361,1000,-801,-361,1000,-768,-428,1000,-768],[-361,1000,-801,-428,1000,-768,-428,1000,-801],[-361,1000,-834,-361,1000,-801,-428,1000,-801],[-361,1000,-834,-428,1000,-801,-428,1000,-834],[-361,1000,-867,-361,1000,-834,-428,1000,-834],[-361,1000,-867,-428,1000,-834,-428,1000,-867],[-361,1000,-934,-361,1000,-901,-428,1000,-901],[-361,1000,-934,-428,1000,-901,-428,1000,-934],[-361,1000,-967,-361,1000,-934,-428,1000,-934],[-361,1000,-967,-428,1000,-934,-428,1000,-967],[-361,1000,-1000,-361,1000,-967,-428,1000,-967],[-361,1000,-1000,-428,1000,-967,-428,1000,-1000],[28,611,0,25,879,0,34,611,0],[-484,985,0,-485,984,-9,-485,877,-9],[-484,985,0,-485,877,-9,-484,879,0],[28,611,0,28,879,0,25,879,0],[-485,984,-9,-415,994,-9,-416,987,0],[-415,994,-9,-350,989,0,-416,987,0],[-415,994,-9,-347,994,-9,-350,989,0],[-485,0,-9,-415,0,-9,-415,0,0],[-485,0,-9,-415,0,0,-484,0,0],[-485,984,-9,-416,987,0,-484,985,0],[-349,0,-9,-415,0,0,-415,0,-9],[-349,0,-9,-350,1,0,-415,0,0],[-344,879,0,25,879,0,28,879,0],[-344,611,0,28,611,0,34,611,0]],[[-461,0,0,450,999,0,-461,999,0],[-461,0,0,450,0,0,450,999,0],[-461,0,-250,450,999,-250,-461,999,-250],[-461,0,-250,450,0,-250,450,999,-250],[-461,0,-500,450,999,-500,-461,999,-500],[-461,0,-500,450,0,-500,450,999,-500],[-461,0,-750,450,999,-750,-461,999,-750],[-461,0,-750,450,0,-750,450,999,-750],[-494,4,-249,493,4,-156,-494,4,-156],[-494,4,-249,493,4,-249,493,4,-156],[-494,4,-499,493,4,-406,-494,4,-406],[-494,4,-499,493,4,-499,493,4,-406],[-494,4,-749,493,4,-656,-494,4,-656],[-494,4,-749,493,4,-749,493,4,-656],[-494,4,-999,493,4,-906,-494,4,-906],[-494,4,-999,493,4,-999,493,4,-906],[-494,999,-249,493,999,-157,-494,999,-157],[-494,999,-249,493,999,-249,493,999,-157],[-494,999,-499,493,999,-408,-494,999,-408],[-494,999,-499,493,999,-499,493,999,-408],[-494,999,-749,493,999,-658,-494,999,-658],[-494,999,-749,493,999,-749,493,999,-658],[-494,999,-999,493,999,-908,-494,999,-908],[-494,999,-999,493,999,-999,493,999,-908],[-494,999,-79,493,999,0,-494,999,0],[-494,999,-79,493,999,-79,493,999,0],[-494,999,-329,493,999,-250,-494,999,-250],[-494,999,-329,493,999,-329,493,999,-250],[-494,999,-408,493,999,-329,-494,999,-329],[-494,999,-408,493,999,-408,493,999,-329],[-494,999,-579,493,999,-500,-494,999,-500],[-494,999,-579,493,999,-579,493,999,-500],[-494,999,-658,493,999,-579,-494,999,-579],[-494,999,-658,493,999,-658,493,999,-579],[-494,999,-829,493,999,-750,-494,999,-750],[-494,999,-829,493,999,-829,493,999,-750],[-494,999,-908,493,999,-829,-494,999,-829],[-494,999,-908,493,999,-908,493,999,-829],[-494,999,-157,493,999,-79,-494,999,-79],[-494,999,-157,493,999,-157,493,999,-79],[-494,4,-78,493,4,0,-494,4,0],[-494,4,-78,493,4,-78,493,4,0],[-494,4,-156,493,4,-78,-494,4,-78],[-494,4,-156,493,4,-156,493,4,-78],[-494,4,-328,493,4,-250,-494,4,-250],[-494,4,-328,493,4,-328,493,4,-250],[-494,4,-406,493,4,-328,-494,4,-328],[-494,4,-406,493,4,-406,493,4,-328],[-494,4,-578,493,4,-500,-494,4,-500],[-494,4,-578,493,4,-578,493,4,-500],[-494,4,-656,493,4,-578,-494,4,-578],[-494,4,-656,493,4,-656,493,4,-578],[-494,4,-828,493,4,-750,-494,4,-750],[-494,4,-828,493,4,-828,493,4,-750],[-494,4,-906,493,4,-828,-494,4,-828],[-494,4,-906,493,4,-906,493,4,-828],[450,0,0,500,999,0,450,999,0],[450,0,0,500,0,0,500,999,0],[450,0,-247,500,999,-247,450,999,-247],[450,0,-247,500,0,-247,500,999,-247],[450,0,-497,500,999,-497,450,999,-497],[450,0,-497,500,0,-497,500,999,-497],[450,0,-747,500,999,-747,450,999,-747],[450,0,-747,500,0,-747,500,999,-747],[-500,0,0,-461,999,0,-500,999,0],[-500,0,0,-461,0,0,-461,999,0],[-500,0,-247,-461,999,-247,-500,999,-247],[-500,0,-247,-461,0,-247,-461,999,-247],[-500,0,-497,-461,999,-497,-500,999,-497],[-500,0,-497,-461,0,-497,-461,999,-497],[-500,0,-747,-461,999,-747,-500,999,-747],[-500,0,-747,-461,0,-747,-461,999,-747],[500,0,-250,500,999,-247,500,0,-247],[500,0,-250,500,999,-250,500,999,-247],[500,0,-500,500,999,-497,500,0,-497],[500,0,-500,500,999,-500,500,999,-497],[500,0,-750,500,999,-747,500,0,-747],[500,0,-750,500,999,-750,500,999,-747],[450,999,-250,450,0,-247,450,999,-247],[450,999,-250,450,0,-250,450,0,-247],[450,999,-500,450,0,-497,450,999,-497],[450,999,-500,450,0,-500,450,0,-497],[450,999,-750,450,0,-747,450,999,-747],[450,999,-750,450,0,-750,450,0,-747],[-461,0,-250,-461,999,-247,-461,0,-247],[-461,0,-250,-461,999,-250,-461,999,-247],[-461,0,-500,-461,999,-497,-461,0,-497],[-461,0,-500,-461,999,-500,-461,999,-497],[-461,0,-750,-461,999,-747,-461,0,-747],[-461,0,-750,-461,999,-750,-461,999,-747],[-500,999,-250,-500,0,-247,-500,999,-247],[-500,999,-250,-500,0,-250,-500,0,-247],[-500,999,-500,-500,0,-497,-500,999,-497],[-500,999,-500,-500,0,-500,-500,0,-497],[-500,999,-750,-500,0,-747,-500,999,-747],[-500,999,-750,-500,0,-750,-500,0,-747],[499,497,-83,499,374,-60,499,497,-60],[499,497,-83,499,374,-83,499,374,-60],[499,497,-333,499,374,-310,499,497,-310],[499,497,-333,499,374,-333,499,374,-310],[499,497,-583,499,374,-560,499,497,-560],[499,497,-583,499,374,-583,499,374,-560],[499,497,-833,499,374,-810,499,497,-810],[499,497,-833,499,374,-833,499,374,-810],[499,601,-60,499,601,-83,499,497,-83],[499,601,-60,499,497,-83,499,497,-60],[499,601,-310,499,601,-333,499,497,-333],[499,601,-310,499,497,-333,499,497,-310],[499,601,-560,499,601,-583,499,497,-583],[499,601,-560,499,497,-583,499,497,-560],[499,601,-810,499,601,-833,499,497,-833],[499,601,-810,499,497,-833,499,497,-810],[499,497,-42,499,497,-60,499,374,-60],[499,497,-42,499,374,-60,499,374,-42],[499,497,-83,499,497,-101,499,374,-101],[499,497,-83,499,374,-101,499,374,-83],[499,497,-125,499,497,-143,499,374,-143],[499,497,-125,499,374,-143,499,374,-125],[499,497,-208,499,497,-226,499,374,-226],[499,497,-208,499,374,-226,499,374,-208],[499,497,-292,499,497,-310,499,374,-310],[499,497,-292,499,374,-310,499,374,-292],[499,497,-333,499,497,-351,499,374,-351],[499,497,-333,499,374,-351,499,374,-333],[499,497,-375,499,497,-393,499,374,-393],[499,497,-375,499,374,-393,499,374,-375],[499,497,-458,499,497,-476,499,374,-476],[499,497,-458,499,374,-476,499,374,-458],[499,497,-542,499,497,-560,499,374,-560],[499,497,-542,499,374,-560,499,374,-542],[499,497,-583,499,497,-601,499,374,-601],[499,497,-583,499,374,-601,499,374,-583],[499,497,-625,499,497,-643,499,374,-643],[499,497,-625,499,374,-643,499,374,-625],[499,497,-708,499,497,-726,499,374,-726],[499,497,-708,499,374,-726,499,374,-708],[499,497,-792,499,497,-810,499,374,-810],[499,497,-792,499,374,-810,499,374,-792],[499,497,-833,499,497,-851,499,374,-851],[499,497,-833,499,374,-851,499,374,-833],[499,497,-875,499,497,-893,499,374,-893],[499,497,-875,499,374,-893,499,374,-875],[499,497,-917,499,497,-935,499,374,-935],[499,497,-917,499,374,-935,499,374,-917],[499,497,-958,499,497,-976,499,374,-976],[499,497,-958,499,374,-976,499,374,-958],[-499,497,-42,-499,619,-60,-499,619,-42],[-499,497,-42,-499,497,-60,-499,619,-60],[-499,497,-125,-499,619,-143,-499,619,-125],[-499,497,-125,-499,497,-143,-499,619,-143],[-499,497,-167,-499,619,-185,-499,619,-167],[-499,497,-167,-499,497,-185,-499,619,-185],[-499,497,-208,-499,619,-226,-499,619,-208],[-499,497,-208,-499,497,-226,-499,619,-226],[-499,497,-292,-499,619,-310,-499,619,-292],[-499,497,-292,-499,497,-310,-499,619,-310],[-499,497,-375,-499,619,-393,-499,619,-375],[-499,497,-375,-499,497,-393,-499,619,-393],[-499,497,-417,-499,619,-435,-499,619,-417],[-499,497,-417,-499,497,-435,-499,619,-435],[-499,497,-458,-499,619,-476,-499,619,-458],[-499,497,-458,-499,497,-476,-499,619,-476],[-499,497,-542,-499,619,-560,-499,619,-542],[-499,497,-542,-499,497,-560,-499,619,-560],[-499,497,-625,-499,619,-643,-499,619,-625],[-499,497,-625,-499,497,-643,-499,619,-643],[-499,497,-667,-499,619,-685,-499,619,-667],[-499,497,-667,-499,497,-685,-499,619,-685],[-499,497,-708,-499,619,-726,-499,619,-708],[-499,497,-708,-499,497,-726,-499,619,-726],[-499,497,-792,-499,619,-810,-499,619,-792],[-499,497,-792,-499,497,-810,-499,619,-810],[-499,497,-834,-499,619,-852,-499,619,-834],[-499,497,-834,-499,497,-852,-499,619,-852],[-499,497,-875,-499,619,-893,-499,619,-875],[-499,497,-875,-499,497,-893,-499,619,-893],[-499,497,-917,-499,619,-935,-499,619,-917],[-499,497,-917,-499,497,-935,-499,619,-935],[-499,497,-958,-499,619,-976,-499,619,-958],[-499,497,-958,-499,497,-976,-499,619,-976],[499,497,-167,499,497,-184,499,374,-184],[499,497,-167,499,374,-184,499,374,-167],[499,497,-417,499,497,-434,499,374,-434],[499,497,-417,499,374,-434,499,374,-417],[499,497,-667,499,497,-684,499,374,-684],[499,497,-667,499,374,-684,499,374,-667],[-499,497,-84,-499,619,-101,-499,619,-84],[-499,497,-84,-499,497,-101,-499,619,-101],[-499,497,-334,-499,619,-351,-499,619,-334],[-499,497,-334,-499,497,-351,-499,619,-351],[-499,497,-584,-499,619,-601,-499,619,-584],[-499,497,-584,-499,497,-601,-499,619,-601],[-499,497,-42,-499,392,-42,-499,392,-60],[-499,497,-42,-499,392,-60,-499,497,-60],[-499,497,-125,-499,392,-125,-499,392,-143],[-499,497,-125,-499,392,-143,-499,497,-143],[-499,497,-167,-499,392,-167,-499,392,-185],[-499,497,-167,-499,392,-185,-499,497,-185],[-499,497,-208,-499,392,-208,-499,392,-226],[-499,497,-208,-499,392,-226,-499,497,-226],[-499,497,-292,-499,392,-292,-499,392,-310],[-499,497,-292,-499,392,-310,-499,497,-310],[-499,497,-375,-499,392,-375,-499,392,-393],[-499,497,-375,-499,392,-393,-499,497,-393],[-499,497,-417,-499,392,-417,-499,392,-435],[-499,497,-417,-499,392,-435,-499,497,-435],[-499,497,-458,-499,392,-458,-499,392,-476],[-499,497,-458,-499,392,-476,-499,497,-476],[-499,497,-542,-499,392,-542,-499,392,-560],[-499,497,-542,-499,392,-560,-499,497,-560],[-499,497,-625,-499,392,-625,-499,392,-643],[-499,497,-625,-499,392,-643,-499,497,-643],[-499,497,-667,-499,392,-667,-499,392,-685],[-499,497,-667,-499,392,-685,-499,497,-685],[-499,497,-708,-499,392,-708,-499,392,-726],[-499,497,-708,-499,392,-726,-499,497,-726],[-499,497,-792,-499,392,-792,-499,392,-810],[-499,497,-792,-499,392,-810,-499,497,-810],[-499,497,-834,-499,392,-834,-499,392,-852],[-499,497,-834,-499,392,-852,-499,497,-852],[-499,497,-875,-499,392,-875,-499,392,-893],[-499,497,-875,-499,392,-893,-499,497,-893],[-499,497,-917,-499,392,-917,-499,392,-935],[-499,497,-917,-499,392,-935,-499,497,-935],[-499,497,-958,-499,392,-958,-499,392,-976],[-499,497,-958,-499,392,-976,-499,497,-976],[499,497,-42,499,601,-42,499,601,-60],[499,497,-42,499,601,-60,499,497,-60],[499,497,-83,499,601,-83,499,601,-101],[499,497,-83,499,601,-101,499,497,-101],[499,497,-125,499,601,-125,499,601,-143],[499,497,-125,499,601,-143,499,497,-143],[499,497,-208,499,601,-208,499,601,-226],[499,497,-208,499,601,-226,499,497,-226],[499,497,-292,499,601,-292,499,601,-310],[499,497,-292,499,601,-310,499,497,-310],[499,497,-333,499,601,-333,499,601,-351],[499,497,-333,499,601,-351,499,497,-351],[499,497,-375,499,601,-375,499,601,-393],[499,497,-375,499,601,-393,499,497,-393],[499,497,-458,499,601,-458,499,601,-476],[499,497,-458,499,601,-476,499,497,-476],[499,497,-542,499,601,-542,499,601,-560],[499,497,-542,499,601,-560,499,497,-560],[499,497,-583,499,601,-583,499,601,-601],[499,497,-583,499,601,-601,499,497,-601],[499,497,-625,499,601,-625,499,601,-643],[499,497,-625,499,601,-643,499,497,-643],[499,497,-708,499,601,-708,499,601,-726],[499,497,-708,499,601,-726,499,497,-726],[499,497,-792,499,601,-792,499,601,-810],[499,497,-792,499,601,-810,499,497,-810],[499,497,-833,499,601,-833,499,601,-851],[499,497,-833,499,601,-851,499,497,-851],[499,497,-875,499,601,-875,499,601,-893],[499,497,-875,499,601,-893,499,497,-893],[499,497,-917,499,601,-917,499,601,-935],[499,497,-917,499,601,-935,499,497,-935],[499,497,-958,499,601,-958,499,601,-976],[499,497,-958,499,601,-976,499,497,-976],[499,497,-3,499,497,-18,499,374,-18],[499,497,-3,499,374,-18,499,374,-3],[499,497,-253,499,497,-268,499,374,-268],[499,497,-253,499,374,-268,499,374,-253],[499,497,-503,499,497,-518,499,374,-518],[499,497,-503,499,374,-518,499,374,-503],[499,497,-753,499,497,-768,499,374,-768],[499,497,-753,499,374,-768,499,374,-753],[-499,497,-3,-499,619,-18,-499,619,-3],[-499,497,-3,-499,497,-18,-499,619,-18],[-499,497,-253,-499,619,-268,-499,619,-253],[-499,497,-253,-499,497,-268,-499,619,-268],[-499,497,-84,-499,392,-84,-499,392,-101],[-499,497,-84,-499,392,-101,-499,497,-101],[-499,497,-334,-499,392,-334,-499,392,-351],[-499,497,-334,-499,392,-351,-499,497,-351],[-499,497,-584,-499,392,-584,-499,392,-601],[-499,497,-584,-499,392,-601,-499,497,-601],[499,497,-167,499,601,-167,499,601,-184],[499,497,-167,499,601,-184,499,497,-184],[499,497,-417,499,601,-417,499,601,-434],[499,497,-417,499,601,-434,499,497,-434],[499,497,-667,499,601,-667,499,601,-684],[499,497,-667,499,601,-684,499,497,-684],[-499,497,-504,-499,619,-518,-499,619,-504],[-499,497,-504,-499,497,-518,-499,619,-518],[-499,497,-754,-499,619,-768,-499,619,-754],[-499,497,-754,-499,497,-768,-499,619,-768],[-499,497,-3,-499,392,-3,-499,392,-18],[-499,497,-3,-499,392,-18,-499,497,-18],[-499,497,-253,-499,392,-253,-499,392,-268],[-499,497,-253,-499,392,-268,-499,497,-268],[499,497,-3,499,601,-3,499,601,-18],[499,497,-3,499,601,-18,499,497,-18],[499,497,-253,499,601,-253,499,601,-268],[499,497,-253,499,601,-268,499,497,-268],[499,497,-503,499,601,-503,499,601,-518],[499,497,-503,499,601,-518,499,497,-518],[499,497,-753,499,601,-753,499,601,-768],[499,497,-753,499,601,-768,499,497,-768],[499,497,-18,499,497,-30,499,374,-30],[499,497,-18,499,374,-30,499,374,-18],[499,497,-30,499,497,-42,499,374,-42],[499,497,-30,499,374,-42,499,374,-30],[499,497,-101,499,497,-113,499,374,-113],[499,497,-101,499,374,-113,499,374,-101],[499,497,-113,499,497,-125,499,374,-125],[499,497,-113,499,374,-125,499,374,-113],[499,497,-143,499,497,-155,499,374,-155],[499,497,-143,499,374,-155,499,374,-143],[499,497,-155,499,497,-167,499,374,-167],[499,497,-155,499,374,-167,499,374,-155],[499,497,-184,499,497,-196,499,374,-196],[499,497,-184,499,374,-196,499,374,-184],[499,497,-196,499,497,-208,499,374,-208],[499,497,-196,499,374,-208,499,374,-196],[499,497,-226,499,497,-238,499,374,-238],[499,497,-226,499,374,-238,499,374,-226],[499,497,-238,499,497,-250,499,374,-250],[499,497,-238,499,374,-250,499,374,-238],[499,497,-268,499,497,-280,499,374,-280],[499,497,-268,499,374,-280,499,374,-268],[499,497,-280,499,497,-292,499,374,-292],[499,497,-280,499,374,-292,499,374,-280],[499,497,-351,499,497,-363,499,374,-363],[499,497,-351,499,374,-363,499,374,-351],[499,497,-363,499,497,-375,499,374,-375],[499,497,-363,499,374,-375,499,374,-363],[499,497,-393,499,497,-405,499,374,-405],[499,497,-393,499,374,-405,499,374,-393],[499,497,-405,499,497,-417,499,374,-417],[499,497,-405,499,374,-417,499,374,-405],[499,497,-434,499,497,-446,499,374,-446],[499,497,-434,499,374,-446,499,374,-434],[499,497,-446,499,497,-458,499,374,-458],[499,497,-446,499,374,-458,499,374,-446],[499,497,-476,499,497,-488,499,374,-488],[499,497,-476,499,374,-488,499,374,-476],[499,497,-488,499,497,-500,499,374,-500],[499,497,-488,499,374,-500,499,374,-488],[499,497,-518,499,497,-530,499,374,-530],[499,497,-518,499,374,-530,499,374,-518],[499,497,-530,499,497,-542,499,374,-542],[499,497,-530,499,374,-542,499,374,-530],[499,497,-601,499,497,-613,499,374,-613],[499,497,-601,499,374,-613,499,374,-601],[499,497,-613,499,497,-625,499,374,-625],[499,497,-613,499,374,-625,499,374,-613],[499,497,-643,499,497,-655,499,374,-655],[499,497,-643,499,374,-655,499,374,-643],[499,497,-655,499,497,-667,499,374,-667],[499,497,-655,499,374,-667,499,374,-655],[499,497,-684,499,497,-696,499,374,-696],[499,497,-684,499,374,-696,499,374,-684],[499,497,-696,499,497,-708,499,374,-708],[499,497,-696,499,374,-708,499,374,-696],[499,497,-726,499,497,-738,499,374,-738],[499,497,-726,499,374,-738,499,374,-726],[499,497,-738,499,497,-750,499,374,-750],[499,497,-738,499,374,-750,499,374,-738],[499,497,-768,499,497,-780,499,374,-780],[499,497,-768,499,374,-780,499,374,-768],[499,497,-780,499,497,-792,499,374,-792],[499,497,-780,499,374,-792,499,374,-780],[499,497,-851,499,497,-863,499,374,-863],[499,497,-851,499,374,-863,499,374,-851],[499,497,-863,499,497,-875,499,374,-875],[499,497,-863,499,374,-875,499,374,-863],[499,497,-893,499,497,-905,499,374,-905],[499,497,-893,499,374,-905,499,374,-893],[499,497,-905,499,497,-917,499,374,-917],[499,497,-905,499,374,-917,499,374,-905],[499,497,-946,499,497,-958,499,374,-958],[499,497,-946,499,374,-958,499,374,-946],[499,497,-976,499,497,-988,499,374,-988],[499,497,-976,499,374,-988,499,374,-976],[499,497,-988,499,497,-1000,499,374,-1000],[499,497,-988,499,374,-1000,499,374,-988],[-499,497,-504,-499,392,-504,-499,392,-518],[-499,497,-504,-499,392,-518,-499,497,-518],[-499,497,-754,-499,392,-754,-499,392,-768],[-499,497,-754,-499,392,-768,-499,497,-768],[-499,497,-18,-499,619,-30,-499,619,-18],[-499,497,-18,-499,497,-30,-499,619,-30],[-499,497,-30,-499,619,-42,-499,619,-30],[-499,497,-30,-499,497,-42,-499,619,-42],[-499,497,-60,-499,619,-72,-499,619,-60],[-499,497,-60,-499,497,-72,-499,619,-72],[-499,497,-72,-499,619,-84,-499,619,-72],[-499,497,-72,-499,497,-84,-499,619,-84],[-499,497,-101,-499,619,-113,-499,619,-101],[-499,497,-101,-499,497,-113,-499,619,-113],[-499,497,-113,-499,619,-125,-499,619,-113],[-499,497,-113,-499,497,-125,-499,619,-125],[-499,497,-143,-499,619,-155,-499,619,-143],[-499,497,-143,-499,497,-155,-499,619,-155],[-499,497,-155,-499,619,-167,-499,619,-155],[-499,497,-155,-499,497,-167,-499,619,-167],[-499,497,-196,-499,619,-208,-499,619,-196],[-499,497,-196,-499,497,-208,-499,619,-208],[-499,497,-226,-499,619,-238,-499,619,-226],[-499,497,-226,-499,497,-238,-499,619,-238],[-499,497,-238,-499,619,-250,-499,619,-238],[-499,497,-238,-499,497,-250,-499,619,-250],[-499,497,-268,-499,619,-280,-499,619,-268],[-499,497,-268,-499,497,-280,-499,619,-280],[-499,497,-280,-499,619,-292,-499,619,-280],[-499,497,-280,-499,497,-292,-499,619,-292],[-499,497,-310,-499,619,-322,-499,619,-310],[-499,497,-310,-499,497,-322,-499,619,-322],[-499,497,-322,-499,619,-334,-499,619,-322],[-499,497,-322,-499,497,-334,-499,619,-334],[-499,497,-351,-499,619,-363,-499,619,-351],[-499,497,-351,-499,497,-363,-499,619,-363],[-499,497,-363,-499,619,-375,-499,619,-363],[-499,497,-363,-499,497,-375,-499,619,-375],[-499,497,-393,-499,619,-405,-499,619,-393],[-499,497,-393,-499,497,-405,-499,619,-405],[-499,497,-405,-499,619,-417,-499,619,-405],[-499,497,-405,-499,497,-417,-499,619,-417],[-499,497,-435,-499,619,-447,-499,619,-435],[-499,497,-435,-499,497,-447,-499,619,-447],[-499,497,-476,-499,619,-488,-499,619,-476],[-499,497,-476,-499,497,-488,-499,619,-488],[-499,497,-488,-499,619,-500,-499,619,-488],[-499,497,-488,-499,497,-500,-499,619,-500],[-499,497,-518,-499,619,-530,-499,619,-518],[-499,497,-518,-499,497,-530,-499,619,-530],[-499,497,-530,-499,619,-542,-499,619,-530],[-499,497,-530,-499,497,-542,-499,619,-542],[-499,497,-560,-499,619,-572,-499,619,-560],[-499,497,-560,-499,497,-572,-499,619,-572],[-499,497,-572,-499,619,-584,-499,619,-572],[-499,497,-572,-499,497,-584,-499,619,-584],[-499,497,-601,-499,619,-613,-499,619,-601],[-499,497,-601,-499,497,-613,-499,619,-613],[-499,497,-613,-499,619,-625,-499,619,-613],[-499,497,-613,-499,497,-625,-499,619,-625],[-499,497,-643,-499,619,-655,-499,619,-643],[-499,497,-643,-499,497,-655,-499,619,-655],[-499,497,-655,-499,619,-667,-499,619,-655],[-499,497,-655,-499,497,-667,-499,619,-667],[-499,497,-685,-499,619,-697,-499,619,-685],[-499,497,-685,-499,497,-697,-499,619,-697],[-499,497,-726,-499,619,-738,-499,619,-726],[-499,497,-726,-499,497,-738,-499,619,-738],[-499,497,-738,-499,619,-750,-499,619,-738],[-499,497,-738,-499,497,-750,-499,619,-750],[-499,497,-768,-499,619,-780,-499,619,-768],[-499,497,-768,-499,497,-780,-499,619,-780],[-499,497,-780,-499,619,-792,-499,619,-780],[-499,497,-780,-499,497,-792,-499,619,-792],[-499,497,-810,-499,619,-822,-499,619,-810],[-499,497,-810,-499,497,-822,-499,619,-822],[-499,497,-822,-499,619,-834,-499,619,-822],[-499,497,-822,-499,497,-834,-499,619,-834],[-499,497,-863,-499,619,-875,-499,619,-863],[-499,497,-863,-499,497,-875,-499,619,-875],[-499,497,-893,-499,619,-905,-499,619,-893],[-499,497,-893,-499,497,-905,-499,619,-905],[-499,497,-905,-499,619,-917,-499,619,-905],[-499,497,-905,-499,497,-917,-499,619,-917],[-499,497,-935,-499,619,-947,-499,619,-935],[-499,497,-935,-499,497,-947,-499,619,-947],[-499,497,-976,-499,619,-988,-499,619,-976],[-499,497,-976,-499,497,-988,-499,619,-988],[-499,497,-988,-499,619,-1000,-499,619,-988],[-499,497,-988,-499,497,-1000,-499,619,-1000],[499,497,-935,499,497,-946,499,374,-946],[499,497,-935,499,374,-946,499,374,-935],[-499,497,-185,-499,619,-196,-499,619,-185],[-499,497,-185,-499,497,-196,-499,619,-196],[-499,497,-447,-499,619,-458,-499,619,-447],[-499,497,-447,-499,497,-458,-499,619,-458],[-499,497,-697,-499,619,-708,-499,619,-697],[-499,497,-697,-499,497,-708,-499,619,-708],[-499,497,-852,-499,619,-863,-499,619,-852],[-499,497,-852,-499,497,-863,-499,619,-863],[-499,497,-947,-499,619,-958,-499,619,-947],[-499,497,-947,-499,497,-958,-499,619,-958],[-499,497,-18,-499,392,-18,-499,392,-30],[-499,497,-18,-499,392,-30,-499,497,-30],[-499,497,-30,-499,392,-30,-499,392,-42],[-499,497,-30,-499,392,-42,-499,497,-42],[-499,497,-60,-499,392,-60,-499,392,-72],[-499,497,-60,-499,392,-72,-499,497,-72],[-499,497,-72,-499,392,-72,-499,392,-84],[-499,497,-72,-499,392,-84,-499,497,-84],[-499,497,-101,-499,392,-101,-499,392,-113],[-499,497,-101,-499,392,-113,-499,497,-113],[-499,497,-113,-499,392,-113,-499,392,-125],[-499,497,-113,-499,392,-125,-499,497,-125],[-499,497,-143,-499,392,-143,-499,392,-155],[-499,497,-143,-499,392,-155,-499,497,-155],[-499,497,-155,-499,392,-155,-499,392,-167],[-499,497,-155,-499,392,-167,-499,497,-167],[-499,497,-196,-499,392,-196,-499,392,-208],[-499,497,-196,-499,392,-208,-499,497,-208],[-499,497,-226,-499,392,-226,-499,392,-238],[-499,497,-226,-499,392,-238,-499,497,-238],[-499,497,-238,-499,392,-238,-499,392,-250],[-499,497,-238,-499,392,-250,-499,497,-250],[-499,497,-268,-499,392,-268,-499,392,-280],[-499,497,-268,-499,392,-280,-499,497,-280],[-499,497,-280,-499,392,-280,-499,392,-292],[-499,497,-280,-499,392,-292,-499,497,-292],[-499,497,-310,-499,392,-310,-499,392,-322],[-499,497,-310,-499,392,-322,-499,497,-322],[-499,497,-322,-499,392,-322,-499,392,-334],[-499,497,-322,-499,392,-334,-499,497,-334],[-499,497,-351,-499,392,-351,-499,392,-363],[-499,497,-351,-499,392,-363,-499,497,-363],[-499,497,-363,-499,392,-363,-499,392,-375],[-499,497,-363,-499,392,-375,-499,497,-375],[-499,497,-393,-499,392,-393,-499,392,-405],[-499,497,-393,-499,392,-405,-499,497,-405],[-499,497,-405,-499,392,-405,-499,392,-417],[-499,497,-405,-499,392,-417,-499,497,-417],[-499,497,-435,-499,392,-435,-499,392,-447],[-499,497,-435,-499,392,-447,-499,497,-447],[-499,497,-476,-499,392,-476,-499,392,-488],[-499,497,-476,-499,392,-488,-499,497,-488],[-499,497,-488,-499,392,-488,-499,392,-500],[-499,497,-488,-499,392,-500,-499,497,-500],[-499,497,-518,-499,392,-518,-499,392,-530],[-499,497,-518,-499,392,-530,-499,497,-530],[-499,497,-530,-499,392,-530,-499,392,-542],[-499,497,-530,-499,392,-542,-499,497,-542],[-499,497,-560,-499,392,-560,-499,392,-572],[-499,497,-560,-499,392,-572,-499,497,-572],[-499,497,-572,-499,392,-572,-499,392,-584],[-499,497,-572,-499,392,-584,-499,497,-584],[-499,497,-601,-499,392,-601,-499,392,-613],[-499,497,-601,-499,392,-613,-499,497,-613],[-499,497,-613,-499,392,-613,-499,392,-625],[-499,497,-613,-499,392,-625,-499,497,-625],[-499,497,-643,-499,392,-643,-499,392,-655],[-499,497,-643,-499,392,-655,-499,497,-655],[-499,497,-655,-499,392,-655,-499,392,-667],[-499,497,-655,-499,392,-667,-499,497,-667],[-499,497,-685,-499,392,-685,-499,392,-697],[-499,497,-685,-499,392,-697,-499,497,-697],[-499,497,-726,-499,392,-726,-499,392,-738],[-499,497,-726,-499,392,-738,-499,497,-738],[-499,497,-738,-499,392,-738,-499,392,-750],[-499,497,-738,-499,392,-750,-499,497,-750],[-499,497,-768,-499,392,-768,-499,392,-780],[-499,497,-768,-499,392,-780,-499,497,-780],[-499,497,-780,-499,392,-780,-499,392,-792],[-499,497,-780,-499,392,-792,-499,497,-792],[-499,497,-810,-499,392,-810,-499,392,-822],[-499,497,-810,-499,392,-822,-499,497,-822],[-499,497,-822,-499,392,-822,-499,392,-834],[-499,497,-822,-499,392,-834,-499,497,-834],[-499,497,-863,-499,392,-863,-499,392,-875],[-499,497,-863,-499,392,-875,-499,497,-875],[-499,497,-893,-499,392,-893,-499,392,-905],[-499,497,-893,-499,392,-905,-499,497,-905],[-499,497,-905,-499,392,-905,-499,392,-917],[-499,497,-905,-499,392,-917,-499,497,-917],[-499,497,-935,-499,392,-935,-499,392,-947],[-499,497,-935,-499,392,-947,-499,497,-947],[-499,497,-976,-499,392,-976,-499,392,-988],[-499,497,-976,-499,392,-988,-499,497,-988],[-499,497,-988,-499,392,-988,-499,392,-1000],[-499,497,-988,-499,392,-1000,-499,497,-1000],[499,497,-18,499,601,-18,499,601,-30],[499,497,-18,499,601,-30,499,497,-30],[499,497,-30,499,601,-30,499,601,-42],[499,497,-30,499,601,-42,499,497,-42],[499,497,-101,499,601,-101,499,601,-113],[499,497,-101,499,601,-113,499,497,-113],[499,497,-113,499,601,-113,499,601,-125],[499,497,-113,499,601,-125,499,497,-125],[499,497,-143,499,601,-143,499,601,-155],[499,497,-143,499,601,-155,499,497,-155],[499,497,-155,499,601,-155,499,601,-167],[499,497,-155,499,601,-167,499,497,-167],[499,497,-184,499,601,-184,499,601,-196],[499,497,-184,499,601,-196,499,497,-196],[499,497,-196,499,601,-196,499,601,-208],[499,497,-196,499,601,-208,499,497,-208],[499,497,-226,499,601,-226,499,601,-238],[499,497,-226,499,601,-238,499,497,-238],[499,497,-238,499,601,-238,499,601,-250],[499,497,-238,499,601,-250,499,497,-250],[499,497,-268,499,601,-268,499,601,-280],[499,497,-268,499,601,-280,499,497,-280],[499,497,-280,499,601,-280,499,601,-292],[499,497,-280,499,601,-292,499,497,-292],[499,497,-351,499,601,-351,499,601,-363],[499,497,-351,499,601,-363,499,497,-363],[499,497,-363,499,601,-363,499,601,-375],[499,497,-363,499,601,-375,499,497,-375],[499,497,-393,499,601,-393,499,601,-405],[499,497,-393,499,601,-405,499,497,-405],[499,497,-405,499,601,-405,499,601,-417],[499,497,-405,499,601,-417,499,497,-417],[499,497,-434,499,601,-434,499,601,-446],[499,497,-434,499,601,-446,499,497,-446],[499,497,-446,499,601,-446,499,601,-458],[499,497,-446,499,601,-458,499,497,-458],[499,497,-476,499,601,-476,499,601,-488],[499,497,-476,499,601,-488,499,497,-488],[499,497,-488,499,601,-488,499,601,-500],[499,497,-488,499,601,-500,499,497,-500],[499,497,-518,499,601,-518,499,601,-530],[499,497,-518,499,601,-530,499,497,-530],[499,497,-530,499,601,-530,499,601,-542],[499,497,-530,499,601,-542,499,497,-542],[499,497,-601,499,601,-601,499,601,-613],[499,497,-601,499,601,-613,499,497,-613],[499,497,-613,499,601,-613,499,601,-625],[499,497,-613,499,601,-625,499,497,-625],[499,497,-643,499,601,-643,499,601,-655],[499,497,-643,499,601,-655,499,497,-655],[499,497,-655,499,601,-655,499,601,-667],[499,497,-655,499,601,-667,499,497,-667],[499,497,-684,499,601,-684,499,601,-696],[499,497,-684,499,601,-696,499,497,-696],[499,497,-696,499,601,-696,499,601,-708],[499,497,-696,499,601,-708,499,497,-708],[499,497,-726,499,601,-726,499,601,-738],[499,497,-726,499,601,-738,499,497,-738],[499,497,-738,499,601,-738,499,601,-750],[499,497,-738,499,601,-750,499,497,-750],[499,497,-768,499,601,-768,499,601,-780],[499,497,-768,499,601,-780,499,497,-780],[499,497,-780,499,601,-780,499,601,-792],[499,497,-780,499,601,-792,499,497,-792],[499,497,-851,499,601,-851,499,601,-863],[499,497,-851,499,601,-863,499,497,-863],[499,497,-863,499,601,-863,499,601,-875],[499,497,-863,499,601,-875,499,497,-875],[499,497,-893,499,601,-893,499,601,-905],[499,497,-893,499,601,-905,499,497,-905],[499,497,-905,499,601,-905,499,601,-917],[499,497,-905,499,601,-917,499,497,-917],[499,497,-946,499,601,-946,499,601,-958],[499,497,-946,499,601,-958,499,497,-958],[499,497,-976,499,601,-976,499,601,-988],[499,497,-976,499,601,-988,499,497,-988],[499,497,-988,499,601,-988,499,601,-1000],[499,497,-988,499,601,-1000,499,497,-1000],[-499,497,-185,-499,392,-185,-499,392,-196],[-499,497,-185,-499,392,-196,-499,497,-196],[-499,497,-447,-499,392,-447,-499,392,-458],[-499,497,-447,-499,392,-458,-499,497,-458],[-499,497,-697,-499,392,-697,-499,392,-708],[-499,497,-697,-499,392,-708,-499,497,-708]],[[-461,500,0,403,573,0,-461,573,0],[-461,500,0,403,500,0,403,573,0],[-461,500,-252,403,573,-252,-461,573,-252],[-461,500,-252,403,500,-252,403,573,-252],[-461,500,-505,403,573,-505,-461,573,-505],[-461,500,-505,403,500,-505,403,573,-505],[-461,500,-757,403,573,-757,-461,573,-757],[-461,500,-757,403,500,-757,403,573,-757],[-461,859,0,403,922,0,-461,922,0],[-461,859,0,403,859,0,403,922,0],[-461,859,-252,403,922,-252,-461,922,-252],[-461,859,-252,403,859,-252,403,922,-252],[-461,859,-505,403,922,-505,-461,922,-505],[-461,859,-505,403,859,-505,403,922,-505],[-461,859,-757,403,922,-757,-461,922,-757],[-461,859,-757,403,859,-757,403,922,-757],[-461,359,0,403,422,0,-461,422,0],[-461,359,0,403,359,0,403,422,0],[-461,359,-252,403,422,-252,-461,422,-252],[-461,359,-252,403,359,-252,403,422,-252],[-461,359,-505,403,422,-505,-461,422,-505],[-461,359,-505,403,359,-505,403,422,-505],[-461,359,-757,403,422,-757,-461,422,-757],[-461,359,-757,403,359,-757,403,422,-757],[-461,583,0,403,642,0,-461,642,0],[-461,583,0,403,583,0,403,642,0],[-461,583,-252,403,642,-252,-461,642,-252],[-461,583,-252,403,583,-252,403,642,-252],[-461,583,-505,403,642,-505,-461,642,-505],[-461,583,-505,403,583,-505,403,642,-505],[-461,583,-757,403,642,-757,-461,642,-757],[-461,583,-757,403,583,-757,403,642,-757],[-461,83,0,403,142,0,-461,142,0],[-461,83,0,403,83,0,403,142,0],[-461,83,-252,403,142,-252,-461,142,-252],[-461,83,-252,403,83,-252,403,142,-252],[-461,83,-505,403,142,-505,-461,142,-505],[-461,83,-505,403,83,-505,403,142,-505],[-461,83,-757,403,142,-757,-461,142,-757],[-461,83,-757,403,83,-757,403,142,-757],[-461,15,0,403,73,0,-461,73,0],[-461,15,0,403,15,0,403,73,0],[-461,15,-252,403,73,-252,-461,73,-252],[-461,15,-252,403,15,-252,403,73,-252],[-461,15,-505,403,73,-505,-461,73,-505],[-461,15,-505,403,15,-505,403,73,-505],[-461,15,-757,403,73,-757,-461,73,-757],[-461,15,-757,403,15,-757,403,73,-757],[-461,724,0,403,780,0,-461,780,0],[-461,724,0,403,724,0,403,780,0],[-461,724,-252,403,780,-252,-461,780,-252],[-461,724,-252,403,724,-252,403,780,-252],[-461,724,-505,403,780,-505,-461,780,-505],[-461,724,-505,403,724,-505,403,780,-505],[-461,724,-757,403,780,-757,-461,780,-757],[-461,724,-757,403,724,-757,403,780,-757],[-461,224,0,403,280,0,-461,280,0],[-461,224,0,403,224,0,403,280,0],[-461,224,-252,403,280,-252,-461,280,-252],[-461,224,-252,403,224,-252,403,280,-252],[-461,224,-505,403,280,-505,-461,280,-505],[-461,224,-505,403,224,-505,403,280,-505],[-461,224,-757,403,280,-757,-461,280,-757],[-461,224,-757,403,224,-757,403,280,-757],[-461,932,0,403,986,0,-461,986,0],[-461,932,0,403,932,0,403,986,0],[-461,932,-252,403,986,-252,-461,986,-252],[-461,932,-252,403,932,-252,403,986,-252],[-461,932,-505,403,986,-505,-461,986,-505],[-461,932,-505,403,932,-505,403,986,-505],[-461,932,-757,403,986,-757,-461,986,-757],[-461,932,-757,403,932,-757,403,986,-757],[-461,658,0,403,712,0,-461,712,0],[-461,658,0,403,658,0,403,712,0],[-461,658,-252,403,712,-252,-461,712,-252],[-461,658,-252,403,658,-252,403,712,-252],[-461,658,-505,403,712,-505,-461,712,-505],[-461,658,-505,403,658,-505,403,712,-505],[-461,658,-757,403,712,-757,-461,712,-757],[-461,658,-757,403,658,-757,403,712,-757],[-461,432,0,403,486,0,-461,486,0],[-461,432,0,403,432,0,403,486,0],[-461,432,-252,403,486,-252,-461,486,-252],[-461,432,-252,403,432,-252,403,486,-252],[-461,432,-505,403,486,-505,-461,486,-505],[-461,432,-505,403,432,-505,403,486,-505],[-461,432,-757,403,486,-757,-461,486,-757],[-461,432,-757,403,432,-757,403,486,-757],[-461,158,0,403,212,0,-461,212,0],[-461,158,0,403,158,0,403,212,0],[-461,158,-252,403,212,-252,-461,212,-252],[-461,158,-252,403,158,-252,403,212,-252],[-461,158,-505,403,212,-505,-461,212,-505],[-461,158,-505,403,158,-505,403,212,-505],[-461,158,-757,403,212,-757,-461,212,-757],[-461,158,-757,403,158,-757,403,212,-757],[-461,796,0,403,848,0,-461,848,0],[-461,796,0,403,796,0,403,848,0],[-461,796,-252,403,848,-252,-461,848,-252],[-461,796,-252,403,796,-252,403,848,-252],[-461,796,-505,403,848,-505,-461,848,-505],[-461,796,-505,403,796,-505,403,848,-505],[-461,796,-757,403,848,-757,-461,848,-757],[-461,796,-757,403,796,-757,403,848,-757],[-461,296,0,403,348,0,-461,348,0],[-461,296,0,403,296,0,403,348,0],[-461,296,-252,403,348,-252,-461,348,-252],[-461,296,-252,403,296,-252,403,348,-252],[-461,296,-505,403,348,-505,-461,348,-505],[-461,296,-505,403,296,-505,403,348,-505],[-461,296,-757,403,348,-757,-461,348,-757],[-461,296,-757,403,296,-757,403,348,-757],[403,1000,-103,403,1000,-149,-461,1000,-149],[403,1000,-103,-461,1000,-149,-461,1000,-103],[403,1000,-355,403,1000,-401,-461,1000,-401],[403,1000,-355,-461,1000,-401,-461,1000,-355],[403,1000,-440,403,1000,-486,-461,1000,-486],[403,1000,-440,-461,1000,-486,-461,1000,-440],[403,1000,-608,403,1000,-654,-461,1000,-654],[403,1000,-608,-461,1000,-654,-461,1000,-608],[403,1000,-860,403,1000,-906,-461,1000,-906],[403,1000,-860,-461,1000,-906,-461,1000,-860],[403,1000,-945,403,1000,-991,-461,1000,-991],[403,1000,-945,-461,1000,-991,-461,1000,-945],[403,500,-103,403,500,-149,-461,500,-149],[403,500,-103,-461,500,-149,-461,500,-103],[403,500,-355,403,500,-401,-461,500,-401],[403,500,-355,-461,500,-401,-461,500,-355],[403,500,-440,403,500,-486,-461,500,-486],[403,500,-440,-461,500,-486,-461,500,-440],[403,500,-608,403,500,-654,-461,500,-654],[403,500,-608,-461,500,-654,-461,500,-608],[403,500,-860,403,500,-906,-461,500,-906],[403,500,-860,-461,500,-906,-461,500,-860],[403,500,-945,403,500,-991,-461,500,-991],[403,500,-945,-461,500,-991,-461,500,-945],[402,0,-103,402,0,-149,-461,0,-149],[402,0,-103,-461,0,-149,-461,0,-103],[402,0,-355,402,0,-401,-461,0,-401],[402,0,-355,-461,0,-401,-461,0,-355],[402,0,-440,402,0,-486,-461,0,-486],[402,0,-440,-461,0,-486,-461,0,-440],[402,0,-608,402,0,-654,-461,0,-654],[402,0,-608,-461,0,-654,-461,0,-608],[402,0,-860,402,0,-906,-461,0,-906],[402,0,-860,-461,0,-906,-461,0,-860],[402,0,-945,402,0,-991,-461,0,-991],[402,0,-945,-461,0,-991,-461,0,-945],[403,1000,-188,403,1000,-233,-461,1000,-233],[403,1000,-188,-461,1000,-233,-461,1000,-188],[403,1000,-693,403,1000,-738,-461,1000,-738],[403,1000,-693,-461,1000,-738,-461,1000,-693],[403,500,-188,403,500,-233,-461,500,-233],[403,500,-188,-461,500,-233,-461,500,-188],[403,500,-693,403,500,-738,-461,500,-738],[403,500,-693,-461,500,-738,-461,500,-693],[402,0,-188,402,0,-233,-461,0,-233],[402,0,-188,-461,0,-233,-461,0,-188],[402,0,-693,402,0,-738,-461,0,-738],[402,0,-693,-461,0,-738,-461,0,-693],[-500,573,-103,-85,486,-103,-85,573,-103],[-500,573,-188,-85,486,-188,-85,573,-188],[-500,573,-355,-85,486,-355,-85,573,-355],[-500,573,-440,-85,486,-440,-85,573,-440],[-500,573,-608,-85,486,-608,-85,573,-608],[-500,573,-693,-85,486,-693,-85,573,-693],[-500,573,-860,-85,486,-860,-85,573,-860],[-500,573,-945,-85,486,-945,-85,573,-945],[403,1000,-58,403,1000,-97,-461,1000,-97],[403,1000,-58,-461,1000,-97,-461,1000,-58],[403,1000,-563,403,1000,-602,-461,1000,-602],[403,1000,-563,-461,1000,-602,-461,1000,-563],[403,500,-58,403,500,-97,-461,500,-97],[403,500,-58,-461,500,-97,-461,500,-58],[403,500,-563,403,500,-602,-461,500,-602],[403,500,-563,-461,500,-602,-461,500,-563],[403,0,-58,403,0,-97,-461,0,-97],[403,0,-58,-461,0,-97,-461,0,-58],[403,0,-563,403,0,-602,-461,0,-602],[403,0,-563,-461,0,-602,-461,0,-563],[403,1000,-311,403,1000,-349,-461,1000,-349],[403,1000,-311,-461,1000,-349,-461,1000,-311],[403,1000,-816,403,1000,-854,-461,1000,-854],[403,1000,-816,-461,1000,-854,-461,1000,-816],[403,500,-311,403,500,-349,-461,500,-349],[403,500,-311,-461,500,-349,-461,500,-311],[403,500,-816,403,500,-854,-461,500,-854],[403,500,-816,-461,500,-854,-461,500,-816],[403,0,-311,403,0,-349,-461,0,-349],[403,0,-311,-461,0,-349,-461,0,-311],[403,0,-816,403,0,-854,-461,0,-854],[403,0,-816,-461,0,-854,-461,0,-816],[-500,573,-103,-500,500,-103,-85,486,-103],[-500,573,-188,-500,500,-188,-85,486,-188],[-500,573,-355,-500,500,-355,-85,486,-355],[-500,573,-440,-500,500,-440,-85,486,-440],[-500,573,-608,-500,500,-608,-85,486,-608],[-500,573,-693,-500,500,-693,-85,486,-693],[-500,573,-860,-500,500,-860,-85,486,-860],[-500,573,-945,-500,500,-945,-85,486,-945],[-500,922,-103,-85,859,-103,-85,922,-103],[-500,922,-103,-500,859,-103,-85,859,-103],[-500,922,-188,-85,859,-188,-85,922,-188],[-500,922,-188,-500,859,-188,-85,859,-188],[-500,922,-355,-85,859,-355,-85,922,-355],[-500,922,-355,-500,859,-355,-85,859,-355],[-500,922,-440,-85,859,-440,-85,922,-440],[-500,922,-440,-500,859,-440,-85,859,-440],[-500,922,-608,-85,859,-608,-85,922,-608],[-500,922,-608,-500,859,-608,-85,859,-608],[-500,922,-693,-85,859,-693,-85,922,-693],[-500,922,-693,-500,859,-693,-85,859,-693],[-500,922,-860,-85,859,-860,-85,922,-860],[-500,922,-860,-500,859,-860,-85,859,-860],[-500,922,-945,-85,859,-945,-85,922,-945],[-500,922,-945,-500,859,-945,-85,859,-945],[-500,422,-103,-85,359,-103,-85,422,-103],[-500,422,-103,-500,359,-103,-85,359,-103],[-500,422,-188,-85,359,-188,-85,422,-188],[-500,422,-188,-500,359,-188,-85,359,-188],[-500,422,-355,-85,359,-355,-85,422,-355],[-500,422,-355,-500,359,-355,-85,359,-355],[-500,422,-440,-85,359,-440,-85,422,-440],[-500,422,-440,-500,359,-440,-85,359,-440],[-500,422,-608,-85,359,-608,-85,422,-608],[-500,422,-608,-500,359,-608,-85,359,-608],[-500,422,-693,-85,359,-693,-85,422,-693],[-500,422,-693,-500,359,-693,-85,359,-693],[-500,422,-860,-85,359,-860,-85,422,-860],[-500,422,-860,-500,359,-860,-85,359,-860],[-500,422,-945,-85,359,-945,-85,422,-945],[-500,422,-945,-500,359,-945,-85,359,-945],[403,1000,-28,403,1000,-58,-461,1000,-58],[403,1000,-28,-461,1000,-58,-461,1000,-28],[403,1000,-281,403,1000,-311,-461,1000,-311],[403,1000,-281,-461,1000,-311,-461,1000,-281],[403,1000,-533,403,1000,-563,-461,1000,-563],[403,1000,-533,-461,1000,-563,-461,1000,-533],[403,1000,-786,403,1000,-816,-461,1000,-816],[403,1000,-786,-461,1000,-816,-461,1000,-786],[403,500,-28,403,500,-58,-461,500,-58],[403,500,-28,-461,500,-58,-461,500,-28],[403,500,-281,403,500,-311,-461,500,-311],[403,500,-281,-461,500,-311,-461,500,-281],[403,500,-533,403,500,-563,-461,500,-563],[403,500,-533,-461,500,-563,-461,500,-533],[403,500,-786,403,500,-816,-461,500,-816],[403,500,-786,-461,500,-816,-461,500,-786],[403,0,-28,403,0,-58,-461,0,-58],[403,0,-28,-461,0,-58,-461,0,-28],[403,0,-281,403,0,-311,-461,0,-311],[403,0,-281,-461,0,-311,-461,0,-281],[403,0,-533,403,0,-563,-461,0,-563],[403,0,-533,-461,0,-563,-461,0,-533],[403,0,-786,403,0,-816,-461,0,-816],[403,0,-786,-461,0,-816,-461,0,-786],[403,1000,-252,403,1000,-281,-461,1000,-281],[403,1000,-252,-461,1000,-281,-461,1000,-252],[403,1000,-757,403,1000,-786,-461,1000,-786],[403,1000,-757,-461,1000,-786,-461,1000,-757],[403,500,-252,403,500,-281,-461,500,-281],[403,500,-252,-461,500,-281,-461,500,-252],[403,500,-757,403,500,-786,-461,500,-786],[403,500,-757,-461,500,-786,-461,500,-757],[403,0,-252,403,0,-281,-461,0,-281],[403,0,-252,-461,0,-281,-461,0,-252],[403,0,-757,403,0,-786,-461,0,-786],[403,0,-757,-461,0,-786,-461,0,-757],[-500,642,-103,-85,583,-103,-85,642,-103],[-500,642,-103,-500,583,-103,-85,583,-103],[-500,642,-188,-85,583,-188,-85,642,-188],[-500,642,-188,-500,583,-188,-85,583,-188],[-500,642,-355,-85,583,-355,-85,642,-355],[-500,642,-355,-500,583,-355,-85,583,-355],[-500,642,-440,-85,583,-440,-85,642,-440],[-500,642,-440,-500,583,-440,-85,583,-440],[-500,642,-608,-85,583,-608,-85,642,-608],[-500,642,-608,-500,583,-608,-85,583,-608],[-500,642,-693,-85,583,-693,-85,642,-693],[-500,642,-693,-500,583,-693,-85,583,-693],[-500,642,-860,-85,583,-860,-85,642,-860],[-500,642,-860,-500,583,-860,-85,583,-860],[-500,642,-945,-85,583,-945,-85,642,-945],[-500,642,-945,-500,583,-945,-85,583,-945],[-500,142,-103,-85,83,-103,-85,142,-103],[-500,142,-103,-500,83,-103,-85,83,-103],[-500,142,-188,-85,83,-188,-85,142,-188],[-500,142,-188,-500,83,-188,-85,83,-188],[-500,142,-355,-85,83,-355,-85,142,-355],[-500,142,-355,-500,83,-355,-85,83,-355],[-500,142,-440,-85,83,-440,-85,142,-440],[-500,142,-440,-500,83,-440,-85,83,-440],[-500,142,-608,-85,83,-608,-85,142,-608],[-500,142,-608,-500,83,-608,-85,83,-608],[-500,142,-693,-85,83,-693,-85,142,-693],[-500,142,-693,-500,83,-693,-85,83,-693],[-500,142,-860,-85,83,-860,-85,142,-860],[-500,142,-860,-500,83,-860,-85,83,-860],[-500,142,-945,-85,83,-945,-85,142,-945],[-500,142,-945,-500,83,-945,-85,83,-945],[403,1000,0,403,1000,-28,-461,1000,-28],[403,1000,0,-461,1000,-28,-461,1000,0],[403,1000,-505,403,1000,-533,-461,1000,-533],[403,1000,-505,-461,1000,-533,-461,1000,-505],[403,500,0,403,500,-28,-461,500,-28],[403,500,0,-461,500,-28,-461,500,0],[403,500,-505,403,500,-533,-461,500,-533],[403,500,-505,-461,500,-533,-461,500,-505],[403,0,0,403,0,-28,-461,0,-28],[403,0,0,-461,0,-28,-461,0,0],[403,0,-505,403,0,-533,-461,0,-533],[403,0,-505,-461,0,-533,-461,0,-505],[-500,73,-103,-85,15,-103,-85,73,-103],[-500,73,-103,-500,15,-103,-85,15,-103],[-500,73,-188,-85,15,-188,-85,73,-188],[-500,73,-188,-500,15,-188,-85,15,-188],[-500,73,-355,-85,15,-355,-85,73,-355],[-500,73,-355,-500,15,-355,-85,15,-355],[-500,73,-440,-85,15,-440,-85,73,-440],[-500,73,-440,-500,15,-440,-85,15,-440],[-500,73,-608,-85,15,-608,-85,73,-608],[-500,73,-608,-500,15,-608,-85,15,-608],[-500,73,-693,-85,15,-693,-85,73,-693],[-500,73,-693,-500,15,-693,-85,15,-693],[-500,73,-860,-85,15,-860,-85,73,-860],[-500,73,-860,-500,15,-860,-85,15,-860],[-500,73,-945,-85,15,-945,-85,73,-945],[-500,73,-945,-500,15,-945,-85,15,-945],[-500,780,-103,-85,724,-103,-85,780,-103],[-500,780,-103,-500,724,-103,-85,724,-103],[-500,780,-188,-85,724,-188,-85,780,-188],[-500,780,-188,-500,724,-188,-85,724,-188],[-500,780,-355,-85,724,-355,-85,780,-355],[-500,780,-355,-500,724,-355,-85,724,-355],[-500,780,-440,-85,724,-440,-85,780,-440],[-500,780,-440,-500,724,-440,-85,724,-440],[-500,780,-608,-85,724,-608,-85,780,-608],[-500,780,-608,-500,724,-608,-85,724,-608],[-500,780,-693,-85,724,-693,-85,780,-693],[-500,780,-693,-500,724,-693,-85,724,-693],[-500,780,-860,-85,724,-860,-85,780,-860],[-500,780,-860,-500,724,-860,-85,724,-860],[-500,780,-945,-85,724,-945,-85,780,-945],[-500,780,-945,-500,724,-945,-85,724,-945],[-500,280,-103,-85,224,-103,-85,280,-103],[-500,280,-103,-500,224,-103,-85,224,-103],[-500,280,-188,-85,224,-188,-85,280,-188],[-500,280,-188,-500,224,-188,-85,224,-188],[-500,280,-355,-85,224,-355,-85,280,-355],[-500,280,-355,-500,224,-355,-85,224,-355],[-500,280,-440,-85,224,-440,-85,280,-440],[-500,280,-440,-500,224,-440,-85,224,-440],[-500,280,-608,-85,224,-608,-85,280,-608],[-500,280,-608,-500,224,-608,-85,224,-608],[-500,280,-693,-85,224,-693,-85,280,-693],[-500,280,-693,-500,224,-693,-85,224,-693],[-500,280,-860,-85,224,-860,-85,280,-860],[-500,280,-860,-500,224,-860,-85,224,-860],[-500,280,-945,-85,224,-945,-85,280,-945],[-500,280,-945,-500,224,-945,-85,224,-945],[-500,986,-103,-85,932,-103,-85,986,-103],[-500,986,-103,-500,932,-103,-85,932,-103],[-500,986,-188,-85,932,-188,-85,986,-188],[-500,986,-188,-500,932,-188,-85,932,-188],[-500,986,-355,-85,932,-355,-85,986,-355],[-500,986,-355,-500,932,-355,-85,932,-355],[-500,986,-440,-85,932,-440,-85,986,-440],[-500,986,-440,-500,932,-440,-85,932,-440],[-500,986,-608,-85,932,-608,-85,986,-608],[-500,986,-608,-500,932,-608,-85,932,-608],[-500,986,-693,-85,932,-693,-85,986,-693],[-500,986,-693,-500,932,-693,-85,932,-693],[-500,986,-860,-85,932,-860,-85,986,-860],[-500,986,-860,-500,932,-860,-85,932,-860],[-500,986,-945,-85,932,-945,-85,986,-945],[-500,986,-945,-500,932,-945,-85,932,-945],[-500,712,-103,-85,658,-103,-85,712,-103],[-500,712,-103,-500,658,-103,-85,658,-103],[-500,712,-188,-85,658,-188,-85,712,-188],[-500,712,-188,-500,658,-188,-85,658,-188],[-500,712,-355,-85,658,-355,-85,712,-355],[-500,712,-355,-500,658,-355,-85,658,-355],[-500,712,-440,-85,658,-440,-85,712,-440],[-500,712,-440,-500,658,-440,-85,658,-440],[-500,712,-608,-85,658,-608,-85,712,-608],[-500,712,-608,-500,658,-608,-85,658,-608],[-500,712,-693,-85,658,-693,-85,712,-693],[-500,712,-693,-500,658,-693,-85,658,-693],[-500,712,-860,-85,658,-860,-85,712,-860],[-500,712,-860,-500,658,-860,-85,658,-860],[-500,712,-945,-85,658,-945,-85,712,-945],[-500,712,-945,-500,658,-945,-85,658,-945],[-500,486,-103,-85,432,-103,-85,486,-103],[-500,486,-103,-500,432,-103,-85,432,-103],[-500,486,-188,-85,432,-188,-85,486,-188],[-500,486,-188,-500,432,-188,-85,432,-188],[-500,486,-355,-85,432,-355,-85,486,-355],[-500,486,-355,-500,432,-355,-85,432,-355],[-500,486,-440,-85,432,-440,-85,486,-440],[-500,486,-440,-500,432,-440,-85,432,-440],[-500,486,-608,-85,432,-608,-85,486,-608],[-500,486,-608,-500,432,-608,-85,432,-608],[-500,486,-693,-85,432,-693,-85,486,-693],[-500,486,-693,-500,432,-693,-85,432,-693],[-500,486,-860,-85,432,-860,-85,486,-860],[-500,486,-860,-500,432,-860,-85,432,-860],[-500,486,-945,-85,432,-945,-85,486,-945],[-500,486,-945,-500,432,-945,-85,432,-945],[-500,212,-103,-85,158,-103,-85,212,-103],[-500,212,-103,-500,158,-103,-85,158,-103],[-500,212,-188,-85,158,-188,-85,212,-188],[-500,212,-188,-500,158,-188,-85,158,-188],[-500,212,-355,-85,158,-355,-85,212,-355],[-500,212,-355,-500,158,-355,-85,158,-355],[-500,212,-440,-85,158,-440,-85,212,-440],[-500,212,-440,-500,158,-440,-85,158,-440],[-500,212,-608,-85,158,-608,-85,212,-608],[-500,212,-608,-500,158,-608,-85,158,-608],[-500,212,-693,-85,158,-693,-85,212,-693],[-500,212,-693,-500,158,-693,-85,158,-693],[-500,212,-860,-85,158,-860,-85,212,-860],[-500,212,-860,-500,158,-860,-85,158,-860],[-500,212,-945,-85,158,-945,-85,212,-945],[-500,212,-945,-500,158,-945,-85,158,-945],[-500,848,-103,-85,796,-103,-85,848,-103],[-500,848,-103,-500,796,-103,-85,796,-103],[-500,848,-188,-85,796,-188,-85,848,-188],[-500,848,-188,-500,796,-188,-85,796,-188],[-500,848,-355,-85,796,-355,-85,848,-355],[-500,848,-355,-500,796,-355,-85,796,-355],[-500,848,-440,-85,796,-440,-85,848,-440],[-500,848,-440,-500,796,-440,-85,796,-440],[-500,848,-608,-85,796,-608,-85,848,-608],[-500,848,-608,-500,796,-608,-85,796,-608],[-500,848,-693,-85,796,-693,-85,848,-693],[-500,848,-693,-500,796,-693,-85,796,-693],[-500,848,-860,-85,796,-860,-85,848,-860],[-500,848,-860,-500,796,-860,-85,796,-860],[-500,848,-945,-85,796,-945,-85,848,-945],[-500,848,-945,-500,796,-945,-85,796,-945],[-500,348,-103,-85,296,-103,-85,348,-103],[-500,348,-103,-500,296,-103,-85,296,-103],[-500,348,-188,-85,296,-188,-85,348,-188],[-500,348,-188,-500,296,-188,-85,296,-188],[-500,348,-355,-85,296,-355,-85,348,-355],[-500,348,-355,-500,296,-355,-85,296,-355],[-500,348,-440,-85,296,-440,-85,348,-440],[-500,348,-440,-500,296,-440,-85,296,-440],[-500,348,-608,-85,296,-608,-85,348,-608],[-500,348,-608,-500,296,-608,-85,296,-608],[-500,348,-693,-85,296,-693,-85,348,-693],[-500,348,-693,-500,296,-693,-85,296,-693],[-500,348,-860,-85,296,-860,-85,348,-860],[-500,348,-860,-500,296,-860,-85,296,-860],[-500,348,-945,-85,296,-945,-85,348,-945],[-500,348,-945,-500,296,-945,-85,296,-945],[-500,500,-103,-85,486,-149,-85,486,-103],[-500,500,-103,-500,500,-149,-85,486,-149],[-500,500,-355,-85,486,-401,-85,486,-355],[-500,500,-355,-500,500,-401,-85,486,-401],[-500,500,-440,-85,486,-486,-85,486,-440],[-500,500,-440,-500,500,-486,-85,486,-486],[-500,500,-608,-85,486,-654,-85,486,-608],[-500,500,-608,-500,500,-654,-85,486,-654],[-500,500,-860,-85,486,-906,-85,486,-860],[-500,500,-860,-500,500,-906,-85,486,-906],[-500,500,-945,-85,486,-991,-85,486,-945],[-500,500,-945,-500,500,-991,-85,486,-991],[-500,986,-149,-85,986,-103,-85,986,-149],[-500,986,-149,-500,986,-103,-85,986,-103],[-500,986,-401,-85,986,-355,-85,986,-401],[-500,986,-401,-500,986,-355,-85,986,-355],[-500,986,-486,-85,986,-440,-85,986,-486],[-500,986,-486,-500,986,-440,-85,986,-440],[-500,986,-654,-85,986,-608,-85,986,-654],[-500,986,-654,-500,986,-608,-85,986,-608],[-500,986,-906,-85,986,-860,-85,986,-906],[-500,986,-906,-500,986,-860,-85,986,-860],[-500,986,-991,-85,986,-945,-85,986,-991],[-500,986,-991,-500,986,-945,-85,986,-945],[-500,932,-103,-85,932,-149,-85,932,-103],[-500,932,-103,-500,932,-149,-85,932,-149],[-500,932,-355,-85,932,-401,-85,932,-355],[-500,932,-355,-500,932,-401,-85,932,-401],[-500,932,-440,-85,932,-486,-85,932,-440],[-500,932,-440,-500,932,-486,-85,932,-486],[-500,932,-608,-85,932,-654,-85,932,-608],[-500,932,-608,-500,932,-654,-85,932,-654],[-500,932,-860,-85,932,-906,-85,932,-860],[-500,932,-860,-500,932,-906,-85,932,-906],[-500,932,-945,-85,932,-991,-85,932,-945],[-500,932,-945,-500,932,-991,-85,932,-991],[-500,922,-149,-85,922,-103,-85,922,-149],[-500,922,-149,-500,922,-103,-85,922,-103],[-500,922,-401,-85,922,-355,-85,922,-401],[-500,922,-401,-500,922,-355,-85,922,-355],[-500,922,-486,-85,922,-440,-85,922,-486],[-500,922,-486,-500,922,-440,-85,922,-440],[-500,922,-654,-85,922,-608,-85,922,-654],[-500,922,-654,-500,922,-608,-85,922,-608],[-500,922,-906,-85,922,-860,-85,922,-906],[-500,922,-906,-500,922,-860,-85,922,-860],[-500,922,-991,-85,922,-945,-85,922,-991],[-500,922,-991,-500,922,-945,-85,922,-945],[-500,859,-103,-85,859,-149,-85,859,-103],[-500,859,-103,-500,859,-149,-85,859,-149],[-500,859,-355,-85,859,-401,-85,859,-355],[-500,859,-355,-500,859,-401,-85,859,-401],[-500,859,-440,-85,859,-486,-85,859,-440],[-500,859,-440,-500,859,-486,-85,859,-486],[-500,859,-608,-85,859,-654,-85,859,-608],[-500,859,-608,-500,859,-654,-85,859,-654],[-500,859,-860,-85,859,-906,-85,859,-860],[-500,859,-860,-500,859,-906,-85,859,-906],[-500,859,-945,-85,859,-991,-85,859,-945],[-500,859,-945,-500,859,-991,-85,859,-991],[-500,848,-149,-85,848,-103,-85,848,-149],[-500,848,-149,-500,848,-103,-85,848,-103],[-500,848,-401,-85,848,-355,-85,848,-401],[-500,848,-401,-500,848,-355,-85,848,-355],[-500,848,-486,-85,848,-440,-85,848,-486],[-500,848,-486,-500,848,-440,-85,848,-440],[-500,848,-654,-85,848,-608,-85,848,-654],[-500,848,-654,-500,848,-608,-85,848,-608],[-500,848,-906,-85,848,-860,-85,848,-906],[-500,848,-906,-500,848,-860,-85,848,-860],[-500,848,-991,-85,848,-945,-85,848,-991],[-500,848,-991,-500,848,-945,-85,848,-945],[-500,796,-103,-85,796,-149,-85,796,-103],[-500,796,-103,-500,796,-149,-85,796,-149],[-500,796,-355,-85,796,-401,-85,796,-355],[-500,796,-355,-500,796,-401,-85,796,-401],[-500,796,-440,-85,796,-486,-85,796,-440],[-500,796,-440,-500,796,-486,-85,796,-486],[-500,796,-608,-85,796,-654,-85,796,-608],[-500,796,-608,-500,796,-654,-85,796,-654],[-500,796,-860,-85,796,-906,-85,796,-860],[-500,796,-860,-500,796,-906,-85,796,-906],[-500,796,-945,-85,796,-991,-85,796,-945],[-500,796,-945,-500,796,-991,-85,796,-991],[-500,780,-149,-85,780,-103,-85,780,-149],[-500,780,-149,-500,780,-103,-85,780,-103],[-500,780,-401,-85,780,-355,-85,780,-401],[-500,780,-401,-500,780,-355,-85,780,-355],[-500,780,-486,-85,780,-440,-85,780,-486],[-500,780,-486,-500,780,-440,-85,780,-440],[-500,780,-654,-85,780,-608,-85,780,-654],[-500,780,-654,-500,780,-608,-85,780,-608],[-500,780,-906,-85,780,-860,-85,780,-906],[-500,780,-906,-500,780,-860,-85,780,-860],[-500,780,-991,-85,780,-945,-85,780,-991],[-500,780,-991,-500,780,-945,-85,780,-945],[-500,724,-103,-85,724,-149,-85,724,-103],[-500,724,-103,-500,724,-149,-85,724,-149],[-500,724,-355,-85,724,-401,-85,724,-355],[-500,724,-355,-500,724,-401,-85,724,-401],[-500,724,-440,-85,724,-486,-85,724,-440],[-500,724,-440,-500,724,-486,-85,724,-486],[-500,724,-608,-85,724,-654,-85,724,-608],[-500,724,-608,-500,724,-654,-85,724,-654],[-500,724,-860,-85,724,-906,-85,724,-860],[-500,724,-860,-500,724,-906,-85,724,-906],[-500,724,-945,-85,724,-991,-85,724,-945],[-500,724,-945,-500,724,-991,-85,724,-991],[-500,712,-149,-85,712,-103,-85,712,-149],[-500,712,-149,-500,712,-103,-85,712,-103],[-500,712,-401,-85,712,-355,-85,712,-401],[-500,712,-401,-500,712,-355,-85,712,-355],[-500,712,-486,-85,712,-440,-85,712,-486],[-500,712,-486,-500,712,-440,-85,712,-440],[-500,712,-654,-85,712,-608,-85,712,-654],[-500,712,-654,-500,712,-608,-85,712,-608],[-500,712,-906,-85,712,-860,-85,712,-906],[-500,712,-906,-500,712,-860,-85,712,-860],[-500,712,-991,-85,712,-945,-85,712,-991],[-500,712,-991,-500,712,-945,-85,712,-945],[-500,658,-103,-85,658,-149,-85,658,-103],[-500,658,-103,-500,658,-149,-85,658,-149],[-500,658,-355,-85,658,-401,-85,658,-355],[-500,658,-355,-500,658,-401,-85,658,-401],[-500,658,-440,-85,658,-486,-85,658,-440],[-500,658,-440,-500,658,-486,-85,658,-486],[-500,658,-608,-85,658,-654,-85,658,-608],[-500,658,-608,-500,658,-654,-85,658,-654],[-500,658,-860,-85,658,-906,-85,658,-860],[-500,658,-860,-500,658,-906,-85,658,-906],[-500,658,-945,-85,658,-991,-85,658,-945],[-500,658,-945,-500,658,-991,-85,658,-991],[-500,642,-149,-85,642,-103,-85,642,-149],[-500,642,-149,-500,642,-103,-85,642,-103],[-500,642,-401,-85,642,-355,-85,642,-401],[-500,642,-401,-500,642,-355,-85,642,-355],[-500,642,-486,-85,642,-440,-85,642,-486],[-500,642,-486,-500,642,-440,-85,642,-440],[-500,642,-654,-85,642,-608,-85,642,-654],[-500,642,-654,-500,642,-608,-85,642,-608],[-500,642,-906,-85,642,-860,-85,642,-906],[-500,642,-906,-500,642,-860,-85,642,-860],[-500,642,-991,-85,642,-945,-85,642,-991],[-500,642,-991,-500,642,-945,-85,642,-945],[-500,583,-103,-85,583,-149,-85,583,-103],[-500,583,-103,-500,583,-149,-85,583,-149],[-500,583,-355,-85,583,-401,-85,583,-355],[-500,583,-355,-500,583,-401,-85,583,-401],[-500,583,-440,-85,583,-486,-85,583,-440],[-500,583,-440,-500,583,-486,-85,583,-486],[-500,583,-608,-85,583,-654,-85,583,-608],[-500,583,-608,-500,583,-654,-85,583,-654],[-500,583,-860,-85,583,-906,-85,583,-860],[-500,583,-860,-500,583,-906,-85,583,-906],[-500,583,-945,-85,583,-991,-85,583,-945],[-500,583,-945,-500,583,-991,-85,583,-991],[-500,573,-149,-85,573,-103,-85,573,-149],[-500,573,-149,-500,573,-103,-85,573,-103],[-500,573,-401,-85,573,-355,-85,573,-401],[-500,573,-401,-500,573,-355,-85,573,-355],[-500,573,-486,-85,573,-440,-85,573,-486],[-500,573,-486,-500,573,-440,-85,573,-440],[-500,573,-654,-85,573,-608,-85,573,-654],[-500,573,-654,-500,573,-608,-85,573,-608],[-500,573,-906,-85,573,-860,-85,573,-906],[-500,573,-906,-500,573,-860,-85,573,-860],[-500,573,-991,-85,573,-945,-85,573,-991],[-500,573,-991,-500,573,-945,-85,573,-945],[-500,486,-149,-85,486,-103,-85,486,-149],[-500,486,-149,-500,486,-103,-85,486,-103],[-500,486,-401,-85,486,-355,-85,486,-401],[-500,486,-401,-500,486,-355,-85,486,-355],[-500,486,-486,-85,486,-440,-85,486,-486],[-500,486,-486,-500,486,-440,-85,486,-440],[-500,486,-654,-85,486,-608,-85,486,-654],[-500,486,-654,-500,486,-608,-85,486,-608],[-500,486,-906,-85,486,-860,-85,486,-906],[-500,486,-906,-500,486,-860,-85,486,-860],[-500,486,-991,-85,486,-945,-85,486,-991],[-500,486,-991,-500,486,-945,-85,486,-945],[-500,432,-103,-85,432,-149,-85,432,-103],[-500,432,-103,-500,432,-149,-85,432,-149],[-500,432,-355,-85,432,-401,-85,432,-355],[-500,432,-355,-500,432,-401,-85,432,-401],[-500,432,-440,-85,432,-486,-85,432,-440],[-500,432,-440,-500,432,-486,-85,432,-486],[-500,432,-608,-85,432,-654,-85,432,-608],[-500,432,-608,-500,432,-654,-85,432,-654],[-500,432,-860,-85,432,-906,-85,432,-860],[-500,432,-860,-500,432,-906,-85,432,-906],[-500,432,-945,-85,432,-991,-85,432,-945],[-500,432,-945,-500,432,-991,-85,432,-991],[-500,422,-149,-85,422,-103,-85,422,-149],[-500,422,-149,-500,422,-103,-85,422,-103]],[[-230,215,0,497,800,0,-230,800,0],[-230,215,-500,497,800,-500,-230,800,-500],[497,800,0,-10,215,0,492,1,-2],[497,800,-500,-10,215,-500,492,1,-502],[497,800,0,-230,215,0,-10,215,0],[497,800,-500,-230,215,-500,-10,215,-500],[-197,997,-343,-349,997,-343,-349,997,-991],[-197,997,-343,-349,997,-991,-197,997,-991],[-197,800,-343,-349,800,-343,-349,800,-991],[-197,800,-343,-349,800,-991,-197,800,-991],[-349,997,-343,-500,997,-343,-500,997,-991],[-349,997,-343,-500,997,-991,-349,997,-991],[-349,800,-343,-500,800,-343,-500,800,-991],[-349,800,-343,-500,800,-991,-349,800,-991],[-500,904,-335,-500,800,-991,-500,904,-984],[-500,904,-335,-500,800,-343,-500,800,-991],[-500,904,-984,-500,997,-343,-500,904,-335],[-500,904,-984,-500,997,-991,-500,997,-343],[-230,999,-500,492,997,-428,497,999,-500],[-230,999,-500,-225,998,-428,492,997,-428],[-225,998,-1000,492,997,-928,492,997,-1000],[-225,998,-1000,-225,998,-928,492,997,-928],[-83,916,-1,500,1000,-1,-83,1000,-1],[-83,916,-1,500,916,-1,500,1000,-1],[-83,800,-1,500,883,-1,-83,883,-1],[-83,800,-1,500,800,-1,500,883,-1],[-229,998,-132,496,999,-66,496,998,-132],[-229,998,-132,-229,999,-66,496,999,-66],[-229,998,-632,496,999,-566,496,998,-632],[-229,998,-632,-229,999,-566,496,999,-566],[-227,998,-251,-228,998,-186,495,998,-186],[-227,998,-751,-228,998,-686,495,998,-686],[-227,998,-251,495,998,-186,494,998,-251],[-227,998,-751,495,998,-686,494,998,-751],[492,1,-2,-10,215,0,-10,122,0],[492,1,-502,-10,215,-500,-10,122,-500],[-10,122,0,-230,0,0,131,1,-1],[-10,122,-500,-230,0,-500,131,1,-501],[-10,122,0,131,1,-1,492,1,-2],[-10,122,-500,131,1,-501,492,1,-502],[-229,999,-66,-230,999,-9,497,999,-9],[-229,999,-566,-230,999,-509,497,999,-509],[-229,999,-66,497,999,-9,496,999,-66],[-229,999,-566,497,999,-509,496,999,-566],[-197,997,-101,-349,997,-101,-349,997,-343],[-197,997,-101,-349,997,-343,-197,997,-343],[-197,800,-101,-349,800,-101,-349,800,-343],[-197,800,-101,-349,800,-343,-197,800,-343],[-227,998,-307,494,998,-256,494,998,-307],[-227,998,-307,-227,998,-256,494,998,-256],[-227,998,-807,494,998,-756,494,998,-807],[-227,998,-807,-227,998,-756,494,998,-756],[-349,997,-101,-500,997,-101,-500,997,-343],[-349,997,-101,-500,997,-343,-349,997,-343],[-349,800,-101,-500,800,-101,-500,800,-343],[-349,800,-101,-500,800,-343,-349,800,-343],[-228,998,-186,-229,998,-140,495,998,-140],[-228,998,-686,-229,998,-640,495,998,-640],[-228,998,-186,495,998,-140,495,998,-186],[-228,998,-686,495,998,-640,495,998,-686],[-225,998,-428,-226,998,-384,493,997,-384],[-225,998,-928,-226,998,-884,493,997,-884],[-225,998,-428,493,997,-384,492,997,-428],[-225,998,-928,493,997,-884,492,997,-928],[-226,998,-384,493,997,-342,493,997,-384],[-226,998,-384,-226,998,-342,493,997,-342],[-226,998,-884,493,997,-842,493,997,-884],[-226,998,-884,-226,998,-842,493,997,-842],[-226,998,-342,-227,998,-307,494,998,-307],[-226,998,-842,-227,998,-807,494,998,-807],[-226,998,-342,494,998,-307,493,997,-342],[-226,998,-842,494,998,-807,493,997,-842],[-500,904,-93,-500,800,-101,-500,800,-343],[-500,904,-93,-500,800,-343,-500,904,-335],[-224,317,-502,-224,317,-429,-224,1,-429],[-197,122,0,-230,0,0,-10,122,0],[-197,122,-500,-230,0,-500,-10,122,-500],[-224,317,-502,-224,1,-429,-225,0,-500],[-500,904,-335,-500,997,-101,-500,904,-93],[-500,904,-335,-500,997,-343,-500,997,-101],[-224,317,-1000,-224,317,-929,-224,1,-929],[-224,317,-1000,-224,1,-929,-224,1,-1000],[-224,505,-429,-224,505,-502,-230,800,-500],[-224,505,-429,-230,800,-500,-225,799,-428],[-224,505,-929,-225,799,-1000,-225,799,-928],[-224,505,-929,-224,505,-1000,-225,799,-1000],[-224,317,-134,-224,317,-68,-224,1,-68],[-224,317,-134,-224,1,-68,-224,1,-134],[-224,317,-634,-224,317,-568,-224,1,-568],[-224,317,-634,-224,1,-568,-224,1,-634],[-224,317,-252,-224,317,-188,-224,1,-188],[-224,317,-252,-224,1,-188,-224,1,-252],[-224,317,-752,-224,317,-688,-224,1,-688],[-224,317,-752,-224,1,-688,-224,1,-752],[-224,505,-68,-224,505,-134,-229,800,-132],[-224,505,-68,-229,800,-132,-229,800,-66],[-224,505,-568,-224,505,-634,-229,800,-632],[-224,505,-568,-229,800,-632,-229,800,-566],[-83,883,-1,500,916,-1,-83,916,-1],[-83,883,-1,500,883,-1,500,916,-1],[-224,505,-188,-227,799,-251,-228,800,-186],[-224,505,-688,-227,799,-751,-228,800,-686],[-224,505,-188,-224,505,-252,-227,799,-251],[-224,505,-688,-224,505,-752,-227,799,-751],[-224,317,-68,-224,317,-10,-224,1,-10],[-224,317,-68,-224,1,-10,-224,1,-68],[-224,317,-568,-224,317,-511,-224,1,-511],[-224,317,-568,-224,1,-511,-224,1,-568],[-197,122,0,-10,215,0,-197,215,0],[-197,122,0,-10,122,0,-10,215,0],[-224,505,-10,-224,505,-68,-229,800,-66],[-224,505,-10,-229,800,-66,-230,800,-9],[-224,505,-511,-229,800,-566,-230,800,-509],[-224,505,-511,-224,505,-568,-229,800,-566],[-224,317,-808,-224,317,-757,-224,1,-757],[-224,317,-808,-224,1,-757,-224,1,-808],[-500,800,0,-349,800,0,-349,905,0],[-224,317,-307,-224,317,-257,-224,1,-257],[-224,317,-307,-224,1,-257,-224,1,-307],[-500,800,0,-349,905,0,-500,904,0],[-349,997,-101,-197,997,-1,-349,997,0],[-349,800,-101,-197,800,-1,-349,800,0],[-500,997,-101,-349,997,-101,-349,997,0],[-500,800,-101,-349,800,-101,-349,800,0],[-349,997,-101,-197,997,-101,-197,997,-1],[-349,800,-101,-197,800,-101,-197,800,-1],[-500,997,-101,-349,997,0,-500,997,-1],[-500,800,-101,-349,800,0,-500,800,-1],[-224,505,-257,-227,799,-307,-227,799,-256],[-224,505,-757,-224,505,-808,-227,799,-807],[-224,505,-757,-227,799,-807,-227,799,-756],[-224,505,-257,-224,505,-307,-227,799,-307],[-224,317,-188,-224,317,-142,-224,1,-142],[-224,317,-188,-224,1,-142,-224,1,-188],[-224,317,-688,-224,317,-642,-224,1,-642],[-224,317,-688,-224,1,-642,-224,1,-688],[-224,317,-429,-224,317,-385,-224,1,-385],[-224,317,-429,-224,1,-385,-224,1,-429],[-224,317,-929,-224,317,-885,-224,1,-885],[-224,317,-929,-224,1,-885,-224,1,-929],[-224,317,-429,-224,505,-502,-224,505,-429],[-224,317,-429,-224,317,-502,-224,505,-502],[-224,505,-142,-228,800,-186,-229,800,-140],[-224,505,-642,-228,800,-686,-229,800,-640],[-224,505,-142,-224,505,-188,-228,800,-186],[-224,505,-642,-224,505,-688,-228,800,-686],[-224,317,-929,-224,505,-1000,-224,505,-929],[-224,317,-929,-224,317,-1000,-224,505,-1000],[-224,317,-385,-224,317,-343,-224,1,-343],[-224,317,-385,-224,1,-343,-224,1,-385],[-224,317,-885,-224,317,-843,-224,1,-843],[-224,317,-885,-224,1,-843,-224,1,-885],[-224,505,-385,-225,799,-428,-226,799,-384],[-224,505,-885,-225,799,-928,-226,799,-884],[-224,505,-385,-224,505,-429,-225,799,-428],[-224,505,-885,-224,505,-929,-225,799,-928],[-224,317,-68,-224,505,-134,-224,505,-68],[-224,317,-68,-224,317,-134,-224,505,-134],[-224,317,-568,-224,505,-634,-224,505,-568],[-224,317,-568,-224,317,-634,-224,505,-634],[-224,505,-343,-224,505,-385,-226,799,-384],[-224,505,-343,-226,799,-384,-226,799,-342],[-224,505,-843,-224,505,-885,-226,799,-884],[-224,505,-843,-226,799,-884,-226,799,-842],[-230,916,-1,-83,1000,-1,-230,1000,-1],[-230,916,-1,-83,916,-1,-83,1000,-1],[-354,916,-1,-354,1000,-1,-500,1000,-1],[-354,916,-1,-500,1000,-1,-500,916,-1],[-230,800,-1,-83,883,-1,-230,883,-1],[-230,800,-1,-83,800,-1,-83,883,-1],[-354,800,-1,-354,883,-1,-500,883,-1],[-354,800,-1,-500,883,-1,-500,800,-1],[-224,317,-188,-224,505,-252,-224,505,-188],[-224,317,-188,-224,317,-252,-224,505,-252],[-224,317,-688,-224,505,-752,-224,505,-688],[-224,317,-688,-224,317,-752,-224,505,-752],[-224,317,-343,-224,317,-307,-224,1,-307],[-224,317,-343,-224,1,-307,-224,1,-343],[-224,317,-843,-224,317,-808,-224,1,-808],[-224,317,-843,-224,1,-808,-224,1,-843],[-224,317,-10,-224,505,-68,-224,505,-10],[-224,317,-10,-224,317,-68,-224,505,-68],[-224,317,-511,-224,505,-568,-224,505,-511],[-224,317,-511,-224,317,-568,-224,505,-568],[-224,505,-307,-224,505,-343,-226,799,-342],[-354,916,-1,-230,1000,-1,-354,1000,-1],[-354,916,-1,-230,916,-1,-230,1000,-1],[-500,904,-1,-500,800,-1,-500,800,-101],[-224,505,-307,-226,799,-342,-227,799,-307],[-224,505,-808,-226,799,-842,-227,799,-807],[-354,800,-1,-230,883,-1,-354,883,-1],[-354,800,-1,-230,800,-1,-230,883,-1],[-224,505,-808,-224,505,-843,-226,799,-842],[-224,317,-757,-224,505,-808,-224,505,-757],[-224,317,-757,-224,317,-808,-224,505,-808],[-500,904,-1,-500,800,-101,-500,904,-93],[-224,317,-257,-224,505,-307,-224,505,-257],[-224,317,-257,-224,317,-307,-224,505,-307],[-500,904,-93,-500,997,-101,-500,997,-1],[-224,317,-142,-224,505,-188,-224,505,-142],[-224,317,-142,-224,317,-188,-224,505,-188],[-224,317,-642,-224,505,-688,-224,505,-642],[-224,317,-642,-224,317,-688,-224,505,-688],[-500,904,-93,-500,997,-1,-500,904,-1],[-224,317,-385,-224,505,-429,-224,505,-385],[-224,317,-385,-224,317,-429,-224,505,-429],[-224,317,-885,-224,505,-929,-224,505,-885],[-224,317,-885,-224,317,-929,-224,505,-929],[-224,317,-343,-224,505,-385,-224,505,-343],[-224,317,-343,-224,317,-385,-224,505,-385],[-224,317,-843,-224,505,-885,-224,505,-843],[-224,317,-843,-224,317,-885,-224,505,-885],[242,1,-502,142,1,-428,242,1,-428],[242,1,-502,142,1,-501,142,1,-428],[242,1,-1000,142,1,-1000,142,1,-928],[242,1,-1000,142,1,-928,242,1,-929],[-224,317,-307,-224,505,-343,-224,505,-307],[-224,317,-307,-224,317,-343,-224,505,-343],[242,1,-133,142,1,-67,242,1,-67],[242,1,-133,142,1,-133,142,1,-67],[242,1,-633,142,1,-567,242,1,-567],[242,1,-633,142,1,-633,142,1,-567],[-224,317,-808,-224,505,-843,-224,505,-808],[-224,317,-808,-224,317,-843,-224,505,-843],[-230,999,-9,497,999,0,497,999,-9],[-230,999,-9,-230,999,0,497,999,0],[-230,999,-509,497,999,-500,497,999,-509],[-230,999,-509,-230,999,-500,497,999,-500],[242,1,-252,142,1,-187,242,1,-187],[242,1,-252,142,1,-252,142,1,-187],[242,1,-752,142,1,-687,242,1,-687],[242,1,-752,142,1,-752,142,1,-687],[-129,0,-500,-210,0,-500,-209,1,-428],[-229,998,-140,-229,998,-132,496,998,-132],[-229,998,-640,-229,998,-632,496,998,-632],[-229,998,-140,496,998,-132,495,998,-140],[-229,998,-640,496,998,-632,495,998,-640],[-129,0,-500,-209,1,-428,-129,1,-428],[-129,1,-1000,-209,1,-928,-129,1,-928],[-129,1,-1000,-209,1,-1000,-209,1,-928],[242,3,-67,142,3,-10,242,3,-10],[242,3,-67,142,3,-67,142,3,-10],[242,3,-567,142,3,-510,242,3,-510],[242,3,-567,142,3,-567,142,3,-510],[417,1,-502,340,1,-429,417,1,-429],[417,1,-502,340,1,-502,340,1,-429],[417,1,-1000,340,1,-929,417,1,-929],[417,1,-1000,340,1,-1000,340,1,-929],[-129,1,-132,-210,0,-66,-129,0,-66],[-129,1,-632,-210,0,-566,-129,0,-566],[-129,1,-132,-210,0,-132,-210,0,-66],[-129,1,-632,-210,0,-632,-210,0,-566],[-129,1,-251,-210,1,-186,-129,1,-186],[-129,1,-251,-210,1,-251,-210,1,-186],[-129,1,-751,-210,1,-686,-129,1,-686],[-129,1,-751,-210,1,-751,-210,1,-686],[417,1,-133,340,1,-133,340,1,-67],[-54,696,0,15,626,0,20,694,0],[-54,696,0,-59,628,0,15,626,0],[417,1,-133,340,1,-67,417,1,-68],[417,1,-252,340,1,-187,417,1,-187],[417,1,-252,340,1,-252,340,1,-187],[417,1,-633,340,1,-568,417,1,-568],[417,1,-633,340,1,-633,340,1,-568],[417,1,-752,340,1,-752,340,1,-687],[242,3,-307,142,3,-257,242,3,-257],[242,3,-307,142,3,-307,142,3,-257],[242,3,-807,142,3,-757,242,3,-757],[242,3,-807,142,3,-807,142,3,-757],[48,1,-501,-20,0,-501,-20,1,-428],[-49,0,-501,-117,1,-428,-49,1,-428],[48,1,-501,-20,1,-428,48,1,-428],[417,1,-752,340,1,-687,417,1,-688],[-49,0,-501,-117,0,-500,-117,1,-428],[48,1,-1000,-20,1,-928,48,1,-928],[48,1,-1000,-20,1,-1000,-20,1,-928],[-49,1,-1000,-117,1,-928,-49,1,-928],[-49,1,-1000,-117,1,-1000,-117,1,-928],[-230,883,0,-83,916,0,-230,916,0],[-230,883,0,-83,883,0,-83,916,0],[-354,883,-1,-354,916,-1,-500,916,-1],[-354,883,-1,-500,916,-1,-500,883,-1],[-129,3,-66,-210,2,-66,-210,2,-8],[-129,3,-566,-210,2,-566,-210,2,-508],[-129,3,-66,-210,2,-8,-129,2,-9],[-129,3,-566,-210,2,-508,-129,2,-509],[242,3,-187,142,3,-141,242,3,-141],[242,3,-187,142,3,-187,142,3,-141],[242,3,-687,142,3,-687,142,3,-641],[322,1,-502,261,1,-502,261,1,-428],[242,3,-687,142,3,-641,242,3,-642],[-49,1,-132,-117,1,-132,-117,0,-66],[-49,1,-632,-117,1,-632,-117,0,-566],[-49,1,-132,-117,0,-66,-49,1,-66],[-49,1,-632,-117,0,-566,-49,1,-566],[48,1,-132,-20,1,-132,-20,1,-66],[48,1,-632,-20,1,-632,-20,1,-566],[417,3,-68,340,3,-10,417,3,-10],[417,3,-568,340,3,-568,340,3,-510],[322,1,-502,261,1,-428,322,1,-429],[48,1,-132,-20,1,-66,48,1,-67],[48,1,-252,-20,1,-186,48,1,-187],[48,1,-252,-20,1,-251,-20,1,-186],[48,1,-632,-20,1,-566,48,1,-567],[48,1,-752,-20,1,-687,48,1,-687],[-49,1,-251,-117,1,-186,-49,1,-186],[-49,1,-251,-117,1,-251,-117,1,-186],[-49,1,-751,-117,1,-686,-49,1,-686],[-49,1,-751,-117,1,-751,-117,1,-686],[242,3,-428,142,3,-428,142,3,-384],[242,3,-929,142,3,-885,242,3,-885],[417,3,-68,340,3,-67,340,3,-10],[417,3,-568,340,3,-510,417,3,-511],[48,1,-752,-20,1,-751,-20,1,-687],[322,1,-1000,261,1,-929,322,1,-929],[322,1,-1000,261,1,-1000,261,1,-929],[242,3,-428,142,3,-384,242,3,-385],[242,3,-929,142,3,-928,142,3,-885],[242,1,-385,142,1,-342,242,1,-342],[242,1,-385,142,1,-385,142,1,-342],[242,1,-885,142,1,-842,242,1,-842],[242,1,-885,142,1,-885,142,1,-842],[116,1,-501,58,1,-428,116,1,-428],[116,1,-501,58,1,-501,58,1,-428],[116,1,-1000,58,1,-928,116,1,-928],[116,1,-1000,58,1,-1000,58,1,-928],[-129,3,-307,-210,3,-256,-129,3,-256],[-129,3,-307,-210,3,-307,-210,3,-256],[-129,3,-807,-210,3,-756,-129,3,-756],[-129,3,-807,-210,3,-807,-210,3,-756],[-354,883,-1,-230,916,-1,-354,916,-1],[-354,883,-1,-230,883,-1,-230,916,-1],[51,367,0,106,438,0,44,432,0],[322,1,-133,261,1,-67,322,1,-67],[322,1,-133,261,1,-133,261,1,-67],[322,1,-633,261,1,-567,322,1,-567],[322,1,-633,261,1,-633,261,1,-567],[-230,0,0,-197,122,0,-230,122,0],[-230,0,-500,-197,122,-500,-230,122,-500],[322,1,-252,261,1,-187,322,1,-187],[322,1,-252,261,1,-252,261,1,-187],[322,1,-752,261,1,-687,322,1,-687],[322,1,-752,261,1,-752,261,1,-687],[51,367,0,112,374,0,106,438,0],[48,3,-67,-20,3,-9,48,3,-9],[48,3,-567,-20,3,-509,48,3,-509],[-49,3,-66,-117,3,-66,-117,2,-9],[-49,3,-566,-117,3,-566,-117,2,-509],[-49,3,-66,-117,2,-9,-49,3,-9],[-49,3,-566,-117,2,-509,-49,3,-509],[48,3,-67,-20,3,-66,-20,3,-9],[48,3,-567,-20,3,-566,-20,3,-509],[417,3,-307,340,3,-257,417,3,-257],[417,3,-307,340,3,-307,340,3,-257],[417,3,-807,340,3,-757,417,3,-757],[417,3,-807,340,3,-807,340,3,-757],[116,1,-133,58,1,-67,116,1,-67],[116,1,-633,58,1,-567,116,1,-567],[116,1,-133,58,1,-132,58,1,-67],[116,1,-252,58,1,-187,116,1,-187],[116,1,-252,58,1,-252,58,1,-187],[116,1,-633,58,1,-632,58,1,-567],[116,1,-752,58,1,-687,116,1,-687],[116,1,-752,58,1,-752,58,1,-687],[-129,3,-186,-210,3,-186,-210,3,-140],[-129,3,-686,-210,3,-686,-210,3,-640],[-129,3,-186,-210,3,-140,-129,3,-141],[-129,3,-686,-210,3,-640,-129,3,-641],[-227,998,-256,494,998,-251,494,998,-256],[-227,998,-256,-227,998,-251,494,998,-251],[-227,998,-756,494,998,-751,494,998,-756],[-227,998,-756,-227,998,-751,494,998,-751],[-129,3,-428,-210,3,-384,-129,3,-384],[-129,3,-428,-210,3,-428,-210,3,-384],[-129,3,-928,-210,3,-884,-129,3,-884],[-129,3,-928,-210,3,-928,-210,3,-884],[417,3,-688,340,3,-642,417,3,-642],[492,303,-502,492,303,-429,492,255,-429],[492,303,-502,492,255,-429,492,255,-502],[242,1,-342,142,1,-307,242,1,-307],[242,1,-342,142,1,-342,142,1,-307],[242,1,-842,142,1,-807,242,1,-807],[242,1,-842,142,1,-842,142,1,-807],[322,3,-67,261,3,-10,322,3,-10],[322,3,-67,261,3,-67,261,3,-10],[322,3,-567,261,3,-510,322,3,-510],[322,3,-567,261,3,-567,261,3,-510],[-49,3,-307,-117,3,-256,-49,3,-256],[-49,3,-307,-117,3,-307,-117,3,-256],[-49,3,-807,-117,3,-807,-117,3,-756],[417,3,-187,340,3,-142,417,3,-142],[417,3,-187,340,3,-187,340,3,-142],[417,3,-688,340,3,-687,340,3,-642],[-230,812,-500,-225,811,-428,-225,859,-428],[492,811,-928,492,810,-1000,492,858,-1000],[-225,811,-1000,-225,811,-928,-225,859,-928],[492,743,-428,496,744,-501,497,791,-500],[492,448,-429,492,495,-502,492,495,-429],[492,448,-429,492,448,-502,492,495,-502],[492,200,-502,492,200,-429,492,153,-429],[492,200,-502,492,153,-429,492,153,-502],[479,1,-502,432,1,-429,479,1,-429],[479,1,-502,432,1,-502,432,1,-429],[492,303,-1000,492,303,-929,492,255,-929],[492,303,-1000,492,255,-929,492,255,-1000],[-129,1,-384,-210,1,-342,-129,1,-342],[-129,1,-384,-210,1,-384,-210,1,-342],[-129,1,-884,-210,1,-842,-129,1,-842],[-129,1,-884,-210,1,-884,-210,1,-842],[48,3,-307,-20,3,-257,48,3,-257],[48,3,-307,-20,3,-307,-20,3,-257],[48,3,-807,-20,3,-757,48,3,-757],[48,3,-807,-20,3,-807,-20,3,-757],[-49,3,-807,-117,3,-756,-49,3,-757],[492,859,-428,497,859,-500,497,906,-500],[492,811,-428,497,859,-500,492,858,-428],[492,811,-428,497,812,-500,497,859,-500],[492,743,-428,497,791,-500,492,790,-428],[-230,859,-500,-225,905,-428,-230,906,-500],[-230,812,-500,-225,859,-428,-230,859,-500],[417,4,-429,340,3,-385,417,3,-385],[417,4,-929,340,3,-885,417,3,-885],[417,4,-429,340,3,-429,340,3,-385],[417,4,-929,340,3,-929,340,3,-885],[492,811,-928,492,858,-1000,492,858,-928],[492,743,-928,492,789,-1000,492,790,-928],[-225,811,-1000,-225,859,-928,-225,858,-1000],[116,3,-67,58,3,-9,116,3,-9],[116,3,-67,58,3,-67,58,3,-9],[116,3,-567,58,3,-509,116,3,-509],[116,3,-567,58,3,-567,58,3,-509],[492,644,-428,495,691,-501,492,690,-428],[492,644,-428,494,645,-501,495,691,-501],[492,448,-929,492,495,-1000,492,495,-929],[492,448,-929,492,448,-1000,492,495,-1000],[492,200,-1000,492,200,-929,492,153,-929],[492,200,-1000,492,153,-929,492,153,-1000],[479,1,-1000,432,1,-929,479,1,-929],[479,1,-1000,432,1,-1000,432,1,-929],[492,743,-928,492,743,-1000,492,789,-1000],[492,644,-929,492,690,-1000,492,690,-928],[417,1,-385,340,1,-342,417,1,-342],[417,1,-385,340,1,-385,340,1,-342],[417,1,-885,340,1,-885,340,1,-842],[492,644,-929,492,644,-1000,492,690,-1000],[492,859,-428,497,906,-500,492,904,-428],[-230,859,-500,-225,860,-428,-225,905,-428],[492,859,-928,492,904,-1000,492,904,-928],[492,859,-928,492,859,-1000,492,904,-1000],[-225,860,-1000,-225,860,-928,-225,905,-928],[417,1,-885,340,1,-842,417,1,-843],[492,303,-134,492,303,-68,492,255,-68],[492,303,-134,492,255,-68,492,255,-134],[492,303,-634,492,303,-568,492,255,-568],[492,303,-634,492,255,-568,492,255,-634],[-225,860,-1000,-225,905,-928,-225,904,-1000],[492,696,-428,496,740,-501,492,739,-428],[492,696,-428,495,697,-501,496,740,-501],[48,3,-187,-20,3,-141,48,3,-141],[48,3,-687,-20,3,-641,48,3,-641],[48,3,-687,-20,3,-687,-20,3,-641],[495,812,-186,494,811,-251,494,859,-251],[495,812,-686,494,811,-751,494,859,-751],[495,744,-66,495,791,-132,496,791,-66],[495,744,-566,495,791,-632,496,791,-566],[496,812,-66,496,859,-132,496,859,-66],[496,812,-66,496,812,-132,496,859,-132],[496,812,-566,496,859,-632,496,859,-566],[496,812,-566,496,812,-632,496,859,-632],[495,744,-66,495,744,-132,495,791,-132],[495,744,-566,495,744,-632,495,791,-632],[492,448,-68,492,495,-134,492,495,-68],[492,448,-68,492,448,-134,492,495,-134],[492,448,-568,492,495,-634,492,495,-568],[492,448,-568,492,448,-634,492,495,-634],[492,200,-134,492,200,-68,492,153,-68],[492,200,-134,492,153,-68,492,153,-134],[492,200,-634,492,200,-568,492,153,-568],[492,200,-634,492,153,-568,492,153,-634],[479,1,-634,432,1,-568,479,1,-568],[-229,812,-132,-229,859,-66,-229,859,-132],[-229,812,-132,-229,812,-66,-229,859,-66],[-229,812,-632,-229,859,-566,-229,859,-632],[-229,812,-632,-229,812,-566,-229,859,-566],[492,696,-928,492,739,-1000,492,739,-928],[492,696,-928,492,696,-1000,492,739,-1000],[492,303,-252,492,303,-188,492,255,-188],[492,303,-252,492,255,-188,492,255,-252],[492,303,-752,492,303,-688,492,255,-688],[492,303,-752,492,255,-688,492,255,-752],[-230,122,0,-197,215,0,-230,215,0],[-230,122,0,-197,122,0,-197,215,0],[-230,122,-500,-197,215,-500,-230,215,-500],[-230,122,-500,-197,122,-500,-197,215,-500],[492,359,-429,492,401,-502,492,401,-429],[492,359,-429,492,359,-502,492,401,-502],[48,3,-187,-20,3,-186,-20,3,-141],[-49,3,-186,-117,3,-141,-49,3,-141],[-49,3,-186,-117,3,-186,-117,3,-141],[-49,3,-686,-117,3,-641,-49,3,-641],[-49,3,-686,-117,3,-686,-117,3,-641],[494,744,-186,494,790,-251,495,791,-186],[494,744,-686,494,790,-751,495,791,-686],[495,812,-186,494,859,-251,495,859,-186],[495,812,-686,494,859,-751,495,859,-686],[-227,812,-251,-228,859,-186,-227,859,-251],[-227,812,-251,-228,812,-186,-228,859,-186],[-227,812,-751,-228,859,-686,-227,859,-751],[-227,812,-751,-228,812,-686,-228,859,-686],[494,744,-186,494,743,-251,494,790,-251],[494,744,-686,494,743,-751,494,790,-751],[493,645,-187,493,644,-252,493,691,-252],[493,645,-687,493,644,-752,493,691,-752],[479,1,-133,432,1,-68,479,1,-68],[479,1,-133,432,1,-133,432,1,-68],[479,1,-252,432,1,-252,432,1,-187],[479,1,-634,432,1,-633,432,1,-568],[322,3,-307,261,3,-257,322,3,-257],[322,3,-307,261,3,-307,261,3,-257],[322,3,-807,261,3,-757,322,3,-757],[322,3,-807,261,3,-807,261,3,-757],[494,645,-67,493,645,-133,494,691,-132],[494,645,-567,493,645,-633,494,691,-632],[492,448,-188,492,495,-252,492,495,-188],[492,448,-188,492,448,-252,492,495,-252],[492,448,-688,492,495,-752,492,495,-688],[492,448,-688,492,448,-752,492,495,-752],[492,200,-252,492,200,-188,492,153,-188],[492,200,-252,492,153,-188,492,153,-252],[492,200,-752,492,200,-688,492,153,-688],[492,200,-752,492,153,-688,492,153,-752],[479,1,-252,432,1,-187,479,1,-188],[479,1,-752,432,1,-688,479,1,-688],[479,1,-752,432,1,-752,432,1,-688],[492,94,-502,492,94,-429,492,53,-429],[492,94,-502,492,53,-429,492,53,-502],[48,3,-428,-20,3,-384,48,3,-384],[48,3,-428,-20,3,-428,-20,3,-384],[48,3,-928,-20,3,-884,48,3,-884],[48,3,-928,-20,3,-928,-20,3,-884],[-49,3,-428,-117,3,-384,-49,3,-384],[-49,3,-428,-117,3,-428,-117,3,-384],[-49,3,-928,-117,3,-884,-49,3,-884],[-49,3,-928,-117,3,-928,-117,3,-884],[494,645,-67,494,691,-132,495,691,-67],[494,645,-567,494,691,-632,495,691,-567],[493,645,-187,493,691,-252,494,691,-187],[493,645,-687,493,691,-752,494,691,-687],[492,359,-929,492,401,-1000,492,401,-929],[492,359,-929,492,359,-1000,492,401,-1000],[492,598,-428,493,598,-502,494,638,-501],[492,910,-428,497,952,-500,492,951,-428],[492,910,-928,492,951,-1000,492,951,-928],[492,910,-928,492,910,-1000,492,951,-1000],[495,860,-186,494,905,-251,495,905,-186],[495,860,-186,494,860,-251,494,905,-251],[495,860,-686,494,905,-751,495,905,-686],[495,860,-686,494,860,-751,494,905,-751],[492,598,-428,494,638,-501,492,638,-428],[492,94,-1000,492,94,-929,492,53,-929],[492,94,-1000,492,53,-929,492,53,-1000],[496,861,-66,496,905,-132,496,905,-66],[496,861,-66,496,861,-132,496,905,-132],[496,861,-566,496,905,-632,496,905,-566],[496,861,-566,496,861,-632,496,905,-632],[-229,861,-132,-229,905,-66,-229,905,-132],[-229,861,-132,-229,861,-66,-229,905,-66],[-229,861,-632,-229,905,-566,-229,905,-632],[-229,861,-632,-229,861,-566,-229,905,-566],[116,3,-307,58,3,-257,116,3,-257],[116,3,-307,58,3,-307,58,3,-257],[116,3,-807,58,3,-757,116,3,-757],[116,3,-807,58,3,-807,58,3,-757],[492,910,-428,497,912,-500,497,952,-500],[-230,912,-500,-225,951,-428,-230,952,-500],[-230,912,-500,-225,911,-428,-225,951,-428],[-225,911,-1000,-225,951,-928,-225,951,-1000],[-225,911,-1000,-225,911,-928,-225,951,-928],[-227,861,-251,-228,905,-186,-227,905,-251],[-227,861,-251,-228,861,-186,-228,905,-186],[-227,861,-751,-228,905,-686,-227,905,-751],[-227,861,-751,-228,861,-686,-228,905,-686],[494,697,-187,493,696,-252,494,740,-251],[494,697,-687,493,696,-752,494,740,-751],[48,1,-384,-20,1,-342,48,1,-342],[48,1,-384,-20,1,-384,-20,1,-342],[48,1,-884,-20,1,-842,48,1,-842],[48,1,-884,-20,1,-884,-20,1,-842],[-49,1,-384,-117,1,-342,-49,1,-342],[-49,1,-384,-117,1,-384,-117,1,-342],[-49,1,-884,-117,1,-842,-49,1,-842],[-49,1,-884,-117,1,-884,-117,1,-842],[492,246,-502,492,246,-429,492,207,-429],[492,246,-502,492,207,-429,492,207,-502],[-224,317,-511,-224,317,-502,-224,1,-502],[-224,317,-511,-224,1,-502,-224,1,-511],[492,598,-929,492,637,-1000,492,638,-929],[495,697,-67,495,740,-132,495,740,-66],[495,697,-567,495,740,-632,495,740,-566],[-129,1,-342,-210,1,-307,-129,1,-307],[-129,1,-342,-210,1,-342,-210,1,-307],[-129,1,-842,-210,1,-807,-129,1,-807],[-129,1,-842,-210,1,-842,-210,1,-807],[495,697,-67,494,697,-132,495,740,-132],[495,697,-567,494,697,-632,495,740,-632],[494,697,-187,494,740,-251,494,740,-186],[494,697,-687,494,740,-751,494,740,-686],[492,144,-502,492,144,-429,492,106,-429],[492,144,-502,492,106,-429,492,106,-502],[492,359,-68,492,401,-134,492,401,-68],[492,359,-68,492,359,-134,492,401,-134],[492,359,-568,492,401,-634,492,401,-568],[492,359,-568,492,359,-634,492,401,-634],[417,1,-843,340,1,-807,417,1,-807],[492,598,-929,492,598,-1000,492,637,-1000],[492,246,-1000,492,246,-929,492,207,-929],[492,246,-1000,492,207,-929,492,207,-1000],[322,3,-187,261,3,-142,322,3,-142],[322,3,-187,261,3,-187,261,3,-142],[322,3,-687,261,3,-642,322,3,-642],[322,3,-687,261,3,-687,261,3,-642],[487,303,-68,487,303,-11,487,255,-11],[487,303,-68,487,255,-11,487,255,-68],[487,303,-568,487,303,-511,487,255,-511],[487,303,-568,487,255,-511,487,255,-568],[496,911,-66,496,952,-132,496,952,-66],[496,911,-66,496,911,-132,496,952,-132],[496,911,-566,496,952,-632,496,952,-566],[496,911,-566,496,911,-632,496,952,-632],[492,94,-134,492,94,-68,492,53,-68],[492,94,-134,492,53,-68,492,53,-134],[492,94,-634,492,94,-568,492,53,-568],[492,94,-634,492,53,-568,492,53,-634],[-229,911,-132,-229,952,-66,-229,952,-132],[-229,911,-132,-229,911,-66,-229,952,-66],[-229,911,-632,-229,952,-566,-229,952,-632],[-229,911,-632,-229,911,-566,-229,952,-566],[492,317,-429,492,354,-502,492,354,-429],[492,317,-429,492,317,-502,492,354,-502],[492,144,-1000,492,144,-929,492,106,-929],[492,144,-1000,492,106,-929,492,106,-1000],[417,1,-342,340,1,-307,417,1,-307],[417,1,-342,340,1,-342,340,1,-307],[417,1,-843,340,1,-842,340,1,-807],[492,359,-188,492,401,-252,492,401,-188],[492,359,-188,492,359,-252,492,401,-252],[492,359,-688,492,401,-752,492,401,-688],[492,359,-688,492,359,-752,492,401,-752],[322,3,-429,261,3,-385,322,3,-385],[322,3,-929,261,3,-885,322,3,-885]],[[389,31,0,389,944,0,-461,944,0],[389,31,0,-461,944,0,-461,31,0],[497,987,-998,-500,987,-853,497,987,-851],[497,987,-998,-500,987,-1000,-500,987,-853],[-500,0,-1000,497,0,-853,-500,0,-853],[-500,0,-1000,497,0,-1000,497,0,-853],[497,0,-1000,497,987,-851,497,0,-853],[497,0,-1000,497,987,-998,497,987,-851],[-500,0,-1000,-500,987,-853,-500,0,-853],[-500,0,-1000,-500,987,-1000,-500,987,-853],[497,987,-181,-500,987,-181,-500,988,-51],[497,987,-181,-500,988,-51,497,987,-51],[-500,0,-181,497,0,-51,-500,0,-51],[-500,0,-181,497,0,-181,497,0,-51],[-500,0,-181,-500,988,-51,-500,0,-51],[497,0,-181,497,987,-51,497,0,-51],[497,0,-181,497,987,-181,497,987,-51],[-500,0,-181,-500,987,-181,-500,988,-51],[497,987,-371,-500,987,-372,-500,987,-254],[-500,0,-372,497,0,-254,-500,0,-254],[-500,0,-372,497,0,-372,497,0,-254],[497,987,-371,-500,987,-254,497,987,-254],[497,0,-372,497,987,-254,497,0,-254],[-500,0,-372,-500,987,-254,-500,0,-254],[-500,0,-372,-500,987,-372,-500,987,-254],[497,1000,-538,-500,1000,-422,497,1000,-422],[497,1000,-538,-500,1000,-538,-500,1000,-422],[-500,0,-538,497,0,-422,-500,0,-422],[-500,0,-538,497,0,-538,497,0,-422],[497,0,-372,497,987,-371,497,987,-254],[497,0,-538,497,987,-422,497,0,-422],[497,0,-538,497,987,-538,497,987,-422],[-500,0,-538,-500,987,-422,-500,0,-422],[-500,0,-538,-500,987,-538,-500,987,-422],[389,944,-51,497,0,-51,497,987,-51],[497,1000,-713,-500,1000,-609,497,1000,-608],[497,1000,-713,-500,1000,-714,-500,1000,-609],[-500,0,-714,497,0,-609,-500,0,-609],[-500,0,-714,497,0,-714,497,0,-609],[497,0,-714,497,987,-608,497,0,-609],[497,0,-714,497,987,-713,497,987,-608],[-500,0,-714,-500,987,-609,-500,0,-609],[-500,0,-714,-500,987,-714,-500,987,-609],[389,944,-51,389,31,-51,497,0,-51],[497,987,-802,-500,987,-714,497,987,-713],[497,987,-802,-500,987,-803,-500,987,-714],[-500,0,-803,497,0,-714,-500,0,-714],[-500,0,-803,497,0,-803,497,0,-714],[497,0,-803,497,987,-713,497,0,-714],[497,0,-803,497,987,-802,497,987,-713],[-500,0,-803,-500,987,-714,-500,0,-714],[-500,0,-803,-500,987,-803,-500,987,-714],[500,998,-249,-497,998,-250,-497,998,-176],[500,998,-249,-497,998,-176,500,998,-176],[-500,0,-254,497,0,-181,-500,0,-181],[-500,0,-254,497,0,-254,497,0,-181],[497,0,-254,497,987,-181,497,0,-181],[497,0,-254,497,987,-254,497,987,-181],[-500,0,-254,-500,987,-181,-500,0,-181],[-500,0,-254,-500,987,-254,-500,987,-181],[497,987,-608,-500,987,-609,-500,987,-538],[-500,0,-609,497,0,-538,-500,0,-538],[-500,0,-609,497,0,-609,497,0,-538],[497,0,-609,497,987,-538,497,0,-538],[-500,0,-609,-500,987,-538,-500,0,-538],[-500,0,-609,-500,987,-609,-500,987,-538],[497,987,-608,-500,987,-538,497,987,-538],[497,0,-609,497,987,-608,497,987,-538],[-283,350,0,55,158,0,42,353,0],[-283,350,0,-270,155,0,55,158,0],[497,987,-422,-500,987,-372,497,987,-371],[497,0,-422,497,987,-422,497,987,-371],[497,1000,-851,-500,1000,-853,-500,1000,-803],[497,987,-422,-500,987,-422,-500,987,-372],[-500,0,-422,497,0,-372,-500,0,-372],[-500,0,-422,497,0,-422,497,0,-372],[-500,0,-853,497,0,-803,-500,0,-803],[-500,0,-853,497,0,-853,497,0,-803],[497,0,-422,497,987,-371,497,0,-372],[497,0,-853,497,987,-802,497,0,-803],[-500,0,-422,-500,987,-372,-500,0,-372],[-500,0,-422,-500,987,-422,-500,987,-372],[-500,0,-853,-500,987,-803,-500,0,-803],[-500,0,-853,-500,987,-853,-500,987,-803],[497,1000,-851,-500,1000,-803,497,1000,-802],[497,0,-853,497,987,-851,497,987,-802],[389,31,-51,389,944,0,389,31,0],[389,31,-51,389,944,-51,389,944,0],[-461,944,-51,-461,31,0,-461,944,0],[-461,944,-51,-461,31,-51,-461,31,0],[-461,944,-51,497,987,-51,-500,988,-51],[389,944,-51,-461,944,0,389,944,0],[389,944,-51,-461,944,-51,-461,944,0],[-461,31,-51,389,31,0,-461,31,0],[-461,31,-51,389,31,-51,389,31,0],[-461,31,-51,-500,988,-51,-500,0,-51],[-461,944,-51,389,944,-51,497,987,-51],[-461,31,-51,-461,944,-51,-500,988,-51],[389,31,-51,-500,0,-51,497,0,-51],[389,31,-51,-461,31,-51,-500,0,-51],[-500,987,-609,497,1000,-608,-500,1000,-609],[-500,987,-609,497,987,-608,497,1000,-608],[-500,987,-803,497,1000,-802,-500,1000,-803],[-500,987,-803,497,987,-802,497,1000,-802],[-500,987,-422,497,1000,-422,-500,1000,-422],[-500,987,-422,497,987,-422,497,1000,-422],[-500,987,-181,500,998,-176,-497,998,-176],[-500,987,-181,497,987,-181,500,998,-176],[497,987,-422,497,1000,-538,497,1000,-422],[497,987,-422,497,987,-538,497,1000,-538],[-500,987,-538,-500,1000,-422,-500,1000,-538],[-500,987,-538,-500,987,-422,-500,1000,-422],[497,987,-608,497,1000,-713,497,1000,-608],[497,987,-608,497,987,-713,497,1000,-713],[-500,987,-714,-500,1000,-609,-500,1000,-714],[-500,987,-714,-500,987,-609,-500,1000,-609],[-500,987,-254,-497,998,-176,-497,998,-250],[497,987,-181,500,998,-249,500,998,-176],[497,987,-181,497,987,-254,500,998,-249],[-500,987,-254,-500,987,-181,-497,998,-176],[-500,987,-853,-500,1000,-803,-500,1000,-853],[-500,987,-853,-500,987,-803,-500,1000,-803],[497,987,-802,497,1000,-851,497,1000,-802],[497,987,-802,497,987,-851,497,1000,-851],[55,158,-1,55,158,0,-270,155,0],[55,158,-1,-270,155,0,-270,155,-1],[-283,350,-1,42,353,0,42,353,-1],[-283,350,-1,-283,350,0,42,353,0],[42,353,-1,55,158,0,55,158,-1],[42,353,-1,42,353,0,55,158,0],[-270,155,-1,-270,155,0,-283,350,0],[-270,155,-1,-283,350,0,-283,350,-1]],[[24,186,0,-492,788,-1000,-498,187,-1000],[24,186,0,30,786,0,-492,788,-1000],[491,186,-1000,498,786,-1000,30,786,0],[491,186,-1000,30,786,0,24,186,0],[22,1,-1000,24,186,0,-498,187,-1000],[30,786,0,32,999,-1000,-489,1000,-1000],[498,786,-1000,32,999,-1000,30,786,0],[489,0,-1000,24,186,0,22,1,-1000],[30,786,0,-489,1000,-1000,-492,788,-1000],[489,0,-1000,491,186,-1000,24,186,0],[498,786,-1000,500,999,-1000,32,999,-1000],[22,1,-1000,-498,187,-1000,-500,1,-1000]],[[-500,5,-311,-496,215,-209,-496,215,-311],[-500,5,-311,-500,5,-209,-496,215,-209],[-500,5,-847,-496,215,-745,-496,215,-847],[-500,5,-847,-500,5,-745,-496,215,-745],[-500,5,-149,-496,215,-62,-496,215,-149],[-500,5,-149,-500,5,-62,-496,215,-62],[-500,5,-685,-496,215,-598,-496,215,-685],[-500,5,-685,-500,5,-598,-496,215,-598],[-500,5,-451,-496,215,-367,-496,215,-451],[-500,5,-451,-500,5,-367,-496,215,-367],[-500,5,-987,-496,215,-903,-496,215,-987],[-500,5,-987,-500,5,-903,-496,215,-903],[-500,5,-464,-496,215,-464,-496,215,-536],[-500,5,-464,-496,215,-536,-500,5,-536],[55,995,-310,-71,995,-205,55,995,-205],[55,995,-310,-71,995,-310,-71,995,-205],[55,995,-846,-71,995,-741,55,995,-741],[55,995,-846,-71,995,-846,-71,995,-741],[-500,5,0,-496,215,0,-496,215,-62],[-500,5,0,-496,215,-62,-500,5,-62],[-500,5,-536,-496,215,-536,-496,215,-598],[-500,5,-536,-496,215,-598,-500,5,-598],[264,4,-310,386,4,-205,264,4,-205],[264,4,-310,386,4,-310,386,4,-205],[264,4,-846,386,4,-741,264,4,-741],[264,4,-846,386,4,-846,386,4,-741],[-500,5,-209,-496,215,-149,-496,215,-209],[-500,5,-209,-500,5,-149,-496,215,-149],[-500,5,-745,-496,215,-685,-496,215,-745],[-500,5,-745,-500,5,-685,-496,215,-685],[-286,214,-311,-409,215,-209,-286,214,-209],[-286,214,-311,-409,215,-311,-409,215,-209],[-286,214,-847,-409,215,-745,-286,214,-745],[-286,214,-847,-409,215,-847,-409,215,-745],[-65,5,-310,53,4,-205,-65,5,-205],[-65,5,-310,53,4,-310,53,4,-205],[-65,5,-846,53,4,-741,-65,5,-741],[-65,5,-846,53,4,-846,53,4,-741],[55,995,-464,-71,995,-367,55,995,-367],[55,995,-464,-71,995,-464,-71,995,-367],[55,995,-1000,-71,995,-903,55,995,-903],[55,995,-1000,-71,995,-1000,-71,995,-903],[381,994,-310,265,995,-205,381,994,-205],[381,994,-310,265,995,-310,265,995,-205],[381,994,-846,265,995,-741,381,994,-741],[381,994,-846,265,995,-846,265,995,-741],[264,4,-464,386,4,-367,264,4,-367],[264,4,-464,386,4,-464,386,4,-367],[264,4,-1000,386,4,-903,264,4,-903],[264,4,-1000,386,4,-1000,386,4,-903],[-500,5,-367,-496,215,-311,-496,215,-367],[-500,5,-367,-500,5,-311,-496,215,-311],[-500,5,-903,-496,215,-847,-496,215,-903],[-500,5,-903,-500,5,-847,-496,215,-847],[-389,5,-310,-277,5,-205,-389,5,-205],[-389,5,-310,-277,5,-310,-277,5,-205],[-389,5,-846,-277,5,-741,-389,5,-741],[-389,5,-846,-277,5,-846,-277,5,-741],[-65,5,-464,53,4,-367,-65,5,-367],[-65,5,-464,53,4,-464,53,4,-367],[-65,5,-1000,53,4,-903,-65,5,-903],[-65,5,-1000,53,4,-1000,53,4,-903],[381,994,-464,265,995,-367,381,994,-367],[381,994,-464,265,995,-464,265,995,-367],[381,994,-1000,265,995,-903,381,994,-903],[381,994,-1000,265,995,-1000,265,995,-903],[-389,5,-464,-277,5,-367,-389,5,-367],[-389,5,-464,-277,5,-464,-277,5,-367],[-389,5,-1000,-277,5,-903,-389,5,-903],[-389,5,-1000,-277,5,-1000,-277,5,-903],[55,995,-152,-71,995,-67,55,995,-67],[55,995,-152,-71,995,-152,-71,995,-67],[55,995,-688,-71,995,-603,55,995,-603],[55,995,-688,-71,995,-688,-71,995,-603],[-286,214,-149,-409,215,-62,-286,214,-62],[-286,214,-149,-409,215,-149,-409,215,-62],[-286,214,-685,-409,215,-598,-286,214,-598],[-286,214,-685,-409,215,-685,-409,215,-598],[264,4,-151,386,4,-66,264,4,-66],[264,4,-151,386,4,-151,386,4,-66],[264,4,-687,386,4,-602,264,4,-602],[264,4,-687,386,4,-687,386,4,-602],[-286,214,-451,-409,215,-367,-286,214,-367],[-286,214,-451,-409,215,-451,-409,215,-367],[-286,214,-987,-409,215,-903,-286,214,-903],[-286,214,-987,-409,215,-987,-409,215,-903],[-277,5,-310,-179,5,-205,-277,5,-205],[-277,5,-310,-179,5,-310,-179,5,-205],[-277,5,-846,-179,5,-741,-277,5,-741],[-277,5,-846,-179,5,-846,-179,5,-741],[-65,5,-151,53,4,-66,-65,5,-66],[-65,5,-151,53,4,-151,53,4,-66],[-65,5,-687,53,4,-602,-65,5,-602],[-65,5,-687,53,4,-687,53,4,-602],[381,994,-152,265,995,-67,381,994,-66],[381,994,-687,265,995,-688,265,995,-602],[381,994,-152,265,995,-152,265,995,-67],[381,994,-687,265,995,-602,381,994,-602],[53,4,-310,146,4,-205,53,4,-205],[53,4,-310,146,4,-310,146,4,-205],[53,4,-846,146,4,-741,53,4,-741],[53,4,-846,146,4,-846,146,4,-741],[-389,5,-151,-277,5,-66,-389,5,-66],[-389,5,-151,-277,5,-151,-277,5,-66],[-389,5,-687,-277,5,-602,-389,5,-602],[-389,5,-687,-277,5,-687,-277,5,-602],[-277,5,-464,-179,5,-367,-277,5,-367],[-277,5,-464,-179,5,-464,-179,5,-367],[-277,5,-1000,-179,5,-903,-277,5,-903],[-277,5,-1000,-179,5,-1000,-179,5,-903],[-478,5,-310,-389,5,-205,-478,5,-205],[-478,5,-310,-389,5,-310,-389,5,-205],[-478,5,-846,-389,5,-741,-478,5,-741],[-478,5,-846,-389,5,-846,-389,5,-741],[52,995,-536,-77,994,-536,-71,995,-464],[-71,995,-310,-159,995,-205,-71,995,-205],[-71,995,-310,-159,995,-310,-159,995,-205],[-71,995,-846,-159,995,-741,-71,995,-741],[-71,995,-846,-159,995,-846,-159,995,-741],[386,4,-310,473,4,-205,386,4,-205],[386,4,-310,473,4,-310,473,4,-205],[386,4,-846,473,4,-741,386,4,-741],[386,4,-846,473,4,-846,473,4,-741],[52,995,-536,-71,995,-464,55,995,-464],[265,995,-310,179,996,-205,265,995,-205],[265,995,-310,179,996,-310,179,996,-205],[265,995,-846,179,996,-741,265,995,-741],[265,995,-846,179,996,-846,179,996,-741],[53,4,-464,146,4,-367,53,4,-367],[53,4,-464,146,4,-464,146,4,-367],[53,4,-1000,146,4,-903,53,4,-903],[53,4,-1000,146,4,-1000,146,4,-903],[-286,214,-536,-409,215,-464,-286,214,-464],[-286,214,-536,-409,215,-536,-409,215,-464],[139,996,-310,55,995,-205,139,996,-205],[139,996,-310,55,995,-310,55,995,-205],[139,996,-846,55,995,-741,139,996,-741],[139,996,-846,55,995,-846,55,995,-741],[264,4,-536,386,4,-464,264,4,-464],[264,4,-536,386,4,-536,386,4,-464],[-478,5,-464,-389,5,-367,-478,5,-367],[-478,5,-464,-389,5,-464,-389,5,-367],[-478,5,-1000,-389,5,-903,-478,5,-903],[-478,5,-1000,-389,5,-1000,-389,5,-903],[463,993,-310,381,994,-205,463,993,-205],[463,993,-310,381,994,-310,381,994,-205],[463,993,-846,381,994,-741,463,993,-741],[463,993,-846,381,994,-846,381,994,-741],[-71,995,-464,-159,995,-367,-71,995,-367],[-71,995,-464,-159,995,-464,-159,995,-367],[-71,995,-1000,-159,995,-903,-71,995,-903],[-71,995,-1000,-159,995,-1000,-159,995,-903],[183,4,-310,264,4,-205,183,4,-205],[183,4,-310,264,4,-310,264,4,-205],[183,4,-846,264,4,-741,183,4,-741],[183,4,-846,264,4,-846,264,4,-741],[-146,5,-310,-65,5,-205,-146,5,-205],[-146,5,-310,-65,5,-310,-65,5,-205],[-146,5,-846,-65,5,-741,-146,5,-741],[-146,5,-846,-65,5,-846,-65,5,-741],[-65,5,-536,53,4,-464,-65,5,-464],[-65,5,-536,53,4,-536,53,4,-464],[386,4,-464,473,4,-367,386,4,-367],[386,4,-464,473,4,-464,473,4,-367],[386,4,-1000,473,4,-903,386,4,-903],[386,4,-1000,473,4,-1000,473,4,-903],[51,999,-63,-84,998,0,49,999,0],[51,999,-599,-84,998,-536,49,999,-536],[380,993,-536,265,995,-464,381,994,-464],[265,995,-464,179,996,-367,265,995,-367],[265,995,-464,179,996,-464,179,996,-367],[265,995,-1000,179,996,-903,265,995,-903],[265,995,-1000,179,996,-1000,179,996,-903],[-277,5,-151,-179,5,-66,-277,5,-66],[-277,5,-151,-179,5,-151,-179,5,-66],[-277,5,-687,-179,5,-602,-277,5,-602],[-277,5,-687,-179,5,-687,-179,5,-602],[51,999,-63,-81,998,-63,-84,998,0],[51,999,-599,-81,998,-599,-84,998,-536],[380,993,-536,265,994,-536,265,995,-464],[139,996,-464,55,995,-367,139,996,-367],[139,996,-464,55,995,-464,55,995,-367],[139,996,-1000,55,995,-903,139,996,-903],[139,996,-1000,55,995,-1000,55,995,-903],[-389,5,-536,-277,5,-464,-389,5,-464],[-389,5,-536,-277,5,-536,-277,5,-464],[-208,214,-311,-286,214,-209,-208,214,-209],[-208,214,-311,-286,214,-311,-286,214,-209],[-208,214,-847,-286,214,-745,-208,214,-745],[-208,214,-847,-286,214,-847,-286,214,-745],[463,993,-464,381,994,-367,463,993,-367],[463,993,-464,381,994,-464,381,994,-367],[463,993,-1000,381,994,-903,463,993,-903],[463,993,-1000,381,994,-1000,381,994,-903],[53,4,-151,146,4,-66,53,4,-66],[53,4,-151,146,4,-151,146,4,-66],[53,4,-687,146,4,-602,53,4,-602],[53,4,-687,146,4,-687,146,4,-602],[183,4,-464,264,4,-367,183,4,-367],[183,4,-464,264,4,-464,264,4,-367],[183,4,-1000,264,4,-903,183,4,-903],[183,4,-1000,264,4,-1000,264,4,-903],[-146,5,-464,-65,5,-367,-146,5,-367],[-146,5,-464,-65,5,-464,-65,5,-367],[-146,5,-1000,-65,5,-903,-146,5,-903],[-146,5,-1000,-65,5,-1000,-65,5,-903],[-409,215,-311,-485,215,-209,-409,215,-209],[-409,215,-311,-485,215,-311,-485,215,-209],[-409,215,-847,-485,215,-745,-409,215,-745],[-409,215,-847,-485,215,-847,-485,215,-745],[266,1,-62,389,1,0,266,1,0],[266,1,-62,389,1,-62,389,1,0],[266,1,-598,389,1,-536,266,1,-536],[266,1,-598,389,1,-598,389,1,-536],[-286,219,-62,-409,219,0,-286,219,0],[-286,219,-62,-409,219,-62,-409,219,0],[-286,219,-598,-409,219,-536,-286,219,-536],[-286,219,-598,-409,219,-598,-409,219,-536],[-478,5,-151,-389,5,-66,-478,5,-66],[-478,5,-151,-389,5,-151,-389,5,-66],[-478,5,-687,-389,5,-602,-478,5,-602],[-478,5,-687,-389,5,-687,-389,5,-602],[-71,995,-152,-159,995,-67,-71,995,-67],[-71,995,-152,-159,995,-152,-159,995,-67],[-71,995,-688,-159,995,-603,-71,995,-603],[-71,995,-688,-159,995,-688,-159,995,-603],[265,995,-688,179,996,-602,265,995,-602],[265,995,-688,179,996,-688,179,996,-602],[386,4,-151,473,4,-66,386,4,-66],[386,4,-151,473,4,-151,473,4,-66],[386,4,-687,473,4,-602,386,4,-602],[386,4,-687,473,4,-687,473,4,-602],[-286,214,-209,-409,215,-149,-286,214,-149],[-286,214,-209,-409,215,-209,-409,215,-149],[-286,214,-745,-409,215,-685,-286,214,-685],[-286,214,-745,-409,215,-745,-409,215,-685],[384,997,-63,267,999,0,384,997,0],[384,997,-63,267,999,-63,267,999,0],[384,997,-599,267,999,-536,384,997,-536],[384,997,-599,267,999,-599,267,999,-536],[-65,0,-62,53,0,0,-65,0,0],[-65,0,-62,53,0,-62,53,0,0],[-65,0,-598,53,0,-536,-65,0,-536],[-65,0,-598,53,0,-598,53,0,-536],[265,995,-152,179,996,-67,265,995,-67],[265,995,-152,179,996,-152,179,996,-67],[139,996,-688,55,995,-603,139,996,-602],[55,995,-367,-71,995,-310,55,995,-310],[55,995,-367,-71,995,-367,-71,995,-310],[55,995,-903,-71,995,-846,55,995,-846],[55,995,-903,-71,995,-903,-71,995,-846],[139,996,-152,55,995,-67,139,996,-67],[139,996,-152,55,995,-152,55,995,-67],[139,996,-688,55,995,-688,55,995,-603],[-77,994,-536,-170,995,-464,-71,995,-464],[-277,5,-536,-179,5,-464,-277,5,-464],[-277,5,-536,-179,5,-536,-179,5,-464],[463,993,-152,381,994,-66,463,993,-66],[463,993,-152,381,994,-152,381,994,-66],[463,993,-687,381,994,-602,463,993,-602],[463,993,-687,381,994,-687,381,994,-602],[264,4,-367,386,4,-310,264,4,-310],[264,4,-367,386,4,-367,386,4,-310],[264,4,-903,386,4,-846,264,4,-846],[264,4,-903,386,4,-903,386,4,-846],[-286,214,-367,-409,215,-311,-286,214,-311],[-286,214,-367,-409,215,-367,-409,215,-311],[-286,214,-903,-409,215,-847,-286,214,-847],[-286,214,-903,-409,215,-903,-409,215,-847],[183,4,-151,264,4,-66,183,4,-66],[183,4,-151,264,4,-151,264,4,-66],[183,4,-687,264,4,-602,183,4,-602],[183,4,-687,264,4,-687,264,4,-602],[-146,5,-151,-65,5,-66,-146,5,-66],[-146,5,-151,-65,5,-151,-65,5,-66],[-146,5,-687,-65,5,-602,-146,5,-602],[-146,5,-687,-65,5,-687,-65,5,-602],[-389,1,-62,-278,1,0,-389,1,0],[-389,1,-62,-278,1,-62,-278,1,0],[-389,1,-598,-278,1,-536,-389,1,-536],[-389,1,-598,-278,1,-598,-278,1,-536],[-208,214,-149,-286,214,-62,-208,214,-62],[-208,214,-149,-286,214,-149,-286,214,-62],[-208,214,-685,-286,214,-598,-208,214,-598],[-208,214,-685,-286,214,-685,-286,214,-598],[-65,5,-367,53,4,-310,-65,5,-310],[-65,5,-367,53,4,-367,53,4,-310],[-65,5,-903,53,4,-846,-65,5,-846],[-65,5,-903,53,4,-903,53,4,-846],[53,4,-536,146,4,-464,53,4,-464],[53,4,-536,146,4,-536,146,4,-464],[55,995,-205,-71,995,-152,55,995,-152],[55,995,-205,-71,995,-205,-71,995,-152],[55,995,-741,-71,995,-688,55,995,-688],[55,995,-741,-71,995,-741,-71,995,-688],[489,544,-310,490,607,-205,489,544,-205],[489,544,-310,490,607,-310,490,607,-205],[489,544,-846,490,607,-741,489,544,-741],[489,544,-846,490,607,-846,490,607,-741],[381,994,-367,265,995,-310,381,994,-310],[381,994,-367,265,995,-367,265,995,-310],[381,994,-903,265,995,-846,381,994,-846],[381,994,-903,265,995,-903,265,995,-846],[-409,215,-149,-485,215,-62,-409,215,-62],[-409,215,-149,-485,215,-149,-485,215,-62],[-409,215,-685,-485,215,-598,-409,215,-598],[-409,215,-685,-485,215,-685,-485,215,-598],[264,4,-205,386,4,-151,264,4,-151],[264,4,-205,386,4,-205,386,4,-151],[264,4,-741,386,4,-687,264,4,-687],[264,4,-741,386,4,-741,386,4,-687],[-208,214,-451,-286,214,-367,-208,214,-367],[-208,214,-451,-286,214,-451,-286,214,-367],[-208,214,-987,-286,214,-903,-208,214,-903],[-208,214,-987,-286,214,-987,-286,214,-903],[492,882,-310,493,943,-205,492,881,-205],[492,882,-846,493,943,-741,492,881,-741],[488,376,-310,489,438,-205,488,376,-205],[488,376,-310,489,438,-310,489,438,-205],[488,376,-846,489,438,-741,488,376,-741],[488,376,-846,489,438,-846,489,438,-741],[491,715,-310,491,776,-205,491,714,-205],[491,715,-846,491,776,-741,491,714,-741],[-77,994,-536,-167,993,-536,-170,995,-464],[-478,5,-536,-389,5,-464,-478,5,-464],[-478,5,-536,-389,5,-536,-389,5,-464],[492,882,-310,493,943,-310,493,943,-205],[492,882,-846,493,943,-846,493,943,-741],[491,715,-310,491,776,-310,491,776,-205],[491,715,-846,491,776,-846,491,776,-741],[-180,787,-310,-180,726,-205,-180,787,-205],[-180,787,-310,-180,726,-310,-180,726,-205],[-180,787,-846,-180,726,-741,-180,787,-741],[-180,787,-846,-180,726,-846,-180,726,-741],[-181,632,-310,-181,571,-205,-181,632,-205],[-181,632,-310,-181,571,-310,-181,571,-205],[-181,632,-846,-181,571,-741,-181,632,-741],[-181,632,-846,-181,571,-846,-181,571,-741],[-389,5,-367,-277,5,-310,-389,5,-310],[-389,5,-367,-277,5,-367,-277,5,-310],[-389,5,-903,-277,5,-846,-389,5,-846],[-389,5,-903,-277,5,-903,-277,5,-846],[-409,215,-451,-485,215,-367,-409,215,-367],[-409,215,-451,-485,215,-451,-485,215,-367],[-409,215,-987,-485,215,-903,-409,215,-903],[-409,215,-987,-485,215,-987,-485,215,-903],[-65,5,-205,53,4,-151,-65,5,-151],[-65,5,-205,53,4,-205,53,4,-151],[-65,5,-741,53,4,-687,-65,5,-687],[-65,5,-741,53,4,-741,53,4,-687],[381,994,-741,265,995,-688,381,994,-687],[386,4,-536,473,4,-464,386,4,-464],[386,4,-536,473,4,-536,473,4,-464],[265,994,-536,179,996,-536,179,996,-464],[265,994,-536,179,996,-464,265,995,-464],[138,996,-536,52,995,-536,55,995,-464],[381,994,-205,265,995,-152,381,994,-152],[381,994,-205,265,995,-205,265,995,-152],[381,994,-741,265,995,-741,265,995,-688],[-278,1,-62,-179,1,0,-278,1,0],[-278,1,-62,-179,1,-62,-179,1,0],[-278,1,-598,-179,1,-536,-278,1,-536],[-278,1,-598,-179,1,-598,-179,1,-536],[489,544,-464,490,607,-367,489,544,-367],[489,544,-464,490,607,-464,490,607,-367],[489,544,-1000,490,607,-903,489,544,-903],[489,544,-1000,490,607,-1000,490,607,-903],[485,57,-310,486,115,-205,485,57,-205],[485,57,-310,486,115,-310,486,115,-205],[485,57,-846,486,115,-741,485,57,-741],[485,57,-846,486,115,-846,486,115,-741],[487,213,-310,487,271,-205,487,213,-205],[487,213,-310,487,271,-310,487,271,-205],[487,213,-846,487,271,-741,487,213,-741],[487,213,-846,487,271,-846,487,271,-741],[138,996,-536,55,995,-464,139,996,-464],[-389,5,-205,-277,5,-151,-389,5,-151],[-389,5,-205,-277,5,-205,-277,5,-151],[-389,5,-741,-277,5,-687,-389,5,-687],[-389,5,-741,-277,5,-741,-277,5,-687],[488,376,-464,489,438,-367,488,376,-367],[488,376,-464,489,438,-464,489,438,-367],[488,376,-1000,489,438,-903,488,376,-903],[488,376,-1000,489,438,-1000,489,438,-903],[491,715,-464,491,777,-464,491,776,-367],[491,715,-1000,491,777,-1000,491,776,-903],[-183,319,-310,-184,262,-205,-183,319,-205],[-183,319,-310,-184,262,-310,-184,262,-205],[-183,319,-846,-184,262,-741,-183,319,-741],[-183,319,-846,-184,262,-846,-184,262,-741],[-182,474,-310,-182,417,-205,-182,474,-205],[-182,474,-310,-182,417,-310,-182,417,-205],[-182,474,-846,-182,417,-741,-182,474,-741],[-182,474,-846,-182,417,-846,-182,417,-741],[492,882,-464,493,943,-367,492,882,-367],[492,882,-464,493,943,-464,493,943,-367],[492,882,-1000,493,943,-903,492,882,-903],[492,882,-1000,493,943,-1000,493,943,-903],[491,715,-464,491,776,-367,491,715,-367],[491,715,-1000,491,776,-903,491,715,-903],[-180,787,-464,-180,726,-367,-180,787,-367],[-180,787,-464,-180,726,-464,-180,726,-367],[-180,787,-1000,-180,726,-903,-180,787,-903],[-180,787,-1000,-180,726,-1000,-180,726,-903],[-181,632,-464,-181,571,-367,-181,632,-367],[-181,632,-464,-181,571,-464,-181,571,-367],[-181,632,-1000,-181,571,-903,-181,632,-903],[-181,632,-1000,-181,571,-1000,-181,571,-903],[462,991,-536,381,994,-464,463,993,-464],[462,991,-536,380,993,-536,381,994,-464],[-173,941,-310,-176,885,-205,-173,941,-205],[-173,941,-310,-176,885,-310,-176,885,-205],[-173,941,-846,-176,885,-741,-173,941,-741],[-173,941,-846,-176,885,-846,-176,885,-741],[183,4,-536,264,4,-464,183,4,-464],[183,4,-536,264,4,-536,264,4,-464],[-146,5,-536,-65,5,-464,-146,5,-464],[-146,5,-536,-65,5,-536,-65,5,-464],[-81,998,-63,-176,997,0,-84,998,0],[-81,998,-599,-176,997,-536,-84,998,-536],[53,0,-62,146,0,0,53,0,0],[53,0,-62,146,0,-62,146,0,0],[53,0,-598,146,0,-536,53,0,-536],[53,0,-598,146,0,-598,146,0,-536],[-81,998,-63,-172,997,-63,-176,997,0],[-81,998,-599,-172,997,-599,-176,997,-536],[485,57,-464,486,115,-367,485,57,-367],[485,57,-464,486,115,-464,486,115,-367],[485,57,-1000,486,115,-903,485,57,-903],[485,57,-1000,486,115,-1000,486,115,-903],[487,213,-464,487,271,-367,487,213,-367],[487,213,-464,487,271,-464,487,271,-367],[487,213,-1000,487,271,-903,487,213,-903],[487,213,-1000,487,271,-1000,487,271,-903],[-208,214,-536,-286,214,-464,-208,214,-464],[-208,214,-536,-286,214,-536,-286,214,-464],[-277,5,-367,-179,5,-310,-277,5,-310],[-277,5,-367,-179,5,-367,-179,5,-310],[-277,5,-903,-179,5,-846,-277,5,-846],[-277,5,-903,-179,5,-903,-179,5,-846],[267,999,-63,179,1000,0,267,999,0],[267,999,-63,179,1000,-63,179,1000,0],[267,999,-599,179,1000,-536,267,999,-536],[267,999,-599,179,1000,-599,179,1000,-536],[137,1000,-63,49,999,0,137,1000,0],[137,1000,-599,49,999,-536,137,1000,-536],[-183,319,-464,-184,262,-367,-183,319,-367],[-183,319,-464,-184,262,-464,-184,262,-367],[-183,319,-1000,-184,262,-903,-183,319,-903],[-183,319,-1000,-184,262,-1000,-184,262,-903],[-182,474,-464,-182,417,-367,-182,474,-367],[-182,474,-464,-182,417,-464,-182,417,-367],[-182,474,-1000,-182,417,-903,-182,474,-903],[-182,474,-1000,-182,417,-1000,-182,417,-903],[-478,1,-62,-389,1,0,-478,1,0],[-478,1,-62,-389,1,-62,-389,1,0],[-478,1,-598,-389,1,-536,-478,1,-536],[-478,1,-598,-389,1,-598,-389,1,-536],[-409,215,-536,-485,215,-464,-409,215,-464],[-409,215,-536,-485,215,-536,-485,215,-464],[389,1,-62,477,2,0,389,1,0],[389,1,-62,477,2,-62,477,2,0],[389,1,-598,477,2,-536,389,1,-536],[389,1,-598,477,2,-598,477,2,-536],[-173,941,-464,-176,885,-367,-173,941,-367],[-173,941,-464,-176,885,-464,-176,885,-367],[-173,941,-1000,-176,885,-903,-173,941,-903],[-173,941,-1000,-176,885,-1000,-176,885,-903],[137,1000,-63,51,999,-63,49,999,0],[137,1000,-599,51,999,-599,49,999,-536],[489,544,-151,490,607,-66,489,544,-66],[489,544,-151,490,607,-151,490,607,-66],[489,544,-687,490,607,-602,489,544,-602],[489,544,-687,490,607,-687,490,607,-602],[53,4,-367,146,4,-310,53,4,-310],[53,4,-367,146,4,-367,146,4,-310],[53,4,-903,146,4,-846,53,4,-846],[53,4,-903,146,4,-903,146,4,-846],[-277,5,-205,-179,5,-151,-277,5,-151],[-277,5,-205,-179,5,-205,-179,5,-151],[-277,5,-741,-179,5,-687,-277,5,-687],[-277,5,-741,-179,5,-741,-179,5,-687],[492,881,-151,493,943,-66,492,881,-66],[492,881,-151,493,943,-151,493,943,-66],[492,881,-687,493,943,-602,492,881,-602],[492,881,-687,493,943,-687,493,943,-602],[488,376,-151,489,438,-66,488,376,-66],[488,376,-151,489,438,-151,489,438,-66],[488,376,-687,489,438,-602,488,376,-602],[488,376,-687,489,438,-687,489,438,-602],[491,714,-151,491,776,-151,491,775,-66],[491,714,-687,491,776,-687,491,775,-602],[-180,787,-152,-180,726,-152,-180,726,-66],[-180,787,-688,-180,726,-602,-180,787,-602],[-180,787,-688,-180,726,-688,-180,726,-602],[467,996,-63,384,997,0,467,996,0],[467,996,-63,384,997,-63,384,997,0],[467,996,-599,384,997,-536,467,996,-536],[467,996,-599,384,997,-599,384,997,-536],[491,714,-151,491,775,-66,491,714,-66],[491,714,-687,491,775,-602,491,714,-602],[-180,787,-152,-180,726,-66,-180,787,-67],[-181,632,-151,-181,571,-66,-181,632,-66],[-181,632,-151,-181,571,-151,-181,571,-66],[-181,632,-687,-181,571,-602,-181,632,-602],[-181,632,-687,-181,571,-687,-181,571,-602],[183,0,-62,266,1,0,183,0,0],[183,0,-62,266,1,-62,266,1,0],[183,0,-598,266,1,-536,183,0,-536],[183,0,-598,266,1,-598,266,1,-536],[-478,5,-367,-389,5,-310,-478,5,-310],[-478,5,-367,-389,5,-367,-389,5,-310],[-478,5,-903,-389,5,-846,-478,5,-846],[-478,5,-903,-389,5,-903,-389,5,-846],[491,776,-310,491,824,-310,491,823,-205],[491,776,-846,491,824,-846,491,823,-741],[-146,1,-62,-65,0,0,-146,1,0],[-146,1,-62,-65,0,-62,-65,0,0],[-146,1,-598,-65,0,-536,-146,1,-536],[-146,1,-598,-65,0,-598,-65,0,-536],[53,4,-205,146,4,-151,53,4,-151],[53,4,-205,146,4,-205,146,4,-151],[53,4,-741,146,4,-687,53,4,-687],[53,4,-741,146,4,-741,146,4,-687],[-71,995,-367,-159,995,-310,-71,995,-310],[-71,995,-367,-159,995,-367,-159,995,-310],[-71,995,-903,-159,995,-846,-71,995,-846],[-71,995,-903,-159,995,-903,-159,995,-846],[386,4,-367,473,4,-310,386,4,-310],[386,4,-367,473,4,-367,473,4,-310],[386,4,-903,473,4,-846,386,4,-846],[386,4,-903,473,4,-903,473,4,-846],[491,776,-310,491,823,-205,491,776,-205],[491,776,-846,491,823,-741,491,776,-741],[490,607,-310,490,654,-205,490,607,-205],[490,607,-310,490,654,-310,490,654,-205],[490,607,-846,490,654,-741,490,607,-741],[490,607,-846,490,654,-846,490,654,-741],[485,57,-151,486,115,-66,485,57,-66],[485,57,-151,486,115,-151,486,115,-66],[485,57,-687,486,115,-602,485,57,-602],[485,57,-687,486,115,-687,486,115,-602],[487,213,-151,487,271,-66,487,213,-66],[487,213,-151,487,271,-151,487,271,-66],[487,213,-687,487,271,-602,487,213,-602],[487,213,-687,487,271,-687,487,271,-602],[265,995,-367,179,996,-310,265,995,-310],[265,995,-367,179,996,-367,179,996,-310],[265,995,-903,179,996,-846,265,995,-846],[265,995,-903,179,996,-903,179,996,-846],[-183,319,-151,-184,262,-66,-183,319,-66],[-183,319,-151,-184,262,-151,-184,262,-66],[-183,319,-687,-184,262,-602,-183,319,-602],[-183,319,-687,-184,262,-687,-184,262,-602],[-182,474,-151,-182,417,-66,-182,474,-66],[-182,474,-151,-182,417,-151,-182,417,-66],[-182,474,-687,-182,417,-602,-182,474,-602],[-182,474,-687,-182,417,-687,-182,417,-602],[-208,218,-62,-286,219,0,-208,218,0],[-208,218,-62,-286,219,-62,-286,219,0],[-208,218,-598,-286,219,-536,-208,218,-536],[-208,218,-598,-286,219,-598,-286,219,-536],[-478,5,-205,-389,5,-151,-478,5,-151],[-478,5,-205,-389,5,-205,-389,5,-151],[-478,5,-741,-389,5,-687,-478,5,-687],[-478,5,-741,-389,5,-741,-389,5,-687],[139,996,-367,55,995,-310,139,996,-310],[139,996,-367,55,995,-367,55,995,-310],[139,996,-903,55,995,-846,139,996,-846],[139,996,-903,55,995,-903,55,995,-846],[-173,941,-152,-176,885,-67,-173,941,-67],[-173,941,-152,-176,885,-152,-176,885,-67],[-173,941,-688,-176,885,-603,-173,941,-603],[-173,941,-688,-176,885,-688,-176,885,-603],[493,943,-310,493,988,-205,493,943,-205],[493,943,-310,493,988,-310,493,988,-205],[493,943,-846,493,988,-741,493,943,-741],[493,943,-846,493,988,-846,493,988,-741],[489,438,-310,489,483,-205,489,438,-205],[489,438,-310,489,483,-310,489,483,-205],[489,438,-846,489,483,-741,489,438,-741],[489,438,-846,489,483,-846,489,483,-741],[-409,219,-62,-485,219,0,-409,219,0],[-409,219,-62,-485,219,-62,-485,219,0],[-409,219,-598,-485,219,-536,-409,219,-536],[-409,219,-598,-485,219,-598,-485,219,-536],[386,4,-205,473,4,-151,386,4,-151],[386,4,-205,473,4,-205,473,4,-151],[386,4,-741,473,4,-687,386,4,-687],[386,4,-741,473,4,-741,473,4,-687],[-208,214,-209,-286,214,-149,-208,214,-149],[-208,214,-209,-286,214,-209,-286,214,-149],[-208,214,-745,-286,214,-685,-208,214,-685],[-208,214,-745,-286,214,-745,-286,214,-685],[463,993,-367,381,994,-310,463,993,-310],[463,993,-367,381,994,-367,381,994,-310],[463,993,-903,381,994,-846,463,993,-846],[463,993,-903,381,994,-903,381,994,-846],[-71,995,-205,-159,995,-152,-71,995,-152],[-71,995,-205,-159,995,-205,-159,995,-152],[-71,995,-741,-159,995,-688,-71,995,-688],[-71,995,-741,-159,995,-741,-159,995,-688],[491,777,-464,491,825,-464,491,824,-367],[491,777,-464,491,824,-367,491,776,-367],[491,777,-1000,491,825,-1000,491,824,-903],[491,777,-1000,491,824,-903,491,776,-903],[-176,885,-310,-179,841,-205,-176,885,-205],[-176,885,-310,-179,841,-310,-179,841,-205],[-176,885,-846,-179,841,-741,-176,885,-741],[-176,885,-846,-179,841,-846,-179,841,-741],[487,271,-310,488,315,-205,487,271,-205],[487,271,-310,488,315,-310,488,315,-205],[487,271,-846,488,315,-741,487,271,-741],[487,271,-846,488,315,-846,488,315,-741],[183,4,-367,264,4,-310,183,4,-310],[183,4,-367,264,4,-367,264,4,-310],[183,4,-903,264,4,-846,183,4,-846],[183,4,-903,264,4,-903,264,4,-846],[-146,5,-367,-65,5,-310,-146,5,-310],[-146,5,-367,-65,5,-367,-65,5,-310],[-146,5,-903,-65,5,-846,-146,5,-846],[-146,5,-903,-65,5,-903,-65,5,-846],[-409,215,-209,-485,215,-149,-409,215,-149],[-409,215,-209,-485,215,-209,-485,215,-149],[-409,215,-745,-485,215,-685,-409,215,-685],[-409,215,-745,-485,215,-745,-485,215,-685],[490,607,-464,490,654,-367,490,607,-367],[490,607,-464,490,654,-464,490,654,-367],[490,607,-1000,490,654,-903,490,607,-903],[490,607,-1000,490,654,-1000,490,654,-903],[265,995,-205,179,996,-152,265,995,-152],[265,995,-205,179,996,-205,179,996,-152],[265,995,-741,179,996,-688,265,995,-688],[265,995,-741,179,996,-741,179,996,-688],[489,544,-536,490,607,-464,489,544,-464],[489,544,-536,490,607,-536,490,607,-464],[-182,417,-310,-183,374,-205,-182,417,-205],[-182,417,-310,-183,374,-310,-183,374,-205],[-182,417,-846,-183,374,-741,-182,417,-741],[-182,417,-846,-183,374,-846,-183,374,-741],[489,501,-310,489,544,-205,489,501,-205],[489,501,-310,489,544,-310,489,544,-205],[489,501,-846,489,544,-741,489,501,-741],[489,501,-846,489,544,-846,489,544,-741],[488,333,-310,488,376,-205,488,333,-205],[488,333,-310,488,376,-310,488,376,-205],[488,333,-846,488,376,-741,488,333,-741],[488,333,-846,488,376,-846,488,376,-741],[488,376,-536,489,438,-464,488,376,-464],[488,376,-536,489,438,-536,489,438,-464]],[[-363,998,-587,186,999,-828,-363,997,-828],[-363,998,-587,186,999,-587,186,999,-828],[-352,0,-828,190,0,-587,-352,0,-587],[-352,0,-828,190,0,-828,190,0,-587],[-363,978,0,187,753,0,186,978,0],[-363,978,0,-361,753,0,187,753,0],[-363,997,-841,186,999,-841,186,999,-997],[-363,997,-841,186,999,-997,-363,997,-997],[-352,0,-997,190,0,-841,-352,0,-841],[-352,0,-997,190,0,-997,190,0,-841],[-360,705,0,188,556,0,187,705,0],[-360,705,0,-359,556,0,188,556,0],[-354,158,0,190,9,0,189,158,0],[-354,158,0,-353,9,0,190,9,0],[-357,386,0,189,238,0,189,386,0],[-357,386,0,-355,238,0,189,238,0],[186,999,-587,500,1000,-587,500,1000,-828],[186,999,-587,500,1000,-828,186,999,-828],[190,0,-828,500,0,-587,190,0,-587],[190,0,-828,500,0,-828,500,0,-587],[186,978,0,500,753,0,500,978,0],[186,978,0,187,753,0,500,753,0],[-363,1000,-120,186,1000,-228,-363,999,-228],[-363,1000,-120,186,1000,-120,186,1000,-228],[-352,0,-228,190,0,-120,-352,0,-120],[-352,0,-228,190,0,-228,190,0,-120],[500,978,-587,500,753,-587,500,753,-828],[500,978,-587,500,753,-828,500,978,-828],[-363,975,-828,-361,752,-587,-363,976,-587],[-363,975,-828,-361,751,-828,-361,752,-587],[-363,1000,-23,186,1000,-23,186,1000,-120],[-363,1000,-23,186,1000,-120,-363,1000,-120],[-352,0,-120,190,0,-23,-352,0,-23],[-352,0,-120,190,0,-120,190,0,-23],[186,999,-841,500,1000,-841,500,1000,-997],[186,999,-841,500,1000,-997,186,999,-997],[190,0,-997,500,0,-841,190,0,-841],[190,0,-997,500,0,-997,500,0,-841],[187,705,0,500,556,0,500,705,0],[187,705,0,188,556,0,500,556,0],[189,158,0,500,9,0,500,158,0],[189,158,0,190,9,0,500,9,0],[189,386,0,500,238,0,500,386,0],[189,386,0,189,238,0,500,238,0],[-358,469,0,189,386,0,188,469,0],[-358,469,0,-357,386,0,189,386,0],[-363,998,-492,186,999,-571,-363,998,-572],[-363,999,-413,186,1000,-413,186,999,-492],[-363,999,-413,186,999,-492,-363,998,-492],[-363,999,-307,186,1000,-307,186,1000,-386],[-363,999,-307,186,1000,-386,-363,999,-386],[-363,998,-492,186,999,-492,186,999,-571],[-352,0,-572,190,0,-492,-352,0,-492],[-352,0,-386,190,0,-307,-352,0,-307],[-352,0,-386,190,0,-386,190,0,-307],[-352,0,-492,190,0,-413,-352,0,-413],[-352,0,-492,190,0,-492,190,0,-413],[-352,0,-572,190,0,-571,190,0,-492],[-359,556,0,188,485,0,188,556,0],[-359,556,0,-358,485,0,188,485,0],[-363,999,-239,186,1000,-239,186,1000,-307],[-363,999,-239,186,1000,-307,-363,999,-307],[-352,0,-307,190,0,-239,-352,0,-239],[-352,0,-307,190,0,-307,190,0,-239],[-354,158,-828,-353,8,-587,-354,158,-587],[-354,158,-828,-353,8,-828,-353,8,-587],[-360,703,-828,-358,555,-587,-360,704,-587],[-360,703,-828,-358,554,-828,-358,555,-587],[500,705,-587,500,556,-587,500,556,-828],[500,705,-587,500,556,-828,500,705,-828],[500,158,-587,500,9,-587,500,9,-828],[500,158,-587,500,9,-828,500,158,-828],[500,386,-587,500,238,-587,500,238,-828],[500,386,-587,500,238,-828,500,386,-828],[-357,385,-828,-355,238,-587,-357,385,-587],[-357,385,-828,-355,238,-828,-355,238,-587],[500,978,-841,500,753,-841,500,753,-997],[500,978,-841,500,753,-997,500,978,-997],[-351,975,-997,-348,751,-841,-351,975,-841],[-351,975,-997,-348,751,-997,-348,751,-841],[186,1000,-120,500,1000,-120,500,1000,-228],[186,1000,-120,500,1000,-228,186,1000,-228],[190,0,-228,500,0,-120,190,0,-120],[190,0,-228,500,0,-228,500,0,-120],[-355,214,0,189,158,0,189,214,0],[186,1000,-23,500,1000,-23,500,1000,-120],[186,1000,-23,500,1000,-120,186,1000,-120],[-355,214,0,-354,158,0,189,158,0],[190,0,-120,500,0,-23,190,0,-23],[190,0,-120,500,0,-120,500,0,-23],[-361,753,0,187,705,0,187,753,0],[-361,753,0,-360,705,0,187,705,0],[188,469,0,500,386,0,500,469,0],[188,469,0,189,386,0,500,386,0],[186,1000,-413,500,1000,-492,186,999,-492],[186,999,-492,500,1000,-492,500,1000,-571],[186,999,-492,500,1000,-571,186,999,-571],[186,1000,-307,500,1000,-307,500,1000,-386],[186,1000,-307,500,1000,-386,186,1000,-386],[186,1000,-413,500,1000,-413,500,1000,-492],[190,0,-386,500,0,-307,190,0,-307],[190,0,-386,500,0,-386,500,0,-307],[190,0,-492,500,0,-413,190,0,-413],[190,0,-492,500,0,-492,500,0,-413],[190,0,-571,500,0,-492,190,0,-492],[190,0,-571,500,0,-571,500,0,-492],[500,978,-120,500,753,-120,500,753,-228],[500,978,-120,500,753,-228,500,978,-228],[-363,977,-228,-361,753,-120,-363,977,-120],[-363,977,-228,-361,753,-228,-361,753,-120],[-342,158,-997,-340,8,-841,-342,158,-841],[-342,158,-997,-340,8,-997,-340,8,-841],[-348,703,-997,-346,554,-841,-348,703,-841],[-348,703,-997,-346,554,-997,-346,554,-841],[500,705,-841,500,556,-841,500,556,-997],[500,705,-841,500,556,-997,500,705,-997],[500,158,-841,500,9,-841,500,9,-997],[500,158,-841,500,9,-997,500,158,-997],[500,386,-841,500,238,-841,500,238,-997],[500,386,-841,500,238,-997,500,386,-997],[-344,385,-997,-343,238,-841,-344,385,-841],[-344,385,-997,-343,238,-997,-343,238,-841],[188,556,0,500,485,0,500,556,0],[188,556,0,188,485,0,500,485,0],[-363,977,-120,-361,753,-23,-363,978,-23],[500,978,-23,500,753,-23,500,753,-120],[500,978,-23,500,753,-120,500,978,-120],[-363,977,-120,-361,753,-120,-361,753,-23],[186,1000,-239,500,1000,-239,500,1000,-307],[186,1000,-239,500,1000,-307,186,1000,-307],[190,0,-307,500,0,-239,190,0,-239],[190,0,-307,500,0,-307,500,0,-239],[-358,555,-386,-360,704,-386,-500,704,-386],[-358,555,-386,-500,704,-386,-498,555,-386],[-355,238,-386,-357,385,-386,-497,385,-386],[-355,238,-386,-497,385,-386,-495,238,-386],[-358,468,-828,-357,385,-587,-358,468,-587],[-358,468,-828,-357,385,-828,-357,385,-587],[500,469,-587,500,386,-587,500,386,-828],[500,469,-587,500,386,-828,500,469,-828],[-363,976,-572,-361,752,-492,-363,976,-492],[-363,976,-572,-361,752,-572,-361,752,-492],[-363,976,-386,-361,752,-307,-363,977,-307],[500,978,-307,500,753,-307,500,753,-386],[500,978,-307,500,753,-386,500,978,-386],[500,978,-413,500,753,-413,500,753,-492],[500,978,-413,500,753,-492,500,978,-492],[500,978,-492,500,753,-492,500,753,-571],[500,978,-492,500,753,-571,500,978,-571],[-363,976,-386,-361,752,-386,-361,752,-307],[-363,976,-492,-361,752,-413,-363,976,-413],[-363,976,-492,-361,752,-492,-361,752,-413],[189,214,0,500,158,0,500,214,0],[189,214,0,189,158,0,500,158,0],[500,556,-587,500,485,-587,500,485,-828],[500,556,-587,500,485,-828,500,556,-828],[-358,554,-828,-358,484,-587,-358,555,-587],[-358,554,-828,-358,484,-828,-358,484,-587],[-360,704,-572,-249,555,-572,-250,704,-572],[-360,704,-572,-358,555,-572,-249,555,-572],[-360,705,-228,-359,555,-228,-359,556,-120],[-357,385,-572,-245,238,-572,-247,385,-572],[-357,385,-572,-355,238,-572,-245,238,-572],[-354,158,-228,-353,9,-120,-354,158,-120],[-354,158,-228,-353,9,-228,-353,9,-120],[-360,705,-228,-359,556,-120,-360,705,-120],[500,705,-120,500,556,-120,500,556,-228],[500,705,-120,500,556,-228,500,705,-228],[500,158,-120,500,9,-120,500,9,-228],[500,158,-120,500,9,-228,500,158,-228],[-357,386,-228,-355,238,-120,-357,386,-120],[-357,386,-228,-355,238,-228,-355,238,-120],[500,386,-120,500,238,-120,500,238,-228],[500,386,-120,500,238,-228,500,386,-228],[-358,555,-572,-360,704,-572,-466,704,-572],[-358,555,-572,-466,704,-572,-464,555,-572],[-355,238,-572,-357,385,-572,-463,385,-572],[-355,238,-572,-463,385,-572,-461,238,-572],[-363,977,-307,-361,752,-307,-361,753,-239],[500,978,-239,500,753,-239,500,753,-307],[500,978,-239,500,753,-307,500,978,-307],[-363,977,-307,-361,753,-239,-363,977,-239],[187,753,0,500,705,0,500,753,0],[187,753,0,187,705,0,500,705,0],[-354,158,-120,-353,9,-23,-354,158,-23],[-354,158,-120,-353,9,-120,-353,9,-23],[-360,705,-120,-359,556,-23,-360,705,-23],[-360,705,-120,-359,556,-120,-359,556,-23],[500,705,-23,500,556,-23,500,556,-120],[500,705,-23,500,556,-120,500,705,-120],[500,158,-23,500,9,-23,500,9,-120],[500,158,-23,500,9,-120,500,158,-120],[-357,386,-120,-355,238,-23,-357,386,-23],[-357,386,-120,-355,238,-120,-355,238,-23],[500,386,-23,500,238,-23,500,238,-120],[500,386,-23,500,238,-120,500,386,-120],[-355,214,-828,-354,158,-587,-355,214,-587],[-355,214,-828,-354,158,-828,-354,158,-587],[500,214,-587,500,158,-587,500,158,-828],[500,214,-587,500,158,-828,500,214,-828],[-355,238,0,189,214,0,189,238,0],[-355,238,0,-355,214,0,189,214,0],[-345,468,-997,-344,385,-841,-345,468,-841],[-345,468,-997,-344,385,-997,-344,385,-841],[500,469,-841,500,386,-841,500,386,-997],[500,469,-841,500,386,-997,500,469,-997],[-363,1000,0,186,978,0,186,1000,0],[-363,1000,0,-363,978,0,186,978,0],[-354,158,-572,-353,8,-492,-354,158,-492],[-354,158,-572,-353,8,-572,-353,8,-492],[-250,704,-572,-249,555,-492,-250,704,-492],[-250,704,-572,-249,555,-572,-249,555,-492],[-354,158,-492,-353,8,-492,-353,9,-413],[-289,704,-386,-288,556,-307,-289,705,-307],[-289,704,-386,-288,555,-386,-288,556,-307],[-250,704,-492,-249,555,-413,-250,704,-413],[-250,704,-492,-249,555,-492,-249,555,-413],[-354,158,-386,-353,9,-307,-354,158,-307],[-354,158,-386,-353,9,-386,-353,9,-307],[-354,158,-492,-353,9,-413,-354,158,-413],[500,705,-307,500,556,-307,500,556,-386],[500,705,-307,500,556,-386,500,705,-386],[500,705,-413,500,556,-413,500,556,-492],[500,705,-413,500,556,-492,500,705,-492],[500,705,-492,500,556,-492,500,556,-571],[500,705,-492,500,556,-571,500,705,-571],[500,158,-307,500,9,-307,500,9,-386],[500,158,-307,500,9,-386,500,158,-386],[500,158,-413,500,9,-413,500,9,-492],[500,158,-413,500,9,-492,500,158,-492],[500,158,-492,500,9,-492,500,9,-571],[500,158,-492,500,9,-571,500,158,-571],[-247,385,-572,-245,238,-492,-247,385,-492],[-247,385,-572,-245,238,-572,-245,238,-492],[-247,385,-492,-245,238,-413,-247,386,-413],[-286,385,-386,-284,238,-307,-286,386,-307],[500,386,-307,500,238,-307,500,238,-386],[500,386,-307,500,238,-386,500,386,-386],[500,386,-413,500,238,-413,500,238,-492],[500,386,-413,500,238,-492,500,386,-492],[500,386,-492,500,238,-492,500,238,-571],[500,386,-492,500,238,-571,500,386,-571],[-357,385,-386,-497,468,-386,-497,385,-386],[-247,385,-492,-245,238,-492,-245,238,-413],[-286,385,-386,-284,238,-386,-284,238,-307],[-361,751,-828,-360,704,-587,-361,752,-587],[-361,751,-828,-360,703,-828,-360,704,-587],[500,753,-587,500,705,-587,500,705,-828],[500,753,-587,500,705,-828,500,753,-828],[-357,385,-386,-358,468,-386,-497,468,-386],[500,556,-841,500,485,-841,500,485,-997],[500,556,-841,500,485,-997,500,556,-997],[-346,554,-997,-345,484,-841,-346,554,-841],[-346,554,-997,-345,484,-997,-345,484,-841],[-360,704,-386,-288,555,-386,-289,704,-386],[-357,385,-386,-284,238,-386,-286,385,-386],[-357,385,-386,-355,238,-386,-284,238,-386],[-360,704,-386,-358,555,-386,-288,555,-386],[-289,705,-307,-288,556,-239,-289,705,-239],[-289,705,-307,-288,556,-307,-288,556,-239],[-354,158,-307,-353,9,-239,-354,158,-239],[-354,158,-307,-353,9,-307,-353,9,-239],[500,705,-239,500,556,-239,500,556,-307],[500,705,-239,500,556,-307,500,705,-307],[500,158,-239,500,9,-239,500,9,-307],[500,158,-239,500,9,-307,500,158,-307],[-286,386,-307,-284,238,-239,-286,386,-239],[-286,386,-307,-284,238,-307,-284,238,-239],[500,386,-239,500,238,-239,500,238,-307],[500,386,-239,500,238,-307,500,386,-307],[-358,485,-386,-498,555,-386,-498,484,-386],[-363,999,-386,186,1000,-386,186,1000,-404],[-363,999,-386,186,1000,-404,-363,999,-404],[-358,485,-386,-358,555,-386,-498,555,-386],[-352,0,-404,190,0,-386,-352,0,-386],[-352,0,-404,190,0,-404,190,0,-386],[-358,469,-228,-357,386,-120,-358,469,-120],[-358,469,-228,-357,386,-228,-357,386,-120],[500,469,-120,500,386,-120,500,386,-228],[500,469,-120,500,386,-228,500,469,-228],[-355,238,-572,-245,238,-492,-245,238,-572],[-355,238,-572,-355,238,-492,-245,238,-492],[-357,385,-492,-247,385,-572,-247,385,-492],[-357,385,-492,-357,385,-572,-247,385,-572],[-360,704,-492,-250,704,-572,-250,704,-492],[-360,704,-492,-360,704,-572,-250,704,-572],[-357,385,-572,-463,468,-572,-463,385,-572],[-363,998,-572,186,999,-571,186,999,-587],[500,214,-841,500,158,-841,500,158,-997],[500,214,-841,500,158,-997,500,214,-997],[-342,214,-997,-342,158,-841,-342,214,-841],[-342,214,-997,-342,158,-997,-342,158,-841],[-358,485,0,188,469,0,188,485,0],[-358,485,0,-358,469,0,188,469,0],[-358,555,-572,-249,555,-492,-249,555,-572],[-358,555,-572,-358,555,-492,-249,555,-492],[-357,385,-572,-358,468,-572,-463,468,-572],[-357,385,-413,-247,385,-492,-247,386,-413],[-355,238,-492,-245,238,-413,-245,238,-492],[-355,238,-492,-355,238,-413,-245,238,-413],[-357,385,-413,-357,385,-492,-247,385,-492],[-360,704,-413,-250,704,-492,-250,704,-413],[-360,704,-413,-360,704,-492,-250,704,-492],[-352,0,-587,190,0,-587,190,0,-571],[-358,555,-492,-249,555,-413,-249,555,-492],[-358,555,-492,-358,555,-413,-249,555,-413],[-363,998,-572,186,999,-587,-363,998,-587],[-352,0,-587,190,0,-571,-352,0,-572],[-358,469,-120,-357,386,-23,-358,469,-23],[-358,469,-120,-357,386,-120,-357,386,-23],[500,469,-23,500,386,-23,500,386,-120],[500,469,-23,500,386,-120,500,469,-120],[-359,555,-228,-358,485,-120,-359,556,-120],[500,556,-120,500,485,-120,500,485,-228],[500,556,-120,500,485,-228,500,556,-228],[-359,555,-228,-358,485,-228,-358,485,-120],[-358,485,-572,-464,555,-572,-464,484,-572],[-361,751,-997,-360,703,-841,-361,751,-841],[-361,751,-997,-360,703,-997,-360,703,-841],[500,753,-841,500,705,-841,500,705,-997],[500,753,-841,500,705,-997,500,753,-997],[189,238,0,500,214,0,500,238,0],[189,238,0,189,214,0,500,214,0],[-358,485,-572,-358,555,-572,-464,555,-572],[-363,997,-828,186,999,-828,186,999,-841],[-363,997,-828,186,999,-841,-363,997,-841],[-363,1000,-10,186,1000,-10,186,1000,-23],[-363,1000,-10,186,1000,-23,-363,1000,-23],[-352,0,-23,190,0,-10,-352,0,-10],[-352,0,-23,190,0,-23,190,0,-10],[-352,0,-841,190,0,-828,-352,0,-828],[-352,0,-841,190,0,-841,190,0,-828],[186,1000,0,500,978,0,500,1000,0],[186,1000,0,186,978,0,500,978,0],[-359,556,-120,-358,485,-23,-359,556,-23],[-359,556,-120,-358,485,-120,-358,485,-23],[500,556,-23,500,485,-23,500,485,-120],[500,556,-23,500,485,-120,500,556,-120],[-358,468,-572,-357,385,-492,-358,468,-492],[-358,468,-572,-357,385,-572,-357,385,-492],[-358,468,-386,-357,385,-307,-358,469,-307],[-358,468,-386,-357,385,-386,-357,385,-307],[-358,468,-492,-357,385,-413,-358,468,-413],[-358,468,-492,-357,385,-492,-357,385,-413],[500,469,-307,500,386,-307,500,386,-386],[500,469,-307,500,386,-386,500,469,-386],[500,469,-413,500,386,-413,500,386,-492],[500,469,-413,500,386,-492,500,469,-492],[500,469,-492,500,386,-492,500,386,-571],[500,469,-492,500,386,-571,500,469,-571],[-355,214,-228,-354,158,-120,-355,214,-120],[-355,214,-228,-354,158,-228,-354,158,-120],[500,214,-120,500,158,-120,500,158,-228],[500,214,-120,500,158,-228,500,214,-228],[-363,999,-228,186,1000,-228,186,1000,-239],[-363,999,-228,186,1000,-239,-363,999,-239],[-352,0,-239,190,0,-228,-352,0,-228],[-352,0,-239,190,0,-239,190,0,-228],[500,238,-587,500,214,-587,500,214,-828],[500,238,-587,500,214,-828,500,238,-828],[-355,238,-828,-355,214,-587,-355,238,-587],[-355,238,-828,-355,214,-828,-355,214,-587],[-358,469,-307,-357,385,-239,-358,469,-239],[-358,469,-307,-357,385,-307,-357,385,-239],[186,1000,-386,500,1000,-386,500,1000,-404],[186,1000,-386,500,1000,-404,186,1000,-404],[500,469,-239,500,386,-239,500,386,-307],[500,469,-239,500,386,-307,500,469,-307],[-357,385,-307,-286,385,-386,-286,386,-307],[-360,704,-307,-289,704,-386,-289,705,-307],[500,556,-307,500,485,-307,500,485,-386],[500,556,-307,500,485,-386,500,556,-386],[500,556,-413,500,485,-413,500,485,-492],[500,556,-413,500,485,-492,500,556,-492],[500,556,-492,500,485,-492,500,485,-571],[500,556,-492,500,485,-571,500,556,-571],[-355,238,-386,-284,238,-307,-284,238,-386],[-355,238,-386,-355,238,-307,-284,238,-307],[-357,385,-307,-357,385,-386,-286,385,-386],[-360,704,-307,-360,704,-386,-289,704,-386],[-358,555,-572,-358,485,-492,-358,555,-492],[-358,555,-572,-358,485,-572,-358,485,-492],[190,0,-404,500,0,-386,190,0,-386],[190,0,-404,500,0,-404,500,0,-386],[-358,555,-386,-358,555,-307,-288,556,-307],[-358,555,-386,-288,556,-307,-288,555,-386],[-358,555,-386,-358,485,-307,-358,555,-307],[-358,555,-386,-358,485,-386,-358,485,-307],[-358,555,-492,-358,485,-413,-358,555,-413],[-358,555,-492,-358,485,-492,-358,485,-413],[-363,1000,0,186,1000,0,186,1000,-10],[-363,1000,0,186,1000,-10,-363,1000,-10],[-355,214,-120,-354,158,-23,-355,214,-23],[-355,214,-120,-354,158,-120,-354,158,-23],[500,214,-23,500,158,-23,500,158,-120],[500,214,-23,500,158,-120,500,214,-120],[-352,0,-10,190,0,0,-352,0,0],[-352,0,-10,190,0,-10,190,0,0],[500,1000,-587,500,978,-587,500,978,-828],[500,1000,-587,500,978,-828,500,1000,-828],[-363,997,-828,-363,976,-587,-363,998,-587],[-363,997,-828,-363,975,-828,-363,976,-587],[-361,753,-228,-360,705,-120,-361,753,-120],[-361,753,-228,-360,705,-228,-360,705,-120],[500,753,-120,500,705,-120,500,705,-228],[500,753,-120,500,705,-228,500,753,-228],[186,999,-571,500,1000,-571,500,1000,-587],[186,999,-571,500,1000,-587,186,999,-587],[188,485,0,500,469,0,500,485,0],[188,485,0,188,469,0,500,469,0],[190,0,-587,500,0,-571,190,0,-571],[190,0,-587,500,0,-587,500,0,-571],[-363,999,-404,186,1000,-404,186,1000,-413],[-363,999,-404,186,1000,-413,-363,999,-413],[-353,9,0,190,0,0,190,9,0],[-352,0,-413,190,0,-404,-352,0,-404],[-352,0,-413,190,0,-413,190,0,-404],[-353,9,0,-352,0,0,190,0,0],[-360,705,-239,-360,704,-307,-289,705,-307],[-358,555,-307,-359,555,-239,-288,556,-239],[-357,385,-239,-286,386,-307,-286,386,-239],[-357,385,-239,-357,385,-307,-286,386,-307],[500,556,-239,500,485,-239,500,485,-307],[500,556,-239,500,485,-307,500,556,-307],[-355,238,-307,-284,238,-239,-284,238,-307],[-355,238,-307,-355,238,-239,-284,238,-239],[-360,705,-239,-289,705,-307,-289,705,-239],[-358,555,-307,-358,485,-239,-359,555,-239],[-358,555,-307,-288,556,-239,-288,556,-307],[-358,555,-307,-358,485,-307,-358,485,-239],[-361,753,-120,-360,705,-23,-361,753,-23],[-361,753,-120,-360,705,-120,-360,705,-23],[500,753,-23,500,705,-23,500,705,-120],[500,753,-23,500,705,-120,500,753,-120],[-355,214,-572,-354,158,-492,-355,214,-492],[-355,214,-572,-354,158,-572,-354,158,-492],[-355,214,-386,-354,158,-307,-355,214,-307],[-355,214,-386,-354,158,-386,-354,158,-307],[-355,214,-492,-354,158,-413,-355,214,-413],[-355,214,-492,-354,158,-492,-354,158,-413],[500,214,-307,500,158,-307,500,158,-386],[500,214,-307,500,158,-386,500,214,-386],[500,214,-413,500,158,-413,500,158,-492],[500,214,-413,500,158,-492,500,214,-492],[500,214,-492,500,158,-492,500,158,-571],[500,214,-492,500,158,-571,500,214,-571],[186,999,-828,500,1000,-828,500,1000,-841],[186,999,-828,500,1000,-841,186,999,-841],[186,1000,-10,500,1000,-10,500,1000,-23],[186,1000,-10,500,1000,-23,186,1000,-23],[500,978,-386,500,753,-386,500,753,-404],[500,978,-386,500,753,-404,500,978,-404],[-363,976,-404,-361,752,-386,-363,976,-386],[-363,976,-404,-361,752,-404,-361,752,-386],[190,0,-23,500,0,-10,190,0,-10],[190,0,-23,500,0,-23,500,0,-10],[190,0,-841,500,0,-828,190,0,-828],[190,0,-841,500,0,-841,500,0,-828],[500,485,-587,500,469,-587,500,469,-828],[500,485,-587,500,469,-828,500,485,-828],[-358,484,-828,-358,468,-587,-358,484,-587],[-358,484,-828,-358,468,-828,-358,468,-587],[-361,752,-572,-360,704,-492,-361,752,-492],[-361,752,-572,-360,704,-572,-360,704,-492],[-355,214,-307,-354,158,-239,-355,214,-239],[-355,214,-307,-354,158,-307,-354,158,-239],[500,214,-239,500,158,-239,500,158,-307],[500,214,-239,500,158,-307,500,214,-307],[-361,752,-386,-360,704,-307,-361,752,-307],[-361,752,-386,-360,704,-386,-360,704,-307],[-361,752,-492,-360,704,-413,-361,752,-413],[-361,752,-492,-360,704,-492,-360,704,-413],[500,753,-307,500,705,-307,500,705,-386],[500,753,-307,500,705,-386,500,753,-386],[500,753,-413,500,705,-413,500,705,-492],[500,753,-413,500,705,-492,500,753,-492],[500,753,-492,500,705,-492,500,705,-571],[500,753,-492,500,705,-571,500,753,-571],[500,238,-841,500,214,-841,500,214,-997],[500,238,-841,500,214,-997,500,238,-997],[-355,238,-997,-355,214,-841,-355,238,-841],[-355,238,-997,-355,214,-997,-355,214,-841],[500,978,-571,500,753,-571,500,753,-587],[500,978,-571,500,753,-587,500,978,-587],[186,1000,-228,500,1000,-228,500,1000,-239],[186,1000,-228,500,1000,-239,186,1000,-239],[500,1000,-841,500,978,-841,500,978,-997],[500,1000,-841,500,978,-997,500,1000,-997],[-363,997,-997,-363,975,-841,-363,997,-841],[-363,997,-997,-363,975,-997,-363,975,-841],[190,0,-239,500,0,-228,190,0,-228],[190,0,-239,500,0,-239,500,0,-228],[-363,976,-587,-361,752,-572,-363,976,-572],[-363,976,-587,-361,752,-587,-361,752,-572],[-361,752,-307,-360,705,-239,-361,753,-239],[-361,752,-307,-360,704,-307,-360,705,-239],[500,753,-239,500,705,-239,500,705,-307],[500,753,-239,500,705,-307,500,753,-307],[186,1000,0,500,1000,0,500,1000,-10],[186,1000,0,500,1000,-10,186,1000,-10],[190,0,-10,500,0,0,190,0,0],[190,0,-10,500,0,-10,500,0,0],[-363,978,-23,-361,753,-10,-363,978,-10],[-363,978,-23,-361,753,-23,-361,753,-10],[500,978,-10,500,753,-10,500,753,-23],[500,978,-10,500,753,-23,500,978,-23],[500,978,-828,500,753,-828,500,753,-841],[500,978,-828,500,753,-841,500,978,-841],[-363,975,-841,-361,751,-828,-363,975,-828],[-363,975,-841,-361,751,-841,-361,751,-828],[-363,975,-997,-361,751,-997,-348,751,-997],[186,1000,-404,500,1000,-404,500,1000,-413],[186,1000,-404,500,1000,-413,186,1000,-413],[190,9,0,500,0,0,500,9,0],[190,9,0,190,0,0,500,0,0],[190,0,-413,500,0,-404,190,0,-404],[190,0,-413,500,0,-413,500,0,-404],[-363,975,-997,-348,751,-997,-351,975,-997],[-500,704,-404,-498,555,-386,-500,704,-386],[-500,704,-404,-498,555,-404,-498,555,-386],[-354,158,-404,-353,9,-386,-354,158,-386],[-354,158,-404,-353,9,-404,-353,9,-386],[500,705,-386,500,556,-386,500,556,-404],[500,705,-386,500,556,-404,500,705,-404],[500,158,-386,500,9,-386,500,9,-404],[500,158,-386,500,9,-404,500,158,-404],[500,386,-386,500,238,-386,500,238,-404],[500,386,-386,500,238,-404,500,386,-404],[-358,484,-997,-358,467,-997,-358,468,-841],[-497,385,-404,-495,238,-386,-497,385,-386],[-497,385,-404,-495,238,-404,-495,238,-386],[500,238,-120,500,214,-120,500,214,-228],[500,238,-120,500,214,-228,500,238,-228],[-355,238,-228,-355,214,-120,-355,238,-120],[-355,238,-228,-355,214,-228,-355,214,-120],[-355,238,-404,-355,238,-386,-495,238,-386],[-355,238,-404,-495,238,-386,-495,238,-404],[-360,704,-386,-360,704,-404,-500,704,-404],[-360,704,-386,-500,704,-404,-500,704,-386],[500,485,-841,500,469,-841,500,469,-997],[500,485,-841,500,469,-997,500,485,-997],[-358,484,-997,-358,468,-841,-358,484,-841],[-363,999,-228,-363,977,-120,-363,1000,-120],[500,978,-228,500,753,-228,500,753,-239],[500,978,-228,500,753,-239,500,978,-239],[-363,977,-239,-361,753,-228,-363,977,-228],[-363,977,-239,-361,753,-239,-361,753,-228],[500,705,-571,500,556,-571,500,556,-587],[500,705,-571,500,556,-587,500,705,-587],[500,158,-571,500,9,-571,500,9,-587],[500,158,-571,500,9,-587,500,158,-587],[-358,468,-386,-358,485,-386,-498,484,-386],[500,1000,-120,500,978,-120,500,978,-228],[500,1000,-120,500,978,-228,500,1000,-228],[-363,999,-228,-363,977,-228,-363,977,-120],[500,386,-571,500,238,-571,500,238,-587],[500,386,-571,500,238,-587,500,386,-587],[500,238,-23,500,214,-23,500,214,-120],[500,238,-23,500,214,-120,500,238,-120],[-355,238,-120,-355,214,-23,-355,238,-23],[-355,238,-120,-355,214,-120,-355,214,-23],[-363,978,-10,-361,753,0,-363,978,0],[-363,978,-10,-361,753,-10,-361,753,0],[-354,158,-587,-353,8,-572,-354,158,-572],[-354,158,-587,-353,8,-587,-353,8,-572],[500,978,0,500,753,0,500,753,-10],[500,978,0,500,753,-10,500,978,-10],[-466,704,-587,-464,555,-572,-466,704,-572],[-466,704,-587,-464,555,-587,-464,555,-572],[-363,1000,-120,-363,977,-120,-363,978,-23],[-358,468,-386,-498,484,-386,-497,468,-386],[-463,385,-587,-461,238,-572,-463,385,-572],[-463,385,-587,-461,238,-587,-461,238,-572],[500,9,-587,500,0,-587,500,0,-828],[500,9,-587,500,0,-828,500,9,-828],[500,1000,-23,500,978,-23,500,978,-120],[500,1000,-23,500,978,-120,500,1000,-120],[-363,1000,-120,-363,978,-23,-363,1000,-23],[-358,468,-841,-358,467,-997,-345,468,-997],[-353,8,-997,-340,8,-841,-340,8,-997],[-353,8,-997,-353,8,-841,-340,8,-841],[-355,214,-841,-342,214,-997,-342,214,-841],[-355,214,-841,-355,214,-997,-342,214,-997],[-358,484,-997,-345,484,-841,-345,484,-997],[-358,484,-997,-358,484,-841,-345,484,-841],[-358,468,-841,-345,468,-997,-345,468,-841],[-361,751,-997,-348,751,-841,-348,751,-997],[-361,751,-997,-361,751,-841,-348,751,-841],[500,978,-404,500,753,-404,500,753,-413],[500,978,-404,500,753,-413,500,978,-413],[-363,976,-413,-361,752,-404,-363,976,-404],[-363,976,-413,-361,752,-413,-361,752,-404],[-354,158,-841,-353,8,-828,-354,158,-828],[-354,158,-841,-353,8,-841,-353,8,-828],[-353,8,-828,-352,0,-587,-353,8,-587],[-353,8,-828,-352,0,-828,-352,0,-587],[-360,703,-841,-358,554,-828,-360,703,-828],[-360,703,-841,-358,554,-841,-358,554,-828],[-354,158,-23,-353,9,-10,-354,158,-10],[-354,158,-23,-353,9,-23,-353,9,-10],[-360,705,-23,-359,556,-10,-360,705,-10],[-360,705,-23,-359,556,-23,-359,556,-10],[500,705,-10,500,556,-10,500,556,-23],[500,705,-10,500,556,-23,500,705,-23],[500,705,-828,500,556,-828,500,556,-841],[500,705,-828,500,556,-841,500,705,-841],[500,158,-10,500,9,-10,500,9,-23],[500,158,-10,500,9,-23,500,158,-23],[500,158,-828,500,9,-828,500,9,-841],[500,158,-828,500,9,-841,500,158,-841],[-354,157,-997,-353,8,-997,-340,8,-997],[-357,386,-23,-355,238,-10,-357,386,-10],[-357,386,-23,-355,238,-23,-355,238,-10],[500,386,-10,500,238,-10,500,238,-23],[500,386,-10,500,238,-23,500,386,-23],[500,386,-828,500,238,-828,500,238,-841],[500,386,-828,500,238,-841,500,386,-841],[-355,238,-572,-355,214,-492,-355,238,-492],[-355,238,-572,-355,214,-572,-355,214,-492],[-357,385,-841,-355,238,-828,-357,385,-828],[-357,385,-841,-355,238,-841,-355,238,-828],[-357,385,-997,-343,238,-997,-344,385,-997],[500,238,-307,500,214,-307,500,214,-386],[500,238,-307,500,214,-386,500,238,-386],[500,238,-413,500,214,-413,500,214,-492],[500,238,-413,500,214,-492,500,238,-492],[500,238,-492,500,214,-492,500,214,-571],[500,238,-492,500,214,-571,500,238,-571],[-355,238,-386,-355,214,-307,-355,238,-307],[-355,238,-386,-355,214,-386,-355,214,-307],[-355,238,-492,-355,214,-413,-355,238,-413],[-355,238,-492,-355,214,-492,-355,214,-413],[-355,238,-997,-343,238,-841,-343,238,-997],[-355,238,-997,-355,238,-841,-343,238,-841],[-360,703,-841,-348,703,-997,-348,703,-841],[-360,703,-841,-360,703,-997,-348,703,-997],[-363,975,-841,-351,975,-997,-351,975,-841],[-363,975,-841,-363,975,-997,-351,975,-997],[-363,999,-386,-363,976,-386,-363,977,-307],[-363,998,-492,-363,976,-413,-363,999,-413],[-354,157,-997,-340,8,-997,-342,158,-997],[-358,468,-572,-358,485,-572,-464,484,-572],[-360,703,-997,-346,554,-997,-348,703,-997],[-360,703,-997,-358,554,-997,-346,554,-997],[-357,385,-997,-355,238,-997,-343,238,-997],[-363,998,-572,-363,976,-492,-363,998,-492],[-363,998,-572,-363,976,-572,-363,976,-492],[500,1000,-307,500,978,-307,500,978,-386],[500,1000,-307,500,978,-386,500,1000,-386],[500,1000,-413,500,978,-413,500,978,-492]]],[[-7.63,3.53,3.54,1.34,2.98],[-1.2,-5.93,1.49,6.58,3.85],[-1.19,7.88,3.5,1.34,2.85],[-5.43,7.75,1.34,3.5,2.85],[-6.15,5.27,2.05,2.08,3.17],[3.54,-0.94,1.14,2.28,4.27],[4.64,-4.58,2.59,5.2,3.44],[-10.68,3.27,3.04,1.78,2.84],[3.51,3.5,11.36,15.86,5.45],[-32.14,-15.11,11.36,15.86,5.45],[-5.65,-10.49,1.78,3.04,2.84],[-6.06,-14.11,1.83,3.5,2.85],[-6.73,-16.6,2.54,2.08,3.17],[-8.41,6.66,2.05,2.08,6.19],[-8.37,-11.28,2.08,2.05,6.63],[1.01,-4.58,2.59,5.2,3.44],[-20.71,-25,3.54,1.34,2.98],[-19.24,-20.82,2.05,2.08,3.17],[-23.85,-25.38,3.04,1.78,2.84],[-21.58,-19.43,2.05,2.08,4.62],[-14.27,-10.49,1.78,3.04,2.84],[-11.08,-11.3,2.05,2.08,6.63],[-11.04,-14.06,1.33,2.67,3.11],[-21.79,-16.93,2.67,1.33,3.11],[-9.72,-18.08,2.59,5.2,3.44],[-11.68,-20.54,2.59,5.2,3.44],[-20.43,7.89,2.05,2.08,8.8],[-17.47,8.03,1.49,6.58,3.85],[-20.43,11.16,2.05,2.08,8.8],[-14.47,8.04,3.29,1.49,5.49],[2.76,-25.05,2.05,2.08,6.63],[-18.78,5.63,2.67,1.33,3.11],[-10.42,13.31,1.14,2.28,4.59],[-9.32,9.68,2.59,5.2,3.44],[-12.95,9.67,2.59,5.2,3.44],[14.16,3.58,1.46,3.54,2.98],[2.03,-20.57,1.34,3.54,2.98],[4.75,-17.94,2.08,2.05,3.17],[1.64,-16.48,1.78,3.04,2.84],[7.09,-18.97,1.33,2.67,3.11],[-6.69,-22.54,2.51,2.55,3.73],[-9.51,-19.82,2.25,1.45,3.13],[-14.3,-24.94,1.78,3.04,2.84],[13.53,-6.6,2.05,2.48,3.17],[8.08,-5.36,1.62,1.76,4.61],[10.17,-5.29,1.76,1.62,4.61],[14.05,-9.81,1.82,3.07,2.84],[10.53,-9.79,3.5,1.34,2.85],[12.24,-20.9,3.39,7.41,4.3],[9.49,-15.58,2.08,2.05,4.59],[12.32,7.2,3.39,7.94,4.3],[9.17,-18.08,2.08,2.05,4.59],[12.1,-8.32,1.14,2.28,2.71],[10.54,-8.32,1.14,2.28,2.71],[9.28,-19.85,2.26,1.46,3.13],[-8.99,-22.27,2.08,2.05,2.45],[3.5,-20.32,2.08,2.05,3.17],[0.59,-21.18,1.34,3.54,2.98],[-30.39,-6.47,3.5,1.34,2.85],[-23.25,11.16,2.05,2.08,10.83],[-25.77,8.86,2.08,2.05,12.94],[-25.77,6.15,2.08,2.02,12.94],[-32.07,-18.17,2.08,2.05,6.62],[-32.28,-20.74,3.53,2.02,4.49],[-28.42,-20.9,1.8,2.78,3.76],[-19.24,-23.2,2.05,2.08,3.17],[-20.7,-22.68,1.27,3.01,2.81],[-25.94,-25,1.6,7.08,4.05],[-28.52,3.51,2.05,2.08,6.63],[-13.09,22.05,2.05,2.08,6.63],[-32.25,8.21,11.36,15.86,5.45],[-1.28,20.06,2.08,2.05,6.63],[-15.63,19.77,3.04,1.78,2.84],[-19.89,19.72,3.04,1.78,2.84],[0.7,14.96,2.05,2.08,9.76],[0.73,17.21,2.05,2.08,10.85],[2.83,17.25,2.05,2.08,8.8],[2.18,20.44,2.02,3.53,4.49],[12.83,22.2,2.78,1.8,3.76],[4.64,19.66,6.47,1.6,7.66],[8.69,7.2,3.39,7.94,4.3],[-8.6,-3.43,1.47,4.06,4.49],[-11.24,-3.43,1.47,4.06,4.49],[-1.17,9.25,1.47,4.06,4.49],[-8.63,-8.76,1.47,4.06,2.43],[-11.26,-8.76,1.47,4.06,2.43],[8.61,-9.69,1.47,4.06,4.49],[-30.37,-4.8,1.47,4.06,6.45],[-32.14,-8.19,1.47,4.06,8.43],[-32.13,-3.45,1.47,4.06,8.43],[-15.12,9.94,1.47,4.06,4.49],[-25.13,15.28,1.47,4.06,4.49],[-25.13,11.05,1.47,4.06,6.45],[-6.88,-7.42,2.72,5,4.62],[-13.94,-7.42,1.98,4.99,4.41],[-0.03,9.83,2.72,5,4.62],[-10.67,5.13,2.72,5,4.62],[-23.84,-20.96,2.72,5,4.62],[-23.02,5.65,2.72,5,4.57],[5.26,-9.69,2.75,4.99,4.41],[3.5,-16.24,5,2.72,4.62],[-29.23,-4.35,2.72,5,4.62],[-1.16,-17.41,2.72,4.06,4.55],[-1.14,-5.93,1.39,6.58,3.85]]];
// City Pack 5 • Pasha. Rebuilt in Blender at playable scale, simplified and re-skinned.
// Local X is distance, Y is altitude, Z is transverse. No road mesh spans a gap.
function deckCity(T,p,first,last){
 const root=new T.Group(),ice=p.theme==='snow',night=p.theme==='night',hue=p.light,hot=p.theme==='desert';
 const tint=night?0x9aaad4:hot?0xffd2b0:ice?0xd6e7ff:0xffffff;
 const rand=n=>{const v=Math.sin(45.264*n+p.index*45.4)*48211.121;return v-Math.floor(v)};
 let shiftZ=0,site=null;
 function batch(tex){
  const pts=[],uv=[],colors=[],faces=[];
  const rgba=new T.Color();
  function q(a,b,c,d,col,lo=.004,v=.004,hi=.996,w=.996){
    const n=pts.length/3;rgba.setHex(col);
    for(const v of d?[a,b,c,d]:[a,b,c]){if(site){
     const [X,Y,Z]=window.tcMetroPoint(site,v[0],v[1],v[2]+shiftZ);pts.push(X,Y,Z)
    }else pts.push(v[0],v[1],v[2]+shiftZ);colors.push(rgba.r,rgba.g,rgba.b)}
    uv.push(lo,v,hi,v,hi,w);faces.push(n,n+1,n+2);
    if(d){uv.push(lo,w);faces.push(n,n+2,n+3)}
  }
  function finish(){
    if(!pts.length)return;
    const g=new T.BufferGeometry();g.setIndex(faces);
    for(const [key,b,n] of [['position',pts,3],['uv',uv,2],['color',colors,3]])g.setAttribute(key,new T.Float32BufferAttribute(b,n));
    const mat=new T.MeshBasicMaterial({map:tex||null,vertexColors:true,side:T.DoubleSide,toneMapped:false});
    const o=new T.Mesh(g,mat);root.add(o)
  }
  return {q,finish}
 }
 const wall=batch(facadeTexture),pad=batch(roofPaving),parts=batch(null),q=parts.q;
 const dark=0x263040,edge=0x596271;
 function box(x,y,z,w,h,d,color,lite=0){
    const u=x+w,l=y+h,r=z+d;
    const a=[x,y,z],b=[x,y,r],c=[u,y,r],v=[u,y,z],A=[x,l,z],B=[x,l,r],C=[u,l,r],D=[u,l,z];
    q(a,b,B,A,color);q(b,c,C,B,lite||color);q(v,a,A,D,lite||color);q(c,v,D,C,color);q(A,B,C,D,lite||color)
 }
 function front(x,y,z,w,h,id=1,color=tint){
    wall.q([x,y,z],[x,y,z+w],[x,y+h,z+w],[x,y+h,z],color,.004,id/3+.009,.996,id/3+.323)
 }
 function tile(a,b,y,z,r,id,color){
   const u=.005+.5*(id%2),v=id>=2?.005:.505;
   pad.q([a,y,z],[a,y,r],[b,y,r],[b,y,z],color,u,v,u+.49,v+.49)
 }
 function vent(x,y,z){
   q([x-.15,y+.009,z-.14],[x+2.95,y+.009,z-.14],[x+3.21,y+.009,z+1.85],[x+.04,y+.009,z+1.85],0x323842);
   box(x,y,z,2.75,1.29,1.46,dark,edge);front(x-.007,y+.02,z,1.46,1.25,0);
   for(let s of [z-.012,z+1.475])wall.q([x,y,s],[x+2.75,y,s],[x+2.75,y+1.3,s],[x,y+1.3,s],tint,.01,.012,.63,.322);
   for(let i of [0,1])tile(x+.05+1.34*i,x+1.32+1.34*i,y+1.31,z+.087,z+1.37,3,tint);
 }
 for(const t of p.tiles){
   if(t.edge<first||t.start>last)continue;
   const a=t.start,b=t.edge,y=t.y,i=t.i,w=t.width*.5;
   site=null;shiftZ=0;
   const {X,H,Z,w:W,d:D,extra,A,B,ri,ro}=t.site,x0=X-W/2,x1=X+W/2,z0=Z-D/2,z1=Z+D/2;
   const base=t.site.id===159||t.site.id===167?12:4;
   for(let h=0;h<base+extra;h+=3.25){
    for(let z of [z0,z1])for(let xx=x0;xx<x1;xx+=9){
     const xx1=Math.min(xx+9,x1);
     wall.q([xx,H-h-3.25,z],[xx1,H-h-3.25,z],[xx1,H-h,z],[xx,H-h,z],tint,.01,.343,.99,.655);
    }
    for(let xx of [x0,x1])for(let zz=z0;zz<z1;zz+=9)front(xx,H-h-3.25,zz,Math.min(9,z1-zz),3.25,1);
   }
   const roofTint=t.feature===4?0xbbe7ff:t.feature===7?0x6e80aa:night?0xbac8e9:hot?0xffd6b8:0xf2f5ff;
   for(let l=x0;l<x1;l+=4.8)for(let r=z0;r<z1;r+=4.8)
     tile(l,Math.min(l+4.8,x1),H,r,Math.min(r+4.8,z1),0,roofTint);
   for(let s of [-1,1]){
    const u=s<0?x0:x1-.2,v=s<0?z0:z1-.2;
    box(u,H-.6,z0,.2,.59,D,dark,edge);
    box(x0,H-.6,v,W,.59,.2,dark,edge);
    for(let r of [-1,1]){
     const xx=X+s*(W/2-2.9),zz=Z+r*(D/2-2.5);
     const clear=(d,v)=>Math.abs((xx-X)*v[1]-(zz-Z)*v[0])>6||d*((xx-X)*v[0]+(zz-Z)*v[1])<0;
     if(!clear(-1,A)||!clear(1,B))continue;
     if((s+r+i)%3)vent(xx-1.35,H,zz-.7);
     else {
      box(xx-1.35,H,zz-1.4,2.7,1.88,2.8,dark,edge);
      box(xx,H,zz,.1,6,.1,dark);
      box(xx-.06,H+6,zz-.06,.22,.27,.22,0xff3d21);
      for(let j=0;j<5;j++)box(xx,H+3+j*.55,zz-1.06,.066,.08,2.12-j*.21,edge);
     }
    }
   }
   site=t;
   // Structural extensions and ribbed takeoffs end exactly at the gap.
   const deck=t.crane?5.2:t.feature===2?9.9:7.65;
   const span=t.loop?.length||0;
   for(let l=a;l<b-.000001;){
     const inside=t.loop&&l>=t.loop.a&&l<t.loop.a+span;
     const r=Math.min(l+(inside?.30:1.7),b,t.loop&&l<t.loop.a?t.loop.a:Infinity);
     const u=inside?(t.flow?3.28:2.48):deck;
     for(let j=-u;j<u-.001;j+=4.8){
      const k=Math.min(j+4.8,u);
      tile(l,r,y+.012,j,k,0,inside?0x8197b7:roofTint)
     }
     for(let side of [-1,1]){
       const v=side*u;
       q([l,y-.64,v],[r,y-.64,v],[r,y+.014,v],[l,y+.014,v],dark);
       q([l,y+.029,v],[r,y+.029,v],[r,y+.029,v-.16*side],[l,y+.029,v-.16*side],inside?0xff5135:hue);
       if(!inside){
         const rail=side*(t.crane?5.06:7.42),ht=y+.29;
         const paint=(Math.floor((l-a)/1.7)%2)?0xf6eacb:0xca4926;
         q([l,y+.014,rail],[r,y+.014,rail],[r,ht,rail],[l,ht,rail],paint);
         q([l,ht,rail],[r,ht,rail],[r,ht,rail+.16*side],[l,ht,rail+.16*side],paint);
       }
       if(!inside&&Math.floor(l-a)%9<2){
         box(l,y+.035,v-.07,.14,.65,.14,dark);
         box(l,y+.67,v-.09,.18,.13,.18,0xffdb7d)
       }
     }
     if(!inside&&Math.floor(l-a)%10<2&&(!t.loop||Math.abs(l-t.loop.a)>2)){
        for(const z of [-u+.42,u-.7])box(l,y-t.site.H+1,z,.48,t.site.H-1.4,.42,0x43505f);
        box(l,y-1,-u,.62,.54,u*2,edge);
     }
     l=r
   }
   if(t.loop){
    for(let side of [-1,1]){
     for(let j=0;j<72;j++){
      const p=t.loop.a+t.loop.length*j/72,r=t.loop.a+t.loop.length*(j+1)/72;
      const v=side*(t.flow?3.24:2.45);
      q([p,y+.04,v],[p,y+.29,v],[r,y+.29,v],[r,y+.04,v],j%6<2?0xfff2bb:0xff5721);
     }
    }
   }
   // Direction chevrons and braking stripes are on the surface, in metres.
   const sign=Math.sign(t.site.angle);
   if(Math.abs(t.site.angle)>.33){
    for(let j=0;j<3;j++){
     const xx=t.turnStart-1.75-j*1.16;
     if(xx<a)continue;
     for(let side of [-1,1])box(xx,y+.025,side*3.2-1,.29,.006,2,0xff7143)
    }
    for(let j=1;j<=3;j++){
      const xx=t.turnStart+t.turnLength*j/4,v=-sign*(deck-.26);
      for(let k of [-1,1]){
        q([xx-.75,y+1.04,v],[xx-.27,y+1.04,v],[xx+.42,y+1.04+k*.65,v],[xx-.06,y+1.04+k*.65,v],0xff9d26)
      }
    }
   }
   if(i>0&&!p.tiles[i-1].link){
    const c=t.from;
    for(let j=0;j<5;j++)for(const side of [-1,1]){
     const u=a+.2+j*.69,v=c+side*2.45;
     q([u,y+.019,v],[u+.28,y+.019,v],[u+.61,y+.019,v+side*.65],[u+.3,y+.019,v+side*.65],0x42ffcd)
    }
   }
   // Painted line, recessed hazards, illuminated gates and crane steelwork.
   shiftZ=0;
   const f=t.feature,g=t.gate,m=t.center;
   const railColor=f===4?0x0069d3:f===2?0xff4381:f===7?0x00fff4:f===5?0xffb11f:hue;
   function pathLine(branch){
     const risk=f===2&&branch===(t.to>=t.from?-1:1);
     const end=t.last?p.finish:t.a;
     for(let l=a;l<end;l+=1){
       const n=Math.min(l+1,end),z=window.tcRoofLine(t,l,branch),r=window.tcRoofLine(t,n,branch);
       for(let dir of [-1,1]){
         const off=dir*(risk?1.08:t.crane?2.16:2.54);
         q([l,y+.033,z+off-.119],[n,y+.033,r+off-.119],[n,y+.033,r+off+.119],[l,y+.033,z+off+.119],risk?0xffbd27:f===2?0x32ffc3:railColor);
         if((l-a)%4===0)q([l,y+.037,z+off-.058],[n,y+.037,r+off-.058],[n,y+.037,r+off+.058],[l,y+.037,z+off+.058],0xf9ffef)
       }
       if((l-a)%5===2&&l+1<end){
        for(let d of [-1,1])q([l,y+.043,z+d*.59],[l+.43,y+.043,z+(r-z)*.43+d*.59],[n,y+.043,r],[n-.45,y+.043,r-(r-z)*.45],night?0xc2f8fc:0xfff2bb);
       }
     }
   }
   pathLine(1);if(f===2)pathLine(-1);
   if(f===2||f===7){
     const z=m+(f===7?-1.9*t.side:0),wat=f===2?0x1bbecb:0x3c688b;
     box(g-3.02,y+.011,z-3.27,6.04,.022,6.54,0xa4e7e7);
     box(g-2.84,y+.036,z-3.09,5.68,.009,6.18,wat);
     for(let j=0;j<18;j++)box(g-2.72+j*.31,y+.05,z-3+rand(j)*4,.046,.006,.63+rand(4*j),j%2?0x7ededb:0x559dbd);
     if(f===2)for(let s of [-1,1]){
       const u=m+s*(w-2.8);
       box(g-5,y,u-1,10,.56,2,0x49373a,0x66534a);
       box(g-4.95,y+.56,u-.97,9.9,.09,1.94,0x263d31);
       for(let dx of [-3,3]){
         const xx=g+dx,zz=u;
         for(let n=0;n<10;n++){
           const v=.33-n*.012;
           box(xx-v*.5,y+.65+n*.37,u-v*.5,v,.382,v,n%2?0x69443a:0x805438)
         }
         for(let j=0;j<11;j++){
           const an=j*2.4+i*.8,cs=Math.cos(an),sn=Math.sin(an),len=2.1+.86*rand(i+j),up=j<4?2.4:1.44;
           const leaf=(v,z,down=0)=>[xx+v*len*cs-z*sn,y+4.32+up*v*2.2-3.95*v*v-down,zz+v*len*sn+z*cs];
           const shade=[0x28754a,0x559456,0x337347,0x366339,0x4d8e3e][j%5];
           for(let l=0;l<8;l++){
            const v=l/8,k=(l+1)/8,r=.09+.46*Math.sin(Math.PI*v);
            q(leaf(v,-.042),leaf(v,.042),leaf(k,.04),leaf(k,-.04),0x75933c);
            for(let f of [-1,1])q(leaf(v,0),leaf(v+.095,0),leaf(k+.054,f*r,.25),leaf(v+.07,f*r,.39),shade)
           }
         }
       }
     }
   }
   if(f===5&&!t.loop){
     const yellow=0xffac1f;
     const truss=(l,r,h,z)=>{
       for(let d of [0,1.25])box(l,h+d,z,r-l,.15,.22,yellow);
       for(let n=l;n<r-1;n+=2){
         const j=Math.min(n+2,r);
         q([n,h,z],[n+.21,h,z],[j,h+1.26,z],[j-.21,h+1.26,z],yellow)
       }
     };
     if(t.crane){
       for(let s of [-1,1]){
         truss(a,b,y-1.45,m+s*3.84);truss(a+1,t.a,y,m+s*3.28);
         for(let l=a;l<b;l+=3)box(l,y-.19,m-3.9,.27,.2,7.8,0x403537)
       }
     }
     const z=m+t.side*(w+1.3);
     for(let j of [-1,1])box(g+j,y-48,z,.32,59.4,.33,yellow);
     for(let j=-46;j<10;j+=2)box(g-1,y+j,z,2.22,.18,.29,yellow);
     for(let j of [0,1.1])box(g-1,y+8.5+j,m-w-4,2.22,.22,w*2+8,yellow);
     for(let j=-w;j<w;j+=1.6)box(g-.81,y+8.56,m+j,.24,1.1,.23,yellow);
     box(g-1.4,y+6,z-1.1,2.9,2.4,2.6,0x2e495a,yellow);
     for(let j of [-.55,.55])box(g+j,y+4.8,m-2*t.side,.048,3.7,.045,dark);
     box(g-.92,y+4.2,m-2*t.side-.5,1.84,.69,1,yellow)
   }
   if(f===4||f===8){
     for(let s of [-1,1])for(let j=1;j<b-a-2;j+=3){
       const snow=.36+rand(i+j)*1.14;
       box(a+j,y,m+s*(w-1)-.49,2.94,snow*.52,.98,0xc2def9,0xf4fcff)
     }
     if(f===8)for(let n of [a+7,g,t.a-2]){
       const z=m+t.side*(w-2.4);
       box(n,y,z,.085,3.9,.085,dark);
       for(let j=0;j<6;j++)box(n,y+3.6-j*.057,z+t.side*j*.37-.19,.36,.32-j*.026,.39,j%2?0xffffff:0xff4422)
     }
   }
   if(!t.last&&!t.flow){
     const targets=f===2?[-1,1]:[1];
     for(let branch of targets){
       const aim=window.tcRoofLine(t,g,branch),risk=f===2&&branch===(t.to>=t.from?-1:1);
       if(f===3){
         for(let s of [-1,1]){
          const z=m+s*6.7;
          box(g-.18,y,z-.19,.36,4.9,.38,dark);
          for(let j=0;j<7;j++)box(g-.2,y+.6+j*.55,z-.2,.39,.22,.4,0x72eaff)
         }
         box(g-.21,y+4.84,m-6.91,.42,.33,13.8,dark);
         box(g-.24,y+4.76,m-6.8,.46,.09,13.6,0x52fff9);
       }else{
         for(let s of [-1,1]){
           const z=aim+s*(risk?1.08:1.96);
           box(g-.08,y,z-.09,.16,f===1?3.78:1.48,.18,dark);
           box(g-.12,y+.36,z-.12,.24,f===1?3.45:1.16,.24,risk?0xffbb22:f===6?0xf7ff32:0x56fddb)
         }
         if(f===1)box(g-.11,y+3.76,aim-2.04,.23,.14,4.1,0xbffaff);
         for(let j=0;j<16;j++){
           const circle=(k,r)=>[g,y+1.92+Math.sin(k*Math.PI/8)*r,aim+Math.cos(k*Math.PI/8)*r];
           q(circle(j,.39),circle(j+1,.39),circle(j+1,.31),circle(j,.31),f===2&&!risk?0x56fddb:0xffc636)
         }
       }
     }
   }
   shiftZ=t.to;

   if(t.flow){
   if(!t.last){
     for(let s of [-1,1])for(let l=t.a-5;l>=Math.max(a+2,t.a-19);l-=5){
       const z=s*5.85,h=4.6-(t.a-l)*.12;
       box(l,y,z,.12,h+.18,.12,0x232338,0x404051);
       q([l,y+h,z],[l,y+h-1.8,z],[l-1.92,y+h-1.13,z+s*.58],[l-2.68,y+h,z+s*.74],t.big?0xff4621:t.loop?0xfdd522:0x148e99);
       q([l,y+h+.02,z],[l-.28,y+h+.02,z+.064*s],[l-.98,y+h-.98,z+.26*s],[l-.64,y+h-.98,z+.18*s],0xfff9db);
     }
   }
   }
   if(t.last){
     for(let s of [-1,1])box(p.finish,y,s*3.6,.36,4.85,.29,dark);
     for(let j=0;j<16;j++)for(let l=0;l<2;l++)box(p.finish,y+4.1+l*.46,-3.6+j*.46,.3,.46,.46,(j+l)%2?0xffffff:0x101820);
     continue
   }
   const half=t.half;
   if(t.skyJump){
     for(let j=0;j<5;j++)for(let side of [-1,1]){
       const xx=t.a-.66-j*.82;
       q([xx,y+.04,side*3.9],[xx+.45,y+.04,side*3.9],[xx+.9,y+.04,side*2.3],[xx+.45,y+.04,side*2.3],0xffb725)
     }
   }
   if(!t.link&&t.big){
     const end=t.next;
     site=p.tiles[t.i+1];
     for(let j=0;j<10;j++){
       const x=end+.55+j;
       q([x,t.level+.043,-1.7],[x+.85,t.level+.043,-1.7],[x+.85,t.level+.043,1.7],[x,t.level+.043,1.7],j%2?0x1b9489:0x27bfa4);
       for(let k of [-1,1])q([x,t.level+.055,k*1.65],[x+.85,t.level+.055,k*1.65],[x+.85,t.level+.055,k*1.52],[x,t.level+.055,k*1.52],0xb1fff2)
     }
     site=t
   }
   if(t.table){
     const r=t.table,ramp=7.34;
     for(let j=0;j<=16;j++){
       const x=r.x+j/4,F=j<16?x+.25:x+2.65,L=y+.024+r.h*(j/16)**2,U=j<16?y+.024+r.h*((j+1)/16)**2:y+.024;
       pad.q([x,L,-ramp],[x,L,ramp],[F,U,ramp],[F,U,-ramp],0xd1efff,.505,.505+j*.028,.995,.533+j*.028);
       for(const m of [-1,1]){
         const side=m*ramp;
         q([x,y,side],[x,L,side],[F,U,side],[F,y,side],edge);
         q([x,L+.008,side],[x,L+.008,side-m*.16],[F,U+.008,side-m*.16],[F,U+.008,side],j%3===0?0xffffff:hue)
       }
     }
   }
   if(t.flow){
   if(t.link)continue;
   if(t.big||t.skyJump){
      const loc=b+t.site.length*.52,high=y+t.h+(t.big?2.6:2.25);
      for(let e=0;e<2;e++){
        const point=(j,r)=>[loc+e*.74,high+Math.sin(j*Math.PI/24)*r,Math.cos(j*Math.PI/24)*r];
        for(let j=0;j<48;j++){
          if(j%12===0)continue;
          q(point(j,4.08),point(j,4.33),point(j+1,4.33),point(j+1,4.08),e?0xe83151:j%4?0xffb63d:0xfff1b8);
          if(!e)q(point(j,4.34),point(j,4.54),point(j+1,4.54),point(j+1,4.34),0x2b2631)
        }
      }
   }
   }
   // Chamfered guard edges and cast shadow to one side of the take-off.
   q([t.a,y+.015,half],[b,y+.015,half],[b+.0,y+.015,half+t.h*.62],[t.a+.65,y+.015,half+.05],0x454856);
   if((t.i+p.index)%3===0){
     for(const s of [-1,1]){
       const z=s*3.36;
       box(t.a-2,y,z,.084,3.12,.08,dark);
       for(let k=0;k<5;k++)box(t.a-2,y+1.01+k*.4,z,.065,.38,.6,k%2?hue:0xfff2df)
     }
   }
   for(let k=0;k<t.w;k+=.25){
     const u=k/t.w,v=(k+.25)/t.w,x=t.a+k,r=y+t.h*u*u+.027,l=y+t.h*v*v+.027;
     pad.q([x,r,-half],[x,r,half],[x+.25,l,half],[x+.25,l,-half],0xffffff,.505,.505+u*.49,.995,.505+v*.49);
     for(let s of [-1,1]){
       const z=s*half;
       wall.q([x,y,z],[x+.25,y,z],[x+.25,l,z],[x,r,z],tint,.01,.68,.99,.99);
       q([x,r+.012,z],[x+.25,l+.012,z],[x+.25,l+.012,z-.086*s],[x,r+.012,z-.086*s],hue)
     }
   }
   for(let s of [-1,1]){
      const z=s*(half+.2);
      box(b-.25,y,z,.15,t.h+.7,.13,dark);
      box(b-.27,y+t.h-.34,z-.024,.19,.93,.18,hue)
   }
 }
 wall.finish();pad.finish();parts.finish();return root
}
// City Pack 5 by Pasha. Shared UV atlas and quantized mobile survey mesh.
async function cityPackStage(T,plan,root){
 const night=plan.theme==='night',warm=plan.theme==='desert',iced=plan.theme==='snow';
 const pavement=new T.Mesh(new T.PlaneGeometry(2400,2400),new T.MeshBasicMaterial({color:plan.show===9?0x125e7a:night?0x111724:0x525666}));
 pavement.rotation.x=-Math.PI/2;pavement.position.set(-150,-3,0);root.add(pavement);
 const abort=new AbortController(),stop=setTimeout(()=>abort.abort(),14000);
 let atlas;
 try{
   const get=async path=>{const r=await fetch('./roofs/'+path,{signal:abort.signal});if(!r.ok)throw Error(path);return r};
   const [raw,texture]=await Promise.all([
    get('metro.bin').then(r=>r.arrayBuffer()).then(b=>new Uint8Array(b)[0]===31?new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b),
    get('metropolis.jpg').then(r=>r.blob()).then(async b=>{
       const url=URL.createObjectURL(b);
       try{return await new T.TextureLoader().loadAsync(url)}finally{URL.revokeObjectURL(url)}
    })
   ]);
   atlas=texture;
   if(raw.byteLength!==4507344)throw Error('Incomplete city survey');
   const a=new Int16Array(raw),n=a.length/6,xyz=new Float32Array(n*3),tex=new Float32Array(n*4);
   for(let i=0;i<n;i++){
    const j=i*6;
    xyz[3*i]=a[j]*.02;xyz[3*i+1]=a[j+2]/(plan.show===5?225:150);xyz[3*i+2]=a[j+1]*.02;
    tex[4*i]=a[j+3]/256;tex[4*i+1]=a[j+4]/256;tex[4*i+2]=a[j+5]&255;tex[4*i+3]=(a[j+5]>>>8&255)/255
   }
   const geom=new T.BufferGeometry();
   geom.setAttribute('position',new T.BufferAttribute(xyz,3));
   geom.setAttribute('surveyUV',new T.BufferAttribute(tex,4));
   const mat=new T.ShaderMaterial({
    uniforms:{atlas:{value:atlas},haze:{value:new T.Vector3(...(night?[.115,.157,.274]:warm?[.9,.68,.56]:[.65,.78,.88]))},light:{value:new T.Vector3(...(night?[.41,.57,.87]:warm?[1.12,.89,.74]:iced?[.93,1,1.1]:[1.04,1.01,.98]))}},
    vertexShader:`attribute vec4 surveyUV;
    varying vec4 sampleData;
    varying float depth;
    void main(){
      sampleData=surveyUV;
      vec4 eye=modelViewMatrix*vec4(position,1.);
      depth=length(eye.xyz);gl_Position=projectionMatrix*eye;
    }`,
    fragmentShader:`uniform sampler2D atlas;
    uniform vec3 light,haze;
    varying vec4 sampleData;
    varying float depth;
    void main(){
     float id=floor(sampleData.z+.5);
     vec2 cell=vec2(mod(id,8.),floor(id/8.));
     vec2 uv=(256.*cell+2.+fract(sampleData.xy)*252.)/2048.;
     vec3 c=texture2D(atlas,uv).rgb;
     c=pow(c,vec3(1.68))*sampleData.w*light+vec3(.05,.062,.08);
     gl_FragColor=vec4(mix(c,haze,smoothstep(65.,540.,depth)*.93),1.);
    }`,side:T.DoubleSide,toneMapped:false
   });
   mat.addEventListener('dispose',()=>atlas.dispose());
   root.add(new T.Mesh(geom,mat))
 }catch(e){
   console.warn('City Pack 5: simplified offline skyline',e);atlas?.dispose();
   const sites=Object.values(window.tcMetroSurvey),m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:night?0x213151:0x73869a}),sites.length);
   const obj=new T.Object3D();
   sites.forEach(([x,z,h,w,d],i)=>{
     obj.scale.set(w*18,6*h+3,d*18);obj.position.set(x*18,3*h-1.5,z*18);obj.updateMatrix();m.setMatrixAt(i,obj.matrix)
   });
   root.add(m)
 }finally{clearTimeout(stop)}
}
function standardRun(plan){
 const T=THREE,night=plan.theme==='night',skyColor=night?0x243050:plan.theme==='desert'?0xe4a489:0xadcde2;
 const city=new T.Scene(),view=new T.PerspectiveCamera(61,2,.048,650);
 city.background=new T.Color(skyColor);city.fog=new T.Fog(skyColor,85,480);
 const blocks=new T.Group(),worldView=view.clone(),upAxis=new T.Vector3(0,1,0),spin=new T.Quaternion();
 city.add(blocks);
 let ready=false,closed=false,back,sky,frame,previous=0,dip=0,wasAir=false,wasSide=false;
 let grade=0;
 let follow=0,focus=0,tilt=0,lastX=-1e3;
 const release=o=>{if(!o)return;city.remove(o);o.traverse(n=>{if(n.isInstancedMesh)n.dispose?.();n.geometry?.dispose();n.material?.dispose()})};
 const clean=()=>{release(frame);release(sky);release(blocks);release(shade);roofViews.get(plan)?.dispose();roofViews.delete(plan)};
 const task=Promise.all([roofMaterials(T,plan),cityPackStage(T,plan,blocks)]).then(()=>{
   if(closed){clean();return}
   sky=roofSky(T,plan);sky.renderOrder=-3200;
   city.add(sky);ready=true
 }).catch(err=>{console.error('Roof materials',err);ready=true});
 // A single dynamic obstacle for the current roof, shared across camera views.
 const shade=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0x080d16,transparent:true,depthWrite:false,side:T.DoubleSide}));
 shade.scale.set(1.14,.36,1);city.add(shade);
 const barrier=new T.Group();city.add(barrier);
 const pillar=new T.BoxGeometry(1,1,1),electric=new T.MeshBasicMaterial({color:0xff3628,transparent:true,opacity:.69}),amber=new T.MeshBasicMaterial({color:0xffbb32,transparent:true,opacity:.7});
 for(let i=0;i<9;i++){
   const beam=new T.Mesh(pillar,i%2?amber:electric);
   beam.scale.set(.082,.048,4.45);beam.position.y=.25+i*.32;barrier.add(beam)
 }
 const paneGeo=new T.BoxGeometry(.038,3.48,3.72),paneMat=new T.MeshBasicMaterial({color:0x74ebff,transparent:true,opacity:.34,depthWrite:false});
 const pane=new T.Mesh(paneGeo,paneMat);city.add(pane);
 const fragments=new T.InstancedMesh(pillar,paneMat,28);fragments.frustumCulled=false;city.add(fragments);
 let turned=0,broken=null,smash=-10;
 const pieces=new T.Object3D();
 function poseAt(o,t,x,y,z){
   const [X,Y,Z,u]=window.tcMetroPoint(t,x,y,z);
   o.position.set(X,Y,Z);o.rotation.y=-u
 }
 function action(t,x,z){
   barrier.visible=t.feature===3;
   if(barrier.visible)poseAt(barrier,t,t.gate,t.y,t.center+window.tcRoofPulse(t,raceTime));
   pane.visible=t.feature===1&&x<t.gate;
   if(pane.visible)poseAt(pane,t,t.gate,t.y+1.81,window.tcRoofLine(t,t.gate));
   if(t.feature===1&&lastX<t.gate&&x>=t.gate&&Math.abs(z-window.tcRoofLine(t,t.gate))<1.88){smash=raceTime;broken=t}
   const age=raceTime-smash;
   fragments.visible=!!broken&&age>=0&&age<.68;
   if(fragments.visible){
    for(let i=0;i<28;i++){
      poseAt(pieces,broken,broken.gate+age*(3+i%6),broken.y+1.54+Math.sin(i)*1.2+age*(i%5)-6*age*age,window.tcRoofLine(broken,broken.gate)+Math.cos(7*i)*(1.4+age*4));
      pieces.rotation.set(i+age*7,age*i,i*.63);pieces.scale.set(.06,.3,.22);pieces.updateMatrix();fragments.setMatrixAt(i,pieces.matrix)
    }
    fragments.instanceMatrix.needsUpdate=true
   }
 }
 function routeHint(){
   if(mode==='crash'&&plan.drive?.hit){
    ctx.save();ctx.setTransform(DPR,0,0,DPR,0,0);ctx.textAlign='center';ctx.font='italic 900 '+Math.max(12,H*.027)+'px system-ui';ctx.fillStyle='#181820';ctx.fillRect(W*.32,H*.19,W*.36,H*.06);ctx.fillStyle='#ffbb67';ctx.fillText(({girder:'ЗА ГРАНИЦЕЙ ТРАССЫ',turn:'ПРОПУЩЕН ПОВОРОТ',loop_speed:'НЕ ХВАТИЛО СКОРОСТИ',gap:'НЕДОЛЁТ'})[plan.drive.hit]||'МИМО ТРАМПЛИНА',W*.5,H*.23);ctx.restore();return
   }
   if(mode!=='play'||paused||!ready)return;
   const d=plan.drive;if(!d)return;
   const t=d.tile,x=d.last;if(!t||t.last)return;
   const v=Math.max(0,bike.vx/PX_PER_M),speed=Math.round(v*3.6),bend=t.site.angle;
   const arcEnd=t.turnStart+t.turnLength,rem=t.turnStart-x;
   const next=t.after.angle;
   let text,alert;
   if(t.flow){
   const fmx=window.tcFMX,caption=fmx.caption;
   text='';alert=false;
   if(!started)text='РАЗГОН  ·  ТРЮКИ В ПОЛЁТЕ';
   else if(t.loop&&x<t.loop.a+t.loop.length)text=x<t.loop.a?'ПЕТЛЯ  ·  ДЕРЖИ ГАЗ':'360°';
   else if(Math.abs(bend)>.22&&x<arcEnd&&rem<Math.max(13,v*1.25)){
     const arrow=bend<0?'◀  ВЛЕВО':'ВПРАВО  ▶';
     text=arrow+(rem>1?'  ·  '+Math.ceil(rem)+' М':'');alert=rem<5
   }else if(caption)text=caption.toUpperCase();
   else if(t.table&&x>=t.table.x-29&&x<t.table.x+4)text='ПЕРВЫЙ ИЗ ДВУХ  ·  ТРЮК';
   else if(!t.link&&t.edge-x<Math.max(25,v*2.3)&&x<t.edge){
     const low=speed<(t.skyJump?42:t.big?38:29);
     text=(low?'РАЗГОН  ':t.big?'БОЛЬШОЙ ВЫЛЕТ  ':t.drop?'ПЕРЕПАД  ':t.skyJump?'НАВЕРХ  ':'FMX  ')+Math.ceil(t.edge-x)+' М';
     alert=low
   }else if(fmx.series)text='СЕРИЯ '+fmx.series+'  ·  '+(100+25*(fmx.series-1))+'%';
   if(!text)return;
   }else{
   const corner=Math.floor(Math.sqrt((t.feature===4?9:11.6)*t.site.radius)*3.6);
   const aim=t.feature===2&&x<t.gate?window.tcRoofLine(t,t.gate,d.z<=0?-1:1):x<t.gate?window.tcRoofLine(t,t.gate):0;
   const dist=aim-d.z;
   let a='◆';alert=false;
   if(x>=t.edge-.08){
     text=d.risk?'ПРИЗЕМЛИСЬ  +12':Math.abs(next)>.32?'ПОСЛЕ ПОСАДКИ  '+(next<0?'◀':'▶'):'В ПОЛЁТЕ'
   }else if(t.loop&&x<t.loop.a+t.loop.length){
     alert=speed<42;
     text=x<t.loop.a?'ПЕТЛЯ  ·  РАЗГОН  42+ КМ/Ч':'ПЕТЛЯ  ·  ДЕРЖИ ГАЗ'
   }else if(Math.abs(bend)>.22&&x<arcEnd&&rem<Math.max(18,v*2.1)){
     const arrow=bend<0?'◀':'▶';
     alert=speed>corner+2;
     text=(alert?'ТОРМОЗИ  ':'')+arrow+'  '+(rem>1?'ЧЕРЕЗ '+Math.ceil(rem)+' М':'ПОВОРОТ')+'  ·  '+corner+' КМ/Ч'
   }else if(t.feature===2&&x<t.gate-2)text='◀ ЗОЛОТО +12    ОБЪЕЗД ▶';
   else if(t.feature===3&&x<t.gate)text='ОБОЙДИ ЛУЧИ';
   else{
     const dz=dist-Math.sin(d.yaw)*Math.min(8,t.edge-x);
     a=Math.abs(dz)<1.24?'◆':dz<0?'◀':'▶';
     const takeoff=t.skyJump?(t.h>2?42:33):Math.round(21+t.site.length*1.42);
     const up=t.site.dy>0;
     const short=Math.abs(next)>.52&&t.after.ri-t.after.cut<14;
     const ceiling=up?54:short?36:48;
     alert=speed+1<takeoff||a!=='◆'||speed>ceiling;
     text=a+'  '+(up?'↑ ':'↓ ')+Math.abs(t.site.dy).toFixed(1)+' М   ·   '+(speed>ceiling?'ТОРМОЗИ ':speed+1<takeoff?'РАЗГОН ':'')+takeoff+'–'+ceiling+' КМ/Ч'
   }
   if(!started){
     text=['ПОСАДКА В ЗЕЛЁНУЮ ЗОНУ  +6','РАЗБИВАЙ СТЕКЛО  +7','УЗКИЙ ОБЪЕЗД БАССЕЙНА  +12','ОБХОДИ ЛУЧИ  +9','ЛЁД  ·  ТОРМОЗИ ДО ПОВОРОТА','ПЕТЛЯ  ·  РАЗГОН 42+ КМ/Ч','ДВОЙНОЙ ПРЫЖОК  +14','ДОЖДЬ  ·  ОБЪЕЗЖАЙ ЛУЖИ','БОКОВОЙ ВЕТЕР  ·  СМОТРИ НА ФЛАГИ','ПЕТЛЯ  ·  СЕРИИ ВОРОТ  ·  ТРЮКИ'][plan.index];
     alert=false
   }else if(t.table&&x>t.table.x-9&&x<t.table.x+6)text='ДВОЙНОЙ  ·  ПРИЗЕМЛИСЬ МЕЖДУ';
   else if(t.feature===8&&x<t.a&&x>=arcEnd&&rem<=0)text+=(t.side>0?'  ВЕТЕР ▶':'  ВЕТЕР ◀');
   }
   ctx.save();ctx.setTransform(DPR,0,0,DPR,0,0);
   if(started&&x<t.a&&!t.loop&&Math.abs(d.z)>(t.crane?3.45:5.25)&&d.z*d.vz>=0){
     text=d.z>0?'◀  ЛЕВЕЕ  ·  КРАЙ ТРАССЫ':'КРАЙ ТРАССЫ  ·  ПРАВЕЕ  ▶';alert=true
   }
   const h=Math.max(18,Math.min(H*.052,32)),cx=W*.5,cy=H*.147;
   ctx.font='italic 900 '+(h*.57)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
   const w=ctx.measureText(text).width+h;
   ctx.fillStyle='rgba(11,16,25,.84)';ctx.fillRect(cx-w*.5,cy-h*.5,w,h);
   ctx.fillStyle=alert?'#ffac4d':'#6effea';ctx.fillRect(cx-w*.5,cy-h*.5,3,h);
   ctx.fillText(text,cx,cy);ctx.restore()
 }
 function render(a){
   if(!ready)return true;
   window.tcVista?.();
   const shot=window.tcReel?.shot,side=!window.tcHelmet.on()||!!shot;
   const x=bike.x/PX_PER_M,y=-bike.y/PX_PER_M,speed=bike.vx/PX_PER_M,vy=-bike.vy/PX_PER_M;
   const time=performance.now(),dt=Math.max(0,Math.min(.06,(time-previous)*.001));
   const reset=!!shot?.photo||side!==wasSide||Math.abs(x-lastX)>3||!previous||time-previous>400;
   previous=time;wasSide=side;
   const d=shot?.roof||plan.drive,z=d?.z||0;
   const turn=Math.tanh((d?.fork||0)*3.5);
   const first=0;
   if(!frame||back!==first){
      release(frame);back=first;frame=deckCity(T,plan,-55,plan.finish+35);city.add(frame)
   }
   const stunt=shot?.fmx||window.tcFMX?.pose,id=stunt?.id||0,u=stunt?.u||0,m=stunt?.v||0;
   const tick=Math.sin(u*Math.PI*2)*m;
   const roll=[0,.018,.058,-.04,.064,.155,.038,-.079,.065,-.12,.16,.015,-.18,.021,.04,-.082,.02,-.082,-.012,.066,-.04,.26,.044][id]*m;
   const shift=[0,0,.05,-.08,.13,.24,0,.12,-.11,.23,.25,0,-.22,.02,0,.12,0,-.03,.012,.04,-.02,.32,.01][id]*(id===5||id===9?tick:m);
   const rise=[0,.14,.19,.27,.38,.32,.63,.76,.37,.29,.23,.4,.21,.35,.53,.27,.39,.16,.51,.68,.21,.19,.53][id]*m;
   const drop=[0,.02,.05,.055,.09,.08,.18,.16,.11,.08,.076,.11,.064,.1,-.2,.095,-.04,.15,-.09,.26,.21,.14,.28][id]*m;
   const tile=plan.tiles.find(d=>x>=d.start&&x<=(d.next||d.edge))||plan.tiles[0];
   action(tile,x,z);lastX=x;
   const land=!tile.link&&tile.next&&x>=tile.edge-2.7&&x<tile.next;
   const smooth=(a,b,k)=>reset?b:a+(b-a)*(1-Math.exp(-dt*k));
   if(!reset&&wasAir&&a.contact)dip=.105;dip*=Math.exp(-12*dt);wasAir=!a.contact;
   follow=smooth(follow,y+(side?2.15:1.12)-dip,side?10:22);
   focus=smooth(focus,side?y+.58:0,11);
   const angle=Math.atan2(Math.sin(a.framePitch||0),Math.cos(a.framePitch||0));
   const slope=Math.max(-.48,Math.min(.48,angle));
   const flipPitch=!a.contact?angle*ease((Math.abs(angle)-.33)/1.04):0;
   
   turned=smooth(turned,.12*turn,9);
   view.aspect=a.camera.aspect;
   const [X,Y,Z,azimuth,pitch]=window.tcMetroPoint(tile,x,y,z);
   const bearing=azimuth+(d?.yaw||0);
   const looping=pitch>0&&pitch<Math.PI*2;
   let shadowHeight=tile.link||tile.last||x<tile.a?tile.y:tile.y+tile.h*((x-tile.a)/tile.w)**2;
   if(tile.table&&x>tile.table.x){
     const q=tile.table,k=x-q.x;
     shadowHeight+=q.h*(k<q.w?(k/q.w)**2:Math.max(0,1-(k-q.w)/2.65));
   }
   shade.visible=side&&!looping&&x<tile.edge-.06;
   if(shade.visible){
     const lift=Math.max(0,y-shadowHeight-.45);
     shade.material.opacity=.44/(1+lift*1.7);
     shade.position.set(X,tile.site.H+shadowHeight-tile.y+.055,Z);
     shade.rotation.set(-Math.PI/2,-azimuth,0,'YXZ')
   }
   let look=0;
   if(tile.after&&!tile.link&&x>tile.a-5){
     const mix=Math.min(1,(x-tile.a+5)/(tile.w+4)),r=Math.max(0,(x-tile.edge)/(tile.next-tile.edge));
     const elevation=tile.site.dy+tile.y-y;
     look=mix*Math.atan2(elevation,Math.max(7,tile.site.length*(1-r)+6+Math.max(0,tile.edge-x)));
   }
   grade=smooth(grade,Math.max(-.60,Math.min(.46,look)),9);
   if(side){
     view.fov=47-6.7*(window.tcLens||0);
     const orbit=(shot?.angle?-.45:0)+.26*Math.sin(x*.094);
     view.position.set(x-5.45+orbit,follow+.91+Math.min(.7,Math.max(0,vy*.11)),z+4.28+.37*m-turned*4);
     view.lookAt(x+1.92-1.5*(window.tcLens||0),focus+.1*m+grade*4-.53*(1-Math.cos(flipPitch)),z+turned*2);
   }else{
     const nose=Math.max(-.36,Math.min(.16,-.115+slope*.25+vy*.019-(land?.10:0)));
     tilt=smooth(tilt,nose+grade*.92,11);
     view.fov=Math.min(77,Math.max(58,116/view.aspect))+Math.min(4,Math.abs(speed)*.4)+m*4-6*(window.tcLens||0);
     view.position.set(x+.04-.32*m,follow+rise,z+shift);
     view.lookAt(x+9,follow+rise+9*Math.tan(tilt-drop),z+.09*shift+9*turned);
     view.rotateZ((d?.bank||0)*.32+(id===5||id===9?roll*Math.sin(u*Math.PI*2):roll))
   }
   if(shot?.photo){
    const ph=shot.photo;view.fov=360/Math.PI*Math.atan(Math.tan(view.fov*Math.PI/360)/(ph.z||1));view.rotateY(-(ph.x||0)*.063);view.rotateX((ph.y||0)*.10)
   }
   view.updateProjectionMatrix();view.updateMatrixWorld(true);
   worldView.copy(view);
   spin.setFromAxisAngle(upAxis,-bearing);
   if(!side&&flipPitch)spin.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),flipPitch));
   if(looping&&!side)spin.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),pitch));
   worldView.position.sub(new T.Vector3(x,y,z)).applyQuaternion(spin).add(new T.Vector3(X,Y,Z));
   worldView.quaternion.premultiply(spin);worldView.far=1800;
   worldView.updateProjectionMatrix();worldView.updateMatrixWorld(true);
   if(sky){
     const h=2*940*Math.tan(view.fov*Math.PI/360),w=Math.max(view.aspect*h,h*4.7);
     sky.quaternion.copy(worldView.quaternion);sky.position.copy(worldView.position);sky.translateZ(-940);
     if(tile.loop||flipPitch||sky.material.transparent){
       sky.material.transparent=true;
       sky.material.opacity=side?1:Math.max(0,1-2.6*(1-Math.cos(pitch+flipPitch)))
     }
     sky.scale.set(w,w/4.61,1);
     const map=sky.material.map;map.offset.x=.22+plan.index*.13+Math.sin(bearing)*.22+x*.0002+(side?.32:0);
     if(plan.index===9)map.offset.y=(x<plan.finish*.36?1:x<plan.finish*.73?2:0)/3+.008;
   }
   const r=a.renderer;
   r.render(city,worldView);
   if(side){
     const old=r.autoClear,bg=a.scene.background,hide=[a.trackG,a.skyMesh,a.skyGroup,a.photoMesh].filter(v=>v?.visible);
     try{
       for(const o of hide)o.visible=false;
       a.scene.background=null;r.autoClear=false;
       
       view.position.z-=z;
       if(looping){
         const inv=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),-pitch);
         const centre=new T.Vector3(x,y,0);
         view.position.sub(centre).applyQuaternion(inv).add(centre);view.quaternion.premultiply(inv)
       }
       view.position.x-=x;view.position.applyAxisAngle(new T.Vector3(0,1,0),(d?.yaw||0)*.04);view.position.x+=x;
       view.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),(d?.yaw||0)*.04));
       r.render(a.scene,view)
     }finally{
       for(const o of hide)o.visible=true;
       a.scene.background=bg;r.autoClear=old
     }
   }else{
     window.tcHelmet.dash(a,turn,Math.max(-1,Math.min(1,slope*1.19+.035*vy)));
   }
   window.tcWeather.camera(view,1,false);
   return true
 }
 return {plan,render,readSteering:read,drawSteering:routeHint,snapshot:()=>null,fmxCredit(){},get ready(){return ready},release(){closed=true;clean();fragments.dispose();pillar.dispose();paneGeo.dispose();paneMat.dispose();electric.dispose();amber.dispose()}}
}
function tuneStandard(p,flow){
 if(flow&&p.axle4){tuneRoof(p);return}
 if(p.axle4||p.roofGearing)return;
 p.roofGearing=true;
 if(flow){
 p.engineTorque*=1.32;p.springC*=1.23;p.tireC*=1.23;
 p.wheelieTorque*=.68;
 // Taller final reduction on the long roof run-ups. Leave torque curves and shift points alone.
 if(p.electric){p.maxWheelOmega*=2.24;p.wheelieTorque*=.33;}
 else p.ratios=(p.ratios||[1,.715,.555,.449]).map((r,i)=>r/[1.12,1.58,2.06,2.85][i]);
 }else{
 // Taller final reduction on the long roof run-ups. Leave torque curves and shift points alone.
 if(p.electric){p.maxWheelOmega*=2.12;p.wheelieTorque*=.33;}
 else p.ratios=(p.ratios||[1,.715,.555,.449]).map((r,i)=>r/[1.12,1.41,1.72,2.01][i]);
 }


}
function standardStep(step,track,s,p,plan,input){
 const unit=.183*PX_PER_M/GD_S,x=s.x/unit;
 if(track.deckPlan!==plan){
   track.allFaces??=track.segs;
   track.segs=track.allFaces.filter(t=>!plan.kickers.some(k=>t.x0/unit>=k.edge-.001&&t.x1/unit<=k.next+.001));
   track.deckPlan=plan;tuneStandard(p,plan.index===0)
 }
 const t=plan.tiles.find(k=>x<(k.next||k.edge))||plan.tiles.at(-1),d=plan.drive;
 const loop=t.loop,dt=p.dt;
 // Puddles increase rolling resistance on contact. An electric gate cuts
 // ignition briefly without rewriting the bike's speed or trajectory.
 const drag=p.dirtTrack?.rolling;
 const penalty=d?.penalty>0;
 if(penalty&&d.water&&p.dirtTrack)p.dirtTrack.rolling=(drag||0)+.23;
 const out=step(plan.index===0&&s.vx/unit>18.65&&input.gas?{...input,gas:false}:penalty&&!d.water?{...input,gas:false}:input);
 if(penalty&&d.water&&p.dirtTrack)p.dirtTrack.rolling=drag;
 if(d)d.forward=s.vx/unit;
 const shift=(s.x-x*unit)*((d?.rate??1)-1);
 if(shift){s.x+=shift;for(let i=0;i<2;i++)s.wx[i]+=shift}
 if(loop&&x>=loop.a&&x<loop.a+loop.length){
    const phi=(x-loop.a)/loop.radius;
    const dv=-p.gravity*Math.sin(phi)*dt;
    s.vx+=dv;for(let j=0;j<2;j++)s.wvx[j]+=dv;
    if(s.vx<=0||s.vx*s.vx/loop.radius+p.gravity*Math.cos(phi)<0){
      s.cause='loop_speed';s.crashed=true;if(d)d.hit='loop_speed'
    }
 }
 const air=!s.onGround.some(Boolean);
 if(t.flow&&d){
   if(!air&&d.free>.34)d.soak=.22;
   d.free=air?(d.free||0)+dt:0;
   if(d.soak>0){
      d.soak-=dt;
      const rebound=Math.exp(-dt*18);
      if(s.vy>0)s.vy*=rebound;
      for(let i=0;i<2;i++)if(s.wvy[i]>0)s.wvy[i]*=rebound
   }
 }
 if(air&&!input.lean)s.w+=(-14*Math.sin(s.a)-4.8*s.w)*dt;
 // A wheel hitting the far wall below the ledge cannot be snapped onto it.
 if(!t.last&&!t.link&&(s.y/unit<Math.min(t.y,t.level)-.82||
    s.wx[1]/unit>=t.next-p.wheelRadius*1.1&&s.wy[1]/unit<t.level+.025)){
    s.cause='missed_roof';s.crashed=true;if(d)d.hit='gap'
 }
 return out
}
// City Pack 5 • Pasha. Rebuilt in Blender at playable scale, simplified and re-skinned.
// Local X is distance, Y is altitude, Z is transverse. No road mesh spans a gap.
function expressCity(T,p,first,last){
 const root=new T.Group(),ice=p.theme==='snow',night=p.theme==='night',hue=p.light,hot=p.theme==='desert';
 const tint=night?0x9aaad4:hot?0xffd2b0:ice?0xd6e7ff:0xffffff;
 const rand=n=>{const v=Math.sin(45.264*n+p.index*45.4)*48211.121;return v-Math.floor(v)};
 let shiftZ=0,site=null;
 function batch(tex){
  const pts=[],uv=[],colors=[],faces=[];
  const rgba=new T.Color();
  function q(a,b,c,d,col,lo=.004,v=.004,hi=.996,w=.996){
    const n=pts.length/3;rgba.setHex(col);
    for(const v of d?[a,b,c,d]:[a,b,c]){if(site){
     const [X,Y,Z]=window.tcMetroPoint(site,v[0],v[1],v[2]+shiftZ);pts.push(X,Y,Z)
    }else pts.push(v[0],v[1],v[2]+shiftZ);colors.push(rgba.r,rgba.g,rgba.b)}
    uv.push(lo,v,hi,v,hi,w);faces.push(n,n+1,n+2);
    if(d){uv.push(lo,w);faces.push(n,n+2,n+3)}
  }
  function finish(){
    if(!pts.length)return;
    const g=new T.BufferGeometry();g.setIndex(faces);
    for(const [key,b,n] of [['position',pts,3],['uv',uv,2],['color',colors,3]])g.setAttribute(key,new T.Float32BufferAttribute(b,n));
    const mat=new T.MeshBasicMaterial({map:tex||null,vertexColors:true,side:T.DoubleSide,toneMapped:false});
    const o=new T.Mesh(g,mat);root.add(o)
  }
  return {q,finish}
 }
 const wall=batch(facadeTexture),pad=batch(roofPaving),parts=batch(null),q=parts.q;
 const dark=0x263040,edge=0x596271;
 function box(x,y,z,w,h,d,color,lite=0){
    const u=x+w,l=y+h,r=z+d;
    const a=[x,y,z],b=[x,y,r],c=[u,y,r],v=[u,y,z],A=[x,l,z],B=[x,l,r],C=[u,l,r],D=[u,l,z];
    q(a,b,B,A,color);q(b,c,C,B,lite||color);q(v,a,A,D,lite||color);q(c,v,D,C,color);q(A,B,C,D,lite||color)
 }
 function front(x,y,z,w,h,id=1,color=tint){
    wall.q([x,y,z],[x,y,z+w],[x,y+h,z+w],[x,y+h,z],color,.004,id/3+.009,.996,id/3+.323)
 }
 function tile(a,b,y,z,r,id,color){
   const u=.005+.5*(id%2),v=id>=2?.005:.505;
   pad.q([a,y,z],[a,y,r],[b,y,r],[b,y,z],color,u,v,u+.49,v+.49)
 }
 function vent(x,y,z){
   q([x-.15,y+.009,z-.14],[x+2.95,y+.009,z-.14],[x+3.21,y+.009,z+1.85],[x+.04,y+.009,z+1.85],0x323842);
   box(x,y,z,2.75,1.29,1.46,dark,edge);front(x-.007,y+.02,z,1.46,1.25,0);
   for(let s of [z-.012,z+1.475])wall.q([x,y,s],[x+2.75,y,s],[x+2.75,y+1.3,s],[x,y+1.3,s],tint,.01,.012,.63,.322);
   for(let i of [0,1])tile(x+.05+1.34*i,x+1.32+1.34*i,y+1.31,z+.087,z+1.37,3,tint);
 }

 const {bed5,surface5,path5}=window.tcVert;
 const coral=0xff532a,neon=0x70fff8,ivory=0xffedc8,ink=0x141c2a;
 // A shared curtain wall with vertical mullions and pools of office light.
 const cityGlass=batch(null);
 const widths=[-8.6,-6.6,-3.25,0,3.25,6.6,8.6];
 const tracers=[];
 for(const t of p.tiles)for(let x=t.start;x<t.next||(!t.next&&x<t.edge);x+=9)tracers.push(path5(t,x));
 for(let x=-156;x<p.finish+145;x+=9){const [X,,Z]=p.express.pos(x);tracers.push([X,Z])}
 function tower(X,Z,W,D,h,seed){
   const x=X-W*.5,z=Z-D*.5;
   const hue=[0x98cee1,0xb1dfeb,0xebe4dd,0xe7cdb1,0xa6c4ce][seed%5];
   const cols=1+Math.floor(W/19),rows=Math.max(1,Math.round(h/31));
   const ring=[[x,z],[x+W,z],[x+W,z+D],[x,z+D]];
   for(let i=0;i<4;i++){
     const [u,v]=ring[i],[j,k]=ring[(i+1)%4];
     cityGlass.q([u,-1,v],[j,-1,k],[j,h,k],[u,h,v],i%2?hue:0xe0d3ff,0,0,cols,rows);
     if(h>65)box(u-.19,-1,v-.19,.38,h+2,.38,ink,edge)
   }
   box(x-.25,h-.45,z-.25,W+.5,.57,D+.5,ink,edge);
   if(h>70){
     box(x+.55,h+.15,z+.55,W-1.1,.26,D-1.1,seed%2?0x37445e:0x5d5d70);
     box(x+W*.29,h+.4,z+D*.42,W*.32,3,D*.31,ink,0x7d7d88);
     box(X,h+3,Z,.19,h*.094,.19,dark);
     box(X-.15,h+3+h*.094,Z-.15,.5,.74,.5,coral);
     if(seed%4===0)box(x-.48,h-.88,z-.46,W+.9,.44,D+.88,seed%8===0?coral:neon);
   }
 }
 for(let a=-17;a<=21;a++)for(let b=-16;b<=25;b++){
   const s=(a+19)*47+b+19;
   if(rand(s*3)<.22)continue;
   const x=a*52+16*rand(s+3),z=b*52+14*rand(s+11);
   const w=17+rand(s*7)*21,d=19+rand(s*13)*18;
   if(tracers.some(([X,Z])=>Math.abs(X-x)<w*.5+18&&Math.abs(Z-z)<d*.5+18))continue;
   const distance=Math.min(...tracers.filter((_,i)=>i%4===0).map(([X,Z])=>Math.hypot(X-x,Z-z)));
   if(distance>356)continue;
   const h=65+Math.pow(rand(3*s+8),1.4)*320;
   tower(x,z,w,d,h,s)
 }

 // Elevated railway, platforms, piers and overhead contact wire.
 const rail=p.express;
 function track(x,y,z){
   const [X,Y,Z,a]=rail.pos(x);
   const [U,,V]=rail.pos(x+.24),b=Math.atan2(V-Z,U-X);
   return [X-z*Math.sin(b),Y+y,Z+z*Math.cos(b)]
 }
 for(let x=-160;x<p.finish+132;x+=3){
   const r=x+3,post=x%24===2||x%24===-22;
   const strip=(y,z,h,w,col)=>q(track(x,y,z),track(x,h,w),track(r,h,w),track(r,y,z),col);
   strip(-.28,-3.6,-.28,3.6,0x434f60);
   strip(-.29,-3.6,-1.61,-3.6,0x707f88);
   strip(-.29,3.6,-1.61,3.6,0x444963);
   for(let s of [-1,1]){
      strip(.01,s*1.28,.01,s*1.53,0xc1cccf);
      strip(0,s*1.35,-.27,s*1.35,0x282837);
      strip(-.26,s*3.5,-.06,s*3.5,0xffb01c);
      if(post){
        const [X,Y,Z]=track(x,0,s*3.28);
        box(X,Y-.4,Z,.13,7.13,.15,0x404861)
      }
   }
   strip(5.9,-.03,5.9,.03,0x2f3641);
   for(let k=0;k<3;k++)q(track(x+k,-.22,-1.95),track(x+k,-.22,1.95),track(x+k+.33,-.22,1.95),track(x+k+.33,-.22,-1.95),0x25273a);
   if(post){
      q(track(x,6.16,-3.4),track(x,6.16,3.4),track(x,6.56,3.4),track(x,6.56,-3.4),0x354358);
      const [X,Y,Z]=track(x,-1,0);
      box(X-1.34,0,Z-1.34,2.68,Y,2.68,0x647283)
   }
 }

 for(const t of p.tiles){
   site=t;
   if(t.i>0&&!p.tiles[t.i-1].link){
     const y=t.y,s=t.start,n=Math.min(t.kind==='catch'?5:37,t.turnStart>s?t.turnStart-s:36);
     for(let j=-9;j<9;j+=3){
       cityGlass.q([s,-301,j],[s,-301,j+3],[s,y,j+3],[s,y,j],0xc9cdee,0,0,.3,Math.round((300+y)/32));
     }
     for(const v of [-9,9])cityGlass.q([s,-301,v],[s+n,-301,v],[s+n,y,v],[s,y,v],0x9395c1,0,0,2,Math.round((300+y)/32));

     box(s,y-.42,-9,.2,.35,18,neon);
   }
 }

 for(const t of p.tiles){
   site=t;
   const a=t.start,b=t.edge,y=t.y,lo=t.loop;
   const color=t.hall?0xffd368:t.railJump?0xff5321:0x17dbc4;
   if(t.kind==='platform'||t.kind==='station'||t.kind==='lastmile'){
      const home=t.kind==='station';
      const from=home?44:0,to=b-a-(t.link?2:26);
      for(let x=a+from;x<a+to;x+=12){
        for(const s of [-1,1]){
          const L=t.kind==='lastmile'?13:8.5;
          const col=t.kind==='lastmile'?0x3ea5ab:0xa72d18;
          box(x,y,s*8.45-.06,.27,L,.22,col);
          box(x,y+L-1.6,s*8.45-.14,.41,1.44,.41,ink);
          for(let j=0;j<6;j++){
             const z=u=>s*(8.72-1.46*u),h=u=>y+L+2.9*Math.sin(u*Math.PI/12);
             q([x,h(j),z(j)],[x,h(j+1),z(j+1)],[x+.28,h(j+1),z(j+1)],[x+.28,h(j),z(j)],col);
             q([x,h(j),z(j)],[x,h(j)+.28,z(j)],[x,h(j+1)+.28,z(j+1)],[x,h(j+1),z(j+1)],col);
             if(j===0||j===4)q([x,h(j),z(j)],[x,h(j+1),z(j+1)],[x+12,h(j+1),z(j+1)],[x+12,h(j),z(j)],j?0x447c8c:0x263b50)
          }
          box(x,y+L-.08,s*7.66,.13,.23,.23,ivory);
          box(x,y+L-1,s*8.4,12,.2,.17,0xffbf4c)
        }
        box(x,y+(t.kind==='lastmile'?15.8:11.3),-.19,12,.3,.38,0x2c4255)
      }
   }
   if(t.hall){
     const side=t.kind==='gallery'?1:-1;
     const face=side*1.6;
     for(let l=a+28;l<b-28;l+=8){
       const n=Math.min(8,b-l-28);
       for(const v of [face,-8.45*side]){
         box(l,y,v-.12,n,1.32,.24,0x223447);
         box(l,y+1.28,v-.13,n,.13,.26,0xffce77);
         box(l,y,v-.16,.28,6.7,.32,0x086b7a);
         box(l,y+5.05,v-.12,n,1.8,.24,0x224660);
         q([l,y+1.44,v],[l+n,y+1.44,v],[l+n,y+5.07,v],[l,y+5.07,v],side>0?0x467884:0x635765)
       }
       box(l,y+6.5,side>0?-8.6:-1.8,n,.49,10.4,ink);
       box(l,y+6.43,-5.8*side,.15,.12,4,ivory);
       for(let j=0;j<3;j++)box(l+.4+j*2,y+.035,side>0?1.9:-8.2,.27,.11,6.3,j%2?0xfc7928:ink);
       for(let j of [-1,1]){
         const z=-3.3*side;
         q([l,y+.03,z+j*2.1],[l,y+.03,z+j*1.67],[l+2,y+.03,z],[l+2,y+.03,z+j*.43],0x12ffc4)
       }
     }
   }
   if(t.kind==='orchard'||t.kind==='garden'||t.kind==='market'){
     for(let l=a+4;l<b-22;l+=9){
       for(let m of [-1,1]){
         const z=9.3*m,ht=2+rand(l)*3;
         box(l,y-1,z-1.35,8.96,1.6,2.7,0xa77d5a);
         if(t.kind==='market'){
            box(l+.6,y,z-.12,.15,4.8,.24,ink);
            for(let j=0;j<8;j++)box(l+j,y+4.51,z-2,.98,.2,4,j%2?ivory:coral);
            continue
         }
         box(l+1.9,y,z-.11,.25,ht,.24,0x643825);
         for(let j=0;j<6;j++){
            const th=j*1.047;
            const p=(u,v,Y)=>[l+2+u*Math.cos(th)-v*Math.sin(th),Y,z+u*Math.sin(th)+v*Math.cos(th)];
            const green=[0x237f53,0x40985e,0x2c6b51][j%3];
            q(p(0,0,y+ht),p(1.45,-.74,y+ht+.67),p(3.52,0,y+ht-.82),p(1.45,.63,y+ht+.55),green)
         }
       }
     }
   }
   if(t.kind==='hotel'||t.kind==='flyby'||t.kind==='ribbon'||t.kind==='bypass'){
     for(let l=a+16;l<b-26;l+=12){
       const s=Math.sign(t.site.angle);
       const z=-s*8.44;
       box(l,y,z,.24,3.6,.24,ink);
       for(let h of [-1,1])q([l,y+2+h,z],[l+.47,y+2+h,z],[l+1.6,y+2,z],[l+1.14,y+2,z],0xff6421)
     }
   }

   let count=0;
   for(let x=a;x<b-.00001;count++){
     const inside=false;
     const r=Math.min(b,x+(inside?.36:t.kind==='helix'||t.kind==='wall'?1.2:2),lo&&x<lo.a?lo.a:inside?lo.a+lo.length:Infinity,x<t.a?t.a:Infinity);
     const l=surface5(t,x),h=surface5(t,r),jump=x>=t.a&&!t.link;
     const u=inside?4.32:jump?t.half:8.56;
     const edgeTint=jump?0xff8034:color;
     const zs=t.kind==='wall'&&!jump?[-u,-4,-1,1.6,2.6,3.6,4.6,5.6,6.6,7.6,u]:[-u,-u*.5,0,u*.5,u];
     const panel=(v,w,ht,c)=>q([x,l+ht,v],[x,l+ht,w],[r,h+ht,w],[r,h+ht,v],c);
     for(let j=1;j<zs.length;j++){
       const v=zs[j-1],w=zs[j];
       const off=jump||inside?.505:.005;
       pad.q([x,l,v],[x,l,w],[r,h,w],[r,h,v],inside?0x778baf:t.kind==='wall'&&v>=1.6?0xffcb89:jump?0xe3eaf7:t.kind==='loft'?0xd4ad9b:0xb9c3c7,off,.506,off+.49,.994)
     }
     if(t.kind==='wall'&&!jump&&x-a>22&&x<t.a-13){
        for(const v of [3,5,7.5])panel(v,v+.15,.025,count%4?0xff5515:ivory);
        if(count%5===0)q([x,l+.036,2.4],[x,l+.036,3.3],[r,h+.036,6.4],[r,h+.036,5.5],0xffb620)
     }
     for(const sign of [-1,1]){
       const z=sign*u,v=sign*(u-.26);
       q([x,l-.77,z],[r,h-.77,z],[r,h,z],[x,l,z],ink);
       panel(z,v,.021,count%5?edgeTint:ivory);
       const ht=jump?.08:inside?.48:t.kind==='platform'&&sign<0?.28:.62;
       q([x,l,z],[r,h,z],[r,h+ht-.12,z],[x,l+ht-.12,z],count%6<3?0x323147:0x212536);
       q([x,l+ht-.12,z],[r,h+ht-.12,z],[r,h+ht,z],[x,l+ht,z],edgeTint);
       if(!inside&&!jump&&count%4===0){
         box(x,l,z-.08,.13,1.29,.16,ink);
         box(x,l+1.12,z-.09,.14,.26,.22,ivory)
       }
       if(!inside&&!jump&&count%9===0&&t.kind!=='helix'&&t.kind!=='wall'){
          if(t.kind!=='overpass')box(x,-300,z-sign*.6,.75,299.53+l,.57,0x49485b,ink)
       }
       if(t.kind==='helix'&&count%8===0){
          box(x,l-.85,2.8,.43,.32,8.9,dark);
          if(sign<0)for(const j of [-1,1])q([x+1.13,l+1.58,z],[x+.78,l+1.58,z],[x,l+1.58+.62*j,z],[x+.35,l+1.58+.62*j,z],ivory)
       }
       const k=sign*(inside?2.4:jump?4.8:5.72);
       panel(k,k-.08*sign,.019,inside?neon:0xfcd791);
       if(count%4===1||jump){
         q([x,l+.023,sign*1.3],[x,l+.023,sign*.81],[r,h+.023,0],[r,h+.023,sign*.5],jump?0xffae32:0xffeabd)
       }
     }
     if(!inside&&count%6===0&&x-a<24&&a>0)panel(-4,4,.02,0x41d6af);
     x=r
   }
   if(!t.link){
     for(const side of [-1,1]){
       const z=side*(t.half+.15),h=surface5(t,b);
       box(b-.48,h-.46,z-.12,.42,3.4,.25,ink);
       for(let j=0;j<5;j++)box(b-.49,h+j*.54,z-.13,.44,.31,.27,j%2?ivory:coral)
     }
   }

   if(t.last){
     for(const side of [-1,1])box(p.finish,y,side*8,.67,7.6,.56,ink);
     for(let j=0;j<22;j++)for(let k=0;k<2;k++)box(p.finish,y+6+.74*k,-8+j*.74,.47,.74,.74,(k+j)%2?0xfcf6de:ink)
   }
 }
 wall.finish();pad.finish();parts.finish();

 cityGlass.finish();
 const glassShell=root.children.at(-1);
 if(typeof document!=='undefined'){
    const cv=document.createElement('canvas');cv.width=512;cv.height=1024;
    const ctx=cv.getContext('2d');
    const grad=ctx.createLinearGradient(0,0,512,680);
    grad.addColorStop(0,'#afedff');grad.addColorStop(.4,'#6cb4c2');grad.addColorStop(.57,'#efb57c');grad.addColorStop(1,'#243f64');
    ctx.fillStyle=grad;ctx.fillRect(0,0,512,1024);
    for(let n=0;n<12;n++)for(let k=0;k<10;k++){
      const x=51.2*k,y=85.34*n,v=rand(n*103+k);
      ctx.fillStyle=v>.92?'#ffecbb':v>.87?'#f59460':v>.69?'#a3d9fb42':v>.44?'#fff1c518':'#0e1c3766';
      ctx.fillRect(x+1,y+4,49,62);
      ctx.fillStyle='#181e31';ctx.fillRect(x,y,2.5,86);ctx.fillRect(x,y+67,52,17);
      ctx.fillStyle='#cddaff66';ctx.fillRect(x+3,y,1,68);ctx.fillRect(x+1,y+66,50,1);
      if(v>.87){ctx.fillStyle='#64382794';ctx.fillRect(x+7,y+35,3,31);ctx.fillRect(x+3,y+47,34,3)}
    }
    const tex=new T.CanvasTexture(cv);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.encoding=T.sRGBEncoding;
    glassShell.material.map=tex;glassShell.material.addEventListener('dispose',()=>tex.dispose());
    glassShell.material.onBeforeCompile=sh=>{
      sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 R=reflect(normalize(vViewPosition),normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))));
      float glare=pow(max(0.,dot(R,normalize(vec3(-.68,.19,.71)))),9.);
      diffuseColor.rgb+=vec3(1.,.69,.43)*glare*.48;`.replaceAll('vViewPosition','tcPosition'));
      sh.vertexShader='varying vec3 tcPosition;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ntcPosition=mvPosition.xyz;');
      sh.fragmentShader='varying vec3 tcPosition;\n'+sh.fragmentShader
    };
    glassShell.material.extensions={derivatives:true};
 }
return root
}
function buildExpress(T,city,plan){
 // The cab and cars have their own bogie positions along the measured rail.
 const rail=plan.express,consist=new T.Group(),vehicles=[];
 const glassBlue=0x122b43,pearl=0xf7fbff,shadeBlue=0x8eacc6,red=0xff3d19,steel=0x4b647b;
 const carMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});
 function carriage(cab,last){
   const coords=[],paint=[],idx=[],rgb=new T.Color();
   function q(a,b,c,d,col){
     const n=coords.length/3;coords.push(...a,...b,...c,...d);rgb.setHex(col);
     for(let i=0;i<4;i++)paint.push(rgb.r,rgb.g,rgb.b);
     idx.push(n,n+1,n+2,n,n+2,n+3)
   }
   function cub(x,y,z,w,h,b,col){
     const u=x+w,v=y+h,r=z+b;
     q([x,y,z],[u,y,z],[u,v,z],[x,v,z],col);
     q([x,y,r],[u,y,r],[u,v,r],[x,v,r],col);
     q([x,v,z],[u,v,z],[u,v,r],[x,v,r],col);
     for(let X of [x,u])q([X,y,z],[X,v,z],[X,v,r],[X,y,r],col)
   }
   const ends=cab?[[-7,1.94,4.44],[1.1,1.94,4.44],[2.22,1.90,4.26],[4.4,1.79,3.25],[5.9,1.64,2.23],[6.73,1.31,1.78],[7,.86,1.48]]:[[-7,1.94,4.44],[7,1.94,4.44]];
   const ring=([x,b,h])=>[[x,.55,-b*.78],[x,.82,-b],[x,h*.80,-b],[x,h*.955,-b*.92],[x,h,-b*.68],[x,h,b*.68],[x,h*.955,b*.92],[x,h*.80,b],[x,.82,b],[x,.55,b*.78]];
   const shell=[steel,0xd5e6ef,0xc5dae7,pearl,0xd6e4ef,pearl,shadeBlue,0xb3c7d2,steel,glassBlue];
   for(let i=1;i<ends.length;i++){
     const a=ring(ends[i-1]),b=ring(ends[i]);
     for(let j=0;j<10;j++)q(a[j],a[(j+1)%10],b[(j+1)%10],b[j],cab&&i>=3&&i<=4&&j>=2&&j<=6?(j===4?0x153456:0x234e6b):shell[j]);
     for(let s of [-1,1]){
       const L=ends[i-1],R=ends[i],at=(m,h)=>[m[0],h,s*(m[1]+.013)];
       q(at(L,1.19),at(R,1.19),at(R,1.58),at(L,1.58),red);
     }
   }
   for(const end of [ends[0],ends.at(-1)]){
      const a=ring(end);for(let j=0;j<4;j++)q(a[j],a[j+1],a[8-j],a[9-j],end[0]<0?steel:pearl)
   }
   cub(-7.36,.8,-1.64,.37,3.11,3.28,glassBlue);
   cub(-6,.18,-1.54,11,.54,3.08,0x182334);
   for(const s of [-1,1]){
     const end=cab?1.25:6.9;
     cub(-6.94,2.34,s*1.951-.012,end+6.94,1.15,.024,glassBlue);
     for(let i=0;i<(cab?6:10);i++){
       const x=-6.65+i*1.36;
       cub(x,2.46,s*1.986-.012,1.145,.877,.024,i%4===2?0xe0bc79:0x306187);
       cub(x,3.18,s*2-.012,1.145,.115,.024,i%4===2?0xfff1c1:0x77d8f3);
       cub(x+.16,2.45,s*2-.012,.49,.27,.024,0x122c49)
     }
     for(const x of cab?[-5]:[-5,4.48]){
       cub(x,1.01,s*2.02-.016,1.22,2.6,.032,0x255a7a);
       cub(x+.07,1.1,s*2.041-.016,1.08,2.43,.032,red);
       cub(x+.18,2.25,s*2.06-.012,.86,1.02,.024,glassBlue)
     }
     for(const a of [-5.4,-3.94,3.19,4.66]){
       for(let k=0;k<12;k++){
         const p=(i,r)=>[a+r*Math.cos(i*Math.PI/6),.485+r*Math.sin(i*Math.PI/6),s*1.47];
         q(p(k,.46),p(k+1,.46),p(k+1,.06),p(k,.06),k%2?0x132433:0x1c2939)
       }
     }
     if(cab){
       cub(6.42,1.33,s*1.09-.24,.34,.3,.48,glassBlue);
       cub(6.65,1.4,s*1.09-.2,.15,.15,.4,0xfff9b8)
     }
     if(last)cub(-7.39,1.37,s*1.28-.15,.1,.25,.3,red)
   }
   cub(-4.8,4.44,-.94,3.52,.18,1.88,shadeBlue);
   for(let i=0;i<10;i++)cub(-4.5+i*.30,4.63,-.76,.145,.055,1.52,steel);
   if(!cab)for(let s of [-1,1]){
     const z=.66*s;
     q([1,4.45,z],[1.2,4.45,z],[3.4,5.12,z],[3.19,5.12,z],0x273446);
     q([3.19,5.12,z],[3.4,5.12,z],[1.43,5.77,z],[1.25,5.77,z],0x273446);
     cub(1.2,5.73,-1,.16,.045,2,0x243544)
   }
   const g=new T.BufferGeometry();g.setIndex(idx);
   g.setAttribute('position',new T.Float32BufferAttribute(coords,3));
   g.setAttribute('color',new T.Float32BufferAttribute(paint,3));return g
 }
 const bodies=[carriage(true,false),carriage(false,false),carriage(false,true)];
 for(let i=0;i<8;i++){
   const o=new T.Mesh(bodies[i===0?0:i===7?2:1],carMat);
   consist.add(o);vehicles.push(o)
 }
 city.add(consist);
 function expressView(d){
   const front=d?.nose??rail.front(0);
   vehicles.forEach((o,i)=>{
     const a=rail.pos(rail.behind(front,14.36*i+1.4)),b=rail.pos(rail.behind(front,14.36*i+12.6));
     const dx=a[0]-b[0],dz=a[2]-b[2];
     o.position.set((a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5);
     o.rotation.set(0,-Math.atan2(dz,dx),Math.atan2(a[1]-b[1],Math.hypot(dx,dz)),'YXZ')
   })
 }
 return {update:expressView,dispose(){city.remove(consist);for(const g of bodies)g.dispose();carMat.dispose()}}
}

// Small dynamic props are merged by moving assembly, not drawn one bolt at a time.
function skylineFX(T,city,p){
 const n=p.show,A=window.tcVert,group=new T.Group(),colors=[0,0,0,0,0,0x79cfff,0xffad31,0xff385a,0x1cfff8,0x2edec8,0xff2951];
 city.add(group);
 const steel=0x384661,black=0x0d1423,white=0xf5f4df,gold=0xffaa27,red=0xff4523,aqua=0x55fcff;
 const solids=[new T.BoxGeometry(1,1,1),new T.SphereGeometry(.5,16,10),new T.CylinderGeometry(.5,.5,1,12),new T.TorusGeometry(.42,.08,7,26)];
 function pack(parent,make,alpha=1){
   const xyz=[],col=[],scratch=new T.Object3D(),v=new T.Vector3(),c=new T.Color();
   function shape(i,x,y,z,w,h,d,clr,rz=0,rx=0,ry=0){
     const g=solids[i],a=g.attributes.position,idx=g.index;
     scratch.position.set(x,y,z);scratch.rotation.set(rx,ry,rz);scratch.scale.set(w,h,d);scratch.updateMatrix();
     for(let j=0;j<(idx?idx.count:a.count);j++){
       const k=idx?idx.getX(j):j;
       v.fromBufferAttribute(a,k).applyMatrix4(scratch.matrix);xyz.push(v.x,v.y,v.z);
       c.setHex(clr).multiplyScalar(.83+.17*g.attributes.normal.getY(k));col.push(c.r,c.g,c.b)
     }
   }
   make((...args)=>shape(0,...args),(...args)=>shape(1,...args),(...args)=>shape(2,...args),(...args)=>shape(3,...args));
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
   const o=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1}));
   parent.add(o);return o
 }
 const point=(x,dy,z)=>{
   const t=p.tiles.find(t=>x<(t.next||t.edge))||p.tiles.at(-1);
   return window.tcMetroPoint(t,x,A.bed5(t,x)+dy,z)
 };
 function put(o,pt){o.position.set(pt[0],pt[1],pt[2]);o.rotation.order='YXZ';o.rotation.y=-pt[3]}
 function light(x,y,z,w,h,c){
   const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:c,transparent:true,depthWrite:false,side:T.DoubleSide}));
   o.position.set(x,y,z);group.add(o);return o
 }
 const board=document.createElement('canvas');board.width=1024;board.height=192;
 const ctx=board.getContext('2d'),color='#'+colors[n].toString(16).padStart(6,'0');
 ctx.fillStyle='#080f20';ctx.fillRect(0,0,1024,192);
 ctx.fillStyle=color;ctx.fillRect(0,6,1024,6);ctx.fillRect(0,174,1024,8);
 for(let j=0;j<5;j++)for(let k=0;k<3;k++)for(const z of [0,890])if((j+k)%2)ctx.fillRect(z+27*j,55+27*k,27,27);
 ctx.textAlign='center';ctx.fillStyle=color;ctx.font='bold 28px system-ui';ctx.fillText('T I L T   C R E S T     /     0 5    •    '+String(n).padStart(2,'0'),512,52);
 ctx.font='italic 1000 87px system-ui';ctx.fillStyle='white';ctx.fillText(p.name.toUpperCase(),512,145,705);
 const tex=new T.CanvasTexture(board);tex.encoding=T.sRGBEncoding;
 const panel=light(0,0,0,16.7,3.13,tex);put(panel,point(33,6.05,0));panel.rotation.y-=Math.PI*.5;
 for(const z of [-8.45,8.45]){
   const pole=pack(group,b=>{b(0,3.8,0,.43,7.6,.4,black);b(-.23,3.6,0,.06,7.15,.13,colors[n])});
   put(pole,point(33,0,z))
 }
 let update=()=>{};
 if(n===5){
   const lift=new T.Group();group.add(lift);
   pack(lift,(b,s,c)=>{
     b(0,0,0,3.2,2.9,2.55,red);b(0,.36,0,3.28,1.76,2.61,0x142d4e);
     b(0,1.51,0,3.48,.21,2.8,white);b(0,-1.46,0,3.2,.16,2.42,steel);
     for(const i of [-1,1])for(const j of [-1,1])b(i*1.58,.3,j*1.28,.115,2.38,.1,red);
     for(const j of [-1,1])b(0,.3,j*1.33,.11,2.36,.07,white);
     b(0,2.77,0,.21,2.4,.18,black);b(0,4,0,.22,.28,1.64,black)
   });
   const spans=p.tiles.filter(t=>['lift','double','chalet'].includes(t.kind));
   for(const t of spans){
     const u=t.start+83,pt=point(u,0,0);
     const wire=pack(group,b=>{
       b(0,15,0,.085,.085,110,black);
       for(let j of [-1,1]){b(0,-5,j*39,.63,40,.63,steel);b(0,15.16,j*39,1.4,.45,5,black)}
     });put(wire,pt)
   }
   const snow=new T.BufferGeometry(),seed=[];
   for(let k=0;k<900;k++)seed.push((k*73.72)%79-39,(k*71.54)%32-13,(k*51.83)%69-34);
   snow.setAttribute('position',new T.Float32BufferAttribute(seed,3));const dust=new T.Points(snow,new T.PointsMaterial({size:.094,color:white,transparent:true,opacity:.84,depthWrite:false}));dust.frustumCulled=false;group.add(dust);
   update=(t,x,time)=>{
     const k=spans.find(s=>s.start+83>x-18);lift.visible=!!k;
     if(k)put(lift,point(k.start+83,11,25*Math.sin(.42*time+.45)));
     const pt=point(x,0,0);dust.position.set(pt[0],pt[1],pt[2]);
     const pos=snow.attributes.position;
     for(let i=0;i<pos.count;i++)pos.setY(i,((seed[i*3+1]-time*2.8)%32+32)%32-10);
     pos.needsUpdate=true
   }
 }
 if(n===6){
   const rings=p.tiles.filter(t=>t.kind==='bowl');
   const arch=pack(group,(b,s,c,r)=>{
     for(let i=0;i<=32;i++){
       const a=Math.PI*i/32;
       b(0,11*Math.sin(a),11*Math.cos(a),.7,1.25,.66,i%3?gold:white,0,-a);
       b(0,12*Math.sin(a),12*Math.cos(a),1.2,1.5,.8,black,0,-a)
     }
   });
   update=(t,x,time)=>{const k=rings.find(v=>v.start+71>x-13);arch.visible=!!k;if(k)put(arch,point(k.start+71,0,0))}
 }
 if(n===7){
   const heli=new T.Group();group.add(heli);
   pack(heli,(b,s,c)=>{
      s(0,0,0,6.45,2.73,2.67,0x21283a);s(1.69,.05,0,3.63,2.4,2.55,0x345473);
      s(-.2,1.02,0,4.1,1.41,2.08,steel);
      b(-4.95,.5,0,6.8,.52,.56,steel,-.14);b(-7.65,1.67,0,.7,2.57,.32,black,-.39);
      b(-7.12,1.16,0,.67,.14,3.8,red);c(-.22,1.92,0,.22,1.43,.22,black);
      for(let j of [-1,1]){
        b(.15,-1.9,j*1.18,4.88,.14,.13,black);b(2.63,-1.79,j*1.18,.54,.13,.13,white,.44);
        for(let i of [-1,1])b(i,-1.5,j*1.18,.13,1,.12,black);
        b(-.12,-.24,j*1.34,3.6,.34,.07,white);
        b(1.18,.51,j*1.19,.12,1.63,.14,black,.27);
        c(-.82,1.22,j*1.14,.61,1.94,.61,steel,1.571);
        s(-.25,1.46,j*1.33,.53,.28,.33,j>0?0xff0038:0x087dff)
      }
      s(1.7,-1.13,0,.73,.67,.71,white)
   });
   const rotor=pack(heli,b=>{for(let i=0;i<4;i++){let a=Math.PI*i/2;b(3.67*Math.cos(a),2.55,-3.67*Math.sin(a),7.14,.09,.32,0x141726,0,0,a);b(7.18*Math.cos(a),2.55,-7.18*Math.sin(a),.46,.11,.34,gold,0,0,a)}});
   const tail=pack(heli,b=>{b(0,0,0,.15,2.25,.09,white);b(0,0,0,2.25,.15,.09,white)});tail.position.set(-7.67,1.58,.36);
   const beam=new T.Mesh(new T.ConeGeometry(2.68,1,32,1,true),new T.MeshBasicMaterial({color:0xffe9ba,transparent:true,opacity:.13,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}));
   const disc=new T.Mesh(new T.CircleGeometry(2.71,44),new T.MeshBasicMaterial({color:0xffffc0,transparent:true,opacity:.52,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}));
   group.add(beam,disc);
   const up=new T.Vector3(0,1,0),src=new T.Vector3(),target=new T.Vector3();
   update=(t,x,time)=>{
     const u=x+38+4*Math.sin(time*.6),z=A.sweepZone(t,x,time).beam;
     put(heli,point(u,6.3+.75*Math.sin(time*1.9),12*Math.cos(time*.71)));
     heli.rotation.z=.09*Math.sin(time);heli.rotation.x=-.2*Math.cos(time*.71);
     rotor.rotation.y=time*28;tail.rotation.z=time*39;
     src.set(1.7,-1.13,0).applyQuaternion(heli.quaternion).add(heli.position);
     const pt=point(x+1.95,.066,z);target.set(pt[0],pt[1],pt[2]);
     disc.position.copy(target);disc.rotation.x=-Math.PI*.5;
     beam.position.copy(src).lerp(target,.5);beam.scale.y=src.distanceTo(target);
     beam.quaternion.setFromUnitVectors(up,src.sub(target).normalize())
   }
 }
 if(n===8){
   const ghost=pack(group,(b,s,c,r)=>{
     for(const j of [-.82,.82]){r(j,.39,0,.83,.83,.84,0x10cee1);r(j,.39,0,.6,.6,.38,white);s(j,.39,0,.15,.15,.2,aqua)}
     b(-.28,.75,0,1.2,.32,.42,aqua,-.12);b(.36,.82,0,.56,.44,.38,white,.24);
     b(.69,.76,0,.095,1.04,.25,white,.27);b(-.51,.47,0,.96,.08,.18,aqua,.23);
     b(-.05,1.29,0,.42,.81,.45,0x11b5cc,-.44);s(.19,1.82,0,.47,.5,.47,white);
     b(.38,1.85,0,.15,.18,.43,0x054169);
     for(const j of [-1,1]){
       b(.07,.88,j*.28,.59,.18,.19,0x116f92,-.53);b(.15,.57,j*.29,.16,.5,.15,white,-.56);
       b(.35,1.4,j*.28,.6,.13,.15,aqua,-.42)
     }
   },.83);
   update=(t,x,time)=>{
     const [u,z,h,b]=A.ghostPoint(p,time),k=p.tiles.find(v=>u<(v.next||v.edge))||p.tiles.at(-1),[dz,dy]=A.twinOffset(k,u);
     const f=k.link?0:Math.max(0,(u-k.edge)/k.site.length);
     const height=h==null?A.surface5(k,Math.min(u,k.edge))+f*(k.level-k.y-k.fall-k.h)+18*f*(1-f):h-.78;
     put(ghost,window.tcMetroPoint(k,u,height+dy,dz+z*.39));
     ghost.rotation.x=b*.68;ghost.rotation.z=f?.52*(1-2*f):0;
     ghost.visible=Math.abs(x-u)<325
   }
 }
 if(n===9){
    const flock=pack(group,b=>{for(let i=0;i<12;i++)for(const j of [-1,1])b((i%5)*5,2*Math.sin(i),i*2+j*.56,.21,.085,1.27,white,0,-.27*j)});
    const flag=pack(group,b=>{for(let i=0;i<6;i++)b(0,-.08*i,.32+i*.65,.7-i*.076,.7-i*.076,.65,i%2?white:red)});
    update=(t,x,time)=>{
      put(flock,point(x+56,7+Math.sin(time),22*Math.sin(.38*time)-12));flock.rotation.x=.12*Math.sin(time*6);
      const w=A.crosswind(t);flag.visible=!!w;if(w){put(flag,point(t.edge-18,5.1,-Math.sign(w)*8.55));flag.scale.z=Math.sign(w);flag.rotation.x=.15*Math.sin(time*8)}
    }
 }
 if(n===10){
   const fire=p.tiles.find(t=>t.kind==='fire');
   const ring=pack(group,(b,s,c,r)=>{
     for(let i=0;i<60;i++){
       const a=i*Math.PI/30,h=.61+(i*1.91)%1.4;
       b(0,6.98*Math.sin(a),6.98*Math.cos(a),.75,.84,.56,0xff4610,0,-a);
       b(0,6.67*Math.sin(a),6.67*Math.cos(a),.65,.84,.22,0xffed5c,0,-a);
       b(0,7.6*Math.sin(a),7.6*Math.cos(a),.55,.55,h,i%3?gold:red,0,-a)
     }
   });
   const pt=point(fire.edge+23,10.4,0);put(ring,pt);
   const pyro=pack(group,b=>{for(let j of [-1,1])for(let i=0;i<56;i++){
     const u=(i*8.118)%1;
     b(i%4,u*14+1,j*(10+u*u*6),.12,.42+u,.1,i%3?gold:white,0,-.49*j)
   }});
   update=(t,x,time)=>{ring.visible=x>fire.start-170;ring.rotation.x=time*.58;
     pyro.visible=x>p.finish-148;put(pyro,point(p.finish-4,0,0));pyro.scale.y=.94+.25*Math.sin(time*13)}
 }
 for(const geo of solids)geo.dispose();
 return {update,dispose(){city.remove(group);tex.dispose();group.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}}
}
function verticalCity(T,p,first,last){
 if(p.express)return expressCity(T,p,first,last);
 const root=new T.Group(),ice=p.theme==='snow',night=p.theme==='night',hue=p.light,hot=p.theme==='desert';
 const tint=night?0x9aaad4:hot?0xffd2b0:ice?0xd6e7ff:0xffffff;
 const rand=n=>{const v=Math.sin(45.264*n+p.index*45.4)*48211.121;return v-Math.floor(v)};
 let shiftZ=0,site=null;
 function batch(tex){
  const pts=[],uv=[],colors=[],faces=[];
  const rgba=new T.Color();
  function q(a,b,c,d,col,lo=.004,v=.004,hi=.996,w=.996){
    const n=pts.length/3;rgba.setHex(col);
    for(const v of d?[a,b,c,d]:[a,b,c]){if(site){
     const [X,Y,Z]=window.tcMetroPoint(site,v[0],v[1],v[2]+shiftZ);pts.push(X,Y,Z)
    }else pts.push(v[0],v[1],v[2]+shiftZ);colors.push(rgba.r,rgba.g,rgba.b)}
    uv.push(lo,v,hi,v,hi,w);faces.push(n,n+1,n+2);
    if(d){uv.push(lo,w);faces.push(n,n+2,n+3)}
  }
  function finish(){
    if(!pts.length)return;
    const g=new T.BufferGeometry();g.setIndex(faces);
    for(const [key,b,n] of [['position',pts,3],['uv',uv,2],['color',colors,3]])g.setAttribute(key,new T.Float32BufferAttribute(b,n));
    const mat=new T.MeshBasicMaterial({map:tex||null,vertexColors:true,side:T.DoubleSide,toneMapped:false});
    const o=new T.Mesh(g,mat);root.add(o)
  }
  return {q,finish}
 }
 const wall=batch(facadeTexture),pad=batch(roofPaving),parts=batch(null),q=parts.q;
 const dark=0x263040,edge=0x596271;
 function box(x,y,z,w,h,d,color,lite=0){
    const u=x+w,l=y+h,r=z+d;
    const a=[x,y,z],b=[x,y,r],c=[u,y,r],v=[u,y,z],A=[x,l,z],B=[x,l,r],C=[u,l,r],D=[u,l,z];
    q(a,b,B,A,color);q(b,c,C,B,lite||color);q(v,a,A,D,lite||color);q(c,v,D,C,color);q(A,B,C,D,lite||color)
 }
 function front(x,y,z,w,h,id=1,color=tint){
    wall.q([x,y,z],[x,y,z+w],[x,y+h,z+w],[x,y+h,z],color,.004,id/3+.009,.996,id/3+.323)
 }
 function tile(a,b,y,z,r,id,color){
   const u=.005+.5*(id%2),v=id>=2?.005:.505;
   pad.q([a,y,z],[a,y,r],[b,y,r],[b,y,z],color,u,v,u+.49,v+.49)
 }
 function vent(x,y,z){
   q([x-.15,y+.009,z-.14],[x+2.95,y+.009,z-.14],[x+3.21,y+.009,z+1.85],[x+.04,y+.009,z+1.85],0x323842);
   box(x,y,z,2.75,1.29,1.46,dark,edge);front(x-.007,y+.02,z,1.46,1.25,0);
   for(let s of [z-.012,z+1.475])wall.q([x,y,s],[x+2.75,y,s],[x+2.75,y+1.3,s],[x,y+1.3,s],tint,.01,.012,.63,.322);
   for(let i of [0,1])tile(x+.05+1.34*i,x+1.32+1.34*i,y+1.31,z+.087,z+1.37,3,tint);
 }

 const {bed5,surface5,path5,split84}=window.tcVert,high=p.collapse||!!p.show,base=p.base||(high?300:200);
 const coral=0xff532a,neon=p.show?p.light:0x70fff8,ivory=0xffedc8,ink=0x141c2a;
 // A shared curtain wall with vertical mullions and pools of office light.
 const cityGlass=batch(null);
 const widths=[-8.6,-6.6,-3.25,0,3.25,6.6,8.6];
 const tracers=[];
 for(const t of p.tiles)for(let x=t.start;x<t.next||(!t.next&&x<t.edge);x+=9)tracers.push(path5(t,x));
 function tower(X,Z,W,D,h,seed){
   const x=X-W*.5,z=Z-D*.5;
   const hue=[0x82b2d8,0xacc4ff,0xead1ea,0xd6b5a4,0x9f9fad][seed%5];
   const cols=1+Math.floor(W/19),rows=Math.max(1,Math.round(h/31));
   const ring=[[x,z],[x+W,z],[x+W,z+D],[x,z+D]];
   for(let i=0;i<4;i++){
     const [u,v]=ring[i],[j,k]=ring[(i+1)%4];
     cityGlass.q([u,-1,v],[j,-1,k],[j,h,k],[u,h,v],i%2?hue:0xe0d3ff,0,0,cols,rows);
     if(h>65)box(u-.19,-1,v-.19,.38,h+2,.38,ink,edge)
   }
   box(x-.25,h-.45,z-.25,W+.5,.57,D+.5,ink,edge);
   if(h>70){
     box(x+.55,h+.15,z+.55,W-1.1,.26,D-1.1,seed%2?0x37445e:0x5d5d70);
     box(x+W*.29,h+.4,z+D*.42,W*.32,3,D*.31,ink,0x7d7d88);
     box(X,h+3,Z,.19,h*.094,.19,dark);
     box(X-.15,h+3+h*.094,Z-.15,.5,.74,.5,coral);
     if(seed%4===0)box(x-.48,h-.88,z-.46,W+.9,.44,D+.88,seed%8===0?coral:neon);
   }
 }
 for(let a=p.show?-22:high?-17:-12;a<=(high?21:19);a++)for(let b=p.show?-22:high?-16:-13;b<=(p.show?22:high?18:20);b++){
   const s=high?(a+19)*47+b+19:(a+14)*47+b+14;
   if(rand(s*3)<(p.show?.36:.22)||p.show===9&&b%5===0)continue;
   const x=a*52+16*rand(s+3),z=b*52+14*rand(s+11);
   const w=17+rand(s*7)*21,d=19+rand(s*13)*18;
   const margin=p.show===6?30:p.show===8?27:18;if(tracers.some(([X,Z])=>Math.abs(X-x)<w*.5+margin&&Math.abs(Z-z)<d*.5+margin))continue;
   const distance=Math.min(...tracers.filter((_,i)=>i%4===0).map(([X,Z])=>Math.hypot(X-x,Z-z)));
   if(high?distance>356:distance>420||Math.hypot(x+285,z+328)<54)continue;
   const h=high?40+Math.pow(rand(3*s+8),2)*Math.min(350,Math.max(158,284-z*.17)):24+Math.pow(rand(3*s+8),2)*Math.min(245,Math.max(94,190-z*.13));
   tower(x,z,w,d,p.show===5?h*1.32:p.show===9?h*.82:h,Math.abs(s))
 }







 if(!high){
 // Crown and cylindrical tower under the spiral.
 for(let j=0;j<48;j++){
   const pt=(n,y,r)=>[-285+r*Math.cos(n*Math.PI/24),y,-328+r*Math.sin(n*Math.PI/24)];
   cityGlass.q(pt(j,0,21),pt(j+1,0,21),pt(j+1,213,21),pt(j,213,21),j%4?0xb0ccff:0xf2c6b3,j/6,0,(j+1)/6,7);
   q(pt(j,0,21.1),pt(j+.065,0,21.1),pt(j+.065,215,21.1),pt(j,215,21.1),j%8?ink:neon);
   for(let y=129;y<=215;y+=7)q(pt(j,y,21.25),pt(j+1,y,21.25),pt(j+1,y+.48,21.25),pt(j,y+.48,21.25),y%3?ink:coral)
 }
 }
 // Under each landing, build a rooftop plinth with lit curtain walls.
 for(const t of p.tiles){
   site=t;
   if(['train','sling','quake'].includes(t.kind))continue;   if(t.i>0&&!p.tiles[t.i-1].link){
     const y=t.y,s=t.start,n=Math.min(t.kind==='catch'?5:37,t.turnStart>s?t.turnStart-s:36);
     for(let j=-15;j<15;j+=5){
       cityGlass.q([s,-base-1,j],[s,-base-1,j+5],[s,y,j+5],[s,y,j],0xc9cdee,0,0,.3,Math.round((base+y)/32));
     }
     for(const v of [-15,15])cityGlass.q([s,-base-1,v],[s+n,-base-1,v],[s+n,y,v],[s,y,v],0x9395c1,0,0,2,Math.round((base+y)/32));
     for(const v of [-15,8.6])for(let l=0;l<n;l+=1)tile(s+l,s+l+1,bed5(t,s+l)-.05,v,v+6.4,0,0x868b98);
     box(s,y-.42,-15,.2,.35,30,neon);
   }
 }

 for(const t of p.tiles){
   site=t;
   const a=t.start,b=t.edge,y=t.y,lo=t.loop;
   
 // Per-rooftop set dressing. All static structures use the same batches as the riding surface.
 if(p.show){
   const n=p.show,L=p.light,F=0xfff0bc,jet=0x121525,steel=0x456189;
   const strip=(x,r,z,u,h,c)=>q([x,surface5(t,x)+h,z],[x,surface5(t,x)+h,u],[r,surface5(t,r)+h,u],[r,surface5(t,r)+h,z],c);
   const screen=(x,h,z,w,d,c)=>q([x,h,z],[x,h,z+w],[x,h+d,z+w],[x,h+d,z],c);
   const brace=(x,r,z,h,H,d,c)=>q([x,h,z],[r,H,z],[r,H+d,z],[x,h+d,z],c);
   if(!lo){
    for(let x=a;x<b-7;x+=7){
      const h=surface5(t,x);
      for(const j of [-1,1]){
        const z=8.65*j;
        if(n!==6&&n!==8){
          const r=x+7,H=surface5(t,r);
          cityGlass.q([x,h-39,z],[r,H-39,z],[r,H-.86,z],[x,h-.86,z],n===7?0x8977ca:tint,0,0,.62,1.3)
        }
        if(n===5){
          strip(x,x+7,j*7.22,j*8.5,.09,0xe9faff);
          if(x<t.a-18){
           const f=h+1.3;
           box(x,h,z-.09,.13,2.44,.19,steel);
           screen(x,f,z-j*.97,j*.98,1.1,j<0?0x1688ff:L);
           screen(x-.02,f+.37,z-j*.97,j*.98,.19,ivory)
          }
        }else if(n===6){
          // Sloped terraces with a lit audience and light rigs.
          for(let k=0;k<3;k++){
            const u=j*(10.8+k*4.8),v=h+1.7+k*2.4;
            brace(x,x+7,u,v-2.5,surface5(t,x+7)-.8+k*2.4,2.5,0x342437);
            q([x,v,u],[x,v+2.4,u+4.8*j],[x+7,v+2.4,u+4.8*j],[x+7,v,u],k%2?0x60354b:0x422341);
            for(let g=0;g<5;g++){
              const m=x+g*1.35,ht=v+rand(m+k)*1.84+1;
              brace(m,m+.66,u+j*(ht-v-1)*2,ht-.65,ht-.65,.61,[L,ivory,coral,neon,0x6e4272][Math.floor(rand(m*7+k)*5)])
            }
          }
          if((x-a)%42===0){
           box(x,h,22*j,.5,15,.44,jet);box(x,h+14,22*j-3,.77,2.7,6,jet);
           for(let k=0;k<5;k++)screen(x-.02,h+14.33,22*j-2.82+k*1.14,.94,2,ivory)
          }
        }else if(n===7&&t.kind==='solar'&&j===t.side&&x>a+14&&x<b-21){
          box(x,h,z,.24,5.4,.26,steel);
          for(let m=0;m<3;m++){
           const u=x+m*2.33;
           q([u,h+4.35,j*1.16],[u,h+5.8,j*9],[u+2.22,h+5.8,j*9],[u+2.22,h+4.35,j*1.16],0x153859);
           brace(u,u+2.22,j*1.16,h+4.23,h+4.23,.11,neon)
          }
          strip(x,x+6.91,j*1.25,j*1.58,.053,neon)
        }else if(n===9){
          if((x-a)%28===0){
           box(x,h,z,.13,5.52,.12,F);
           const k=Math.sign(window.tcVert.crosswind(t))||1;
           for(let m=0;m<5;m++)screen(x,h+4.86+m*.05,z+k*m*.48,k*.49,.63-m*.086,m%2?ivory:coral)
          }
          if(t.kind==='dock'&&(x-a)%14===0){
            const c=[0xc74925,0x3568ad,0x32a498,0xb38330][Math.floor(rand(x+j)*4)];
            box(x,h-1,z+j*4,12,4.5,3,c,0xb1bfcb);
            for(let m=0;m<14;m++)box(x+.4+m*.8,h-.8,z+j*4+(j<0?3:0),.15,4,.08,0x273b50)
          }
        }else if(n===10){
          if((x-a)%21===0){
           const c=(x-a)%42?0x7e56ff:L;
           box(x,h,z,.39,7.8,.39,jet);
           box(x-.04,h+.5,z+.05,.44,6.8,.23,c);
           for(let k=0;k<4;k++)screen(x-.06,h+6+k*.38,z-.5,1,.23,F)
          }
          if(t.kind==='gig'||t.kind==='led'){
            for(let k=0;k<6;k++)brace(x+k,x+k+.62,j*10,h,h,.8+rand(x+k)*6,k%3===1?0x842dfe:L)
          }
        }
      }
    }
   }
   if(n===5){
     if(t.i)for(let u=a+8;u<a+35;u+=1.5)for(const j of [-1,1])strip(u,u+1,j*4.1,j*4.4,.052,0x13ff98);
     for(let x=a+8;x<b-14;x+=32){
       const h=bed5(t,x);
       for(const j of [-1,1]){
         const z=j*12;
         if(t.kind==='lift'||t.kind==='chalet'||t.kind==='hotel'){
           box(x,h-12,z-1,12,18,6,0x51372f,0xb69475);
           for(let k=-2;k<=2;k++)box(x+k*2.12,h-4.9,z+2.03,1.41,1.61,.18,0x352728,k%2?0xffbf65:0x374b58);
           box(x,h-6.15,z+2.14,12.8,.28,.73,0x482e26,0x7b4b3a);
           for(let k=0;k<4;k++)brace(x+k*3,x+k*3+2,j<0?z+5.1:z-1.08,h+1,h+1,2.2,0xffcb6b);
           for(const k of [-1,1])q([x-1,h+5.8,z+2+4*k],[x+13,h+5.8,z+2+4*k],[x+13,h+8.5,z+2],[x-1,h+8.5,z+2],k===j?0xa4bfde:ivory)
         }else{
           for(let k=0;k<3;k++){
            const u=x+k*6,r=z+j*rand(u)*4,y=h+rand(u)*4;
            for(let m=0;m<4;m++){
             const l=y+m*1.9,w=3.3-.58*m;
             q([u,l,r-w],[u,l,r+w],[u,l+5,r],null,m%2?0xc6deef:0x315664);
             q([u-w,l,r],[u+w,l,r],[u,l+5,r],null,m%2?0xf0f9ff:0x417581)
            }
           }
         }
       }
     }
     if(t.i)for(const s of [8,35])strip(a+s,a+s+.71,-4.3,4.3,.054,0x0ecaad);
     if(t.kind==='double')for(let i=0;i<2;i++){
        const u=b+5+i*18;
        front(u,y+t.fall-31,-9,18,19,1);
        box(u,y+t.fall-13,-9,12,1.8,18,steel,ivory)
     }
   }
   if(n===8){
     const offset=window.tcVert.twinOffset;
     for(let u=a;u<b-1;u+=2){
       const v=Math.min(b,u+2),[z,H]=offset(t,u),[Z,K]=offset(t,v);
       const h=surface5(t,u)+H,r=surface5(t,v)+K;
       q([u,h,z-4.2],[u,h,z+4.2],[v,r,Z+4.2],[v,r,Z-4.2],0x24365b);
       for(const j of [-4.2,4.2])q([u,h-.6,z+j],[u,h+.09,z+j],[v,r+.09,Z+j],[v,r-.6,Z+j],L);
       if((u-a)%22===0)box(u,h-70,z-.36,1,70,.72,jet)
     }
   }
   if(n===9&&t.kind==='dock'){
     for(const j of [-1,1]){
       const x=a+57,z=j*24,h=y+16;
       box(x,y-70,z,1.8,96,1.8,0xff922e);
       box(x-28,h,z,68,1.34,1.75,0xffb03c);
       for(let i=0;i<5;i++)brace(x,x+37,z,h+10-i*2,h+1,.15,steel);
       for(const i of [29,35])box(x+i,y+6,z,.13,10,.16,steel);
       box(x+28,y+3,z-1,8,3,3,0x953c2e,0xf59456)
     }
   }
   if(n===10){
      if(!t.link){
        const z=t.side*9.2;
        box(b-7,y,z,.14,3.6,.15,jet);box(b-7.6,y+3.6,z-.31,1.5,.72,.65,jet);
        box(b-6.2,y+3.79,z-.15,.2,.37,.33,neon);box(b-7,y+4.32,z,.31,.2,.21,0xff1010)
      }
      if(t.kind==='gig'){
        for(const j of [-1,1]){
          const u=p.finish-8,z=j*13.5;
          box(u,y,z-2,4,18,4,jet);
          for(let i=0;i<7;i++)screen(u-.05,y+1+i*2.22,z-1.7,3.4,1.67,i%2?0xff3155:0x7949fd);
          for(let i=0;i<5;i++){
            box(u+14,y,z+j*i*6,1,25,1,steel);
            for(let k=0;k<4;k++)screen(u+13.95,y+18+k*1.34,z+j*i*6-2.32,4.6,.82,F)
          }
        }
        box(p.finish+14,y,-36,2,27,72,jet);
        for(let i=0;i<68;i++)screen(p.finish+13.8,y+1,i-34,.76,6+rand(i)*14,i%3===0?L:0x8234ce)
      }
   }
 }
   const color=t.kind==='wall'?0xffb724:t.kind==='catch'?0x66ffbf:t.kind==='helix'?coral:neon;
   if(high&&(t.kind==='crane'||t.kind==='dive'||t.loop)){
     const yellow=t.loop?0xa8b8de:0xffac20;
     const brace=(x,r,h,H,z,d,col)=>q([x,h,z],[r,H,z],[r,H+d,z],[x,h+d,z],col);
     for(let l=a;l<b-5;l+=6){
       const e=Math.min(b,l+6),h=surface5(t,l),H=surface5(t,e);
       for(const s of [-1,1]){
         const z=s*(t.loop?8.9:8.2);
         const top=t.kind==='crane'?5.2:2.5;
         brace(l,e,h+top,H+top,z,.28,yellow);
         brace(l,e,h+.5,H+top,z,.31,yellow);
         brace(l,e,h+top,H+.5,z,.31,yellow);
         box(l,h-.4,z-.17,.28,top+.82,.34,yellow);
         if((l-a)%18===0)box(l,h+top+.42,z-.2,.35,.5,.4,0xff2942)
       }
       if(t.kind==='crane'){
         box(l,h+5.25,-8.22,.3,.25,16.44,yellow);
         box(l,h+5.17,-3,.28,.08,6,ivory);
         for(const s of [-1,1])box(l,h+.024,s*3.35,5.98,.015,.21,yellow);
       }
     }
   }
   if(t.kind==='fork'){
     for(let l=a+84;l<b-12;l+=1){
       const lanes=x=>{
         const w=split84(t,x),j=x-a;
         const c=4.8+1.15*Math.sin(Math.max(0,Math.min(84,j-123))*Math.PI/42);
         return [[-8.56,1.35-.2*w], [1.35+(c-2.08-1.35)*w,8.56+(c+2.08-8.56)*w]]
       };
       const A=lanes(l),B=lanes(l+1);
       for(let i=0;i<2;i++){
         const [L,R]=A[i],[U,V]=B[i],col=i?coral:neon;
         pad.q([l,y,L],[l,y,R],[l+1,y,V],[l+1,y,U],i?0xffc795:0x95c6dc,.005,.52,.495,.63);
         for(let n=0;n<2;n++){
           const z=A[i][n],v=B[i][n],f=n?-.16:.16;
           q([l,y+.025,z],[l,y+.025,z+f],[l+1,y+.025,v+f],[l+1,y+.025,v],l%6?col:ivory);
           q([l,y-.66,z],[l,y,z],[l+1,y,v],[l+1,y-.66,v],edge);
           if(!i&&l%5===0)box(l,y,z-.06,.11,1.22,.12,neon)
         }
       }
     }
   }
   if(['sling','quake','train'].includes(t.kind))continue;
   let count=0;
   for(let x=a;x<b-.00001;count++){
     if(t.kind==='fork'&&x>=a+84&&x<b-12){x=b-12;continue}     const inside=lo&&x>=lo.a&&x<lo.a+lo.length;
     const r=Math.min(b,x+(inside?.36:t.kind==='helix'||t.kind==='wall'?1.2:2),lo&&x<lo.a?lo.a:inside?lo.a+lo.length:Infinity,x<t.a?t.a:Infinity);
     const l=surface5(t,x),h=surface5(t,r),jump=x>=t.a&&!t.link;
     const u=inside?4.32:jump?t.half:8.56;
     const edgeTint=jump?0xff8034:color;
     const zs=t.kind==='bowl'&&!jump?[-u,-7,-6,-5,-4,-3,-2,0,2,3,4,5,6,7,u]:t.kind==='wall'&&!jump?[-u,-4,-1,1.6,2.6,3.6,4.6,5.6,6.6,7.6,u]:[-u,-u*.5,0,u*.5,u];
     const panel=(v,w,ht,c)=>q([x,l+ht,v],[x,l+ht,w],[r,h+ht,w],[r,h+ht,v],c);
     for(let j=1;j<zs.length;j++){
       const v=zs[j-1],w=zs[j];
       const off=jump||inside?.505:.005;
       pad.q([x,l,v],[x,l,w],[r,h,w],[r,h,v],p.show===5&&!jump?0xe0f6ff:t.kind==='bowl'&&Math.abs(v+w)>6?0xff8641:p.show===7&&!jump?0x7981a6:p.show===8&&!jump?0xa27796:p.show===10&&!jump?0x745488:inside?0x778baf:t.kind==='wall'&&v>=1.6?0xffcb89:jump?0xe3eaf7:t.kind==='loft'?0xd4ad9b:0xd7d9e6,off,.506,off+.49,.994)
     }
     if(t.kind==='wall'&&!jump&&x-a>22&&x<t.a-13){
        for(const v of [3,5,7.5])panel(v,v+.15,.025,count%4?0xff5515:ivory);
        if(count%5===0)q([x,l+.036,2.4],[x,l+.036,3.3],[r,h+.036,6.4],[r,h+.036,5.5],0xffb620)
     }
     for(const sign of [-1,1]){
       const z=sign*u,v=sign*(u-.26);
       q([x,l-.77,z],[r,h-.77,z],[r,h,z],[x,l,z],ink);
       panel(z,v,.021,count%5?edgeTint:ivory);
       const ht=jump?.08:inside?.48:t.kind==='wall'&&sign>0?.5:.82;
       q([x,l,z],[r,h,z],[r,h+ht-.12,z],[x,l+ht-.12,z],count%6<3?0x323147:0x212536);
       q([x,l+ht-.12,z],[r,h+ht-.12,z],[r,h+ht,z],[x,l+ht,z],edgeTint);
       if(!inside&&!jump&&count%4===0){
         box(x,l,z-.08,.13,1.29,.16,ink);
         box(x,l+1.12,z-.09,.14,.26,.22,ivory)
       }
       if(!inside&&!jump&&count%9===0&&t.kind!=='helix'&&t.kind!=='wall'){
          box(x,-base,z-sign*.6,.75,base-.47+l,.57,0x49485b,ink)
       }
       if(t.kind==='helix'&&count%8===0){
          box(x,l-.85,2.8,.43,.32,8.9,dark);
          if(sign<0)for(const j of [-1,1])q([x+1.13,l+1.58,z],[x+.78,l+1.58,z],[x,l+1.58+.62*j,z],[x+.35,l+1.58+.62*j,z],ivory)
       }
       const k=sign*(inside?2.4:jump?4.8:5.72);
       panel(k,k-.08*sign,.019,inside?neon:0xfcd791);
       if(count%4===1||jump){
         q([x,l+.023,sign*1.3],[x,l+.023,sign*.81],[r,h+.023,0],[r,h+.023,sign*.5],jump?0xffae32:0xffeabd)
       }
     }
     if(!inside&&count%6===0&&x-a<24&&a>0)panel(-4,4,.02,0x41d6af);
     x=r
   }
   if(!t.link){
     for(const side of [-1,1]){
       const z=side*(t.half+.15),h=surface5(t,b);
       box(b-.48,h-.46,z-.12,.42,3.4,.25,ink);
       for(let j=0;j<5;j++)box(b-.49,h+j*.54,z-.13,.44,.31,.27,j%2?ivory:coral)
     }
   }
   if(t.kind==='loft'){
     for(let s of [-1,1]){
       for(let j=0;j<6;j++){
         const l=a+74+j*10;
         const z=s*8.48;
         box(l,y,z-.22,.6,8.25,.44,ink,0x857764);
         box(l,y,z-s*.3,.1,7.82,.08,0xffce83);
         box(l,y+7.69,-8.5,.66,.46,17,ink);
         box(l,y+7.63,-7.45,.41,.08,14.9,0xffe9ba);
         box(l+1,y+.72,z-.26,8,.72,.55,0x91634b);
         for(let n=0;n<7;n++){
           const v=l+1.47+n*.87;
           box(v,y+1.46,z-.19,.73,.33+rand(n+j)*.69,.46,n%2?0x29463e:0x426b46)
         }
       }
       box(a+74,y+8.21,-9,51,.63,18,0x503949,0x8a7368);
     }
   }
   if(t.kind==='sign'){
     for(let sign of [-1,1]){
       box(t.gate-.56,y,sign*8.24-.24,.91,10.3,.48,0x24222e,coral);
       box(t.gate-.62,y+.2,sign*8.24-.14,.08,9.5,.18,coral)
     }
     box(t.gate-.4,y+9.82,-8.5,.88,.5,17,ink);
   }
   if(t.last){
     for(const side of [-1,1])box(p.finish,y,side*8,.67,7.6,.56,ink);
     for(let j=0;j<22;j++)for(let k=0;k<2;k++)box(p.finish,y+6+.74*k,-8+j*.74,.47,.74,.74,(k+j)%2?0xfcf6de:ink)
   }
 }
 wall.finish();pad.finish();parts.finish();

 cityGlass.finish();
 const glassShell=root.children.at(-1);
 if(typeof document!=='undefined'){
    const cv=document.createElement('canvas');cv.width=512;cv.height=1024;
    const ctx=cv.getContext('2d');
    const grad=ctx.createLinearGradient(0,0,512,680);
    if(p.show===5||p.show===9){
       grad.addColorStop(0,'#effaff');grad.addColorStop(.39,'#72acdc');grad.addColorStop(.48,'#648db4');grad.addColorStop(1,'#142d49')
    }else if(p.show===6){grad.addColorStop(0,'#ffaf5e');grad.addColorStop(.53,'#8c3943');grad.addColorStop(1,'#141127')}
    else if(high){    grad.addColorStop(0,'#2f5e96');grad.addColorStop(.39,'#563d70');grad.addColorStop(.48,'#202b57');grad.addColorStop(1,'#0a1125');}else{    grad.addColorStop(0,'#45698f');grad.addColorStop(.38,'#ca9286');grad.addColorStop(.48,'#6e5774');grad.addColorStop(.76,'#2f435e');grad.addColorStop(1,'#1f314b');}
    ctx.fillStyle=grad;ctx.fillRect(0,0,512,1024);
    for(let n=0;n<12;n++)for(let k=0;k<10;k++){
      const x=51.2*k,y=85.34*n,v=rand(n*103+k);
      ctx.fillStyle=v>.92?'#ffecbb':v>.87?'#f59460':v>.69?'#a3d9fb42':v>.44?'#fff1c518':'#0e1c3766';
      ctx.fillRect(x+1,y+4,49,62);
      ctx.fillStyle='#181e31';ctx.fillRect(x,y,2.5,86);ctx.fillRect(x,y+67,52,17);
      ctx.fillStyle='#cddaff66';ctx.fillRect(x+3,y,1,68);ctx.fillRect(x+1,y+66,50,1);
      if(v>.87){ctx.fillStyle='#64382794';ctx.fillRect(x+7,y+35,3,31);ctx.fillRect(x+3,y+47,34,3)}
    }
    const tex=new T.CanvasTexture(cv);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.encoding=T.sRGBEncoding;
    glassShell.material.map=tex;glassShell.material.addEventListener('dispose',()=>tex.dispose());
    glassShell.material.onBeforeCompile=sh=>{
      sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 R=reflect(normalize(vViewPosition),normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))));
      float glare=pow(max(0.,dot(R,normalize(vec3(-.68,.19,.71)))),9.);
      diffuseColor.rgb+=vec3(${high?'.16,.55,1.':'1.,.47,.18'})*glare*.48;`.replaceAll('vViewPosition','tcPosition'));
      sh.vertexShader='varying vec3 tcPosition;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ntcPosition=mvPosition.xyz;');
      sh.fragmentShader='varying vec3 tcPosition;\n'+sh.fragmentShader
    };
    glassShell.material.extensions={derivatives:true};
 }
return root
}
function roofRun(plan){
 if(!plan.vertical)return standardRun(plan);
 const T=THREE,night=plan.theme==='night',skyColor=night?0x243050:plan.theme==='desert'?0xeb9f90:0xadcde2;
 const city=new T.Scene(),view=new T.PerspectiveCamera(61,2,.048,650);
 city.background=new T.Color(skyColor);city.fog=new T.Fog(skyColor,102,590);
 const blocks=new T.Group(),worldView=view.clone(),upAxis=new T.Vector3(0,1,0),spin=new T.Quaternion();
 city.add(blocks);
 let ready=false,closed=false,back,sky,frame,previous=0,dip=0,wasAir=false,wasSide=false;
 let grade=0;
 let follow=0,focus=0,tilt=0,lastX=-1e3;
 const release=o=>{if(!o)return;city.remove(o);o.traverse(n=>{if(n.isInstancedMesh)n.dispose?.();n.geometry?.dispose();n.material?.dispose()})};
 const clean=()=>{release(frame);release(sky);release(blocks);release(shade);roofViews.get(plan)?.dispose();roofViews.delete(plan)};
 const task=Promise.all([roofMaterials(T,plan),cityPackStage(T,plan,blocks)]).then(()=>{
   if(closed){clean();return}
   sky=roofSky(T,plan);sky.renderOrder=-3200;
   city.add(sky);ready=true
 }).catch(err=>{console.error('Roof materials',err);ready=true});
 // A single dynamic obstacle for the current roof, shared across camera views.
 const shade=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0x080d16,transparent:true,depthWrite:false,side:T.DoubleSide}));
 shade.scale.set(1.14,.36,1);city.add(shade);

 const {bed5,surface5,wall5,path5}=window.tcVert;
 const effects=plan.show?skylineFX(T,city,plan):null;
 const express=plan.express?buildExpress(T,city,plan):null;
 const glassObjects=[];
 const pillar=new T.BoxGeometry(1,1,1),shards=new T.MeshBasicMaterial({color:0x96efff,transparent:true,opacity:.66,side:T.DoubleSide});
 const paneMat=new T.MeshBasicMaterial({color:0x88cdf7,transparent:true,opacity:.24,depthWrite:false,side:T.DoubleSide});
 const frameMat=new T.MeshBasicMaterial({color:0xd3faff,transparent:true,opacity:.62});
 function poseAt(o,t,x,y,z){
    const [X,Y,Z,u]=window.tcMetroPoint(t,x,y,z);
    o.position.set(X,Y,Z);o.rotation.y=-u
 }
 const cv=document.createElement('canvas');cv.width=1024;cv.height=600;
 const c=cv.getContext('2d');
 c.fillStyle='#161120';c.fillRect(0,0,1024,600);
 for(let j=-600;j<1024;j+=42){c.fillStyle='#291e2b';c.beginPath();c.moveTo(j,0);c.lineTo(j+16,0);c.lineTo(j+476,600);c.lineTo(j+460,600);c.fill()}
 c.strokeStyle='#ff6220';c.lineWidth=13;c.strokeRect(14,14,996,572);
 c.fillStyle='#ff6124';c.fillRect(0,271,1024,243);
 c.textAlign='center';c.font='italic 1000 268px sans-serif';c.fillStyle='#ffecd6';c.fillText('TILT',512,253,891);
 c.fillStyle='#140f1b';c.fillText('CREST',512,488,946);
 c.font='bold 35px sans-serif';c.fillStyle='white';c.fillText('◆    V E R T I C A L    L I M I T    ◆',512,565);
 const atlas=new T.CanvasTexture(cv);atlas.encoding=T.sRGBEncoding;
 const logo=new T.MeshBasicMaterial({map:atlas,side:T.DoubleSide});
 const plane=new T.PlaneGeometry(16.2,9.75);
 for(const t of plan.tiles.filter(t=>t.feature===1)){
   const o=new T.Group();city.add(o);
   const sign=t.kind==='sign';
   const m=new T.Mesh(sign?plane:pillar,sign?logo:paneMat);
   if(sign){m.rotation.y=-Math.PI/2;m.position.y=4.9}
   else{m.scale.set(.04,7.65,16.6);m.position.y=3.84;
     for(let z=-8;z<8;z+=2){
       const stripe=new T.Mesh(pillar,frameMat);stripe.scale.set(.048,7.65,.028);stripe.position.set(-.04,3.84,z);o.add(stripe)
     }
     for(let y of [1.26,1.41,5.7]){
       const stripe=new T.Mesh(pillar,frameMat);stripe.scale.set(.048,.056,16.6);stripe.position.set(-.04,y,0);o.add(stripe)
     }
   }
   o.add(m);poseAt(o,t,t.gate,t.y,0);glassObjects.push({o,t,sign})
 }
 const pieces=new T.Object3D(),fragments=new T.InstancedMesh(pillar,shards,88);fragments.frustumCulled=false;city.add(fragments);
 let turned=0,broken=null,smash=-10,surfaceRoll=0;
 // A single instanced draw for mobile: only build machinery near the player.
 const {sling84,train84,rot84}=window.tcVert;
 const sites=Object.fromEntries(plan.tiles.map(t=>[t.kind,t]));
 const pieces84=plan.collapse?new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({toneMapped:false}),960):null;
 const gizmo=new T.Object3D(),paint=new T.Color();
 if(pieces84){pieces84.frustumCulled=false;city.add(pieces84)}
 const calm84=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 function machinery(x,time,d){
   let count=0;
   const amber=0xffa122,red=0xff3d32,led=0x7dfdfd,steel=0x384669,ink=0x11162c,white=0xffedd2;
   function part(t,u,y,z,w,h,b,color,rx=0,rz=0){
     if(count>=960)return;
     poseAt(gizmo,t,t.start+u,t.y+y,z);
     gizmo.rotation.order='YXZ';gizmo.rotation.x=rx;gizmo.rotation.z=rz;
     gizmo.scale.set(w,h,b);gizmo.updateMatrix();pieces84.setMatrixAt(count,gizmo.matrix);
     pieces84.setColorAt(count++,paint.setHex(color))
   }
   if(x<560){
     const t=sites.dive;
     const ring=(y,z,w,h,b,c,rx=0)=>part(t,240,-29+y,z,w,h,b,c,rx);
     for(let j=0;j<48;j++){
       const a=j*Math.PI/24;
       ring(10.6*Math.cos(a),10.6*Math.sin(a),2,.84,1.47,steel,a);
       ring(10.1*Math.cos(a),10.1*Math.sin(a),2.1,.16,1.34,j%6?led:red,a)
     }
     for(let j=0;j<8;j++){
       const a=rot84(time)+j*Math.PI/4;
       ring(6.85*Math.cos(a),6.85*Math.sin(a),.64,6.35,1.15,0x687498,a);
       ring(3.92*Math.cos(a),3.92*Math.sin(a),.7,.54,1.21,amber,a);
       ring(4.55*Math.cos(a),4.55*Math.sin(a),.69,.26,1.19,white,a)
     }
     for(let s of [-1,1])ring(-20,10.7*s,2.2,44,.88,ink)
   }
   if(x>2050&&x<2780){
     const t=sites.quake;
     const delta=(d?.fracture??t.start-25)-t.start;
     for(let j=0;j<40;j++){
       const u=j*5+2.5,tau=Math.max(0,(delta-u)/18);
       if(tau>2.1)continue;
       const a=tau*(j%2?1:-1);
       part(t,u,-.38-9*tau*tau,0,4.99,.76,17, j%2?0x425270:0x394763,a*.55,a*.75);
       for(let s of [-1,1]){
         const f=Math.max(0,(delta+24+(j%4)*2-u)/19);
         part(t,u,.14-6*f*f,s*(8+f*3),4.94,.34,.32,j%3?red:white,s*f,a+.8*f);
         part(t,u,.015-9*tau*tau,s*3.55,4.21,.04,.17,amber,a*.55,a*.75);
         if(f>.01&&f<1.95)for(let m=0;m<4;m++)part(t,u+m,4-7*f*f+m*.7,s*(9+m*.6-f),.4+.5*m,.3,.4,m===2?amber:steel,f*m,f*j)
       }
       if(j%4===0)part(t,u,9-10*Math.max(0,(delta+6-u)/18)**2,0,.48,.46,19,amber,2*tau)
     }
   }
   if(x>2440&&x<3210){
     const t=sites.sling;
     for(let j=0;j<32;j++){
        const u=4*j+2,z=sling84(t,time,t.start+u);
        part(t,u,-.44,z,4.01,.88,10,j%2?0x46435b:0x3a3955);
        for(let e of [-1,1]){
          part(t,u,.04,z+4.77*e,4,.12,.36,j%3?amber:white);
          part(t,u,.02,z+2*e,3.55,.05,.07,led);
          if(j%7===1){
            part(t,u,11,z/2+5*e,.13,Math.hypot(z,22),.13,white,Math.atan2(-z,22));
            part(t,u,22,0,.5,.38,13,amber);
            part(t,u,22,e*5.89,.55,.6,.55,red)
          }
        }
     }
     for(let e of [-1,1]){
       for(let j=0;j<2;j++)part(t,65,e*1.1+24,j*2-1,142,.6,.6,amber);
       part(t,65,-24,e*14,2.35,104,2.35,amber);
       part(t,65,25,e*7.5,2,2,16,amber);
       part(t,65,29,e*14,1.2,1.1,1.2,red);
     }
     for(let j=0;j<35;j++)part(t,j*4,24,0,4.8,.3,.4,amber,0,j%2?.54:-.54)
   }
   if(x>3030){
     const t=sites.train,tail=train84(d,time);
     for(let j=0;j<8;j++){
       const u=tail+19*j+9.5;
       part(t,u,-2.55,0,18.84,5.04,8.5,0x8192ae);
       part(t,u,-.08,0,19,.16,8.3,0x495575);
       for(let e of [-1,1]){
         part(t,u,-2.1,e*4.26,18.84,2.05,.04,ink);
         part(t,u,-3.6,e*4.27,18.84,.88,.05,red);
         part(t,u,.025,e*3.87,18.7,.05,.18,led);
         part(t,u-9.46,-1.1,e*3.2,.14,.34,.7,red);
         for(let k=0;k<6;k++)part(t,u-7.6+3*k,-2.1,e*4.3,2.52,1.34,.05,k%2?0xf9b576:0x64d4ff)
       }
       part(t,u-9.43,-2,0,.09,1.45,4.21,ink);
       for(let k=0;k<4;k++)part(t,u-8.1+k*4.5,.02,0,3.4,.04,.19,white)
     }
     part(t,90,-6.6,0,340,1.4,9,steel);
     for(let i=0;i<2;i++)part(t,90,-5.6,i?2.5:-2.5,340,.6,.38,white);
     for(let u=-60;u<240;u+=23)part(t,u,-96,0,3,179,5,ink);
     for(let s of [-1,1])part(t,104,-1,s*6,.72,18,.62,red);
     for(let j=0;j<16;j++)for(let k=0;k<2;k++)part(t,104,6.5+.75*k,-5.625+.75*j,.45,.75,.75,(j+k)%2?white:ink)
   }
   const phase=time%13.7;
   if(!calm84&&phase>8.1&&phase<8.46){
     const t=d?.tile||plan.tiles[0];
     for(let j=0;j<18;j++)part(t,x-t.start+152,158-10*j,56+2.8*(j%2),.85,11.7,.72,0xa6ebff,j%2?.52:-.52);
   }
   pieces84.count=count;pieces84.instanceMatrix.needsUpdate=true;
   if(pieces84.instanceColor)pieces84.instanceColor.needsUpdate=true;
 }
 function action(t,x,z){
   if(express){express.update(plan.drive);return}
   effects?.update(t,x,raceTime);
   if(pieces84)machinery(x,raceTime,plan.drive);
   for(const item of glassObjects){
     const tile=item.t;
     item.o.visible=x<tile.gate;
     if(lastX<tile.gate&&x>=tile.gate&&x-lastX<5){
       broken=tile;smash=raceTime;shards.color.setHex(item.sign?0xff783a:0x9de5ff)
     }
   }
   const age=raceTime-smash;
   fragments.visible=!!broken&&age>=0&&age<.91;
   if(fragments.visible){
     for(let i=0;i<88;i++){
       const r=i%2?1:-1,f=i/88;
       poseAt(pieces,broken,broken.gate+age*(5+i%18),broken.y+.48+(i%9)*.82+age*(i%7)-8*age*age,r*(.2+7.6*f+age*(2+i%6)));
       pieces.rotation.set(i+age*7,age*i,.63*i);pieces.scale.set(.054,.27+f*.38,.22+f*.28);pieces.updateMatrix();fragments.setMatrixAt(i,pieces.matrix)
     }
     fragments.instanceMatrix.needsUpdate=true
   }
 }
 function routeHint(){
   if(mode==='crash'&&plan.drive?.hit){
    ctx.save();ctx.setTransform(DPR,0,0,DPR,0,0);ctx.textAlign='center';ctx.font='italic 900 '+Math.max(12,H*.027)+'px system-ui';ctx.fillStyle='#181820';ctx.fillRect(W*.32,H*.19,W*.36,H*.06);ctx.fillStyle='#ffbb67';ctx.fillText(({sling:'ПРОМАХ МИМО ПЛАТФОРМЫ',blade:'УДАР ЛОПАСТЬЮ',collapse:'НАСТИЛ ОБРУШИЛСЯ',split:'МЕЖДУ ВЕТКАМИ',train:'МИМО ПОЕЗДА',girder:'ЗА ГРАНИЦЕЙ ТРАССЫ',turn:'ПРОПУЩЕН ПОВОРОТ',loop_speed:'НЕ ХВАТИЛО СКОРОСТИ',gap:'НЕДОЛЁТ'})[plan.drive.hit]||'МИМО ТРАМПЛИНА',W*.5,H*.23);ctx.restore();return
   }
   if(mode!=='play'||paused||!ready)return;
   const d=plan.drive;if(!d)return;
   const t=d.tile,x=d.last;if(!t||(t.last&&!express&&!plan.show))return;
   const v=Math.max(0,bike.vx/PX_PER_M),speed=Math.round(v*3.6),bend=t.site.angle;
   const arcEnd=t.turnStart+t.turnLength,rem=t.turnStart-x;


   const fmx=window.tcFMX,caption=fmx.caption;
   let text='',alert=false;
   const meters=Math.ceil(t.edge-x);
   if(plan.show){
     const n=plan.show,e=plan.event||{},A=window.tcVert;
     if(!started)text=['','','','','','СПУСК 374 М  ·  ЦЕЛЬСЯ В ЗЕЛЁНОЕ','ЧЕРЕДУЙ БОРТА  ◀ ▶','УХОДИ ОТ ЛУЧА  ·  ПОД НАВЕС',e.echo?'ОБОЙДИ СВОЙ РЕКОРД':'ОБГОНИ ТЕНЬ  ·  ЗАПИШИ ЗАЕЗД','ФЛАГИ ПОКАЗЫВАЮТ СНОС','КАМЕРА 01  ·  ПОКАЖИ ТРЮК'][n];
     else if(caption)text=caption.toUpperCase();
     else if(t.loop&&x>t.loop.a-44&&x<t.loop.a+t.loop.length)text='ПЕТЛЯ  ·  ДЕРЖИ ГАЗ';
     else if(Math.abs(bend)>.2&&x<arcEnd&&rem<Math.max(33,v*1.7)){
       text=(bend<0?'◀  ВЛЕВО':'ВПРАВО  ▶')+(rem>1?'  '+Math.ceil(rem)+' М':'');alert=rem<9
     }else if(t.last)text=n===10?'СЦЕНА  ·  СНЯТО '+(e.shots||0)+' / '+plan.jumps:'ФИНИШ  ·  '+Math.max(0,Math.ceil(plan.finish-x))+' М';
     else if(n===5){
       if(!t.link&&meters>14&&meters<69&&speed>82){text='СБРОСЬ ДО 75  ·  В СТВОР';alert=true}
       else if(raceTime-d.snow<1)text='ГЛУБОКИЙ СНЕГ';
       else if(!t.link&&meters<72)text=t.kind==='double'?'ЧЕРЕЗ ДВЕ КРЫШИ  ·  '+t.site.length+' М':'В ЗЕЛЁНУЮ ЗОНУ  ·  '+t.site.length+' М';
       else text='ВЫСОТА  '+Math.round(plan.base+A.bed5(t,x))+' М   ·   ЦЕЛЕЙ '+(e.count||0)
     }else if(n===6){
       text=t.kind==='bowl'?(d.sideHit?'К ЦЕНТРУ  ·  FMX':(e.prev>0?'◀  НА ЛЕВЫЙ БОРТ':e.prev<0?'НА ПРАВЫЙ БОРТ  ▶':'◀  ВЫБЕРИ БОРТ  ▶')):'ЛУЧШАЯ СЕРИЯ  ×'+(e.count||0)
     }else if(n===7){
       const heat=Math.round((e.exposure||0)*100)+'%';
       text=raceTime-d.caught<1.4?'ЗАСЕЧКА  ·  ПОТЕРЯ ТЯГИ':d.cover?'В УКРЫТИИ  ·  '+heat:t.kind==='solar'&&meters>26?(t.side<0?'◀ ПОД НАВЕС':'ПОД НАВЕС ▶')+'  '+heat:(d.lit?'В ЛУЧЕ  ':'РОЗЫСК  ')+heat;
       alert=d.lit||e.exposure>.74
     }else if(n===8){
       const delta=Math.round(x-A.ghostPoint(plan,raceTime)[0]);
       text=(e.echo?'РЕКОРД':'ТЕНЬ')+'  ·  '+(delta===0?'ВРОВЕНЬ':(delta>0?'ТЫ +':'ТЫ −')+Math.abs(delta)+' М');alert=delta<0
     }else if(n===9){
       const w=A.crosswind(t);text=w?(w>0?'СНОС ВПРАВО  ▶':'◀  СНОС ВЛЕВО')+'  '+(Math.abs(w)>4?'СИЛЬНЫЙ':'УМЕРЕННЫЙ'):'ЗАТИШЬЕ  ·  ТОЧНОСТЬ '+(e.count||0);alert=Math.abs(w)>4
     }else if(n===10){
       text=(e.take&&raceTime-e.take.time<1.2)?'СНЯТО!  '+e.shots+' / '+plan.jumps:t.link?'СНЯТО  '+(e.shots||0)+' / '+plan.jumps:t.kind==='fire'?'СКВОЗЬ ОГОНЬ  ·  ПО ЦЕНТРУ':'ДУБЛЬ '+(t.jumpNo+1)+'  ·  '+['FMX','САЛЬТО','ДРУГОЙ ТРЮК'][t.jumpNo%3]
     }
     if(!t.link&&meters>0&&meters<47&&speed<58){text='РАЗГОН  ·  '+meters+' М';alert=true}
   }else if(express){
     const m=Math.round((x-(d.nose??0)));
     const gap=Math.abs(m)<2?'НОС В НОС':m>0?'ТЫ ВПЕРЕДИ  +'+m+' М':'ЭКСПРЕСС  +'+(-m)+' М';
     if(!started)text='ОБГОНИ ЭКСПРЕСС  ·  3,46 КМ';
     else if(caption)text=caption.toUpperCase();
     else if(t.hall&&x<t.start+28)text=t.kind==='gallery'?'◀  СРЕЗКА В ЗДАНИИ':'СРЕЗКА В ЗДАНИИ  ▶';
     else if(t.kind==='overpass'&&x<t.start+115)text='ПОД ПУТЯМИ  ·  '+gap;
     else if(Math.abs(bend)>.22&&x<arcEnd&&rem<Math.max(24,v*1.3)){
       text=(bend<0?'◀  ВЛЕВО':'ВПРАВО  ▶')+(rem>1?'  '+Math.ceil(rem)+' М':'');alert=rem<6
     }else if(t.railJump&&meters<55&&meters>0)text='НАД ПУТЯМИ  ·  '+meters+' М';
     else if(t.last||t.kind==='finale')text='ВОКЗАЛ  ·  '+gap;
     else text=gap;
     if(!caption&&m<0)alert=true;
   }else{
    if(!started)text=plan.collapse?'КРАН  ·  300 М НАД ГОРОДОМ':'200 М  ·  СПИРАЛЬ ВПРАВО  ▶';
    else if(caption)text=caption.toUpperCase();
    else if(t.kind==='fork'&&x<t.start+84)text='◀ ШИРОКАЯ    ·    БАЛКА +75 ▶';
    else if(t.kind==='fork'&&x<t.edge-12)text=d.riskLane?'БАЛКА  ·  ДЕРЖИ ЛИНИЮ':'К ОБРЫВУ  ·  РАЗГОН';
    else if(t.kind==='quake')text=d.fallAt==null?'НАСТИЛ РУШИТСЯ  ·  ГАЗ':'ОБВАЛ ПОЗАДИ  ·  '+Math.max(0,Math.round(x-d.fracture))+' М';
    else if(t.kind==='dive'&&meters<95)text='ТУРБИНА  ·  В ЦЕНТР КОЛЬЦА';
    else if(t.kind==='hook'&&meters<105)text='КАЧАЮЩАЯСЯ ПЛАТФОРМА';
    else if(t.kind==='sling')text='ПО ЦЕНТРУ НАСТИЛА';
    else if(t.kind==='fall')text='ПРОЛЁТ 50 М  ·  ПОЛНЫЙ ГАЗ';
    else if(plan.collapse&&t.kind==='sign'&&meters<88)text='НА ПОЕЗД  ·  ДЕРЖИ ЦЕНТР';
   else if(t.loop&&x>t.loop.a-38&&x<t.loop.a+t.loop.length)text=t.kind==='coil1'?'ПЕТЛЯ  1 / 2  ·  ДЕРЖИ ГАЗ':'ПЕТЛЯ  2 / 2';
   else if(t.kind==='wall'&&x<t.a-26){
     text=d.wallTime>.44?'ПРОЕЗД ПО СТЕНЕ  +35':'СТЕНА СПРАВА  ·  ВЫХОД ВЛЕВО'
   }else if(Math.abs(bend)>.22&&x<arcEnd&&rem<Math.max(26,v*1.35)){
     text=(bend<0?'◀  ВЛЕВО':'ВПРАВО  ▶')+(rem>1?'  ЧЕРЕЗ '+Math.ceil(rem)+' М':t.kind==='helix'?'  ·  '+Math.round(200+bed5(t,x))+' М':'');
     alert=rem<5
   }else if(caption)text=caption.toUpperCase();
   else if(d.free>.08)text='◀  САЛЬТО НАЗАД   ·   ВПЕРЁД  ▶';
   else if(t.kind==='loft'&&x<t.gate)text='СКВОЗЬ СТЕКЛО';
   else if(t.kind==='sign'&&x<t.gate)text='СКВОЗЬ ВЫВЕСКУ  ·  ПОЛНЫЙ ГАЗ';
   else if(t.kind==='catch'&&x<t.start+100)text='ПРИЗЕМЛЕНИЕ НА СКЛОН';
   else if(!t.link&&meters<70){
     text=meters<=0?'В ПОЛЁТЕ':(t.kind==='canyon'?'ОБРЫВ':t.kind==='launch'?'БОЛЬШОЙ ВЫЛЕТ':'FMX')+'  ·  '+meters+' М';
     if(meters>0&&speed<64){text='РАЗГОН  ·  '+meters+' М';alert=true}
     if(meters>0&&Math.abs(d.z)>6.18)text=d.z>0?'◀  ЛЕВЕЕ':'ПРАВЕЕ  ▶'
   }
   }
   if(!text)return;
   ctx.save();ctx.setTransform(DPR,0,0,DPR,0,0);
   const h=Math.max(18,Math.min(H*.052,32)),cx=W*.5,cy=H*.147;
   ctx.font='italic 900 '+(h*.57)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
   const w=ctx.measureText(text).width+h;
   ctx.fillStyle='rgba(11,16,25,.84)';ctx.fillRect(cx-w*.5,cy-h*.5,w,h);
   ctx.fillStyle=alert?'#ffac4d':'#6effea';ctx.fillRect(cx-w*.5,cy-h*.5,3,h);
   ctx.fillText(text,cx,cy);ctx.restore()
 }
 function render(a){
   if(!ready)return true;
   window.tcVista?.();
   const shot=window.tcReel?.shot,side=!window.tcHelmet.on()||!!shot;
   const x=bike.x/PX_PER_M,y=-bike.y/PX_PER_M,speed=bike.vx/PX_PER_M,vy=-bike.vy/PX_PER_M;
   const time=performance.now(),dt=Math.max(0,Math.min(.06,(time-previous)*.001));
   const reset=!!shot?.photo||side!==wasSide||Math.abs(x-lastX)>3||!previous||time-previous>400;
   previous=time;wasSide=side;
   const d=shot?.roof||plan.drive,z=d?.z||0;
   const turn=Math.tanh((d?.fork||0)*Math.max(2.6,Math.min(12,speed*.54)));
   const first=0;
   if(!frame||back!==first){
      release(frame);back=first;frame=verticalCity(T,plan,-55,plan.finish+35);city.add(frame)
   }
   const stunt=shot?.fmx||window.tcFMX?.pose,id=stunt?.id||0,u=stunt?.u||0,m=stunt?.v||0;
   const tick=Math.sin(u*Math.PI*2)*m;
   const roll=[0,.018,.058,-.04,.064,.155,.038,-.079,.065,-.12,.16,.015,-.18,.021,.04,-.082,.02,-.082,-.012,.066,-.04,.26,.044][id]*m;
   const shift=[0,0,.05,-.08,.13,.24,0,.12,-.11,.23,.25,0,-.22,.02,0,.12,0,-.03,.012,.04,-.02,.32,.01][id]*(id===5||id===9?tick:m);
   const rise=[0,.14,.19,.27,.38,.32,.63,.76,.37,.29,.23,.4,.21,.35,.53,.27,.39,.16,.51,.68,.21,.19,.53][id]*m;
   const drop=[0,.02,.05,.055,.09,.08,.18,.16,.11,.08,.076,.11,.064,.1,-.2,.095,-.04,.15,-.09,.26,.21,.14,.28][id]*m;
   const tile=plan.tiles.find(d=>x<(d.next||d.edge))||plan.tiles.at(-1);
   action(tile,x,z);lastX=x;
   const land=!tile.link&&tile.next&&x>=tile.edge-2.7&&x<tile.next;
   const smooth=(a,b,k)=>reset?b:a+(b-a)*(1-Math.exp(-dt*k));
   if(!reset&&wasAir&&a.contact)dip=.105;dip*=Math.exp(-12*dt);wasAir=!a.contact;
   follow=smooth(follow,y+(side?2.15:1.12)-dip,side?10:22);
   focus=smooth(focus,side?y+.58:0,11);
   const angle=Math.atan2(Math.sin(a.framePitch||0),Math.cos(a.framePitch||0));
   const slope=Math.max(-.48,Math.min(.48,angle));
   const flipPitch=!a.contact?angle*window.tcVert.band5((Math.abs(angle)-.33)/1.04):0;
   turned=smooth(turned,.068*turn,9);
   view.aspect=a.camera.aspect;
   const [X,Y,Z,azimuth,pitch]=window.tcMetroPoint(tile,x,y,z);
   const bearing=azimuth+(d?.yaw||0);
   const looping=pitch>0&&pitch<Math.PI*2;
   const shadowHeight=surface5(tile,Math.min(x,tile.edge));
   surfaceRoll=smooth(surfaceRoll,wall5(tile,x,z)[1],12);
   shade.visible=side&&!looping&&x<tile.edge-.06;
   if(shade.visible){
     const lift=Math.max(0,y-shadowHeight-.45);
     shade.material.opacity=.44/(1+lift*1.7);
     shade.position.set(X,Y-y+shadowHeight+.052,Z);
     shade.rotation.set(-Math.PI/2+surfaceRoll,-azimuth,0,'YXZ')
   }
   let look=Math.atan2(bed5(tile,x+12)-bed5(tile,x),12)*.62;
   if(tile.after&&!tile.link&&x>tile.a-5){
     const mix=Math.min(1,(x-tile.a+5)/(tile.w+4)),r=Math.max(0,(x-tile.edge)/(tile.next-tile.edge));
     const elevation=tile.level-y;
     look=mix*Math.atan2(elevation,Math.max(7,tile.site.length*(1-r)+6+Math.max(0,tile.edge-x)));
   }
   grade=smooth(grade,Math.max(-.8,Math.min(.46,look)),9);
   if(side){
     view.fov=50+Math.min(7,speed*.29)+2*m;
     const orbit=(shot?.angle?-.45:0)+.26*Math.sin(x*.094);
     // See the outside wall from the open side, leading the banking by
     // several bike lengths. Blend back only after clearing its last panel.
     const wallStage=plan.tiles.find(v=>v.kind==='wall'),blend=!wallStage?0:window.tcVert.band5((x-wallStage.start+57)/60)*window.tcVert.band5((wallStage.edge+45-x)/68);
     const film=window.tcLens||0;
      const arm=4.65+.51*m-turned*4+film*.75;
     const offset=(1-blend)*Math.min(arm,Math.max(1.15,7.8-z))-blend*Math.min(5.05+.49*m,Math.max(1.15,z+7.8));
     view.position.set(x-5.45+orbit-1.7*blend+film*1.16,follow+.91+blend*1.62+Math.min(.7,Math.max(0,vy*.11)),z+offset);
     view.lookAt(x+1.92-film*1.70,focus+.1*m+grade*4*(1-film)-.56*(1-Math.cos(flipPitch)),z+turned*2-(express?1.12*(1-window.tcVert.band5(x/65)):0));
   }else{
     const nose=Math.max(-.39,Math.min(.16,-.11+Math.sin(angle)*.21+vy*.012-(land?.08:0)));
     tilt=smooth(tilt,nose+grade*.67,11);
     view.fov=Math.min(77,Math.max(58,116/view.aspect))+Math.min(10,Math.abs(speed)*.57)+m*4;
     view.position.set(x+.04-.32*m,follow+rise,z+shift);
     view.lookAt(x+9,follow+rise+9*Math.tan(tilt-drop),z+.09*shift+9*turned);
     view.rotateZ((d?.bank||0)*.32+(id===5||id===9?roll*Math.sin(u*Math.PI*2):roll))
   }
   view.fov-=(side?9.8:6.2)*(window.tcLens||0);
   if(shot?.photo){
    const ph=shot.photo;view.fov=360/Math.PI*Math.atan(Math.tan(view.fov*Math.PI/360)/(ph.z||1));view.rotateY(-(ph.x||0)*.063);view.rotateX((ph.y||0)*.10)
   }
   view.updateProjectionMatrix();view.updateMatrixWorld(true);
   worldView.copy(view);
   spin.setFromAxisAngle(upAxis,-bearing);
   if(!side&&Math.abs(surfaceRoll)>.001)spin.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-surfaceRoll*.78));
   if(!side&&flipPitch)spin.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),flipPitch));
   if(looping&&!side)spin.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),pitch));
   worldView.position.sub(new T.Vector3(x,y,z)).applyQuaternion(spin).add(new T.Vector3(X,Y,Z));
   worldView.quaternion.premultiply(spin);worldView.far=1800;
   worldView.updateProjectionMatrix();worldView.updateMatrixWorld(true);
   if(sky){
     const h=2*940*Math.tan(view.fov*Math.PI/360),w=Math.max(view.aspect*h,h*4.7);
     sky.quaternion.copy(worldView.quaternion);sky.position.copy(worldView.position);sky.translateZ(-940);
     if(looping||flipPitch||sky.material.transparent){
       sky.material.transparent=true;
       sky.material.opacity=side?1:Math.max(0,1-2.6*(1-Math.cos(pitch+flipPitch)))
     }
     sky.scale.set(w,w/4.61,1);
     const map=sky.material.map;map.offset.x=.22+plan.index*.13+Math.sin(bearing)*.22+x*.0002+(side?.32:0);
     if(plan.index===9&&!plan.show)map.offset.y=(x<plan.finish*.36?1:x<plan.finish*.73?2:0)/3+.008;
   }
   const r=a.renderer;
   r.render(city,worldView);
   if(side){
     const old=r.autoClear,bg=a.scene.background,hide=[a.trackG,a.skyMesh,a.skyGroup,a.photoMesh].filter(v=>v?.visible);
     try{
       for(const o of hide)o.visible=false;
       a.scene.background=null;r.autoClear=false;
       
       view.position.z-=z;
       const bankAngle=-surfaceRoll+(d?.bank||0)*.72;
       if(Math.abs(bankAngle)>.001){
         const lean=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-bankAngle);
         const pivot=new T.Vector3(x,y-.48,0);
         view.position.sub(pivot).applyQuaternion(lean).add(pivot);view.quaternion.premultiply(lean)
       }
       if(looping){
         const inv=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),-pitch);
         const centre=new T.Vector3(x,y,0);
         view.position.sub(centre).applyQuaternion(inv).add(centre);view.quaternion.premultiply(inv)
       }
       view.position.x-=x;view.position.applyAxisAngle(new T.Vector3(0,1,0),(d?.yaw||0)*.04);view.position.x+=x;
       view.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),(d?.yaw||0)*.04));
       r.render(a.scene,view)
     }finally{
       for(const o of hide)o.visible=true;
       a.scene.background=bg;r.autoClear=old
     }
   }else{
     window.tcHelmet.dash(a,turn,Math.max(-1,Math.min(1,Math.sin(angle)*.64+.024*vy)));
   }
   window.tcWeather.camera(view,1,false);
   return true
 }
 return {plan,render,readSteering:read,drawSteering:routeHint,snapshot:()=>null,fmxCredit(){},get ready(){return ready},release(){closed=true;effects?.dispose();express?.dispose();clean();if(pieces84){pieces84.geometry.dispose();pieces84.material.dispose();pieces84.dispose?.()}fragments.dispose();pillar.dispose();plane.dispose();paneMat.dispose();frameMat.dispose();atlas.dispose();logo.dispose();shards.dispose()}}
}
function tuneRoof(p,express=false){
 if(p.roofGearing)return;
 if(p.axle4){p.ratios=p.ratios.map((r,i)=>r/[1.06,1.31,1.54,1.89][i]);p.engineTorque*=1.32;p.roofGearing=true;return}
 p.roofGearing=true;
 p.engineTorque*=1.76;p.springC*=1.23;p.tireC*=1.23;
 p.wheelieTorque*=.68;
 // Taller final reduction on the long roof run-ups. Leave torque curves and shift points alone.
 if(p.electric){p.maxWheelOmega*=express?4.25:3.02;p.wheelieTorque*=.33;}
 else p.ratios=(p.ratios||[1,.715,.555,.449]).map((r,i)=>r/[1.18,1.76,2.62,3.93][i]);
}
function stepDeck(step,track,s,p,plan,input){
 if(!plan.vertical)return standardStep(step,track,s,p,plan,input);
 const unit=.183*PX_PER_M/GD_S,x=s.x/unit;
 if(track.deckPlan!==plan){
   track.allFaces??=track.segs;
   track.segs=track.allFaces.filter(t=>!plan.kickers.some(k=>t.x0/unit>=k.edge-.001&&t.x1/unit<=k.next+.001));
   track.deckPlan=plan;tuneRoof(p,!!plan.express||!!plan.show)
 }
 const t=plan.tiles.find(k=>x<(k.next||k.edge))||plan.tiles.at(-1),d=plan.drive;
 const loop=t.loop,dt=p.dt;
 // Puddles increase rolling resistance on contact. An electric gate cuts
 // ignition briefly without rewriting the bike's speed or trajectory.
 const drag=p.dirtTrack?.rolling;
 const penalty=d?.penalty>0;
 if(penalty&&d.water&&p.dirtTrack)p.dirtTrack.rolling=(drag||0)+.23;
 const out=step(s.vx/unit>25.1&&input.gas?{...input,gas:false}:penalty&&!d.water?{...input,gas:false}:input);
 if(penalty&&d.water&&p.dirtTrack)p.dirtTrack.rolling=drag;
 if(d){
   if(s.onGround.some(Boolean)&&s.vx>25.15*unit){const drag=(s.vx-25.15*unit)*(1-Math.exp(-dt*1.48));s.vx-=drag;for(let i=0;i<2;i++)s.wvx[i]-=drag}
   if(d.rub){const q=Math.cos(d.rub*.78);s.vx*=q;for(let j=0;j<2;j++)s.wvx[j]*=q;d.rub=0}
   d.forward=s.vx/unit;d.bias=p.brakeBias;d.grip=p.dirtTrack?.mu||1;d.bodyY=s.y/unit
   if(plan.show){d.rot=s.w;d.penalty=Math.max(0,(d.penalty||0)-dt);}
   if(plan.express&&d.detour&&s.onGround.some(Boolean)&&s.vx>12*unit){const drag=(s.vx-12*unit)*(1-Math.exp(-dt*1.8));s.vx-=drag;for(let i=0;i<2;i++)s.wvx[i]-=drag}
 }
 const shift=(s.x-x*unit)*((d?.rate??1)-1);
 if(shift){s.x+=shift;for(let i=0;i<2;i++)s.wx[i]+=shift}
 if(loop&&x>=loop.a&&x<loop.a+loop.length){
    const phi=(x-loop.a)/loop.radius;
    const dv=-p.gravity*Math.sin(phi)*dt;
    s.vx+=dv;for(let j=0;j<2;j++)s.wvx[j]+=dv;
    if(s.vx<=0||s.vx*s.vx/loop.radius+p.gravity*Math.cos(phi)<0){
      s.cause='loop_speed';s.crashed=true;if(d)d.hit='loop_speed'
    }
 }
 const air=!s.onGround.some(Boolean);
 if(d){
   if(!air&&d.free>.34)d.soak=.22;
   d.free=air?(d.free||0)+dt:0;
   if(d.soak>0){
      d.soak-=dt;
      const rebound=Math.exp(-dt*18);
      if(s.vy>0)s.vy*=rebound;
      for(let i=0;i<2;i++)if(s.wvy[i]>0)s.wvy[i]*=rebound
   }
 }
 if(air&&!input.lean)s.w+=(-14*Math.sin(s.a)-4.8*s.w)*dt;
 // A wheel hitting the far wall below the ledge cannot be snapped onto it.
 if(!t.link&&x>t.edge-.25&&(s.y/unit<Math.min(t.y,t.level)-.82||
    s.wx[1]/unit>=t.next-p.wheelRadius*1.1&&s.wy[1]/unit<t.level+.025)){
    s.cause='missed_roof';s.crashed=true;if(d)d.hit='gap'
 }
 return out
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
// Each chapter has two named sections, with authored obstacle order.
const RIDGES=[
 ['Лесная почта|К мельнице|0214|530','Дровосеки|Прыжок через ручей|5317|460','Пожарный дозор|Скальный порог|7412|067','Воздушный мост|Окно в скале|3068|524','Золотая жила|Выход из шахты|8625|703','Камнерез|Пилорама|1714|836','Гнездо орла|Полёт в долину|3876|239','Путь спасателей|Обход завала|9127|450','Линия связи|Последний маяк|4729|168','Обрыв троса|Чистое небо|6948|273'],
 ['Караван|Гребень дюны|2150|834','След паводка|Глиняная плотина|5226|317','Ледокол|Полярная станция|7018|456','Заброшенный прииск|Насосная|8443|920','Маяки каравана|Дорога факелов|9731|068','Вершины плато|Прыжок веры|4486|307','Белый шквал|Уход от лавины|3957|281','Топь|На сваях|1630|594','Световая волна|Чёрная река|0792|376','Ветряная ферма|Второе дыхание|6398|702'],
 ['Полярная ночь|Утренний поезд|7496|853','Горячий воздух|Город-призрак|3128|475','Ледяные разломы|Синий лёд|8460|197','Сломанная гать|Зелёный коридор|1017|983','Хвост скорпиона|Ядовитый зуб|5289|416','Радиомолчание|Солнечный диск|9237|860','Ледяные башни|Красная зона|4878|165','Ущелье грома|Оползневая волна|6732|940','Раскалённый карьер|Доменная печь|8591|402','Предел высоты|Последняя орбита|9786|397'],
 ['В обход пробки|Вышки связи|024163|5742','Доставка к закату|Вдоль акведука|156820|3748','Медный рудник|Цепь конвейеров|825469|2701','Рыбацкий посёлок|Побег по льду|537298|0164','Портовый кран|Сухой док|381764|9357','Путь паломника|Колокольня|246859|4713','Смена караула|Горный радар|967421|6348','Сигналы трассы|Высокое напряжение|619705|4829','Погоня за светом|Обгон экспресса|782356|1946','Над облаками|Крыша мира|493687|2698']
];
// Height knots in metres. Level approaches isolate adjacent obstacle families.
const ROCK_LINES=[
 [0,0,1,2.5,2,0,1.2,3.6,2,0,0],
 [0,1.8,0,2.4,0,3.1,0,2.2,0,1.6,0],
 [0,-1,-4,-7,-8,-7,-4,-1,1.4,0,0],
 [0,-1,-1,0,3.9,1,-2,-3,-2,0,0],
 [0,2,5,7,7,7,7,5,2,0,0],
 [0,-3,-5,-5,-3,0,2.9,3,1.6,0,0],
 [0,0,2.7,0,-2,-1,2.6,.5,-1,0,0],
 [0,3,3,5.8,5.8,8,8,5,2,0,0],
 [0,0,1,4.5,2,-1,-4,-5,-3,-1,0],
 [0,-2,-5,-5,-3,1,5,6,4,1,0]
];
function ridgeCourse(p,old,B,end,finish){
 // Each line follows the two named passes in RIDGES. A letter selects the
 // challenge; the number is the signed elevation of its lip, shelf or trap.
 // S speed, J jump, A aerial gate, G ground, D double, H hang, F FMX, L land.
 const book=[
  [ // Forest
   'S-5 J1 G5 A2 | L-2 J3 S-6',
   'J0 S-6 D2 G7 | S-7 A0 L1',
   'G7 J4 S-8 H1 | J-2 A4 L0',
   'A3 S-6 H1 L4 | S-6 A2 G6',
   'L2 S-9 J-3 H0 | G5 S-7 A4',
   'D-2 G7 J1 L3 | H0 F2 S-8',
   'A5 G8 H3 F1 | S-9 A-2 L0',
   'S-7 D-1 G6 L2 | H1 J-3 S-7',
   'G7 L4 S-6 F1 | D-2 A2 H4',
   'S-9 F-1 G5 H3 | A1 D2 F3'
  ],
  [ // Dunes, ice, bog
   'S-8 D0 H3 J-2 | L2 A5 G6',
   'H1 S-10 J-4 F0 | A3 D1 L-1',
   'G8 S-7 D0 A3 | L3 H-2 F2',
   'A4 L-1 G5 S-9 | F-3 J1 S-7',
   'S-8 G6 A2 D0 | J-2 F1 H4',
   'G9 L5 H2 F-1 | A4 S-9 L0',
   'A5 S-10 H-3 D1 | S-9 F0 J3',
   'D-3 L0 A2 S-8 | H-2 F1 G6',
   'J1 G7 F4 S-10 | A1 L-3 D0',
   'F2 H-1 S-8 A4 | L4 S-9 F-2'
  ],
  [ // Fractures, quarry, orbit
   'L5 G8 S-9 F-2 | A4 H1 D0',
   'H4 D-1 S-8 A2 | G7 L4 F2',
   'A4 G6 F2 S-9 | D-3 H1 L4',
   'D1 J-2 D0 G7 | S-9 A1 F3',
   'H-2 S-10 A3 F5 | L2 D0 A5',
   'S-8 J-3 H2 G8 | F4 A1 S-10',
   'G9 A5 L-2 F3 | D1 H-3 F2',
   'D-2 F2 H-1 S-10 | S-9 G7 J3',
   'A2 H-3 S-9 D0 | G6 F3 A1',
   'S-10 L2 F4 H5 | A4 S-9 F5'
  ],
  [ // Long approaches and express routes
   'S-6 J0 G8 D1 A4 F-1 | H2 L5 G8 S-7',
   'D0 H-2 A4 F2 S-10 J-3 | A2 L5 G7 F2',
   'H2 S-11 D-3 L3 F1 A4 | S-9 G8 J1 D-1',
   'J-2 A2 L4 S-10 F-2 H3 | S-8 D0 F3 G8',
   'A5 F2 D-1 G9 L3 H0 | S-10 J-2 H3 L5',
   'S-9 G7 A4 F3 H-2 L5 | G9 L3 D1 A5',
   'S-10 F-2 G9 L3 A5 D-1 | F4 A2 G8 H0',
   'D1 L3 F-1 G9 J3 H-3 | G8 A5 S-10 F3',
   'G9 A4 S-11 H-3 L2 F5 | D-2 S-10 G7 F2',
   'L5 S-11 A5 F4 H0 G10 | S-10 D1 F3 H5'
  ]
 ];
 const rec=RIDGES[p.season-1][p.index].split('|'),long=p.season===4;
 const draft=book[p.season-1][p.index].split(' | ');
 const legs=[[old,B],[end,finish]].map(([a,b],j)=>{
  const order=rec[2+j],pad=long?62:31,L=(b-a-2*pad)/order.length;
  const codes=draft[j].split(' ');
  const zones=[...order].map((id,i)=>{
   const k=+id,start=a+pad+i*L,stop=start+L,style=(p.index*3+p.season+i+j*2)%6;
   const goal='SJAGDHFL'.indexOf(codes[i][0]),h=+codes[i].slice(1);
   const v=[],pin=(x,y)=>v.push([x,y]);
   const middle=j&&!long&&i===1;
   // Preserve a level recovery strip across the 52% checkpoint.
   const cp=Math.round((b-a)*.52)+a-start;
   const offset=[.43,.38,.54,.46,.47,.51,.41,.56,.42,.5][k];
   const snap=x=>Math.round(start+x)-start;
   let lip=snap(middle?.29*L:offset*L),mark,target;
   const depth=[5,4,8,6,5,7,6,4,8,7][k];
   const power=.93+.025*p.season+.012*p.index;
   pin(0,0);
   const afterStop=long&&j&&i===2;
   if(afterStop)pin(cp+5,0);
   // Curved takeoff, last three metres straight. After the lip use a
   // descending catch slope long enough for both the stock and tuned bikes.
   function jump(x,y,tall,small=false){
    const rise=(small?2.05:tall?3.12:2.51)*power;
    const run=small?9:tall?12:10,drop=small?4.5:tall?7.6:5.9;
    pin(x-run-3,y-rise);pin(x-run,y-rise);
    pin(x-run*.56,y-.74*rise);pin(x-3,y-1.57*rise*3/run);
    pin(x,y);pin(x+3,y-.74);pin(x+12,y-drop*.62);
    pin(x+(small?20:24),y-drop);
   }
   // Different entries: benches, reed beds, scree chutes and split ridges.
   function approach(span,level){
    if(afterStop||span<50)return;
    const crown=Math.min(span*.082,Math.max(0,level+depth),Math.max(0,level+(span*.52-15)*.33));
    if(span>68&&k===1){
     pin(span*.18,2);pin(span*.37,-1.4);pin(span*.58,crown);
    }else if(span>72&&(k===4||k===7)){
     pin(span*.25,crown*.8);pin(span*.54,crown*.8);pin(span*.7,crown);
    }else if(span>75&&(k===6||k===3)){
     pin(span*.18,-1.7);pin(span*.47,crown);pin(span*.59,crown*.97);
    }else if(span>34)pin(span*(k===2?.34:.48),crown);
   }
   if(goal===0){
    lip=snap((middle?.42:.41+.015*(k%4))*L);
    approach(lip,h+7);
    pin(lip-6,h+.63);pin(lip,h);
    mark=lip-2;target=6.1+.4*p.season+.095*p.index;
    // Carry the trap speed into a second launch on the exit.
    if(middle){
     pin(cp-6,h);pin(cp+6,h);
     jump(snap(cp+24),h*.43,false,true);
    }else jump(lip+22,h*.52,false);
   }else if(goal===3){
    mark=snap((middle?.56:offset+.06)*L);
    const width=Math.min(23,L*.12);
    if(!afterStop&&(k===7||k===4)){
     pin((mark-width)*.5,h*.63);pin((mark-width)*.71,h*.63);
    }else if(!afterStop&&(k===0||k===2))pin((mark-width)*.41,-3);
    pin(mark-width,h);pin(mark+width,h);
   }else if(goal===4){
    const first=snap(L*(middle?.25:.26+.012*(k%4)));
    const second=snap(L*(middle?.735:.61+.013*(k%5)));
    approach(first,h-2);
    jump(first,h,false,true);
    if(middle){pin(cp-5,h-4.5);pin(cp+4,h-4.5)}
    jump(second,h+(k%2?1:-1),false,true);
    mark=Math.min(L-22,second+27);
   }else{
    approach(lip,h-2);
    jump(lip,h,goal===5||goal===6);
    mark=lip+(goal===2?3:goal===1?11:goal===7?29:33);
    if(goal===5)target=[0,.6,.7,.8,.9][p.season];
    if(middle){
     const floor=v.at(-1)[1];
     pin(cp-6,floor);pin(cp+6,floor);
    }
   }
   const [x,y]=v.at(-1),room=L-x-6;
   // The last feature is selected by the original terrain family. Reserve
   // clear space on either side of every boundary for the respawn wheels.
   if(room>=87&&(k===1||k===6||k===3||k===9)){
    jump(snap(x+room*.49),k===3?3:k===9?1:0,k===9);
   }else if(room>48){
    const crest=[2,3,-4,2,5,-2,2,6,-3,4][k];
    pin(x+room*.49,Math.min(crest,y+room*.174));
    if(k===4||k===7)pin(x+room*.64,Math.min(crest,y+room*.174));
   }
   pin(L-5,0);pin(L,0);
   // Monotone Hermite tangents on uneven knots. The launch is a real
   // one-sided lip in the metre grid, so keep its final chord straight.
   const grade=i=>(v[i+1][1]-v[i][1])/(v[i+1][0]-v[i][0]);
   for(let n=0;n<v.length;n++){
    const l=n?grade(n-1):0,r=n+1<v.length?grade(n):0;
    v[n][2]=l*r>0?2*l*r/(l+r):0;
   }
   return {start,stop,mark:start+mark,i,style,k,goal,target,profile:v}
  });
  return {title:rec[j],a,b,pad,L,zones}
 });
 p.ridges=legs;
 return function(t,len,j){
  const leg=legs[j],z=leg.zones[Math.floor((t-leg.pad)/leg.L)];
  if(!z)return 0;
  const x=leg.a+t-z.start,v=z.profile;
  let n=1;
  while(n<v.length-1&&v[n][0]<x)n++;
  const [a,h,l]=v[n-1],[b,y,r]=v[n],w=b-a,u=(x-a)/w;
  if(w===3&&y>h)return h+(y-h)*u;
  return h+(y-h)*u*u*(3-2*u)+w*u*(1-u)*((1-u)*l-u*r)
 }
}


// Mountain stories. Each row is one itinerary; the slash separates the two passes.
// Names deliberately do not depend on the challenge profiles or medal order.
function storyArt98(p,act,z,box,beam,moving,ground){
 const routes=[
  'mail kite lodge van / water mill bridge',
  'fir logs crane saw / falls bridge water',
  'tower fire heli tank / arch cliff eagle',
  'bridge lift plane kite / cliff arch falls',
  'shaft ore belt cart / tunnel drill lamps',
  'cliff drill crane slab / logs saw lodge',
  'fir nest eagle cliff / glider falls kite',
  'medic heli camp tower / slide drill crane',
  'relay dish lift mast / beacon tower light',
  'mast lift broken heli / glider plane balloon',

  'tents camel well rugs / dune kite camel',
  'flood bridge reeds mud / dam water falls',
  'ice ship buoy sail / polar dish mast',
  'cart shaft ruins ore / pump tank well',
  'camel lamps tents beacon / arch fire torch',
  'dune spire eagle cliff / arch glider falls',
  'polar gust fir ice / slide heli gust',
  'mud reeds frogs flood / stilt bridge boat',
  'neon pulse dish laser / buoy boat neon',
  'wind gust kite rotor / glider wind plane',

  'aurora polar mast lights / tunnel train bridge',
  'balloon dune well kite / saloon ruins ghost',
  'ice crevasse falls slide / spire ice aurora',
  'stilt broken flood bridge / reeds fir frogs',
  'dune tents scorpion spire / ruins tooth scorpion',
  'ruins mast dish relay / solar disc mirror',
  'crevasse spire ice polar / lights flare heli',
  'cliff storm falls arch / slide flood storm',
  'drill slab ore belt / tank forge fire',
  'lift glider balloon relay / dish rocket orbit',

  'traffic van sign car bridge traffic / mast relay dish tower',
  'mail van bridge car lodge balloon / arch aqueduct water falls',
  'shaft drill slab cart crane ore / belt forge crane belt',
  'boat stilt nets buoy sail lodge / ice sled crevasse ship',
  'buoy crane cargo ship nets crane / dock tank pump cargo',
  'lamps shrine arch torch bridge shrine / spire bell lodge lights',
  'gate car tower heli gate medic / dish relay mast radar',
  'sign lights pulse neon van sign / relay power storm power',
  'beacon laser tunnel train light pulse / bridge express sign train',
  'balloon lift aurora glider spire plane / summit eagle orbit summit'
 ];
 const level=(p.season-1)*10+p.index;
 const kind=routes[level].split(' / ')[act].split(' ')[z.i];
 const {sin,cos,PI}=Math, sides=[-1,1], seed=level*37+act*17+z.i*7;
 const ink=0x20313f,dark=0x142434,iron=0x556673,tin=0x9facb2,white=0xfff2d3,
 sky=0x89dbdd,glass=0x386477,blue=0x317698,snow=0xe6f7ff,ice=0x8bcedf,
 rust=0x994636,red=0xe6462e,fire=0xff8d29,gold=0xffcc57,lit=0xfff4a1,
 wood=0x734539,oak=0xb77542,sand=0xe4ad66,stone=0x847570,leaf=0x327268,
 paint=[red,0x369fa1,gold,0xfa6738,0xdb4256,0x6099be][seed%6];
 // All layers are at least four metres behind the riding plane.
 const b=(x,y,w,h,c,a=0,d=1,q=-8)=>box(x,y,w,h,d,c,a,q);
 const r=(x,y,X,Y,t,c,q=-8)=>beam(x,y,X,Y,t,c,q);
 const G=x=>ground(z.mark+x)-ground(z.mark);
 const post=(x,y,w,c,q=-8,base=Math.min(G(x)-2,-4))=>b(x,(y+base)/2,w,y-base,c,0,w,q);
 const pivot=(x,y,ang,draw)=>moving(t=>[0,0,ang(t),x,y],draw);
 const sway=(dx,dy,s,draw,phase=seed)=>moving(t=>[dx*sin(t*s+phase),dy*cos(t*s+phase),0],draw);
 function disk(x,y,a,c,q=-7,d=.14){
  for(let j=0;j<3;j++)b(x,y,1.94*a,.86*a,c,j*PI/3,d,q)
 }
 function rim(x,y,a,c,q=-7,n=12){
  for(let i=0;i<n;i++){
   const f=i*2*PI/n;b(x+a*cos(f),y+a*sin(f),a*2*Math.tan(PI/n)+.05,.09+a*.043,c,f+PI/2,.24,q)
  }
 }
 function cross(x,y,c=white,q=-6.6){
  b(x,y,.3,.98,c,0,.1,q);b(x,y,.98,.3,c,0,.1,q)
 }
 function flag(x,y,c=red){
  b(x,y-1.1,.085,2.55,tin,0,.09,-7);
  pivot(x,y,t=>.12*sin(t*6+seed),()=>{
   b(x+.6,y-.34,1.23,.7,c,0,.11,-7);
   b(x+1.43,y-.28,.51,.55,c,.22,.09,-7);
   b(x+.33,y-.34,.11,.67,white,0,.06,-6.9)
  })
 }
 function puffs(x,y,c,dx=1,q=-9){
  for(let j=0;j<3;j++){
   const phase=j/3;
   moving(t=>{const u=(t*.39+phase)%1;return [dx*(u*2+.22*sin(u*9)),u*2.6,.7*u,x,y]},()=>{
    b(x,y,.59,.48,c,.32,.57,q);b(x+.26,y+.09,.43,.46,c,.76,.5,q)
   })
  }
 }
 function deck(y=1,c=iron){
  b(0,y,24,.38,c,0,2,-8.5);
  b(0,y+.22,24,.08,tin,0,2.1,-8.5);
  for(let x=-10;x<11;x+=4){
   post(x,y,.44,c);
   for(const s of sides)r(x,y-1.8,x+1.9*s,y,.2,c)
  }
 }
 function hut(x,y,w,c,roof){
  b(x,y-2,w,4,c,0,2.8,-9);
  b(x,y-.15,w+.38,.25,ink,0,3,-9);
  for(const s of sides)b(x+s*w*.245,y+w*.102,w*.61,.29,roof,-s*.39,3.3,-9);
  for(let i=-2;i<=2;i++){
   b(x+i*w*.17,y-1.07,w*.122,1.14,ink,0,.18,-7.54);
   b(x+i*w*.17,y-1,w*.093,.8,i%3?lit:sky,0,.1,-7.42)
  }
 }
 function rock(x,h,w,c,top,q=-10){
  b(x,h*.5-3,w,h+6,c,0,3,q);
  b(x,h-.12,w*1.03,.42,top,0,3.2,q);
  for(let j=-1;j<=1;j++)b(x+j*w*.29,h-2.68+j*.39,w*.19,4.3-j*.69,j===0?iron:c,-.065*j,.27,q+1.54)
 }
 function fly(x,h,scale=1){
  sway(3.8,.72,1.1,()=>{
   for(const s of sides){
    r(x,h,x+s*1.05*scale,h+.49*scale,.21*scale,ink);
    r(x+s*scale,h+.49*scale,x+s*2.12*scale,h+.27*scale,.13*scale,ink)
   }
   b(x,h,.38*scale,.56*scale,wood,0,.9);
   b(x+.09,h+.18,.31*scale,.29*scale,white,0,1)
  },seed+x)
 }
 function cable(y,slope=.09){
  for(const s of sides)r(-14,y-slope*14,14,y+slope*14,.077,ink,-8+s*1.1);
  post(-5,y-5*slope,.45,iron);
  b(-5,y-5*slope-.08,1.4,.31,ink,0,3)
 }
 function truss(x,h,w=1.4,c=iron){
  for(const s of sides){
   r(x-w*s,-5,x-w*s*.38,h,.23,c);
   for(let i=0;i<4;i++)r(x-s*w*(1-.15*i),i*h/4,x+s*w*(.85-.15*i),(i+1)*h/4,.117,c)
  }
 }
 function drops(x,y,c=ice,q=-7){
  for(let j=0;j<(kind==='storm'?2:3);j++){
   moving(t=>[0,-((t*5.5+j)%3),0],()=>{
    for(let i=-1;i<=1;i++)b(x+.51*i,y+.2*sin(i*3+j),.097,.49+(i+1)*.22,c,.07,.1,q)
   })
  }
 }
 function wheels(x,y,w,q=-6.85){
  for(const s of sides){
   if(kind==='traffic'){
    for(const a of [0,PI/4])b(x+s*w,y,.83,.83,dark,a,.14,q)
   }else disk(x+s*w,y,.49,dark,q);
   b(x+s*w,y,.4,.4,tin,.54,.08,q+.13)
  }
 }
 switch(kind){
 case 'mail':case 'lodge':case 'stilt':case 'saloon':case 'medic':case 'polar':case 'ghost':{
  const pole=kind==='polar', old=kind==='ghost'||kind==='saloon', high=kind==='stilt';
  const y=high?6.1:old?4.7:3.8;
  for(let x=-3;x<4;x+=1.5)post(x,y-3.9,.35,old?wood:iron);
  hut(0,y,7,old?oak:pole?red:kind==='medic'?white:wood,pole?snow:old?wood:paint);
  b(0,y-3.94,8,.27,oak,0,4,-8.7);
  if(kind==='medic'){b(0,y-.9,1.54,1.6,red,0,.2,-7.2);cross(0,y-.9)}
  else if(kind==='mail'){
   b(0,y+.35,2.28,1.32,white,0,.14,-7.1);
   for(const s of sides)r(0,y+.06,1.09*s,y+.93,.093,red,-6.97);
   for(let i=0;i<3;i++){post(-5-i,1.76,.1,wood);b(-5-i,1.78,.82,.56,i%2?blue:red)}
  }else if(old){
   b(0,y+.56,4.56,1.74,wood,0,.3,-7);
   for(let j=-2;j<=2;j++)b(.75*j,y+.56,.45,.45,gold,.785,.12,-6.8);
   for(const s of sides)r(1.94*s,-2,2.9*s,y,.22,ink,-6.83)
  }else flag(-1,y+2.44,pole?red:gold);
  if(kind==='ghost'){
   sway(6,.12,1.35,()=>{rim(0,1.12,.72,oak,-6);b(0,1.12,1,.27,oak,.42,.29,-6)})
  }else{b(2.07,y+.83,.51,2.33,iron);puffs(2.07,y+2.19,pole?ice:tin)}
  break
 }
 case 'water':case 'mill':case 'saw':{
  const saw=kind==='saw',x=-1.9,y=2.71,R=saw?1.93:2.78;
  hut(3,4.57,6.6,wood,saw?iron:red);
  if(!saw){
   for(let j=0;j<3;j++)b(0,j*.25-1,18,.33,[blue,glass,sky][j],0,2);
   rim(x,y,R,wood);rim(x,y,R-.47,oak)
  }else{
   b(0,1.97,14,.34,ink);disk(x,y,R,tin)
  }
  pivot(x,y,t=>t*(saw?-4.7:.87),()=>{
   for(let j=0;j<12;j++){
    const a=j*PI/6;
    b(x+R*cos(a),y+R*sin(a),saw?.48:.75,saw?.34:.3,saw?snow:oak,a+.47,.6,-6.8);
    if(j<6)b(x,y,R*1.94,.15,saw?iron:wood,a,.22,-6.8)
   }
  });
  disk(x,y,.44,ink,-6.4);disk(x,y,.22,gold,-6.27);
  if(saw)b(2.75,2.27,7,.58,oak,0,.75,-5.7);
  if(kind==='water'){
   b(-5,1.94,1.48,6.72,blue);
   for(let j=0;j<5;j++)b(-5.47+j*.23,2.1+.5*sin(j),.12,4.27-.43*j,ice,0,.16,-7.35)
  }
  break
 }
 case 'fir':case 'logs':case 'nest':{
  for(const x of [-6,-3,2,5,8]){
   const y=4.6+2*cos(x+seed);post(x,y,.42,wood);
   for(let i=0;i<3;i++)for(const s of sides)b(x+s*(.47-.098*i),y-2+i*.95,2.3-.37*i,.72,i%2?leaf:glass,s*-.86,1.4,-8)
  }
  if(kind==='nest'){
   post(0,4.7,.68,wood);for(let i=-3;i<=3;i++)b(i*.3,4.72+.06*i*i,1.66,.32,oak,.23*i);
   fly(0,6.63)
  }else if(kind==='logs'){
   for(let i=0;i<4;i++)for(let j=0;j<=3-i;j++)disk((j+i*.5)*1.11-2.1,.51+i*1.02,.56,j%2?sand:oak,-6.9,1.75);
   pivot(5,0,t=>.64+.49*sin(t*1.47),()=>{b(5,3,.51,6,oak,0,.46,-5.35);b(5,5.43,2,.45,leaf,.42,.58,-5.36)})
  }else fly(-1,5.3,.7);
  break
 }
 case 'tower':case 'gate':case 'beacon':case 'light':{
  const sea=kind==='light'||kind==='beacon';
  if(sea)for(let i=0;i<6;i++)b(0,i*1.19-.97,3.17-.22*i,1.23,i%2?red:white,0,2);
  else truss(0,5.4,2.02,wood);
  b(0,5.39,4.31,.28,ink,0,3.36);
  b(0,6.18,3.12,1.41,glass,0,2.6);
  for(let i=-2;i<=2;i++)b(.58*i,6.26,.46,.82,sea?gold:sky,0,.17,-6.65);
  b(0,7.04,3.95,.32,red,0,3);
  sway(1.08,0,3,()=>b(0,6.25,.76,.9,lit,0,.13,-6.45));
  if(kind==='gate'){
   post(4,2,.31,ink);
   pivot(4,2,t=>.7+.65*sin(t*2),()=>{for(let i=0;i<8;i++)b(4+i*.65,2,.66,.22,i%2?red:white)})
  }else flag(0,9.06,red);
  break
 }
 case 'heli':{
  const flight=t=>[4.35*sin(t*.94),.52*sin(t*2.5),-.084*cos(t*.94),0,5.46];
  moving(flight,()=>{
   b(0,5.46,3.56,1.69,red,0,1.44);b(1.56,5.58,1.11,1.45,glass,-.49,1.34);
   b(.83,5.84,.93,.79,sky,0,.12,-7.2);cross(-.59,5.51,white,-7.17);
   b(-3.01,5.81,3.82,.44,red,-.16);b(-4.84,6.37,.53,1.7,white,.41);
   b(-.17,6.55,.26,1.08,ink);b(-.17,7.07,8.67,.11,ink);
   b(.12,3.98,3.9,.14,ink);for(const s of sides)r(s*.89,4.86,s*1.13,4,.14,ink);
   r(1.97,3.98,2.3,4.27,.12,ink);b(1.68,4.98,.48,.17,lit,-.42)
  });
  moving(t=>{
   const [dx,dy,a]=flight(t);
   return [dx-4.8*(cos(a)-1)-.81*sin(a),dy-4.8*sin(a)+.81*(cos(a)-1),t*13,-4.8,6.27]
  },()=>{
   b(-4.8,6.27,1.58,.16,ink,0,.15,-7.32);b(-4.8,6.27,1.58,.16,ink,PI/2,.15,-7.32)
  });
  truss(-6,2.8);b(-6,2.9,5,.27,iron,0,4);b(-6,3.13,4,.15,white);
  break
 }
 case 'plane':case 'glider':case 'kite':case 'balloon':case 'eagle':{
  if(kind==='balloon'){
   sway(2,.84,1,()=>{
    for(let j=-3;j<=3;j++)b(j*.83,6.3,.9,5.66-j*j*.37,j%2?paint:white,0,4.62-.32*j*j);
    for(const s of sides){r(s*2.08,4.9,s*.66,3.06,.56,paint);r(s*.66,3.1,s*.48,1.76,.08,ink)}
    b(0,1.67,1.43,.93,oak);b(0,2.74,.23,.61,fire)
   });
  }else if(kind==='kite'){
   post(-5,1.82,.1,wood);
   pivot(-5,1.82,t=>.086*sin(t*2),()=>{
    r(-5,1.82,1,5.2,.047,ink);b(1.54,5.64,2.47,2.46,paint,.78,.13);
    b(1.54,5.64,.16,3.45,white);b(1.54,5.64,3.44,.15,white);
    for(let j=0;j<6;j++)b(1.56+.65*j,3.86+.36*sin(j*1.6),.58,.34,j%2?gold:red,.48*cos(j*1.6))
   });fly(5,6,.56)
  }else if(kind==='eagle'){
   fly(0,5.11,1.32);fly(-4.31,6.7,.61);fly(4.41,4.64,.54);
   rock(-7,3.34,3.87,stone,sand)
  }else{
   moving(t=>[5*sin(t*.88),.86*sin(1.85*t),.15*cos(1.85*t),0,5],()=>{
    if(kind==='plane'){
     b(0,5,6.1,1.06,white);b(-2.98,5.83,1.16,2.12,red,.39);b(.71,5.7,2.07,.74,glass);
     b(0,4.93,6.2,.21,red,0,1.1);b(-.58,4.84,2.83,.26,tin,.38,6,-8);
     b(3.21,5,.14,3.3,ink);b(3.3,5,.51,.51,gold,.78)
    }else{
     for(const s of sides){b(s*1.96,5.47,4.3,.58,s>0?red:gold,-.24*s,3);r(s*2.8,5.4,0,3.48,.063,ink)}
     b(-.24,3.43,1.91,.37,ink,.12);b(.75,3.71,.46,.49,white,.23)
    }
   });fly(-4,3.2,.47)
  }
  break
 }
 case 'bridge':case 'broken':case 'lift':case 'aqueduct':case 'arch':case 'tunnel':{
  if(kind==='lift'||kind==='broken'){
   cable(7.1);
   for(const s of sides){
    const bad=kind==='broken'&&s===1;
    if(bad)r(-5,6.66,2,3,.13,ink,-6.9);
    moving(t=>{const u=(bad?0:6*s*sin(.67*t+seed));return [u,u*.09,(bad?-.52:0)+.09*sin(t*3),bad?2:0,bad?3:7.1]},()=>{
     const x=bad?2:0,y=bad?3:7.1,q=-8+1.1*s;
     b(x,y-.85,.11,1.7,ink,0,.11,q);
     b(x,y-2.1,2.49,1.8,s===1?red:gold,0,1.53,q);
     for(let j=-1;j<=1;j++)b(x+j*.76,y-1.92,.64,.8,glass,0,1.59,q)
    })
   }
  }else if(kind==='bridge'){
   deck(2.51,wood);
   for(const s of sides){
    post(7*s,7,.39,ink);
    for(let i=0;i<7;i++){
     const y=j=>3+.08*j*j;r(i*s,y(i),(i+1)*s,y(i+1),.13,ink);r(i*s,2.5,i*s,y(i),.066,iron)
    }
   }
   flag(7,8.56,paint)
  }else{
   const aqua=kind==='aqueduct',tunnel=kind==='tunnel';
   for(const X of aqua?[-7,0,7]:[0]){
    for(const s of sides)post(X+3.28*s,2.5,.96,stone);
    for(let i=0;i<11;i++){
     const a=(i+.5)*PI/11;b(X+3.28*cos(a),2.5+3.28*sin(a),.94,1.14,i%2?stone:sand,a+PI/2,2)
    }
   }
   if(aqua){b(0,6.42,22,.6,stone);b(0,6.86,22,.32,sky);drops(-10,6.65)}
   else if(tunnel){
    rock(0,6.8,13,stone,tin,-11);
    disk(0,2.24,3.36,dark,-9.25);b(0,.53,6.66,4,dark,0,.22,-9.25);
    sway(1,.18,2,()=>{for(const s of sides)b(s*.86,1.7,.47,.28,lit)})
   }else fly(1,6.58,.71)
  }
  break
 }
 case 'falls':case 'flood':case 'dam':case 'crevasse':case 'ice':case 'cliff':case 'slide':case 'spire':case 'summit':case 'dune':{
  const cold=['crevasse','ice','slide','summit'].includes(kind)||kind==='spire'&&[22,26,39].includes(level);
  const dry=kind==='dune'||level===24;
  for(let i=-3;i<=3;i++){
   const h=4.21+2.3*sin(i*1.52+seed)+(kind==='slide'?-i*.86:0);
   rock(i*2.8,h,2.84,cold?i%2?ice:blue:dry?oak:stone,cold?snow:dry?gold:sand,-11);
   if(cold||kind==='spire')b(i*2.8,h,1.64,2.85,cold?ice:sand,.46,1.34,-10)
  }
  if(['falls','dam','flood'].includes(kind)){
   if(kind==='dam')b(0,1.5,19,8.7,iron);
   for(const s of sides){
    b(s*1.22,1.3,2.53,9,blue,0,.65,-7.5);
    b(s*1.71,1.3,.76,8.92,sky);
    drops(1.26*s,5.5,snow,-6.9);
    b(s*1.39,5.78,3,.44,ice,0,.91,-7.49)
   }
   b(0,.12,17,1.48,glass,0,1.28,-6);
   for(let i=-5;i<=5;i++)b(i*1.52,.86,.98,.14,ice,0,.15,-5.24)
  }else if(kind==='slide'||kind==='crevasse'){
   for(let j=0;j<4;j++)moving(t=>{
    const u=(t*.49+j/4)%1;return [u*13,-6.8*u,5*u,-6,6]
   },()=>{disk(-6,6,.81,j%2?tin:snow);b(-7,6.25,.48,.45,ice,.5)})
  }else if(kind==='summit'){
   const h=4.21+2.3*sin(seed);
   b(0,h+1.31,.14,3.09,ink);flag(0,h+2.87,red);fly(-4,6,.76)
  }else fly(0,6.18,dry?.74:1);
  break
 }
 case 'shaft':case 'ore':case 'crane':case 'cargo':case 'dock':case 'slab':case 'belt':case 'cart':case 'drill':{
  const cargo=kind==='cargo'||kind==='dock',c=cargo?red:gold;
  if(['shaft','crane','cargo','dock','slab'].includes(kind)){
   truss(-3,6.36,1.56,c);b(-1,6.56,13,.53,c);
   b(-5.86,5.82,2.42,1.25,iron);b(-2.93,5.89,2.22,1.36,c);
   b(-2.64,5.94,1.31,.78,glass,0,.13,-7.43);
   for(const x of [-7,5])r(-3,8.65,x,6.76,.096,ink);
   r(-3,6.7,-3,8.65,.25,c);
   if(cargo)for(let i=0;i<3;i++)b(-6+i*2,1+i%2,3.5,1.72,[red,blue,leaf][i],0,2,-10);
   sway(2.51,0,1.18,()=>{
    b(2,6.51,1.26,.83,ink);r(2,6.36,2,4,.085,ink);
    for(const s of sides)r(2,4,2+1.66*s,3,.08,ink);
    b(2,2.28,4.21,1.58,cargo?blue:kind==='slab'?stone:rust);
    for(let i=-4;i<=4;i++)b(2+i*.44,2.28,.13,1.39,cargo?sky:kind==='slab'?tin:oak,0,.12,-7.43)
   })
  }else if(kind==='drill'){
   deck();b(-3,2.21,5.88,1.71,gold);b(-3,3.61,2.7,1.6,glass);
   r(-1,2.21,3,6,.61,iron);
   sway(0,.53,9,()=>{
    b(3,3.89,1.09,4.2,gold);b(3,1.61,.42,1.31,ink);
    for(let i=0;i<6;i++)b(3,2.17+.52*i,1.16,.22,iron,-.27,1.08)
   })
  }else{
   const slope=kind==='cart'?0:.23;
   for(let i=-3;i<=3;i++){post(i*3,2.31+i*3*slope,.29,iron);disk(i*3,2.31+i*3*slope,.39,ink)}
   b(0,2.44,20,.36,iron,Math.atan(slope));
   moving(t=>{const u=6.6*sin(t*1.04);return [u,u*slope,Math.atan(slope),0,2.74]},()=>{
    b(0,3.71,4,1.46,rust);b(0,4.42,4.52,.23,gold);
    for(let i=-2;i<=2;i++)b(.72*i,4.61+.1*cos(i),.88,.83,kind==='ore'?gold:stone,.63*i);
    wheels(0,3.02,1.48)
   })
  }
  break
 }
 case 'mast':case 'relay':case 'dish':case 'radar':case 'solar':case 'disc':case 'mirror':case 'power':{
  const radio=kind==='dish'||kind==='radar',sun=['solar','disc','mirror'].includes(kind);
  if(sun||radio){
   truss(0,4.5);
   if(kind==='disc'){disk(-5,6.1,2.5,fire,-12);disk(-5,6.1,2.14,lit,-11.7)}
   pivot(0,4.63,t=>.65*sin(t*1.38),()=>{
    if(radio){
     for(let i=-4;i<=4;i++)b(i*.79,4.62+.11*i*i,.96,.41,i%2?white:tin,.261*i);
     for(const s of sides)r(s*2.72,5.74,0,7.76,.09,ink);
     b(0,7.74,.43,.64,red)
    }else{
     b(0,4.64,7.4,3.59,tin);
     for(let j=-2;j<=2;j++)for(let i=-1;i<=1;i++)b(j*1.45,4.64+i*1.14,1.32,1.03,i===j?sky:blue,0,.12,-7.43)
    }
   })
  }else{
   truss(0,8.34,2.04,iron);
   for(let j=0;j<3;j++){
    const y=7.81-j*1.61,w=2.3+.57*j;b(0,y,2*w,.26,kind==='power'?ink:red);
    for(const s of sides){
     b(s*w,y-.32,.28,.76,sky);
     r(s*w,y-.71,s*13,y-2.71,.065,ink)
    }
   }
   if(kind==='power')sway(6,0,2.5,()=>{for(let i=0;i<3;i++)b(0,6.24-i*1.6,.76,.14,lit)});
   else flag(0,10.32,paint)
  }
  break
 }
 case 'wind':case 'rotor':case 'gust':{
  for(const x of [-5,3]){
   const h=x===3?6.38:5.4;
   post(x,h,.42,white);disk(x,h,.49,ink,-7.18);
   pivot(x,h,t=>(x===3?1.63:1.14)*t+seed,()=>{
    for(let i=0;i<3;i++){
     const a=i*PI*2/3;
     b(x+1.71*cos(a),h+1.71*sin(a),3.36,.31,white,a,.41,-7.56);
     b(x+3.39*cos(a),h+3.39*sin(a),.71,.21,red,a,.41,-7.56)
    }
   })
  }
  if(kind==='gust')sway(6,.46,2,()=>{for(let j=0;j<6;j++)b(3*sin(j*2),1+j*.81,3,.073,snow,.12,.08,-6)});
  break
 }
 case 'van':case 'car':case 'traffic':case 'train':case 'express':case 'sled':{
  deck(1.14,kind==='sled'?ice:iron);
  const rail=kind==='train'||kind==='express';
  if(rail){for(const s of sides)post(s*9,6.23,.2,ink);b(0,6.23,22,.085,ink)}
  const dir=kind==='express'?1:-1;
  moving(t=>[dir*6.3*sin(.88*t+seed),0,0],()=>{
   if(rail){
    b(0,3.23,12,2.69,kind==='express'?white:blue);
    b(0,2.51,12.16,.46,red,0,1.12);
    for(let j=-5;j<=5;j++)b(j,3.61,.75,1.04,j%3?glass:lit,0,1.1);
    for(const s of sides){
     b(s*5.47,1.66,1.21,.57,ink);r(0,6.21,s*1.54,4.56,.13,iron)
    }
    b(dir*6,3.04,1.22,2,glass,dir*-.49)
   }else if(kind==='sled'){
    b(0,1.64,5,.41,ink);b(.31,2.21,4,.96,red);b(1.7,2.92,.38,1.12,glass,.41);b(2.76,1.56,1.42,.15,iron,.17)
   }else for(const x of kind==='traffic'?[-3,3]:[0]){
    b(x,2.38,4.66,1.14,x<0?red:paint);b(x+.2,3.17,2.61,1.19,glass);
    b(x-2.2,2.46,.33,.28,lit,0,1.17);
    if(kind==='van')b(x+1,3.16,2.83,2.08,white,0,1.17);
    wheels(x,1.88,1.48)
   }
  });
  break
 }
 case 'ship':case 'buoy':case 'sail':case 'boat':case 'nets':{
  b(0,-1.29,21,4.17,blue,0,3,-9);
  for(let j=-7;j<=7;j++)b(j*1.4,.81+.11*sin(j*1.7),1,.15,ice,.08,.2,-6);
  if(kind==='nets'){
   for(const s of sides)post(s*5,5,.3,wood);
   for(let i=-4;i<=4;i++){r(i,4.5,-i,.81,.066,tin);r(i,4.5,i*.73,1,.057,tin)}
   r(-5,4.5,5,4.5,.17,wood);fly(0,5.8,.61)
  }else moving(t=>[.86*sin(t),.2*sin(t*2),.055*cos(t*2),0,1],()=>{
   if(kind==='buoy'){
    b(0,1.25,3,1.11,red);for(const s of sides)r(s,1.5,0,5.1,.15,white);b(0,5,.46,.56,gold)
   }else{
    b(0,1.44,9,1.62,ink);b(0,1.07,9.22,.42,red,0,1.15);
    b(4.47,1.64,1.24,1.58,ink,-.54);
    if(kind==='sail'){
     b(0,4.96,.15,6.6,wood);for(let i=0;i<8;i++)b(.24*(8-i),2.59+i*.7,.47*(8-i),.76,i%3?white:paint)
    }else{
     b(-1.44,3.19,4.63,2.02,white);
     for(let i=-3;i<=3;i++)b(-1.44+i*.59,3.55,.43,.64,glass,0,1.12);
     b(-2.21,4.84,1.01,1.35,red);b(.26,4.89,.15,2.26,iron)
    }
   }
  });
  break
 }
 case 'fire':case 'tank':case 'pump':case 'well':case 'forge':case 'flare':case 'torch':case 'lamps':{
  const furnace=kind==='forge',pump=kind==='pump',tank=kind==='tank';
  if(kind==='well'){
   b(0,-.37,4.12,4.16,stone);b(0,1.73,4.41,.32,sand);
   for(const s of sides){
    post(1.57*s,5,.23,wood);b(s,5.38,2.36,.39,rust,-s*.41,2.26)
   }
   b(0,4.37,3.39,.23,oak);
   rim(2.32,4.36,.76,wood);
   pivot(2.32,4.36,t=>3*sin(t*2),()=>{
    for(let j=0;j<4;j++)b(2.32,4.36,1.56,.11,oak,j*PI/4)
   });
   sway(0,1.02,2,()=>{
    b(0,4.31,.08,3.24,ink,0,.08,-8.4);b(0,2.76,1.16,.94,iron)
   });
   break
  }
  if(pump||tank||furnace){
   for(const x of [-6,-3]){
    const h=x===-6?6.27:4.71;
    b(x,h-4.5,2.69,9,iron);b(x,h-.12,2.95,.36,tin);
    b(x,h-2.16,2.74,.73,furnace?fire:red,0,1.13);
    for(let j=0;j<8;j++)b(x-.92,h-j*.64,.51,.12,tin,0,.12,-7.4)
   }
   if(pump){
    truss(2,4.24,1.41,oak);
    pivot(2,4.24,t=>.39*sin(t*2.68),()=>{
     b(2,4.24,7.74,.46,gold);b(5.74,4.22,.93,2.41,rust);b(-1.63,4.21,1.41,1.3,iron)
    });
    sway(0,1.39,2.68,()=>b(5.54,1.47,.22,6.12,iron),-PI/2);
    break
   }
   if(tank){
    b(2.14,1.73,7.42,3.41,white);b(2.14,1.64,7.71,.54,red,0,1.14);
    for(const x of [-.43,4.63])post(x,1.22,.28,ink,-8.7);
    r(-3,4.91,2.14,4.91,.42,ink);r(2.14,4.91,2.14,3.21,.42,ink);
    puffs(-6,6.66,tin);break
   }
   b(1.87,2.42,6.42,7.91,rust);
   b(1.87,2.14,4.31,4.12,dark,0,.28,-7.36);
   for(let j=0;j<6;j++)b(1.87,6.29-j*.31,6.63,.14,iron,0,1.17);
   b(3.87,7.16,1.22,2.12,iron);puffs(3.87,8.31,tin)
  }
  if(kind==='lamps'){
   for(const s of sides)post(s*7,6.61,.24,wood);
   const dy=x=>3.84+.05*x*x;
   for(let i=-7;i<7;i++)r(i,dy(i),i+1,dy(i+1),.08,ink);
   for(let x=-6;x<=6;x+=2){
    pivot(x,dy(x),t=>.23*sin(t*2.86+.45*x),()=>{
     b(x,dy(x)-.37,.067,.75,ink);
     b(x,dy(x)-1.07,.72,.96,x%4?fire:gold);
     if(x%4)b(x,dy(x)-1.04,.82,.11,red,0,1.09)
    })
   }
   break
  }
  const torch=kind==='torch',flare=kind==='flare';
  for(const x of torch?[-5,0,5]:[furnace?1.84:0]){
   const y=torch?3.21:flare?4.92:.97;
   if(!furnace){
    post(x,y,.38,wood);
    for(const s of sides)b(x+.46*s,y,1.54,.41,iron,s*.42)
   }
   for(let j=-1;j<=1;j++)pivot(x,y,t=>.19*sin(7*t+j*1.9),()=>{
    b(x+j*.32,y+(j===0?1.27:.88),torch?.43:.87,j===0?2.27:1.57,flare?red:fire,-.25*j,.21,-6.86);
    b(x+j*.24,y+.62,.41,1.25,lit,-.31*j,.23,-6.61)
   });
   if(!torch&&!furnace)puffs(x,y+2.55,flare?red:iron)
  }
  break
 }
 case 'camp':case 'tents':case 'rugs':case 'camel':case 'ruins':case 'shrine':case 'bell':{
  if(kind==='camel'){
   for(const x of [-5,0,5])sway(.27,.14,3,()=>{
    b(x,2.11,3.12,1.13,oak);
    for(const s of sides){
     b(x+s,1.01,.28,2.14,oak,.14*s);
     if(x!==0||s===1)b(x+(x===0?0:s*.61),2.84,x===0?1.16:.92,.86,sand,.72)
    }
    b(x+1.71,3.12,.58,2.48,oak,-.38);b(x+2.49,4.21,1.21,.54,oak,-.21)
   },x*.5);
   rock(-9,2,3,oak,sand);
   break
  }
  if(kind==='ruins'||kind==='shrine'||kind==='bell'){
   const ruins=kind==='ruins',bell=kind==='bell';
   for(const x of [-6,-3,3,6]){
    const y=ruins?3.9+1.64*sin(x):bell?5.52:4.76;
    post(x,y,.81,ruins?sand:stone);b(x,y,1.23,.59,white);b(x,.46,1.29,1.14,stone)
   }
   if(ruins){
    b(-4.5,4.1,4.81,.81,stone,-.35);
    for(let i=-3;i<=3;i++)b(i*1.87,.38,1.81,1.64,i%2?sand:stone,.57*i);
    fly(3,6,.69)
   }else{
    b(0,bell?5.77:5.06,13.5,.49,oak);
    for(const s of sides){
     b(s*3.41,bell?6.91:6.12,7.46,.53,rust,-s*.29,2.6);
     b(s*6.78,bell?6.15:5.43,1.62,.49,gold,s*.41)
    }
    if(bell){
     pivot(0,5.58,t=>.66*sin(t*3),()=>{
      for(let j=0;j<6;j++)b(0,5.32-j*.42,1.44+.076*j*j,.46,j===4?oak:gold,0,1.1+.068*j*j);
      b(0,2.84,3.97,.41,oak);disk(0,2.53,.39,ink)
     })
    }else{
     for(let i=-3;i<=3;i++)b(0,.37*i-.44,6.2-.58*i,.4,stone);
     flag(0,9.1,red)
    }
   }
  }else{
   const medical=kind==='camp';
   for(const x of [-5,3]){
    for(const s of sides)b(x+s*1.35,1.76,5.42,.35,medical?white:s>0?rust:gold,-s*.972,3.17);
    for(let i=0;i<6;i++)b(x,.47+i*.58,5.24-i*.79,.62,i%2?oak:sand,0,2.9,-8.15);
    b(x,1,1.47,2.31,ink);if(medical){b(x,2.89,1.46,1.36,white);cross(x,2.89,red)}
   }
   if(kind==='rugs'){
    for(const s of sides)post(s*5,4.97,.19,wood);
    b(0,4.94,10,.16,wood);
    for(let j=-2;j<=2;j++){
     b(j*1.83,3.53,1.6,2.77,j%2?red:blue,0,.25,-6);
     b(j*1.83,3.53,.91,.91,gold,.79,.15,-5.8)
    }
   }
   flag(3,5.76,red)
  }
  break
 }
 case 'mud':case 'reeds':case 'frogs':{
  const mud=kind==='mud';
  b(0,-.61,18,2.19,mud?wood:leaf,0,3,-10);
  for(let i=-9;i<=9;i++){
   const x=i*.98,y=2.6+1.7*sin(seed+2*i);
   r(x,-.3,x+.39,y,.134,leaf);b(x+.37,y,.24,.86,wood,-.14);
   b(x,.52+.19*sin(i),.73,.076,mud?oak:sky,0,.37,-7)
  }
  if(kind==='frogs'){
   for(let j=-1;j<=1;j++)moving(t=>{
    const a=sin(t*2.6+j);return [1.44*cos(t*2.6+j),2.26*a*a,0]
   },()=>{
    b(4.12*j,.83,1.38,.69,leaf,0,1,-6);
    for(const s of sides){
     b(4.12*j+.42*s,1.22,.29,.29,lit,0,.23,-5.49);
     b(4.12*j+.68*s,.67,.51,.27,leaf,-.51*s,.34,-6)
    }
   })
  }else if(mud)for(const x of [-4,1,4])puffs(x,.49,oak,.37,-6);
  else fly(0,4.16,.87);
  break
 }
 case 'scorpion':case 'tooth':{
  rock(-1,1.12,9,stone,oak);
  b(-1,2.14,5.37,1.61,rust);b(1.37,2.24,1.85,1.62,wood,.68);
  b(1.92,2.62,.43,.26,lit,0,.15,-7.4);
  for(let j=-3;j<=1;j++){
   r(j,2.38,j-.62,1.71,.32,ink,-7.34);r(j-.62,1.71,j-.67,.63,.28,ink,-7.34)
  }
  for(const s of sides){
   const x=2.93+s*.79;
   r(1.72,2.11,x,3.27,.39,rust);
   b(x,3.45,1.12,.57,wood,s*.42);
   b(x+.72,3.69,.97,.32,rust,-s*.57)
  }
  pivot(-3,2.26,t=>.23*sin(2.49*t+seed),()=>{
   for(let j=0;j<10;j++){
    const a=-1.42-j*.46;
    b(-3.56+2.4*cos(a),4.57+2.4*sin(a),1.15,.75-.022*j,j%2?wood:rust,a-PI/2)
   }
   b(-1.16,5.46,.64,1.22,ink,.51);b(-1.04,4.86,.29,.64,kind==='tooth'?0x94ed7a:gold,-.34)
  });
  break
 }
 case 'rocket':case 'orbit':{
  if(kind==='rocket'){
   truss(-3.76,7.25,1.13,iron);
   for(let i=0;i<3;i++)b(-2.56,2.64+i*1.87,2.62,.28,rust);
   sway(0,1.36,1.61,()=>{
    b(0,5.21,2.41,5.22,white);
    for(let j=0;j<4;j++)b(0,7.95+j*.4,2.27-.57*j,.42,red);
    for(const s of sides)b(s*1.26,3.61,.82,2.93,red,s*.36);
    disk(0,6.35,.59,blue);b(0,2.52,1.78,.41,iron);b(0,1.64,1.51,1.62,fire);
    b(0,.71,.72,2.12,lit)
   });
   puffs(0,.54,tin)
  }else{
   disk(-4.24,4.42,3.57,blue,-12);
   for(let j=0;j<6;j++)b(-4.24+1.36*cos(j*1.61),2.88+.71*j,2.47,.42,j%2?leaf:snow,.14,.2,-11.72);
   moving(t=>[4.31*sin(t),1.16*cos(t),.41*sin(t),0,4.66],()=>{
    b(0,4.66,2.11,2.23,white);b(0,4.66,8.26,.23,tin);
    for(const s of sides){
     b(s*2.91,4.66,3.38,1.77,glass);
     for(let j=-1;j<=1;j++)b(s*2.91+j*1.05,4.66,.92,1.51,blue,0,.14,-7.41)
    }
    b(0,6.11,.17,1.56,tin);b(0,6.87,1.44,.23,red)
   })
  }
  break
 }
 case 'aurora':case 'storm':case 'laser':case 'neon':case 'pulse':case 'lights':case 'sign':{
  if(kind==='aurora'){
   for(let j=0;j<4;j++){
    sway(1.81,.7,1.04,()=>{
     for(let i=0;i<5;i++){
      const a=(i+j*5)*.52;b(i+j*5-9.51,5.31+sin(a),1.13,3+cos(a),[0x41d8aa,0x3fa5b9,0x776ed9,0x5ccac3][j],.31,.41,-12)
     }
    },j)
   }
   for(let i=-7;i<=7;i++)b(i*1.42,1.3,2.14,3.13,ink,.78)
  }else if(kind==='storm'){
   for(let i=-4;i<=4;i++)disk(1.8*i,6.74+.46*sin(i*1.52),1.52,i%2?iron:ink,-10);
   for(const x of [-4,2]){
    pivot(x,6.28,t=>.13*sin(8*t+x),()=>{
     const c=x<0?lit:sky;
     r(x,6.28,x-1.1,3.36,.32,c);r(x-1.1,3.36,x+.86,3.83,.29,c);r(x+.86,3.83,x-.47,.65,.19,c)
    });
    drops(x+2,5.61,ice)
   }
  }else if(kind==='laser'){
   for(const s of sides){
    post(s*4,1.67,.51,ink);disk(s*4,1.67,.82,iron);
    pivot(s*4,1.67,t=>s*(.63+.48*sin(t*2)),()=>{
     for(let i=-1;i<=1;i++)b(s*4+i*.24,5.69,.13,8.34,i?sky:lit,.063*i,.16,-7.25)
    })
   }
  }else{
   const race=kind==='sign'||kind==='lights';
   for(const s of sides){
    post(5.67*s,5.66,.31,iron);r(5.67*s,2.51,3*s,4.31,.19,iron)
   }
   b(0,5.12,12.61,2.74,ink);b(0,6.49,12.79,.14,race?gold:sky);
   for(let j=-5;j<=5;j++){
    if(kind==='lights')disk(j,5.21,.4,j<-1?red:j<2?gold:0x5aef98);
    else if(kind==='pulse'){
     const y=n=>5.21+[0,0,.18,-.16,.04,1,-.76,.25,0,0,0,0][n+5];
     r(j-.5,y(j),j+.5,y(j+1),.17,sky,-7.33)
    }
    else for(const s of sides)b(j,5.19+s*.42,1.07,.24,race?gold:j%2?sky:0xef69ac,-s*.91,.19,-7.36)
   }
   sway(5.36,0,3.27,()=>b(0,4.04,1.68,.19,lit,0,.14,-7.32))
  }
  break
 }
 }
}

// Both cameras use one terrain profile, one set of survey markers and one race clock.
function ridgeLandmarks(T,p,ground,helmet=false,sampleZ=null,from=-Infinity,to=Infinity){
 if(!p?.ridges)return null;
 const parts=[],moves=[],lights=[];
 const steel=0x1a242e,white=0xffefce;
 for(const [act,section] of p.ridges.entries())for(const z of section.zones){
  const x=z.mark;if(x<from-65||x>to+65)continue;
  const y=ground(x),base=helmet?sampleZ(x):x;
  const box=(u,h,w,H,d,c,rot=0,depth=-6)=>parts.push([u,h,w,H,d,c,rot,depth,base,y]);
  const beam=(a,b,c,d,r,col,depth=-6)=>box((a+c)/2,(b+d)/2,Math.hypot(c-a,d-b),r,r,col,Math.atan2(d-b,c-a),depth);
  function moving(fn,draw){
    const start=parts.length;draw();if(parts.length>start)moves.push({x,start,end:parts.length,fn});
  }
  storyArt98(p,act,z,box,beam,moving,ground);
  const hue=[0xff781d,0x02cdff,0xffc838,0x65e6a7,0xed556f,0x52c1fc,0xf561b1,0x7fe9ac][z.goal];
  const first=parts.length;
  const H=[2.42,3.1,3.75,2.1,3.17,3.6,4.03,2.37][z.goal];
  for(const s of helmet?[-1,1]:[-1]){
   const r=s*2.66;
   box(0,H*.5,.16,H+.15,.16,steel,0,r);
   box(0,.26,.34,.65,.34,steel,0,r);
   for(let j=0;j<3;j++)box(.002,.57+j*.275,.19,.13,.19,j%2?white:hue,0,r);
   box(0,H-.34,.213,.99,.206,hue,0,r);
   box(0,H+.19,.25,.075,.25,white,0,r);
   if(helmet){
    box(0,H+.1,.23,.12,.86,hue,0,r-s*.3);
    box(0,H-.02,.105,.095,.69,white,0,r-s*.26);
   }else{
    for(const o of [.19,.52])for(const dir of [-1,1])beam(o,H-.27+dir*.23,o+.22,H-.27,.084,hue,r);
   }
   for(let n=1;n<=3;n++){
    const u=-n*2.6;
    box(u,ground(x+u)-y+.09,.74,.082,.18,hue,0,s*1.72)
   }
  }
  lights.push({z,first,end:parts.length,hue,state:0})
 }
 if(!parts.length)return null;
 const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({toneMapped:false}),parts.length);
 const tmp=new T.Object3D(),paint=new T.Color();
 mesh.name='Crest · Горные этапы';mesh.userData.own=true;mesh.frustumCulled=false;
 function matrix(i,du=0,dh=0,a=0,pu=0,ph=0){
  const [u,h,w,H,d,c,rot,depth,base,y]=parts[i];
  const cs=Math.cos(a),sn=Math.sin(a),dx=pu+du+(u-pu)*cs-(h-ph)*sn,dy=ph+dh+(u-pu)*sn+(h-ph)*cs;
  tmp.position.set(helmet?depth:base+dx,y+dy,helmet?base-dx:depth);
  tmp.rotation.set(0,helmet?Math.PI/2:0,rot+a,'YXZ');tmp.scale.set(w,H,d);
  tmp.updateMatrix();mesh.setMatrixAt(i,tmp.matrix)
 }
 parts.forEach((row,i)=>{matrix(i);mesh.setColorAt(i,paint.setHex(row[5]))});
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
 mesh.userData.animate98=(at,t)=>{
  let changed=false;
  for(const m of moves){
   if(Math.abs(m.x-at)>(helmet?113:67))continue;
   const value=m.fn(t);
   for(let i=m.start;i<m.end;i++)matrix(i,...value);
   changed=true
  }
  if(changed)mesh.instanceMatrix.needsUpdate=true;
  const run=beaconRun?.p===p?beaconRun:null;
  for(const light of lights){
    const state=run?.won.has(light.z)?1:run?.hit.has(light.z)?2:0;
    if(state===light.state)continue;
    light.state=state;
    for(let i=light.first;i<light.end;i++)if(parts[i][5]===light.hue)mesh.setColorAt(i,paint.setHex(state===1?0x62ffac:state===2?0x82615a:light.hue));
    mesh.instanceColor.needsUpdate=true
  }
 };
 return mesh
}
let beaconRun=null;
function ridgeTask98(b){
 const z=b.active,speed=z.target|| (b.p.season===4?14:8.25),duration=z.target||.58;
 const trick=z.goal===6&&typeof gdVeh!=='undefined'&&gdVeh;
 const goal=trick?7:z.goal;
 switch(goal){
 case 0:return ['Разгон '+Math.round(3.6*speed)+' км/ч',b.v>=speed,b.v/speed];
 case 1:return ['Прыжок',b.combo>0||b.arc>=3.5,b.combo||b.arc/3.5];
 case 2:return ['Пролети створ',!b.gr&&b.airtime>.045,Math.min(1,b.airtime/.12)];
 case 3:return ['По земле',b.gr&&b.v>3.5,b.gr?b.v/3.5:0];
 case 4:return ['Два прыжка',b.combo>=2,b.combo/2];
 case 5:return ['В воздухе '+duration.toFixed(1)+' с',b.hang>=duration,b.hang/duration];
 case 6:return ['Трюк до створа',b.fmx>0,b.fmx>0?1:0];
 default:return ['Приземлись',b.landed,b.landed?1:0]
 }
}
function runLeg(x,gr,dt){
 const p=active?.plan;
 if(!p?.ridges||currentPlan()!==p||window.tcReel?.shot)return;
 const run=gdFeatures?._internal?.F?.run;if(!run)return;
 if(beaconRun?.run!==run||beaconRun.p!==p||raceTime<beaconRun.t){
    beaconRun={run,p,t:raceTime,hit:new Set(),won:new Set(),last:x,active:null,chain:0,respawns:run.respawns}
 }
 const b=beaconRun;b.t=raceTime;
 const section=p.ridges.find(r=>x>=r.a&&x<r.b);
 const zone=section?.zones.find(z=>x>=z.start&&x<z.stop)||null;
 if(b.respawns!==run.respawns||Math.abs(x-b.last)>12){
   b.respawns=run.respawns;b.active=null;b.chain=0
 }
 if(b.active!==zone){
   if(b.section!==section)b.chain=0;
   b.active=zone;b.air=b.arc=b.airtime=b.combo=b.hang=b.fmx=0;
   b.landed=false;b.section=section;b.last=x;
 }
 const last=b.last;b.last=x;
 if(!zone||b.hit.has(zone)||x>zone.mark+3||x<last-.04)return;
 b.gr=gr;b.v=Math.max(0,bike.vx/PX_PER_M);
 if(!gr){
   b.air+=Math.max(0,x-last);b.airtime+=dt;b.hang+=dt;b.arc=Math.max(b.arc,b.air)
 }else{
   if(b.airtime>.13&&b.air>1.2)b.combo++;
   if(b.airtime>.24&&b.air>1.9)b.landed=true;
   b.air=b.airtime=0
 }
 if(x>=zone.mark&&last<zone.mark){
   const [label,ok]=ridgeTask98(b);b.hit.add(zone);
   if(ok){
      b.won.add(zone);b.chain++;
      const bonus=8+p.season*2+Math.min(5,b.chain-1)*4;
      run.score=(run.score||0)+bonus;
      gdFeatures.popup((b.chain>1?'Серия ×'+b.chain:label)+'  +'+bonus,'#7df5d3','beacon')
   }else b.chain=0
 }
}
function ridgeBadge(){
 const b=beaconRun,z=b?.active;
 if(!z||mode!=='play'||paused||window.tcReel?.shot||b.p!==active?.plan||b.hit.has(z)||b.run!==gdFeatures._internal.F.run)return;
 const remain=Math.ceil(z.mark-bike.x/PX_PER_M);if(remain<0||remain>115)return;
 const [goal,ok,ratio]=ridgeTask98(b);
 ctx.save();ctx.setTransform(DPR,0,0,DPR,0,0);
 const w=ctx.canvas.width/DPR,h=ctx.canvas.height/DPR,size=Math.max(9,Math.min(16,h*.03,w*.0165)),cx=w*.5,cy=size*5.42;
 const span=size*16.4,left=cx-span*.5,accent=ok?'#6fffb8':'#ffb240';
 ctx.fillStyle='#101217e6';ctx.beginPath();ctx.moveTo(left+.39*size,cy);ctx.lineTo(left+span,cy);ctx.lineTo(left+span-.39*size,cy+size*2.56);ctx.lineTo(left,cy+size*2.56);ctx.fill();
 ctx.fillStyle=accent;ctx.fillRect(left,cy+2.56*size,(span-size*.39)*Math.min(1,Math.max(.015,ratio||0)),size*.14);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='italic 900 '+size+'px system-ui';ctx.fillText(b.section.title,cx,cy+.72*size,span-size);
 ctx.fillStyle='#ecf6f7';ctx.font='bold '+.9*size+'px system-ui';ctx.fillText(goal+' · '+remain+' м',cx,cy+1.85*size,span-size);
 ctx.restore()
}


function mountainLeg(def,p){
 const old=def.finish,base=def.pts,cut=base.findIndex(v=>v[0]>=old);
 const before=base[cut-1],after=base[cut],level=after?before[1]+(after[1]-before[1])*(old-before[0])/(after[0]-before[0]):base.at(-1)[1];
 const pts=base.filter(v=>v[0]<old),idx=p.index,seed=idx*2.89+p.season*7.47+(p.bonus?4:0);
 const long=p.season===4,L=long?1320+idx*68:690+idx*31+p.season*55;
 const final=long?750+idx*42:420+idx*27+p.season*47;
 const B=Math.ceil(old+L),end=B+p.N,finish=end+final;
 const fade=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
 const hill=ridgeCourse(p,old,B,end,finish);
 pts.push([old,level]);
 for(let x=Math.floor(old)+1;x<B;x++)pts.push([x,level*(1-fade((x-old)/Math.max(135,Math.abs(level)*5.3)))+hill(x-old,B-old,0)]);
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
 const key=k=>/^ghost:[1234]-[0-9]$/.test(k)?'pass4:'+k:k;
 for(const method of ['get','set','del']){
  const f=ls[method];ls[method]=(k,...args)=>f(key(k),...args)
 }
 const keys=ls.keys;
 ls.keys=prefix=>prefix==='ghost:'&&currentPlan()?keys('pass4:ghost:').map(k=>k.slice(6)):keys(prefix);
}
const flare=document.createElement('div');flare.id='flare95';
flare.style.cssText='position:fixed;inset:0;pointer-events:none;background:#fff1c0;z-index:3;opacity:0';document.body.appendChild(flare);
const master=window.firstGasMaster,load=window.firstGasLoading,read=window.readInput,draw=window.draw;
let active=null;
window.tcDeckVoid=(a,b)=>currentPlan()?.roofOnly&&currentPlan().kickers.some(k=>a*GD_S/PX_PER_M>=k.edge-.001&&b*GD_S/PX_PER_M<=k.next+.001);
// The monowheel uses the six-point GD hub and pendulum, outside TCPhysics.
// Keep the controller instance local: replays, retries and vehicle changes never share a speed cap.
if(window.GDVehicles){
 const vehicles=window.GDVehicles,make=vehicles.createController;
 vehicles.createController=function(def,env){
  if(!def?.monowheel)return make(def,env);
  const C={...def.monowheel,inputLowPass:.074,brakeUp:5.8,brakeMax:1580,brakeDown:9,throttleUp:5.3,throttleDown:8.5,damping:825,gyroK:5400,gyroC:890,softAngle:.48,limitAngle:.83,torqueMax:1520,tcMin:.44,torqueFade:.53,airGravity:1.13,climbAssist:1.04};
  const ctrl=make({...def,monowheel:C},env),tick=ctrl.tickInput;
  ctrl.tickInput=function(sim,input,dt){
   const s=sim.state(),x=(s.x[1]+s.x[2])*.5,unit=GD_S/PX_PER_M,m=x*unit;
   const plan=currentPlan(),d=plan?m-(m>plan.turnAt?plan.B:plan.A):-1;
   const road=!!plan&&d>=0&&d<=plan.N,live=road&&d>55&&d<plan.N-55;
   const fly=live&&active?.jumping,nitro=live&&active?.nitro;
   const cruise=road?ease((plan.N-d)/68):0;
   const target=road?19+cruise*14+(nitro?8:0):16.4;
   C.speedCap=plan?.roofOnly?16.1:target;C.omegaMax=C.speedCap/(unit*GD_TIME_SCALE*C.ringRadius)*1.25;
   const out=tick.call(this,sim,fly?{...input,lean:0,leanAxis:0,brake:false}:input,dt);
   const contact=sim.flags().ground;
   if(input.brake&&!fly&&(contact[1]||contact[2])){
      const k=unit*GD_TIME_SCALE,v=(s.vx[1]+s.vx[2])*.5*k;
      const a=sim.groundAngle(x),cx=Math.cos(a),sy=Math.sin(a);
      const vt=v*cx+(s.vy[1]+s.vy[2])*.5*k*sy;
      const decel=-Math.sign(vt)*Math.min(Math.abs(vt)/dt,4.15+Math.min(2,Math.abs(vt)*.12)+Math.max(0,-sy*14));
      for(let i=0;i<6;i++){s.vx[i]+=decel*cx*dt/k;s.vy[i]+=decel*sy*dt/k}
      if(!plan?.roofOnly)return out
   }
   if(plan?.roofOnly){
       const t=plan.tiles.find(t=>m<(t.next||t.edge))||plan.tiles.at(-1);
       const k=unit*GD_TIME_SCALE,v=(s.vx[1]+s.vx[2])*.5*k;
       const loop=t.loop;
       if(loop&&m>=loop.a&&m<loop.a+loop.length){
         const a=(m-loop.a)/loop.radius;
         if(v<=0||v*v/loop.radius+9.81*Math.cos(a)<0)sim.setCrash('loop_speed');
         for(let i=0;i<6;i++)s.vx[i]-=dt*9.81*Math.sin(a)/k;
       }
       return out
     }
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
   }else if(input.gas&&!input.brake&&v<6){
     // Push along the tangent of the approaching shoulder only when the ring is touching it.
     const r=C.ringRadius,dy=sim.groundYAt(x+r*1.21)-sim.groundYAt(x);
     const step=Math.max(0,...[.25,.55,.85].map(t=>(sim.groundYAt(x+r*(t+.36))-sim.groundYAt(x+r*t))*unit));
     const u=clamp((dy*unit-.1)/.33)*clamp((6-v)/3)*(.66+.34*clamp((step-.18)/.14));
     if(u>0){const a=sim.groundAngle(x);delta(13*u*Math.cos(a)+Math.max(0,-v)*2*u,13*u*Math.sin(a)+3*u)}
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
 let boosted=false,lastRatio=-1;
 b.step=function(input){
  const plan=currentPlan(),x=s.x/(.183*PX_PER_M/GD_S),d=plan?x-(x>plan.turnAt?plan.B:plan.A):-1;
  if(plan?.roofOnly)return stepDeck(step,track,s,p,plan,input);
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
  if(!p.electric&&(!boosted||lastRatio!==boost||p.ratios===ratios))p.ratios=ratios.map((v,i)=>i<2?v:v/(1+high*(i===2?.48:Math.max(.2,(vmax+boost*6)*v/(8.45*r)-1))));
  lastRatio=boost;p.maxWheelOmega=mix(maxOmega,(vmax+boost*6)/r,high);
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

let flipInput=0,lockTurn=0;
function readSteering(){
 const input=read();
 if(inStage()&&mode==='play'&&steering(dNow())){
   if(launch?.air!=null&&!window.tcFour&&window.gdRC?.current?.()!=='unicycle'){
     flipInput=input.lean;lockTurn=flipInput;turn=0;
   }else{
     if(!input.lean||input.lean!==lockTurn)lockTurn=0;
     turn=lockTurn?0:input.lean;flipInput=0
   }
   return {...input,lean:0}
 }
 turn=flipInput=lockTurn=0;return input
};
function laneUpdate(d){
 const dt=clamp((raceTime-prev)*10)/10;prev=raceTime;
 if(flow.length&&(!raceTime||flowRun!==gdFeatures._internal.F.run)&&lastD>=0){banked=null;resetFlow()}
 if(d<0||d>N||raceTime===0){offset=sideSpeed=bearing=fork=bank=0;if(d<0||!raceTime)trafficTime=0}
 if(paused||mode!=='play'||!dt)return;
 if(d>=55&&d<N-55)trafficTime+=dt;
 let dir=turn;if(!CLASSIC&&steering(d))dir=(held.fwd||keys.ArrowRight?1:0)-(held.back||keys.ArrowLeft?1:0);
 if(lockTurn&&dir===lockTurn)dir=0;
  if(physicalSteer())return steeringStep(dt,d,steering(d)?dir:0);
  if(launch?.air!=null){sideSpeed*=Math.exp(-dt*6);return}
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
  ctx.fillText(launch?.air!=null?(key==='back'?'НАЗАД':'ВПЕРЁД'):(key==='back'?'ВЛЕВО':'ВПРАВО'),b.x+b.w/2,y);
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
 boostEnd=-1;flightY=tilt=jumps=escaped=alerts=broken=charge=boosts=previousT=0;launch=chase=null;lockTurn=flipInput=0;callout='';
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
     if(flightY){
       const n=Math.max(1,Math.ceil(dt*120));
       for(let j=0;j<n;j++)window.tcFMX.rotate(a,dt/n,flipInput);
       tilt+=(a.flipAngle||0);
     }
     if(!flightY){
       const spin=a.flipAngle||0,turns=Math.floor(Math.abs(spin)/6.283185+.12);
       const safe=Math.cos(spin)>.32;
       if(!safe){window.tcFMX.reset();slowUntil=t+.6;gdFeatures.popup('Жёсткая посадка')}
       else if(turns){reward(65*turns);gdFeatures.popup((spin>0?'Сальто назад':'Сальто вперёд')+'  +'+65*turns)}
       launch=null;if(safe){signalAt=t;jumps++;reward(10);nitro(1);
       if(!turns)gdFeatures.popup('Перелёт  +10','#7fffee','flight')}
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
 for(const f of flow){f.decided=false;f.lastHit=0;f.contactSample=null;f.gap=Infinity}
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
  car.rotation.set(0,road.rotation.y-angleAt(z+startOffset),0,'YXZ');
  car.rotation.x=Math.atan2(point(z+startOffset+1).y-point(z+startOffset-1).y,2)
 }else{car.position.set(x,0,-z);car.rotation.set(0,0,0)}
 if(reverse)car.rotateY(Math.PI)
}
// Sweep the rider against moving lane rectangles, including vehicles already overtaken.
function roadImpact(f,delta,lane,lat,limit,d){
 const long=(f.truck?5.75:2.18)+(window.tcFour?1.33:1.05);
 const lateral=lat-lane;
 const old=f.contactSample;f.contactSample={delta,lateral,t:raceTime};
 if(launch&&flightY>(f.truck?3.15:1.58)||launch&&f.payload===launch.f)return false;
 let entry=0,exit=1;
 const sample=old&&raceTime>old.t&&raceTime-old.t<.21&&Math.abs(delta-old.delta)<12?old:null;
 const clip=(a,b,r)=>{
   if(Math.abs(b-a)<1e-6)return Math.abs(b)<r;
   const i=(-r-a)/(b-a),j=(r-a)/(b-a);
   entry=Math.max(entry,Math.min(i,j));exit=Math.min(exit,Math.max(i,j));return entry<exit
 };
 const od=sample?.delta??delta,os=sample?.lateral??lateral;
 if(!clip(od,delta,long)||!clip(os,lateral,limit))return false;
 const sign=os>0?1:os<0?-1:lane>0?-1:1;
 const speed=bike.vx/PX_PER_M,other=f.v+(f.race!=null?3.22*Math.cos(.35*raceTime+f.race):0);
 const front=od>0,closing=Math.max(0,(front?1:-1)*(speed-other));
 const touch=os+(lateral-os)*entry,glance=Math.abs(touch)>limit*.71;
 const opposed=other<0,shock=clamp(closing/34);
 let dx=0,dv=0;
 if(glance||opposed||!front){
   let side=sign;
   if(Math.abs(lane+side*(limit+.05))>width)side=-side;
   offset=lane+side*(limit+.04);
   sideSpeed=side*(.83+shock*2.03);bearing=Math.atan2(sideSpeed,Math.max(8,Math.abs(speed)));
   bank-=side*.11*shock;
   dv=-Math.max(0,speed)*(glance?.14:opposed?.88:.03);
   if(!front&&!glance&&other>0)dv=Math.min(4,closing*.53)
 }else{
   dx=Math.max(-4,Math.min(0,delta-long-.04));
   dv=-Math.min(Math.max(0,speed),1.08*closing);
 }
 if(gdSim.trafficImpulse)gdSim.trafficImpulse(dv,dx);
 else{
   const s=gdSim.state();
   for(let i=0;i<6;i++){s.x[i]+=dx*PX_PER_M/GD_S;s.vx[i]+=dv*PX_PER_M/(GD_S*GD_TIME_SCALE*.75)}
 }
 if(!f.lastHit||raceTime-f.lastHit>.72){
   if(closing>1||glance){
     hits++;chain=0;slowUntil=raceTime+(glance?.19:.31);f.lastHit=raceTime;
     const hard=front&&!glance&&opposed&&closing>22;
     if(hard)gdSim.setCrash('traffic');
     gdFeatures.popup(hard?'Лобовой удар':glance?'Боковой контакт':front?'Удар в бампер':'Удар сзади','#ff8954','contact')
   }
 }
 return true
}
function highwayTraffic(d,lat){
 if(full&&(d<55||d>N-55)){for(const g of gates)g.post.visible=false;for(const f of flow)f.car.visible=false;for(const f of flags)f.gate.visible=false;for(const f of fences){f.car.visible=false;for(const b of f.bits)b.visible=false}if(patrol)patrol.car.visible=false;return}if(!flow.length){if(!full&&d>N-14)return;createFlow()}
 if(!window.tcReel?.shot&&!raceTime&&lastD>0)resetFlow();
 for(const {gate,dist} of flags){gate.visible=dist-d<180&&dist-d>-10;if(gate.visible)positionItem(gate,0,dist,false)}
 for(const f of flow){
  const z=f.z+trafficTime*f.v+(f.race!=null?9.2*Math.sin(.35*raceTime+f.race):0),delta=z-d,car=f.car;
  car.visible=delta<151&&delta>-14&&(full?z<N-62&&z>55:z<N-69&&z>60&&d>54&&d<N-55);
  if(!car.visible)continue;
  if((f.ramp||f.payload)&&(f.payload||f).z+f.v*trafficTime>N-112&&!f.taken&&!f.payload?.taken){car.visible=false;continue}
  const lane=laneAt(f,raceTime,z),gap=Math.abs(lat-lane),limit=(window.tcFour?1.84:1.18)+(f.truck?.36:0);
  if(f.ramp){positionItem(car,lane,z,false);continue}
  if(!window.tcReel?.shot&&started&&mode==='play'&&!paused&&d>57&&d<N-57&&Math.abs(delta)<13){
   if(roadImpact(f,delta,lane,lat,limit,d)){f.decided=true}
   if(!f.decided&&delta<(f.truck?7:5)&&delta>-4&&d>lastD&&!launch){
    f.gap=Math.min(f.gap,gap);
    if(delta<.45){
     f.decided=true;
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
  const x=lane;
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
 city.aspect=a;city.near=.06;city.far=750;city.fov=Math.max(46,Math.min(69,100/a))+12*Math.tanh(v/20)+(full&&boostEnd>raceTime?4:0)-5.4*(window.tcLens||0);city.updateProjectionMatrix();
 const seat=window.tcFour==='quad'?1.69:window.tcFour==='buggy'?1.43:window.gdRC?.current?.()==='unicycle'?1.315:1.37;
 city.position.set(travel,ground+seat+jump,-d);
 city.rotation.order='YXZ';city.rotation.set(pitch-.086+nose-.48*Math.sin(nose),physicalSteer()?-bearing*.55*k:-sideSpeed*.015,physicalSteer()?-bank*.31*k:-sideSpeed*.017,'YXZ');city.updateMatrixWorld(true);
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
 window.tcHelmet.dash(args,barInput(),Math.sin(nose));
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
let passArt=null;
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
   const ridge=plan.ridges&&d+A>=def.tourStart;
    if(ridge){passArt??=ridgeLandmarks(T,plan,args.ground);if(passArt){passArt.userData.animate98(d+A,raceTime);scene.add(passArt)}}
    try{r.render(scene,view);window.tcWeather.camera(view)}finally{if(passArt?.parent===scene)scene.remove(passArt);clear?.();undo?.()}return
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
  city.fov=2*Math.atan(mix(h,shot?(5.9-shot.push*.85)/(shot?.photo?.z||1):7.3+v*.02+.43*jump+.81*thrust-2.1*(window.tcArrival||0),orbit)*.5/radius)*180/Math.PI-5.7*(window.tcLens||0);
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
  if(!window.tcReel?.shot)window.tcArcade?.highway(roadToGame,A,N,wheelAt,d,orbit,travel,positionItem);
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
 passArt?.dispose?.();passArt?.geometry.dispose();passArt?.material.dispose();passArt=null;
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
return {get pitch(){return tilt},get rate(){return launch?.turnRate||0},get hang(){const v=launch?.v||0;return launch?.air!=null?Math.max(0,(v+Math.sqrt(v*v+57.2))/10.4-(raceTime-launch.air)):0},get flying(){return launch?.air!=null&&flightY>0},fmxCredit(n){score+=n},get nitro(){return full&&raceTime<boostEnd},get jumping(){return !!launch},snapshot:()=>{const values=full?[offset,sideSpeed,trafficTime,flightY,tilt,chase?.side||0,chase?.lead||0,clamp((boostEnd-raceTime)*2),raceTime-signalAt<.15&&jumps?1:0]:[offset,sideSpeed,trafficTime];if(physicalSteer())values.push(bearing,fork,bank);return values},get stats(){if(plan.action)return roadStats();return full||(dNow()>24&&dNow()<N-24)?{passes,hits,score,closeCalls,...(full?{jumps,boosts,broken,escaped,gateHits}:{} )}:null},get slowed(){return raceTime>0&&raceTime<slowUntil},plan,render,readSteering,drawSteering,release,task,get ready(){return ready},get fallback(){return simple}}
}
// A tag owns its payload even if the player changes stages while a request is in flight.
window.rideZone=window.mountRoute=(...args)=>document.currentScript?.onPacket?.(...args);
window.firstGasLoading=function(enabled){
 const p=enabled&&mode!=='menu'?currentPlan():null;
 if(active&&active.plan!==p){active.release();active=null}
 if(p&&!active)active=p.roofOnly?roofRun(p):createStage(p);
 const busy=load(enabled);
 if(active&&!active.ready){window.tcMix?.loading(true);return true}
 return busy
};
window.firstGasMaster=args=>{
 const stage=active&&active.plan===currentPlan();
 try{
   if(stage&&active.plan.roofOnly)return active.render(args);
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
window.draw=function(){draw();active?.drawSteering();ridgeBadge()};
window.tcRoads={runLeg,version:'3.7',get pitch(){return active?.pitch||0},get rate(){return active?.rate||0},get hang(){return active?.hang||0},get flying(){return !!active?.flying},fmxCredit:n=>{if(n>0&&beaconRun?.active&&beaconRun?.p===active?.plan)beaconRun.fmx++;active?.fmxCredit(n)},snapshot:()=>active?.snapshot(),get stats(){return active?.stats},get arcadePlan(){return currentPlan()},get route(){return currentPlan()?.label},get ready(){return !!active?.ready}};
if(mode==='menu'&&currentPlan()){gdSim=null;gdCur=null;gdLevelKey='';loadLevel(lvl)}
})();