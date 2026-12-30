const CACHE='dunkle-raetsel-2';
const PREFIX='dunkle-raetsel-';
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./','./index.html','./cases.js','./manifest.json','./icon.png'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  e.respondWith(fetch(e.request).then(async r=>{if(r.ok){const cache=await caches.open(CACHE);await cache.put(e.request,r.clone()).catch(()=>{})}return r}).catch(async()=>{const cache=await caches.open(CACHE);return (await cache.match(e.request))||(e.request.mode==='navigate'?await cache.match('./index.html'):null)||Response.error()}))
});
