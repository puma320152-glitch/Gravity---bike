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
 function profile(){
   let total=0,skill=0,done=0,stars=0;
   SETS.forEach(({season},idx)=>{
     if(!(season>=1&&season<=5))return;
     for(let j=0;j<10;j++){
       const key=idx+'-'+j,s=value(read('gdf:stars:'+key),3);
       if(!s)continue;
       const tricks=value(read('gdf:tricks:'+key),1e9);
       total+=xp(s,tricks);skill+=xp(s,tricks)-xp(s,0);done++;stars+=s
     }
   });
   return {...level(total),skill,done,stars}
 }
 // The transaction records paid tiers beside the existing coin balance.
 // A reload, replay or retry cannot collect the same tier again.
 function finish(fin,receipt){
   if(!fin||fin.training||!active(fin.key)||!receipt)return;
   const key=fin.key,before=value(fin.prev,3),target=value(fin.stars,3),old=value(fin.bestTricks,1e9);
   const initial=xp(before,old);
   function settle(){
     const s=value(read('gdf:stars:'+key),3),trick=value(read('gdf:tricks:'+key),1e9);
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
     <p>На каждой из 50 трасс кампании первый финиш даёт 100 XP и 12 монет. Вторая и третья звёзды дают ещё по 40 XP и 6 монет. За каждые 5 очков в личном рекорде трюков получаешь 1 XP, до 50 XP на трассу. Повторы и тренировки наград не дают.</p>
     <p>Финиши и звёзды · ${p.xp-p.skill} XP　 Трюки · ${p.skill} XP</p></details>`
 }
 return {profile,level,xp,ranks,rewards,finish,card,summary,nextAim}
})();
