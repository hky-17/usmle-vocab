// Network first (always the newest version when online), cache as a fallback for offline use.
const CACHE='usmle-vocab-v3';
const FILES=['./','index.html','fa.json','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(FILES.map(f=>fetch(f,{cache:'no-store'}).then(r=>r.ok&&c.put(f,r)).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    try{
      const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),5000);
      const r=await fetch(u.href,{cache:'no-store',signal:ctl.signal});clearTimeout(t);
      if(r.ok)c.put(e.request,r.clone());
      return r;
    }catch(err){
      return (await c.match(e.request,{ignoreSearch:true}))||(e.request.mode==='navigate'?await c.match('./'):undefined)||Response.error();
    }
  })());
});
