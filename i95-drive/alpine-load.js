(async()=>{try{
const res=await fetch("r149.gzbin");
const src=await new Response(res.body.pipeThrough(new DecompressionStream("gzip"))).blob();
for(const url of [URL.createObjectURL(new Blob([src],{type:"text/javascript"})),"loader.js","alpine.js"]){
await new Promise((ok,bad)=>{let s=document.createElement("script");s.src=url;s.onload=ok;s.onerror=bad;document.body.appendChild(s)})}
}catch(e){document.getElementById("msg").textContent="Не удалось запустить 3D • "+e.message}})()






