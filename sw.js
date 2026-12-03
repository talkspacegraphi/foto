const C='foto-shell-2',MAX=80;
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','manifest.json'])).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
async function trim(c){const k=await c.keys();if(k.length>MAX)await Promise.all(k.slice(0,k.length-MAX).map(x=>c.delete(x)))}
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==location.origin||r.headers.has('range'))return;
 e.respondWith((async()=>{
  const c=await caches.open(C),hit=await c.match(r);
  const net=fetch(r).then(res=>{if(res.status===200){c.put(r,res.clone()).then(()=>trim(c)).catch(()=>{})}return res}).catch(()=>null);
  if(hit){e.waitUntil(net);return hit}
  const res=await net;
  if(res)return res;
  return r.mode==='navigate'?(await c.match('index.html')||Response.error()):Response.error();
 })())});
