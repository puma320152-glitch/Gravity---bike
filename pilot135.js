// Numbered tracks use one progression in both entry points. The old set 4 is challenges.
window.tcTracks144=(()=>{
 'use strict';
 const sets=[null,1,2,3,5,6],starsNeeded=[0,0,18,20,0,0],finalNeeded=[0,0,15,18,0,0];
 const valid=(s,i)=>Number.isInteger(s)&&s>=1&&s<=5&&Number.isInteger(i)&&i>=0&&i<10;
 function number(k){
   try{const n=JSON.parse(localStorage.getItem(k));return Number.isInteger(n)&&n>0&&n<=3?n:0}catch{return 0}
 }
 function stars(s,i){return valid(s,i)?number('gdf:stars:'+sets[s]+'-'+i):0}
 function best(key){return Math.max(number('gdf:stars:'+key),number('tc:career:medals144:'+key))}
 function total(s){let n=0;for(let i=0;i<10;i++)n+=stars(s,i);return n}
 // Local development switch. An old test flag in a normal player's save must not skip the career.
 function test(){
   try{return /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)&&localStorage.getItem('gdv6:unlockAll')==='true'}catch{return false}
 }
 function season(s){
   if(!Number.isInteger(s)||s<1||s>5)return 'Нет такого сезона';
   if(s===1||test())return '';
   const n=starsNeeded[s],prev=s-1,sum=n?total(prev):0;
   if(!stars(prev,9))return 'Пройди в карьере '+prev+'.10'+(n?' и набери '+n+' ★ за сезон '+prev:'');
   if(sum<n)return 'Набери в карьере '+n+' ★ за сезон '+prev+' · сейчас '+sum+' ★';
   return ''
 }
 function reason(s,i){
   if(!valid(s,i))return 'Нет такой трассы';
   // Pre-update finishes remain playable even if earned out of sequence.
   if(test()||stars(s,i))return '';
   const blocked=season(s);if(blocked)return blocked;
   if(i&&!stars(s,i-1))return 'Пройди в карьере '+s+'.'+i;
   if(i===9&&finalNeeded[s]){
     const n=total(s);if(n<finalNeeded[s])return 'Набери в карьере '+finalNeeded[s]+' ★ за сезон '+s+' · сейчас '+n+' ★'
   }
   return ''
 }
 function world(m){return !!m&&!reason(m.season,m.index)}
 return Object.freeze({stars,reason,season,world,best,test,total})
})();


// The same four specialities drive both the campaign and the open world.
// A milestone is earned by a completed manoeuvre. No spend, no effect from the showroom.
window.tcCrew139=(()=>{
 'use strict';
 const all=[
 {id:'A',name:'Alice',color:'#ff90ba',title:'Мягкая посадка',job:'Прыжки',passive:'Гасит отскок подвески на 14% сильнее',
  quote:'«Отпусти газ. Остальное поймаю я».',verb:'Смягчи жёсткую посадку',unit:'мягких посадок',min:[1,3,7,12],
  tip:'На спуске после прыжка отпусти газ до касания. Если байк идёт на колёса, Alice погасит 35% удара.',
  choices:[['Подстраховка','Работает и с газом в момент касания.'],['Амортизация','Без газа гасит 55% удара.']],
  master:'Гашение удара до 45% или 65%.',suit:['Рассвет','#4e234e','#ffbfb0']},
 {id:'B',name:'Riley',color:'#ffb854',title:'Вилли в прыжок',job:'Трюки',passive:'Держит баланс ещё 0,3 с при сбросе газа',
  quote:'«На двух колёсах тут слишком просто».',verb:'Свяжи вилли и прыжок',unit:'связок',min:[1,2,4,7],
  tip:'На ходу нажми «Поднять». Продержись полсекунды, взлети в течение 1,6 с и приземлись. Связка даёт 24 очка трюков.',
  choices:[['Разбег','Между вилли и вылетом можно ехать до 3 с.'],['Ва-банк','36 очков за связку за те же 1,6 с.']],
  master:'Ещё 8 очков за каждую связку.',suit:['Комета','#ee591f','#16314a']},
 {id:'C',name:'Zoe',color:'#65e4f7',title:'Точная линия',job:'Траектория',passive:'На рыхлом покрытии сцепление выше на 8%',
  quote:'«Смотри на выход из поворота».',verb:'Пройди чистый отрезок',unit:'чистых отрезков',min:[1,4,9,16],
  tip:'Держи скорость от 18 км/ч. В мире следуй за голубой линией 60 м. В карьере держи оба колеса на рельефе 35 м. Тяга +13% на 2 с.',
  choices:[['Коридор','В мире допустимо отклонение 2,5 м. В карьере можно сильнее наклоняться.'],['Темп','До разгона хватит 45 м в мире или 25 м в карьере.']],
  master:'Разгон длится на секунду дольше.',suit:['Бирюзовый лёд','#153963','#49eddf']},
 {id:'D',name:'Suzanne',color:'#bcf675',title:'Поздний тормоз',job:'Разгон',passive:'Тормозное усилие выше на 12%',
  quote:'«Поворот ещё не кончился, а я уже на газу».',verb:'Заряди и используй рывок',unit:'рывков',min:[1,4,9,16],
  tip:'Тормози без газа на колёсах. Сбрось суммарно 22 км/ч. Отпусти тормоз и нажми газ. На 1,5 с тяга вырастет на 24%.',
  choices:[['Импульс','Сильный короткий рывок. Тяга +36% на 1,2 с.'],['Затяжной','Для длинной прямой. Тяга +20% на 2,4 с.']],
  master:'На заряд нужно сбросить всего 16 км/ч.',suit:['Разряд','#304132','#cee94b']}
 ];
 const stages=['Дебют','Развилка','Мастерство','Свой цвет'];
 const index=id=>all.find(q=>q.id===id)||all[0];
 const key=id=>'tc:career:style139:'+id,earned=[0,15,45,90,150];
 function state(id){
   const def=index(id);let raw=null,ok=true;
   try{const source=localStorage.getItem(key(def.id));if(source!==null){
     raw=JSON.parse(source);
     if(!raw||raw.v!==1||!Number.isSafeInteger(raw.count)||raw.count<0||![0,1].includes(raw.branch))throw Error('bad pilot data')
   }}catch{ok=false;raw=null}
   const count=raw?.count||0,level=def.min.filter(n=>n<=count).length;
   return {count,level,ok,rankXp:earned[level],branch:level>=2?raw.branch:-1,def}
 }
 function put(o,count,branch){
   if(!o.ok)return false;
   try{
     const raw=JSON.stringify({v:1,count,branch});
     localStorage.setItem(key(o.def.id),raw);
     return localStorage.getItem(key(o.def.id))===raw
   }catch{return false}
 }
 function change(id,b){
   const s=state(id);
   return s.def.id===id&&s.level>=2&&(b===0||b===1)&&put(s,s.count,b)
 }
 function mark(id){
   const s=state(id);
   if(s.def.id!==id||!put(s,Math.min(999999,s.count+1),Math.max(0,s.branch)))return null;
   const u=state(id);
   return {...u,gain:u.rankXp-s.rankXp}
 }
 const xp=()=>all.reduce((n,d)=>n+state(d.id).rankXp,0);
 function skin(n){
   if(!Number.isInteger(n)||n<13||n>16)return null;
   const who=all[n-13],[name,base,trim]=who.suit;
   return {n,name,base,trim,owner:who.id,slot:'suit',gift:true,tag:'suit-'+n,cost:0}
 }
 const skinReady=(id,n)=>skin(n)?.owner===id&&state(id).level===4;

 function create(world,notify,opponent=false){
   let id='',data,choice=-1,master=false,air=0,hand=0,held=0,impact=false,combo=false;
   let line=0,gap=0,prev=null,prevPath=null;
   let charge=0,left=0,period=0,power=1,lock=0,timer=0,stamp='',tint=0,pct=0,note='';
   let hud=null,last='';
   function reset(who=window.gdRC?.pilot||'A'){
      data=opponent?{def:index(who),branch:-1,level:0,count:0,rankXp:0,ok:true}:state(who);id=data.def.id;choice=data.branch;master=data.level>=3;
      air=hand=held=line=gap=charge=left=period=lock=timer=pct=0;
      stamp=note='';power=1;prev=prevPath=null;combo=impact=false;
      if(hud)hud.hidden=true;last=''
   }
   function success(what,points=0){
     const row=opponent?{...data,count:data.count+1,gain:0}:mark(id);
     if(row){data=row;choice=data.branch;master=data.level>=3}
     const n=row?.gain;
     stamp=what+(points?'  +'+points:'');
     if(n)stamp=(row.level===4?'Костюм открыт':row.level===2?'Выбери усиление':stages[row.level-1])+'  +'+n+' XP';
     else if(!row)stamp='Без сохранения';
     timer=n?(left?1.08:2.2):left?.57:1.14;lock=.56;
     notify?.({id,points,text:what,count:data.count,gain:n||0,level:data.level})
   }
   function cushion(speed,level,gas){
     if(id!=='A'||impact||lock>0||speed<2.75||level<.45||air<.19||(gas&&choice!==0))return 0;
     impact=true;
     return (choice===1?.55:.35)+(master?.1:0)
   }
   function turbo(amount,seconds){power=amount;left=period=seconds}
   function sample(dt,v){
     if(!Number.isFinite(dt+v.speed)||dt<=0||dt>.21)return;
     if(v.failed||v.jumpCut){if(prev!==null||note||impact||air)reset(id);return}
     if(!id)reset();
     const gas=!!v.gas,brake=!!v.brake,fast=v.speed>=5,ride=v.ground&&!v.air;
     const slow=prev==null?0:Math.min(Math.max(0,prev-Math.max(0,v.speed)),25*dt);
     prev=v.speed;
     lock=Math.max(0,lock-dt);left=Math.max(0,left-dt);timer=Math.max(0,timer-dt);
     note='';pct=0;tint=0;
     const airborne=v.air?air+dt:0;
     if(id==='A'){
       if(v.air&&airborne>=.19){
         note=gas&&choice!==0?'Отпусти газ':'Подхват готов';pct=gas&&choice!==0?.22:1
       }
       if(impact&&ride){
         if(v.safe!==false&&v.speed>1.1)success('Мягкая посадка');
         impact=false
       }
       if(!v.air&&air>0)impact=false
     }else if(id==='B'){
       const windowSec=choice===0?3:1.6;
       if(ride&&v.rear&&v.lift>.167&&!brake&&v.speed>1.8){
         held+=dt;
         if(held>=.48)hand=windowSec;
         note=hand?'Прыгай с вилли':'Удержи вилли';pct=Math.min(1,held/.48)
       }else{
         held=0;
         if(brake&&!v.air)hand=0;
         if(air===0&&v.air)combo=hand>0;
         if(hand&&!v.air){hand=Math.max(0,hand-dt);note='Прыжок · '+hand.toFixed(1).replace('.',',')+' с';pct=hand/windowSec}
       }
       if(v.air&&combo){note='Приземлись';pct=1}
       if(!v.air&&air>0){
         if(combo&&air>=.175&&v.safe!==false&&ride&&v.speed>1.4&&!lock){
           const points=(choice===1?36:24)+(master?8:0);
           hand=0;success('Вилли в прыжок',points)
         }
         combo=false
       }
     }else if(id==='C'){
       const hit=world?Math.abs(v.lateral)<=(choice===0?2.5:1.65):Math.abs(v.tilt)<=(choice===0?.37:.23)&&v.front&&v.rear;
       const path=v.path,meters=prevPath===null?0:Math.abs(path-prevPath);
       prevPath=path;
       const distance=world?(choice===1?45:60):(choice===1?25:35);
       if(!Number.isFinite(meters)||v.switched||meters>Math.max(.85,dt*(Math.abs(v.speed)+6)*1.9)){line=gap=0}
       else if(fast&&ride&&hit&&!brake&&!left){
         line+=Math.min(meters,dt*Math.abs(v.speed)*1.22);gap=0
       }else if((gap+=dt)>(world?.18:.34))line=0;
       if(line>=distance&&!left&&!lock){
         line=0;turbo(.13,master?3:2);success('Точная линия')
       }
       if(fast||line){
         note=(world?'Линия ':'Баланс ')+Math.floor(line)+'/'+distance+' м';pct=line/distance;
         if(!hit){
           tint=1;
           if(world&&v.lateral<=13&&v.correction)note=(v.correction<0?'← Левее':'Правее →')+'  '+v.lateral.toFixed(1).replace('.',',')+' м';
           else if(world)note='';
           else if(!ride)note='Приземлись на колёса'
         }
       }
     }else if(id==='D'){
       const need=(master?16:22)/3.6;
       if(ride&&brake&&!gas&&v.speed>=0&&!left&&!lock)charge=Math.min(need,charge+slow);
       if(charge>=need&&gas&&!brake&&ride&&!left&&!lock){
         charge=0;turbo(choice===0?.36:choice===1?.20:.24,choice===0?1.2:choice===1?2.4:1.5);
         success('Рывок')
       }
       if(charge>0){note=charge>=need?'Заряд готов · газ':'Заряд '+Math.floor(charge*100/need)+'%';pct=charge/need}
     }
     air=airborne;
     if(left>0){note='Тяга +'+Math.round(power*100)+'%';pct=left/period}
     if(timer>0){note=stamp;if(!left)pct=1;tint=0}
   }
   function show(visible,host){
     if(!visible||!note||!host){if(hud)hud.hidden=true;return}
     if(!hud){
       hud=document.createElement('div');hud.id='tcMove139';
       hud.className=world?'roam139':'side139';
       hud.innerHTML='<i></i><b></b><span></span>';
       host.append(hud)
     }
     hud.hidden=false;
     const fill=Math.max(0,Math.min(100,Math.round(pct*100)));
     const key=note+fill+'/'+id+'/'+tint;
     if(last===key)return;
     last=key;hud.style.setProperty('--pilot139',tint?'#ffbf72':data.def.color);
     hud.children[0].style.backgroundPosition=(all.indexOf(data.def)%2*100)+'% '+('CD'.includes(id)?100:0)+'%';
     hud.children[1].textContent=note;
     hud.children[2].style.transform='scaleX('+fill/100+')'
   }
   return {reset,cushion,sample,show,get id(){return id},get data(){return data},get text(){return note},get progress(){return pct},
     get rebound(){return id==='A'?1.14:1},get traction(){return id==='C'?1.08:1},
     get throttle(){return left>0?1+power:1},get brake(){return id==='D'?1.12:1}}
 }

 function advice(s){
   const a=s.def;
   if(s.level<2)return a.tip;
   const first=s.branch===0,pro=s.level>=3;
   if(a.id==='A')return (first?'Можешь держать газ.':'Перед касанием отпусти газ.')+' Приземлись на колёса после прыжка. Alice погасит '+((first?35:55)+(pro?10:0))+'% удара.';
   if(a.id==='B')return 'Нажми «Поднять» на ходу и удержи вилли полсекунды. Взлети за '+(first?'3 с':'1,6 с')+' и приземлись. Награда за связку — '+((first?24:36)+(pro?8:0))+' очк.';
   if(a.id==='C')return 'От 18 км/ч следуй по голубой линии '+(first?'60 м в коридоре ±2,5 м':'45 м')+'. В карьере держи оба колеса на трассе '+(first?'35':'25')+' м. Тяга +13% на '+(pro?3:2)+' с.';
   return 'Тормози без газа, касаясь трассы. Сбрось суммарно '+(pro?16:22)+' км/ч. Отпусти тормоз и нажми газ. Тяга '+(first?'+36% на 1,2 с.':'+20% на 2,4 с.')
 }
 function open(initial,changed=()=>{}){
   if(document.getElementById('talent139'))return;
   const d=document.createElement('dialog');
   d.id='talent139';d.setAttribute('aria-label','Развитие гонщиц');
   let selected=index(initial||window.gdRC?.pilot).id;
   d.innerHTML=`<div class="driverBay139">
     <header><strong>Гонщицы</strong><small>Четыре стиля езды</small><button data-close139 aria-label="Закрыть">×</button></header>
     <nav aria-label="Выбери гонщицу"></nav>
     <main><section></section><aside></aside></main>
     <footer><span role="status"></span><button data-play139></button></footer>
   </div>`;
   const q=s=>d.querySelector(s),teams=q('nav'),card=q('section'),route=q('aside'),action=q('[data-play139]');
   document.body.append(d);
   function paint(message=''){
     const current=window.gdRC?.pilot||'A';
     const s=state(selected),a=s.def,on=current===a.id,lev=s.level,next=a.min[lev];
     d.style.setProperty('--pilot139',a.color);
     teams.innerHTML=all.map((b,i)=>{
       const rank=state(b.id);
       return `<button data-pilot139="${b.id}" aria-pressed="${b.id===a.id}" style="--paint:${b.color}"><i style="background-position:${i%2*100}% ${i>1?100:0}%"></i><span><strong>${b.name}${b.id===current?' ✓':''}</strong><small>${b.job}</small></span><em>${rank.level}/4</em></button>`
     }).join('');
     card.innerHTML=`<div class="head139"><h2>${a.title}</h2><small>${a.quote}</small></div>
       <div class="pass139">${a.passive}</div><p>${advice(s)}</p>
       <div class="branchTitle139">${lev>=2?'Выбери усиление · смена бесплатна':'Выбор усиления · '+s.count+' из '+a.min[1]}</div>
       <div class="styles139">${a.choices.map(([name,info],i)=>`<button data-way139="${i}" ${lev<2?'disabled':''} aria-pressed="${s.branch===i}"><b>${s.branch===i?'✓ ':''}${name}</b><small>${info}</small></button>`).join('')}</div>`;
     const lines=['Освой приём · +15 XP',(lev>=2?a.choices[s.branch][0]:'Выбери усиление')+' · +30 XP',a.master+' +45 XP','Костюм «'+a.suit[0]+'» · +60 XP'];
     route.innerHTML=`<div class="progress139"><strong>${a.verb}</strong><b>${next?s.count+' / '+next:'✓ '+s.count}</b></div>
       <div class="rail139"><i style="width:${next?s.count*100/next:100}%"></i></div>
       <ol>${a.min.map((goal,i)=>`<li class="${lev>i?'won139':lev===i?'now139':''}"><i>${lev>i?'✓':goal}</i><span><b>${stages[i]}</b><small>${lines[i]}</small></span></li>`).join('')}</ol>
       ${lev===4?'<button data-suit139>Именной костюм ›</button>':''}`;
     action.textContent=(on?'Готово · ':'Выбрать ')+a.name;
     q('[role=status]').textContent=!s.ok?'Прогресс недоступен. Проверь память.':message||(s.branch>=0?'Усиление · '+a.choices[s.branch][0]:a.name+'  ·  '+s.rankXp+' XP в общий уровень')
   }
   d.onclick=e=>{
     const b=e.target.closest('button');if(!b)return;
     if(b.hasAttribute('data-close139')){d.close();return}
     if(b.dataset.pilot139){
       selected=b.dataset.pilot139;
       paint();card.scrollTop=route.scrollTop=0;
       q('[data-pilot139="'+selected+'"]').focus({preventScroll:true});return
     }
     if(b.dataset.way139!==undefined){
       const n=Number(b.dataset.way139),ok=change(selected,n);
       paint(ok?'Включено · '+index(selected).choices[n][0]:'Не удалось сохранить выбор');
       q('[data-way139="'+n+'"]')?.focus({preventScroll:true});
       changed();return
     }
     if(b.hasAttribute('data-suit139')){
       window.tcStore135.show(selected,window.gdRC.current(),0,changed);
       const n=all.indexOf(index(selected))+13;
       const sw=document.querySelector('#tcStore135 [data-item="'+n+'"]');
       sw?.click();sw?.scrollIntoView({block:'nearest'});return
     }
     if(b===action){
       const ok=window.gdRC.choose139(selected);
       if(ok){changed();d.close()}else paint('Выбор не записан. Проверь память.')
     }
   };
   d.onkeydown=e=>{
     e.stopPropagation();
     if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
       const i=(all.indexOf(index(selected))+(e.key==='ArrowRight'?1:3))%4;
       e.preventDefault();q('[data-pilot139="'+all[i].id+'"]').click()
     }
   };
   d.onclose=()=>{d.remove();window.tcHome?.updateLineup?.()};
   paint();d.showModal()
 }

 return {all,state,change,create,skin,skinReady,xp,open,stages}
})();


