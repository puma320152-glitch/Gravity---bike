'use strict';
// FMX controls. A tap loads the rear axle once. Sustained drive holds it up.
window.tcFMX=(()=>{
 const names=['Поднять','Без рук','Без ног','Супермен'],types=['wheelie','nohands','nofeet','superman'];
 const points=[0,12,17,30],duration=[0,.38,.47,.68];
 const cap=x=>Math.max(0,Math.min(1,x)),soft=x=>(x=cap(x),x*x*(3-2*x));
 let release=0,lift=0,arm=0,up=0,time=0,score=0,air=0,ground=0,queue=0,life=0,id=0,age=0,pose=null,mask=0,pending=0;
 let box,layout='',buttons=[],visible=false,four=false,model='',prev='',world=false;
 function reset(){
   release=lift=arm=up=time=air=ground=queue=life=id=age=mask=pending=0;pose=null
 }
 function press(i){
   if(!i){if(!up&&!lift&&air<.04)arm=1.4;return}
   if(four||id||mask&(1<<i))return;
   queue=queue===i?0:i;life=1.6
 }
 function show(on,key,isWorld=false,inset=0){
   if(key!==model){reset();model=key;four=key==='quad'||key==='buggy'}
   world=isWorld;visible=!!on&&!!key&&key!=='unicycle';
   if(!visible&&!box)return;
   if(!box){
     if(typeof document==='undefined'||!document.body?.appendChild)return;
     box=document.createElement('div');box.id='tc-fmx';
     box.style.cssText='position:absolute;left:max(3%,env(safe-area-inset-left));bottom:'+(world?'28vh':'34%')+';pointer-events:none;gap:1.1vmin;z-index:12;align-items:center';
     if(!world)box.style.right='max(3%,env(safe-area-inset-right))';
     const host=world?document.getElementById('hud'):document.body;
     host.appendChild(box);
     buttons=names.map((name,i)=>{
       const b=document.createElement('button');b.textContent=name;b.type='button';
       b.style.cssText='pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;white-space:nowrap;min-width:clamp(51px,14vmin,88px);height:clamp(34px,10vmin,52px);padding:0 1.6vmin;border-radius:2.35vmin;border:1px solid #ffffff70;box-shadow:inset 0 1px #fff2,0 3px 0 #100d11ab;color:white;font:italic 900 clamp(10px,2.58vmin,15px) system-ui;text-transform:uppercase;text-shadow:0 1px 2px #0009';
       if(!i&&!world){b.style.order=4;b.style.marginLeft='auto';b.style.marginRight='15%'}
       b.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();press(i)});
       b.addEventListener('click',e=>{e.stopPropagation();if(!e.detail)press(i)});
       box.appendChild(b);return b
     });
     window.addEventListener('keydown',e=>{
       if(!visible||box.parentElement?.hidden||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
       const i=[world?'KeyL':'Digit4','Digit1','Digit2','Digit3'].indexOf(e.code);
       if(i>=0&&(!four||!i))press(i)
     })
   }
   if(inset&&layout!==inset){layout=inset;box.style.bottom=inset+'px'}
   const lit=id||queue,tag=[visible,four,lit,!!(arm||up),mask].join(':');
   if(tag===prev)return;prev=tag;
   box.style.display=visible?'flex':'none';
   buttons.forEach((b,i)=>{
     b.style.display=(i?four:world)?'none':'block';
     b.style.background=(i?lit===i:arm||up)?'linear-gradient(#ff962f,#d83208)':i?'linear-gradient(#373137,#141419)':'linear-gradient(#993d23,#482123)';
     b.style.opacity=i&&(mask&(1<<i))&&id!==i?'.52':'1'
   })
 }
 function tick(dt,v,award){
   if(v.crash){reset();return}
   const give=(n,value,t)=>{score+=value;award(types[n],value,names[n],t)};
   if(v.air){air+=dt;ground=0}else{ground+=dt;air=0}
   if(arm&&v.rear&&!v.air&&v.speed>1.25&&!v.brake){up=1;arm=0;time=0}
   arm=v.brake?0:Math.max(0,arm-dt);
   if(up){
     time+=dt;
     if(v.brake||v.speed<.93||air>.074||time>.34&&!v.gas&&lift<.135)up=0
   }
   const demand=up?(four?(model==='buggy'?.33:.41):.55)*(.51+.49*cap((v.speed-1)/7))*(v.gas?1:time<.32?.82:0):0;
   lift+=(demand-lift)*(1-Math.exp(-dt*(v.brake?11:demand>lift?6.2:4.9)));
   if(!up&&lift<.012)lift=0;
   if(world){
     if(up&&lift>.17&&v.rear&&v.speed>1.8){
       const before=Math.floor(time);if(before>Math.floor(time-dt))give(0,5,time)
     }
   }
   if(queue&&(life-=dt)<=0)queue=0;
   if(air>.055&&queue&&!id&&!(mask&(1<<queue))){
     release=0;id=queue;mask|=1<<id;queue=age=0
   }
   if(id){
     age+=dt;
     const u=age/duration[id];
     if(!v.air||u>=1){
       if(u>=1&&v.air)pending|=1<<id;
       id=0;release=pose?.v||0
     }else pose={id,v:soft(u/.35)*soft((1-u)/.4)}
   }
   if(!id&&pose){
     release=Math.max(0,release-dt*9);
     pose=release?{id:pose.id,v:release}:null
   }
   if(ground>.16&&mask){
     if(v.safe!==false)for(let i=1;i<=3;i++)if(pending&(1<<i))give(i,points[i],0);
     pending=mask=0
   }
 }
 return {show,press,tick,reset,get pose(){return pose},get lift(){return lift},get score(){return score}}
})();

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
function land(x,z,r=nearest(x,z)){const y=baseLand(x,z,r);return x< -232||r.dist>8&&r.dist<44?club.ground(x,z,y,r):y}
function baseLand(x,z,r){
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
const U={solar:{value:new T.Vector3(.82,.27,-.47)},phase:{value:0},mist:{value:new T.Vector3(.81,.872,.91)},night:{value:0},desert:{value:0},snow:{value:0}};
const util=`
uniform vec3 mist;uniform float night,snow,desert;
float hash(vec2 p){vec3 v=fract(vec3(p.xyx)*.1031);v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
float noise2d(vec2 p){vec2 u=fract(p),i=floor(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
float octave(vec2 p){return noise2d(p)*.55+noise2d(2.18*p)*.28+noise2d(4.41*p)*.12+noise2d(8.9*p)*.05;}
vec3 atmosphere(vec3 c,float dist){return mix(c,mist,smoothstep(39.,351.,dist));}
`;
const sky=new T.Mesh(new T.SphereGeometry(1150,48,20),new T.ShaderMaterial({uniforms:U,depthWrite:false,side:T.BackSide,
vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:util+`uniform vec3 solar; varying vec3 dir;void main(){
vec3 q=normalize(dir);float h=max(0.,q.y),g=max(0.,dot(q,solar));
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
 float x=abs(v.x),km=v.y,tar=v.z,fade=min(v.w,1.),city=max(0.,v.w-1.);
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
 float lines=max(1.-smoothstep(.062,.079+w,abs(x-6.71+.6*city)),dash*(1.-smoothstep(.063,.077+w,x)));
 c=mix(c,vec3(.985,.978,.901),tar*lines*fade*(.67+.22*grit));
 c=mix(c,vec3(.964,.67,.15),tar*fade*(1.-smoothstep(.065,.08+w,abs(x-3.39)))*.8);
 c=mix(c,dirt*.83,smoothstep(7.08,7.41,x)*fade);
 if(city>0.){
   vec2 paving=fract(vec2(x-6.12,km*.76));
   float joints=smoothstep(.014,.054,min(paving.x,paving.y));
   c=mix(c,vec3(.39,.387,.39)+grain*.44+.069*joints,city*smoothstep(6.18,6.25,x));
   float stripes=smoothstep(.13,.16,fract(x*.89))*(1.-smoothstep(.79,.84,fract(x*.89)));
   float crossing=1.-smoothstep(1.4,1.52,abs(mod(km+51.,102.)-51.));
   c=mix(c,vec3(.81,.82,.79)+grain,city*crossing*stripes*(1.-smoothstep(5.77,5.86,x)));
 }
 float canopy=octave(p.xz*vec2(.073,.166)+.375);
 c*=.93+.11*smoothstep(.38,.62,rough);
 c*=1.-(1.-smoothstep(.33,.49,canopy))*.26*(.5+.5*smoothstep(0.,6.4,x));
 c*=mix(1.,.2+.85*(1.-smoothstep(4.,28.,dist)),night);
 if(city>0.&&night>.01){
   vec2 lightDelta=vec2(x-5.45,mod(km+17.,34.)-17.);
   c+=vec3(.165,.107,.054)*night*city/(1.+dot(lightDelta,lightDelta)*.065);
 }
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
   if(s>0&&m.services?.some(q=>abs(q.d-d)<16))continue;const lake=m.lagoon.sign===s&&abs(d-m.lagoon.center)<m.lagoon.length;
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
 const streets=[[m.env,m.A+70],[secondTag(m),m.B+70]].filter(([tag])=>['metro','kow','ny','eclipse'].includes(tag));
 let prev;
 for(let n=i;n<=j;n++){
  const d=n*m.step,pave=asphalt(m,d),edge=min(d,m.L-d),fade=soft((edge-11)/8),k=b.p.length/3;
  const urban=streets.some(([tag,start])=>d>=start-9&&d<start+spans[tag]+9);
  for(let r of [-10,-7.52,7.52,10]){
   const v=sample(m,d,r);
   b.vertex(v,abs(r)>8?-1.35:(m.id%2)*.006,r,d,pave,fade+(urban?1:0))
  }
  if(n>i)for(let l=0;l<3;l++)b.i.push(k+l-4,k+l-3,k+l,k+l,k+l-3,k+l+1);
  if(n%7===0&&edge>19){
   for(let s of [-1,1]){
    if(s>0&&m.services?.some(q=>abs(q.d-d)<26)){prev=null;continue}let a=sample(m,d,s*7.95),z=sample(m,d+.15,s*7.95),e=sample(m,d,s*8.13);
    for(const w of [z,e]){
      posts.quad(a,w,.85,-.56,[.83,.84,.803]);posts.quad(a,w,1.06,.85,s===1?[1,.26,.077]:[1,.835,.27]);
    }
    if(pave>.5&&prev?.[s]&&edge>36){
      posts.quad(prev[s],a,.65,.459,[.58,.634,.672]);posts.quad(prev[s],a,.68,.65,[.94,.94,.955])
    }
   }
   prev={'-1':sample(m,d,-7.95),1:sample(m,d,7.95)}
  }
 }
 b.mesh(g,surface);posts.mesh(g,reflect);verge(m,i,j,g);S.add(g);return g
}
// Sample the same two triangles as the visible terrain, including its shoulder skirt.
// Use the resident position buffer, with the same vertex rule before a tile is streamed.
function vertexFloor(x,z,r=nearest(x,z)){
 let top=land(x,z,r);
 for(const o of r.m?.services||[])if(abs(x-o.x)<19&&abs(z-o.z)<19)top=min(top,o.y);
 return top-(x< -232&&z<1600?1.65:.31)-.75*(1-soft((r.dist-9)/7))*(1-soft(((r.water??-1)+.22)/.26))
}
function meshFloor(x,z){
 const a=floor(x/96),b=floor(z/96),u=(x-a*96)/6,v=(z-b*96)/6;
 const i=floor(u),j=floor(v),s=u-i,t=v-j,k=i+17*j;
 const buf=tiles.get(key(a,b))?.userData.floor;
 const h=(m,n)=>buf?buf[3*(k+m+n*17)+1]:vertexFloor(a*96+(i+m)*6,b*96+(j+n)*6);
 return s+t<=1?h(0,0)*(1-s-t)+h(1,0)*s+h(0,1)*t:h(1,1)*(s+t-1)+h(1,0)*(1-t)+h(0,1)*(1-s)
}

// The terrain mesh deliberately sits below the asphalt. Build a local driveway
// that joins that mesh to each raised forecourt and sample its exact triangles.
function apron(o){
 if(o.apron)return o.apron;
 const c=cos(o.a),s=sin(o.a),data=[],tri=[],heights=[];
 for(let j=-12;j<=12;j++)for(let i=-9;i<=9;i++){
   const x=o.x+i*c+j*s,z=o.z-i*s+j*c,r=nearest(x,z);
   const edge=max(0,abs(i)-5,abs(j)-8);
   const h=edge?lerp(o.y-.02,rawFloor(x,z,r)-.008,soft(edge/(i< -5&&o.i!==3?2:4))):o.y-.02;
   const k=data.length/3;
   data.push(i,h-o.y,j);heights.push(h);
   if(i<9&&j<12&&!(i>=-5&&i<5&&j>=-8&&j<8))tri.push(k,k+19,k+1,k+1,k+19,k+20)
 }
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute(data,3));geom.setIndex(tri);geom.computeVertexNormals();
 return o.apron={geom,heights}
}
function rideY(x,z,r=nearest(x,z)){
 const y=rawFloor(x,z,r);
 if(r.dist<4||r.dist>35)return y;
 for(const o of r.m?.services||[]){
   const dx=x-o.x,dz=z-o.z;
   if(abs(dx)>16||abs(dz)>16)continue;
   const u=dx*cos(o.a)-dz*sin(o.a)+9,v=dx*sin(o.a)+dz*cos(o.a)+12;
   if(u<0||u>=18||v<0||v>=24)continue;
   const i=floor(u),j=floor(v),a=u-i,b=v-j,k=i+19*j,h=apron(o).heights;
   const height=a+b<=1?h[k]*(1-a-b)+h[k+1]*a+h[k+19]*b:h[k+20]*(a+b-1)+h[k+1]*(1-b)+h[k+19]*(1-a);
   return max(y,height)
 }
 return y
}
function rawFloor(x,z,r=nearest(x,z)){
 if(x< -232&&z>=-97&&z<=1605)return club.trackY(x,z,r);
 const y=meshFloor(x,z);
 if(r.dist>=10)return y;
 return max(y,r.y+(r.m.id%2)*.006-1.35*clamp((r.dist-7.52)/2.48))
}
function tile(a,b){
 const g=new T.Group(),t=new Batch(),trees=new Batch(),crags=new Batch();
 let id=(Math.imul(a,145341)+Math.imul(b,753021)+971)|0;
 const rand=()=>((id=(Math.imul(id,1664525)+1013904223)|0)>>>0)/4294967296;
 for(let j=0;j<=16;j++)for(let i=0;i<=16;i++){
  const x=a*96+i*6,z=b*96+j*6,r=nearest(x,z),y=vertexFloor(x,z,r);
  t.vertex({x,y,z},0,r.water??-1,0,0);if(i<16&&j<16){const k=i+j*17;t.i.push(k,k+17,k+1,k+1,k+17,k+18)}
 }
 for(let i=0;i<10;i++){
   const x=(a+rand())*96,z=(b+rand())*96,r=nearest(x,z);
   if((x< -232&&z<1600)||r.m?.services?.some(q=>hypot(q.x-x,q.z-z)<22)||r.dist<24||r.dist>95||asphalt(r.m,r.d)>.28||shore(x,z,r)>-.55)continue;
   const q=sample(r.m,r.d),side=Math.sign((x-q.x)*cos(q.a)-(z-q.z)*sin(q.a));
   const ridge=side!==r.m.lagoon.sign;
   if(!ridge&&abs(r.m.lagoon.center-r.d)<125)continue;
   const radius=min(5+rand()*9,(r.dist-11)*.68);
   const h=radius*(ridge?1.32:1)*(.73+rand())*(r.m.theme==='desert'?1.43:1);
   ledge(crags,x,land(x,z,r)-2.3,z,radius,h,rand)
 }
 for(let i=0;i<155;i++){
  const x=(a+rand())*96,z=(b+rand())*96,r=nearest(x,z);
  if((x< -232&&z<1600)||r.m?.services?.some(q=>hypot(q.x-x,q.z-z)<12)||r.dist<14.2)continue;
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
   const g=tile(a+i,b+j);g.userData={a:a+i,b:b+j,floor:g.children[0].geometry.attributes.position.array};tiles.set(q,g)
 }
}

const garage=window.worldGarage,drive=garage.drive;
$('garageLabel').textContent=garage.label;
const driver={x:0,z:0,y:0,v:0,vy:0,a:0,fork:0,bank:0,pitch:0,spin:0,grounded:true};
$('lift').addEventListener?.('pointerdown',()=>window.tcFMX.press(0));
const keys=new Set(),touch=new Map(),held=k=>keys.has(k)||[...touch.values()].includes(k);
let current=MAPS[0],seconds=0,lastSafe=[0,0,1],distance=0;
const wrap=a=>atan2(sin(a),cos(a));
function place(m,s,sign=1){
 driver.relocated=true;driver.jumpAssist=false;driver.placed=true;
 const p=sample(m,s);
 Object.assign(driver,{x:p.x,z:p.z,y:p.y,v:0,vy:0,a:p.a+(sign<0?PI:0),fork:0,bank:0,pitch:0,spin:0,grounded:true});
 current=m;lastSafe=[m.id,s,sign];touch.clear();keys.clear()
}
function physics(h,gas,brake,dir){
 const p=driver,r=nearest(p.x,p.z),on=r.dist<=8,hit=r.m&&r.dist<31,grip=drive.grip*(club.mode?([1,1,.86,.94,1,.8,1][club.mode.i]):on?1+.02*drive.pressure:(drive.four?.78:.62)-.05*drive.pressure);
 if(hit)current=r.m;
 const speed=abs(p.v),ground=rideY(p.x,p.z,r),forceScale=club.power(h,gas,brake);
 let airYaw=0,aligned=false;
 if(on){
  const sign=cos(p.a-sample(r.m,r.d).a)>0?1:-1,axis=sign<0?PI:0;
  if(p.grounded&&r.dist<6)lastSafe=[r.m.id,r.d,sign];
  // On the ground the road can only qualify a jump. Never steer toward its centre.
  const error=abs(wrap(sample(r.m,r.d+sign*2).a+axis-p.a));
  const room=soft((min(r.d,r.m.L-r.d)-16)/22);
  if(p.grounded){
    aligned=!club.mode&&r.dist<6.7&&room>.5&&error<.38;
  }else if(p.jumpAssist&&error<.81&&room>0){
    const look=clamp(speed*.84,4,34),next=sample(r.m,r.d+look*sign);
    const course=wrap(atan2(next.x-p.x,next.z-p.z)-p.a);
    airYaw=clamp(course*2*speed/look,-1.18,1.18)*soft((speed-3)/8)*room;
  }
 }
 const fast=on&&!club.mode?soft((speed-11)/32):0;
 const maxSteer=Math.atan(drive.base*min(drive.four?.36:.61,(on?17+17*fast:9)*grip/max(speed*speed,1)));
 p.fork+=(dir*maxSteer*(1-.77*(p.lift||0))-p.fork)*(1-Math.exp(-h*(dir?12+5*fast:34)));
 if(!dir&&abs(p.fork)<.001)p.fork=0;
 // An intentional mid-air correction takes priority over the landing assist.
 const omega=p.grounded
   ? -p.v*Math.tan(p.fork)/drive.base*(brake?1-.10*drive.bias:1)
   : dir ? -dir*.34+airYaw*.20 : airYaw;
 p.a=wrap(p.a+omega*h);
 p.bank+=(clamp(-Math.atan(omega*p.v/12),-.76,.76)*(drive.four?.092:1)-p.bank)*(1-Math.exp(-h*7));
 const fx=sin(p.a),fz=cos(p.a);
 const height=d=>rideY(p.x+fx*d,p.z+fz*d);
 const grade=clamp((height(1.1)-height(-1.1))/2.2,-.56,.56);
 if(p.grounded){
  let force=(gas?drive.force*grip*forceScale:0)-(brake?(p.v>.15?drive.brake:4.8):0)-drive.force*.955*p.v*speed/(drive.max*drive.max);
  if(!on)force-=club.resist(r,speed);
  if(speed>.45||gas)force-=grade*9;
  p.v=clamp(p.v+force*h,-5,max(drive.max*(1+.22*club.boost),speed-h*4));
  if(!gas&&!brake)p.v=Math.sign(p.v)*max(0,abs(p.v)-h*1.35);
 }
 const step=p.v*h;
 p.x=clamp(p.x+fx*step,-950,X[4]+950);p.z=clamp(p.z+fz*step,-950,Z[4]+950);p.spin+=step/.30;distance+=abs(step);
 const y=rideY(p.x,p.z);
 if(p.grounded){
  if(p.vy>1.7&&p.vy>(y-ground)/h+1.25&&speed>7){
    p.grounded=false;p.jumpAssist=aligned;
    const limit=club.mode?(club.mode.i===3?17:club.mode.i===2?10:5):on?min(speed*.33,16):min(10,speed*.62);
    p.vy=min(p.vy,limit)
   }
  else{p.y=y;p.vy=lerp(p.vy,clamp((y-ground)/h,-42,42),.6)}
 }
 if(!p.grounded){
  p.vy-=15*h;p.y+=p.vy*h;
  if(p.y<=y){p.y=y;p.vy=0;p.grounded=true;p.jumpAssist=false}
 }
 const pitch=p.grounded?Math.atan(grade)*.42:clamp(atan2(p.vy,max(8,speed))*.47,-.26,.27);
 p.pitch+=(pitch-p.pitch)*(1-Math.exp(-h*8));

}

const bike={vx:0},PX_PER_M=1,steerTrial=true;let raceTime=0,gasVis=0;
const cockpit=(()=>{
 let rig;const tau=TAU;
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
      try{if(model)fit=src.cached||factoryFront(model)}catch(e){console.warn('Front assembly',e)}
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
     if(buggy){guides[0].rotation.z=3.85-4.5*clamp(v/39,0,1);guides[1].rotation.z=3.85-4.5*clamp((1200+6900*clamp(v/drive.max)+gasVis*900)/9900,0,1)}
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
   if(args.enter!=null)deck.position.y-=.57*(1-args.enter);
   deck.rotation.set(air*.26,steerTrial?0:steer*.055,-steer*.063);
   const old=r.autoClear;
   try{r.autoClear=false;r.clearDepth();r.render(scene,cam)}finally{r.autoClear=old}
 }
 dash.prepare=factoryFront;return dash
})();
const chase={on:new URLSearchParams(location.search).get('view')!=='fp',reset:true,rig:null};
const viewButton=$('view');
function viewLabel(){
 viewButton.hidden=!chase.rig;
 viewButton.textContent=chase.on?'От руля':'Сзади';
 viewButton.title=chase.on?'Переключить на вид от руля':'Переключить на вид сзади';
}
function switchView(){
 if(!chase.rig||!ready||frozen)return;
 chase.on=!chase.on;chase.reset=true;viewLabel()
}
viewButton.onclick=switchView;
function attachRider(unit,drive=garage.drive,guest=false){
 const armature=new T.Group(),yaw=new T.Group(),chassis=unit.frame;
 armature.add(yaw);yaw.add(chassis);
 const shadow=new T.Mesh(new T.PlaneGeometry(drive.four?drive.base+2:2.65,drive.four?3.1:1.25),new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{strength:{value:1}},
  vertexShader:'varying vec2 st;void main(){st=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 st;uniform float strength;void main(){vec2 v=vec2((abs(st.x)-.48)*2.8,st.y*1.9);float a=.43*(1.-smoothstep(.0,1.,dot(st,st)))+.55*(1.-smoothstep(.01,1.,dot(v,v)));gl_FragColor=vec4(.014,.011,.02,strength*a);}'
 }));
 const floorRig=new T.Group();floorRig.add(shadow);shadow.rotation.x=-PI/2;
 S.add(floorRig,armature);armature.visible=floorRig.visible=false;
 const setVisible=v=>{armature.visible=v;floorRig.visible=v};
 const pose=(p,grade,sag,road,hover,solve=true)=>{
  // Reset the outer frame so world-space bone queries stay in bike coordinates.
  armature.position.set(0,0,0);armature.quaternion.identity();yaw.rotation.y=0;chassis.rotation.set(0,0,0);chassis.position.set(0,0,0);
  armature.updateMatrixWorld(true);
  if(drive.mono)sag=0;
  if(solve)unit.animate(p,sag);if(!guest)club.metal(p,sag);
  armature.position.set(p.x,p.y+.008,p.z);
  armature.position.y+=drive.base*.5*sin(p.lift||0);armature.rotation.set(-grade-(p.lift||0),p.a,0,'YXZ');yaw.rotation.y=-PI/2;
  chassis.rotation.x=p.bank;chassis.position.y=(drive.radius-sag)*cos(p.bank)+.054*abs(sin(p.bank));
  floorRig.position.set(p.x,road+.025,p.z);floorRig.rotation.set(-grade,p.a,0,'YXZ');
  shadow.rotation.order='YXZ';shadow.rotation.y=-PI/2;shadow.material.uniforms.strength.value=1-soft(hover/3);
  setVisible(true)
 };
 if(guest)return {setVisible,pose};chase.rig={setVisible,pose};viewLabel();club.setup(unit)
}
// Exponentially damped orbit, with an independent vertical spring. No velocity feedback into physics.
function followBike(dt,p){
 if(p.relocated){chase.reset=true;p.relocated=false}
 const c=chase,speed=clamp(abs(p.v)/39),fx=sin(p.a),fz=cos(p.a);
 const road=rideY(p.x,p.z),half=drive.base*.5,front=rideY(p.x+fx*half,p.z+fz*half),rear=rideY(p.x-fx*half,p.z-fz*half);
 const incline=clamp(atan2(front-rear,drive.base),-.51,.51);
 const lift=max(0,p.y-road),pitch=p.grounded?incline:p.pitch*1.6;
 const damp=(x,y,k)=>lerp(x,y,1-Math.exp(-dt*k));
 if(c.reset){
  Object.assign(c,{a:p.a,eye:p.y,tilt:pitch,bank:p.bank,sag:.021,speed,ground:p.grounded,reset:false})
 }
 c.a=wrap(p.a+clamp(wrap(c.a-p.a)*Math.exp(-dt*9.5),-.13,.13));
 c.bank=damp(c.bank,p.bank,4.7);
 c.speed=damp(c.speed,speed,3.6);
 c.eye=clamp(damp(c.eye,p.y,9),p.y-.49,p.y+.49);
 c.tilt=damp(c.tilt,pitch,p.grounded?7.3:3.1);
 if(!c.ground&&p.grounded)c.sag=.083;
 c.ground=p.grounded;c.sag=damp(c.sag,p.grounded?(.021+.036*clamp(abs(incline-c.tilt)*5))/drive.spring:0,10*drive.damp);
 c.rig.pose(p,pitch,c.sag,road,lift);
 const boom=(drive.four?5.06:3.8)+.95*c.speed;
 const sa=sin(c.a),ca=cos(c.a);
 const dx=-sa*boom,dz=-ca*boom;
 const height=(drive.four?2.76:2.22)+.42*c.speed,top=c.eye+height-clamp(c.tilt*boom*.69,-.84,.92);
 let y=max(top,p.y+1.23);
 for(let i=1;i<=4;i++){
  const t=i*.25;
  const floorY=rideY(p.x+t*dx,p.z+t*dz)+.46;
  y=max(y,p.y+1+(floorY-p.y-1)/t)
 }
 cam.position.set(p.x+dx,y,p.z+dz);
 cam.fov=51+7.2*c.speed+max(0,1.5-cam.aspect)*14;cam.updateProjectionMatrix();
 cam.lookAt(p.x+.83*fx,lerp(c.eye,p.y,.6)+1.035+.64*min(0,c.tilt)+.11*c.speed,p.z+.83*fz);
 cam.rotateZ(-c.bank*.062);
}

async function loadBike(){
 const unit=await garage.load();
 unit.model.root.updateMatrixWorld(true);
 if(window.tcFrontSource)window.tcFrontSource.cached=cockpit.prepare(unit.model);
 attachRider(unit)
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
 const power=clamp(abs(p.v)/drive.max),vol=(!club.silent&&!frozen&&sound&&ready&&gasVis!==-1&&!document.hidden)?1:0;
 loops.forEach(({src,g},i)=>{
   const f=drive.pitch*(drive.four?.69+power*.95+gasVis*.21:drive.mono||drive.ev?.64+power*1.49:i?.62+power*.8+gasVis*.10:.87+power*.6);
   const gain=drive.four?.29+gasVis*.43:drive.ev||drive.mono?min(.65,power*2+gasVis*.21):(i?min(1,power*1.5+gasVis*.46):1-power*.92)*.67;
   src.playbackRate.setTargetAtTime(f,ac.currentTime,.055);
   g.gain.setTargetAtTime(vol*gain,ac.currentTime,.063)
 })
}
async function audioStart(){
 if(ac){if(sound&&ac.state!=='running')await ac.resume();return}
 if(!sound)return;
 ac=new (window.AudioContext||window.webkitAudioContext)();await ac.resume();
 for(let k of drive.sounds){
  const buf=await ac.decodeAudioData(Uint8Array.from(atob(SFX7.mp3[k]),x=>x.charCodeAt(0)).buffer),src=ac.createBufferSource(),g=ac.createGain();g.gain.value=0;src.buffer=buf;src.loop=true;src.connect(g);g.connect(ac.destination);src.start();loops.push({src,g})
 }
 audioReady=true;soundUpdate()
}
const actions={KeyL:'lift',ShiftLeft:'burst',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyW:'gas',ArrowUp:'gas',ArrowDown:'brake',KeyS:'brake',Space:'brake'};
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
  const mark=sample(MAPS[+sel.value],+sec.value);ctx.strokeStyle='#ff6322';ctx.lineWidth=9;ctx.beginPath();ctx.arc(mx(mark.x),my(mark.z),22,0,TAU);ctx.stroke();ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.stroke()
 }else for(let q of chunks)if(q.g&&abs(q.x-p.x)<275&&abs(q.z-p.z)<275)path(q.m,q.i,q.j,2);
 if(!full)for(const q of current.services||[]){if(q.i===3)continue;const a=u(q.x,q.z),b=v(q.x,q.z);ctx.fillStyle=['#ff6923','#fff299','#73efff'][q.i];ctx.fillRect(a-4,b-4,8,8)}ctx.save();ctx.translate(u(p.x,p.z),v(p.x,p.z));if(full)ctx.rotate(PI-p.a);ctx.beginPath();ctx.moveTo(0,-17);ctx.lineTo(13,13);ctx.lineTo(0,8);ctx.lineTo(-13,13);ctx.closePath();ctx.strokeStyle='#0c1526';ctx.lineWidth=5;ctx.stroke();ctx.fillStyle='#fff';ctx.fill();ctx.restore()
}
function markMap(){
 const m=MAPS[+sel.value],d=+sec.value;
 if(!m||!Number.isFinite(d))return;
 const label=m.season+'.'+(m.index+1)+' '+m.name;
 $('target').textContent=label+'   ·   '+(d/1000).toFixed(2)+' км от старта';
 $('jump').textContent='К точке  ›';
 mapView(true)
}
function choose(){
 const m=MAPS[+sel.value];if(!m)return;
 sec.replaceChildren();
 for(const [t,d] of [['Старт',18],['Первая дорога  ·  '+modelNames[m.env],m.A+(m.env==='saba'?131:79)],['Перевал',m.A+m.N+80],[m.lagoon.name,m.lagoon.center-m.lagoon.length*.76],['Вторая дорога  ·  '+modelNames[secondTag(m)],m.B+(secondTag(m)==='saba'?131:79)],['Перед развязкой',m.L-36]])sec.add(new Option(t,d));
 for(const o of m.services||[])if(o.i<3)sec.add(new Option(['Заправка','Кафе','Мастерская'][o.i]+'  ·  '+(o.d/1000).toFixed(2)+' км',o.d));
 sec.selectedIndex=0;markMap()
}
sel.onchange=sel.oninput=choose;sec.onchange=sec.oninput=markMap;
for(const [id,list,dir]of [['prevTrack',sel,-1],['nextTrack',sel,1],['prevPoint',sec,-1],['nextPoint',sec,1]]){
 $(id).onclick=()=>{const n=list.options.length;if(!n)return;list.selectedIndex=(list.selectedIndex+n+dir)%n;list===sel?choose():markMap()}
}
function pickMap(e){
 const b=map.getBoundingClientRect(),x=e.clientX-b.left,z=e.clientY-b.top;
 let dist=Infinity,found;
 for(const m of MAPS)for(let i=0;i<=m.n;i++){
   const d=(mx(m.px[i])*b.width/map.width-x)**2+(my(m.pz[i])*b.height/map.height-z)**2;
   if(d<dist){dist=d;found=[m.id,clamp(i*m.step,12,m.L-12)]}
 }
 if(!found)return;
 sel.value=found[0];choose();sec.add(new Option('Точка на карте   ·   '+Math.round(found[1])+' м',found[1]));sec.selectedIndex=sec.options.length-1;markMap()
}
map.onpointerdown=e=>{e.preventDefault();pickMap(e)};
map.onclick=e=>{if(e.detail&&typeof PointerEvent==='undefined')pickMap(e)};
function hud(){
 let r=nearest(p.x,p.z),m=current;mapView(false);
 const close=r.dist<19,sector=r.d>=m.A&&r.d<m.A+m.N?m.env:r.d>=m.B&&r.d<m.B+m.N?secondTag(m):null;
 if(club.special){$('title').textContent='Crest Club';$('subtitle').textContent='Полигон'}else $('title').textContent=m.season+'.'+(m.index+1)+'  '+m.name;
 $('nav').style.borderColor=seasonInk[m.season-1];if(!club.special)$('subtitle').textContent=!close?'Вне дороги':sector?modelNames[sector]:'Горный участок';
 $('trip').textContent=(distance/1000).toFixed(2)+' км  ·  '+Math.round(abs(p.v)*3.6)+' км/ч';
 const n=nodes.find(n=>(n.x-p.x)**2+(n.z-p.z)**2<110**2);
 if(!club.special&&close&&abs(r.d-m.lagoon.center)<m.lagoon.length+28)$('subtitle').textContent=m.lagoon.name;
 const guide=$('guide');guide.hidden=!n;
 if(n){
  let list=n.links.map(o=>[wrap(o.angle-p.a),MAPS[o.id]]).filter(([d])=>abs(d)<2.46).sort((a,b)=>b[0]-a[0]);
  guide.textContent=list.map(([d,m])=>(d>.64?'←':d<-.64?'→':'↑')+'  '+m.name).join('   ');guide.hidden=!list.length
 }
}
let lastHUD=0;
function atmosphereStep(dt){
 const dust=current.theme==='desert',snow=current.theme==='snow',night=club.lightTime(dt);
 for(let [k,v]of [['night',night],['snow',snow],['desert',dust]])U[k].value=lerp(U[k].value,+v,1-Math.exp(-dt*1.6));
 const dark=U.night.value;light.intensity=1.18-.49*dark;sun.intensity=2.25-1.18*dark;U.mist.value.set(.8+.12*U.desert.value,.872,.9-.2*U.desert.value).multiplyScalar(1-dark*.87);
}
function tick(ms){
 const t=ms*.001,dt=prevTime?min(.09,t-prevTime):.016;prevTime=t;
 if(frozen||document.hidden){requestAnimationFrame(tick);return}
 club.adapt(dt);if(club.inBay){club.stage(dt);requestAnimationFrame(tick);return}
 if(club.still){club.cinemaTick(dt);requestAnimationFrame(tick);return}
 const gas=held('gas'),brake=held('brake'),dir=+held('right')-held('left');
 club.driveFrame(dt,gas,brake,dir);
 gasVis=gas?1:0;raceTime+=dt;bike.vx=p.v;
 stream(p.x,p.z,false);updateModels(p.x,p.z);
 atmosphereStep(dt);
 club.update(dt);const third=chase.on&&!!chase.rig;
 if(club.walking)club.foot(dt);else if(third)followBike(dt,p);
 else{
 chase.rig?.setVisible(false);garage.cockpitMotion(p);
 cam.fov=64+8*clamp(abs(p.v)/32)+max(0,1.5-cam.aspect)*12;cam.updateProjectionMatrix();
 cam.position.set(p.x,p.y+drive.eye,p.z);
 cam.rotation.set(p.pitch-.108+(p.lift||0)*.36,p.a+PI,-p.bank*.46,'YXZ');
 }
 if(third)club.camera(p,dt);club.jolt(!third);U.phase.value=raceTime;sky.position.copy(cam.position);
 renderer.render(S,cam);if(!third)cockpit({renderer,camera:cam,touchDeck:true,spin:p.spin,sag:p.grounded?.021/drive.spring:0,showTouch:true},Math.tanh(p.fork*3),p.pitch*.58);
 if(t-lastHUD>.075){hud();soundUpdate();lastHUD=t}
 requestAnimationFrame(tick)
}

// Free ride expansion. All coordinates are real metres in the live world.
const club=(()=>{
 const V=T.Vector3,body=new T.Group(),cube=new T.BoxGeometry(),stone=new T.DodecahedronGeometry(.5,0),pine=new T.ConeGeometry(.5,1,8),rod=new T.CylinderGeometry(.5,.5,1,12);
 S.add(body);
 const mem=(k,d)=>{try{return JSON.parse(localStorage.getItem('tc:roam:'+k))??d}catch{return d}};
 function save(k,v){try{localStorage.setItem('tc:roam:'+k,JSON.stringify(v));return true}catch{return false}}
 const ink=0x14202a,red=0xfe5226,cream=0xf7dbad,ice=0x52def2,wood=0x81553d;
 function group(parent=body){const g=new T.Group();parent.add(g);return g}
 const colors=new Map();
 function material(c,lit=false){
  if(c?.isMaterial)return c;
  const key=c+'-'+lit;if(!colors.has(key))colors.set(key,lit?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.69,metalness:.14}));
  return colors.get(key)
 }
 function part(g,c,x,y,z,w,h,d,shape=cube,lit=false){
  const obj=new T.Mesh(shape,material(c,lit));obj.position.set(x,y,z);obj.scale.set(w,h,d);g.add(obj);return obj
 }
 function beam(g,c,a,b,t){
  const mid=a.clone().lerp(b,.5),q=part(g,c,mid.x,mid.y,mid.z,t,a.distanceTo(b),t);
  q.quaternion.setFromUnitVectors(new V(0,1,0),b.clone().sub(a).normalize());return q
 }
 function batch(g){
   const lists=new Map();
   for(const q of g.children.slice()){
    if(!q.isMesh||q.isInstancedMesh)continue;
    const id=q.material.uuid+q.geometry.uuid;
    if(!lists.has(id))lists.set(id,[]);lists.get(id).push(q)
   }
   for(const arr of lists.values())if(arr.length>1){
    const z=new T.InstancedMesh(arr[0].geometry,arr[0].material,arr.length);
    arr.forEach((q,i)=>{q.updateMatrix();z.setMatrixAt(i,q.matrix);g.remove(q)});
    z.frustumCulled=false;g.add(z)
   }
 }
 function board(g,label,x,y,z,w,h,a=0){
   const c=document.createElement('canvas');c.width=768;c.height=144;const ctx=c.getContext('2d');
   ctx.fillStyle='#101821';ctx.fillRect(0,0,768,144);ctx.fillStyle='#ff5826';ctx.fillRect(0,0,27,144);ctx.fillRect(733,0,35,144);
   ctx.font='italic 900 94px sans-serif';ctx.fillStyle='#fff0cc';ctx.textAlign='center';ctx.fillText(label,380,105,660);
   const tex=new T.CanvasTexture(c);tex.encoding=T.sRGBEncoding;
   const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));m.position.set(x,y,z);m.rotation.y=a;g.add(m);return m
 }
 const places=['Заправка','Кафе','Мастерская','Тайник'];
 function building(i){
   const g=group(),c=[red,cream,ice,0x764e42][i];
   part(g,ink,0,-.27,0,10,.5,16);
   part(g,i===1?wood:ink,2.5,1.6,0,4,3.2,10);
   part(g,c,0,3.44,0,9.6,.25,12);
   part(g,ink,0,3.67,0,9.9,.22,12.2);
   for(let j of [-1,1]){
    part(g,ink,-3,1.75,4.4*j,.18,3.5,.18);
    part(g,c,-3,3.1,4.4*j,.38,.16,.38,cube,true);
    part(g,cream,.45,1.7,3*j,.06,1.6,3,cube,true);
    part(g,ink,.39,1.72,3*j,.1,1.75,.09);
    if(i===0){
     part(g,red,-2,1,2.3*j,.8,2,1.15);
     part(g,ink,-2.44,1.42,2.3*j,.12,.63,.92);
     part(g,ice,-2.52,1.52,2.3*j,.08,.28,.78,cube,true)
    }else if(i===1){
     part(g,wood,-1,.85,2*j,1.6,.12,2.8);part(g,wood,-1,.47,2*j,.45,.9,.48);
     part(g,c,-2.3,.45,2*j,.6,.22,2.5)
    }else for(let k=0;k<4;k++)part(g,0x20262b,-.5,.16+.32*k,4*j,1,.31,1,rod)
   }
   for(let k=0;k<15;k++)part(g,0x45505a,.39,k*.19,0,.13,.174,2.8);
   board(g,['FUEL  95','CREST CAFÉ','MOTO SERVICE','TC  //  X'][i],-4.87,3.99,0,7.5,1.3,-PI/2);
   batch(g);return g
 }
 const sites=places.map((_,i)=>building(i)),stops=[];
 for(const m of MAPS){
   const points=[m.A+m.N*.66,m.lagoon.center-164,m.B+m.N*.66];
   if(m.index===3)points.push(m.L-132);
   points.forEach((d,i)=>{
           // Keep the whole entrance on a level shoulder, especially in the hills.
      let offset=i===3?23:14;
      if(i===1){
        let best=Infinity,at=d;
        for(let shift=-230;shift<=230;shift+=2){
          const test=d+shift;
          if(test<32||test>m.L-32||abs(test-m.lagoon.center)<m.lagoon.length+22||abs(test-points[0])<42||abs(test-points[2])<42)continue;
          const center=sample(m,test);let diff=0;
          for(let j=-12;j<=12;j+=2)diff=max(diff,abs(sample(m,test+j).y-center.y));
          const cost=diff+.0009*abs(shift);
          if(cost<best){best=cost;at=test}
        }
        d=at;if(best>.54)offset=17.5
      }
const q=sample(m,d,offset);
     const spot={...q,i,m,d};stops.push(spot);(m.services??=[]).push(spot)
   })
 }
 const falls=group(),streams=[];
 for(let j=0;j<24;j++){
   const z=(j-11.5)*.73,y=13-.034*z*z;
   part(falls,j%2?0x565753:0x757977,7,y*.4,z,7+sin(j),y*1.35,2.55,stone).rotation.z=.17*sin(j*7);
   const w=part(falls,j%3?0xa5e6ed:0xe0f8ff,2,y*.48,z,.47,y,.9);
   w.rotation.z=-.16;streams.push(w);
   part(falls,0xbdf8fd,.74,.1,z,2.8,.87,1.52,stone)
 }
 const crossing=group();
 for(const s of [-1,1]){
   for(let z of [-15,15])part(crossing,ink,s*5,4,z,.47,9,.58);
   for(let z=-18;z<18;z+=2){
     const post=t=>new V(5*s,4.6+3.4*(t/15)**2,t);
     beam(crossing,red,post(z),post(z+2),.19);
     beam(crossing,ink,post(z),new V(5*s,0,z),.083);
     part(crossing,cream,s*5,1,z,.14,.13,4)
   }
 }
 for(let k=-18;k<=18;k++)part(crossing,wood,0,-.32,k,10,.56,.97);
 for(let i=-60;i<60;i++)part(crossing,i%3?0x167697:0x299eac,i,-3.1,0,1.2,.12,26+sin(i*.3)*3);
 batch(crossing);crossing.position.set(-520,0,266);
 falls.position.set(-469,-3.15,266);batch(falls);
 const plaza=group(),lanes=group(plaza);
 const types=['Спринт 402','Спринт 804','Hill Climb','Stunt Park','Побег','Эндуро','Призрак'];
 const ends=[402,804,465,980,1380,835,804];
 const lanesX=[-520,-708,-300,-845],styles=[0,2,3,5];
 function hill(z){return z<18?0:min(z-18,462)*.285+soft((z-18)/23)*(3.2*sin(z*.12)+1.25*sin(z*.315))}
 function ramp(x,z){
  const j=floor(z/84),v=(z%84+84)%84,peak=5+(j%4)*1.3;
  if(v<32||v>76||z<0||z>945)return 0;
  const a=clamp((v-32)/16);
  return (v<48?a*a:1-soft((v-48)/28))*peak*soft((14-abs(x-9*sin(j*2)))/5)
 }
 function rut(x,z){return (1.25*sin(z*.165)+.55*sin(z*.47)+.25*sin(x*2))*soft(z/18)+.23*max(0,1-abs((z%40)-14)/.64)}
 function surfaceY(i,x,z){return i===1?hill(z):i===2?ramp(x,z):i===3?rut(x,z):0}
 function ground(x,z,y,r){
  if(r.dist>8&&r.dist<44&&r.m?.services)for(const s of r.m.services){
   if(abs(r.d-s.d)>24)continue;
   const range=hypot(x-s.x,z-s.z);
   if(range<20)y=lerp(y,s.y,soft((20-range)/8)*soft((r.dist-8)/4))
  }
  if(x>-232||z< -97||z>1605)return y;
  for(let i=0;i<4;i++){
    const b=abs(x-lanesX[i]),w=i===2?49:!i&&abs(z-266)<16?59:23;
    if(b>w+30)continue;
    let v=surfaceY(i,x-lanesX[i],z);
    if(!i&&abs(z-266)<14&&b>5)v=-3;
    return lerp(y,v,soft((w+30-b)/30)*soft((z+97)/36)*soft((1605-z)/60))
  }
  return y
 }
 // The stunt strip uses a different diagonal to the valley. Match the actual lip.
 function trackY(x,z,r){
   const u=x-lanesX[2];
   if(abs(u)<=41&&z>=-20&&z<=1070){
     const i=clamp(floor((u+41)/2),0,40),j=floor(z),a=i*2-41,s=(u-a)*.5,t=z-j;
     const y=ramp(a,j)*(1-max(s,t))+ramp(a+2,j+1)*min(s,t)+(s>t?ramp(a+2,j)*(s-t):ramp(a,j+1)*(t-s));
     return max(y+.012,meshFloor(x,z))
   }
   return land(x,z,r)
 }
 const field=[];
 function strip(i){
   const g=group(lanes),L=[1500,535,1070,910][i],w=[9,10,41,9][i],dz=[4,1,1,.5][i],n=i===2?41:i===3?10:2,geo=new T.BufferGeometry(),verts=[],idx=[],rgb=[];
   g.position.x=lanesX[i];field.push(g);
   for(let j=0,z=-20;z<=L;z+=dz,j++){
     for(let k=0;k<=n;k++){
       const x=-w+2*w*k/n,y=surfaceY(i,x,z),base=verts.length/3;
       verts.push(x,y+.012,z);
       const col=new T.Color(i===1?0x91644c:i===2?y>.12?0xca602e:0x696364:i===3?(z%88>54?0x442811:0x895832):0x444c58);
       col.multiplyScalar(.84+.12*sin(z*71+x*3)+.08*cos(z*.813+x));rgb.push(col.r,col.g,col.b);
       if(j&&k&&(i||z<250||z>285))idx.push(base-n-2,base-1,base,base-n-2,base,base-n-1)
     }
   }
   geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();
   g.add(new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.93,side:T.DoubleSide})));
   for(const s of [-1,1])for(let z=-10;z<L;z+=5){
     const y=surfaceY(i,s*w,z);
     if(!i&&abs(z-266)<21)continue;
     if(!i)part(g,cream,s*4,.031,z,.18,.022,2.9);
     part(g,z%20===0?red:cream,s*w,y+.53,z,.16,1.13,.16);
     if(i===1||i===3){
       const x=s*(w+3+3*sin(z*.31)),h=5+sin(z*.645)*3;
       part(g,i===1?0x766456:0x4c4036,x,y+.6,z,h,i===1?h*1.6:2,h,stone);
       if(i===3){
         part(g,wood,x,y+3,z,.6,9,.6,rod);
         for(let j=0;j<3;j++)part(g,0x1a4939,x,y+4+2*j,z,6-j,7-j,6-j,pine)
       }
     }
     if(i===2&&z%20===0)part(g,red,s*w,2,z,.25,4,.25);
   }
   if(i===0){
     for(let s of [-1,1])for(let z=22;z<1490;z+=22){
       if(abs(z-266)<42)continue;
       part(g,ink,10*s,3.8,z,.13,7.7,.13);
       part(g,ink,9*s,7.6,z,2.27,.13,.18);
       part(g,cream,8.15*s,7.48,z,.63,.12,.55,cube,true);
       const h=10+sin(z*.235)*7;
       part(g,0x4c5556,s*(26+5*sin(z)),.9,z,h*1.62,h,h*1.7,stone);
       for(let j=0;j<3;j++){
         const px=s*(17+4*cos(z+j)),ph=5+3*cos(j*.6+z);
         part(g,0x1d5542,px,2,z+j*7,ph*.65,ph*1.8,ph*.65,pine)
       }
     }
   }
   if(i===2){
    for(let s of [-1,1])for(let j=0;j<11;j++){
      const x=s*(25+4*cos(j)),z=54+j*85;
      part(g,ink,x,3.6,z,.24,7.2,.24);
      part(g,red,x,6.1,z,3.7,1.95,.13).rotation.y=s*.28;
      part(g,cream,x,6.1,z-.2,2.3,.19,.17).rotation.z=s*.4;
      for(let k=0;k<4;k++)part(g,0x464e54,x+s*(13+2.2*k),k*.7,z,2.37,1.38,36)
    }
   }
   if(i===3)for(let z=14;z<L;z+=40)part(g,wood,0,rut(0,z)-.14,z,.43,17,.43,rod).rotation.z=PI/2;
   if(i===3)for(let z=38;z<L;z+=52)part(g,0x73716a,4*sin(z),rut(0,z),z,1.7,1.42,1.6,stone);
   batch(g)
 }
 for(let i=0;i<4;i++)strip(i);
 const finish=group();
 for(const s of [-1,1])part(finish,red,s*8.6,3.6,0,.48,7.2,.48);
 for(let j=0;j<26;j++)for(let k=0;k<2;k++)part(finish,(k+j)%2?ink:cream,(j-12.5)*.68,6.5+k*.68,0,.68,.68,.45);
 board(finish,'FINISH',0,7.95,0,7,1.25,PI);batch(finish);finish.visible=false;


 const vname=garage.label.split(' · ')[0];
 const hero=window.gdRC.pilot,cast=[...'ABCD'].filter(k=>k!==hero),mates=[];
 let unit,walk=null,bikePos=null,mount=0,footPhase=0,gear=mem('look'+hero,{}),mode=null,photo=false,review=null,orbit=0,tilt=.31,reach=5,drone=false,timer=0,notice=0,near=null,offer=null,cool=0,escort=false,streak=[],film=[],frameAt=0,lag=0,angle=0,boost=1,turbo=0,heat=0,wear=clamp(+mem('wear:'+garage.id,0)||0),lastWear=wear,flame=0,oldGas=false,lap=0,sim=0,trackId=0;
 const turboOK=['yellow','moto220','buggy'].includes(garage.id),wheelOK=!drive.four&&!drive.mono;
 const flash=(s,t=2.4)=>{notice=t;$('flash').textContent=s;$('flash').hidden=false};
 const out=group(),car=group(),beacons=[];
 part(car,ink,0,.64,0,1.94,.7,4.28);part(car,0xebedf2,0,1.02,0,1.91,.26,4.18);
 part(car,0x1f3746,0,1.3,-.27,1.74,.64,2.34);part(car,ink,0,1.66,-.27,1.87,.14,2.45);
 for(const side of [-1,1]){
  for(const axle of [-1,1])part(car,0x14151b,side*.94,.4,axle*1.42,.78,.24,.78,rod).rotation.z=PI/2;
  part(car,cream,side*.65,.84,2.15,.54,.22,.1,cube,true);
  part(car,red,side*.7,.88,-2.15,.55,.16,.1,cube,true);
  beacons.push(part(car,side===1?0xff2139:0x006dff,side*.42,1.84,-.17,.75,.26,.44,cube,true))
 }
 board(car,'POLICE',0,1.24,-1.5,1.42,.33,PI);car.visible=false;
 const blocks=group(),patrol=[];
 for(let i=0;i<7;i++){
   const pole=group(blocks),s=i%2?1:-1;
   pole.position.set(-520+s*4.88,0,142+i*176);
   for(let j=0;j<12;j++){
     part(pole,j%2?cream:red,(j-5.5)*.66,.65,0,.66,1.24,.76);
     if(j%4===0)part(pole,0xff9321,(j-5.5)*.66,1.48,0,.19,.27,.19,cube,true)
   }
   board(pole,s<0?'▶ ▶ ▶':'◀ ◀ ◀',0,2.2,0,4.3,.84,PI);batch(pole);patrol.push(pole)
 }
 blocks.visible=false;
 const ghost=group();ghost.visible=false;
 function echo(){
   if(ghost.children.length)return;
   const mesh=unit.model.root,inv=mesh.matrixWorld.clone().invert(),mat=new T.MeshBasicMaterial({color:0x53f6ff,opacity:.32,transparent:true,depthWrite:false});
   mesh.traverseVisible(o=>{if(o.isMesh&&!o.isSkinnedMesh){
     const x=new T.Mesh(o.geometry,mat);x.matrixAutoUpdate=false;x.matrix.multiplyMatrices(inv,o.matrixWorld);ghost.add(x)
   }});
   const head=part(ghost,mat,-.07,drive.mono?.36:1.17,0,.33,.36,.33,stone);
   if(!drive.mono)part(ghost,mat,-.19,.85,0,.32,.61,.36,rod).rotation.z=-.36
 }
 function stamp(){
   const o=Object.assign({},p);delete o.relocated;return o
 }
 function mix(frames,t){
   let lo=0,hi=frames.length-1;
   while(hi-lo>1){const j=(hi+lo)>>1;if(frames[j][0]<t)lo=j;else hi=j}
   const [t0,a]=frames[lo],[t1,b]=frames[hi],k=clamp((t-t0)/max(.0001,t1-t0)),q={...a};
   for(let name of ['x','y','z','spin','fork','v','bank','pitch','lift'])q[name]=lerp(a[name]||0,b[name]||0,k);
   q.a=a.a+wrap(b.a-a.a)*k;return q
 }
 function home(){
   const m=MAPS[trackId]||MAPS[0];end();place(m,22);reset()
 }
 function reset(){
   window.tcFMX.reset();p.fmx=null;street.clearImpact();mount=0;window.tcArrival=0;
   film=[];streak=[];frameAt=lag=cool=0;offer=null;near=null;chase.reset=true;p.lift=0;orbit=0;
   for(let b of mates)b.rig.setVisible(false)
 }
 function end(){
   mode=null;blocks.visible=false;finish.visible=car.visible=ghost.visible=false;
   $('race').hidden=true;$('challenge').hidden=true;
 }
 function begin(i,vs=null){
   closePanel();clearPads();if(walk)dock(true);
   if(!mode)trackId=current.id;end();reset();
   const j=i===2?1:i===3?2:i===5?3:0;
   const record='best:'+i+':'+garage.id+':'+garage.edition;
   const course=i===6?mem('ghost:'+garage.id+':'+garage.edition,null):null;
   const race={i,j,x:lanesX[j],timer:-3,limit:ends[i],vs,lead:0,record,best:mem(record,0),path:[],course,points:0,high:0,air:0};
   mode=race;blocks.visible=i===4;patrol.forEach(g=>g.visible=true);Object.assign(p,{x:race.x+(vs?2:0),z:0,y:0,v:0,vy:0,grounded:true,fork:0,bank:0,a:0,pitch:0,spin:0,lift:0});
   finish.position.set(race.x,surfaceY(j,0,race.limit),race.limit);finish.visible=i!==3;
   if(i===3)race.timer=0;
   if(i===6)echo();
   $('race').hidden=false;notice=0;
   flash((vs?vs.name+'  /  ': '')+types[i]+(i===6&&!course?' · Запиши первый круг':race.best?' · '+race.best+(i===3?' очк.':' с'):' '),2.6)
 }
 function result(won,reason){
   const m=mode,k=m.i===3?m.points:+m.timer.toFixed(2);
   let top=won&&k>0&&(!m.best||(m.i===3?k>m.best:k<m.best)),ok=true;
   if(top){
     if(m.i===6){m.path.push([m.timer,stamp()]);ok=save('ghost:'+garage.id+':'+garage.edition,m.path)}
     if(ok)ok=save(m.record,k)
   }
   flash(reason+'  ·  '+k+(m.i===3?' очк.':' с')+(top?(ok?'  ★ Рекорд':' · Память заполнена'):''),4.4);
   end();clearPads();p.v*=.22;
 }
 function event(dt){
   const m=mode;if(!m)return;
   const i=m.i,x=p.x-m.x,z=p.z;
   m.timer+=dt;const t=max(0,m.timer);
   if(abs(x)>(i===3?47:i===2?11:9.3)||z< -20){result(false,'Вне трассы');return}
   if(i===6){
    if(!m.path.length||t-m.path.at(-1)[0]>.083)m.path.push([+t.toFixed(3),{x:+p.x.toFixed(2),y:+p.y.toFixed(2),z:+p.z.toFixed(2),a:+p.a.toFixed(3),pitch:+p.pitch.toFixed(3)}]);
    if(m.course?.length>1&&t<=m.course.at(-1)[0]){
      const q=mix(m.course,t);ghost.position.set(q.x,q.y+drive.radius-.02,q.z);
      ghost.rotation.set(-q.pitch,q.a-PI/2,q.pitch,'YZX');ghost.visible=true
    }else ghost.visible=false
   }
   if(i===4){
     for(const pole of patrol){
       if(!pole.visible||z<pole.position.z-1.35)continue;
       pole.visible=false;
       if(abs(p.x-pole.position.x)<4.65){p.v*=.48;flash('Барьер  ·  потеря скорости',1.35)}
       else if(abs(p.x-pole.position.x)<6.25){boost=clamp(boost+.28);flash('Вплотную  + турбо',.75)}
     }
     if(!patrolMove(m,dt,t,x,z))return
   }
   if(m.vs&&!duel(m,t,dt,x,z))return;
   if(i===3){
     if(z>974&&p.grounded){p.z=3;p.y=land(p.x,p.z);chase.reset=true;film=[];flash('Новый круг  ·  '+m.points+' очк.',1.2)}
     if(!p.grounded){m.air+=dt;if(abs(p.bank)>.24)m.trick=(m.trick||0)+dt*90;m.high=max(m.high,p.y-land(p.x,p.z))}
     else if(m.air){if(m.air>.24){const add=Math.round(m.air*85+m.high*30+(m.trick||0));m.trick=0;m.points+=add;flash('Прыжок  +'+add,1.2)}m.air=m.high=0}
     if(t>=120){result(true,'Парк');return}
   }else if(z>=m.limit){result(true,i===4?'Ушёл от погони':m.vs?'Победа':'Финиш');return}
   else if(t>240){result(false,'Время вышло');return}
   $('race').textContent=m.timer<0?types[i]+'   /   '+Math.ceil(-m.timer):i===3?'Парк  '+Math.ceil(120-t)+' с   ·   '+m.points+' очк.':(i===4?'Отрыв '+m.gap+' м   ·   ':'')+Math.ceil(m.limit-z)+' м   ·   '+t.toFixed(1)+' с'
 }
 const profiles=[['electric',.89,.85],['yellow',1.01,.94],['trail',.93,1.05],['naked',.96,.98]];
 async function loadFriends(){
   for(const who of cast){
     const ix='ABCD'.indexOf(who),[id,top,pull]=profiles[ix];
     try{
       const a=await garage.load(id,who,true);
       const rig=attachRider(a,{radius:.289,base:1.28,four:false},true);
       const b={name:garage.crew[ix],rig,ix,top,pull,spin:0,last:-1,unit:a};mates.push(b);
     }catch(err){console.warn('Club',who,err)}
   }
 }
 function showMate(b,q,dt){
   const v=q.v||0;b.spin+=v*dt/.30;
   b.rig.pose({x:q.x,y:q.y,z:q.z,v,spin:b.spin,bank:q.bank||0,a:q.a,fork:0},q.grade||0,.02,q.y,0,sim-b.last>.08);
   if(sim-b.last>.08)b.last=sim
 }
 let meet=null;
 function riders(dt,r){
   if(!mates.length)return;
   for(const b of mates)b.rig.setVisible(false);
   offer=null;cool-=dt;
   if(mode||walk||review||!r.m||r.dist>25){meet=null;return}
   if(escort){
     if(!streak.length||hypot(streak[0].x-p.x,streak[0].z-p.z)>.8)streak.unshift(stamp());
     if(streak.length>40)streak.pop();
     mates.forEach((b,i)=>{
       let k=(i+1)*6,old=streak[k],d=old?0:k*.95,source=old||p,side=(i%2?1:-1)*2.1;
       const q={x:source.x-d*sin(source.a)+side*cos(source.a),z:source.z-d*cos(source.a)-side*sin(source.a),a:source.a,bank:source.bank,v:p.v};
       q.y=rideY(q.x,q.z);showMate(b,q,dt)
     });return
   }
   const sign=cos(p.a-sample(r.m,r.d).a)>=0?1:-1;
   if(!meet||meet.m!==r.m||meet.sign!==sign||abs(meet.s-r.d)>175){
     if(cool>0)return;
     meet={m:r.m,s:r.d+sign*98,sign,b:mates[(floor(sim/8)+r.m.id)%mates.length]}
   }
   const b=meet.b;meet.s-=sign*dt*(7+1.4*b.ix);
   const d=(meet.s-r.d)*sign;
   if(d< -66||meet.s<0||meet.s>r.m.L){meet=null;cool=10;return}
   const q=sample(r.m,meet.s,(4+1.48*asphalt(r.m,meet.s))*sign);
   q.a+=sign>0?PI:0;q.v=8+1.4*b.ix;
   q.grade=-sign*Math.atan((sample(r.m,meet.s+1).y-sample(r.m,meet.s-1).y)*.5);
   showMate(b,q,dt);if(d<74)offer=b
 }


 let approach=0,rotors=[],blast,chainLink,crank,footRig=group(),phase=0,coast=0,fuel=1,tea=0,skyHour=mem('time','auto');
 const brakeMat=new T.MeshStandardMaterial({color:0x817e75,metalness:.68,roughness:.38,emissive:0xff3004});
 function setup(a){
   unit=a;
   const g=a.frame;
   if(wheelOK){
     for(const s of [-1,1]){
       const rot=new T.Mesh(new T.TorusGeometry(.118,.019,7,26),brakeMat);
       rot.position.set(s*.64,0,.069);g.add(rot);rotors.push(rot)
     }
     if(!drive.ev){
       const sprocket=group(g);sprocket.position.set(-.64,0,-.09);crank=sprocket;
       for(let i=0;i<15;i++)part(sprocket,0xd1ac66,.103*cos(TAU*i/15),.103*sin(TAU*i/15),0,.022,.021,.024).rotation.z=TAU*i/15;
       sprocket.add(new T.Mesh(new T.TorusGeometry(.093,.018,6,25),material(0xb69353)));batch(sprocket);
       chainLink=new T.InstancedMesh(cube,material(0x958775),48);chainLink.frustumCulled=false;g.add(chainLink);
     }
   }
   if(!drive.ev&&!drive.mono){
     blast=part(g,0xff9129,drive.four?-drive.base*.5-.52:-.97,drive.four?.32:.39,.17,.44,.115,.13,pine,true);
     blast.rotation.z=PI/2;blast.visible=false
   }
   loadFriends().catch(console.warn)
 }
 const temp=new T.Object3D();
 function metal(q,sag){
   for(const r of rotors)r.position.y=sag;
   brakeMat.emissiveIntensity=clamp((heat-.15)*1.65)*2;
   if(blast)blast.visible=flame>0;
   if(!chainLink)return;
   crank.position.y=sag;crank.rotation.z=-q.spin;
   for(let i=0;i<48;i++){
     const u=(i/48+q.spin*.081+1000)%1*2,s=u<1?1:-1,w=u<1?u:2-u;
     temp.position.set(-.64+.62*w,.103*s*(1-.44*w)+.085*w+sag*(1-w),-.091);
     temp.scale.set(.021,.013,.017);temp.rotation.z=.13-.075*s-sag/.62;
     temp.updateMatrix();chainLink.setMatrixAt(i,temp.matrix)
   }
   chainLink.instanceMatrix.needsUpdate=true
 }
 function pop(){
   if(!ac||!sound||ac.state!=='running')return;
   const osc=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
   osc.type='triangle';osc.frequency.setValueAtTime(195,t);osc.frequency.exponentialRampToValueAtTime(33,t+.096);
   g.gain.value=.21;g.gain.exponentialRampToValueAtTime(.0001,t+.107);osc.connect(g);g.connect(ac.destination);osc.start();osc.stop(t+.12)
 }
 const machine=()=>turboOK&&held('burst')&&boost>0&&p.v>3;
 function power(h,gas,brake){
   const v=abs(p.v);
   turbo=machine()&&gas?1:0;
   boost=clamp(boost+h*(turbo?-.265:gas?.014:.042));
   heat=clamp(heat+h*(brake&&p.v>1?min(.95,v*.036):-.092));
   if(v>13&&oldGas&&!gas&&blast){flame=.107;pop()}oldGas=gas;flame=max(0,flame-h);
   if(mode?.i===5&&abs(p.z-38-Math.round((p.z-38)/52)*52)<.91&&abs(p.x-mode.x-4*sin(38+Math.round((p.z-38)/52)*52))<1&&p.grounded&&v>4){p.v*=.69;p.vy=3.5;p.grounded=false}
   if(!mode){
     fuel=clamp(fuel-h*v*.000042*(turbo?2:1));
     wear=clamp(wear+h*v*.000026*(turbo?2.2:1));
     if(wear-lastWear>.012){save('wear:'+garage.id,wear);lastWear=wear}
   }
   if(!drive.mono){
     window.tcFMX.tick(h,{speed:p.v,gas,brake,rear:p.grounded,air:!p.grounded},(type,n,label)=>{
       if(mode?.i===3)mode.points+=n;
       flash((type==='wheelie'?'Вилли':label)+'  +'+n,1.18)
     });
     p.lift=window.tcFMX.lift;p.fmx=window.tcFMX.pose
   }
   return (1+.52*turbo)*(mode?1:(1-.21*wear)*(fuel>0?1:.67)*(tea>0?1.045:1))
 }
 function changeFoot(){
   if(walk){
     if(hypot(p.x-bikePos.x,p.z-bikePos.z)>3.6){flash('Подойди к технике или нажми «На дорогу»');return}
     approach=.42;clearPads();return
   }
   if(abs(p.v)>1.5||!p.grounded){flash('Сначала остановись');return}
   if(mode||mount>0)return;
   reset();bikePos=stamp();bikePos.v=0;walk=true;chase.on=true;viewLabel();
   const offset=drive.four?1.65:1;p.x+=offset*cos(p.a);p.z-=offset*sin(p.a);p.y=rideY(p.x,p.z);p.v=p.bank=p.pitch=0;
   footRig.add(unit.crew.wrap);footPhase=0;
   flash('Пешком  ·  Подойди к технике, чтобы сесть')
 }
 function dock(now){
   if(!walk)return;walk=null;approach=0;
   Object.assign(p,bikePos);unit.frame.add(unit.crew.wrap);unit.crew.wrap.visible=true;
   footRig.visible=false;mount=now?0:1.35;chase.reset=true;
   window.tcArrival=now?0:1;
   if(!now)audioStart().catch(()=>{})
 }
 function driveFrame(dt,gas,brake,dir){
   if(p.placed){window.tcFMX.reset();p.fmx=null;p.lift=0;street.clearImpact();delete p.placed}
   if(step(dt,gas,brake,dir)||dt<=0)return;
   const n=Math.ceil(dt*120),h=dt/n;
   if(!mode)street.prepare(sim);
   for(let i=0;i<n;i++){
     physics(h,gas,brake,dir);
     if(!mode)street.advance(sim+(i+1)*h,h)
   }
 }
 function step(dt,gas,brake,dir){
   if(walk){
     if(approach>0){
       const k=clamp(dt/approach),a=bikePos.a;
       const gap=garage.id==='buggy'?1.29:drive.four?.82:.465,dx=drive.four||drive.mono?-.16:-.29;
       p.x=lerp(p.x,bikePos.x+gap*cos(a)+dx*sin(a),k);p.z=lerp(p.z,bikePos.z-gap*sin(a)+dx*cos(a),k);p.y=rideY(p.x,p.z);p.a+=wrap(a-p.a)*k;p.v=1.3*soft(approach/.18);
       approach=max(0,approach-dt);if(!approach)dock(false);
       return true
     }
     p.a=wrap(p.a-dir*dt*2.56);p.v=lerp(p.v,gas?3.5:brake?-1.68:0,1-Math.exp(-10*dt));
     const x=clamp(p.x+sin(p.a)*p.v*dt,-950,X[4]+950),z=clamp(p.z+cos(p.a)*p.v*dt,-950,Z[4]+950);
     if(hypot(x-bikePos.x,z-bikePos.z)>(drive.four?1.18:.54)){p.x=x;p.z=z;p.y=rideY(x,z)}
     footPhase=abs(p.v)>.08?0:footPhase+dt;
     return true
   }
   if(mount>0){
      mount=max(0,mount-dt);window.tcArrival=mount/1.35;
      if(mount===0){pop();flash('В путь!',.95)}return true
   }
   return !!(mode&&mode.timer<0)
 }
 function foot(dt){
   chase.rig.pose(bikePos,bikePos.pitch,.02,bikePos.y,0,false);
   footRig.visible=true;footRig.position.set(0,0,0);footRig.rotation.y=0;footRig.updateMatrixWorld(true);
   const resting=soft((footPhase-1)/1.5)*soft((2.2-hypot(p.x-bikePos.x,p.z-bikePos.z))/.7);
   unit.walk(p.v,dt,sim,resting,approach?'approach':'');
   footRig.position.set(p.x,p.y,p.z);footRig.rotation.y=p.a-PI/2;
   cam.position.set(p.x-3.45*sin(p.a),p.y+1.72,p.z-3.45*cos(p.a));
   cam.lookAt(p.x,p.y+.97,p.z)
 }
 function lightTime(dt){
   const now=new Date(),seconds=now.getTime()/1000;
   const h=skyHour==='clock'?now.getHours()+now.getMinutes()/60:skyHour==='auto'?(seconds/45)%24:+skyHour;
   const a=(h-6)*PI/12,u=sin(a),dark=1-soft((u+.22)/.57),amber=1-soft(abs(u)*2.5);
   sun.position.set(130*cos(a),max(12,130*abs(u)),-63);sun.color.setRGB(1,.9-.41*amber,.75-.52*amber);
   U.solar.value.set(cos(a),u,-.47).normalize();
   $('watch').textContent=String(floor(h)).padStart(2,'0')+'∶'+String(floor(h%1*60)).padStart(2,'0');
   return dark
 }
 // Street life is sampled from the same road splines and clock as the replay.
 // Each pool is a single draw call, independent of the length of the world.
 const street=(()=>{
   const pools=[],root=group(),frame=new T.Object3D(),part=new T.Object3D(),matrix=new T.Matrix4();
   const solid=new T.MeshStandardMaterial({roughness:.78,metalness:.07});
   solid.color.setScalar(.52);
   const lacquer=new T.MeshStandardMaterial({roughness:.33,metalness:.38,side:T.DoubleSide});
   const glass=new T.MeshStandardMaterial({roughness:.31,metalness:.25,side:T.DoubleSide});
   glass.color.setScalar(.77);lacquer.color.setScalar(.64);
   const lightBulb=new T.MeshBasicMaterial(),tints=new Map();
   const shade=new T.MeshBasicMaterial({transparent:true,opacity:.34,depthWrite:false});
   const tint=c=>{if(!tints.has(c))tints.set(c,new T.Color(c).convertSRGBToLinear());return tints.get(c)};
   function pool(geometry,mat,n){
     const g=new T.InstancedMesh(geometry,mat,n);g.count=0;g.frustumCulled=false;
     g.instanceMatrix.setUsage(T.DynamicDrawUsage);g.setColorAt(0,tint(0xffffff));g.instanceColor.setUsage(T.DynamicDrawUsage);
     pools.push(g);root.add(g);return g
   }
   // Transverse sections give the bodywork a rounded waist and tapered roof.
   function shell(rows){
     const arr=[],idx=[];
     for(let [z,w,lo,hi,t] of rows){
       const k=arr.length/3,h=hi-lo;
       for(const [x,y] of [[-w*.88,lo],[-w,lo+h*.22],[-w,lo+h*.71],[-w*t,hi-.044],[-w*t*.87,hi],[w*t*.87,hi],[w*t,hi-.044],[w,lo+h*.71],[w,lo+h*.22],[w*.88,lo]])arr.push(x,y,z);
       if(k)for(let i=0;i<10;i++){const a=k+i,b=k+(i+1)%10;idx.push(a-10,b-10,a,a,b-10,b)}
     }
     const k=arr.length/3-10;for(let j=1;j<9;j++)idx.push(0,j+1,j,k,k+j,k+j+1);
     const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(arr,3));geo.setIndex(idx);geo.computeVertexNormals();return geo
   }
   const chassis=pool(shell([[-2.12,.83,.33,.86,.97],[-1.91,.94,.25,.98,.94],[-1.32,.96,.23,1.01,.94],[.91,.94,.23,.94,.94],[1.62,.94,.24,.9,.91],[2.09,.86,.3,.77,.89],[2.16,.75,.36,.62,.91]]),lacquer,26);
   const cabins=[
    pool(shell([[-1.64,.8,.89,.98,.99],[-.82,.77,.89,1.49,.88],[.28,.76,.88,1.47,.88],[1.17,.84,.87,.94,.96]]),glass,26),
    pool(shell([[-1.9,.85,.9,1.17,.97],[-1.56,.81,.89,1.73,.91],[.38,.79,.86,1.7,.91],[1.14,.85,.85,1.02,.95]]),glass,26),
    pool(shell([[-1.19,.86,.88,1.75,.92],[.44,.85,.88,1.97,.94],[1.32,.86,.84,1.05,.98]]),glass,26)
   ];
   const box=pool(cube,solid,480),lamp=pool(cube,lightBulb,270),wheel=pool(new T.CylinderGeometry(.5,.5,1,16),solid,260);
   const round=pool(new T.SphereGeometry(.5,10,8),solid,500),limb=pool(new T.CylinderGeometry(.41,.5,1,8),solid,340);
   const shadow=pool(new T.CircleGeometry(.5,16),shade,65);
   function draw(g,c,x=0,y=0,z=0,w=1,h=1,d=1,rx=0,ry=0,rz=0){
     if(g.count>=g.instanceMatrix.count)return;
     part.position.set(x,y,z);part.rotation.set(rx,ry,rz,'YXZ');part.scale.set(w,h,d);part.updateMatrix();
     matrix.multiplyMatrices(frame.matrix,part.matrix);
     g.setMatrixAt(g.count,matrix);g.setColorAt(g.count++,tint(c))
   }
   function origin(q,a,grade=0,k=1){
     frame.position.set(q.x,q.y,q.z);frame.rotation.set(-grade,a,0,'YXZ');frame.scale.setScalar(k);frame.updateMatrix()
   }
   const paint=[0xd04535,0xffb512,0x4c85ae,0xf8ebd3,0x22696b,0x7c3d60,0xd6dce3,0x2f384e];
   function auto(q,grade,seed,dist,turn,slow,t){
     const type=seed%8,taxi=type===1,van=type===3,style=van?2:type===2||type===4?1:0;
     const roof=[1.48,1.72,1.97][style ],c=paint[type],full=dist<88,near=dist<48;
     origin(q,q.a,grade,van?1.04:1);
     draw(chassis,c);draw(cabins[style],0x243848);
     draw(shadow,0x000000,0,.034,0,2.28,4.95,1,-PI/2);
     draw(box,c,0,roof-.032,style===0?-.27:style===1?-.59:-.39,style?1.48:1.24,.09,style===0?1.15:1.95);
     if(van){
       draw(box,c,0,1.44,-1.18,1.82,1.3,1.77);
       draw(box,0xcf3923,0,1.27,-1.18,1.84,.26,1.79);
       if(full)draw(box,ink,0,1.5,-2.073,.03,1.1,.012)
     }
     if(taxi){
       draw(lamp,0xffdd78,0,roof+.115,-.2,.62,.19,.24);
       draw(box,ink,0,.73,0,1.93,.12,1.78)
     }
     if(full){
       draw(box,0x111619,0,.503,2.157,1.05,.232,.028);
       if(near){
         draw(box,0xb9c4d1,0,.641,2.149,1.12,.038,.034);
         draw(box,0xedeada,0,.504,2.18,.416,.117,.029);
         draw(box,0x181d24,0,.312,2.107,1.59,.055,.083)
       }
       draw(box,0x181d24,0,.36,-2.114,1.56,.12,.04);
       draw(box,0xe8ebdf,0,.59,-2.132,.49,.123,.02);
       draw(box,0x181b24,0,.27,0,1.73,.14,3.52)
     }
     for(let s=-1;s<=1;s+=2){
       draw(lamp,0xfff5d5,s*.645,.675,2.118,.356,.081,.079,0,s*.14);
       draw(lamp,slow?0xff5533:0xd20c11,s*.617,.765,-2.137,.386,slow?.184:.11,.06);
       if(turn&&s===turn&&floor(t*3)%2)draw(lamp,0xff9922,s*.813,.63,-2.132,.096,.118,.08);
       if(full){
         draw(box,c,s*.79,1.17,-.16,.078,roof-.83,.1);
         draw(round,c,s*.963,1.042,.68,.275,.132,.191);
         draw(box,0x1a2130,s*.866,.996,.68,.16,.061,.071,0,0,s*.35);
         const lo=style===2?1.29:1.13,hi=style===2?.47:style?.38:.29;
         draw(box,c,.774*s,(roof+.91)*.5,(lo+hi)*.5,.067,.052,hypot(roof-.91,lo-hi),atan2(roof-.91,lo-hi),0,0);
         if(near){
           draw(box,0x212839,s*.954,.331,0,.085,.088,1.96);
           draw(box,0xa0b0c0,s*.84,.949,.224,.041,.031,1.68);
         }
         if(near)draw(box,0xc1c6cc,s*.951,.817,.024,.035,.042,.195)
       }
       for(let axle=-1;axle<=1;axle+=2){
         draw(wheel,0x101318,s*.91,.342,axle*1.366,.68,.211,.68,0,0,PI/2);
         if(full)draw(wheel,0xb8c2cd,s*1.023,.342,axle*1.366,.434,.026,.434,0,0,PI/2);
         if(near)draw(wheel,0x303948,s*1.041,.342,axle*1.366,.236,.016,.236,0,0,PI/2)
       }
     }
   }
   const jackets=[0xd54133,0x189a99,0xf6bb37,0x485789,0xf1e1cf,0x6b364e,0x25475b,0xdb7947];
   function person(q,a,n,t,stride,wave,dist,worker=false){
     const skin=[0xc68156,0xf3c7a7,0x995742,0xe2a177][n%4],top=worker?0xf46727:jackets[n%8],hair=[0x321f1b,0x201e23,0x803a1b,0xc88c42,0x392b22][n%5];
     const denim=n%3?0x1d2c44:0x564949,close=dist<44;
     const phase=t*(5.25+n%5*.165)+n,bob=.033*stride*abs(cos(phase)),hip=.891+bob,arm=sin(phase)*stride;
     const swing=wave*(.72+.28*sin(t*6.8+n));
     origin(q,a,0,.925+(n%9)*.016);
     draw(shadow,0x16131a,0,.025,0,.69,.62,1,-PI/2);
     draw(limb,top,0,hip+.297,0,.467,.586,.294,0,0,PI);
     draw(round,top,0,hip+.529,0,.496,.244,.292);
     draw(round,denim,0,hip-.025,0,.381,.24,.29);
     if(close){
       draw(limb,0x23232c,0,hip+.017,0,.48,.046,.327);
       draw(round,worker?cream:hair,0,hip+.568,-.039,.322,.131,.264);
       if(n%3===0)draw(box,cream,0,hip+.296,.151,.109,.034,.01);
     }
     draw(round,skin,0,hip+.761,.027,.245,.32,.259);
     draw(round,hair,0,hip+.831,-.018,.28,.254,.284);
     if(close){
       draw(limb,skin,0,hip+.614,0,.145,.144,.13);
       if(n%3===1&&!worker)draw(round,hair,0,hip+.657,-.119,.262,.29,.156);
       if(n%4===1||worker){draw(round,top,0,hip+.9,0,.292,.173,.304);draw(box,top,0,hip+.868,.136,.244,.028,.172)}
       if(n%3===0)draw(round,0x24292f,0,hip+.345,-.171,.364,.464,.218);
       if(worker)draw(limb,cream,0,hip+.239,0,.503,.079,.323,0,0,PI);
       if(dist<20){draw(round,skin,0,hip+.731,.15,.048,.064,.057);draw(round,0x8e473c,0,hip+.691,.136,.07,.014,.018)}
     }
     function bone(c,x,y,z,xx,yy,zz,w){
       const dx=xx-x,dy=yy-y,dz=zz-z,len=hypot(dx,dy,dz);
       draw(limb,c,(x+xx)*.5,(y+yy)*.5,(z+zz)*.5,w,len+.038,w,atan2(dz,dy),0,-Math.asin(dx/len))
     }
     for(let s=-1;s<=1;s+=2){
       const x=.106*s,foot=s*arm*.274,up=max(0,s*cos(phase))*stride*.125;
       const knee=foot*.46+.043+up*.84;
       bone(denim,x,hip,0,x,.488+up*.5,knee,.171);
       bone(denim,x,.488+up*.5,knee,x,.093+up,foot,.132);
       draw(round,0x212631,x,.074+up,foot+.04,.159,.143,.31);
       if(close)draw(round,0xd2d5d4,x,.036+up,foot+.046,.162,.058,.315);
       const lift=s===1?wave:0,sway=-s*arm*.149;
       const ex=s*(.274+lift*.18),ey=hip+.225+lift*.33,ez=sway+.023;
       const wx=s*(.25+lift*(.16+.2*swing)),wy=hip-.017+lift*.851,wz=.12+sway*1.81;
       bone(top,s*.192,hip+.526,0,ex,ey,ez,.137);bone(top,ex,ey,ez,wx,wy,wz,.106);
       draw(round,skin,wx,wy,wz,.1,.141,.103);
       if(dist<20){draw(round,0x23191a,s*.051,hip+.776,.142,.032,.019,.021);draw(round,hair,s*.052,hip+.803,.137,.049,.012,.015)}
     }
   }
   const sectors=[];
   for(const m of MAPS)for(let i=0;i<2;i++){
     const tag=i?secondTag(m):m.env,city=['metro','kow','eclipse','ny'].includes(tag);
     const d=i?m.B:m.A,span=m.N-60,len=span+3*PI;
     const count=Math.max(8,Math.round(2*len/(city?67:tag==='arc'?105:158)));
     sectors.push({m,d,span,len,tag,city,count,key:m.id*87+i*17,mid:sample(m,d+m.N/2)})
   }
   root.name='CityTraffic';root.visible=false;
   // Traffic follows one clock in live play and in replays. The observer only
   // determines which vehicles we draw or test for collisions.
   function locate(b,j,t){
     const {m,d,span,len,count,key}=b,seed=key+j*11;
     const age=t*(b.city?12.7:16.8)/(2*len)+(j+.31+.127*sin(seed*71))/count;
     const phase=(age-floor(age))*2,sign=phase<1?1:-1;
     const f=phase%1,u=len*(f-.67*sin(TAU*f)/TAU);
     const turn=clamp((u-span)/3,0,PI),bend=3*sin(turn);
     const pos=d+30+(sign>0?min(u,span)+bend:span-min(u,span)-bend);
     const handed=b.tag==='kow'?1:-1,side=handed*sign*3*cos(turn);
     const q=sample(m,pos,side);
     q.a+=-handed*turn+(sign<0?PI:0);
     const front=sample(m,pos+1.36),rear=sample(m,pos-1.36);
     q.grade=Math.atan(sign*cos(turn)*(front.y-rear.y)/2.72);
     q.y=max(q.y,(front.y+rear.y)*.5)+.014;
     q.seed=seed;q.id=key*100+j;q.slow=span-u<23;q.indicator=span-u<18?-handed:0;
     return q
   }
   function flow(b,j,t,who){
     const q=locate(b,j,t),dist=hypot(q.x-who.x,q.z-who.z);
     if(dist<=226)auto(q,q.grade,q.seed,dist,q.indicator,q.slow,t)
   }
   // Only vehicles within reach of this frame enter the narrow phase.
   const nearby=[],bursts=[];
   let vx=0,vz=0,yaw=0,cooldown=0,noise=null;
   function clearImpact(){
     vx=vz=yaw=cooldown=0;nearby.length=bursts.length=0
   }
   function prepare(t){
     nearby.length=0;
     if(mode||station||walk||mount)return;
     for(const b of sectors){
       const limit=b.span*.5+28;
       if(abs(p.x-b.mid.x)>limit||abs(p.z-b.mid.z)>limit)continue;
       for(let j=0;j<b.count;j++){
         const q=locate(b,j,t);
         if((q.x-p.x)**2+(q.z-p.z)**2<18*18)nearby.push({b,j,q})
       }
     }
   }
   function crunch(k){
     if(!sound||!audioReady||!ac||ac.state!=='running'||document.hidden)return;
     if(!noise){
       noise=ac.createBuffer(1,Math.ceil(ac.sampleRate*.38),ac.sampleRate);
       const samples=noise.getChannelData(0);
       for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
     }
     const now=ac.currentTime;
     const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();
     src.buffer=noise;filter.type='lowpass';filter.frequency.setValueAtTime(4800,now);
     filter.frequency.exponentialRampToValueAtTime(180,now+.11+.18*k);
     gain.gain.setValueAtTime(.063+k*.19,now);
     gain.gain.exponentialRampToValueAtTime(.001,now+.14+.20*k);
     src.connect(filter);filter.connect(gain);gain.connect(ac.destination);src.start(now);
     if(k>.23){
       const bass=ac.createOscillator(),g=ac.createGain();
       bass.frequency.setValueAtTime(141,now);bass.frequency.exponentialRampToValueAtTime(34,now+.14);
       g.gain.setValueAtTime(.23*k,now);g.gain.exponentialRampToValueAtTime(.0001,now+.22);
       bass.connect(g);g.connect(ac.destination);bass.start(now);bass.stop(now+.23)
     }
   }
   function impact(t,q,x,y,z,hit,side,kind){
     if(cooldown>0||hit<1.45)return;
     const k=clamp(hit/38,.12,1);
     cooldown=.35+.35*k;
     bursts.push({t,x,y,z,k,side});
     if(bursts.length>48)bursts.shift();
     crunch(k);
     if(k>.29){
       window.tcFMX.reset();p.fmx=null;p.lift=0;
       wear=clamp(wear+.016*k*k*(drive.four?.75:1));
       flash(kind,.75)
     }
   }
   function effects(t){
     for(let b of bursts){
       const age=t-b.t;if(age<0||age>.62)continue;
       const {x,y,z,k}=b;
       for(let i=0;i<8+26*k;i++){
         const u=age/(.22+.36*((i*17)%29)/29);if(u>=1)continue;
         const a=i*2.4,sp=(1.9+i%8)*(.4+.72*k),vy=1+i%6;
         const pos={x:x+age*sp*sin(a),y:y+age*(vy-10*age),z:z+age*sp*cos(a)};
         if(pos.y<y-.42)continue;
         origin(pos,a,atan2(vy-20*age,sp));
         draw(lamp,i%3?0xff8920:0xffed92,0,0,0,.022,.022,(1-u)*(.064+.023*sp))
       }
     }
   }
   function shake(t,first){
     const b=bursts.at(-1);if(!b)return;
     const age=t-b.t;if(age<0||age>.39)return;
     const k=b.k*(1-age/.39)**2*(first?.48:1);
     cam.rotateX(k*.065*cos(age*49));cam.rotateZ(b.side*k*.076*sin(age*39));
     cam.position.y+=k*.071*sin(age*71)
   }
   // Horizontal oriented boxes. Project onto the two axes of each vehicle
   // and resolve along the shallowest overlap. Height gates clear jumps.
   function contact(q,prev,h,t){
     const dx=p.x-q.x,dz=p.z-q.z;
     if(dx*dx+dz*dz>26)return;
     const type=q.seed%8,van=type===3,carW=van?1.05:1.01,carL=van?2.23:2.14;
     const carH=van?2.14:(type===2||type===4?1.77:type===1?1.69:1.53);
     const bikeW=drive.four?(garage.id==='buggy'?1.01:.81):drive.mono?.295:.348;
     const bikeL=drive.mono?.51:drive.base*.5+drive.radius;
     const fx=sin(p.a),fz=cos(p.a),cx=sin(q.a),cz=cos(q.a);
     const cxDist=dx*cz-dz*cx,czDist=dx*cx+dz*cz;
     const roof=q.y+carH+Math.tan(q.grade)*clamp(czDist,-carL,carL);
     if(p.y>roof||p.y+drive.eye+.18<q.y+.17)return;
     const dot=abs(fx*cx+fz*cz),cross=abs(fx*cz-fz*cx);
     let depth=Infinity,nx=0,nz=0;
     function axis(x,z,d,w){
       const pen=w-abs(d);
       if(pen<depth){depth=pen;const s=d>=0?1:-1;nx=x*s;nz=z*s}
       return pen>0
     }
     if(!axis(cz,-cx,cxDist,carW+bikeW*dot+bikeL*cross)||
        !axis(cx,cz,czDist,carL+bikeL*dot+bikeW*cross)||
        !axis(fz,-fx,dx*fz-dz*fx,bikeW+carW*dot+carL*cross)||
        !axis(fx,fz,dx*fx+dz*fz,bikeL+carL*dot+carW*cross))return;
     if(!p.grounded&&p.y>roof-.34&&p.vy<0){
       const drop=-p.vy;p.y=roof+.014;p.vy=clamp(drop*.42,2.9,7.3);p.v*=.91;p.jumpAssist=false;
       impact(t,q,p.x,roof,p.z,drop,1,'Удар о крышу');return
     }
     const cvx=(q.x-prev.x)/h,cvz=(q.z-prev.z)/h;
     const relX=p.v*fx+vx-cvx,relZ=p.v*fz+vz-cvz;
     const closing=max(0,-relX*nx-relZ*nz),rub=abs(relX*nz-relZ*nx);
     const pointX=q.x+clamp(cxDist,-carW,carW)*cz+clamp(czDist,-carL,carL)*cx;
     const pointZ=q.z-clamp(cxDist,-carW,carW)*cx+clamp(czDist,-carL,carL)*cz;
     p.x+=nx*(depth+.004);p.z+=nz*(depth+.004);
     if(p.grounded)p.y=rideY(p.x,p.z);
     if(closing<.001&&rub<3)return;
     const head=abs(nx*fx+nz*fz)>.64,opposed=fx*cx+fz*cz<-.35;
     const hit=max(closing,rub*.115),k=clamp(hit/42);
     const side=Math.sign(nx*fz-nz*fx)||1;
     // Transfer the normal impulse, preserve most tangential speed on a scrape.
     const impulse=closing*(1.08+.17*k);
     const nextX=p.v*fx+vx+impulse*nx,nextZ=p.v*fz+vz+impulse*nz;
     const forward=nextX*fx+nextZ*fz;
     p.v=clamp(forward,-5,drive.max*1.22);
     vx=nextX-forward*fx;vz=nextZ-forward*fz;
     if(cooldown<=0&&hit>1.45){
       // A bumper can push a stopped rider. Shed the contact sideways instead
       // of pinning the bike in front of an oncoming car.
       const out=head?(Math.sign(dx*fz-dz*fx)||1):side;
       const shove=head?(opposed||p.v<.5?9.35:1.7)+k*3.1:.8+2.8*k;
       vx+=fz*out*shove;vz-=fx*out*shove;
       if(!head)p.v*=1-min(.31,.048+hit*.008);
       yaw=out*(drive.four?.67:1)*(.34+1.28*k);
       p.bank-=out*(drive.four?.052:.24)*k;
       if(k>.64&&p.grounded){p.grounded=false;p.vy=2.5+1.65*k;p.jumpAssist=false}
       impact(t,q,pointX,max(q.y,p.y)+.5,pointZ,hit,out,head?(opposed?'Лобовое столкновение':'Удар в бампер'):'Боковой удар')
     }
     const limit=min(1,(drive.four?10:13)/max(.01,hypot(vx,vz)));
     vx*=limit;vz*=limit
   }
   function advance(t,h){
     cooldown=max(0,cooldown-h);
     if(vx||vz||yaw){
       p.x+=vx*h;p.z+=vz*h;p.a=wrap(p.a+yaw*h);
       if(p.grounded)p.y=rideY(p.x,p.z);
       const drag=Math.exp(-h*(p.grounded?3.05:1.85));
       vx*=drag;vz*=drag;yaw*=Math.exp(-h*6.8);
       if(hypot(vx,vz)<.02)vx=vz=0;
       if(abs(yaw)<.004)yaw=0
     }
     for(const entry of nearby){
       const q=locate(entry.b,entry.j,t);
       contact(q,entry.q,h,t);entry.q=q
     }
   }
   function footpath(b,t,who){
     const m=b.m;
     for(let i=Math.ceil((b.d+70)/34);i*34<b.d+70+spans[b.tag];i++){
       const d=i*34;
       for(let s=-1;s<=1;s+=2){
         const q=sample(m,d,s*7.47);
         if(hypot(q.x-who.x,q.z-who.z)>204)continue;
         origin(q,q.a);
         draw(limb,0x384048,0,2.68,0,.148,5.43,.148);
         draw(limb,0x252934,0,.48,0,.248,1,.248);
         draw(box,0x434955,-s*.74,5.48,0,1.61,.101,.13,0,0,-s*.146);
         draw(box,0x333a45,-s*1.83,5.595,0,.92,.136,.366);
         draw(lamp,0xffdfa0,-s*1.83,5.51,0,.775,.055,.316)
       }
     }
     for(let j=0;j<16;j++){
       const n=b.key+j*5,side=j%2?1:-1;
       const middle=b.d+75+(spans[b.tag]-10)*((floor(j/2)+.5)/8)+(side<0?3:0);
       if(m.services.some(o=>side>0&&abs(o.d-middle)<19))continue;
       const phase=t*(.14+.007*(n%6))+n*1.49;
       const dx=sin(phase),walk=cos(phase);
       const pos=middle+dx*min(10,spans[b.tag]/20);
       const q=sample(m,pos,side*(6.74+.13*sin(n*23)));
       const dist=hypot(q.x-who.x,q.z-who.z);if(dist>85)continue;
       q.y+=.019;
       const attention=soft((18-dist)/9)*(n%3===0?1:.14);
       const bearing=q.a-side*(1-clamp(walk*4,-1,1))*PI*.5;
       const gaze=atan2(who.x-q.x,who.z-q.z);
       person(q,bearing+wrap(gaze-bearing)*attention,n,t,soft(abs(walk)*2)*(1-attention),attention,dist)
     }
   }
   function visit(o,t,who){
     const dist=hypot(o.x-who.x,o.z-who.z);if(dist>76||o.i===3)return;
     const n=21+o.i+o.m.id*7;
     for(let i=0;i<2;i++){
       const u=sin(t*.67+n),a=o.a,c=cos(a),s=sin(a);
       const x=i?-3.81:-3.32,z=i?2.19:-2.16+.92*u;
       const q={x:o.x+x*c+z*s,y:o.y+.008,z:o.z-x*s+z*c};
       const wave=soft((17-dist)/6)*(i?1:0);
       const rot=a+(i?1.29:-.45-1.55*u)+.09*sin(t*1.4+n);
       person(q,rot+wrap(atan2(who.x-q.x,who.z-q.z)-rot)*wave,n+i,t,i?0:abs(cos(t*.67+n))*.57,wave,dist,o.i!==1&&!!i)
     }
   }
   function streets(t,who,r){
     for(const g of pools)g.count=0;
     root.visible=!mode&&!station;
     if(!root.visible)return;
     effects(t);
     for(const b of sectors){
       if(abs(b.mid.x-who.x)>b.span*.5+268||abs(b.mid.z-who.z)>b.span*.5+268)continue;
       if(b.m===r.m&&(r.d<b.d-230||r.d>b.d+b.m.N+230))continue;
       for(let i=0;i<b.count;i++)flow(b,i,t,who);
       if(b.city)footpath(b,t,who)
     }
     for(const stop of stops)visit(stop,t,who);
     for(const g of pools){
       g.visible=g.count>0;
       if(g.visible){g.instanceMatrix.needsUpdate=g.instanceColor.needsUpdate=true}
     }
   }
   return Object.assign(streets,{prepare,advance,clearImpact,shake});
 })();
 function scenery(dt,r){
   let closest=Infinity;near=null;
   for(let i=0;i<4;i++){
     const g=sites[i];let best=260,hit=null;
     for(const q of stops)if(q.i===i){
       const d=hypot(p.x-q.x,p.z-q.z);
       if(d<best){hit=q;best=d}
     }
     g.visible=!!hit;
     if(hit){
       if(g.userData.stop!==hit){
          if(!g.userData.driveway){const base=new T.Mesh(apron(hit).geom,material(ink));g.add(base);g.userData.driveway=base}
          g.userData.driveway.geometry=apron(hit).geom;g.userData.stop=hit;
          g.position.set(hit.x,hit.y,hit.z);g.rotation.y=hit.a
        }
       if(best<closest&&best<(i===3?12:16)){near=hit;closest=best}
     }
   }
   const path=abs(p.x+520)<240&&abs(p.z-266)<310;
   crossing.visible=falls.visible=path;
   if(path)streams.forEach((m,i)=>m.scale.y=12+.56*sin(12*sim+i));
   field.forEach((g,i)=>g.visible=abs(p.x-lanesX[i])<210&&p.z<1810&&p.z> -240);
   if(!mode&&near&&near.i===3&&!mem('found'+(near.m.season-1),false)){
     if(save('found'+(near.m.season-1),true))flash('Найден редкий байк  ·  '+garage.titles[near.m.season-1],5)
   }
 }
 function service(){
   if(!near)return;
   const i=near.i;
   if(i===0)fuel=boost=1;
   if(i===1)tea=125;
   if(i===2){wear=lastWear=heat=0;save('wear:'+garage.id,0)}
   if(i===3){openPanel(0);return}
   flash(['Полный бак и запас турбо','Кофе  ·  Бодрость на 2 минуты','Техника восстановлена'][i])
 }
 function travel(i){
   if(walk)dock(true);end();closePanel();reset();
   const q=stops.find(t=>t.m===current&&t.i===i);place(q.m,q.d);
   p.x+=5*cos(p.a);p.z-=5*sin(p.a);p.y=rideY(p.x,p.z);near=q;flash(places[i]+' справа')
 }


 let drag=null,drift=0,focus=0,slow=false,showcase=false;
 const gl=$('gl');
 gl.onpointerdown=e=>{
   if(!ready||frozen||(!chase.on&&!photo&&!review))return;
   drag={x:e.clientX,y:e.clientY,id:e.pointerId};gl.setPointerCapture(e.pointerId)
 };
 gl.onpointermove=e=>{
   if(!drag||e.pointerId!==drag.id)return;
   orbit=wrap(orbit-(e.clientX-drag.x)*.009);tilt=clamp(tilt+(e.clientY-drag.y)*.008,-.11,1.48);
   drag.x=e.clientX;drag.y=e.clientY;drift=2;showcase=false
 };
 gl.onpointerup=gl.onlostpointercapture=gl.onpointercancel=()=>drag=null;
 function camera(q,dt){
   if(!photo&&!review&&!drone){
    if(!drag)drift=max(0,drift-dt);
    if(!drift&&!drag){orbit*=Math.exp(-dt*4);tilt=lerp(tilt,.31,1-Math.exp(-dt*4))}
   }
   const wanted=!!(photo||review||drone||drag||drift||abs(orbit)>.025);
   focus=photo||review?1:lerp(focus,+wanted,1-Math.exp(-dt*8));
   if(focus<.002)return;
   const a=q.a+orbit+(review&&showcase?review.t*.67:0),dist=drone?reach*3.6:reach,angle=drone?max(.74,tilt):tilt;
   const x=q.x-dist*sin(a)*cos(angle),z=q.z-dist*cos(a)*cos(angle),y=max(q.y+1+dist*sin(angle),rideY(x,z)+.38);
   cam.position.lerp(new V(x,y,z),focus);
   const old=cam.quaternion.clone();cam.lookAt(q.x,q.y+(walk?.94:.89),q.z);cam.quaternion.slerp(old,1-focus)
 }
 function cinema(replay){
   if(replay&&film.length<8){flash('Сначала проедь несколько метров');return}
   closePanel();clearPads();H.hidden=true;
   if(replay)review={t:film[0][0],view:stamp()};else photo=true;
   cut=0;pausedFilm=false;drone=false;$('angleBtn').textContent='Облёт';$('hold').hidden=$('seek').hidden=!replay;$('hold').textContent='Пауза';showcase=replay;slow=false;orbit=1.1;tilt=.23;reach=drive.four?6.4:4.4;
   $('cinema').hidden=false;$('snap').hidden=replay;$('slow').hidden=!replay;$('slow').textContent='1×';
   $('frame').textContent=drone?'С земли':'Дрон';soundUpdate()
 }
 function leaveCinema(){
   review=null;photo=slow=drone=false;orbit=focus=0;tilt=.31;reach=5;
   H.hidden=false;$('cinema').hidden=true;chase.reset=true;prevTime=0;soundUpdate()
 }
 $('frame').onclick=()=>{drone=!drone;showcase=false;$('frame').textContent=drone?'С земли':'Дрон'};
 $('out').onclick=leaveCinema;
 $('plus').onclick=()=>reach=max(2.1,reach-.8);
 $('minus').onclick=()=>reach=min(12,reach+.8);
 $('slow').onclick=()=>{slow=!slow;$('slow').textContent=slow?'¼×':'1×'};
 $('snap').onclick=()=>{
   renderer.render(S,cam);
   gl.toBlob(blob=>{
     if(!blob)return;
     const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Tilt-Crest-'+Date.now()+'.jpg';a.click();setTimeout(()=>URL.revokeObjectURL(url),45000)
   },'image/jpeg',.95)
 };
 function filmFrame(dt){
   if(review){
     let t=review.t;if(t>=film.at(-1)[0])t=film[0][0];
     review.view=mix(film,t);$('seek').value=1000*(t-film[0][0])/Math.max(.001,film.at(-1)[0]-film[0][0]);review.t=t+(pausedFilm?0:dt)*(slow?.25:!review.view.grounded?.39:1);
     return review.view
   }
   return p
 }
 function update(dt){
   if(photo||review)return;
   sim+=dt;tea=max(0,tea-dt);
   const r=nearest(p.x,p.z);
   if(!walk&&!mount&&(!mode||mode.timer>=0)&&sim>=frameAt){
     film.push([sim,stamp()]);frameAt=sim+.04;
     if(film.length>320)film.shift()
   }
   if(notice>0)notice-=dt;
   $('flash').hidden=notice<=0;
   scenery(dt,r);street(sim,p,r);cascade();riders(dt,r);event(dt);
   const invite=$('challenge');
   invite.hidden=!!mode||!(offer||near);
   if(near&&closestService(near))offer=null;
   invite.textContent=offer?'Вызвать · '+offer.name:near?['Заправить','Выпить кофе','Починить','Редкая серия'][near.i]:'';
   const riding=!walk&&!mount&&(!mode||mode.timer>=0);
   window.tcFMX.show(riding,garage.id,true);
   $('burst').hidden=!turboOK||!!walk;$('lift').hidden=drive.mono||!riding;
   $('lift').style.background=p.lift>.04?'#d74616':'';
   $('burst').textContent='Турбо '+Math.round(boost*100)+'%';
   $('engine').textContent=walk?'Пешком':(mode?types[mode.i]:escort?'Вместе':'Клуб')+'  ·  '+(walk?'':Math.round((1-wear)*100)+'%')+(window.tcFMX.score?' · '+window.tcFMX.score+' очк.':'');
   $('view').hidden=!!walk;
   $('race').classList.toggle?.('pursuit',mode?.i===4);
   if(mode||p.x< -232&&p.z<1600){
     $('subtitle').textContent=mode?types[mode.i]:'Полигон'
   }
 }
 function closestService(o){return hypot(p.x-o.x,p.z-o.z)<10}
 function quick(){if(offer){const who=offer;meet=null;begin(0,who)}else service()}
 $('challenge').onclick=quick;
 function cinemaTick(dt){
   const replayTime=review?.t??sim,q=filmFrame(dt);if(review)street(replayTime,q,nearest(q.x,q.z));if(!walk)followBike(dt,q);
   camera(q,dt);if(review)street.shake(replayTime,false);sky.position.copy(cam.position);renderer.render(S,cam)
 }



 // Clubhouse is a staging bay, aligned with the straight apron at each starting junction.
 const depot=group(),shutter=group(depot),standing=group(),friends=[],items=[],heatLamps=[];
 let built=false,station=null,record=null;
 depot.visible=standing.visible=false;
 function paintPlane(g,w,h,x,y,z,draw,vertical=false){
   const cv=document.createElement('canvas');cv.width=1024;cv.height=vertical?256:1024;
   const ctx=cv.getContext('2d');draw(ctx);
   const tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;tex.anisotropy=4;
   const obj=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));
   obj.position.set(x,y,z);if(vertical)obj.rotation.y=PI;else obj.rotation.x=-PI*.5;
   g.add(obj);return obj
 }
 function buildDepot(){
   if(built)return;built=true;
   const g=depot,iron=0x293338,wall=0x29303a,black=0x12141c,brass=0xd39d55;
   const box=(...args)=>part(g,...args);
   box(iron,0,-.143,0,16,.3,15.7);
   box(black,0,5.78,0,16.4,.22,16);
   box(wall,0,2.85,-7.75,16,5.8,.18);
   for(let side of [-1,1]){
     box(wall,7.93*side,2.84,0,.18,5.8,15.7);
     box(wall,5.53*side,2.8,7.62,4.95,5.7,.19);
     box(black,3.21*side,2.1,7.39,.39,4.2,.36);
     box(red,2.99*side,1.97,7.31,.071,3.95,.08,cube,true);
     box(iron,5.47*side,.44,7.47,4.46,.83,.16);
     for(let k=0;k<28;k++)box(iron,side*7.78,2.8,-7.4+.55*k,.19,5.65,.048);
     for(let j=0;j<4;j++){
       const z=j*3.67-5.4;
       box(ink,side*7.49,2.8,z,.36,5.6,.38);
       beam(g,ink,new V(7.51*side,3.8,z),new V(5.35*side,5.57,z),.29);
       box(black,side*3.53,5.18,z,6.98,.28,.28);
       for(const a of [-1,1])box(side>0?0xffc78e:0x8ff3ff,side*4.32+a*.11,4.96,z,.087,.088,2.64,cube,true);
       box(iron,7.65*side,3.66,z+1.5,.11,1.73,2.94);
       for(let j=0;j<4;j++)for(let y=0;y<2;y++)box(side>0?0xf4a96e:0x8ab9d4,7.57*side,3.31+y*.74,z+.51+.66*j,.04,.66,.59,cube,true)
     }
     box(side>0?red:ice,side*7.38,2.51,.04,.06,.05,14.75,cube,true);
     for(let i=0;i<16;i++)box(brass,2.67*side,.023,7.21-i*.95,.062,.01,.65);
     for(let j=0;j<8;j++)box(cream,side*3.21,.43+j*.37,7.19,.29,.12,.02).rotation.z=.48*side
   }
   box(ink,0,4.88,7.55,6.3,1.72,.4);
   box(red,0,4.11,7.23,6.58,.074,.1,cube,true);
   for(let i=0;i<24;i++){
     part(shutter,iron,0,i*.17+.085,7.51,6.19,.158,.109);
     part(shutter,0x4a5559,0,i*.17+.155,7.438,6.19,.015,.02)
   }
   for(let s of [-1,1])for(let i=0;i<3;i++)part(shutter,0xaed7e7,s*(.61+.88*i),2.27,7.42,.72,.26,.04,cube,true);
   part(shutter,red,0,.093,7.39,6.17,.15,.17);
   batch(shutter);
   const neon=paintPlane(g,6.4,1.58,0,4.93,7.21,c=>{
     c.fillStyle='#100f12';c.fillRect(0,0,1024,256);
     c.font='italic 1000 123px Arial';c.textAlign='center';c.shadowBlur=24;c.shadowColor='#ff4610';
     c.fillStyle='#ff5822';c.fillText('CREST',298,150,503);c.fillStyle='#ffedd2';c.fillText('CLUB',733,150,422);
     c.font='bold 35px Arial';c.fillText('M O T O   •   W O R K S     / /     0 1',512,218)
   },true);
   paintPlane(g,15.4,15.5,0,.026,0,c=>{
     const light=c.createRadialGradient(520,510,6,520,510,714);
     light.addColorStop(0,'#e7ffff57');light.addColorStop(.61,'#0a111950');light.addColorStop(1,'#03050bda');c.fillStyle=light;c.fillRect(0,0,1024,1024);
     for(let i=0;i<8;i++){const a=128*i;c.fillStyle='#030c174d';c.fillRect(a,0,2,1024);c.fillRect(0,a,1024,2)}
     for(let j=0;j<5200;j++){c.fillStyle=j%3?'#08101b22':'#fffdf411';c.fillRect((j*31.973)%1024,(j*j*6.87)%1024,1+(j%8),1.5)}
     for(let side of [-1,1])for(let x of [227,258]){
       const grad=c.createLinearGradient(0,70,0,870);grad.addColorStop(0,'#fff5dc00');grad.addColorStop(.48,side<0?'#77eaff46':'#ff7f2640');grad.addColorStop(1,'#00000000');
       c.fillStyle=grad;c.fillRect(506+side*x,0,13,1024)
     }
     c.strokeStyle='#ff5a24';c.lineWidth=5;for(const size of [159,168]){c.beginPath();c.arc(512,510,size,0,TAU);c.stroke()}
     c.fillStyle='#ff6d30';for(let i=0;i<8;i++)c.fillRect(490,18+i*39,20,18)
   });
   // Tyre rack, storage drawers, tool wall and the lounge.
   const tyre=new T.TorusGeometry(.342,.097,7,22);
   for(let s of [-1,1]){
     const x=s*5.44;
     box(ink,x,1.45,7.22,3.42,2.84,.37);
     for(let k=0;k<3;k++)box(brass,x,.24+1.05*k,6.89,3.54,.083,.78);
     if(s<0){
       for(let row=0;row<2;row++)for(let k=0;k<8;k++){
         box(black,x-1.36+.38*k,.72+row*1.06,6.84,1,1,1,tyre).rotation.y=1.21
       }
     }else{
       for(let k=0;k<5;k++){
         box(0x92291b,x,.18+k*.21,6.74,2.92,.19,.84);
         box(0x9aabac,x,.2+k*.21,6.296,1.64,.031,.058)
       }
       for(let k=0;k<13;k++){
         box(0xb7b9b9,x-1.41+.23*k,1.81,6.89,.069,.46+.22*sin(k*2),.095);
         box(k%2?red:ice,x-1.41+.23*k,1.6,6.87,.088,.25,.11)
       }
     }
     board(g,s>0?'SERVICE   /   01':'PIT   /   02',x,3.39,7.3,3.54,.74,PI)
   }
   for(let k=0;k<3;k++){
     box(red,6.64,.6,-3.1+k*.88,.76,1.18,.76,rod);
     for(let h of [.29,.88])box(black,6.64,h,-3.1+k*.88,.79,.067,.79,rod)
   }
   box(wood,-6.87,1,-.37,1.4,.11,5.89);
   for(let i=0;i<4;i++){
     box(black,-6.58,.52,-2.76+i*1.64,.16,.98,.17);
     box(cream,-6.35,1.18,-2.69+i*.37,.126,.21,.126,rod)
   }
   for(let s of [-1,1]){
     const l=new T.PointLight(s>0?0xff9849:0x54cfee,1.78,11,1.7);l.position.set(s*3.4,3.75,1.66);g.add(l);heatLamps.push(l)
   }
   batch(g)
 }

 function roomPoint(x,z,y=0){
   const t=station.base;return new V(t.x+cos(t.a)*x+sin(t.a)*z,t.y+y,t.z-sin(t.a)*x+cos(t.a)*z)
 }
 function walkFrame(actor,g,x,z,a,v,dt,activity='',rest=0){
    const frame=actor.crew.wrap;
    if(frame.parent!==g)g.add(frame);
    g.position.set(0,0,0);g.rotation.set(0,0,0);g.visible=true;g.updateMatrixWorld(true);
    actor.walk(v,dt,station.age,rest,activity);
    g.position.copy(roomPoint(x,z,.025));g.rotation.y=station.base.a+a-PI*.5;g.updateMatrixWorld(true)
 }
 function propFor(b,type){
   if(b.prop)return b.prop;
   const o=group();
   if(type==='coffee'){
     part(o,cream,0,.043,0,.092,.138,.092,rod);
     part(o,ink,0,.115,0,.099,.013,.099,rod);
     part(o,red,0,.035,0,.097,.048,.097,rod)
   }else if(type==='map'){
     part(o,cream,0,0,0,.03,.28,.51).rotation.z=.58;
     for(let i=0;i<4;i++)part(o,i%2?red:ice,-.025,.04-.03*i,-.18+i*.115,.017,.035,.12).rotation.z=.58
   }else if(type==='repair'){
     part(o,0xb3c5ce,0,0,0,.041,.255,.033);part(o,red,0,.11,0,.078,.127,.06)
   }
   return b.prop=o
 }
 function lounge(b,i,dt){
    const st=station;
    if(!b.stand){b.stand=group();b.stand.visible=false}
    if(b.house!==st){b.unit.style(true);b.house=st;b.last=-1}
    const outside=st.phase==='ride',j=b.ix;
    const [x,z,a]=[[3.58,3.31,-1.11],[-3.5,3.17,1.09],[4.42,-.37,-.87]][i];
    const q=roomPoint(x,z,.016);
    const getting=escort&&st.phase!=='idle'&&st.phase!=='return';
    if(getting&&st.mount>.7){
       if(b.unit.crew.wrap.parent!==b.unit.frame){b.unit.frame.add(b.unit.crew.wrap);b.stand.visible=false;b.unit.style()}
       if(b.prop)b.prop.visible=false;
       b.rig.pose({...q,a:st.base.a+a,v:0,bank:0,fork:0,spin:0},0,.018,q.y,0,true);
       return
    }
    if(st.age-b.last<.072)return;b.last=st.age;
    const task=['seat','repair','coffee','map'][j];
    if(task==='seat'){
      b.rig.pose({...q,a:st.base.a+a,v:0,bank:0,fork:.04*sin(st.age),spin:0},0,.018,q.y,0,true);return
    }
    const side=i===1?1:-1,from=task==='repair'?.87:1.19;
    const dx=x+side*from,dz=z-.57;
    const aim=atan2(x-dx,z-dz);
    walkFrame(b.unit,b.stand,dx,dz,aim,0,dt,task);
    b.rig.pose({...q,a:st.base.a+a,v:0,bank:0,fork:0,spin:0},0,.018,q.y,0,false);
    const o=propFor(b,task);o.visible=true;
    const h=b.unit.crew.b.hand_R;h.getWorldPosition(o.position);
    if(task==='map')o.position.lerp(b.unit.crew.b.hand_L.getWorldPosition(new V()),.5);
    o.rotation.set(0,st.base.a+aim-PI/2,task==='repair'?1.28+sin(st.age*6)*.32:0)
 }
 function backOn(actor){actor.frame.add(actor.crew.wrap);actor.style()}
 function indoorMusic(){
   if(!station||!sound||document.hidden||station.phase==='ride'||typeof Audio==='undefined')return;
   if(!record){record=new Audio('../music/menu.mp3');record.loop=true}record.volume=.27
   record.play()?.catch(()=>{})
 }
 function park(){
   if(station)return;
   if(mode)end();if(walk)dock(true);
   reset();clearPads();buildDepot();closePanel();
   const m=current;place(m,19);
   station={base:stamp(),age:0,phase:'idle',x:drive.four?1.73:1.06,z:-.33,a:-2.19,v:0,gate:0,mount:0,dir:0,snap:0,lastView:chase.on};
   street(sim,p,nearest(p.x,p.z));chase.on=true;viewLabel();shutter.position.y=0;unit.style(true);
   stream(p.x,p.z,false);updateModels(p.x,p.z);depot.position.set(p.x,p.y,p.z);depot.rotation.y=p.a;depot.visible=true;
   $('lobby').hidden=false;H.hidden=true;
   $('clubName').textContent=garage.label;
   $('team').textContent=escort?'Группа  ✓':'Позвать всех';$('ignite').textContent='К байку';
   $('startTip').textContent='Удерживай стрелки, чтобы пройтись по клубу';
   $('steps').hidden=false;$('ignite').hidden=false;
   indoorMusic();soundUpdate()
 }
 function finishBay(){
   if(!station)return;
   const keep=station.lastView;
   station=null;window.tcArrival=0;record?.pause();depot.visible=standing.visible=false;
   for(let b of mates){
     if(b.prop)b.prop.visible=false;if(b.stand)b.stand.visible=false;
     backOn(b.unit);b.rig.setVisible(false);b.last=-1
   }
   backOn(unit);H.hidden=false;$('lobby').hidden=true;
   chase.on=keep;viewLabel();chase.reset=true;cam.far=1600;cam.updateProjectionMatrix();
   meet=null;cool=1;streak=[];film=[];clearPads();gasVis=0;prevTime=0;soundUpdate()
 }
 function ignition(){
   const s=station;if(!s||s.phase!=='idle')return;
   s.phase='return';s.from=[s.x,s.z,wrap(s.a)];s.timer=0;s.dir=0;
   s.goal=garage.id==="buggy"?1.29:drive.four?.82:.465;
    s.seatZ=({buggy:-.16,unicycle:-.18,yellow:-.279,moto140:-.32,moto175:-.35,moto220:-.35,naked:-.34,trail:-.28,electric:-.28})[garage.id]||-.21;
    s.length=clamp((hypot(s.x-s.goal,s.z-s.seatZ)+(s.x<0?1.34:0))/1.84,1.21,4.5);
   $('ignite').hidden=$('steps').hidden=true;$('startTip').textContent='Подготовка к старту';
   audioStart().catch(()=>{});indoorMusic()
 }
 function contact(s){
   s.mount=0;s.phase='mount';s.timer=0;standing.visible=false;backOn(unit);window.tcArrival=1
 }
 function stage(dt){
   const s=station;s.age+=dt;raceTime+=dt;
   const q=s.base;
   if(s.phase==='idle'){
     const dir=s.dir||(+held('right')-held('left'));
     s.v=lerp(s.v,dir*2.48,1-Math.exp(-11*dt));
     s.x=clamp(s.x-s.v*dt,-4.86,4.86);
     s.z=-(drive.four?1.83:1.38)*soft((2.13-abs(s.x))/1.36)-.31;
     s.a+=clamp(wrap((dir?-Math.sign(dir)*PI/2:-2.19*(s.x>=0?1:-1))-s.a)*(1-Math.exp(-dt*7)),-dt*6.6,dt*6.6)
   }
   if(s.phase==='return'){
     s.timer+=dt;
     const k=soft(s.timer/s.length),dx=s.goal-s.from[0],dz=s.seatZ-s.from[1],detour=s.from[0]<0?1.41:0;
     const oldX=s.x,oldZ=s.z;
     s.x=s.from[0]+dx*k;s.z=s.from[1]+dz*k-detour*sin(PI*k);
     s.v=min(2.55,hypot(s.x-oldX,s.z-oldZ)/max(.001,dt))*soft((1-k)/.16);
     const bearing=atan2(dx,dz-detour*PI*cos(PI*k));
     const turn=s.from[2]+wrap(bearing-s.from[2])*soft(k/.31);
     const target=turn+wrap(-turn)*soft((k-.44)/.49);
     s.a+=clamp(wrap(target-s.a),-dt*6.6,dt*6.6);
     if(k===1)contact(s)
   }else if(s.phase==='mount'){
     s.timer+=dt;s.mount=clamp(s.timer/1.84);
     window.tcArrival=1-s.mount;gasVis=s.mount>.72?.5*(1+sin(19*s.mount)):0;
     if(s.mount>.63&&!s.started){s.started=true;if(!drive.ev&&!drive.mono)pop();$('startTip').textContent='Ворота открываются'}
     if(s.mount===1){s.phase='ready';s.timer=0;$('ignite').textContent='Газ  ››';$('ignite').hidden=false;$('startTip').textContent='Удерживай газ для выезда'}
   }
   if(s.started){s.gate=clamp(s.gate+dt*.69);shutter.position.y=4.29*soft(s.gate)}
   if(s.phase==='ready'||s.phase==='ride'){
     const push=s.push||held('gas');gasVis=+push;
     if(push&&s.gate>.66&&s.phase!=='ride'){s.phase='ride';chase.reset=true}
     if(s.phase==='ride'){
       const steps=Math.ceil(dt*120);
       for(let i=0;i<steps;i++)physics(dt/steps,push,held('brake'),0);
       p.v=max(0,p.v);
       s.travel=hypot(p.x-q.x,p.z-q.z);
       if(record){record.volume=.27*clamp(1-s.travel/9)}
     }
   }
   if(s.phase==='idle'||s.phase==='return'){
     walkFrame(unit,standing,s.x,s.z,s.a,abs(s.v),dt,s.phase==='return'?'approach':'',s.phase==='idle'&&abs(s.v)<.13?soft((s.age-1)/1.3):0);
     chase.rig.pose(q,0,.02,q.y,0,false)
   }else if(s.phase!=='ride'||!s.lastView)chase.rig.pose(p,0,.018+.012*gasVis,q.y,0,true);
   mates.forEach((b,i)=>lounge(b,i,dt));
   const travel=s.travel||0;
    // Keep the streamed road and sky alive behind the shutter. Blend onto the actual
    // driving camera while both are still outside the threshold.
    const move=s.phase==='ride',mixView=move?soft((travel-1.1)/10.7):0;
    const k=soft((s.mount+travel*.17)/2.2),center=s.phase==='idle'?s.x*.49:s.phase==='return'?s.x*.49*(1-soft(s.timer/s.length)):0;
    const span=drive.four?1.12:1;
    const pan=(1-k)*(1.84+1.02*sin(s.age*.25));
    cam.position.copy(roomPoint(center+pan,travel-lerp(5.04*span,3.85*span,k),lerp(1.43+.11*sin(s.age*.4),2.22,k)));
    cam.fov=lerp(52+max(0,1.9-cam.aspect)*14,54,k);cam.far=1600;
    cam.lookAt(roomPoint(center,travel+.62,1.04));
    if(move){
      bike.vx=p.v;
      const prev=cam.position.clone(),rot=cam.quaternion.clone(),fov=cam.fov;
      if(s.lastView)followBike(dt,p);
      else{
        cam.position.set(p.x,p.y+drive.eye,p.z);
        cam.rotation.set(p.pitch-.108,p.a+PI,-p.bank*.46,'YXZ');
        cam.fov=64+8*clamp(abs(p.v)/32)+max(0,1.5-cam.aspect)*12;
        if(mixView>.67)chase.rig.setVisible(false)
      }
      cam.position.lerp(prev,1-mixView);cam.quaternion.slerp(rot,1-mixView);
      cam.fov=lerp(fov,cam.fov,mixView)
    }
    cam.updateProjectionMatrix();
    sky.position.copy(cam.position);U.phase.value=raceTime;
    atmosphereStep(dt);
    const outside=soft((travel-2)/9.6);
    light.intensity=lerp(1.01,light.intensity,outside);sun.intensity=lerp(1.65,sun.intensity,outside);
    sun.position.lerp(new V(-42,81,21),1-outside);
    for(const lamp of heatLamps)lamp.intensity=1.78*(1-outside);
    if(s.started){
      stream(p.x,p.z,false);updateModels(p.x,p.z);
      if(!s.prepared){s.prepared=true;scenery(0,nearest(p.x,p.z))}
    }
    renderer.render(S,cam);
    if(move&&!s.lastView&&mixView>.67)cockpit({renderer,camera:cam,touchDeck:true,spin:p.spin,sag:.021/drive.spring,showTouch:true,enter:soft((mixView-.67)/.31)},0,p.pitch*.58);
    soundUpdate();
    if(move&&travel>(drive.four?15.1:13.7)){
      const down=s.push,physical=held('gas');
      finishBay();chase.reset=false;
      if(down)touch.set('bay','gas');else if(physical)keys.add('gas')
    }
 }
 function releaseBay(){if(station)station.push=false;touch.delete('bay')}
 for(const [id,dir] of [['west',-1],['east',1]]){
   const b=$(id);b.onpointerdown=e=>{if(station){b.setPointerCapture(e.pointerId);station.dir=dir;indoorMusic()}};
   b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{if(station)station.dir=0}
 }
 $('ignite').onpointerdown=e=>{
   if(!station)return;
   if(station.phase==='idle'){ignition();return}
   $('ignite').setPointerCapture(e.pointerId);station.push=true;audioStart().catch(()=>{})
 };
 $('ignite').onpointerup=$('ignite').onpointercancel=releaseBay;
 $('team').onclick=()=>{escort=!escort;$('team').textContent=escort?'Группа  ✓':'Позвать всех';indoorMusic()};
 $('quickExit').onclick=()=>{finishBay();clearPads()};
 $('baySettings').onclick=()=>{finishBay();openPanel(0)};
 addEventListener('pointerup',releaseBay);addEventListener('pointercancel',releaseBay);
 addEventListener('blur',()=>{if(station){station.dir=0;station.push=false}releaseBay()});
 addEventListener('visibilitychange',()=>{if(document.hidden)record?.pause();else if(station)indoorMusic()});

 // Route markers and set dressing. Static fittings share their geometry and materials.
 for(let i=0;i<sites.length;i++){
   const g=group(sites[i]);
   for(let j=0;j<7;j++){
     part(g,0x5e6470,.35,2.82,-4.5+1.5*j,.18,.18,.08);
     part(g,0xffd290,.245,2.8,-4.5+1.5*j,.055,.085,.07,cube,true)
   }
   for(let h of [-1,1]){
     part(g,0xcce4eb,-4.17,.05,h*5,.135,.046,1.85);
     part(g,0xcce4eb,-3.28,.05,h*5.91,1.9,.046,.115);
     part(g,wood,-2.76,.4,5.4*h,.75,.78,.75,rod);
     for(let n=0;n<6;n++)part(g,0x467458,-2.76+.32*cos(n),.91+.18*cos(2*n),h*5.4+.28*sin(n),.41,.61,.38,stone)
   }
   if(i===1){
     for(let j=-8;j<=8;j++)part(g,j%2?0xbe3820:0xffe7b1,-.86,2.75,j*.53,2.83,.155,.532).rotation.z=.15;
     for(let s of [-1,1]){
       for(let r of [-1,1]){
        part(g,0x60271a,-1.58,.99,s*2+r*.59,.16,.21,.16,rod);
        part(g,cream,-1.58,1.11,s*2+r*.59,.178,.035,.178,rod)
       }
     }
   }else if(i===0){
     for(let s of [-1,1]){
       let a=new V(-2.19,1.84,s*2.94);
       for(let j=1;j<=11;j++){
         const u=j/11,b=new V(-2.19-.49*sin(PI*u),1.84-.54*u-1.31*sin(PI*u),s*(2.94+.41*sin(PI*u)));
         beam(g,ink,a,b,.058);a=b
       }
     }
   }else for(let j=0;j<11;j++){
     part(g,ink,.2,1.1,j*.19-1,.25,.054,.11);
     part(g,red,.046,1.12,j*.19-1,.132,.059,.126)
   }
   batch(g)
 }
 const spray=group(falls),foam=new T.InstancedMesh(stone,material(0xe8fcff),86);
 foam.frustumCulled=false;spray.add(foam);
 const waterObj=new T.Object3D();
 function cascade(){
   if(!falls.visible)return;
   for(let j=0;j<86;j++){
     const t=(sim*(.51+.012*(j%17))+j*.618)%1,r=.18+.11*sin(j*6);
     const spurt=j<36;
     waterObj.position.set(spurt?-3*t:1.1+t,spurt?.34+1.37*sin(PI*t):12*(1-t*t),7.96*sin(j*17.7)+t*.64);
     waterObj.scale.set(r*2,spurt?r:1.25+t,r);waterObj.updateMatrix();foam.setMatrixAt(j,waterObj.matrix)
   }
   foam.instanceMatrix.needsUpdate=true
 }
 // Lag the police steering and pick a visible opening as each barrier approaches.
 function patrolMove(m,dt,t,x,z){
    const old=m.lead||0;
    const next=patrol.find(o=>o.position.z>old-24),lane=next?(m.x-next.position.x)*.68:0;
    const preview=next?soft((110-next.position.z+old-23)/76):0;
    const aim=lerp(clamp(x*.68+1.25*sin(t*.81),-6,6),lane,preview);
    m.side=lerp(m.side||0,aim,1-Math.exp(-dt*2.6));
    const want=drive.max*(.882+.124*soft((z-old)/62))*Math.tanh(drive.force*t*.99/drive.max);
    m.lead+=dt*want;
    const gap=z-m.lead+23;
    car.visible=gap<130;car.position.set(m.x+m.side,0,m.lead-23);car.rotation.y=.075*(aim-m.side);
    beacons.forEach((q,n)=>q.visible=floor(sim*9)%2===n);
    if(gap<4&&abs(m.side-x)<2.2||gap< -9){result(false,'Патруль догнал');return false}
    m.gap=max(0,Math.round(gap));return true
 }
 function duel(m,t,dt,x,z){
    const b=m.vs,k=b.ix,dist=m.limit-m.lead;
    const reacted=max(0,t-[.14,.07,.21,.1][k]);
    const power=[.97,1.06,.99,1.03][k],burst=(k===1&&t<3.4||k===3&&dist<137||k===2&&t>4.5&&t<7.6);
    const req=drive.max*min(1.042,b.top*power+(burst?.079:0))*Math.tanh(reacted*drive.force*b.pull/drive.max);
    m.rv=lerp(m.rv||0,req,1-Math.exp(-dt*7.5));
    m.lead+=m.rv*dt;
    const near=abs(m.lead-z)<6;
    const avoid=near&&x<.4?(x< -3.5?1.56:-5.4):-2.08;
    const goal=avoid+sin(t*(k+1)*.62)*.46;
    m.rx=lerp(m.rx??-2,goal,1-Math.exp(-dt*3.35));
    showMate(b,{x:m.x+m.rx,y:0,z:m.lead,a:.057*(goal-m.rx),bank:clamp((m.rx-goal)*.15,-.39,.39),v:m.rv},dt);
    if(m.lead>=m.limit&&z<m.limit){result(false,b.name+' быстрее');return false}
    return true
 }
 let cut=0,pausedFilm=false;
 const chooseShot=()=>{
   cut=(cut+1)%4;showcase=cut===0;drone=cut===3;
   orbit=[1.1,-1.51,2.88,-.46][cut];tilt=[.26,.11,.064,1.01][cut];
   reach=[5.3,5.4,6.7,4.8][cut];
   $('angleBtn').textContent=['Облёт','Сбоку','Спереди','Сверху'][cut]
 };
 $('angleBtn').onclick=chooseShot;
 $('hold').onclick=()=>{pausedFilm=!pausedFilm;$('hold').textContent=pausedFilm?'Пуск':'Пауза'};
 $('seek').oninput=()=>{if(!review)return;review.t=lerp(film[0][0],film.at(-1)[0]-.001,+$('seek').value/1000);chase.reset=true};
 let renderAvg=0,renderCount=0,renderScale=1;
 function adapt(dt){
   if(!dt||document.hidden||review||photo||frozen)return;
   renderAvg+=dt;if(++renderCount<90)return;
   const fps=renderCount/renderAvg;
   const next=fps<27?max(.7,renderScale-.1):fps>48?min(1,renderScale+.055):renderScale;
   if(abs(next-renderScale)>.01){renderScale=next;renderer.setPixelRatio(min(devicePixelRatio,1.5,1450/innerWidth)*renderScale)}
   renderCount=renderAvg=0
 }

 const panel=$('panel'),actions=$('options'),nav=$('groups'),descr=$('hint');
 let section=0;
 function closePanel(){
   panel.hidden=true;frozen=false;H.hidden=false;prevTime=0;clearPads();soundUpdate()
 }
 function openPanel(i=section){
   if(!ready||photo||review)return;
   clearPads();frozen=true;H.hidden=true;panel.hidden=false;section=i;soundUpdate();
   nav.replaceChildren();actions.replaceChildren();
   function button(dst,label,cb,active=false){
     const b=document.createElement('button');b.textContent=label;b.onclick=cb;if(active)b.className='active';dst.append(b);return b
   }
   const option=(label,cb,on)=>button(actions,label,cb,on);
   ['Мир','Заезды','Техника','Гонщица','Камера'].forEach((title,k)=>button(nav,title,()=>openPanel(k),i===k));
   const toggle=(label,f,on)=>option(label,()=>{f();openPanel(i)},on);
   const pct=v=>Math.round(100*v)+'%';
   $('who').textContent=garage.label;
   const weather=['auto','clock',7,13,19,0],lightNames=['Сутки за 18 мин','Время телефона','Рассвет','Полдень','Закат','Ночь'];
   if(i===0){
     option('Карта дорог',()=>{closePanel();toggleMap(true)});
     option('В мотоклуб',park);
     toggle(lightNames[weather.indexOf(skyHour)]||'Часы',()=>{skyHour=weather[(weather.indexOf(skyHour)+1)%weather.length];save('time',skyHour)});
     for(let j=0;j<3;j++)option(places[j],()=>travel(j));
     option(escort?'Ехать одному':'Позвать гонщиц',()=>{escort=!escort;closePanel();reset();flash(escort?'Группа собирается позади':'Свободная поездка')},escort);
     option('Водопад и мост',()=>{begin(0);end();p.z=180;p.x=-520;p.a=0;flash('Мост через горную реку')});
     option('Редкая серия',()=>openPanel(5),garage.edition>=0);
     descr.textContent='Съезжай на обочину у зданий. Встречная гонщица может принять вызов на 402 м.'
   }else if(i===1){
     types.forEach((s,j)=>{const best=mem('best:'+j+':'+garage.id+':'+garage.edition,0);option(s+(best?' · '+best+(j===3?' очк.':' с'):''),()=>begin(j),mode?.i===j)});
     if(mode)option('Закончить заезд',()=>{home();closePanel()});
     option('Соперница 804 м',()=>{if(!mates.length){descr.textContent='Гонщицы загружаются';return}begin(1,mates[floor(Math.random()*mates.length)])});
     descr.textContent='Парк — 2 минуты на трюки. Для режима «Призрак» запиши лучшее время на дистанции 804 м.'
   }else if(i===2){
     option('В мастерскую',()=>travel(2));
     option('К заправке',()=>travel(0));
     option('Редкая серия',()=>openPanel(5));
     option('В главное меню',()=>location.assign('../'));
     descr.textContent='Износ '+pct(wear)+'   /   Нагрев дисков '+pct(heat)+'   /   Запас хода '+pct(fuel)+(turboOK?'   /   Турбо '+pct(boost):'')+(wheelOK?'  ·  Удерживай «Свеча» вместе с газом.':'')
   }else if(i===3){
     const alter=(name,n)=>{gear[name]=((gear[name]||0)+1)%n;save('look'+hero,gear);unit.style()};
     option(walk?'Сесть за руль':'Слезть',()=>{closePanel();if(mode)flash('Сначала заверши заезд');else changeFoot()});
     toggle('Костюм · '+['Гараж','Огонь','Лёд','Сирень','Солнце'][gear.dye||0],()=>alter('dye',5));
     toggle('Шлем · '+(unit.crew.helmet.visible?'Снять':'Надеть'),()=>{gear.hat=!unit.crew.helmet.visible;save('look'+hero,gear);unit.style()});
     toggle('Форма · '+['Гран-при','Ралли','Эндуро'][gear.cut||0],()=>alter('cut',3));
     toggle('Цвет шлема · '+(1+(gear.tint||0)),()=>{gear.hat=true;alter('tint',5)});
     toggle(['Своя причёска','Хвост','Два пучка'][gear.hair||0],()=>{gear.hat=false;alter('hair',3)});
     descr.textContent='Остановись для выхода. Пешком используй те же кнопки. Вернись к технике, чтобы сесть.'
   }else if(i===4){
     option('Фоторежим',()=>cinema(false));
     option('Повтор',()=>{closePanel();if(walk)flash('Сначала сядь на технику');else cinema(true)});
     option(drone?'Обычный вид':'Дрон',()=>{drone=!drone;chase.on=true;viewLabel();closePanel()},drone);
     option('Вернуть камеру',()=>{orbit=0;tilt=.31;reach=5;focus=0;drone=false;closePanel()});
     descr.textContent='Веди пальцем по свободной части экрана. В повторах прыжки замедляются автоматически.'
   }else{
     garage.titles.forEach((name,j)=>{
       const ok=mem('found'+j,false);option(ok?name:'Сезон '+(j+1)+' · тайник',()=>{
         if(!ok){descr.textContent='Трасса '+(j+1)+'.4 · ищи гараж справа за 130 м до финиша. Съезжай с дороги.';return}
         save('edition',j);location.reload()
       },garage.edition===j)
     });
     option('Мой транспорт',()=>{save('edition',-1);location.reload()},garage.edition<0);
     option('Назад',()=>openPanel(0));
     descr.textContent='Особые версии четырёх байков с отдельной окраской и форсированным мотором. Выбор действует в открытом мире.'
   }
 }
 $('club').onclick=()=>openPanel(0);$('resume').onclick=closePanel;
 $('recover').onclick=()=>{
   clearPads();if(walk){dock(true);reset();return}
   if(mode){begin(mode.i,mode.vs);return}
   if(p.x< -232&&p.z<1600){home();return}
   place(MAPS[lastSafe[0]],lastSafe[1],lastSafe[2]);reset()
 };
 $('jump').onclick=()=>{
   const m=MAPS[+sel.value],d=+sec.value;if(!m||!Number.isFinite(d))return;
   if(walk)dock(true);end();reset();place(m,d);
   const o=m.services?.find(s=>s.i<3&&Math.abs(s.d-d)<.01);
   if(o){p.x+=6.75*cos(p.a);p.z-=6.75*sin(p.a);p.y=rideY(p.x,p.z)}
   hud();toggleMap(false);flash('Перемещение  ·  '+m.name+'  ·  '+Math.round(d)+' м',2.1)
 };
 const keydown=window.onkeydown;window.onkeydown=e=>{
   if(station){if(e.code==='Escape')finishBay();else if(e.code==='Enter'||e.code==='KeyW'||e.code==='ArrowUp'){ignition();keys.add('gas')}else if(actions[e.code])keys.add(actions[e.code]);return}
   if(!panel.hidden||photo||review){if(e.code==='Escape')panel.hidden?leaveCinema():closePanel();return}
   if(!ready||frozen)return keydown(e);
   if(e.code==='KeyC'){openPanel(0);return}
   if(e.code==='KeyV'&&walk)return;
   keydown(e)
 };
 addEventListener('pagehide',()=>save('wear:'+garage.id,wear));
 function resist(r,speed){
   if(!mode)return speed>12?min(12,(speed-12)*2):0;
   if(mode.i===5){
     const x=p.x-mode.x,z=p.z;
     const mud=z%88>54,rock=abs(z-38-Math.round((z-38)/52)*52)<.84&&abs(x-4*sin(38+Math.round((z-38)/52)*52))<1;
     return rock?min(speed*5,48):mud?min(speed*.65,16):min(5,speed*.14)
   }
   return 0
 }
 return {driveFrame,jolt(first){street.shake(sim,first)},adapt,stage,park,finishBay,get inBay(){return station},trackY,ground,setup,update,metal,step,power,lightTime,camera,foot,cinemaTick,resist,begin,openPanel,closePanel,changeFoot,cinema,leaveCinema,travel,service,home,
  get special(){return mode||p.x< -232&&p.z<1600},get walking(){return walk},get still(){return photo||review},get silent(){return station&&!station.started||walk||review||photo||mount>.36},get boost(){return turbo},get mode(){return mode},get mates(){return mates},get unit(){return unit}}
})();

async function run(){
 const params=new URLSearchParams(location.search),route=MAPS.find(m=>m.season+'-'+(m.index+1)===params.get('track'))||MAPS[0];
 const near=params.get('spot');
 place(route,near==='first'?route.A+(route.env==='saba'?131:79):near==='second'?route.B+(secondTag(route)==='saba'?131:79):near==='lake'?route.lagoon.center-route.lagoon.length*.76:near==='start'?22:route.L-36);
 const pending=[loadBike(),...Object.keys(modelNames).map(district)];
 let num=0;
 const results=await Promise.allSettled(pending.map(task=>task.finally(()=>{$('bar').firstElementChild.style.width=100*++num/pending.length+'%';$('status').textContent=garage.label+'  ·  '+num+' / '+pending.length})));
 const failed=results.filter(v=>v.status==='rejected');for(let f of failed)console.error(f.reason);
 if(!chase.rig){$('menu').hidden=false;$('status').textContent='Не загрузилась модель '+garage.label+'. Обнови страницу.';return}
 stream(p.x,p.z,true);updateModels(p.x,p.z);ready=true;if(near==='start'||!near)club.park();tick(performance.now());$('wait').hidden=true;
 if(failed.length){$('status').textContent='Часть моделей недоступна';$('title').title=$('status').textContent;const badge=document.createElement('div');badge.style.cssText='position:fixed;left:3%;top:31%;color:white;background:#432b20;padding:.4em';badge.textContent='Загружено '+(pending.length-failed.length)+' из '+pending.length+' моделей';H.append(badge)}
}
run().catch(e=>{console.error(e);$('menu').hidden=false;$('status').textContent='Не удалось запустить мир. Обнови страницу.'});
