'use strict';
// Coordinates in metres. Source profiles from the 40 playable campaign levels, sampled every 2 metres.
const {sin,cos,atan2,hypot,abs,min,max,PI,sqrt,floor}=Math,TAU=2*PI;
const clamp=(v,a=0,b=1)=>max(a,min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,soft=(x)=>{x=clamp(x);return x*x*(3-2*x)};
const X=[0],Z=[0],nodes=[],bins=new Map(),cell=64,key=(x,z)=>x*4096+z;
for(let i=0;i<4;i++){
 for(let axis of [X,Z]){
  let list=MAPS.slice(i*10+(axis===X?0:5),i*10+(axis===X?5:10));
  axis.push(axis[i]+floor(min(...list.map(m=>m.L))*.976));
 }
}
for(let row=0;row<5;row++)for(let col=0;col<5;col++)nodes.push({x:X[col],z:Z[row],id:row*5+col,links:[]});
for(let [id,m] of MAPS.entries()){
 const s=m.season-1,j=m.index,h=j<5,l=[1,0,2,3,4][j%5];
 const a=nodes[h?l*5+s:s*5+l],b=nodes[a.id+(h?1:5)],D=h?b.x-a.x:b.z-a.z;
 const data=Array.from(m.ys.replace(/(.)(\d+)\./g,(_,c,n)=>c.repeat(+n)),c=>(c.charCodeAt(0)-16384)/50);
 let n=data.length-1;if(n!==Math.ceil(m.L/2))throw Error(m.name);
 const w=2*PI*max(1,Math.round(D/1950)) / D,ph=id*2.75;
 const raw=new Float64Array(n+1),dist=Float64Array.from(raw);
 for(let i=0;i<=n;i++){
  let u=i*D/n,bound=min(u,D-u);
  raw[i]=(sin(w*u+ph)+.21*sin(2*w*u+ph*.4)+.068*sin(4*w*u-ph))*soft((bound-62)/440)*min(1,bound/670);
 }
 function length(amp){for(let i=1;i<=n;i++)dist[i]=dist[i-1]+hypot(D/n,amp*(raw[i]-raw[i-1]));return dist[n]}
 let lo=0,hi=1300;
 for(let t=0;t<23;t++){let mid=(lo+hi)*.5;if(length(mid)>m.L)hi=mid;else lo=mid}
 length(hi);
 const step=m.L/n,px=new Float32Array(n+1),pz=new Float32Array(n+1),py=new Float32Array(n+1);
 for(let i=0,k=0;i<=n;i++){
  let v=i*step;while(k<n-1&&dist[k+1]<v)k++;
  const t=(v-dist[k])/(dist[k+1]-dist[k]),u=D*(k+t)/n,f=hi*lerp(raw[k],raw[k+1],t);
  px[i]=a.x+(h?u:f);pz[i]=a.z+(h?f:u);
  let avg=0;for(let j=-3;j<=3;j++)avg+=data[clamp(i+j,0,n)]*(4-abs(j))/16;
  py[i]=avg*soft((min(v,m.L-v)-32)/46);
 }
 for(let i=1;i<=n;i++)py[i]=clamp(py[i],py[i-1]-.62,py[i-1]+.62);
 for(let i=n-1;i>=0;i--)py[i]=clamp(py[i],py[i+1]-.62,py[i+1]+.62);
 Object.assign(m,{px,pz,py,n,id,step,a:a.id,b:b.id,angle:h?PI*.5:0});
 a.links.push({id,to:b.id,angle:m.angle});b.links.push({id,to:a.id,angle:m.angle+PI});
 for(let i=0;i<n;i+=6){
  const k=key(floor(px[i]/cell),floor(pz[i]/cell));if(!bins.has(k))bins.set(k,[]);
  bins.get(k).push([m,i,min(i+6,n)])
 }
}
function asphalt(m,d){
 return max(1-soft((min(d,m.L-d)-30)/19),...([m.A,m.B].map(v=>soft((d-v+12)/22)*soft((v+m.N-d+12)/22))));
}
function sample(m,s,r=0){
 const u=clamp(s/m.step,0,m.n),i=min(floor(u),m.n-1),t=u-i,k=max(0,i-1),j=min(m.n,i+2);
 const a=atan2(m.px[j]-m.px[k],m.pz[j]-m.pz[k]);
 return {x:lerp(m.px[i],m.px[i+1],t)+r*cos(a),z:lerp(m.pz[i],m.pz[i+1],t)-r*sin(a),y:lerp(m.py[i],m.py[i+1],t),a}
}
function nearest(x,z,radius=1){
 const cx=floor(x/cell),cz=floor(z/cell);
 let best=Infinity,hit=null,bp=0;
 for(let i=cx-radius;i<=cx+radius;i++)for(let j=cz-radius;j<=cz+radius;j++){
  const blocks=bins.get(key(i,j));if(!blocks)continue;
  for(const [m,k,l]of blocks){
   const dx=m.px[l]-m.px[k],dz=m.pz[l]-m.pz[k],rx=x-m.px[k],rz=z-m.pz[k],t=clamp((rx*dx+rz*dz)/(dx*dx+dz*dz)),sq=(rx-dx*t)**2+(rz-dz*t)**2;
   if(sq<best){best=sq;hit=m;bp=k+t*(l-k)}
  }
 }
 if(!hit)return {dist:1e6,y:0};
 const i=min(floor(bp),hit.n-1),t=bp-i;
 return {m:hit,d:bp*hit.step,dist:sqrt(best),y:lerp(hit.py[i],hit.py[i+1],t)}
}
// All coordinates are world metres. A shore can only occupy the strip outside the shoulders.
// Choose a low stretch between cities on each route, without cutting into intersections.
for(const m of MAPS){
 const lo=m.A+m.N+140,hi=m.B-140;
 let score=1e9,center=(lo+hi)*.5;
 for(let s=lo;s<=hi;s+=22){
  let top=-Infinity,bot=Infinity;
  for(let k=-78;k<=78;k+=13){const y=sample(m,s+k).y;top=max(top,y);bot=min(bot,y)}
  const rank=(top-bot)+.013*abs(s-(lo+hi)*.5);
  if(rank<score){score=rank;center=s}
 }
 const length=73+m.id%5*6;
 let low=Infinity;for(let k=-length;k<=length;k+=6)low=min(low,sample(m,center+k).y);
 m.lagoon={center,length,sign:m.id%2?1:-1,level:low-1.65,name:({snow:'Ледяная бухта',desert:'Оазис',night:'Лунная заводь',mud:'Камышовый берег'})[m.theme]||'Горное озеро'};
}
function shore(x,z,r){
 if(!r.m||r.dist<10||r.dist>=61)return -1;
 const L=r.m.lagoon,u=(r.d-L.center)/L.length;
 if(abs(u)>1.22)return -1;
 const q=sample(r.m,r.d);
 if(((x-q.x)*cos(q.a)-(z-q.z)*sin(q.a))*L.sign<0)return -1;
 const w=(r.dist-34-2.3*sin(r.d*.076))/19;
 return 1-u*u-w*w+.047*sin(x*.25+z*.21)+.041*cos(z*.36-x*.15);
}
function land(x,z,r=nearest(x,z)){
 if(r.dist<=9)return r.y;
 const bed=bedrock(x,z,r);
 const wet=shore(x,z,r);r.water=wet;

 if(r.dist<10||r.m&&r.dist<100&&r.m.shelf?.some(s=>abs(r.d-s)<87))return bed;
 const t=soft((r.dist-16)/49);
 const ridge=1-abs(.55*sin(x*.019+sin(z*.015))+.45*cos(z*.031+x*.007));
 const y=bed+t*(ridge*ridge*(21+14*cos(.013*x-.016*z))+7*sin(.046*z+.031*x));
 return wet>-.32?lerp(y,r.m.lagoon.level+.31,soft((wet+.32)/.38)):y
}

function bedrock(x,z,r){
 const a=sin(.028*x+.6*cos(.023*z))*cos(.026*z)+.45*sin(.067*x+.031*z)+.16*sin(.13*x-.12*z);
 const height=4+11*a+6*sin(x*.008+z*.015);
 if(!r.m)return height;
 if(r.dist>10&&r.dist<98&&r.m.shelf){
  for(const center of r.m.shelf){
   let t=abs(center-r.d);
   if(t>=79)continue;
   const p=sample(r.m,r.d);
   if((x-p.x)*cos(p.a)-(z-p.z)*sin(p.a)>=0)continue;
   const k=soft((r.dist-10)/17)*soft((98-r.dist)/27)*soft((79-t)/31);
   return lerp(lerp(r.y,height,soft((r.dist-37)/21)),r.y+9+3*a,k);
  }
 }
 if(r.dist>=58)return height;
 const paved=asphalt(r.m,r.d),flat=9+28*paved;
 return lerp(r.y, height,soft((r.dist-flat)/(58-flat)))
}

const T=THREE, $=id=>document.getElementById(id),S=new T.Scene(),cam=new T.PerspectiveCamera(68,1,.045,1600);
const renderer=new T.WebGLRenderer({canvas:$('gl'),antialias:devicePixelRatio<1.4,powerPreference:'high-performance',alpha:false});
renderer.outputEncoding=T.sRGBEncoding;
const light=new T.HemisphereLight(0xe9f5ff,0xbc946f,1.2),sun=new T.DirectionalLight(0xffecc7,2.2);
sun.position.set(80,100,51);S.add(light,sun);
function size(){const w=innerWidth,h=innerHeight;renderer.setPixelRatio(min(devicePixelRatio,1.5,1450/w));renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
size();addEventListener('resize',size);
const U={phase:{value:0},mist:{value:new T.Vector3(.81,.872,.91)},night:{value:0},desert:{value:0},snow:{value:0}};
const util=`
uniform vec3 mist;uniform float night,snow,desert;
float hash(vec2 p){vec3 v=fract(vec3(p.xyx)*.1031);v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
float noise2d(vec2 p){vec2 u=fract(p),i=floor(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
float octave(vec2 p){return noise2d(p)*.55+noise2d(2.18*p)*.28+noise2d(4.41*p)*.12+noise2d(8.9*p)*.05;}
vec3 atmosphere(vec3 c,float dist){return mix(c,mist,smoothstep(39.,351.,dist));}
`;
const sky=new T.Mesh(new T.SphereGeometry(1150,48,20),new T.ShaderMaterial({uniforms:U,depthWrite:false,side:T.BackSide,
vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:util+`varying vec3 dir;void main(){
vec3 q=normalize(dir);float h=max(0.,q.y),g=max(0.,dot(q,normalize(vec3(.82,.27,-.47))));
vec3 c=mix(mist,mix(vec3(.082,.40,.71),vec3(.005,.012,.058),night),smoothstep(0.,.72,pow(h,.7)));
vec2 coord=q.xz*2.5/(.16+h);
float cloud=smoothstep(.46,.72,octave(coord+octave(coord*.7)))*smoothstep(.02,.26,h);
c=mix(c,vec3(1.,.985,.95)*(1.-.81*night),cloud*.83);
c+=vec3(1.,.77,.41)*(pow(g,10.)*.32+pow(g,240.)*.51+smoothstep(.9995,.9999,g))*(1.-night);
c+=night*step(.9986,hash(floor(q.xz*810.)))*smoothstep(.1,.25,h);
for(int i=0;i<3;i++){
 float k=float(i);vec2 u=normalize(q.xz+vec2(.0001))*vec2(4.4,5.3)+k*8.;
 float edge=(.041+.416*octave(u)+.072*octave(10.*u))*(1.-.225*k)-.043;
 vec3 cliff=mix(vec3(.145,.277,.31),vec3(.58,.31,.19),desert);
 float crag=octave(u*vec2(3.,4.)+q.y*vec2(19.,-25.));
 cliff=mix(cliff*(.5+crag),vec3(.795,.863,.94),smoothstep(.174,.252,q.y+.13*crag-.15*desert+.055*snow));
 c=mix(c,mix(cliff*(1.-.79*night),mist,.56-k*.139),1.-smoothstep(edge-.004,edge+.002,q.y));
}
c=mix(c,mist,1.-smoothstep(-.024,.112,q.y));gl_FragColor=vec4(c,1.);}`}));
sky.renderOrder=-2;S.add(sky);
const vertex=`attribute vec4 info;varying vec4 v;varying vec3 p;varying float dist;
void main(){p=position;v=info;vec4 eye=modelViewMatrix*vec4(position,1.);dist=length(eye.xyz);gl_Position=projectionMatrix*eye;}`;
function shader(body,more={}){return new T.ShaderMaterial({uniforms:{...U,...more},extensions:{derivatives:true},side:T.DoubleSide,vertexShader:vertex,fragmentShader:util+'varying vec4 v;varying vec3 p;varying float dist;'+body})}
const surface=shader(`
void main(){
 float x=abs(v.x),km=v.y,tar=v.z,fade=v.w;
 float grit=hash(floor(p.xz*49.)),stone=noise2d(p.xz*6.),grain=(grit-.5)*.12+(stone-.5)*.095;
 float wash=noise2d(p.xz*.29),rough=octave(p.xz*.086);
 float rut=abs(fract(x*.285)-.52);
 vec3 dirt=mix(vec3(.39,.232,.146),vec3(.74,.47,.23),desert)+rough*.17;
 dirt-=mix(.05,.139,smoothstep(.25,.75,wash))*(1.-smoothstep(.05,.24,rut));
 dirt=mix(dirt,vec3(.755,.81,.84),snow*.86);
 vec3 pavement=vec3(.203,.213,.23)+.096*rough+.037*wash-.034*smoothstep(.05,.3,rut);
 vec3 c=mix(dirt,pavement,tar)+grain;
 float dash=1.-step(3.7,mod(km,9.));
 float w=min(.23,.5*fwidth(x)+.015);
 float lines=max(1.-smoothstep(.062,.079+w,abs(x-6.71)),dash*(1.-smoothstep(.063,.077+w,x)));
 c=mix(c,vec3(.985,.978,.901),tar*lines*fade*(.67+.22*grit));
 c=mix(c,vec3(.964,.67,.15),tar*fade*(1.-smoothstep(.065,.08+w,abs(x-3.39)))*.8);
 c=mix(c,dirt*.83,smoothstep(7.08,7.41,x)*fade);
 float canopy=octave(p.xz*vec2(.073,.166)+.375);
 c*=.93+.11*smoothstep(.38,.62,rough);
 c*=1.-(1.-smoothstep(.33,.49,canopy))*.26*(.5+.5*smoothstep(0.,6.4,x));
 c*=mix(1.,.2+.85*(1.-smoothstep(4.,28.,dist)),night);
 gl_FragColor=vec4(atmosphere(c,dist),1.);
}`);
const hillside=shader(`uniform float phase;
void main(){
 vec3 n=normalize(cross(dFdx(p),dFdy(p)));if(n.y<0.)n=-n;
 float side=dot(n,normalize(vec3(.89,.79,.36))),sunlit=.53+.59*max(0.,side);
 float strata=sin(p.y*3.4+p.x*.46-p.z*.32+noise2d(p.xz*.35)*3.);
 float a=octave(p.xz*.104),g=(noise2d(p.xz*1.75)-.5)*.13;
 vec3 grass=mix(vec3(.105,.237,.127),vec3(.588,.64,.273),smoothstep(.17,.83,a))+g;
 grass=mix(grass,mix(vec3(.60,.267,.125),vec3(1.,.779,.448),a)+g,desert);
 vec3 rock=mix(vec3(.214,.229,.239),vec3(.543,.224,.111),desert);
 rock+=octave(p.xz*.46+vec2(p.y*.51))*vec3(.35,.32,.286)+strata*.042;
 vec3 c=mix(rock,grass,smoothstep(.63,.89,n.y+.18*(a-.5)));
 c=mix(c,vec3(.87,.933,.995)+g,snow*smoothstep(.42,.94,n.y));
 c*=sunlit*(1.-.765*night);
 if(v.x>-.14){
   float depth=smoothstep(.085,.72,v.x);
   c=mix(c,vec3(.79,.69,.513)*sunlit*(1.-.76*night),smoothstep(-.14,.058,v.x));
   vec3 eye=normalize(cameraPosition-p);
   float fres=pow(1.-clamp(eye.y,0.,1.),3.);
   vec2 uv=p.xz*vec2(1.25,3.6);
   float rip=noise2d(uv+vec2(.31,-.64)*phase)+.53*noise2d(uv*2.14-phase*.8);
   vec3 water=mix(vec3(.13,.678,.61),vec3(.021,.267,.379),depth);
   water=mix(water,vec3(.525,.817,.943),fres*(.37+.24*rip));
   water+=.38*smoothstep(1.13,1.46,rip)*(.33+fres)+.048*(rip-.7);
   water=mix(water,vec3(.58,.8,.91)+g+abs(strata)*.05,snow*.93);
   water=mix(water,vec3(.51,.95,.89),1.-smoothstep(.097,.145,v.x+.018*rip));
   c=mix(c,water*(1.-night*.67),smoothstep(.064,.102,v.x));
 }
 gl_FragColor=vec4(atmosphere(c,dist),1.);
}`);
const stonework=shader(`void main(){
 vec3 n=normalize(cross(dFdx(p),dFdy(p)));
 float light=.58+.49*max(0.,dot(n,normalize(vec3(.9,.8,.45))));
 float band=p.y*1.2+p.x*.19+p.z*.094+.48*noise2d(p.xz*.74);
 float grain=octave(p.xz*.68+vec2(p.y*1.05))-.44;
 vec3 c=mix(vec3(.46,.427,.388),vec3(.839,.376,.164),desert);
 c+=vec3(.19,.154,.107)*sin(band*2.25)+grain*.39;
 c*=v.x*(.71+.29*smoothstep(.005,.09,fract(band)));
 c=mix(c,vec3(.873,.911,.971),snow*smoothstep(.39,.87,n.y));
 gl_FragColor=vec4(atmosphere(c*light*(1.-.765*night),dist),1.);
}`);
const brush=shader(`void main(){
 vec3 c=mix(v.rgb,vec3(.8,.522,.25)*v.g*1.39,desert*.76);
 c=mix(c,vec3(.61,.702,.73)*(.47+v.g),snow*.79);
 gl_FragColor=vec4(atmosphere(c*(1.-.755*night),dist),1.);
}`);
const atlas=new T.TextureLoader().load('../alpine.webp');
const woods=shader(`uniform sampler2D atlas;
 void main(){vec4 t=texture2D(atlas,v.xy);if(t.a<.49)discard;
 vec3 c=t.rgb*v.z; c=mix(c,c*vec3(1.39,.845,.543),desert);
 c=mix(c,vec3(.925,.951,.997),snow*.75*smoothstep(.21,.55,t.g));
 gl_FragColor=vec4(atmosphere(c*(1.-.79*night),dist),1.);}`,{atlas:{value:atlas}});
const reflect=shader(`void main(){vec3 c=v.xyz;if(p.y-floor(p.y)>.79)c*=1.09;gl_FragColor=vec4(atmosphere(c*(1.-night*.39),dist),1.);}`);
class Batch{
 constructor(){this.p=[];this.v=[];this.i=[]}
 vertex(p,y,u,v,w,b=0){this.p.push(p.x,p.y+y,p.z);this.v.push(u,v,w,b)}
 join(i){this.i.push(i,i+1,i+2,i+2,i+1,i+3)}
 quad(a,b,h,y,c){const i=this.p.length/3;for(let dh of [y,h])for(let p of [a,b])this.vertex(p,dh,...c);this.join(i)}
 mesh(g,mat){if(!this.i.length)return;const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(this.p,3));geo.setAttribute('info',new T.Float32BufferAttribute(this.v,4));geo.setIndex(this.i);geo.computeBoundingSphere();let ob=new T.Mesh(geo,mat);g.add(ob)}
}
const tiles=new Map(),chunks=[],props=[];
// Irregular terraced outcrops. Four rings share the same footprint and bedding direction.
function ledge(batch,x,y,z,r,h,rand){
 const sides=8,start=batch.p.length/3,tilt=(rand()-.5)*.38,angle=rand()*PI;
 const widths=Array.from({length:sides},()=>.74+rand()*.33);
 for(let j=0;j<=4;j++){
  const q=[-.85,.07,.56,.89,1][j],scale=[1.12,1,.91,.7,.46][j];
  for(let k=0;k<sides;k++){
   const a=angle+k*TAU/sides,rad=widths[k]*scale*(.92+.14*rand())*r;
   const xx=x+rad*cos(a)+q*tilt*h,zz=z+.77*rad*sin(a);
   batch.vertex({x:xx,y:y+h*(q+.055*rand()+.047*sin(a)),z:zz},0,.59+.12*j+.072*rand(),0,0);
   if(j){
    const i=start+j*sides+k,b=start+j*sides+(k+1)%sides;
    batch.i.push(i-sides,i,b,b,b-sides,i-sides)
   }
  }
 }
 for(let i=1;i<sides-1;i++)batch.i.push(start+32,start+33+i,start+32+i)
}
function verge(m,i,j,g){
 const grass=new Batch(),timber=new Batch();
 let seed=(m.id+83)*91253+i*12953;
 const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)|0)>>>0)/4294967296;
 for(let n=i;n<j;n++){
  const d=n*m.step,edge=min(d,m.L-d);
  if(edge<33||asphalt(m,d)>.43)continue;
  for(const s of [-1,1]){
   const lake=m.lagoon.sign===s&&abs(d-m.lagoon.center)<m.lagoon.length;
   const fence=lake||sin(d*.032+m.id*3.44+s*1.65)>.49;
   if(fence){
    const a=sample(m,d,8.65*s),b=sample(m,d+.16,8.65*s),c=sample(m,d+m.step,8.65*s);
    timber.quad(a,b,.69,-1.13,[.269,.161,.09]);
    timber.quad(a,sample(m,d,8.82*s),.69,-1.13,[.41,.238,.122]);
    for(let h of [.1,.51]){
      timber.quad(a,c,h,h-.126,[.413,.24,.129]);
      timber.quad(a,c,h+.021,h,[.795,.578,.363])
    }
   }
   const density=.59+.34*sin(d*.248+s*17)+.23*cos(d*.137+1.18);
   for(let k=0;k<6;k++){
    if(random()>density)continue;
    const width=8.11+random()*1.57,pt=sample(m,d+random()*m.step,s*width);
    pt.y-=.045+min(.97,(width-7.52)*.492);
    const hue=random(),r=.19+random()*.41,h=.27+random()*.59;
    for(let blade=0;blade<5;blade++){
     const a=random()*TAU,dx=r*sin(a),dz=r*cos(a);
     const base={x:pt.x+dx*.57,y:pt.y,z:pt.z+dz*.57};
     const t=grass.p.length/3,w=.046+.071*random();
     grass.vertex(base,0,.084,.124,.036);
     grass.vertex({x:base.x+cos(a)*w,y:base.y,z:base.z-sin(a)*w},0,.19,.227,.045);
     grass.vertex({x:base.x+dx*.67,y:base.y,z:base.z+dz*.67},h*(.65+.52*random()),.25+.52*hue,.481+.31*hue,.088+.15*hue);
     grass.i.push(t,t+1,t+2)
    }
    if(hue>.824&&m.theme!=='desert'&&m.theme!=='snow'){
     const col=hue>.93?[1,.731,.085]:[.838,.561,1];
     grass.quad(pt,{x:pt.x+.082,y:pt.y,z:pt.z+.057},h*.91,h*.91-.088,col);
     grass.quad(pt,{x:pt.x-.06,y:pt.y,z:pt.z+.083},h*.94,h*.91-.059,col)
    }
   }
  }
 }
 grass.mesh(g,brush);timber.mesh(g,reflect)
}