// Tilt Crest | pilot career. Rebuild XP from permanent personal bests.
// No polling, no incrementing a counter per display frame or per replay.
window.tcPilot135=(()=>{
 'use strict';
 const ranks=[
   [0,'Новичок'],[100,'Дебютант'],[260,'Райдер'],[520,'Фристайлер'],
   [900,'Спринтер'],[1450,'Каскадёр'],[2150,'Трюкач'],[3000,'Гонщик'],
   [4000,'Пилот'],[5150,'Виртуоз'],[6400,'Ас'],[7800,'Чемпион'],[9000,'Легенда']
 ];
 // These indices follow the original palette, preserving all earlier paint IDs.
 const rewards=[
   [2,'Пульс','#113745','#25f0d6'],[4,'Вулкан','#941831','#ff8036'],
   [6,'Ультрафиолет','#432792','#e498ff'],[8,'Ледник','#2670b8','#dffaff'],
   [10,'Гран-при','#22212c','#f6e0a2'],[13,'Зенит','#f3ac32','#fef2e4']
 ];
 const value=(v,m)=>Number.isSafeInteger(v)&&v>=0&&v<=m?v:0;
 const read=(k,d=0)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
 const cashKey='tc:career:podiums135';
 function active(key){
   const m=/^(\d+)-([0-9])$/.exec(key);
   if(!m)return false;
   const season=SETS[+m[1]]?.season;
   return season>=1&&season<=5
 }
 function xp(stars,tricks){
   if(!stars)return 0;
   return 100+40*(stars-1)+Math.min(50,Math.floor(tricks/5))
 }
 function level(total){
   let i=ranks.length-1;
   while(i&&total<ranks[i][0])i--;
   const [floor,title]=ranks[i],next=ranks[i+1]?.[0];
   return {xp:total,title,level:i+1,next,progress:next?(total-floor)/(next-floor):1}
 }
 function roam137(){
   const atlas=read('tc:career:tour135',{})?.all||{},sprints=read('tc:career:sprint137',{})||{};
   let roads=0,medals=0;
   for(let i=0;i<40;i++){
     if(Number(atlas[i])>=100)roads++;
     const row=sprints[i];
     if(row&&row.best>=1000&&row.times?.length===3&&row.times[2]===row.best)medals+=value(row.medal,3)
   }
   return {trails:roads*10,pace:medals*20}
 }
 function profile(){
   let total=0,skill=0,done=0,stars=0;
   SETS.forEach(({season},idx)=>{
     if(!(season>=1&&season<=5))return;
     for(let j=0;j<10;j++){
       const key=idx+'-'+j,s=tcTracks144.best(key);
       if(!s)continue;
       const tricks=value(read('gdf:tricks:'+key),1e9);
       total+=xp(s,tricks);skill+=xp(s,tricks)-xp(s,0);done++;stars+=s
     }
   });
   const {trails,pace}=roam137();
   const talent=window.tcCrew139.xp();
   return {...level(total+trails+pace+talent),skill,done,stars,trails,pace,talent}
 }
 // The transaction records paid tiers beside the existing coin balance.
 // A reload, replay or retry cannot collect the same tier again.
 function finish(fin,receipt){
   if(!fin||fin.training||!active(fin.key)||!receipt)return;
   const key=fin.key,before=value(fin.past144??fin.prev,3),target=value(fin.stars,3),old=value(fin.bestTricks,1e9);
   const initial=xp(before,old);
   function settle(){
     const s=tcTracks144.best(key),trick=value(read('gdf:tricks:'+key),1e9);
     const now=profile(),gain=Math.max(0,xp(s,trick)-initial),from=level(now.xp-gain).level;
     const unlock=rewards.filter(([i])=>i>from&&i<=now.level);
     fin.pilot={...now,gain,from,reward:unlock.at(-1)?.[1]};
     if(s<target||trick<fin.score)return false;
     if(target<=before)return true;
     const history=read(cashKey,{});
     if(!history||typeof history!=='object'||Array.isArray(history))return false;
     const prev=Math.max(before,value(history[key],3));
     if(prev>=target)return true;
     const coins=(prev?0:6)+(target-prev)*6;
     if(!tcLedger112(coins,[[cashKey,{...history,[key]:target}]]))return false;
     receipt.podium=coins;
     return true
   }
   if(!settle())fin.queue126?.('пилот',settle)
 }
 function nextAim(fin,time){
   const need=fin.stars===1?fin.silver:fin.stars===2?fin.gold:0;
   if(!need||!Number.isFinite(need)||time<=need)return '';
   const ms=Math.ceil((time-need)*1000-1e-7);
   return 'До '+(fin.stars+1)+' ★  −'+(Math.max(.01,Math.ceil(ms/10)/100)).toFixed(2).replace('.',',')+' с'
 }
 function summary(fin){
   const p=fin.pilot;if(!p)return '';
   const xp=p.gain?'+'+p.gain+' XP':p.xp.toLocaleString('ru-RU')+' XP';
   return xp+'  ·  Ур. '+p.level+'  '+(p.reward?'«'+p.reward+'»':p.title)
 }
 function badge(p){
   return `<svg viewBox="0 0 84 94" aria-hidden="true" class="pilotShield">
    <defs><linearGradient id="tcRim135" x1="0" y1="0" x2=".65" y2="1"><stop stop-color="#fff3b3"/><stop offset=".49" stop-color="#ff9131"/><stop offset="1" stop-color="#e83e1a"/></linearGradient></defs>
    <path fill="#151d27" stroke="url(#tcRim135)" stroke-width="3" d="M42 3 79 17V62L42 90 5 62V17Z"/>
    <path fill="none" stroke="#8999a5" stroke-width="1" d="M42 9 73 21V59L42 82 11 59V21Z"/>
    <path fill="url(#tcRim135)" d="M42 12l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1zM19 59l23 11 23-11-23 18z"/>
    <text x="42" y="58" font-size="31" font-family="Arial,sans-serif" fill="#fff" font-weight="900" text-anchor="middle">${p.level}</text></svg>`
 }
 function card(p){
   const reward=rewards.find(([lv])=>lv>p.level);
   return `<div class="pilot135">${badge(p)}<div class="pilotInfo">
     <div class="pilotLine"><strong>${p.title}</strong><b>Ур. ${p.level}</b></div>
     <div class="pilotMeter"><i style="width:${(100*p.progress).toFixed(2)}%"></i></div>
     <div class="pilotLine"><span>${p.xp.toLocaleString('ru-RU')} XP</span><span>${p.next?'Ещё '+(p.next-p.xp)+' XP до ур. '+(p.level+1):'Высший уровень'}</span></div>
     </div><button class="pilotGift" data-rewards135><i style="--ink:${reward?.[2]||'#f3ac32'};--tint:${reward?.[3]||'#fef2e4'}"></i><span>${reward?'Ур. '+reward[0]+' · '+reward[1]:'Все цвета открыты'} ›</span></button></div>
     <details class="pilotHelp"><summary>Как заработать XP и монеты</summary>
     <p>На каждой из 50 трасс кампании первый финиш даёт 100 XP и 12 монет. Вторая и третья звёзды дают ещё по 40 XP и 6 монет. За каждые 5 очков в личном рекорде трюков получаешь 1 XP, до 50 XP на трассу. Повторы и тренировки наград не дают.</p><p>Открытый мир · до 54 монет за заказы дня. В атласе 40 дорог, за каждую новую отметку +10 XP и 5 монет, ещё 15 монет за каждую пятую. Бронза спринта даёт 20 XP, серебро 40 XP, золото 60 XP. Учитывается лучшая медаль каждой дороги.</p>
     <p>Финиши и звёзды · ${p.xp-p.skill-p.trails-p.pace-p.talent} XP　 Трюки · ${p.skill} XP　 Атлас · ${p.trails} XP　 Спринты · ${p.pace} XP　 Гонщицы · ${p.talent} XP</p></details>`
 }
 return {profile,level,xp,ranks,rewards,finish,card,summary,nextAim}
})();

