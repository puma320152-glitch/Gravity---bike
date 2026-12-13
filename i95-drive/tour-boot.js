(()=>{
const plans=[{"env":"ny","N":300,"A":123,"Y":-0.726,"label":"I‑95","start":121.8,"name":"Первый газ","theme":"meadow","season":1,"index":0},{"env":"metro","N":204,"A":131.409,"Y":-4.019,"label":"Сити","start":86.816,"name":"Четверть трубы","theme":"meadow","season":1,"index":1},{"env":"arc","N":159,"A":142.48,"Y":-2.428,"label":"Медный вираж","start":133.152,"name":"Ступени и петля","theme":"desert","season":1,"index":2},{"env":"saba","N":162,"A":87.498,"Y":-10.11,"label":"Ущелье","start":56.792,"name":"Узкие полки","theme":"desert","season":1,"index":3},{"env":"river","N":212,"A":168.802,"Y":-13.258,"label":"Снежная река","start":128.969,"name":"Каньон","theme":"snow","season":1,"index":4},{"env":"arc","N":160,"A":125.658,"Y":-10.661,"label":"Северная дуга","start":74.697,"name":"Пила","theme":"snow","season":1,"index":5},{"env":"ny","N":250,"A":265.972,"Y":-25.99,"label":"Эстакада","start":212.471,"name":"Карниз","theme":"mud","season":1,"index":6},{"env":"river","N":243,"A":234.82,"Y":-11.977,"label":"Скальный спуск","start":174.728,"name":"Обвал","theme":"mud","season":1,"index":7},{"env":"river","N":285,"A":165.334,"Y":-13.045,"label":"Звёздный склон","start":120.011,"name":"Горный перевал","theme":"night","season":1,"index":8},{"env":"kow","N":165,"A":229.252,"Y":-15.176,"label":"Гавань","start":188.02,"name":"Гравитация","theme":"meadow-mountain","season":1,"index":9},{"env":"arc","N":164,"A":115.339,"Y":-0.83,"label":"Дюны","start":114.139,"name":"Барханы","theme":"desert","season":2,"index":0},{"env":"saba","N":164,"A":187.999,"Y":-7.728,"label":"Мар-Саба","start":149.119,"name":"Сухое русло","theme":"desert","season":2,"index":1},{"env":"river","N":247,"A":235.03,"Y":-0.347,"label":"Белый склон","start":184.328,"name":"Ледяные ступени","theme":"snow","season":2,"index":2},{"env":"arc","N":155,"A":250.883,"Y":-9.776,"label":"Охра","start":221.712,"name":"Глиняный склон","theme":"mud","season":2,"index":3},{"env":"ny","N":266,"A":274.06,"Y":-23.817,"label":"Огни I‑95","start":244.63,"name":"Ночной каньон","theme":"night","season":2,"index":4},{"env":"saba","N":163,"A":220.89,"Y":-16.079,"label":"Песчаная гряда","start":177.538,"name":"Столовые горы","theme":"desert","season":2,"index":5},{"env":"river","N":295,"A":181.466,"Y":-24.466,"label":"Снежный спуск","start":129.897,"name":"Лавина","theme":"snow","season":2,"index":6},{"env":"river","N":205,"A":195.355,"Y":-0.148,"label":"Речная долина","start":156.813,"name":"Болото","theme":"mud","season":2,"index":7},{"env":"kow","N":165,"A":333.221,"Y":-24.432,"label":"Гонконг","start":304.486,"name":"Фонари","theme":"night","season":2,"index":8},{"env":"river","N":283,"A":363.351,"Y":-24.907,"label":"Верхняя дорога","start":330.141,"name":"Перевал ветров","theme":"snow","season":2,"index":9},{"env":"metro","N":276,"A":232.417,"Y":-24.447,"label":"Полночный город","start":179.815,"name":"Полночь","theme":"night","season":3,"index":0},{"env":"saba","N":166,"A":341.84,"Y":-30.656,"label":"Мираж","start":289.514,"name":"Миражи","theme":"desert","season":3,"index":1},{"env":"river","N":285,"A":230.437,"Y":-16.541,"label":"Ледяная река","start":186.86,"name":"Ледник","theme":"snow","season":3,"index":2},{"env":"ny","N":284,"A":348.183,"Y":-22.994,"label":"Мокрый мост","start":337.84,"name":"Трясина","theme":"mud","season":3,"index":3},{"env":"arc","N":165,"A":333.239,"Y":-21.261,"label":"Жаркий вираж","start":288.32,"name":"Скорпион","theme":"desert","season":3,"index":4},{"env":"metro","N":245,"A":389.47,"Y":-34.204,"label":"Чёрный квартал","start":347.121,"name":"Затмение","theme":"night","season":3,"index":5},{"env":"river","N":307,"A":381.15,"Y":-17.351,"label":"Горное озеро","start":337.952,"name":"Сераки","theme":"snow","season":3,"index":6},{"env":"arc","N":156,"A":229.658,"Y":-30.463,"label":"Крутой съезд","start":184.664,"name":"Оползень","theme":"mud","season":3,"index":7},{"env":"saba","N":162,"A":330.916,"Y":-27.143,"label":"Красные скалы","start":320.098,"name":"Пекло","theme":"desert","season":3,"index":8},{"env":"kow","N":166,"A":403.233,"Y":-45.82,"label":"Неоновый порт","start":376.02,"name":"Чёрная гравитация","theme":"night","season":3,"index":9}];
const $=id=>document.getElementById(id),memory=new Map();
try{
 const original=window.localStorage;
 for(let i=0;i<original.length;i++){
  const k=original.key(i);if(/^(gdv[6789]:|gdf:class|gravity-(ctrl|music|mute)|gd3:)/.test(k))memory.set(k,original.getItem(k));
 }
}catch{}
const data={get length(){return memory.size},key:i=>Array.from(memory.keys())[i]??null,getItem:k=>memory.get(String(k))??null,setItem:(k,v)=>memory.set(String(k),String(v)),removeItem:k=>memory.delete(String(k)),clear:()=>memory.clear()};
function read(k){try{return JSON.parse(data.getItem(k))}catch{}}
let chosen=read('gdv7:vehicle'),league=read('gdf:class');
if(!chosen||/^moto/.test(chosen))chosen=league?'moto'+league:chosen;
for(let [name,id] of [['machine',chosen],['pilot',read('gdv7:driver')]]){
 if(Array.from($(name).options).some(o=>o.value===id))$(name).value=id
}
const q=new URLSearchParams(location.search);
let selected=Math.max(1,Math.min(30,parseInt(q.get('map'))||9));
for(let [name,value] of [['machine',q.get('bike')],['pilot',q.get('rider')]])if(Array.from($(name).options).some(o=>o.value===value))$(name).value=value;
const label=$('season'),map=$('route');
function pick(){
 selected=Number(map.value);const p=plans[selected-1];
 $('caption').textContent=p.label;
 $('stats').textContent='Въезд на '+Math.round(p.A-3)+' м　·　'+p.N+' м в 3D';
 const url=new URL(location.href);url.searchParams.set('map',selected);history.replaceState(null,'',url)
}
function choose(n){
 map.replaceChildren();
 const j=(Number(label.value)-1)*10;
 for(let i=j;i<j+10;i++)map.appendChild(new Option((i-j+1)+'. '+plans[i].name,i+1));
 map.value=n||j+1;pick()
}
label.value=Math.ceil(selected/10);label.onchange=()=>choose();map.onchange=pick;choose(selected);
const script=url=>new Promise((resolve,reject)=>{
 const s=document.createElement('script');s.src=url;s.onload=resolve;s.onerror=()=>reject(Error('Нет связи с игрой'));document.head.appendChild(s)
});
let fast=false;
$('fast').onclick=()=>{fast=true;$('launch').click()};
$('launch').onclick=async()=>{
 try{
 Object.defineProperty(window,'localStorage',{value:data,configurable:true});
 if(window.localStorage!==data)throw Error('Сохранения не изолированы');
 const bike=$('machine').value;
 data.setItem('gravity-set',String(plans[selected-1].season));data.setItem('gdv7:driver',JSON.stringify($('pilot').value));
 data.setItem('gdv7:vehicle',JSON.stringify(bike));data.setItem('gdf:class',bike.startsWith('moto')?bike.slice(4):'140');
 for(let k of ['machine','pilot','launch','fast','season','route'])$(k).disabled=true;
 $('launch').textContent='ЗАГРУЗКА…';$('state').textContent='Подготовка байка и трассы';
 await script('game.js?v=955mix');
 await script('i95-drive/tour-race.js?v=2');
 await window.stage95(bike,plans[selected-1],fast);
 $('trip').remove();
 }catch(e){console.error(e);$('state').textContent='Не удалось запустить • '+e.message;$('launch').textContent='ПОВТОРИТЬ';$('launch').onclick=()=>location.reload();$('launch').disabled=false}
};
})();