function roadSegment(m,i,j){
 const g=new T.Group(),b=new Batch(),posts=new Batch();
 let prev;
 for(let n=i;n<=j;n++){
  const d=n*m.step,pave=asphalt(m,d),edge=min(d,m.L-d),fade=soft((edge-11)/8),k=b.p.length/3;
  for(let r of [-10,-7.52,7.52,10]){
   const v=sample(m,d,r);
   b.vertex(v,abs(r)>8?-1.35:(m.id%2)*.006,r,d,pave,fade)
  }
  if(n>i)for(let l=0;l<3;l++)b.i.push(k+l-4,k+l-3,k+l,k+l,k+l-3,k+l+1);
  if(n%7===0&&edge>19){
   for(let s of [-1,1]){
    let a=sample(m,d,s*7.95),z=sample(m,d+.15,s*7.95),e=sample(m,d,s*8.13);
    for(const w of [z,e]){
      posts.quad(a,w,.85,-.56,[.83,.84,.803]);posts.quad(a,w,1.06,.85,s===1?[1,.26,.077]:[1,.835,.27]);
    }
    if(pave>.5&&prev&&edge>36){
      posts.quad(prev[s],a,.65,.459,[.58,.634,.672]);posts.quad(prev[s],a,.68,.65,[.94,.94,.955])
    }
   }
   prev={'-1':sample(m,d,-7.95),1:sample(m,d,7.95)}
  }
 }
 b.mesh(g,surface);posts.mesh(g,reflect);verge(m,i,j,g);S.add(g);return g
}
function tile(a,b){
 const g=new T.Group(),t=new Batch(),trees=new Batch(),crags=new Batch();
 let id=(Math.imul(a,145341)+Math.imul(b,753021)+971)|0;
 const rand=()=>((id=(Math.imul(id,1664525)+1013904223)|0)>>>0)/4294967296;
 for(let j=0;j<=16;j++)for(let i=0;i<=16;i++){
  const x=a*96+i*6,z=b*96+j*6,r=nearest(x,z),y=land(x,z,r)-.31-.75*(1-soft((r.dist-9)/7))*(1-soft(((r.water??-1)+.22)/.26));
  t.vertex({x,y,z},0,r.water??-1,0,0);if(i<16&&j<16){const k=i+j*17;t.i.push(k,k+17,k+1,k+1,k+17,k+18)}
 }
 for(let i=0;i<10;i++){
   const x=(a+rand())*96,z=(b+rand())*96,r=nearest(x,z);
   if(r.dist<24||r.dist>95||asphalt(r.m,r.d)>.28||shore(x,z,r)>-.55)continue;
   const q=sample(r.m,r.d),side=Math.sign((x-q.x)*cos(q.a)-(z-q.z)*sin(q.a));
   const ridge=side!==r.m.lagoon.sign;
   if(!ridge&&abs(r.m.lagoon.center-r.d)<125)continue;
   const radius=min(5+rand()*9,(r.dist-11)*.68);
   const h=radius*(ridge?1.32:1)*(.73+rand())*(r.m.theme==='desert'?1.43:1);
   ledge(crags,x,land(x,z,r)-2.3,z,radius,h,rand)
 }
 for(let i=0;i<155;i++){
  const x=(a+rand())*96,z=(b+rand())*96,r=nearest(x,z);
  if(r.dist<14.2)continue;
  const urban=r.m&&asphalt(r.m,r.d)>.55&&r.dist<64;
  if(urban&&r.dist<54)continue;
  if(shore(x,z,r)>-.18)continue;
   const y=land(x,z,r)-1.41;
   const copse=sin(x*.097+z*.026)+cos(z*.12-.038*x);
   if(copse<-.52&&rand()>.18)continue;
  if(r.m?.theme==='desert'&&rand()<.77)continue;
   const rock=rand()<.052,sx=rock?(rand()>.5?1:2)/3:(rand()>.5?1/6:0),span=rock?1/3:1/6;
  if(rock&&r.dist<24)continue;
  const h=3.2+rand()*10+max(0,copse)*2.1,w=rock?h*.69:h*.292,shade=.66+rand()*.52;
  const angle=rand()*PI;
  for(let m=0;m<2;m++){
   let dx=w*cos(angle+m*PI/2),dz=w*sin(angle+m*PI/2),k=trees.p.length/3;
   for(let h0 of [0,1])for(let s of [-1,1])trees.vertex({x:x+dx*s,y,z:z+dz*s},h*h0,sx+(s>0?span-.001:.001),h0,shade*(.68+.32*h0));
   trees.join(k)
  }
 }
 t.mesh(g,hillside);trees.mesh(g,woods);crags.mesh(g,stonework);S.add(g);return g
}
for(const m of MAPS)for(let i=0;i<m.n;i+=96){
 const j=min(m.n,i+96),p=sample(m,(i+j)*.5*m.step);chunks.push({m,i,j,x:p.x,z:p.z})
}
function discard(g){S.remove(g);for(let obj of g.children)obj.geometry.dispose()}
let groundKey=-1;
function stream(x,z,force){
 const a=floor(x/96),b=floor(z/96);
 for(const c of chunks){
  const dist=(c.x-x)**2+(c.z-z)**2;
  if(dist<445**2&&!c.g)c.g=roadSegment(c.m,c.i,c.j);
  if(dist>510**2&&c.g){discard(c.g);c.g=null}
 }
 const k=key(a,b);if(k===groundKey&&!force)return;groundKey=k;
 for(const [id,g] of tiles)if(abs(g.userData.a-a)>4||abs(g.userData.b-b)>4){discard(g);tiles.delete(id)}
 for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
   const q=key(a+i,b+j);if(tiles.has(q))continue;
   const g=tile(a+i,b+j);g.userData={a:a+i,b:b+j};tiles.set(q,g)
 }
}