// Shared wearable/tuning catalogue. Items are bought once. Loadouts are per rider and vehicle.
window.tcStore135=(()=>{
 'use strict';
 const key='tc:career:store135';
 const tone=[
 ['Коралл','#ed4427','#ffc352'],['Шторм','#28468e','#8be9ff'],['Айсберг','#daf8ff','#1b6cc7'],
 ['Азот','#53df94','#15334a'],['Ирис','#6c3ac6','#ffacce'],['Графит','#303846','#e1e7f3'],
 ['Карбон','#191d26','#f0ad39'],['Фуксия','#d21f66','#ffe1ca'],['Манго','#fa9c19','#361c29'],
 ['Север','#148989','#f2fffa'],['Бордо','#8b2640','#e2bc82'],['Неон','#c5ec23','#141c37']
 ];
 const catalogue=[
 ['suit','Костюм',12,12,'Комбинезон, плечи и боковые вставки'],
 ['helmet','Шлем',12,14,'Роспись скорлупы и номер гонщицы'],
 ['visor','Визор',8,8,'Оттенок зеркального стекла шлема'],
 ['glove','Перчатки',10,8,'Защита костяшек и манжеты от первого лица'],
 ['rim','Обода',10,12,'Цветные ободья на обоих колёсах'],
 ['spoke','Спицы',6,16,'От трёх до восьми парных лучей'],
 ['hub','Ступицы',8,8,'Колпачки и крепёж на осях'],
 ['line','Кант шин',8,10,'Тонкая кольцевая полоса по боковине'],
 ['guard','Защита',8,12,'Декор вилки, на четырёх колёсах — защита бампера'],
 ['clamp','Руль',8,10,'Анодированные зажимы руля от первого лица']
 ];
 const pilots=['Alice','Riley','Zoe','Suzanne'];
 function read(){
   let v;try{v=JSON.parse(localStorage.getItem(key))}catch{return null}
   if(v===null)return {owned:{},loadouts:{}};
   if(typeof v!=='object'||Array.isArray(v)||!v.owned||!v.loadouts||Array.isArray(v.owned)||Array.isArray(v.loadouts)||typeof v.owned!=='object'||typeof v.loadouts!=='object')return null;
   return v
 }
 function coins(){try{const n=JSON.parse(localStorage.getItem('gdq:coins')||'0');return Number.isSafeInteger(n)&&n>=0?n:0}catch{return 0}}
 function item(slot,n){
   if(slot==='suit'&&n>=13)return window.tcCrew139.skin(n);
   if(slot==='helmet'&&Number.isInteger(n)&&n>=13&&n<=17){
     const i=n-13;
     const [base,trim]=[['#102a34','#62ffd2'],['#e77023','#fff3aa'],['#5526c1','#f398ed'],['#f2ebd9','#fc3649'],['#111528','#ffbd45']][i];
     return {n,slot,base,trim,name:window.tcCareer136.designs[i],cost:0,tag:slot+'-'+n,gift:true}
   }
   const group=catalogue.find(a=>a[0]===slot);
   if(!group||!Number.isInteger(n)||n<0||n>group[2])return null;
   const i=catalogue.indexOf(group);
   const [name,base,trim]=n?tone[(n-1+i*2)%tone.length]:['Снять','#454d59','#c2c9d2'];
   return {slot,n,name:n&&slot==='spoke'?(n+2)+' × 2 · '+name:name,base,trim,cost:n?group[3]+Math.floor((n-1)/3)*6:0,tag:slot+'-'+n}
 }
 function pick(state,target,slot){
   const n=state?.loadouts?.[target]?.[slot];
   return n&&state.owned[slot+'-'+n]===true?item(slot,n):null
 }
 let cache=read();
 let trying138=null;
 const get=(target,slot)=>trying138&&trying138.target===target&&trying138.slot===slot?trying138.item:pick(cache,target,slot);
 // Only synchronous drawing code can see a sample. Inventory and the wallet are untouched.
 function sample138(target,slot,n,draw){
   const before=trying138;
   trying138={target,slot,item:n?item(slot,n):null};
   try{return draw()}finally{trying138=before}
 }
 function save(target,slot,n,agreed){
   const state=read(),part=item(slot,n);
   if(!state||!part||!/^[A-Za-z0-9_-]{1,40}$/.test(target)||['constructor','prototype','__proto__'].includes(target))return false;
   if(part.gift){
     if(part.owner?!window.tcCrew139.skinReady(target,n):!window.tcCareer136.prize(n-13))return false;
     state.owned[part.tag]=true
   }
   const price=state.owned[part.tag]===true?0:part.cost;
   if(price!==agreed||price>coins())return false;
   if(price)state.owned[part.tag]=true;
   state.loadouts[target]={...state.loadouts[target],[slot]:n};
   if(price){
     if(!tcLedger112(-price,[[key,state]]))return false;
   }else try{
      const raw=JSON.stringify(state);localStorage.setItem(key,raw);if(localStorage.getItem(key)!==raw)return false
   }catch{return false}
   cache=state;return true
 }
 // Vector thumbnails use the same paint pairs as the mesh.
 function art(p){
   const a=p.base,b=p.trim,k=p.slot;
   let shape;
   if(k==='suit')shape=`<path fill="${a}" d="M42 7 29 10 18 20 7 53 17 58 34 30 28 70 46 72 50 53 54 72 72 70 66 30 83 58 93 53 82 20 71 10 58 7 50 14Z"/>
    <path fill="#131b29" d="M30 11 43 8 50 14 57 8 70 11 64 22 59 47 67 68 54 70 50 51 46 70 33 68 41 47 36 22Z"/>
    <path fill="${b}" d="M23 18 29 13 49 28 49 35 15 41 18 34 36 29ZM77 18 71 13 51 28 51 35 85 41 82 34 64 29Z"/>
    <path d="M50 16V45M35 41H65M33 46H67" stroke="#ccdcea" stroke-width="1.5"/>`;
   else if(k==='visor'||k==='helmet')shape=`<path fill="${k==='visor'?'#596374':a}" d="M12 44Q11 8 49 6Q72 5 83 25L95 27 91 32 81 33 74 47 90 49 84 66 56 72 43 57 21 57Z"/>
    <path d="M29 13 56 19 22 24 77 27 55 18 66 11 49 15 37 10M16 32 42 38 26 42 54 56 34 53 19 48" fill="${b}"/>
    <path d="M42 29 85 30 74 50 50 46Z" fill="${k==='visor'?a:'#102239'}" stroke="#111620" stroke-width="4"/>
    <path d="M51 33 80 33 54 38Z" fill="#edffff"/><circle cx="40" cy="37" r="4" fill="#ccdceb"/><path d="M64 56 83 54 78 60 67 61Z" fill="#111923"/>`;
   else if(k==='glove')shape=`<path d="M31 71 26 51 13 31 17 25 29 35 26 13 32 10 39 26 39 6 46 4 50 25 54 6 61 8 60 27 70 13 76 17 67 48 61 69Z" fill="${a}"/><path d="M29 30 68 27 65 40 47 46 32 40Z" fill="#161e27"/><path d="M30 52 63 48 62 59 31 63Z" fill="${b}"/>`;
   else if(k==='guard'||k==='clamp')shape=`<g transform="rotate(24 50 40)">${[35,65].map(x=>'<path stroke="#cad7df" stroke-width="9" d="M'+x+' 7v65"/><rect fill="'+a+'" x="'+(x-8)+'" y="17" width="16" height="43" rx="3"/><path stroke="'+b+'" stroke-width="5" d="M'+x+' 22v31"/>').join('')}<path stroke="#465563" stroke-width="8" d="M23 36h54"/><path stroke="${a}" stroke-width="4" d="M23 35h54"/></g>`;
   else{
    const count=k==='spoke'?p.n+2:6;
    shape=`<circle cx="50" cy="40" r="31" fill="#171f2a" stroke="#0b0e13" stroke-width="9"/><circle cx="50" cy="40" r="28" fill="none" stroke="${a}" stroke-width="4"/>${Array.from({length:count},(_,j)=>'<path transform="rotate('+360*j/count+' 50 40)" d="M48 40 40 14 50 31 59 14 52 40Z" fill="'+(k==='spoke'?a:b)+'"/>').join('')}<circle cx="50" cy="40" r="9" fill="${a}" stroke="${b}" stroke-width="2"/><circle cx="50" cy="40" r="4" fill="#131820"/>`
   }
   if(k==='suit'){
     const patterns=[
        'M31 18 50 29 69 18 68 24 50 35 32 24',
        'M31 27 50 18 69 27 69 35 50 25 31 35',
        'M31 17 68 31 68 37 31 23',
        'M31 32 69 16 69 24 31 40'
     ];
     shape+='<path d="'+patterns[(p.n-1)%4]+'Z" fill="'+b+'" stroke="#121c29" stroke-width="1.1"/><path d="M50 15v29" stroke="#ffffff99" stroke-width="1"/>'
   }
   if(k==='helmet'&&p.gift)shape+='<path d="M8 29 10 12 19 20 25 7 32 20 42 12 39 29Z" fill="#ffcc56" stroke="#352608" stroke-width="2"/>';
   if(k==='helmet'&&!p.gift){
      const art=['M15 31 31 11 42 21 58 12 69 18 59 16 42 27 32 19','M23 18 52 25 68 14 59 25 28 25','M25 17 52 10 39 17 67 14 26 28 43 20','M20 22h7v5h-7M27 17h7v5h-7M34 22h7v5h-7M41 17h7v5h-7'];
      shape+='<path d="'+art[(p.n-1)%4]+'Z" stroke-width="1" stroke="#20283d" fill="#ffffff"/>'
   }
   return '<svg aria-hidden="true" viewBox="0 0 100 80">'+shape+'</svg>'
 }

 function mirror138({rider,id,slot,parts,title,name,owned,equipped,preview,pick}){
   const dlg=document.createElement('dialog');
   dlg.id='mirror138';dlg.setAttribute('aria-label','Примерка без покупки');
   const turn=slot==='suit'||slot==='helmet'||slot==='visor',bike=!turn&&!['clamp','glove'].includes(slot);
   dlg.innerHTML=`<div class="bay138">
   <header><small></small><button data-compare aria-pressed="false">Сравнить</button><button data-done aria-label="Выйти из примерки">×</button></header>
   <section><canvas aria-label="Поверни модель перетаскиванием или стрелками клавиатуры" tabindex="0"></canvas>
     <span class="loading138" role="status">Готовлю модель…</span>
     <button data-back aria-label="Предыдущая расцветка">‹</button><button data-fwd aria-label="Следующая расцветка">›</button>
     <label>↔&ensp;Вращение</label><button data-zoom aria-pressed="false">${bike?'Весь байк':turn?'Ближе':'Детали'}</button></section>
   <footer><i></i><div aria-live="polite"><b></b><small></small></div><button data-pick>К выбору</button></footer>
   </div>`;
   const q=s=>dlg.querySelector(s),canvas=q('canvas'),msg=q('.loading138');
   document.body.append(dlg);
   let index=Math.max(0,parts.findIndex(p=>p.n===preview)),held=false,zoom=false,stage=null,chooseOnExit=0,queued=0,current=null;
   let yaw=0,tilt=0;
   const equippedItem=parts.find(p=>p.n===equipped)||parts[0];
   q('header small').textContent=name+'   /   '+title;
   const close=()=>{if(dlg.open)dlg.close()};
   const paint=()=>{
     queued=0;if(!dlg.open||!stage)return;
     try{stage.draw(current,yaw,tilt,zoom);msg.hidden=true;dlg.dataset.model=slot+'-'+current.n}
     catch(e){console.warn('Showroom',String(e));msg.textContent='Модель не загрузилась. Вернись в каталог.';msg.hidden=false}
   };
   const schedule=()=>{if(!queued)queued=requestAnimationFrame(paint)};
   function refresh(){
     const p=current=held?equippedItem:parts[index];
     const on=p.n===equipped;
     q('footer i').style.background='linear-gradient(120deg,'+p.base+' 60%,'+p.trim+' 60%)';
     q('footer b').textContent=p.n?p.name:'Заводской';
     q('footer small').textContent=(held?'Установлено':on?'Установлено':owned(p)?'В коллекции':p.cost+' мон. · примерка бесплатно')+'  ·  '+(held?parts.indexOf(p)+1:index+1)+' / '+parts.length;
     q('[data-compare]').disabled=parts[index].n===equipped;
     q('[data-compare]').setAttribute('aria-pressed',String(held));
     q('[data-compare]').textContent=held?'К примерке':'Сравнить';
     q('[data-pick]').textContent=on||held?'В каталог':'Выбрать';
     q('[data-zoom]').setAttribute('aria-pressed',String(zoom));
     q('[data-zoom]').textContent=zoom?(bike?'К детали':'Общий вид'):bike?'Весь байк':turn?'Ближе':'Детали';
     schedule()
   }
   function move(n){index=(index+n+parts.length)%parts.length;held=false;refresh()}
   q('[data-compare]').onclick=()=>{held=!held;refresh()};
   q('[data-done]').onclick=close;
   q('[data-back]').onclick=()=>move(-1);q('[data-fwd]').onclick=()=>move(1);
   q('[data-zoom]').onclick=()=>{zoom=!zoom;refresh()};
   q('[data-pick]').onclick=()=>{if(!held)chooseOnExit=1;close()};
   let drag;
   const norm=(x,n)=>Math.max(-n,Math.min(n,x));
   canvas.onpointerdown=e=>{
     if(e.button!==0||drag)return;
     drag={id:e.pointerId,x:(window.gdPX?.(e)??e.clientX),y:(window.gdPY?.(e)??e.clientY),a:yaw,b:tilt};canvas.setPointerCapture(e.pointerId);
   };
   canvas.onpointermove=e=>{
     if(!drag||drag.id!==e.pointerId)return;
     yaw=drag.a-((window.gdPX?.(e)??e.clientX)-drag.x)*6.48/Math.max(270,Math.min(740,canvas.clientWidth));
     tilt=norm(drag.b+((window.gdPY?.(e)??e.clientY)-drag.y)*1.95/canvas.clientHeight,.56);
     schedule()
   };
   canvas.onpointercancel=canvas.onlostpointercapture=canvas.onpointerup=()=>{drag=null};
   canvas.ondblclick=()=>{yaw=tilt=0;schedule()};
   dlg.onkeydown=e=>{
     e.stopPropagation();
     if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
       e.preventDefault();const n=e.key==='ArrowRight'?1:-1;
       if(e.target===canvas){yaw+=.24*n;schedule()}else move(n)
     }
     if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();tilt=norm(tilt+(e.key==='ArrowUp'?.13:-.13),.56);schedule()}
   };
   const handle=window.ResizeObserver?new ResizeObserver(schedule):null;
   dlg.addEventListener('close',()=>{
     cancelAnimationFrame(queued);handle?.disconnect();window.removeEventListener('resize',schedule);
     stage?.close();dlg.remove();
     if(chooseOnExit)pick(parts[index].n)
   },{once:true});
   dlg.showModal();handle?.observe(canvas);window.addEventListener('resize',schedule);refresh();
   window.__GAR.fitting138({canvas,id,rider,slot}).then(o=>{
     if(!dlg.open){o?.close();return}
     stage=o;schedule()
   }).catch(e=>{
     msg.textContent='Модель недоступна. Вещь можно выбрать в каталоге.';console.warn('Showroom model',String(e))
   })
 }


