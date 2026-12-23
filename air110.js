
// FMX controls. A tap loads the rear axle once. Sustained drive holds it up.
window.tcFMX=(()=>{
 const names=['Поднять','Без рук','Без ног','Супермен','Рок-солид','Ножницы','Харт-атак','Клифф','Шаолинь','Индиан','Кан-кан','Звезда','Нэк-нэк','Хилкликер','Кордова','Супермен одной рукой','Шпагат','Захват-флип','Пика','Свободный полёт','Двойной захват','Боковой захват','Крюк-флип'],types=['wheelie','nohands','nofeet','superman','rocksolid','scissor','hart','cliff','shaolin','indian','cancan','starfish','nacnac','heelclick','cordova','onefly','vsplit','grabflip','pike','freeflight','doublegrab','sidegrab','hookflip'];
 const points=[0,12,17,30,54,32,48,51,40,45,38,46,43,54,65,60,57,108,62,94,81,89,111],duration=[0,.38,.47,.68,.98,.59,.81,.87,.76,.85,.81,.93,.85,.94,1.07,1.01,.90,1.12,.91,1.17,1.04,1.08,1.09];
 const compactSeed=['Поднять','Руки','Ноги','Супер','Рок','Ножн.','Харт','Клифф','Шао','Инди','Кан','Звезда','Нэк','Хил','Арка','Супер¹','V','Хват↻','Пика','Полёт','Хват²','Бок','Крюк↻'];
 const compact110=[];
 const airMoves=[["whip","Вип","Вип",38,0.69,0.95,-0.54,0.11],["tabletop","Тейблтоп","Стол",46,0.78,-0.34,1.24,0.08],["lazyboy","Лэйзи-бой","Лэйзи",65,0.99,0,0,0.14],["deadbody","Дэд-боди","Дэд",74,1.17,0,0.06,-0.14],["tsunami","Цунами","Волна",82,1.18,0.06,0.02,0.05],["ruler","Рулер","Рулер",98,1.34,0.06,0.03,0.9],["doublecan","Двойной кан-кан","Кан²",49,0.76,-0.24,0.18,0.06],["pendulum","Маятник","Маят.",72,1.24,0,0,0.03],["candybar","Кэнди-бар","Кэнди",43,0.76,0.04,0.06,0.12],["saranwrap","Саран-рэп","Рэп",73,1.19,-0.05,0.07,0.09],["nineoclock","Нэк на девять","9:00",56,0.86,0.41,-0.24,0.05],["nineindy","Нэк на девять · Инди","9 Инди",69,1.05,0.44,-0.26,0.08],["barhop","Бар-хоп","Хоп",59,0.94,0,0,-0.06],["seatgrab","Супермен с захватом","Седло",62,1.04,0.11,-0.11,0.05],["grabindy","Захват · Инди","Хват И",74,1.15,0.1,-0.19,0.14],["coffin","Коффин","Кофф.",42,0.85,0.06,0,0.04],["whipflip","Вип-флип","Вип↻",123,0.71,-1.01,0.47,0.02],["lazyflip","Лэйзи-флип","Лэйзи↻",124,0.71,0,0.07,0.04],["kissflip","Поцелуй смерти · Флип","KOD↻",144,0.72,0,0.03,0.1],["superflip","Суперфлип","Супер↻",118,0.67,0,0,0.04],["cliffflip","Клифф-флип","Клифф↻",130,0.7,0,0.04,0],["cordovaflip","Кордова-флип","Арка↻",138,0.7,0.04,-0.03,0.08]];
 for(const [type,title,short,value,seconds] of airMoves){
   types.push(type);names.push(title);compact110.push(short);points.push(value);duration.push(seconds)
 }
 // The original figures keep their IDs in saved films. A variation changes the skeletal targets.
 const variant=[],flipSet=new Set([17,22,39,40,41,42,43,44]);
 for(const [id,type,title,abbr,mod] of [[2,"nothing","Насинг","Ничто","both"],[31,"candyfree","Кэнди-бар без рук","Кэнди Х","both"],[26,"deadindy","Дэд-боди Инди","Дэд И","indy"],[20,"grab2indy","Двойной захват Инди","Дубль И","indy"],[6,"hartindy","Харт-атак Инди","Харт И","indy"],[6,"hartone","Харт-атак одной рукой","Харт¹","wave"],[12,"nacone","Нэк-нэк одной рукой","Нэк¹","wave"],[4,"rockindy","Рок-солид Инди","Рок И","indy"],[8,"shaofree","Шаолинь без рук","Шао Х","both"],[27,"tsuindy","Цунами Инди","Цун И","indy"],[27,"scorpion","Скорпион","Скорп","curl"],[23,"freewhip","Вип без рук","Вип Х","both"],[10,"canone","Кан-кан одной рукой","Кан¹","wave"],[0,"onehand","Одна рука","Рука","wave"],[0,"suicide","Суисайд","Назад","suicide"],[36,"onegrab","Захват седла одной рукой","Хват¹","left"],[7,"christair","Крайст-эйр","Крест","cross"],[3,"supercan","Суперкан","С-кан","can"],[1,"airplane","Самолёт","Крылья","cross"],[20,"doublehart","Двойной харт-атак","Харт²","vertical"]]){
   const j=names.length;
   variant[j]={id,mod};
   airMoves.push([type,title,abbr,(points[id]||14)+19,Math.min(1.3,(duration[id]||.44)+.09),...(airMoves[id-23]?.slice(5)||[0,0,0])]);
   types.push(type);names.push(title);compact110.push(abbr);points.push(airMoves.at(-1)[3]);duration.push(airMoves.at(-1)[4])
 }
 for(const base of [1,2,4,5,6,8,9,10,11,12,13,15,16,18,20,21,24,26,27,29,30,31,32,33,34,35,36,37,38,46,47,48,49,51,52,53,54,55,56,57,58,59,60,62,64]){
   const j=names.length;
   flipSet.add(j);variant[j]=variant[base]||{id:base};
   const short=compactSeed[base]||compact110[base-23];
   const info=[types[base]+'Flip',names[base]+' · Флип',short+'↻',points[base]+61,.68,...(airMoves[base-23]?.slice(5)||[0,0,0])];
   airMoves.push(info);types.push(info[0]);names.push(info[1]);compact110.push(info[2]);points.push(info[3]);duration.push(info[4])
 }
 function resolve110(q){return q&&variant[q.id]?{...q,...variant[q.id],source:q.id}:q}
 const cap=x=>Math.max(0,Math.min(1,x)),soft=x=>(x=cap(x),x*x*(3-2*x));
 // A flip pose must pass through to the next upright orientation. Merely
 // rocking past vertical and reversing back to the take-off side is not a turn.
 let angle112=0,turn112=0,flip112=null;
 function track112(v){
   const tau=2*Math.PI;
   if(v.air){
     const delta=(v.pitch||0)-angle112;
     angle112+=Math.atan2(Math.sin(delta),Math.cos(delta))
   }else if(world&&v.landed)angle112=v.landed;
   const n=Math.round(angle112/tau);
   // Match the physical detector's 0.7 rad tolerance, or the world's
   // explicit touchdown signal (whose angle has already been validated).
   if(Math.abs(angle112-n*tau)<=.7||world&&!v.air&&v.landed){
     if(flip112&&n!==turn112){
       flip112.passed=true;
       if(flip112.finished)pending.add(flip112.id)
     }
     turn112=n;spent=false
   }
 }
 let series=0,flight=0,stamp='',flash=0;
 const compact=[...compactSeed,...compact110];
 let coast139=0,release=0,lift=0,arm=0,up=0,time=0,score=0,air=0,ground=0,queue=0,life=0,id=0,age=0,pose=null,favorite=0;
 const mask=new Set(),pending=new Set(),valid=new Set();
 let box,layout='',buttons=[],visible=false,four=false,model='',prev='',world=false;
 const flipOnly=i=>flipSet.has(i);
 const length=i=>flipOnly(i)?.34:Math.max(.285,duration[i]*.52);
 // Shuffle once per flight. A disappearing option leaves a gap until the next deal.
 let pool=[],slots=[],phase='ground',remaining=0,scan=0,inverted=false,spent=false;
 function clearFlight(){
   angle112=turn112=0;flip112=null;
   pool=[];slots=[];valid.clear();phase='ground';remaining=scan=0;inverted=spent=false
 }
 function deal(){
   pool=types.map((_,i)=>i).filter(i=>i&&!flipOnly(i));
   for(let i=pool.length-1;i>0;i--){
     const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]
   }
 }
 function options(dt,v){
   if(!v.air||four){
     if(phase!=='ground'||pool.length)clearFlight();
     return
   }
   if(air<.055)return;
   if(!pool.length)deal();
   scan-=dt;remaining-=dt;
   if(scan<=0){scan=.045;remaining=Math.min(6,Math.max(0,v.hang?.()||0))}
   const c=Math.cos(v.pitch||0),outgoing=Math.sin(v.pitch||0)*(v.spin||0)<0;
   inverted=inverted?c<-.24:c<-.37;

   const branch=inverted&&!((outgoing&&c>-.83)||Math.abs(v.spin||0)<.08&&c>-.9)?'flip':c>.28?'up':'edge';
   const busy=id?Math.max(0,length(id)-age):0;
   const budget=remaining-busy-.15;
   const fits=i=>!mask.has(i)&&length(i)<=budget;
   if(phase!==branch||!slots.length&&(branch==='up'&&budget>=.285||branch==='flip'&&!spent&&budget>=.34)){
     phase=branch;
     if(branch==='flip'){
        const list=types.map((_,i)=>i).filter(i=>flipOnly(i)&&fits(i));
        for(let j=list.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[list[k],list[j]]=[list[j],list[k]]}
        slots=[...new Set([list.includes(favorite)?favorite:null,...list].filter(Boolean))].slice(0,5);
      }
     else if(branch==='up'){
       const available=pool.filter(fits),quick=available.find(i=>length(i)<.34);
       const featured=available.find(i=>i>=16);
       slots=[...new Set([available.includes(favorite)?favorite:null,available.find(i=>i>=23&&i<=38),quick,available.find(i=>i<=22),featured,...available].filter(Boolean))].slice(0,5);
     }else slots=[]
   }
   valid.clear();
   if(!queue)for(const i of slots)if(fits(i)&&(phase!=='flip'||!spent&&!id))valid.add(i);
 }
 const motionQuery=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 let hold=0,wheelShot=0;
 function timeScale(dt,live,pitch){
   const film=live&&!motionQuery?.matches;
   const aerial=air>.04&&!four;
   const inv=aerial&&Math.cos(pitch||0)<-.32;
   if(!film)hold=wheelShot=0;
   else if(aerial&&(id||queue||inv))hold=Math.max(hold,(id||queue) ? .165 : .115);
   else hold=Math.max(0,hold-dt);
   if(!aerial&&ground>.025)hold=0;
   const shot=film&&(hold>0||wheelShot>0);
   wheelShot=Math.max(0,wheelShot-dt);
   const old=window.tcLens||0;
   window.tcLens=film?old+((shot?1:0)-old)*(1-Math.exp(-dt*(shot?32:10))):0;
   return !film?1:shot ? .28 :1-.72*window.tcLens
 }
 // Pitch controller for the two 3D modes whose airborne position is ballistic.
 function rotate(body,h,key){
   const w=body.turnRate||0,angle=body.flipAngle||0;
   const limit=6.45;
   const delta=key?-key*limit-w:-w-2.9*Math.sin(angle);
   body.turnRate=Math.max(-limit,Math.min(limit,w+delta*(1-Math.exp(-h*(key?6.8:9)))));
   body.flipAngle=angle+body.turnRate*h
 }
 function reset(){
   window.tcLens=0;hold=wheelShot=0;
   clearFlight();series=flight=flash=0;stamp="";coast139=release=lift=arm=up=time=air=ground=queue=life=id=age=0;mask.clear();pending.clear();pose=null
 }
 function press(i){
   if(!i){if(world&&window.riotLift110?.())return;if(!up&&!lift&&air<.04)arm=1.4;return}
   if(!valid.has(i)||four||!types[i]||i===id||mask.has(i))return;
   queue=i;life=.91;valid.clear()
 }
 function show(on,key,isWorld=false,inset=0,ctl={},H=0){
   if(key!==model){reset();model=key;four=key==='quad'||key==='buggy'}
   world=isWorld;visible=!!on&&!!key&&key!=='unicycle';
   if(!visible&&!box)return;
   if(!box){
     if(typeof document==='undefined'||!document.body?.appendChild)return;
     box=document.createElement('div');box.id='tc-fmx';
     box.style.cssText='position:absolute;left:max(3%,env(safe-area-inset-left));bottom:'+(world?'23vh':'34%')+';pointer-events:none;gap:.82vmin;z-index:12;align-items:center';
     if(!world)box.style.right='max(3%,env(safe-area-inset-right))';
     const host=world?document.getElementById('hud'):document.body;
     host.appendChild(box);
     buttons=names.map((name,i)=>{
       const b=document.createElement('button');b.textContent=name;b.type='button';
       b.style.cssText='pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;white-space:nowrap;min-width:clamp(38px,10vmin,72px);height:clamp(34px,10vmin,52px);padding:0 1.13vmin;border-radius:2.35vmin;border:1px solid #ffffff70;box-shadow:inset 0 1px #fff2,0 3px 0 #100d11ab;color:white;font:italic 900 clamp(10px,2.48vmin,15px) system-ui;text-transform:uppercase;text-shadow:0 1px 2px #0009';
       if(!i&&!world){b.style.order=4;b.style.marginLeft='auto';b.style.marginRight='13%'}
       b.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();press(i)});
       b.addEventListener('click',e=>{e.stopPropagation();if(!e.detail)press(i)});
       box.appendChild(b);return b
     });
     window.addEventListener('keydown',e=>{
       if(!visible||box.parentElement?.hidden||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
       const n=['Digit1','Digit2','Digit3','Digit4','Digit5'].indexOf(e.code);
       const i=e.code==='KeyR'||e.code==='Digit4'&&!air?0:(slots[n]??-1);
       if(i>=0&&(!four||!i))press(i)
     })
   }
   if(inset&&!world&&ctl.back&&ctl.rev){
     const left=ctl.back.x,width=ctl.fwd.x+ctl.fwd.w-left;
     const cw=Math.max(39,Math.min(74,Math.floor(width/3.75))),ch=Math.min(48,Math.max(37,H*.102));
     const mirror=ctl.gas.x<left,space=mirror?left-ctl.rev.x-ctl.rev.w:ctl.rev.x-ctl.fwd.x-ctl.fwd.w;
     const key=[left,width,ch,space,inset].join('/');
     if(key!==layout){
       layout=key;
       box.style.cssText='position:absolute;display:flex;pointer-events:none;align-items:center;gap:3px;z-index:12;left:'+left+'px;bottom:'+inset+'px;height:'+ch+'px';
       for(const [j,el] of buttons.entries()){
         el.style.minWidth='0';el.style.padding='0';el.style.margin='0';el.style.width=(cw-2)+'px';el.style.height=ch+'px';
         el.style.fontSize=Math.min(14,cw*.204)+'px';el.style.borderRadius='9px';el.style.boxShadow='inset 0 1px #fff2';
         if(j<buttons.length)el.setAttribute('aria-label',names[j])
       }
       const upBtn=buttons[0],bottom=H-ctl.fwd.y-ctl.fwd.h;
       upBtn.style.position='absolute';upBtn.style.width=Math.min(90,Math.max(42,space-8))+'px';
       upBtn.style.left=(mirror?-Math.min(90,Math.max(42,space-8))-4:width+Math.min(8,Math.max(4,space*.06)))+'px';
       upBtn.style.bottom=(bottom-inset)+'px';upBtn.style.height=Math.round(Math.min(58,ctl.fwd.h*.75))+'px';
       upBtn.style.fontSize=Math.min(13,Math.max(9,(space-12)/6.8))+'px';prev=''
     }
   }
   const tag=[visible,four,id,!!(arm||up),slots.join('/'),[...valid].join('/'),layout].join(':');
   if(tag===prev)return;prev=tag;
   box.style.display=visible?'flex':'none';
   buttons.forEach((b,i)=>{
     if(!i){b.style.display=world?'none':'block';b.style.background=arm||up?'#df5417':'linear-gradient(#872a1eae,#361015a8)';return}
     const slot=slots.indexOf(i),ok=!!valid.has(i);
     b.style.display=slot<0||four?'none':'block';
     b.style.order=slot;if(world){b.style.width='clamp(40px,11vmin,70px)';b.style.padding='0'}
     b.style.visibility=ok?'visible':'hidden';
     b.disabled=!ok;
     if(!ok)return;
     b.textContent=compact[i];
     b.setAttribute('aria-label',names[i]);b.title=names[i];
      b.style.fontSize=Math.min(14,(parseFloat(b.style.width)||48)/(b.textContent.length*.81+.57))+'px';
     b.style.background=flipOnly(i)?'linear-gradient(#ff7424,#af1805)':i>=16?'linear-gradient(#962753,#451534)':'linear-gradient(#1a2737ef,#071122e8)';
     b.style.borderColor=flipOnly(i)?'#ffca68':i>=16?'#ff929e':'#b4dbed';
   })
 }
 function tick(dt,v,award){
   if(v.crash||!v.air&&v.safe===false&&flight>0){reset();return}
   if(v.air||air>0)track112(v);
   if(world&&air>0&&v.landed&&!v.air&&v.safe!==false){
     const count=Math.round(Math.abs(v.landed)/(2*Math.PI)),bonus=65*count;
     if(count){score+=bonus;award('flip',bonus,(v.landed>0?'Сальто назад':'Сальто вперёд')+(count>1?' ×'+count:''),0)}
   }
   const give=(n,value,t)=>{score+=value;award(types[n],value,names[n],t)};
   if(v.air){air+=dt;ground=0}else{ground+=dt;air=0}
   if(arm&&v.rear&&!v.air&&v.speed>1.25&&!v.brake){up=1;arm=0;time=0}
   arm=v.brake?0:Math.max(0,arm-dt);
   if(up){
     time+=dt;
     if(v.brake||v.speed<.93||air>.074||time>.34&&!v.gas&&lift<.135)up=0
   }
   coast139=!up||v.brake||!v.rear?0:v.gas&&window.gdRC?.pilot==='B'?.30:Math.max(0,coast139-dt);
   const demand=up?(four?(model==='buggy'?.33:.41):.55)*(.51+.49*cap((v.speed-1)/7))*(v.gas?1:coast139>0?.88:time<.32?.82:0):0;
   if(time>0&&time<=dt+.00001&&up&&lift<.06)wheelShot=.46;
   lift+=(demand-lift)*(1-Math.exp(-dt*(v.brake?11:demand>lift?6.2:4.9)));
   if(!up&&lift<.012)lift=0;
   if(world){
     if(up&&lift>.17&&v.rear&&v.speed>1.8){
       const before=Math.floor(time);if(before>Math.floor(time-dt))give(0,5,time)
     }
   }
   flash=Math.max(0,flash-dt);
   if(v.air)flight+=dt;options(dt,v);
   const flip=flipOnly(queue);

   const readyFlip=flip?phase==='flip'&&!spent:phase==='up';
   if(!v.air||queue&&(!readyFlip||(life-=dt)<=0))queue=0;
   if(air>.055&&queue&&!id&&readyFlip&&!mask.has(queue)){
     if(flip){spent=true;flip112={id:queue,passed:false,finished:false}}
     release=0;id=queue;mask.add(id);queue=age=0;life=1.25
   }
   if(id){
     age+=dt;
     const u=age/length(id);
     if(!v.air||u>=1){
       if(u>=1&&v.air){
         if(!flipOnly(id))pending.add(id);
         else if(flip112){flip112.finished=true;if(flip112.passed)pending.add(id)}
       }
       id=0;release=pose?.v||0
     }else pose={id,u,v:soft(u/.37)*soft((1-u)/.42)}
   }
   if(!id&&pose){
     release=Math.max(0,release-dt*9);
     pose=release?{id:pose.id,u:pose.u,v:release}:null
   }
   if(ground>.13&&flight>0){
     if(pending.size&&v.safe!==false){
       const list=[...pending];
       series=Math.min(5,series+1);
       let pts=0;
       for(const i of list){const value=Math.round(points[i]*(1+.25*(series-1))*(list.length>1?1.5:1));give(i,value,0);pts+=value}
       stamp=(list.length>1?'СВЯЗКА ×'+list.length:'СЕРИЯ '+series)+'  +'+pts;
       flash=1.65;
     }else if(flight>.57){series=0}
     if(mask.size||flight>.28&&flip)queue=0;
     pending.clear();mask.clear();flight=0
   }
 }
 // Render-only local rotations. The race integrator retains the physical pitch and yaw.
 function style110(q){
   if(!q||q.id<23||!airMoves[q.id-23])return null;
   const [, , , , ,turn,bank,nose]=airMoves[q.id-23],v=q.v,u=q.u;
   const sweep=Math.sin((u-.1)*Math.PI*2),pend=q.id===30;
   return {yaw:(pend?.31*sweep:turn*(1+.18*sweep))*v,roll:(pend?-.32*sweep:bank)*v,pitch:nose*v}
 }
 return {style110,resolve110,airMoves,names,types,flipOnly,focus(i){favorite=names[i]?i:0},show,press,tick,reset,rotate,timeScale,get choices(){return slots.filter(i=>valid.has(i))},get inverted(){return inverted},get caption(){return id?names[id]+(queue?"  ›  "+names[queue]:""):queue?names[queue]:flash?stamp:""},get series(){return series},get pose(){return pose},get lift(){return lift},get score(){return score}}
})();