const driver={x:0,z:0,y:0,v:0,vy:0,a:0,fork:0,bank:0,pitch:0,spin:0,grounded:true};
const keys=new Set(),touch=new Map(),held=k=>keys.has(k)||[...touch.values()].includes(k);
let current=MAPS[0],seconds=0,lastSafe=[0,0,1],distance=0;
const wrap=a=>atan2(sin(a),cos(a));
function place(m,s,sign=1){
 driver.relocated=true;
 const p=sample(m,s);
 Object.assign(driver,{x:p.x,z:p.z,y:p.y,v:0,vy:0,a:p.a+(sign<0?PI:0),fork:0,bank:0,pitch:0,spin:0,grounded:true});
 current=m;lastSafe=[m.id,s,sign];touch.clear();keys.clear()
}
function physics(h,gas,brake,dir){
 const p=driver,r=nearest(p.x,p.z),on=r.dist<=8,hit=r.m&&r.dist<31,grip=on?1:.62;
 if(hit)current=r.m;
 const speed=abs(p.v),ground=land(p.x,p.z,r);
 let delta=0;
 if(on){
  const sign=cos(p.a-sample(r.m,r.d).a)>0?1:-1,axis=sign<0?PI:0;
  if(p.grounded&&r.dist<6)lastSafe=[r.m.id,r.d,sign];
  // Gentle high-speed line assistance only. Ignore it when choosing an exit.
  const look=clamp(speed*.84,4,34),next=sample(r.m,r.d+look*sign);
  const straight=sample(r.m,r.d+sign*2).a+axis;
  const course=wrap(atan2(next.x-p.x,next.z-p.z)-p.a);
  const steeringRoom=soft((min(r.d,r.m.L-r.d)-16)/22);
  if(abs(wrap(straight-p.a))<.81&&steeringRoom>0){
    const help=soft((speed-3)/8)*steeringRoom;
    delta=clamp(course*2*speed/look,-1.18,1.18)*help*(dir?.28:1);
  }
 }
 const maxSteer=Math.atan(1.33*min(.61,(on?17:9)/max(speed*speed,1)));
 p.fork+=(dir*maxSteer-p.fork)*(1-Math.exp(-h*(dir?12:34)));
 if(!dir&&abs(p.fork)<.001)p.fork=0;
 const omega=p.grounded?(delta-p.v*Math.tan(p.fork)/1.33):0;
 p.a=wrap(p.a+omega*h);
 p.bank+=(clamp(-Math.atan(omega*p.v/12),-.76,.76)-p.bank)*(1-Math.exp(-h*7));
 const fx=sin(p.a),fz=cos(p.a);
 const height=d=>land(p.x+fx*d,p.z+fz*d);
 const grade=clamp((height(1.1)-height(-1.1))/2.2,-.56,.56);
 if(p.grounded){
  let force=(gas?10.6*grip:0)-(brake?(p.v>.15?18:4.8):0)-.0064*p.v*speed;
  if(!on&&speed>8)force-=min(14,(speed-8)*3);
  if(speed>.45||gas)force-=grade*9;
  p.v=clamp(p.v+force*h,-5,42);
  if(!gas&&!brake)p.v=Math.sign(p.v)*max(0,abs(p.v)-h*1.35);
 }
 const step=p.v*h;
 p.x+=fx*step;p.z+=fz*step;p.spin+=step/.30;distance+=abs(step);
 const y=land(p.x,p.z);
 if(p.grounded){
  if(p.vy>1.7&&p.vy>(y-ground)/h+1.25&&speed>7)p.grounded=false;
  else{p.y=y;p.vy=lerp(p.vy,(y-ground)/h,.6)}
 }
 if(!p.grounded){
  p.vy-=15*h;p.y+=p.vy*h;
  if(p.y<=y){p.y=y;p.vy=0;p.grounded=true}
 }
 const pitch=p.grounded?Math.atan(grade)*.42:clamp(atan2(p.vy,max(8,speed))*.47,-.26,.27);
 p.pitch+=(pitch-p.pitch)*(1-Math.exp(-h*8));
 p.x=clamp(p.x,-950,X[4]+950);p.z=clamp(p.z,-950,Z[4]+950)
}