function show(rider=window.gdRC?.pilot||'A',id=window.gdRC?.current()||'moto140',initial=0,changed=()=>{}){
   if(document.getElementById('tcStore135'))return;
   cache=read();
   const dialog=document.createElement('dialog');dialog.id='tcStore135';dialog.setAttribute('aria-label','Магазин пилота');
   const car=window.gdRC?.catalogue.find(t=>t.id===id)?.name||'Байк';
   let tab=initial,preview=0,waiting=false;
   const allowed=(index)=>index<4||id!=='unicycle'&&(index!==9||!['quad','buggy'].includes(id));
   if(!allowed(tab))tab=0;
   dialog.innerHTML=`<style>
   #tcStore135{box-sizing:border-box;width:min(940px,95vw);height:min(600px,94dvh);max-width:96vw;max-height:96dvh;background:#10141d;color:#eef3f9;border:1px solid #596374;border-radius:16px;padding:0;box-shadow:0 18px 60px #070911bc;font:600 14px GDText,system-ui;touch-action:pan-y;overflow:hidden}
   #tcStore135::backdrop{background:#050813cc}
   #tcStore135 *{box-sizing:border-box}
   #tcStore135 main{height:100%;display:grid;grid-template-columns:minmax(112px,17%) 1fr minmax(170px,26%);grid-template-rows:52px 1fr;grid-template-areas:"head head head" "cats tiles detail"}
   #tcStore135 header{grid-area:head;display:flex;align-items:center;gap:14px;padding:6px 13px;background:linear-gradient(102deg,#30242a,#202737);border-bottom:1px solid #495160}
   #tcStore135 header strong{font:italic 900 19px GDDisplay,system-ui;text-transform:uppercase}
   #tcStore135 header span{margin-left:auto;color:#ffd478}
   #tcStore135 button{cursor:pointer;line-height:1.25;min-width:0;min-height:35px;border:1px solid transparent;color:#eff4fc;font:bold 13px GDText,system-ui;background:#283140;border-radius:8px;padding:8px;touch-action:manipulation}
   #tcStore135 [data-exit]{font-size:22px;line-height:1;width:40px}
   #tcStore135 nav,#tcStore135 section,#tcStore135 aside{min-height:0;min-width:0;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;padding:10px}
   #tcStore135 nav{grid-area:cats;background:#181e29;display:flex;gap:5px;flex-direction:column}
   #tcStore135 nav b{color:#8596ac;letter-spacing:.13em;font-size:10px;padding:5px}
   #tcStore135 nav button{text-align:left;background:none}
   #tcStore135 nav [aria-pressed=true]{background:#ff4a19;color:#fff}
   #tcStore135 section{grid-area:tiles;display:grid;gap:7px;grid-template-columns:repeat(auto-fill,minmax(min(112px,100%),1fr));align-content:start}
   #tcStore135 section button{display:grid;grid-template-rows:auto 1fr auto;gap:3px;text-align:left;background:linear-gradient(135deg,#262e3b,#1a202c);border-color:#343f52}
   #tcStore135 section [aria-pressed=true]{border-color:#ff9035;background:linear-gradient(150deg,#45302b,#252735);box-shadow:inset 0 -2px #ff7331}
   #tcStore135 small{font:600 12px/1.3 GDText,system-ui;color:#afc3da}
   #tcStore135 section small{color:#ffcf6d}
   #tcStore135 svg{display:block;margin:auto;width:100%;height:clamp(46px,13vh,92px);filter:drop-shadow(1px 3px 3px #050712bb)}
   #tcStore135 aside{grid-area:detail;display:flex;gap:8px;flex-direction:column;background:radial-gradient(ellipse 90% 55% at top,#354052,#181e29)}
   #tcStore135 aside b{font:italic 800 18px GDDisplay,system-ui}
   #tcStore135 aside svg{min-height:57px;height:min(18vh,115px);margin:2px 0}
   #tcStore135 [data-buy]{margin-top:auto;background:linear-gradient(105deg,#ff7425,#df3714);min-height:39px}
   #tcStore135 [disabled]{opacity:.6;cursor:default}
   #tcStore135 output{color:#74f1c5;font-size:12px}
   #tcStore135 output:empty{display:none}
   @media(max-height:450px){#tcStore135 main{grid-template-rows:44px 1fr}#tcStore135 section{grid-template-columns:repeat(auto-fill,minmax(89px,1fr))}#tcStore135 aside{gap:5px}#tcStore135 aside svg{height:47px;min-height:38px}#tcStore135 button{padding:6px;font-size:12px}}
   @media(max-width:540px){#tcStore135 main{grid-template-columns:101px 1fr;grid-template-rows:48px 1fr minmax(170px,30%);grid-template-areas:"head head" "cats tiles" "detail detail"}#tcStore135 section{grid-template-columns:repeat(2,minmax(0,1fr))}#tcStore135 aside svg{display:none}#tcStore135 header strong{font-size:15px}#tcStore135 header{gap:6px;padding:4px}#tcStore135 button{font-size:12px;padding:5px}}
   #tcStore135 section{grid-auto-rows:max-content;--art136:clamp(45px,12.5vh,84px)}
   #tcStore135 section button{height:auto;min-height:calc(var(--art136) + 60px);grid-template-rows:var(--art136) max-content max-content;align-content:start;gap:3px;white-space:normal;overflow-wrap:anywhere}
   #tcStore135 section svg{width:100%;height:var(--art136)}
   #tcStore135 section small{display:block;line-height:16px}
   #tcStore135 [data-item]:hover{border-color:#eca55c}
   #tcStore135 section [aria-pressed=true] small{color:#ffde99}
   #tcStore135 aside:has(svg){background:radial-gradient(ellipse 85% 58% at 50% 23%,#455264,#191f2b)}
   #tcStore135 nav button{flex:none;min-height:32px;padding:6px}
   #tcStore135 [data-buy]:enabled{box-shadow:inset 0 1px #ffcd70,0 3px 8px #0c1019}
   @media(max-height:450px){
     #tcStore135 section button{min-height:calc(var(--art136) + 54px)}
     #tcStore135 nav{gap:2px;padding:6px}
     #tcStore135 nav button{min-height:28px;padding:5px}
     #tcStore135 nav b{padding:3px}
     #tcStore135 aside{padding:8px}
     #tcStore135 aside [data-buy]{position:sticky;bottom:0;flex:none}
   }
   @media(max-height:340px){
     #tcStore135 aside svg{height:42px;min-height:32px}
     #tcStore135 aside small{font-size:11px}
     #tcStore135 aside b{font-size:16px}
     #tcStore135 aside [data-buy]{min-height:34px}
   }
   #tcStore135 aside [data-fit138]{flex:none;border-color:#75aaca;background:#1a3347;color:#d2f4ff;font-weight:800;min-height:36px;padding:4px 6px}
   #tcStore135 aside [data-fit138]:hover{background:#234862}
   #mirror138{--h:clamp(46px,10vmin,62px);--s:clamp(37px,9vmin,52px);--pd:clamp(9px,2vmin,19px);
     position:fixed;inset:0;margin:auto;width:min(95vw,1072px);height:min(94dvh,718px);max-height:95dvh;max-width:97vw;padding:0;
     background:#131a26;border:1px solid #5e728a;color:#f6f9ff;box-shadow:0 18px 80px #0007;border-radius:15px;font:650 clamp(13px,3vmin,17px)/1.2 GDText,system-ui;overflow:hidden}
   #mirror138::backdrop{background:rgba(3,7,15,.86)}
   #mirror138 *{box-sizing:border-box}
   #mirror138 .bay138{display:grid;grid-template-rows:var(--h) minmax(0,1fr) calc(var(--h) + 9px);height:100%}
   #mirror138 header,#mirror138 footer{display:flex;align-items:center;gap:var(--pd);padding:0 var(--pd);min-width:0}
   #mirror138 header{background:#1d2636;border-bottom:1px solid #526378}
   #mirror138 header small{min-width:0;flex:1;color:#d7e8f6}
   #mirror138 footer{border-top:1px solid #526378;background:#151e2c}
   #mirror138 footer div{min-width:0;flex:1}
   #mirror138 footer i{width:var(--s);height:calc(var(--s)*.74);border-radius:7px;transform:skew(-8deg);border:1px solid #eee6}
   #mirror138 footer b{display:block;color:white;font:italic 800 clamp(16px,4.45vmin,26px)/1.12 GDDisplay,system-ui}
   #mirror138 footer small,#mirror138 header small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:clamp(11px,2.84vmin,15px)}
   #mirror138 footer small{color:#ffd8a8;padding-top:2px}
   #mirror138 button{color:#fff;border:1px solid #59718e;background:#212f42;border-radius:9px;font:inherit;padding:0 .84em;min-height:var(--s);cursor:pointer;touch-action:manipulation;transition:background .13s}
   #mirror138 button:disabled{opacity:.48;cursor:default}
   #mirror138 button[aria-pressed=true],#mirror138 button:hover:enabled{background:#375975;color:white}
   #mirror138 button:active:enabled{background:#435e77}
   #mirror138 button[data-pick]{background:linear-gradient(135deg,#ff722e,#de3212);box-shadow:inset 0 1px #ffd485;border-color:#ff9962;min-width:clamp(88px,22vw,174px)}
   #mirror138 button[data-done]{width:var(--s);font:800 1.36em/1 system-ui;padding:0}
   #mirror138 section{position:relative;isolation:isolate;min-height:0;min-width:0;overflow:hidden;background:radial-gradient(ellipse at 50% 32%,#536579,#2c3c50 52%,#0d1724)}
   #mirror138 section::before{content:"";position:absolute;bottom:-75%;left:-15%;width:130%;height:100%;background:radial-gradient(ellipse at center top,#839ab4ae,#33465a44 52%,transparent 72%);border-radius:55%;z-index:-1}
   #mirror138 canvas{position:absolute;inset:0;display:block;width:100%!important;height:100%!important;touch-action:none;cursor:grab}
   #mirror138 canvas:active{cursor:grabbing}
   #mirror138 section button{position:absolute;top:50%;transform:translateY(-50%);border-radius:50%;width:var(--s);padding:0;background:#131e2caa;line-height:1;font-size:1.67em}
   #mirror138 section [data-back]{left:var(--pd)}
   #mirror138 section [data-fwd]{right:var(--pd)}
   #mirror138 section button[data-zoom]{width:auto;border-radius:9px;padding:0 .85em;top:auto;bottom:var(--pd);right:var(--pd);transform:none;font-size:.88em}
   #mirror138 section label{position:absolute;bottom:calc(var(--pd) + .64em);left:var(--pd);font-size:.84em;color:#deebfa;pointer-events:none;text-shadow:1px 2px 3px #081725}
   #mirror138 .loading138{position:absolute;width:66%;top:48%;left:17%;text-align:center;color:#fff;text-shadow:1px 2px 4px black;pointer-events:none}
   #mirror138 :focus-visible{outline:3px solid #ffd176;outline-offset:-3px}
   @media(max-height:352px){#tcStore135 aside [data-fit138]{min-height:30px}#tcStore135 aside [data-fit138]~small:last-of-type{display:none}}
   @media(max-width:470px){#mirror138 footer i{display:none}#mirror138 header button{font-size:.9em}#mirror138 footer small{font-size:10.5px}}


   </style><main><header><strong>Мастерская</strong><span></span><button aria-label="Закрыть" data-exit>×</button></header><nav aria-label="Категории"></nav><section aria-label="Каталог"></section><aside></aside></main>`;
   document.body.appendChild(dialog);
   const el=s=>dialog.querySelector(s),slots=el('nav'),tiles=el('section'),detail=el('aside');
   const target=()=>tab<4?rider:id;
   function refresh(message=''){
     const [slot,title,amount,,desc]=catalogue[tab];
     const equipped=get(target(),slot)?.n||0,balance=coins();
     el('header span').textContent=balance+' мон.';
     const parts=Array.from({length:amount+1},(_,n)=>item(slot,n));
     if(slot==='helmet')for(let i=0;i<5;i++)if(tcCareer136.prize(i)||cache?.owned['helmet-'+(i+13)])parts.push(item(slot,i+13));
     const own139=13+'ABCD'.indexOf(rider);
     if(slot==='suit'&&own139>=13&&window.tcCrew139.skinReady(rider,own139))parts.push(item('suit',own139));
     const owned=p=>p.n===0||p.gift||cache?.owned[p.tag]===true;
     tiles.innerHTML=parts.map(p=>`<button data-item="${p.n}" aria-pressed="${preview===p.n}">${p.n?art(p):'<svg viewBox="0 0 100 80"><path d="M33 28a20 20 0 1 1 0 26M33 12v18h18" fill="none" stroke="#aab9ca" stroke-width="5"/></svg>'}<span>${p.n?p.name:'Заводской'}</span><small>${equipped===p.n?'✓ Выбрано':owned(p)?'В коллекции':p.cost+' мон.'}</small></button>`).join('');
     const p=parts.find(o=>o.n===preview)||parts[0],cost=owned(p)?0:p.cost,equippedNow=preview===equipped;
     detail.innerHTML=`<small>${tab<4?pilots['ABCD'.indexOf(rider)]:car} · ${title}</small>${p.n?art(p):''}<b>${p.n?p.name:'Заводской'}</b><small>${desc}</small><small>${p.owner?'Именной костюм за мастерство':(tab<4?'Для всех гонщиц':'Для совместимых моделей')+' · покупка один раз'}</small><output role="status"></output><button data-buy ${(!cache||equippedNow||cost>balance)?'disabled':''}>${!cache?'Нет доступа к сохранениям':equippedNow?'✓ Установлено':cost>balance?'Нужно ещё '+(cost-balance)+' мон.':cost?'Купить и надеть · '+cost:'Установить'}</button>`;
     if(tab>=4&&cost<=balance&&cost)el('[data-buy]').textContent='Купить и поставить · '+cost;
     if(window.__GAR?.fitting138){
       const fit=document.createElement('button');fit.dataset.fit138='';fit.textContent='Примерить в 3D';
       fit.onclick=()=>{
         if(waiting||document.getElementById('mirror138'))return;
         mirror138({rider,id,slot,parts,title,name:tab<4?pilots['ABCD'.indexOf(rider)]:car,owned,equipped,preview,
           pick:value=>{preview=value;refresh();detail.scrollTop=0;el('[data-fit138]')?.focus({preventScroll:true})}})
       };
       detail.querySelector('svg')?.remove();detail.querySelector('b').after(fit)
     }
     el('output').textContent=message;
     el('[data-buy]').onclick=async()=>{
       if(waiting)return;waiting=true;
       const group=target();
       try{
         const ok=await shop126(()=>save(group,slot,p.n,cost));
         if(ok){
           if((tab===1||tab===2)&&preview!==0)try{localStorage.setItem('tc:gear:'+rider,'true')}catch{}
           window.dispatchEvent(new CustomEvent('tcLoadout135',{detail:{id,rider,slot}}));
           changed();
         }
         cache=read();
         refresh(ok?(cost?'Куплено · −'+cost+' мон.':'Готово'):'Не удалось сохранить. Проверь баланс и повтори.')
       }catch{refresh('Ошибка сохранения. Попробуй снова.')}finally{waiting=false}
     }
   }
   slots.innerHTML=catalogue.map((a,i)=>allowed(i)?(i===0?'<b>ПИЛОТ</b>':i===4?'<b>БАЙК</b>':'')+'<button data-cat="'+i+'">'+a[1]+'</button>':'').join('');
   function switchTab(i){
     tab=i;preview=get(target(),catalogue[i][0])?.n||0;
     slots.querySelectorAll('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.cat===i)));
     refresh();tiles.scrollTop=0;detail.scrollTop=0
   }
   switchTab(tab);
   slots.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
   tiles.onclick=e=>{const b=e.target.closest('[data-item]');if(b&&!waiting){preview=+b.dataset.item;refresh();detail.scrollTop=0}};
   slots.onclick=e=>{const b=e.target.closest('[data-cat]');if(b&&!waiting)switchTab(+b.dataset.cat)};
   el('[data-exit]').onclick=()=>{if(!waiting)dialog.close()};
   dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'&&waiting)e.preventDefault()});
   dialog.showModal()
 }
 function helmet(id,kit){
   const shell=get(id,'helmet'),visor=get(id,'visor');
   return shell?[shell.base,shell.trim,'#101726',visor?.base||shell.trim,kit[4]]:[...kit.slice(0,3),visor?.base||kit[3],kit[4]]
 }
 function refresh(){cache=read()}
 window.addEventListener('pageshow',refresh);
 window.addEventListener('storage',e=>{if(e.key===key)refresh()});
 function equipGift(rider,index){
   if(!/^[ABCD]$/.test(rider)||!tcCareer136.prize(index)||!save(rider,'helmet',13+index,0))return false;
   try{localStorage.setItem('tc:gear:'+rider,'true')}catch{return false}
   window.dispatchEvent(new CustomEvent('tcLoadout135',{detail:{rider,slot:'helmet'}}));return true
 }
 return {show,get,helmet,catalogue,item,sample138,equipGift}
})();

// Local dimensions in metres, handlebar axis is X. Both cameras use one glove mesh per hand.
window.tcCockpit135=(()=>{
 'use strict';
 // Woven twill and rubber, repeated in glove-local space to avoid crawl.
let fabric,composite141;
function weave(T){
 if(fabric)return fabric;
 const tile=document.createElement('canvas');tile.width=tile.height=128;
 const c=tile.getContext('2d');c.fillStyle='#595e65';c.fillRect(0,0,128,128);
 for(let y=-1;y<=16;y++)for(let x=-1;x<=16;x++){
  c.save();c.translate(8*x+4,8*y+4);c.rotate(((x+y)&1?-.68:.89));
  const g=c.createLinearGradient(-3,0,4,0);
  g.addColorStop(0,'#898b8e');g.addColorStop(.27,'#e4e6e8');g.addColorStop(.56,'#fafafa');g.addColorStop(1,'#9a9da2');
  c.fillStyle=g;c.fillRect(-3.6,-5,7.2,10);
  c.fillStyle='#40434a4d';c.fillRect(-1.5,-5,.74,10);c.fillRect(1,-5,.66,10);
  c.restore()
 }
 fabric=new T.CanvasTexture(tile);fabric.wrapS=fabric.wrapT=T.RepeatWrapping;
 fabric.anisotropy=4;return fabric
}
function composite(T){
 if(composite141)return composite141;
 const cv=document.createElement('canvas');cv.width=cv.height=256;
 const ctx=cv.getContext('2d');
 ctx.fillStyle='#32373c';ctx.fillRect(0,0,256,256);
 for(let j=-1;j<17;j++)for(let i=-1;i<17;i++){
  ctx.save();ctx.translate(i*16+8,j*16+8);if((i+j)%2)ctx.rotate(Math.PI/2);
  const g=ctx.createLinearGradient(-8,-8,-8,8);
  g.addColorStop(0,'#46484e');g.addColorStop(.45,(i+j)%2?'#969ba2':'#d0d6da');g.addColorStop(1,'#5f6773');
  ctx.fillStyle=g;ctx.fillRect(-8,-8,16,16);
  ctx.fillStyle='#22283792';for(let n=-8;n<8;n+=4)ctx.fillRect(n,-8,1.35,16);
  ctx.restore()
 }
 const map=new T.CanvasTexture(cv);map.wrapS=map.wrapT=T.RepeatWrapping;
 map.repeat.set(9,9);map.rotation=.65;map.anisotropy=4;
 return composite141=map
}

function glove(T,parent,s,x,y,z=0){
   const vertex=[],normals=[],uv=[],faces=[],colors=[],dyed=[];
   const graphite=0x1b202b,shadow=0x0b0d14,gun=0x353c49,pearl=0xa3b1ba,ink=0x515b6a;
   function loft(rows,col,n=12,sq=1){
     const start=vertex.length/3;
     const pow=v=>Math.sign(v)*Math.abs(v)**sq;
     const color=new T.Color(col===-1?0x1a9ad0:col);
     for(let i=0;i<rows.length;i++){
       const r=rows[i],p=rows[i?i-1:i],q=rows[Math.min(i+1,rows.length-1)];
       const ty=q[1]-p[1],tz=q[2]-p[2],len=Math.hypot(ty,tz)||1;
       for(let j=0;j<n;j++){
         const t=j*Math.PI*2/n,c=pow(Math.cos(t)),d=pow(Math.sin(t));
         const u=r[0]+r[3]*c,v=r[1]-r[4]*d*tz/len,w=r[2]+r[4]*d*ty/len;
         vertex.push(s*(x+u),y+v,z+w);
         uv.push(u*6.45+(v-w*.55)*1.63,(v-w*.55)*4.1-u*.93);
         const shade=(r[5]||1)*(.78+.22*d);
         if(col===-1)dyed.push([colors.length,shade]);
         colors.push(color.r*shade,color.g*shade,color.b*shade);
         if(i){
           const k=start+i*n+j,h=start+i*n+(j+1)%n;
           if(s===1)faces.push(k-n,k,h-n,h-n,k,h);else faces.push(k-n,h-n,k,h-n,h,k)
         }
       }
     }
   }
   const cuff=(a,b,w,d,color)=>loft([[.009,a-.002,.052-a*.59,w*.92,d*.89],[.009,a,.052-a*.59,w,d],[.009,b,.052-b*.59,w,d],[.009,b+.001,.052-b*.59,.047,.028]],color,14,.72);
   loft([[.065,-.34,.234,.08,.07],[.044,-.231,.18,.068,.061],[.023,-.156,.146,.059,.048],[.016,-.133,.131,.061,.049,.8],[.015,-.126,.128,.058,.046],[.013,-.11,.118,.054,.041],[.01,-.072,.094,.045,.038]],graphite,16,.77);
   cuff(-.119,-.11,.059,.049,-1);
   cuff(-.105,-.101,.058,.047,pearl);
   cuff(-.096,-.06,.057,.047,shadow);
   cuff(-.095,-.069,.058,.048,gun);
   cuff(-.087,-.084,.059,.048,ink);
   loft([[.011,-.084,.102,.048,.036],[.009,-.066,.092,.05,.036],[.006,-.043,.078,.054,.035],[.003,-.018,.063,.062,.038],[.002,.003,.05,.066,.038],[.002,.021,.038,.067,.033],[.002,.034,.023,.064,.027],[0,.037,.007,.052,.015],[0,.031,.002,.009,.003]],graphite,16,.65);
   // Thumb folds below the grip, fingers wrap forward in a descending knuckle arc.
   loft([[-.031,-.048,.079,.017,.012],[-.05,-.028,.062,.025,.021],[-.062,-.013,.043,.021,.019],[-.068,-.008,.024,.018,.017],[-.069,-.009,.004,.015,.014],[-.062,-.016,-.011,.01,.008],[-.059,-.018,-.012,.004,.002]],gun);
   for(let i=0;i<4;i++){
     const l=(i-1.5)*.031,t=[.005,.007,.003,-.006][i],w=[.016,.0164,.0155,.0134][i];
     const chain=[[l,.012+t,.052,.94*w,.014],[l,.034+t,.037,w,.017],[l,.042+t,.02,1.01*w,.016],[l,.043+t,.004,w,.015],[l,.036+t,-.015,w*.94,.013],[l,.027+t,-.026,.94*w,.013],[l,.014+t,-.036,w*.9,.012],[l,-.006+t,-.037,w*.85,.012],[l,-.018+t,-.023,.75*w,.011],[l,-.021+t,-.017,.004,.003]];
     loft(chain,gun,10,.76);
     loft([[l,.034+t,.037,.01,.004],[l,.045+t,.03,.014,.01],[l,.052+t,.014,.013,.009],[l,.052+t,.003,.012,.008],[l,.045+t,-.005,.008,.002]],i===0?-1:graphite,10,.65);
     loft([[l,.022+t,.065,.011,.003],[l,.03+t,.06,.014,.011],[l,.041+t,.047,.014,.012],[l,.042+t,.036,.009,.005]],shadow,10,.66);
     loft([[l,.025+t,.072,.009,.002],[l,.032+t,.068,.012,.006],[l,.04+t,.056,.012,.007],[l,.044+t,.047,.008,.003]],ink,10,.61);
     loft([[l,.035+t,.069,.009,.001],[l,.038+t,.067,.008,.002]],pearl,8,.66)
   }
   loft([[.001,-.052,.113,.026,.002],[0,-.044,.11,.043,.009],[0,-.023,.099,.057,.011],[0,.007,.081,.061,.011],[0,.02,.072,.052,.004]],shadow,14,.67);
   loft([[.002,-.045,.119,.03,.003],[0,-.035,.113,.041,.005],[0,-.015,.104,.055,.01],[0,.008,.089,.055,.008],[0,.016,.08,.048,.004]],gun,14,.68);
   for(const side of [-1,1]){
     loft([[side*.013,-.036,.122,.004,.002],[side*.021,-.031,.121,.007,.003],[side*.04,-.009,.108,.007,.004],[side*.049,.004,.098,.004,.002]],-1,8);
     loft([[side*.007,-.019,.116,.004,.001],[side*.012,-.013,.114,.005,.002],[side*.027,.003,.102,.006,.003],[side*.028,.005,.101,.004,.002]],pearl,8);
   }
   // Sculpted protection panels, stitched thumb gusset and wraparound wrist closure.
for(let side of [-1,1]){
 loft([[side*.031,-.048,.112,.003,.002],[side*.046,-.032,.105,.005,.006],[side*.056,-.01,.091,.005,.006],[side*.059,.011,.071,.003,.002]],graphite,8,.68);
 for(let j=0;j<6;j++){
  const v=j/6,u=side*(.043+.015*v),h=-.039+.046*v,r=.111-.025*v;
  loft([[u,h,r,.0016,.0014],[u+side*.0012,h+.004,r-.002,.0017,.0013]],j%2?ink:pearl,4)
 }
}
for(let j=0;j<3;j++){
 const y0=-.061+j*.008;
 loft([[.004,y0,.124-j*.002,.024,.001],[.004,y0+.002,.125-j*.002,.032,.0023],[.004,y0+.004,.12-j*.002,.027,.001]],j===1?ink:shadow,10,.63)
}
loft([[-.043,-.044,.094,.004,.002],[-.057,-.026,.078,.006,.004],[-.069,-.012,.057,.004,.004],[-.077,-.012,.038,.003,.001]],-1,8);
for(let i=0;i<4;i++){
 const u=(i-1.5)*.031,t=[.005,.007,.003,-.006][i];
 loft([[u,.01+t,.079,.009,.002],[u,.013+t,.078,.011,.004],[u,.02+t,.075,.009,.002]],graphite,8,.67);
 loft([[u,.019+t,.076,.011,.001],[u,.0215+t,.075,.012,.0018],[u,.023+t,.074,.01,.001]],i===0?-1:ink,8,.67)
}


const mesh=new T.BufferGeometry();
   mesh.setAttribute('position',new T.Float32BufferAttribute(vertex,3));mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   mesh.setIndex(faces);mesh.computeVertexNormals();
   const tint=new T.Float32BufferAttribute(colors,3);
   mesh.setAttribute('color',tint);
   const mat=new T.MeshStandardMaterial({map:weave(T),bumpMap:weave(T),bumpScale:.00018,vertexColors:true,roughness:.57,metalness:.115,side:T.DoubleSide});
   const hand=new T.Mesh(mesh,mat);hand.name='TC | Enduro glove';parent.add(hand);
   let old;
   return color=>{
      if(old===color)return;old=color;
      const c=new T.Color(color);
      for(const [i,k]of dyed)tint.setXYZ(i/3,c.r*k,c.g*k,c.b*k);
      tint.needsUpdate=true
   }
 }
 function face(T,pod){
   const shape=new T.Shape(),w=.139,h=.067;
   shape.moveTo(-w+.016,-h);shape.lineTo(w-.016,-h);shape.lineTo(w,-h+.016);
   shape.lineTo(w,h-.013);shape.lineTo(w-.013,h);shape.lineTo(-w+.013,h);shape.lineTo(-w,h-.013);
   shape.lineTo(-w,-h+.016);shape.closePath();
   const geo=new T.ExtrudeGeometry(shape,{depth:.023,bevelSegments:2,bevelSize:.003,bevelThickness:.004});
   const housing=new T.Mesh(geo,new T.MeshStandardMaterial({map:composite(T),color:0x344150,metalness:.43,roughness:.32}));
   housing.position.set(0,.021,.004);pod.add(housing);
   const metal=new T.MeshStandardMaterial({color:0x87909d,metalness:.72,roughness:.34});
   const bolt=new T.CylinderGeometry(.004,.004,.003,6).rotateX(Math.PI/2);
   for(const x of [-.128,.128])for(const y of [-.042,.042]){
     const screw=new T.Mesh(bolt,metal);screw.position.set(x,.022+y,.032);pod.add(screw)
   }
 }
 function draw(c,tex,speed,rev,gear,shift,ev,hint,accent){
   const k=Math.round(Math.min(1,Math.max(0,rev||0))*25);
   const value=[speed,k,gear,!!shift,ev,hint,accent].join('/');
   if(tex.userData.last===value)return;
   tex.userData.last=value;
    c.save();c.scale(2,2);
 const screen=c.createLinearGradient(0,0,35,108);
 screen.addColorStop(0,'#283746');screen.addColorStop(.54,'#0a131f');screen.addColorStop(1,'#04070d');
 c.fillStyle=screen;c.fillRect(0,0,256,108);
 const shape=(pts,col)=>{c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.closePath();c.fillStyle=col;c.fill()};
 const hot=!ev&&k>=22;
 const gearColor=shift?'#fff':accent;
 shape([[6,31],[69,31],[56,99],[6,99]],gearColor);
 shape([[9,35],[26,35],[12,56],[9,56]],'#ffffff49');
 shape([[57,98],[70,31],[75,31],[62,98]],'#daeafa77');
 for(let i=0;i<25;i++){
  const u=9.5+i*9.54,h=6+Math.min(12,.68*i);
  shape([[u,23],[u+3,23-h],[u+10.5,23-h],[u+7.5,23]],i>=k?'#3b4a59':i>20&&!ev?'#ff572e':accent)
 }
 c.fillStyle='#ffffff29';c.fillRect(6,25,244,1);
 c.textAlign='center';c.fillStyle='#081421';c.font='900 italic '+(gear.length>1?31:55)+'px Arial';c.fillText(gear,34,84,51);
 c.textAlign='right';c.fillStyle='#f8feff';c.font='italic 900 70px Arial';c.fillText(speed,196,89,121);
 c.font='bold 15px Arial';c.fillStyle='#d2e5f9';c.fillText('км/ч',246,85);
 c.fillStyle=hot?'#ff7046':accent;c.font='italic 900 18px Arial';c.fillText(ev?'EV':shift?'▲':'TC',246,56);
 c.fillStyle=hot?'#ff5622':'#6494ae';c.fillRect(203,61,42,2);
 shape([[7,0],[160,0],[52,108],[7,108]],'#c4dfff0b');
 c.fillStyle='#dcf9ff18';c.fillRect(0,1,256,2);

if(hint){c.fillStyle='#ffbc36';c.fillRect(0,0,256,108);c.fillStyle='#151224';c.textAlign='center';c.font='900 46px Arial';c.fillText(hint,128,72)}
   c.restore();tex.needsUpdate=true
 }
 return {glove,face,draw}
})();

