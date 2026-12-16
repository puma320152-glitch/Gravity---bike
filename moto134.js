// Tilt Crest · eleven workshop builds. Geometry is shared, poses and paint are private.
(()=>{
 'use strict';
 const base=new URL('world/',new URL('.',document.currentScript.src));
 // seat (x,y), grip (x,y,z), peg (x,y,z), front and rear tyre half-width
 const fit={
   ember:[-.318,.472,.277,.588,.253,-.379,-.022,.234,.074,.103],
   seraph:[-.294,.501,.287,.516,.235,-.329,.032,.225,.065,.088],
   kraken:[-.214,.554,.145,.718,.286,-.238,.070,.251,.116,.116],
   onyx:[-.199,.422,.26,.507,.263,-.121,-.082,.27,.121,.15],
   ronin:[-.281,.554,.299,.597,.278,-.198,.004,.211,.07,.096],
   mantis:[-.212,.495,.306,.58,.264,-.187,-.023,.229,.079,.108],
   vesper:[-.258,.378,.081,.657,.297,.097,-.128,.218,.067,.125],
   solstice:[-.176,.49,.219,.54,.251,-.137,-.034,.237,.091,.114],
   pulse:[-.177,.43,.219,.469,.223,-.171,-.092,.218,.114,.137],
   jackal:[-.27,.52,.296,.70,.308,-.171,-.044,.197,.079,.103],
   helios:[-.206,.46,.318,.534,.247,-.215,.023,.215,.073,.104]
 };
 const pending=new Map(),has=id=>Object.hasOwn(fit,id);
 function decode(id,buf){
  const d=new DataView(buf),T=window.THREE;
  if(d.byteLength<52||new TextDecoder().decode(new Uint8Array(buf,0,12))!=='TC13'+id.padEnd(8,' '))throw Error('Wrong model: '+id);
  let p=12;
  const geo=[];
  for(let i=0;i<5;i++){
   const n=d.getUint32(p,true),l=d.getUint32(p+4,true);p+=8;
   if(!n||!l||l%3||n>65535||p+n*9+l*2>buf.byteLength)throw Error('Incomplete model: '+id);
   const a=new Float32Array(n*3),c=new Float32Array(n*3),index=new Uint16Array(l);
   for(let j=0;j<a.length;j+=3,p+=9){
     for(let k=0;k<3;k++){
       a[j+k]=d.getInt16(p+k*2,true)*.0001;
       const v=d.getUint8(p+6+k)/255;c[j+k]=v*v
     }
   }
   for(let j=0;j<l;j++,p+=2){
    const v=d.getUint16(p,true);if(v>=n)throw Error('Bad mesh: '+id);index[j]=v
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.BufferAttribute(a,3));g.setAttribute('color',new T.BufferAttribute(c,3));g.setIndex(new T.BufferAttribute(index,1));
   if(i===1||i===2){
     const w=fit[id][7+i];
     g.userData.section114=[[.289,w*.32],[.282,w*.71],[.251,w]]
   }
   g.computeVertexNormals();g.computeBoundingSphere();geo.push(g)
  }
  if(p!==buf.byteLength)throw Error('Invalid length: '+id);
  return geo
 }
 async function load(id){
   if(!has(id))throw Error('Unknown model '+id);
   if(!pending.has(id)){
    pending.set(id,(async()=>{
      const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),15000);
      try{
       const r=await fetch(new URL(id+(['ember','seraph','kraken'].includes(id)?'134.dat':['onyx','ronin','mantis','vesper'].includes(id)?'132.dat':'131.dat'),base).href,{signal:ac.signal});
       if(!r.ok)throw Error('Bike '+id+' HTTP '+r.status);
       return decode(id,await r.arrayBuffer())
      }finally{clearTimeout(timer)}
    })().catch(err=>{pending.delete(id);throw err}))
   }
   const parts=await pending.get(id),T=window.THREE,scene=new T.Group();
   const mat=new T.MeshBasicMaterial({vertexColors:true,fog:false,toneMapped:false,side:T.DoubleSide});
   parts.forEach((g,i)=>{
     const mesh=new T.Mesh(g,mat);mesh.name=['evBody','evFront','evRear','evFork','evArm'][i];
     mesh.position.x=i===1?.64:i===2?-.64:0;scene.add(mesh)
   });
   const [x,y,hx,hy,hz,fx,fy,fz]=fit[id];
   function pin(name,a,b,c){const p=new T.Object3D();p.position.set(a,b,c);p.name=name;scene.add(p)}
   pin('hips',x,y,0);
   for(const side of [-1,1]){
    const lr=side<0?'L':'R';pin('hand_'+lr,hx,hy,side*hz);pin('foot_'+lr,fx,fy,side*fz)
   }
   return {scene,animations:[]}
 }
 window.tcMoto131={load,has}
})();