const bike={vx:0},PX_PER_M=1,steerTrial=true;let raceTime=0,gasVis=0;
const cockpit=(()=>{
 let rig;const tau=TAU; function factoryFront({root,nodes:n}){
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
  scene.add(deck,new T.HemisphereLight(0xf6fbff,0x8a6c62,.76));deck.add(bars,wheel);
  const sun=new T.DirectionalLight(0xfff3de,1.52);sun.position.set(-2,4,3);scene.add(sun);
  const edge=new T.DirectionalLight(0x83caff,.8);edge.position.set(2,2,-3);scene.add(edge);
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
    if(stamp!==model||fit&&fit.paint!==null){
      if(fit){bars.remove(fit.top);fit.top.traverse(o=>{o.geometry?.dispose();if(o.userData.disposeMat){o.material.dispose();o.dispose?.()}})}
      stamp=model;fit=null;
      try{if(model)fit=src.cached||factoryFront(model)}catch(e){console.warn('Front assembly',e)}
      if(fit){fit.paint=null;bars.add(fit.top)}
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
   for(const group of [wheel,bars]){
     const x=group===bars?.372:.314,y=group===bars?.066:.091;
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
  function draw(speed,args,steer){
   const pilot='A';gloves.color.set({A:0xf279aa,B:0x7546c7,C:0xe24e21,D:0x0088ac}[pilot]);trim.color.set(pilot==='D'?0x63fff1:0xfff4fa);
   tyre.front.visible='moto140'!=='quad';tyre.spin.rotation.x=-(args.spin??bike.x/(PX_PER_M*.3));tyre.front.position.y=-.113-(args.touchDeck?.045:0)+clamp(args.sag||0,0,.075)*.42;tyre.front.rotation.y=steerTrial?0:steer*.16;
   const actual='moto140',wide=actual==='buggy';
   install(actual,args,steer);
   if(steerTrial){bars.rotation.y=-steer*.245;wheel.rotation.z=-steer*.74}
   if(actual!==id){
     id=actual;bars.visible=!wide;wheel.visible=wide;
     const deep={electric:.276,trail:.185,yellow:.174,naked:.106}[id]||0;
     pod.scale.setScalar(1-deep);pod.position.set(0,.026*deep,deep);
   }
   const ink={all:'fire'};
   const paint=ink.tank||ink.all;
   accent.color.set(paint&&'#ec4123'||({moto140:'#ec4824',moto175:'#d33813',moto220:'#ed2839',trail:'#1f72ed',electric:'#eb4141',naked:'#b7e621',yellow:'#ffd032'})[id]||'#e74621');
   crown.scale.x=id==='trail'?.74:id==='naked'||id==='yellow'?1.25:1;
   const hint='';
   const label=Math.round(speed*3.6),val=hint+label+'/'+id+'/'+gasVis;
   if(val!==prev){
    prev=val;const c=canvas.getContext('2d');c.fillStyle='#110f0e';c.fillRect(0,0,256,108);
    for(let i=0;i<22;i++){c.fillStyle=i>speed*.55?'#223340':i>16?'#ff5221':'#50ffcd';c.fillRect(8+i*11,8,8,12)}
    c.font='italic 900 68px Arial';c.fillStyle='white';c.textAlign='right';c.fillText(label,148,86);
    c.font='bold 20px Arial';c.fillStyle='#ff9f49';c.fillText('KM/H',232,85);
    c.fillStyle='#98d7fa';c.fillText(({moto140:'MX140',moto175:'MX175',moto220:'MX220',yellow:'YL',naked:'N-EV',electric:'EVO',trail:'TRAIL'})[id]||'TC',232,51);if(hint){c.fillStyle='#ffb44d';c.fillRect(0,0,256,108);c.fillStyle='#151224';c.font='900 47px Arial';c.textAlign='center';c.fillText(hint,128,72)}dial.needsUpdate=true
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
   draw(v,args,steer);deck.position.set(-steer*.009,touchLift-Math.max(.435,.75/aspect)*.704+.018*Math.sin(raceTime*8)*Math.min(.32,v*.026)+air*.086,-1+.065*air);
   deck.rotation.set(air*.26,steerTrial?0:steer*.055,-steer*.063);
   const old=r.autoClear,encoding=r.outputEncoding;r.outputEncoding=T.LinearEncoding;
   try{r.autoClear=false;r.clearDepth();r.render(scene,cam)}finally{r.autoClear=old;r.outputEncoding=encoding}
 }

 dash.prepare=factoryFront;return dash
})();
function createBike140Driver(THREE, root, opt = {}) {
  const N = n => root.getObjectByName(n);
  const B = {}; ['wheel_F', 'wheel_R', 'sprocket_F', 'steer', 'fork_slide', 'swingarm', 'shock_top', 'shock_bot', 'shock_spring'].forEach(n => {
    const o = N(n); B[n] = { o, q: o.quaternion.clone(), p: o.position.clone(), s: o.scale.clone() }; });
  const Y = new THREE.Vector3(0, 1, 0), qa = new THREE.Quaternion(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), m4 = new THREE.Matrix4();


  root.updateMatrixWorld(true); const rootInv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const PIV = opt.pivot ? new THREE.Vector3(...opt.pivot) : N('swingarm').getWorldPosition(new THREE.Vector3()).applyMatrix4(rootInv);
  const AXR = opt.axleR ? new THREE.Vector3(...opt.axleR) : N('wheel_R').getWorldPosition(new THREE.Vector3()).applyMatrix4(rootInv);
  const L = Math.hypot(AXR.x - PIV.x, AXR.y - PIV.y), b0 = Math.atan2(AXR.y - PIV.y, AXR.x - PIV.x);
  const TEETH = opt.teeth || [13, 48], TRAVEL = opt.travel || 0.30;
  const restShock = () => { root.updateMatrixWorld(true); return N('shock_top').getWorldPosition(v1).distanceTo(N('shock_bot').getWorldPosition(v2)); };
  const shockRest = restShock();

  function aimY(b, target) {
    const o = b.o; o.quaternion.copy(b.q); o.updateMatrixWorld(true);
    const par = o.parent; m4.copy(par.matrixWorld).invert();
    const cur = v1.copy(Y).applyQuaternion(b.q);
    const want = v2.copy(target).applyMatrix4(m4).sub(o.position).normalize();
    o.quaternion.copy(qa.setFromUnitVectors(cur, want).multiply(b.q));
  }

  function swingAngle(rise) {
    const y = Math.max(-L, Math.min(L, AXR.y - PIV.y + rise)); const b = Math.PI - Math.asin(y / L);
    let d = b - b0; d = ((d + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; return d;
  }
  return {
    swingAngle,

    set({ spin = 0, travelF = 0, travelR = 0, steer = 0 } = {}) {
      travelF = Math.max(0, Math.min(TRAVEL, travelF)); travelR = Math.max(0, Math.min(TRAVEL, travelR));
      B.wheel_F.o.quaternion.copy(B.wheel_F.q).multiply(qa.setFromAxisAngle(Y, -spin));
      B.wheel_R.o.quaternion.copy(B.wheel_R.q).multiply(qa.setFromAxisAngle(Y, -spin));
      B.sprocket_F.o.quaternion.copy(B.sprocket_F.q).multiply(qa.setFromAxisAngle(Y, -spin * TEETH[1] / TEETH[0]));
      B.steer.o.quaternion.copy(B.steer.q).multiply(qa.setFromAxisAngle(Y, steer));
      B.fork_slide.o.position.copy(B.fork_slide.p).addScaledVector(Y, travelF);
      B.swingarm.o.quaternion.copy(B.swingarm.q).multiply(qa.setFromAxisAngle(Y, swingAngle(travelR)));
      root.updateMatrixWorld(true);
      const top = N('shock_top').getWorldPosition(new THREE.Vector3()), bot = N('shock_bot').getWorldPosition(new THREE.Vector3());
      aimY(B.shock_top, bot); aimY(B.shock_bot, top);
      B.shock_spring.o.scale.set(1, top.distanceTo(bot) / shockRest, 1);
    },

    chainOffset(spin) { return -spin * (opt.sprocketR || 0.09081) * (opt.chainUPerM || 2.27608); },
  };
}
  const crewKit={
    A:['#ed2866','#fff5e7','#381931','#72eaff','07'],
    B:['#1264e8','#65f7e0','#0a1941','#ffbd48','21'],
    C:['#ff5618','#ffe257','#251926','#a2f3fe','38'],
    D:['#8331dd','#30ffda','#14152e','#ff50af','94']
  };
  const helmetCache={};
  function makeHelmet(id){
    const T=THREE;
    if(helmetCache[id])return helmetCache[id].clone();
    const [paint,trim,dark,glass,num]=crewKit[id],cv=document.createElement('canvas');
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
    helmetCache[id]=cap;return cap.clone()
  }
  function dressRider(root,b,id){
    const kit=crewKit[id],uniform={value:1},hair=[];
    const colors=kit.slice(0,3).map(hex=>new THREE.Color(hex));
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
          sh.uniforms.teamOn=uniform;
          colors.forEach((value,i)=>sh.uniforms['team'+i]={value});
          sh.vertexShader='varying vec3 restKit;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrestKit=position;');
          sh.fragmentShader='varying vec3 restKit; uniform float teamOn; uniform vec3 team0,team1,team2;\n'+sh.fragmentShader.replace('#include <output_fragment>',`
            float value=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));if(teamOn>.5){
              float y=restKit.y, w=abs(restKit.z);
              if(y>1.049)discard;
              float stripe=y+.32*w+.11*restKit.x;
              float chevron=abs(stripe-.971);
              float stripe2=abs(y-.4*restKit.x-.38);
              vec3 panel=team2;
              if(y>.68 || w>.186) panel=team0;
              if(chevron<.032 || stripe2<.021 || abs(y-.195)<.013) panel=team1;
              if(y>.985 || (y<.19&&restKit.x<0.) || (restKit.x>.14&&y<.83)) panel=team2;
              if(w>.114&&y<.63&&y>.21&&restKit.x>-.06)panel=team0;
              float seam=.03*step(.5,fract((y+restKit.x)*142.));
              float rim=pow(1.-abs(clamp(normal.z,-1.,1.)),3.);
              float form=clamp(.63+.41*dot(normal,normalize(vec3(.41,.8,.45))),.29,1.);
              outgoingLight=panel*(form+seam)*(.65+.35*min(1.,value*2.2))+.065*outgoingLight+.075*rim*team1;
            }
            #include <output_fragment>`)
        };
        m.needsUpdate=true
      }
    });
    const helmet=makeHelmet(id);helmet.quaternion.copy(b.head.getWorldQuaternion(new THREE.Quaternion())).invert();
    helmet.position.y=-.012;helmet.scale.setScalar(id==='B'?1:.96);b.head.add(helmet);
    return enabled=>{helmet.visible=enabled;uniform.value=enabled?1:0;for(const o of hair)o.visible=!enabled}
  }


// Lift the existing rider with the chassis. Solve the arms in bike space, in metres.
const chase={on:new URLSearchParams(location.search).get('view')==='chase',reset:true,rig:null};
const viewButton=$('view');
function viewLabel(){
 viewButton.hidden=!chase.rig;
 viewButton.textContent=chase.on?'От руля':'За байком';
 viewButton.title=chase.on?'Переключить на вид от руля':'Показать байк и гонщицу';
}
function switchView(){
 if(!chase.rig||!ready||frozen)return;
 chase.on=!chase.on;chase.reset=true;viewLabel()
}
viewButton.onclick=switchView;
function attachRider(root,nodes,person){
 const armature=new T.Group(),yaw=new T.Group(),chassis=new T.Group();
 yaw.rotation.y=-Math.PI/2;armature.add(yaw);yaw.add(chassis);
 const cast=createBike140Driver(T,root);
 nodes.bike140_rider.visible=false;
 const driveMat=nodes.bike140_chain?.material;
 const chain=driveMat?.map?.clone();
 if(chain){driveMat.map=chain;chain.needsUpdate=true}
 const V=T.Vector3,Q=T.Quaternion,point=o=>o.getWorldPosition(new V());
 const pilot=new T.Group(),bone={},rest={},Y=new V(0,1,0),Z=new V(0,0,1);
 pilot.add(person);
 person.traverse(o=>{
   if(o.isBone){bone[o.name]=o;rest[o.name]=o.quaternion.clone()}
   if(o.isMesh){o.frustumCulled=false;for(let mat of [o.material].flat())if(mat.map){mat.map.anisotropy=2;mat.roughness=.79;mat.emissiveIntensity=.12}}
 });
 const body=nodes.bike140_body;
 root.traverse(m=>{if(m.isMesh&&m.material.name==='M_Paint'){m.material.color.setHex(0xf43a0d);m.material.metalness=.21;m.material.roughness=.35}});
 for(const obj of [root,pilot])obj.traverse(m=>{if(m.isSkinnedMesh)m.frustumCulled=false});
 pilot.updateMatrixWorld(true);
 if(typeof document!=='undefined')dressRider(person,bone,'A')(true);
 const arms=['L','R'].map((s,i)=>{
  const u=bone['upperarm_'+s],f=bone['forearm_'+s],h=bone['hand_'+s],grip=nodes['grip_'+s];
  return {u,f,h,grip,side:i?1:-1,restHand:h.getWorldQuaternion(new Q()),elbow:f.position.clone(),wrist:h.position.clone(),offset:point(h).sub(point(grip))}
 });
 const localQ=(o,q)=>{o.quaternion.copy(o.parent.getWorldQuaternion(new Q()).invert().multiply(q));o.updateMatrixWorld(true)};
 function aim(o,child,to){
  const at=point(o),q=new Q().setFromUnitVectors(point(child).sub(at).normalize(),to.clone().sub(at).normalize());
  localQ(o,q.multiply(o.getWorldQuaternion(new Q())))
 }
 function bend(o,axis,r){localQ(o,new Q().setFromAxisAngle(axis,r).multiply(o.getWorldQuaternion(new Q())))}
 // Only solve in the canonical X-forward frame, before applying the road pitch and lean.
 const basis=new T.Group();basis.add(root,pilot);chassis.add(basis);
 function posture(steer,tuck,bank){
  for(let key in bone)bone[key].quaternion.copy(rest[key]);
  pilot.updateMatrixWorld(true);
  bend(bone.spine,Z,-tuck);bend(bone.neck,Z,tuck*.7);
  bend(bone.head,Y,-steer*.49-bank*.20);
  for(let a of arms){
   const {u,f,h,grip,side,elbow,wrist}=a;
   const P=point(u),goal=point(grip).add(a.offset.clone().applyAxisAngle(Y,-steer));
   const ray=goal.clone().sub(P),d=max(.0001,ray.length());ray.normalize();
   const reach=max(1,d/((elbow.length()+wrist.length())*.991));
   f.position.copy(elbow).multiplyScalar(reach);h.position.copy(wrist).multiplyScalar(reach);
   const L=elbow.length()*reach,K=wrist.length()*reach,t=(L*L-K*K+d*d)/(2*d);
   const pole=new V(-.33,-.61,side);pole.addScaledVector(ray,-pole.dot(ray)).normalize();
   const mid=P.clone().addScaledVector(ray,t).addScaledVector(pole,sqrt(max(0,L*L-t*t)));
   u.updateMatrixWorld(true);aim(u,f,mid);aim(f,h,goal);
   localQ(h,new Q().setFromAxisAngle(Y,-steer).multiply(a.restHand))
  }
 }
 const shadow=new T.Mesh(new T.PlaneGeometry(2.65,1.25),new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{strength:{value:1}},
  vertexShader:'varying vec2 st;void main(){st=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 st;uniform float strength;void main(){vec2 v=vec2((abs(st.x)-.48)*2.8,st.y*1.9);float a=.43*(1.-smoothstep(.0,1.,dot(st,st)))+.55*(1.-smoothstep(.01,1.,dot(v,v)));gl_FragColor=vec4(.014,.011,.02,strength*a);}'
 }));
 const floorRig=new T.Group();floorRig.add(shadow);shadow.rotation.x=-PI/2;
 S.add(floorRig,armature);armature.visible=floorRig.visible=false;
 const setVisible=v=>{armature.visible=v;floorRig.visible=v};
 const pose=(p,grade,sag,road,hover)=>{
  // Reset the outer frame so world-space bone queries stay in bike coordinates.
  armature.position.set(0,0,0);armature.quaternion.identity();yaw.rotation.y=0;chassis.rotation.set(0,0,0);chassis.position.set(0,0,0);
  armature.updateMatrixWorld(true);
  const spin=p.spin*.30/.286;
  cast.set({spin,steer:-p.fork,travelF:sag/.879,travelR:sag});
  if(chain)chain.offset.x=cast.chainOffset(spin);
  posture(p.fork,.13*clamp(abs(p.v)/31)+.08*clamp((sag-.02)*14),p.bank);
  armature.position.set(p.x,p.y+.008,p.z);
  armature.rotation.set(-grade,p.a,0,'YXZ');yaw.rotation.y=-PI/2;
  chassis.rotation.x=p.bank;chassis.position.y=(.286-sag)*cos(p.bank)+.054*abs(sin(p.bank));
  floorRig.position.set(p.x,road+.025,p.z);floorRig.rotation.set(-grade,p.a,0,'YXZ');
  shadow.rotation.order='YXZ';shadow.rotation.y=-PI/2;shadow.material.uniforms.strength.value=1-soft(hover/3);
  setVisible(true)
 };
 chase.rig={setVisible,pose};viewLabel()
}
// Exponentially damped orbit, with an independent vertical spring. No velocity feedback into physics.
function followBike(dt,p){
 if(p.relocated){chase.reset=true;p.relocated=false}
 const c=chase,speed=clamp(abs(p.v)/39),fx=sin(p.a),fz=cos(p.a);
 const road=land(p.x,p.z),front=land(p.x+fx*.64,p.z+fz*.64),rear=land(p.x-fx*.64,p.z-fz*.64);
 const incline=clamp(atan2(front-rear,1.28),-.51,.51);
 const lift=max(0,p.y-road),pitch=p.grounded?incline:p.pitch*1.6;
 const damp=(x,y,k)=>lerp(x,y,1-Math.exp(-dt*k));
 if(c.reset){
  Object.assign(c,{a:p.a,eye:p.y,tilt:pitch,bank:p.bank,shift:0,sag:.021,speed,ground:p.grounded,reset:false})
 }
 const turn=clamp(p.bank*1.22+p.fork*.78,-1,1);
 c.a=wrap(p.a+clamp(wrap(c.a-p.a)*Math.exp(-dt*6.3),-.32,.32));
 c.bank=damp(c.bank,p.bank,4.7);c.shift=damp(c.shift,turn,4.3);
 c.speed=damp(c.speed,speed,3.6);
 c.eye=clamp(damp(c.eye,p.y,9),p.y-.49,p.y+.49);
 c.tilt=damp(c.tilt,pitch,p.grounded?7.3:3.1);
 if(!c.ground&&p.grounded)c.sag=.083;
 c.ground=p.grounded;c.sag=damp(c.sag,p.grounded?.021+.036*clamp(abs(incline-c.tilt)*5):0,10);
 c.rig.pose(p,pitch,c.sag,road,lift);
 const boom=3.43+.95*c.speed,offset=-1.52+2.56*c.shift;
 const sa=sin(c.a),ca=cos(c.a);
 let dx=-sa*boom+ca*offset,dz=-ca*boom-sa*offset;
 const height=1.92+.42*c.speed,top=c.eye+height-clamp(c.tilt*boom*.69,-.84,.92);
 let y=max(top,p.y+1.23);
 for(let i=1;i<=4;i++){
  const t=i*.25;
  const floorY=land(p.x+t*dx,p.z+t*dz)+.46;
  y=max(y,p.y+1+(floorY-p.y-1)/t)
 }
 cam.position.set(p.x+dx,y,p.z+dz);
 cam.fov=51+7.2*c.speed+max(0,1.5-cam.aspect)*14;cam.updateProjectionMatrix();
 cam.lookAt(p.x+.83*fx,lerp(c.eye,p.y,.6)+1.035+.64*min(0,c.tilt)+.11*c.speed,p.z+.83*fz);
 cam.rotateZ(-c.bank*.062);
}