// Side-view topsoil. The strip follows the exact physics spline. Texture coordinates
// are in metres and never follow the camera. One cached ribbon and two feathered contacts.
window.tcSurface135=(()=>{
 'use strict';
 const cap=(x,a,b)=>Math.max(a,Math.min(b,x));
 let serial=-1,motion=1,look=0,tip=0;
 function framing(id,dt,v,ground,bx,by,slow){
   const speed=cap(v/19,0,1),rise=cap(by-ground(bx)-.45,0,5);
   const trend=ground(bx+4+4*speed)-ground(bx);
   const air=cap((rise-.13)/2,0,1);
   const spread=slow?1:.87+.145*speed+.095*air;
   const lead=slow?0:cap((speed-.31)*1.36+air*.32,-.32,.95);
   const aim=slow?0:cap(.25*trend-.14*rise,-.95,.62);
   if(serial!==id||!Number.isFinite(motion+look+tip)){
     serial=id;motion=spread;look=lead;tip=aim
   }else{
     const s=cap(dt,0,.075);
     motion+=(spread-motion)*(1-Math.exp(-s*(motion>spread?2:4)));
     look+=(lead-look)*(1-Math.exp(-s*4.4));tip+=(aim-tip)*(1-Math.exp(-s*3.2))
   }
   return {scale:motion,lead,tip}
 }
 function build(T){
   const root=new T.Group(),N=448,segment=.08;
   root.name='Trail | berm and wheel contacts';
   const pos=new Float32Array((N+1)*6),uv=new Float32Array((N+1)*4),idx=[];
   const geo=new T.BufferGeometry(),p=new T.BufferAttribute(pos,3),u=new T.BufferAttribute(uv,2);
   for(let i=0;i<N;i++){const a=2*i;idx.push(a,a+1,a+2,a+2,a+1,a+3)}
   geo.setAttribute('position',p);geo.setAttribute('uv',u);geo.setIndex(idx);
   const mat=new T.MeshBasicMaterial({transparent:true,depthWrite:false,fog:false,toneMapped:false,side:T.DoubleSide});
   const band=new T.Mesh(geo,mat);band.frustumCulled=false;band.renderOrder=-1985;root.add(band);
   const cache=new Map();
   function material(theme){
     const biome=['snow','mud','night','desert'].includes(theme)?theme:'loam';
     if(cache.has(biome))return cache.get(biome);
     const colors=({snow:['#fff','#c2d4df','#6f839b'],loam:['#e1b879','#875533','#37241e'],mud:['#b19671','#563e2b','#1f1d21'],night:['#90a6af','#454b56','#1c2633'],desert:['#ffdc99','#bd7844','#653d2e']})[biome];
     // The lip follows the collision contour. Density falls away into the underlying terrain.
const c=document.createElement('canvas');c.width=1024;c.height=160;
const ctx=c.getContext('2d');
let seed=939;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const ice=biome==='snow',arid=biome==='desert',wet=biome==='mud';
const shade=biome==='night',dryGrass=arid||ice;
const grass141=shade?['#202837','#425255','#566869']:dryGrass?['#7b5939','#baa266','#d8be88']:wet?['#312d22','#4a5429','#716836']:['#43431e','#696b2e','#aaa14b'];
const ridge=x=>Math.sin(x*.01840777)+.41*Math.cos(x*.0552233)+.34*Math.sin(x*.085903);
const g=ctx.createLinearGradient(0,0,0,160);
for(const [n,v] of [[0,colors[0]+'00'],[.088,(ice?'#f9fdff':colors[0])+'00'],[.112,(ice?'#f9fdff':colors[0])+'be'],[.165,colors[1]+'be'],[.21,colors[2]+'9b'],[.45,colors[2]+'4b'],[1,colors[2]+'00']])g.addColorStop(n,v);
ctx.fillStyle=g;ctx.fillRect(0,0,1024,160);
function stroke141(x,y,a,b,k,c){
 ctx.lineWidth=k;ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke()
}
function face141(pts,color){
 ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(...pts[0]);
 for(let i=1;i<pts.length;i++)ctx.lineTo(...pts[i]);
 ctx.closePath();ctx.fill()
}
for(let i=0;i<2950;i++){
 const x=rand()*1024,y=rand()**2*105+17,w=rand()**4*11+.6,h=rand()*1.83+.56;
 ctx.globalAlpha=(.24+rand()*.64)*(1-y/140);
 ctx.fillStyle=colors[2];ctx.fillRect(x,y+1.25,w,h);
 ctx.fillStyle=colors[rand()>.4?0:1];ctx.fillRect(x+.2,y,w*.85,h*.71)
}
for(let j=0;j<110;j++){
 const x=rand()*1024,y=16+rand()*8;
 ctx.globalAlpha=.13+rand()*.29;
 stroke141(x,y,x+3+rand()*37,y+.63*rand(),.52+.97*rand(),colors[j%3])
}
for(let i=0;i<425;i++){
 const x=rand()*1024,y=26+rand()**1.85*97+3*ridge(x);
 const w=(1.12+rand()**3*(8+.17*(y-23)))*(.77+.15*ridge(x)),h=w*(.23+.47*rand());
 const a=[x-w,y],b=[x-w*.57,y-.98*h],d=[x+.28*w,y-h*1.12],e=[x+.92*w,y-.38*h],f=[x+w*.72,y+.34*h],v=[x-.38*w,y+.44*h],q=[x-.18*w,y-.32*h];
 const opacity=(.64+.36*rand())*(1-y/162);
 ctx.globalAlpha=opacity;ctx.fillStyle=colors[2];ctx.beginPath();ctx.ellipse(x+.11*w,y+.39*h,1.12*w,.66*h,0,0,7);ctx.fill();
 face141([a,b,d,e,f,v],colors[1]);face141([d,e,f,v,q],colors[2]);
 ctx.globalAlpha=opacity*(.36+.44*rand());face141([a,b,d,q],colors[0]);face141([q,d,e],colors[1]);
 ctx.globalAlpha=opacity*.79;stroke141(b[0],b[1],d[0],d[1],.6,colors[0])
}
for(let j=0;j<(ice?5:arid?17:45);j++){
 const x=rand()*1024,band=43+11*ridge(x)+42*rand()**2;
 const count=11+24*rand();
 for(let k=0;k<count;k++){
  const dx=x+rand()*35-17,y=band+rand()*10,len=Math.min(y-11,5+rand()**1.2*27),shift=rand()*17-9;
  ctx.globalAlpha=(.5+.49*rand())*(1-y/150);const u=Math.min(2,Math.floor(rand()*3));
  face141([[dx-1.7,y],[dx-1+shift*.26,y-len*.66],[dx+shift,y-len],[dx+1.42,y]],grass141[u]);
  if(!dryGrass&&k%9===0)stroke141(dx+shift,y-len,dx+shift+1,y-len-2,2,shade?'#a2afbd':'#e5ce86')
 }
}
ctx.globalAlpha=1;

const m=new T.CanvasTexture(c);m.encoding=T.sRGBEncoding;m.wrapS=T.RepeatWrapping;m.anisotropy=2;
     cache.set(biome,m);return m
   }
   const shade=document.createElement('canvas');shade.width=128;shade.height=32;
   const ctx=shade.getContext('2d');ctx.scale(1,.25);
   const g=ctx.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#100c0bfa');g.addColorStop(.3,'#110c0ecf');g.addColorStop(1,'#0b0c1200');
   ctx.fillStyle=g;ctx.fillRect(0,0,128,128);const shadow=new T.CanvasTexture(shade);
   const sheet=new T.PlaneGeometry(1,1);
   const pads=[-1,1].map(()=>{
     const m=new T.Mesh(sheet,new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:shadow,toneMapped:false,fog:false}));
     root.add(m);m.renderOrder=-1970;return m
   });
   let lastX=NaN,prior;
   function update(cx,ground,theme,key,wheels){
     mat.map=material(theme);
     if(prior!==key||!Number.isFinite(lastX)||Math.abs(cx-lastX)>3.9){
       const start=Math.floor(cx/segment)-N/2;
       for(let i=0;i<=N;i++){
        const x=(start+i)*segment,y=ground(x);
        p.setXYZ(2*i,x,y+.114,-1.28);p.setXYZ(2*i+1,x,y-.911,-1.28);
        const meters=(start+i)/132-Math.floor(start/132);
        u.setXY(2*i,meters,1);u.setXY(2*i+1,meters,0)
       }
       p.needsUpdate=u.needsUpdate=true;lastX=cx;prior=key
     }
     for(let i=0;i<2;i++){
       const o=pads[i],w=wheels[i];if(!w){o.visible=false;continue}
       const x=w[0],y=ground(x),gap=Math.max(0,w[1]-y-w[2]);
       o.visible=gap<1.3;if(!o.visible)continue;
       o.position.set(x,y-.017,-.64);o.rotation.z=Math.atan2(ground(x+.11)-ground(x-.11),.22);
       o.scale.set(.80+gap*.45,.102+gap*.072,1);o.material.opacity=.85*Math.exp(-gap*2.7)
     }
   }
   return {root,update}
 }
 return {framing,build}
})();

