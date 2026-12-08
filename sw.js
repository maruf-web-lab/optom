const CACHE='optom-v10';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
/*uz*/if(new URL(r.url).pathname.indexOf('/uz/')>=0)return;
 const nav=r.mode==='navigate';
 e.respondWith(caches.open(CACHE).then(async c=>{
  const key=nav?'./index.html':r;
  const hit=await c.match(key,{ignoreSearch:nav});
  const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(key,res.clone());return res}).catch(()=>null);
  if(hit){e.waitUntil(net);return hit}
  const res=await net;return res||new Response('Нет связи',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
 }));
});