async function loadBike(){
 const b=await (await fetch('../models-core.bin')).arrayBuffer(),len=new DataView(b).getUint32(0,true);
 const [start,bytes]=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,len))).bike140_mobile;
 const glb=await new T.GLTFLoader().parseAsync(b.slice(4+len+start,4+len+start+bytes),'');
 const root=glb.scene,nodes={};root.traverse(o=>{if(o.name)nodes[o.name]=o});window.tcFrontSource={id:'moto140',model:{root,nodes}};
 // Reuse imported meshes. Cache the cockpit in bind pose before the full rig starts steering.
 root.updateMatrixWorld(true);
 try{window.tcFrontSource.cached=cockpit.prepare(window.tcFrontSource.model)}catch(e){console.warn('Front assembly',e)}
 const res=await fetch('../race-models/Alice.glb');
 if(!res.ok)throw Error('Alice '+res.status);
 const girl=await new T.GLTFLoader().parseAsync(await res.arrayBuffer(),'');
 attachRider(root,nodes,girl.scene)
}

const kits={},spans={ny:304,metro:304,river:314,saba:250,kow:221,arc:180,eclipse:220};
const modelNames={ny:'I-95',arc:'Highway',metro:'City 5',river:'Mountain Road',saba:'Мар-Саба',kow:'Гонконг',eclipse:'Zombie Street'};
async function packet(name,receive){
 const res=await fetch('../i95-drive/'+name+'.js');if(!res.ok)throw Error(name);
 const file=await res.text();receive(...JSON.parse('['+file.slice(file.indexOf('(')+1,file.lastIndexOf(')'))+']'))
}
async function district(env){
 const xlKit=new T.Group(),lengthFactor=1,cancelled=false,curved=false;let path=null;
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
  if(env==='eclipse')chunks[tag]=[await (await fetch('eclipse.dat')).arrayBuffer()];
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
 if(env==='ny')await installRoute();else await routes();
 const group=new T.Group();
 xlKit.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry,attr=g.attributes.position,kind=o.userData.flag??o.material.uniforms.kind.value;
  if((kind===3||kind===4||kind===2)&&env!=='arc')return;
  for(let i=0;i<attr.count;i++){
   let x=attr.getX(i),t=-attr.getZ(i),y=attr.getY(i);
   if(env==='arc'){x+=18;t+=40;y+=1.95}
   if(env==='river'){x-=path[clamp(Math.round(t),0,path.length-1)][0]+20;y=clamp(y*.53,-15,29)}
   if(env==='kow'){x=x*1.31+11;y=y*1.46-.6}
   if(env==='saba'){const u=(x+25)*.86,v=(t-198)*.60;
    x=-56+.91*u-.415*v;t=159+.415*u+.91*v;y=y*1.04+4;
    const lum=g.attributes.lum;lum.setX(i,lum.getX(i)*1.18)}
   attr.setXYZ(i,x,y,t)
  }
  const ix=g.index.array,dst=[];
  for(let i=0;i<ix.length;i+=3){
   const a=ix[i],b=ix[i+1],c=ix[i+2],l=attr.getX(a),r=attr.getX(b),m=attr.getX(c);
   // The original I-95 barriers include straight 260 m triangles. On a curve they form chords across the lanes.
   if(env==='saba'&&max(abs(l-r),abs(r-m),abs(l-m),max(attr.getZ(a),attr.getZ(b),attr.getZ(c))-min(attr.getZ(a),attr.getZ(b),attr.getZ(c)))>15)continue;
   if(env==='ny'&&min(attr.getY(a),attr.getY(b),attr.getY(c))<5.3&&max(attr.getZ(a),attr.getZ(b),attr.getZ(c))-min(attr.getZ(a),attr.getZ(b),attr.getZ(c))>25)continue;
   if(env==='river'&&(min(attr.getZ(a),attr.getZ(b),attr.getZ(c))<0||max(attr.getZ(a),attr.getZ(b),attr.getZ(c))-min(attr.getZ(a),attr.getZ(b),attr.getZ(c))>53))continue;
   if(!(min(l,r,m)>7.3||max(l,r,m)<-7.3||min(attr.getY(a),attr.getY(b),attr.getY(c))>5))continue;
   if(max(attr.getZ(a),attr.getZ(b),attr.getZ(c))<0||min(attr.getZ(a),attr.getZ(b),attr.getZ(c))>spans[env])continue;
   dst.push(a,b,c)
  }
  if(!dst.length)return;
  g.setIndex(dst);
  const u=o.material.uniforms;
  const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...U,paint:u.base||u.paint},
    vertexShader:`varying vec2 st;attribute float lum;varying float dist,l;varying vec3 p;
    void main(){p=position;st=uv;l=lum;vec4 q=modelViewMatrix*vec4(p,1.);dist=length(q.xyz);gl_Position=projectionMatrix*q;}`,
    fragmentShader:util+`uniform sampler2D paint;varying vec2 st;varying float dist,l;varying vec3 p;
    void main(){vec4 a=texture2D(paint,st);if(a.a<.47)discard;
     vec3 c=a.rgb*(l*1.086);
     float win=step(.75,hash(floor(vec2((p.x+p.z)*.41,p.y*.32))))*step(.32,fract(p.y*.32))*step(4.,p.y);
     c=c*(1.-.63*night)+night*win*vec3(.91,.61,.295)*smoothstep(.1,.63,c.g);
     gl_FragColor=vec4(atmosphere(c,dist),1.);}`});
  const mesh=new T.Mesh(g,mat);group.add(mesh)
 });
 if(!group.children.length)throw Error(env+' empty');kits[env]=group;
}
const blocks=[];
function secondTag(m){return [8,14,25,37].includes(m.id)?'eclipse':['metro','river','kow','arc','ny','saba'][m.id%6]}
for(const m of MAPS)for(let [tag,start]of [[m.env,m.A+70],[secondTag(m),m.B+70]]){
 if(tag==='saba')(m.shelf??=[]).push(start+159);
 const p=sample(m,start+spans[tag]/2);blocks.push({tag,m,start,x:p.x,z:p.z})
}
function updateModels(x,z){
 for(let b of blocks){
  const d=(x-b.x)**2+(z-b.z)**2;
  if(d<555**2&&!b.g&&kits[b.tag]){
   const g=b.g=new T.Group();S.add(g);
   for(let o of kits[b.tag].children){
    let geo=o.geometry.clone(),attr=geo.attributes.position;
    for(let i=0;i<attr.count;i++){
     const t=clamp(attr.getZ(i),-32,spans[b.tag]+40),pos=sample(b.m,b.start+t,attr.getX(i));
     attr.setXYZ(i,pos.x,pos.y+attr.getY(i),pos.z)
    }
    geo.computeBoundingSphere();g.add(new T.Mesh(geo,o.material))
   }
  }else if(d>595**2&&b.g){discard(b.g);b.g=null}
 }
}