// Open world. One passport stamp per road, separate daily contracts.
// Credit only distance emitted by the driving simulation, never a teleport or camera move.
window.tcTour135=(()=>{
 'use strict';
 const key='tc:career:tour135',metres=100;
 const numeric=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0?x:0;
 const valid=id=>Number.isInteger(id)&&id>=0&&id<40;
 const count=v=>Object.values(v).filter(x=>x>=metres).length;
 const today=()=>{const t=new Date();return Math.round(Date.UTC(t.getFullYear(),t.getMonth(),t.getDate())/86400000)};
 function clean(v,day){
   const current=Number.isInteger(v?.day)&&v.day>=day;
   function roads(o){
     const dst={};
     for(let i=0;i<40;i++)if(numeric(o?.[i]))dst[i]=Math.min(metres,o[i]);
     return dst
   }
   return {day:current?v.day:day,all:roads(v?.all),roads:roads(current?v.roads:null),
      distance:current?Math.min(2000,numeric(v.distance)):0,stunts:current?Math.min(250,numeric(v.stunts)):0,
      win:current&&v.win===true,paid:current?numeric(v.paid)&7:0}
 }
 function read(day){
   try{
     const src=JSON.parse(localStorage.getItem(key));
     if(src!==null&&(!src||typeof src!=='object'||Array.isArray(src)||!src.all||!src.roads))return null;
     return clean(src,day)
   }catch{return null}
 }
 function orders(a){
   const d=[600,800,700,1000][a.day%4],n=Math.min(2+a.day%2,tcTracks144.world({season:1,index:1})?(tcTracks144.world({season:1,index:2})?3:2):1),points=[35,45,55][a.day%3];
   return [
     ['Пробег',Math.min(d,Math.floor(a.distance)),d,' м',12,'Набери дистанцию в свободной езде'],
     ['Разведка',Math.min(n,count(a.roads)),n,n===1?' дорога':' дороги',18,n===1?'Проедь 100 м по первой дороге':'По 100 м на разных дорогах'],
     ['Шоу',a.win?points:Math.min(points,Math.floor(a.stunts)),points,' очк.',24,'Набери очки за трюки или победи соперника']
   ]
 }
 function reward(a,batch){
   const was=count(a.all);
   for(const [road,delta] of Object.entries(batch.roads)){
     if(!valid(+road))continue;
     for(const obj of [a.all,a.roads])obj[road]=Math.min(metres,(obj[road]||0)+numeric(delta))
   }
   a.distance=Math.min(2000,a.distance+numeric(batch.distance));a.stunts=Math.min(250,a.stunts+numeric(batch.stunts));
   if(batch.win)a.win=true;
   const now=count(a.all),stamps=now-was;
   let pay=5*stamps+15*(Math.floor(now/5)-Math.floor(was/5));
   const names=[];
   if(stamps)names.push('Атлас '+now+'/40');
   orders(a).forEach(([name,x,target,,price],i)=>{
     if(x>=target&&!(a.paid&(1<<i))){a.paid|=1<<i;pay+=price;names.push(name)}
   });
   return {pay,names}
 }
 function attach({tracks,hud,freeze,showMap,ledger,sprint,allowed=tcTracks144.world}){
   const fresh=day=>({day,distance:0,roads:{},stunts:0,win:false});
   let day=today(),state=read(day)||clean(null,day),pending=fresh(day),clock=0,wall=0,writing=false;
   let last=null,retry=false,dirty=false,peek=null,toast=0,expanded=false;
   const button=document.createElement('button');button.id='tour135';hud.appendChild(button);
   const note=document.createElement('output');note.id='tourCash135';note.hidden=true;hud.appendChild(note);
   const total=a=>orders(a).filter((o,i)=>a.paid&(1<<i)).length;
   function redraw(){
     const text=retry?'!  Повторить':'Заказы  '+total(state)+'/3';
     if(button.textContent!==text)button.textContent=text;
     button.classList.toggle('done',state.paid===7);
     if(expanded)panel(false)
   }
   function changed(){return pending.distance>0||pending.stunts>0||pending.win}
   function combine(target,from){
     if(from.day!==target.day)return;
     target.distance+=from.distance;target.stunts+=from.stunts;target.win||=from.win;
     for(const [id,v] of Object.entries(from.roads))target.roads[id]=(target.roads[id]||0)+v
   }
   function flush(force=false){
     if(writing)return;
     if(!changed()&&!dirty&&!retry&&!force)return;
     clock=0;
     const batch=pending;pending=fresh(day);writing=true;
     const run=()=>{
       const next=read(batch.day);
       if(!next)return false;
       const {pay,names}=reward(next,batch);
       if(pay){if(!ledger(pay,[[key,next]]))return false}
       else if(batch.distance||batch.stunts||batch.win){
         try{localStorage.setItem(key,JSON.stringify(next))}catch{return false}
       }
       state=next;dirty=false;
       if(pay){note.textContent=names.join(' · ')+'  +'+pay+' мон.';note.hidden=false;toast=3.6}
       return true
     };
     function settled(ok){
       writing=false;retry=!ok;if(!ok)combine(pending,batch);
       if(day!==state.day){state=read(day)||clean(null,day)}
       redraw()
     }
     const locks=window.navigator?.locks;
     if(locks?.request&&!force)locks.request('tilt-crest-purchase',run).then(settled,()=>settled(false));
     else settled(run())
   }
   function tick(dt,pose,odo,r,eligible,visible){
     if(button.hidden===visible)button.hidden=!visible;
     if(toast>0){toast-=dt;if(toast<=0)note.hidden=true}
     clock+=dt;wall+=dt;
     if(wall>=2){
       wall=0;const t=today();
       if(t!==day){flush(true);day=t;pending=fresh(day);state=read(day)||clean(null,day);redraw()}
     }
     if(eligible&&last&&dt>0&&dt<=.2){
       const delta=odo-last.odo,span=Math.hypot(pose.x-last.x,pose.z-last.z);
       if(delta>0&&span>.0001&&delta<dt*175+.3&&span<=delta+.04&&span>=delta*.60){
         const id=r?.m?.id;
         pending.distance+=delta;
         if(valid(id)&&allowed(r.m)&&r.dist<=8.1&&pose.grounded&&Math.abs(pose.y-r.y)<2.4){
           pending.roads[id]=(pending.roads[id]||0)+delta;
           if(!retry&&((state.all[id]||0)<metres&&(state.all[id]||0)+pending.roads[id]>=metres||
              (state.roads[id]||0)<metres&&(state.roads[id]||0)+pending.roads[id]>=metres))flush()
         }
       }
     }
     last=eligible?{odo,x:pose.x,z:pose.z}:null;
     if(clock>=(retry?7:2.5)&&((changed()||dirty)||retry))flush()
   }
   function trick(n){if(n>0&&Number.isFinite(n)){pending.stunts+=n;if(!(state.paid&4)&&!retry)flush()}}
   function win(){pending.win=true;flush()}
   window.addEventListener('storage',e=>{if(e.key===key||!e.key){dirty=true;flush()}});
   window.addEventListener('pagehide',()=>flush(true));
   document.addEventListener('visibilitychange',()=>{if(document.hidden)flush(true);last=null});
   const style=document.createElement('style');
   style.textContent=`
    #tour135,#tourCash135{position:absolute;top:40%;left:0;border:1px solid #76bfdc99;border-radius:.55em;font-size:clamp(11px,2.7vh,16px);color:#c2ecff;background:linear-gradient(120deg,#17364aee,#0f1a29ef);padding:.62em .86em;font-weight:850}
    #tour135.done,#tourCash135{color:#82ffda;border-color:#4bffcb88;background:#0c2e2cee}
    #tourCash135{top:51%;pointer-events:none;text-shadow:none}
    @media(max-height:360px){#tour135{top:45%}#tourCash135{top:57%}}
    #tourSheet135{position:fixed;inset:0;margin:auto;background:linear-gradient(130deg,#202b3a,#0e141e 65%);color:white;border:1px solid #4e6377;width:min(940px,91vw);max-width:91vw;box-sizing:border-box;max-height:94vh;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;font:650 clamp(11px,min(3.2vh,1.59vw),17px)/1.2 system-ui;text-align:left;padding:1.05em;border-radius:1.05em;text-shadow:none}
    #tourSheet135::backdrop{background:#050912c9;backdrop-filter:blur(3px)}
    #tourSheet135 header,#tourSheet135 footer,#tourSheet135 section div{display:flex;align-items:center;justify-content:space-between;gap:.5em}
    #tourSheet135 header{margin:0 0 .87em;border-bottom:1px solid #60749355;padding-bottom:.58em}
    #tourSheet135 header b{font-size:1.34em;font-weight:975;letter-spacing:-.04em;text-transform:uppercase;font-style:italic}
    #tourSheet135 header span{color:#faca73;margin-left:auto;font-weight:860}
    #tourSheet135 button{appearance:none;min-height:0;line-height:1.12;min-width:0;letter-spacing:0;padding:.55em .82em;font-family:inherit;font-size:1em;text-transform:none;cursor:pointer;border:1px solid #527594;color:#e5f4ff;background:#223749;box-shadow:none;touch-action:manipulation}
    #tourSheet135 header button{padding:.42em .8em;font-weight:800}
    #tourSheet135 main{display:grid;grid-template-columns:1fr 1.27fr;gap:1.3em}
    #tourSheet135 article{border-radius:.5em;padding:.59em .76em;margin-top:.45em;background:#8099b013;border:1px solid #829ab72b}
    #tourSheet135 h3{font-size:1.06em;margin:0 0 .48em;color:#c7d7e6;font-weight:790}
    #tourSheet135 strong{color:#ffc66b}
    #tourSheet135 em{color:#80ffdc;font-style:normal}
    #tourSheet135 p{margin:.35em 0;font-size:.88em;color:#b7c6d3;font-weight:550}
    #tourSheet135 i{height:.26em;border-radius:.15em;background:linear-gradient(to right,#ff7936 var(--p),#63718855 var(--p));display:block}
    #tourSheet135 .tcStamp{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:.27em;margin:.7em 0}
    #tourSheet135 .tcStamp button{padding:.65em .05em;border:1px solid #526178;background:#222d3e;border-radius:.34em;font-size:.9em;font-weight:760;color:#c9dbee}
    #tourSheet135 .tcStamp button.visited{color:#7ef8d9;border-color:#347264;background:#143b38}
    #tourSheet135 .tcStamp button[aria-pressed=true],#tourSheet135 button[data-map]{color:#fff6da;border-color:#ffad70;background:linear-gradient(135deg,#f86420,#b62310)}
    #tourSheet135 footer{margin-top:.69em;border-top:1px solid #556f8288;padding-top:.7em}
    #tourSheet135 footer button{white-space:nowrap}
    #tourSheet135 button:hover{filter:brightness(1.25)}
    @media(max-height:360px){#tourSheet135{padding:.7em .94em}#tourSheet135 article{padding:.41em .65em}#tourSheet135 header{margin-bottom:.53em}#tourSheet135 p{margin:.28em 0}#tourSheet135 .tcStamp button{padding:.48em .08em}}
   `;
   document.head.appendChild(style);
   const box=document.createElement('dialog');box.id='tourSheet135';box.setAttribute('aria-label','Заказы и атлас дорог');document.body.append(box);
   const label=m=>m.season+'.'+(m.index+1);
   const name=m=>label(m)+'  '+m.name;
   function panel(first){
     const wallet=(()=>{try{return Math.max(0,Number(localStorage.getItem('gdq:coins'))||0)}catch{return 0}})();
     const overall=sprint?.summary();
     const filled=count(state.all);
     const active=tracks.filter(allowed);
     if(first||peek===null)peek=(active.find(m=>!(state.all[m.id]>=metres))||active.find(m=>!(sprint?.stats(m.id)?.medal>=3))||active[0]||tracks[0]).id;
     box.innerHTML=`<header><b>Заказы дня</b><span>${retry?'Не удалось сохранить · повторим':wallet+' мон.'}</span><button data-dismiss>В путь ›</button></header>
      <main><section><h3>Сегодня　${total(state)} / 3</h3>${orders(state).map(([title,value,target,unit,price,help],i)=>{
        const paid=state.paid&(1<<i);
        return '<article><div><b>'+title+'</b><span>'+value+' / '+target+unit+'</span>'+(paid?'<em>✓ +':'<strong>+')+price+(paid?'</em>':'</strong>')+'</div><p>'+help+'</p><i style="--p:'+100*value/target+'%"></i></article>'
      }).join('')}<p class="rules137"><strong>Спринты</strong>　Трафик перекрыт. Выбери дорогу и пройди трое ворот. Бронза за финиш, серебро и золото за время. Награды 5, 10 и 18 монет. За улучшение получишь разницу.</p></section>
      <section><h3>Атлас дорог　<em>${filled} / 40</em> <small>Спринты ${overall?.total||0} / 40　★ ${overall?.gold||0}</small></h3><p>Открыто ${active.length} из 40. Проедь по 100 м. За отметку <strong>+10 XP</strong> и <strong>+5</strong> монет, за каждую пятую ещё <strong>+15</strong>.</p>
      <div class="tcStamp">${tracks.map(m=>'<button data-level="'+(sprint?.stats(m.id)?.medal||0)+'" data-stamp="'+m.id+'" aria-pressed="'+(peek===m.id)+'" class="'+(state.all[m.id]>=metres?'visited':'')+'">'+label(m)+'</button>').join('')}</div>
      <footer><b data-road></b><button data-map>На карте ›</button></footer>
       <div class="trial137"><span><b data-sector137></b><small data-record137></small></span><button data-run137>На старт ›</button></div></section></main>`;
     for(const t of box.querySelectorAll('[data-stamp]')){
       const m=tracks[+t.dataset.stamp],off=!allowed(m);
       t.title=name(m)+(off?' · '+tcTracks144.reason(m.season,m.index):'');
       t.setAttribute('aria-label',t.title);
       if(off){t.style.opacity='.53';t.style.background='#222b3b';t.style.borderStyle='dashed'}
     }
     info()
   }
   function info(){
     const off=!allowed(tracks[peek]);
     for(const q of ['[data-map]','[data-run137]']){const b=box.querySelector(q);b.disabled=off;b.style.opacity=off?'.45':'1'}
     box.querySelector('[data-road]').textContent=off?name(tracks[peek])+' · закрыто':name(tracks[peek])+' · '+(state.all[peek]>=metres?'✓':Math.floor(state.all[peek]||0)+' / 100 м');
     if(sprint){
       const state=sprint.info(peek);
       box.querySelector('[data-sector137]').textContent=off?tcTracks144.reason(tracks[peek].season,tracks[peek].index):state.main;
       box.querySelector('[data-record137]').textContent=off?'Выбери открытую дорогу':state.hint;
       box.querySelector('[data-run137]').setAttribute('aria-label','На старт · '+name(tracks[peek]))
     }
     for(const t of box.querySelectorAll('[data-stamp]'))t.setAttribute('aria-pressed',+t.dataset.stamp===peek)
   }
   let go=false;
   box.addEventListener('keydown',e=>e.stopPropagation());
   box.addEventListener('click',e=>{
     const b=e.target.closest('button');if(!b)return;
     if('stamp' in b.dataset){peek=+b.dataset.stamp;info();return}
     go='run137' in b.dataset?'run':'map' in b.dataset?'map':'';box.close()
   });
   box.addEventListener('close',()=>{
     expanded=false;freeze(false);last=null;
     if(allowed(tracks[peek])){if(go==='run')sprint?.launch(peek);else if(go==='map')showMap(peek)}
     go=false
   });
   button.addEventListener('click',()=>{
     if(expanded||button.hidden||hud.hidden)return;
     flush(true);panel(true);box.showModal();expanded=true;freeze(true)
   });
   redraw();
   return {tick,win,trick}
 }
 return {attach}
})();

