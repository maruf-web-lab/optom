const CACHE='optom-v18';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
/*uz*/if(/\/(uz|uzc|tj)\//.test(new URL(r.url).pathname))return;
if(/\/(admin|shop)\//.test(new URL(r.url).pathname))return;
 const off=()=>new Response('Нет связи',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
 if(r.mode==='navigate'){e.respondWith((async()=>{const c=await caches.open(CACHE);
  try{const res=await Promise.race([fetch(r.url,{cache:'no-store'}),new Promise((_,j)=>setTimeout(j,6000))]);if(res&&res.ok){c.put('./index.html',res.clone());return res}}catch(x){}
  return (await c.match('./index.html'))||off()})());return}
 e.respondWith(caches.open(CACHE).then(async c=>{
  const hit=await c.match(r);
  const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res}).catch(()=>null);
  if(hit){e.waitUntil(net);return hit}
  return (await net)||off();
 }));
});