const seasonInk=['#ff7738','#ffcc58','#41ead7','#bf95ff'],p=driver,H=$('hud'),screenMap=$('sheet'),sel=$('track'),sec=$('sector');
let frozen=false,audioReady=false,sound=true,ac,loops=[],prevTime=0,ready=false,shouldDraw=true;
const timeStamp=()=>performance.now()/1000;
function soundUpdate(){
 if(!audioReady)return;
 const power=clamp(abs(p.v)/36),vol=(!frozen&&sound&&ready&&gasVis!==-1&&!document.hidden)?1:0;
 loops.forEach(({src,g},i)=>{
   const f=i?.62+power*.8+gasVis*.10:.87+power*.6;
   src.playbackRate.setTargetAtTime(f,ac.currentTime,.055);
   g.gain.setTargetAtTime(vol*(i?min(1,power*1.5+gasVis*.46):1-power*.92)*.67,ac.currentTime,.063)
 })
}
async function audioStart(){
 if(ac){if(sound&&ac.state!=='running')await ac.resume();return}
 if(!sound)return;
 ac=new (window.AudioContext||window.webkitAudioContext)();await ac.resume();
 for(let k of ['mxIdle','mxRev']){
  const buf=await ac.decodeAudioData(Uint8Array.from(atob(SFX7.mp3[k]),x=>x.charCodeAt(0)).buffer),src=ac.createBufferSource(),g=ac.createGain();g.gain.value=0;src.buffer=buf;src.loop=true;src.connect(g);g.connect(ac.destination);src.start();loops.push({src,g})
 }
 audioReady=true;soundUpdate()
}
const actions={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyW:'gas',ArrowUp:'gas',ArrowDown:'brake',KeyS:'brake',Space:'brake'};
const pads=document.querySelectorAll('.pad');
function clearPads(){keys.clear();touch.clear();for(let b of pads)b.classList.remove('down')}
for(let b of pads){
 b.onpointerdown=e=>{e.preventDefault();if(!ready||frozen)return;audioStart().catch(()=>{});b.setPointerCapture(e.pointerId);touch.set(e.pointerId,b.dataset.key);b.classList.add('down')};
 b.onpointerup=b.onlostpointercapture=b.onpointercancel=e=>{touch.delete(e.pointerId);if(!held(b.dataset.key))b.classList.remove('down')};
}
window.onkeydown=e=>{if(!ready)return;if(e.code==='KeyV'&&!e.repeat){switchView();return}if(!e.repeat&&['KeyM','Escape'].includes(e.code)){toggleMap(!frozen);return}
 if(frozen||!actions[e.code])return;e.preventDefault();audioStart().catch(()=>{});keys.add(actions[e.code])};