// Career roadbook. All objectives read the live campaign and respect its own unlock rules.
window.tcCareer136=(()=>{
 'use strict';
 const key='tc:career:contracts136',cleanKey='tc:career:clean136';
 const seasons=['Первые горы','Пустыня и лёд','Чёрная гравитация','Шоссе','Крыши'];
 const designs=['Тайга','Песчаная буря','Полярная ночь','Пит-лейн','Город огней'];
 const tasks=[
  [['finish',3],['clean',2],['trick',3,10],['cup',18]],
  [['finish',4],['silver',4],['clean',4],['cup',19]],
  [['finish',4],['trick',3,15],['gold',3],['cup',20]],
  [['finish',5],['silver',5],['clean',5],['cup',21]],
  [['finish',5],['trick',3,20],['gold',4],['cup',22]]
 ];
 const fees=[20,30,40,60];
 const valid=x=>x&&typeof x==='object'&&!Array.isArray(x);
 function read(k){
   try{const raw=localStorage.getItem(k);if(raw===null)return {};
      const data=JSON.parse(raw);return valid(data)?data:null}catch{return null}
 }
 function stamps(){return Object.values(read('tc:career:tour135')?.all||{}).filter(n=>n>=100).length}
 function remember(fin){
   if(!fin||fin.training||fin.respawns||!/^\d+-[0-9]$/.test(fin.key)||!fin.stars)return;
   const i=+fin.key.split('-')[0];
   if(!(SETS[i]?.season>=1&&SETS[i]?.season<=5))return;
   function write(){
     try{
       if(!window.gdFeatures.getStars(fin.key))return false;
       const q=read(cleanKey);if(!q)return false;
       if(q[fin.key]===true)return true;
       q[fin.key]=true;localStorage.setItem(cleanKey,JSON.stringify(q));return read(cleanKey)?.[fin.key]===true
     }catch{return false}
   }
   if(!write())fin.queue126?.('чистый заезд',write)
 }
 function records(){
   const clean=read(cleanKey),groups=[];
   for(let s=1;s<=5;s++){
     const set=SETS.findIndex(x=>x?.season===s),stages=[];
     for(let index=0;index<10;index++){
       const id=set+'-'+index,name=SETS[set]?.levels?.[index]?.name;
       if(SETS[set]?.levels?.[index]==null)continue;
       let score=0;
       try{score=+localStorage.getItem('gdf:tricks:'+id)}catch{}
       const stars=window.gdFeatures.getStars(id);
       stages.push({set,index,season:s,stars,score:stars&&Number.isSafeInteger(score)&&score>0?score:0,
        clean:!!stars&&clean?.[id]===true,available:!window.gdV6?.isLocked?.(set,index),
        label:s+'.'+(index+1)+'  '+(name||seasons[s-1])})
     }
     groups.push(stages)
   }
   return groups
 }
 function target(rows){
   if(!rows.length)return null;
   const playable=rows.filter(s=>s.available);
   const next=playable.find(s=>!s.stars);
   if(next)return {...next,action:next.season===1&&next.index===0?'На старт':'Продолжить'};
   const improve=playable.filter(s=>s.stars<3).sort((a,b)=>a.stars-b.stars)[0];
   if(improve)return {...improve,action:'За '+(improve.stars+1)+' ★'};
   const bonus=playable.slice().sort((a,b)=>a.score-b.score)[0];
   return bonus?{...bonus,action:'На трюки'}:null
 }
 function route(){
   const groups=records();
   // Never jump past a season gate just because a later standalone series is open.
   for(let idx=0;idx<groups.length;idx++){
     const row=groups[idx];
     if(!row.length||row.every(s=>s.stars))continue;
     const next=target(row);
     if(next)return next;
     const prev=groups[idx-1];
     if(prev?.some(s=>s.available&&s.stars&&s.stars<3))return target(prev)
   }
   for(const row of groups.slice().reverse())if(row.some(s=>s.available&&s.stars<3))return target(row);
   return target(groups.flat())
 }
 function list(){
   const groups=records(),paid=read(key)||{};
   return groups.map((row,i)=>tasks[i].map(([kind,goal,threshold],j)=>{
     const id=i+'-'+j;
     const match=s=>kind==='finish'?s.stars>0:kind==='silver'?s.stars>=2:kind==='gold'?s.stars===3:
         kind==='clean'?s.clean:kind==='trick'?s.score>=threshold:s.stars===3;
     const count=row.filter(match).length,total=row.reduce((sum,x)=>sum+x.stars,0);
     const title={finish:'Финиши на разных трассах',clean:'Без возврата к флагу',trick:'Трюки · от '+threshold+' очк.',silver:'Серебро или выше',gold:'Золото',cup:'Кубок и '+goal+' ★'}[kind];
     const achieved=kind==='cup'?total>=goal&&row.filter(s=>s.stars).length===10:count>=goal;
     const value=kind==='cup'?(row.every(s=>s.stars)?Math.min(total,goal)+' / '+goal+' ★':row.filter(s=>s.stars).length+' / 10 трасс'):Math.min(goal,count)+' / '+goal;
     const next=target(row.filter(s=>!match(s)))||target(row);
     return {id,title,achieved,paid:paid[id]===true,value,coins:fees[j],next}
   }))
 }
 function ready(array=list()){return array.flat().reduce((sum,x)=>sum+(x.achieved&&!x.paid?x.coins:0),0)}
 function claim(){
   const paid=read(key),jobs=list(),delta=ready(jobs);
   if(!paid||!delta)return 0;
   for(const j of jobs.flat())if(j.achieved)paid[j.id]=true;
   return tcLedger112(delta,[[key,paid]])?delta:0
 }
 function prize(i){
   const paid=read(key);
   return Number.isInteger(i)&&i>=0&&i<5&&tasks[i].every((_,j)=>paid?.[i+'-'+j]===true)
 }
 function overview(){
   const jobs=list(),amount=ready(jobs),n=jobs.flat().filter(j=>j.paid).length;
   const first=jobs.flat().find(q=>q.next&&!q.achieved);
   return `<div class="league136"><div><strong>Контракты　${n} / 20</strong><small>${amount?'Готово к выплате · +'+amount+' монет':first?first.title+'　'+first.value:'Все этапы пройдены'}</small></div>${amount?'<button class="go" data-claim136>Забрать +'+amount+'</button>':''}<button data-page="5">Условия ›</button></div>`
 }
 function board(s){
   const group=Math.max(0,Math.min(4,s-1))||0;
   const jobs=list(),cards=jobs[group],amount=ready(jobs);
   const n=cards.filter(j=>j.paid).length;
   return `<div class="league136"><select aria-label="Сезон контрактов" id="clubTrack136">${seasons.map((v,k)=>'<option value="'+(k+1)+'" '+(group===k?'selected':'')+'>'+(k+1)+' · '+v+'</option>').join('')}</select>
    <b class="gold">${n} / 4　·　${balance()} мон.</b>${amount?'<button data-claim136 class="go">Забрать +'+amount+'</button>':''}</div>
    <section>${cards.map(q=>'<article class="deal136"><div><strong>'+q.title+'</strong><small>'+q.value+'　·　'+(q.paid?'✓ Получено':q.achieved?'Готово':q.next?'Дальше '+q.next.season+'.'+(q.next.index+1):'Открой сезон')+'</small></div>'+
    (q.paid?'<em>✓</em>':q.achieved?'<b class="gold">+'+q.coins+'</b>':q.next?'<button data-stage136="'+q.next.index+'" data-season136="'+q.next.season+'">Старт ›<small>+'+q.coins+' мон.</small></button>':'<b class="gold">+'+q.coins+'</b>')+'</article>').join('')}</section>
    <div class="league136"><div><strong>Шлем «${designs[group]}»</strong><small>${n===4?'Награда сезона · для любой гонщицы':'Забери награды за все четыре контракта сезона, чтобы открыть шлем.'}</small></div>${n===4?'<button data-prize136="'+group+'" class="go">Надеть ›</button>':''}</div>
    <p>Каждая трасса засчитывается один раз в каждом контракте. «Без возврата» означает финиш без возрождения на чекпоинте. Заезды без возвратов учитываются с этого обновления. Кубок дают за все десять финишей.</p>`
 }
 function balance(){try{return Math.max(0,Number(localStorage.getItem('gdq:coins'))||0)}catch{return 0}}
 return {list,ready,route,records,overview,board,claim,prize,remember,stamps,designs}
})();

// Photo export reads WebGL immediately after the paused replay draws.
// It never enables preserveDrawingBuffer or reads pixels during gameplay.
window.tcCard136=(()=>{
 'use strict';
 let task=null,dialog=null,seq=0;
 function cancel(){
    task=null;seq++;
    if(dialog?.open)dialog.close()
 }
 function ask(shot,button){
   if(!shot||task||dialog?.open)return;
   task={shot,button,serial:++seq};
   button.textContent='Кадр…'
 }
 function picture(gl,data){
   const card=document.createElement('canvas'),w=card.width=Math.min(2560,gl.width);
   const imageH=Math.round(w*gl.height/gl.width),h=card.height=imageH+Math.ceil(w*.108);
   const c=card.getContext('2d',{alpha:false});
   c.fillStyle='#09111e';c.fillRect(0,0,w,h);
   c.drawImage(gl,0,0,w,imageH);
   c.save();c.translate(0,imageH);c.scale(w/1400,w/1400);
   const tint=c.createLinearGradient(0,0,1400,0);
   tint.addColorStop(0,'#202c3c');tint.addColorStop(.57,'#0b1522');tint.addColorStop(1,'#211420');
   c.fillStyle=tint;c.fillRect(0,0,1400,154);
   c.fillStyle='#ff631d';c.fillRect(0,0,1400,6);
   c.save();c.transform(1,0,-.29,1,0,0);
   for(let i=0;i<18;i++){c.fillStyle='rgba(255,140,60,'+(.018+i*.002)+')';c.fillRect(762+i*40,6,15,150)}
   c.fillStyle='#ff601f';c.fillRect(1091,0,491,158);
   c.fillStyle='#fff3d4';c.fillRect(1078,0,6,158);
   c.restore();
   function line(text,x,y,font,color,limit,align='left'){
     c.font=font;c.fillStyle=color;c.textAlign=align;c.fillText(text,x,y,limit)
   }
   line(data.title,38,73,'italic 900 53px GDText,Arial','#fffaf3',770);
   line(data.where,39,119,'700 30px GDText,Arial','#9ab5cb',770);
   line(data.time,1003,77,'900 41px GDText,Arial','#ffffff',188,'right');
   line(data.rider,1003,119,'700 27px GDText,Arial','#ffd087',185,'right');
   line('TILT',1112,75,'italic 900 53px GDText,Arial','#1c1720',237);
   line('CREST',1096,131,'italic 900 65px GDText,Arial','#fff8e9',270);
   c.restore();return card
 }
 function preview(blob,data){
   const url=URL.createObjectURL(blob),name='Tilt-Crest-'+Date.now()+'.jpg';
   const box=dialog=document.createElement('dialog');box.id='raceCard136';box.setAttribute('aria-label','Снимок повтора');
   box.innerHTML=`<style>
   #raceCard136{width:max-content;height:max-content;margin:auto;inset:0;max-width:92vw;max-height:94vh;box-sizing:border-box;background:#121d2d;color:#fff;border:1px solid #77879d;border-radius:12px;padding:10px;overflow:auto;overscroll-behavior:contain}
   #raceCard136::backdrop{background:rgba(3,7,14,.9)}
   #raceCard136 img{width:auto;height:auto;max-width:86vw;max-height:68vh;display:block;margin:auto;object-fit:contain;-webkit-touch-callout:default;user-select:auto}
   #raceCard136 div{margin-top:9px;display:flex;align-items:center;justify-content:center;gap:9px}
   #raceCard136 :is(button,a){background:#28374c;color:white;padding:.72em 1.1em;text-decoration:none;border:1px solid #5b6b80;border-radius:8px;font:700 clamp(12px,3.2vh,16px) GDText,Arial;min-height:0;cursor:pointer}
   #raceCard136 a{background:#e9521b;border-color:#ffae62}
   </style><img alt="Кадр из заезда"><div><button data-exit>Назад</button><button data-post hidden>Поделиться</button><a>Скачать JPG</a></div>`;
   const item=k=>box.querySelector(k);
   item('img').src=url;item('a').download=name;item('a').href=url;
   item('[data-exit]').onclick=()=>box.close();
   const share=item('[data-post]');
   try{
     const msg={title:'Tilt Crest',files:[new File([blob],name,{type:'image/jpeg'})]};
     if(navigator.canShare?.(msg)&&navigator.share){
        share.hidden=false;share.onclick=async()=>{
          try{await navigator.share(msg)}catch(e){if(e.name!=='AbortError')share.hidden=true}
        }
     }
   }catch{}
   box.addEventListener('close',()=>{URL.revokeObjectURL(url);box.remove();if(dialog===box)dialog=null},{once:true});
   box.addEventListener('keydown',e=>e.stopPropagation());
   document.body.append(box);
   try{box.showModal()}catch{URL.revokeObjectURL(url);box.remove();dialog=null}
 }
 function frame(photo,clip,time,level){
   const p=task;if(!p||p.shot!==photo||p.busy)return;
   p.busy=true;
   const blank=()=>{if(p.serial===seq){p.button.textContent='Повтори';task=null}};
   try{
     const gl=document.getElementById('gl');
     const data={title:clip.label||'Мой заезд',where:level||'Трасса',rider:({A:'Alice',B:'Riley',C:'Zoe',D:'Suzanne'})[window.gdRC?.pilot]||'Пилот',time};
     const card=picture(gl,data);
     card.toBlob(file=>{
       if(p.serial!==seq)return;
       if(!file){blank();return}
       p.button.textContent='Снимок';task=null;preview(file,data)
     },'image/jpeg',.95)
   }catch{blank()}
 }
 return {ask,cancel,frame,get pending(){return !!task},get visible(){return !!dialog?.open}}
})();

