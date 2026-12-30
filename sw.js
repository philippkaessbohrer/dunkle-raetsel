const CACHE='dunkle-raetsel-3';
const PREFIX='dunkle-raetsel-';
const root=new URL(self.registration.scope);
const shell=new URL('index.html',root).href;
const assets=['./','./index.html','./cases.js?v=3','./manifest.json','./icon.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(assets.map(path=>new Request(new URL(path,root),{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='GET'||!url.href.startsWith(root.href))return;
  // Never answer a version check from the offline cache.
  if(url.pathname===new URL('version.json',root).pathname){e.respondWith(fetch(e.request,{cache:'no-store'}));return}
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const key=e.request.mode==='navigate'?shell:e.request;
    try{
      const response=await fetch(e.request,{cache:'no-store'});
      if(response.ok)await cache.put(key,response.clone()).catch(()=>{});
      return response;
    }catch{
      return (await cache.match(key))||Response.error();
    }
  })());
});