window.onkeyup=e=>keys.delete(actions[e.code]);window.onblur=clearPads;
document.onvisibilitychange=()=>{clearPads();prevTime=0;soundUpdate()};
$('audio').onclick=()=>{sound=!sound;$('audio').textContent=sound?'Звук':'Тихо';if(sound)audioStart().catch(()=>{});soundUpdate()};
$('recover').onclick=()=>{clearPads();place(MAPS[lastSafe[0]],lastSafe[1],lastSafe[2])};
$('open').onclick=()=>toggleMap(true);$('ride').onclick=()=>toggleMap(false);
function toggleMap(open){frozen=open;screenMap.hidden=!open;H.hidden=open;clearPads();soundUpdate();if(open){sel.value=current.id;choose()}prevTime=0}
for(let m of MAPS)sel.add(new Option(m.season+'.'+(m.index+1)+'   '+m.name+'    ·    '+(m.L/1000).toFixed(1)+' км',m.id));
const map=$('map'),mini=$('mini'),mx=x=>42+x*636/X[4],my=z=>42+z*770/Z[4];
function mapView(full){
 const c=full?map:mini,ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);ctx.lineCap='round';ctx.lineJoin='round';
 const ca=cos(p.a),sa=sin(p.a);
 const u=full?mx:(x,z)=>87+((z-p.z)*sa-(x-p.x)*ca)*.59;
 const v=full?(x,z)=>my(z):(x,z)=>100-((x-p.x)*sa+(z-p.z)*ca)*.59;
 function path(m,start,end,step){
  ctx.beginPath();
  for(let i=start;i<=end;i+=step)ctx.lineTo(u(m.px[i],m.pz[i]),v(m.px[i],m.pz[i]));
  ctx.lineTo(u(m.px[end],m.pz[end]),v(m.px[end],m.pz[end]));
  ctx.lineWidth=full?(m.id===+sel.value?11:4.5):8;ctx.strokeStyle=seasonInk[m.season-1];ctx.stroke();
 }
 if(full){
  for(let m of MAPS)path(m,0,m.n,8);
  for(let n of nodes){ctx.fillStyle='#f4ecda';ctx.beginPath();ctx.arc(mx(n.x),my(n.z),6,0,TAU);ctx.fill()}
  ctx.textAlign='center';ctx.font='bold 19px system-ui';
  for(let m of MAPS){let i=floor(m.n/2),x=mx(m.px[i]),y=my(m.pz[i]);ctx.fillStyle='#081421';ctx.fillRect(x-22,y-13,44,25);ctx.fillStyle=seasonInk[m.season-1];ctx.fillText(m.season+'.'+(m.index+1),x,y+7)}
  const mark=sample(MAPS[+sel.value],+sec.value);ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.beginPath();ctx.arc(mx(mark.x),my(mark.z),15,0,TAU);ctx.stroke()
 }else for(let q of chunks)if(q.g&&abs(q.x-p.x)<275&&abs(q.z-p.z)<275)path(q.m,q.i,q.j,2);
 ctx.save();ctx.translate(u(p.x,p.z),v(p.x,p.z));if(full)ctx.rotate(PI-p.a);ctx.beginPath();ctx.moveTo(0,-17);ctx.lineTo(13,13);ctx.lineTo(0,8);ctx.lineTo(-13,13);ctx.closePath();ctx.strokeStyle='#0c1526';ctx.lineWidth=5;ctx.stroke();ctx.fillStyle='#fff';ctx.fill();ctx.restore()
}
function choose(){
 const m=MAPS[+sel.value];sec.replaceChildren();
 for(const [t,d] of [['Старт',0],['Первая дорога  ·  '+modelNames[m.env],m.A+(m.env==='saba'?131:79)],['Перевал',m.A+m.N+80],[m.lagoon.name,m.lagoon.center-m.lagoon.length*.76],['Вторая дорога  ·  '+modelNames[secondTag(m)],m.B+(secondTag(m)==='saba'?131:79)],['Перед развязкой',m.L-36]])sec.add(new Option(t,d));
 mapView(true)
}
sel.onchange=choose;sec.onchange=()=>mapView(true);
map.onpointerdown=e=>{let b=map.getBoundingClientRect(),x=(e.clientX-b.left)*720/b.width,z=(e.clientY-b.top)*854/b.height,dist=Infinity,found;
 for(let m of MAPS)for(let i=0;i<m.n;i+=6){const d=(mx(m.px[i])-x)**2+(my(m.pz[i])-z)**2;if(d<dist){dist=d;found=[m.id,i*m.step]}}
 sel.value=found[0];choose();sec.add(new Option('Точка на карте   ·   '+Math.round(found[1])+' м',found[1]));sec.selectedIndex=sec.options.length-1;mapView(true)
};
$('jump').onclick=()=>{place(MAPS[+sel.value],+sec.value);toggleMap(false)};
function hud(){
 let r=nearest(p.x,p.z),m=current;mapView(false);
 const close=r.dist<19,sector=r.d>=m.A&&r.d<m.A+m.N?m.env:r.d>=m.B&&r.d<m.B+m.N?secondTag(m):null;
 $('title').textContent=m.season+'.'+(m.index+1)+'  '+m.name;
 $('nav').style.borderColor=seasonInk[m.season-1];$('subtitle').textContent=!close?'Вне дороги':sector?modelNames[sector]:'Горный участок';
 $('trip').textContent=(distance/1000).toFixed(2)+' км  ·  '+Math.round(abs(p.v)*3.6)+' км/ч';
 const n=nodes.find(n=>(n.x-p.x)**2+(n.z-p.z)**2<110**2);
 if(close&&abs(r.d-m.lagoon.center)<m.lagoon.length+28)$('subtitle').textContent=m.lagoon.name;
 const guide=$('guide');guide.hidden=!n;
 if(n){
  let list=n.links.map(o=>[wrap(o.angle-p.a),MAPS[o.id]]).filter(([d])=>abs(d)<2.46).sort((a,b)=>b[0]-a[0]);
  guide.textContent=list.map(([d,m])=>(d>.64?'←':d<-.64?'→':'↑')+'  '+m.name).join('   ');guide.hidden=!list.length
 }
}
let lastHUD=0;
function tick(ms){
 const t=ms*.001,dt=prevTime?min(.09,t-prevTime):.016;prevTime=t;
 if(frozen||document.hidden){requestAnimationFrame(tick);return}
 const gas=held('gas'),brake=held('brake'),dir=+held('right')-held('left'),n=Math.ceil(dt*120);
 for(let i=0;i<n;i++)physics(dt/n,gas,brake,dir);
 gasVis=gas?1:0;raceTime+=dt;bike.vx=p.v;
 stream(p.x,p.z,false);updateModels(p.x,p.z);
 const dust=current.theme==='desert',snow=current.theme==='snow',night=current.theme==='night'||current.id===25;
 for(let [k,v]of [['night',night],['snow',snow],['desert',dust]])U[k].value=lerp(U[k].value,+v,1-Math.exp(-dt*1.6));
 const dark=U.night.value;light.intensity=1.18-.49*dark;sun.intensity=2.25-1.18*dark;U.mist.value.set(.8+.12*U.desert.value,.872,.9-.2*U.desert.value).multiplyScalar(1-dark*.87);
 const third=chase.on&&!!chase.rig;
 if(third)followBike(dt,p);
 else{
 chase.rig?.setVisible(false);
 cam.fov=64+8*clamp(abs(p.v)/32)+max(0,1.5-cam.aspect)*12;cam.updateProjectionMatrix();
 cam.position.set(p.x,p.y+1.52,p.z);
 cam.rotation.set(p.pitch-.108,p.a+PI,-p.bank*.46,'YXZ');
 }
 U.phase.value=raceTime;sky.position.copy(cam.position);
 renderer.render(S,cam);if(!third)cockpit({renderer,camera:cam,touchDeck:true,spin:p.spin,sag:.016,showTouch:true},Math.tanh(p.fork*3),p.pitch*.58);
 if(t-lastHUD>.075){hud();soundUpdate();lastHUD=t}
 requestAnimationFrame(tick)
}
async function run(){
 const params=new URLSearchParams(location.search),route=MAPS.find(m=>m.season+'-'+(m.index+1)===params.get('track'))||MAPS[0];
 const near=params.get('spot');
 place(route,near==='first'?route.A+(route.env==='saba'?131:79):near==='second'?route.B+(secondTag(route)==='saba'?131:79):near==='lake'?route.lagoon.center-route.lagoon.length*.76:near==='start'?22:route.L-36);
 const pending=[loadBike(),...Object.keys(modelNames).map(district)];
 let num=0;
 const results=await Promise.allSettled(pending.map(task=>task.finally(()=>{$('bar').firstElementChild.style.width=100*++num/pending.length+'%';$('status').textContent='Подготовка мира   '+num+' / '+pending.length})));
 const failed=results.filter(v=>v.status==='rejected');for(let f of failed)console.error(f.reason);
 stream(p.x,p.z,true);updateModels(p.x,p.z);ready=true;tick(performance.now());$('wait').hidden=true;
 if(failed.length){$('status').textContent='Часть моделей недоступна';$('title').title=$('status').textContent;const badge=document.createElement('div');badge.style.cssText='position:fixed;left:3%;top:31%;color:white;background:#432b20;padding:.4em';badge.textContent='Загружено '+(pending.length-failed.length)+' из '+pending.length+' моделей';H.append(badge)}
}
run().catch(e=>{console.error(e);$('menu').hidden=false;$('status').textContent='Не удалось запустить мир. Обнови страницу.'});