// Each route uses an actual segment of the road, measured along its centre line.
// Every 2 m was checked at three lateral offsets against the world's own nearest().
window.tcSprint137=(()=>{
 'use strict';
 const sectors=[[2320,300,10.2],[2190,300,9.6],[1720,210,8.7],[330,330,10.1],[2010,390,11.2],[2140,300,9.7],[2580,300,9.6],[3350,210,9.2],[2720,330,10.1],[2210,390,12.1],[400,300,9.6],[2420,300,9.5],[1470,210,7.9],[2430,330,10],[230,390,11.3],[2410,300,9.6],[3320,300,9.5],[2030,210,7.6],[2790,330,10],[2680,390,11.1],[3230,300,9.4],[2770,300,9.4],[2520,210,7.4],[2980,330,9.9],[720,390,11],[3450,300,9.4],[3780,300,9.4],[3550,210,7.2],[620,330,9.9],[3260,390,11],[4540,300,9.3],[4870,300,9.2],[3910,210,7],[6910,330,9.7],[8220,390,11],[7510,300,9.3],[3460,300,9.2],[5310,210,7.3],[7900,330,9.7],[2140,390,11]], key='tc:career:sprint137', rewards=[0,5,10,18];
 const labels=['Старт','Бронза','Серебро','Золото'];
 function course(id){
   if(!Number.isInteger(id)||id<0||id>=sectors.length)return null;
   const [origin,length,target]=sectors[id];
   const gold=Math.round(target*1000),silver=100*Math.ceil(gold*1.26/100);
   return {id,origin,length,gold,silver,title:length===210?'Перевал':length===390?'Серпантин':length===330?'Связка':'Разгон'}
 }
 const format=ms=>(ms/1000).toFixed(2).replace('.',',')+' с';
 const signed=ms=>(ms>0?'+':ms<0?'−':'±')+format(Math.abs(ms));
 function grade(c,ms){return ms<=c.gold?3:ms<=c.silver?2:1}
 function read(){
   try{
     const raw=localStorage.getItem(key);
     if(raw===null)return {};
     const rows=JSON.parse(raw);
     if(!rows||typeof rows!=='object'||Array.isArray(rows))return null;
     for(const id of Object.keys(rows)){
       const c=course(+id),entry=rows[id];
       if(!c||String(c.id)!==id||!entry||!Number.isSafeInteger(entry.best)||entry.best<1000||
          !Number.isInteger(entry.medal)||entry.medal<1||entry.medal>3||
          !Array.isArray(entry.times)||entry.times.length!==3||entry.times[2]!==entry.best||
          !entry.times.every((t,i)=>Number.isSafeInteger(t)&&t>(i?entry.times[i-1]:0)))return null
     }
     return rows
   }catch{return null}
 }
 function store(c,run,ledger,bike){
   const rows=read();if(!rows||run.c!==c||!run.done||run.failed)return null;
   const old=rows[c.id],time=run.times[2];
   if(!Number.isSafeInteger(time)||time<1000||run.times.length!==3||
      !run.times.every((v,i)=>Number.isSafeInteger(v)&&v>(i?run.times[i-1]:0)))return null;
   const medal=grade(c,time),upgrade=Math.max(old?.medal||0,medal);
   const coins=rewards[upgrade]-rewards[old?.medal||0];
   const pb=!old||time<old.best;
   if(pb||coins){
     rows[c.id]=pb?{best:time,medal:upgrade,bike,times:run.times.slice()}:{...old,medal:upgrade};
     if(coins){if(!ledger(coins,[[key,rows]]))return null}
     else try{
       const raw=JSON.stringify(rows);localStorage.setItem(key,raw);
       if(localStorage.getItem(key)!==raw)return null
     }catch{return null}
   }
   return {medal,coins,pb,gain:20*(upgrade-(old?.medal||0)),best:rows[c.id].best,previous:old?.best||0}
 }
 function begin(c,start){
   return {c,last:start,elapsed:0,times:[],progress:0,off:0,done:false,failed:'',live:false}
 }
 function advance(run,dt,pose,r){
   if(!run||run.done||!Number.isFinite(dt)||dt<=0)return;
   const c=run.c,last=run.last;
   function fail(reason){run.failed=reason;run.done=true}
   if(dt>.2||!Number.isFinite(pose.x+pose.y+pose.z+pose.v)||!r||r.m?.id!==c.id||!Number.isFinite(r.dist+r.y+r.d))return fail('Съезд с трассы');
   const moved=Math.hypot(pose.x-last.x,pose.z-last.z);
   if(moved>Math.min(120,Math.max(Math.abs(pose.v),Math.abs(last.v))+6)*dt+.24)return fail('Заезд прерван у границы трассы');
   run.last={x:pose.x,z:pose.z,v:pose.v};
   const d=r.d-c.origin;
   if(!run.live){
     if(moved<.001&&Math.abs(pose.v)<.05&&Math.abs(d)<.18)return;
     run.live=true
   }
   if(d< -4||run.progress-d>13)return fail('Поверни по ходу трассы');
   if(d-run.progress>moved*1.5+.8)return fail('Пропущен участок трассы');
   if(r.dist>7.68||pose.y<r.y-2||pose.y>r.y+(pose.grounded===false&&c.length===210?26:9))run.off+=dt;else run.off=0;
   if(run.off>.52||r.dist>10.2)return fail('Выезд за обочину');
   const before=run.elapsed;
   run.elapsed+=dt*1000;
   const goal=(run.times.length+1)*c.length/3;
   if(d>=goal-.00001){
     if(r.dist>7.68||run.off>0||d<run.progress)return fail('Ворота пропущены');
     const fraction=Math.max(0,Math.min(1,(goal-run.progress)/Math.max(.0001,d-run.progress)));
     const stamp=Math.round(before+dt*1000*fraction);run.times.push(stamp);
     if(run.times.length===3){run.done=true;run.elapsed=stamp}
   }
   run.progress=Math.max(0,d)
 }
 function attach({tracks,hud,placeBike,hideCourse,pause,ledger,bike}){
   let active=null,lastView='',closed=false,saving=false,settled=null;
   const panel=document.createElement('div');panel.id='sprint137';panel.hidden=true;
   panel.innerHTML='<div><b></b><span></span></div><strong></strong><i></i><button aria-label="Прервать спринт">×</button>';
   hud.append(panel);
   const q=selector=>panel.querySelector(selector),title=q('b'),counter=q('span'),detail=q('strong'),bar=q('i');
   const result=document.createElement('dialog');result.id='sprintResult137';result.setAttribute('aria-label','Спринт');
   document.body.append(result);
   const style=document.createElement('style');style.textContent=`#tourSheet135 .trial137{color:#e3f8ff;background:linear-gradient(105deg,#172d40,#243348);border-radius:.5em;box-shadow:inset 3px 0 #ff782b;padding:.55em .62em;margin-top:.62em;align-items:center}
#tourSheet135 [data-run137]{background:linear-gradient(125deg,#ff7a33,#ba2513);font-weight:850;white-space:nowrap;border-color:#ffac72}
#tourSheet135 .trial137 small,#tourSheet135 .trial137 b{display:block;font-size:.94em}
#tourSheet135 .trial137 b{font-weight:850;color:white;margin-bottom:.21em;font-size:1.05em}
#tourSheet135 .trial137 small{color:#ffdc95}
#tourSheet135 .tcStamp [data-level="3"]{box-shadow:inset 0 -3px #ffbe41}
#tourSheet135 .tcStamp [data-level="2"]{box-shadow:inset 0 -3px #d9e8f1}
#tourSheet135 .tcStamp [data-level="1"]{box-shadow:inset 0 -3px #cb7149}
#tourSheet135 footer{padding-top:.42em;margin-top:.36em}
#tourSheet135 button[data-map]{background:#263c55;border-color:#486789;white-space:nowrap}
#tourSheet135 section h3 small{color:#f4bd64;float:right;font-weight:800;font-size:.86em}
#tourSheet135 .tcStamp{margin:.47em 0}
#tourSheet135 .tcStamp button{padding:.49em .04em}
#tourSheet135 .rules137{line-height:1.32;color:#c3d4e3}
#tourSheet135 .rules137 strong{font-weight:870}
#hud.running137 :is(#guide,#challenge,#tour135,#tourCash135){display:none!important}
#sprint137{position:absolute;z-index:4;left:50%;top:19%;transform:translateX(-50%);font:700 clamp(11px,min(1.62vw,3.25vh),17px)/1.15 system-ui;background:linear-gradient(115deg,#121b2df7,#162738eb);text-align:left;font-variant-numeric:tabular-nums;box-sizing:border-box;border:1px solid #a5cfdf70;border-radius:.68em;color:#f5fbff;width:min(34vw,19em);padding:.52em 3em .55em .76em;pointer-events:none;text-shadow:none;overflow:hidden}
#sprint137[hidden]{display:none!important}
#sprint137 div{display:flex;align-items:center;justify-content:space-between;gap:.42em}
#sprint137 b{font-style:italic;font-weight:930;font-size:1.23em;white-space:nowrap}
#sprint137 strong{color:#c2dfea;display:block;font-weight:720;font-size:.95em;margin-top:.21em}
#sprint137 [data-state=warn]{color:#ffad68}
#sprint137 [data-state=gain]{color:#78efd6}
#sprint137 span{color:#ffbf72;font-size:1.02em;white-space:nowrap}
#sprint137 button{position:absolute;pointer-events:auto;min-width:0;min-height:0;color:#ddd;top:0;height:100%;width:2.3em;right:0;background:#ffffff0d;border:0;box-shadow:none;border-left:1px solid #7b99b63b;border-radius:0;font-size:1.19em;line-height:1;padding:0;touch-action:manipulation}
#sprint137 i{transform-origin:left;position:absolute;left:0;bottom:0;height:.25em;width:100%;background:linear-gradient(90deg,#ff6222,#fec64c)}
#sprintResult137{width:min(510px,85vw);padding:1.18em;font:650 clamp(12px,min(3.5vh,2.4vw),17px)/1.28 system-ui;border:1px solid #587384;color:white;border-radius:1em;box-shadow:0 15px 74px #030913a8;box-sizing:border-box;background:linear-gradient(152deg,#243344,#101625 70%);max-height:92vh;overflow:auto;overscroll-behavior:contain;text-shadow:none;text-align:left;font-variant-numeric:tabular-nums}
#sprintResult137::backdrop{background:#02152670;backdrop-filter:blur(3px)}
#sprintResult137 header,#sprintResult137 footer,#sprintResult137 section{display:flex;gap:.46em;align-items:center;justify-content:space-between}
#sprintResult137 header b{color:#ffcb6a}
#sprintResult137 h2{margin:.17em 0 .06em;font:italic 1000 2.2em/1.14 system-ui;letter-spacing:-.04em}
#sprintResult137 footer{margin-top:1em}
#sprintResult137 p{margin:.29em 0 .8em;color:#8dfbdb}
#sprintResult137 small{font-weight:600;color:#bfd4e1}
#sprintResult137 section{margin:0 0 .78em}
#sprintResult137 section div{background:#566e8527;flex:1;border:1px solid #a7cee225;border-radius:.46em;padding:.5em .65em}
#sprintResult137 section strong{display:block;color:#fff;margin:.13em 0}
#sprintResult137 button{min-width:0;min-height:36px;font:800 .95em/1.2 system-ui;letter-spacing:0;color:white;text-transform:none;border:1px solid #6182a1;background:#293747;flex:1;white-space:nowrap;border-radius:.5em;box-shadow:none;cursor:pointer;padding:.69em .41em;touch-action:manipulation}
#sprintResult137 button:last-child{background:linear-gradient(135deg,#f96c1f,#cf310f);border-color:#ffa568}
@media(max-height:400px){
 #tourSheet135{font-size:clamp(10.5px,3.15vh,12px);padding:.65em .88em;width:95vw;max-width:95vw;max-height:96vh}
 #tourSheet135 .trial137{padding:.4em .65em;margin-top:.43em}
 #tourSheet135 .tcStamp button{padding:.39em .01em}
 #tourSheet135 article{margin-top:.32em;padding:.4em .55em}
 #tourSheet135 header{padding-bottom:.35em;margin-bottom:.47em}
 #tourSheet135 footer{margin-top:.37em;padding-top:.35em}
 #tourSheet135 main{gap:1.13em}
 #sprint137{top:18%;width:32vw}
}
`;document.head.append(style);
   const readName=id=>tracks[id].season+'.'+(tracks[id].index+1)+' · '+tracks[id].name;
   function scorebook(){return read()||{}}
   let records=scorebook();
   function summary(){
     records=scorebook();
     return {gold:Object.values(records).filter(v=>v.medal===3).length,total:Object.keys(records).length}
   }
   function stats(id){return records[id]||null}
   function info(id){
     const c=course(id),row=stats(id);
     const best=row?labels[row.medal]+' · '+format(row.best):'Финиш +5 мон.';
     return {main:c.title+' · '+c.length+' м',hint:best+'　★ '+format(c.gold),gold:c.gold,silver:c.silver,medal:row?.medal||0}
   }
   function draw(){
     if(!active||active.done)return;
     const r=active,c=r.c,sec=Math.min(3,r.times.length+1),delta=r.reference?.times;
     const meters=Math.max(0,Math.ceil(c.length-r.progress));
     const text=!r.live?'Газ — старт':format(Math.floor(r.elapsed/10)*10);
     const aim=sec===3?'Финиш':('Ворота '+sec+'/3');
     const line=r.off?'Вернись на дорогу':!r.live?(r.reference?'Рекорд '+format(r.reference.best):'Золото '+format(c.gold)):
       r.times.length&&delta?signed(r.times.at(-1)-delta[r.times.length-1])+' к рекорду':aim+' · '+Math.max(0,Math.ceil(sec*c.length/3-r.progress))+' м';
     const key=meters+' '+text+line;if(key===lastView)return;lastView=key;
     title.textContent=text;counter.textContent=meters+' м';detail.textContent=line;
     detail.dataset.state=r.off?'warn':r.times.length&&delta?(r.times.at(-1)<=delta[r.times.length-1]?'gain':'warn'):'';
     bar.style.transform='scaleX('+Math.max(0,Math.min(1,r.progress/c.length))+')'
   }
   function hide(){
     active=null;lastView='';panel.hidden=true;hideCourse();hud.classList.remove('running137')
   }
   function cancel(){
     if(!active||result.open||saving)return;
     hide()
   }
   function launch(id){
     const c=course(id);if(!c||!tcTracks144.world(tracks[id])||result.open||saving)return false;
     cancel();const pose=placeBike(c);if(!pose)return false;
     active=begin(c,{x:pose.x,z:pose.z,v:pose.v});active.reference=read()?.[id];
     panel.hidden=false;hud.classList.add('running137');settled=null;draw();
     return true
   }
   function report(){
     const run=active,c=run.c,stats=settled;
     const best=stats?.previous,ms=run.times[2];
     const missed=run.failed||'';
     const state=missed?'Спринт':saving?'Сохраняю…':stats?labels[stats.medal]:'Результат не сохранён';
     const finish=missed||format(ms);
     const message=missed?'Проедь все ворота по порядку.':saving?'Проверяю рекорд':!stats?'Проверь доступ к хранилищу.':(stats.pb?best?'Новый рекорд · '+signed(ms-best):'Первый финиш':'До рекорда '+format(ms-best))+(stats.coins?'　+'+stats.coins+' мон. · +'+stats.gain+' XP':'');
     const splits=run.times.map((t,i)=>'<div><small>'+(i+1)*c.length/3+' м</small><strong>'+format(t)+'</strong><small>'+(run.reference?signed(t-run.reference.times[i]):i===2?'Финиш':'Ворота '+(i+1))+'</small></div>').join('');
     result.innerHTML='<header><span></span><b>'+state+'</b></header><h2>'+finish+'</h2><p role="status">'+message+'</p>'+
       (splits?'<section>'+splits+'</section>':'')+
       '<small>Серебро до '+format(c.silver)+'　·　Золото до '+format(c.gold)+'</small>'+
       '<footer><button data-act="ride">В мир</button><button data-act="again">Ещё раз</button>'+
       (missed||stats?(tracks.some(m=>m.id!==c.id&&tcTracks144.world(m))?'<button data-act="next">Следующий ›</button>':''):'<button data-act="save">Сохранить</button>')+'</footer>';
     result.querySelector('header span').textContent=readName(c.id);
     for(const b of result.querySelectorAll('button'))b.disabled=saving
   }
   function complete(){
     const run=active;saving=true;report();
     const write=()=>store(run.c,run,ledger,bike);
     const done=value=>{saving=false;settled=value;summary();if(result.open)report()};
     const locks=window.navigator?.locks;
     try{if(locks?.request)locks.request('tilt-crest-purchase',write).then(done,()=>done(null));
         else done(write())}catch{done(null)}
   }
   function tick(dt,p,r,eligible){
     if(!active||active.done)return;
     if(!eligible){cancel();return}
     advance(active,dt,p,r);
     if(!active.done){draw();return}
     panel.hidden=true;pause(true);closed=false;report();result.showModal();
     if(!active.failed)complete()
   }
   result.addEventListener('click',e=>{
     const action=e.target.closest('button')?.dataset.act;
     if(!action||!active||saving)return;
     if(action==='save'){complete();return}
     const id=active.c.id;
     closed=true;result.close();hide();pause(false);
     if(action==='again')launch(id);
     if(action==='next'){
       const rest=Array.from({length:tracks.length-1},(_,k)=>(id+1+k)%tracks.length).filter(k=>tcTracks144.world(tracks[k]));if(!rest.length)return;
       launch(rest.find(k=>!records[k])??rest.find(k=>records[k]?.medal<3)??rest[0])
     }
   });
   result.addEventListener('cancel',e=>{if(saving)e.preventDefault()});
   result.addEventListener('close',()=>{if(!closed&&active?.done){hide();pause(false)}});
   result.addEventListener('keydown',e=>e.stopPropagation());
   q('button').addEventListener('click',cancel);
   return {launch,cancel,tick,info,summary,stats,get running(){return !!active},restart(){if(active&&!active.done)launch(active.c.id)}}
 }
 return {attach}
})();

// Each rider uses the number already printed on her helmet. The decal is projected in
// bind space, before skinning. Menu/garage and both race cameras read the same material.
window.tcKit141=(()=>{
 const sheets=new Map();
 function badge(T,n){
  if(sheets.has(n))return sheets.get(n);
  const cv=document.createElement('canvas');cv.width=256;cv.height=256;
  const c=cv.getContext('2d');
  function shield(inset,color){
   c.beginPath();c.moveTo(34+inset,25+inset);c.lineTo(222-inset,25+inset);
   c.lineTo(245-inset,49+inset);c.lineTo(228-inset,188-inset);c.lineTo(128,233-inset);
   c.lineTo(28+inset,188-inset);c.lineTo(11+inset,49+inset);c.closePath();c.fillStyle=color;c.fill()
  }
  shield(0,'#18212a');shield(4,'#e2e5db');shield(8,'#19242f');
  c.save();c.clip();
  c.globalAlpha=.16;c.strokeStyle='#647788';c.lineWidth=3;
  for(let i=-95;i<435;i+=8){c.beginPath();c.moveTo(i,0);c.lineTo(i-140,256);c.stroke()}
  c.restore();c.textAlign='center';
  c.fillStyle='#eaf3f5';c.font='italic 900 22px Arial';c.fillText('T I L T   C R E S T',128,57);
  c.save();c.translate(128,175);c.transform(.98,0,-.121,1.08,0,0);
  c.font='900 143px Arial';c.fillStyle='#060d15';c.fillText(n,-3,4,177);c.fillStyle='#fffef1';c.fillText(n,-6,0,177);c.restore();
  for(let j=0;j<3;j++){
   c.fillStyle=j===2?'#f6f4ed':'#ff6037';
   c.beginPath();const x=100+20*j;c.moveTo(x,203);c.lineTo(x+9,188);c.lineTo(x+22,188);c.lineTo(x+13,203);c.closePath();c.fill()
  }
  const t=new T.CanvasTexture(cv);t.anisotropy=4;t.encoding=T.sRGBEncoding;
  t.name='TC · back number '+n;sheets.set(n,t);return t
 }
 // Shoulder caps, perforated side panels, reinforced knees and articulated boot gaiters.
 const fabric=`
   {
    float z141=abs(clubBind.z),y141=clubBind.y,x141=clubBind.x;
    float aa141=max(.0012,fwidth(y141)+.4*fwidth(z141));
    float detail141=1.-smoothstep(.012,.039,aa141);
    vec3 hard141=vec3(.013,.02,.029);
    vec3 silver141=vec3(.54,.64,.71);
    vec2 bib141=vec2(.5+clubBind.z/.251,(y141-1.071)/.265);
    vec4 ink141=texture2D(clubNumber141,bib141);
    float seam141=abs(z141-.117-.45*(y141-1.12));
    float panels141=smoothstep(.083,.132,z141)*(1.-smoothstep(.13,.167,z141));
    float body141=smoothstep(.86,.946,y141)*(1.-smoothstep(1.31,1.37,y141));
    float gate141=panels141*body141;
    cloth=mix(cloth,hard141,.69*gate141);
    cloth+=vec3(.073)*gate141*detail141*(1.-smoothstep(.001,.005+aa141,seam141));
    float ribs141=.5+.5*sin(181.*y141+39.*z141);
    float cap141=smoothstep(.155,.183,z141)*smoothstep(1.135,1.2,y141)*(1.-smoothstep(1.3,1.36,y141));
    float leather141=abs(y141-.522+.2*x141);
    float knee141=(1.-smoothstep(.067,.105,leather141))*smoothstep(-.021,.018,x141);
    cloth=mix(cloth,hard141+cloth*.177,.74*max(knee141,cap141));
    float pip141=abs(y141+.38*z141-1.34);
    float ring141=abs(leather141-.076);
    float piping141=(1.-smoothstep(.003,.01+aa141,pip141))*smoothstep(.102,.177,z141);
    piping141=max(piping141,(1.-smoothstep(.002,.008+aa141,ring141))*(1.-step(.137,z141))*knee141);
    cloth=mix(cloth,silver141,.8*piping141*detail141);
    if(y141>.17&&y141<.436){
      float buckle141=abs(fract(.32+13.6*y141)-.5);
      float strap141=1.-smoothstep(.09,.16+5.*aa141,buckle141);
      cloth=mix(cloth,hard141,.61*strap141*detail141);
    }
    float weave141=.047*cos((clubBind.x+clubBind.z)*365.+y141*219.)+
                  .074*sin(y141*484.-z141*232.);
    float micro141=1.-smoothstep(.001,.008,aa141);
    cloth*=.955+micro141*weave141-.14*(1.-ribs141)*detail141*max(knee141,cap141);
    if(y141>.941&&y141<1.35&&x141>.04)
      cloth*=.63+.37*smoothstep(.001,.009+aa141,z141);
    float bibMask141=smoothstep(.034,.065,-x141)*
       (1.-smoothstep(.112,.126,z141))*smoothstep(1.079,1.106,y141)*(1.-smoothstep(1.308,1.337,y141));
    cloth=mix(cloth,ink141.rgb*(.89+.049*ribs141*micro141),ink141.a*bibMask141);
   }
 `;
 return {fabric,badge}
})();
