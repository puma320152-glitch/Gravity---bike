(()=>{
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
const script=url=>new Promise((resolve,reject)=>{
 const s=document.createElement('script');s.src=url;s.onload=resolve;s.onerror=()=>reject(Error('Нет связи с игрой'));document.head.appendChild(s)
});
$('launch').onclick=async()=>{
 try{
 Object.defineProperty(window,'localStorage',{value:data,configurable:true});
 if(window.localStorage!==data)throw Error('Сохранения не изолированы');
 const bike=$('machine').value;
 data.setItem('gravity-set','1');data.setItem('gdv7:driver',JSON.stringify($('pilot').value));
 data.setItem('gdv7:vehicle',JSON.stringify(bike));data.setItem('gdf:class',bike.startsWith('moto')?bike.slice(4):'140');
 for(let k of ['machine','pilot','launch'])$(k).disabled=true;
 $('launch').textContent='ЗАГРУЗКА…';$('state').textContent='Подготовка байка и трассы';
 await script('game.js?v=955mix');
 await script('i95-drive/stage-race.js?v=2');
 await window.stage95(bike);
 $('trip').remove();
 }catch(e){console.error(e);$('state').textContent='Не удалось запустить • '+e.message;$('launch').textContent='ПОВТОРИТЬ';$('launch').onclick=()=>location.reload();$('launch').disabled=false}
};
})();
