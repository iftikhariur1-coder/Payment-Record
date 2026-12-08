const C='uc-v6',F=['./','./manifest.json','./icon-192.png','./icon-512.png'];
const clean=async r=>r.redirected?new Response(await r.blob(),{status:200,headers:r.headers}):r;
self.addEventListener('install',e=>{self.skipWaiting();
 e.waitUntil(caches.open(C).then(c=>Promise.all(F.map(u=>fetch(u,{cache:'reload'}).then(clean).then(r=>r.ok&&c.put(u,r)).catch(()=>{})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
 const q=e.request;if(q.method!=='GET')return;
 const key=q.mode==='navigate'?'./':q;
 e.respondWith(caches.open(C).then(async c=>{
  const hit=await c.match(key,{ignoreSearch:true});
  const net=fetch(q).then(clean).then(r=>{if(r&&r.ok&&r.type==='basic')c.put(key,r.clone());return r}).catch(()=>null);
  if(hit){e.waitUntil(net);return hit}
  return (await net)||(q.mode==='navigate'?c.match('./'):Response.error());
 }))});
