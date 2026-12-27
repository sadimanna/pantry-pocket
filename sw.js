const PREFIX="pantry-pocket-shell:"+new URL(self.registration.scope).pathname+":";
const CACHE=PREFIX+"v3";
const FILES=["./","./index.html","./app.js","./categories.js","./share.js","./style.css","./manifest.webmanifest","./icon-192.png","./icon-512.png","./Pantry-Pocket.html"];
self.addEventListener("install",event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET"||new URL(event.request.url).origin!==self.location.origin)return;
  const known=FILES.map(f=>new URL(f,self.registration.scope).href);
  if(!known.includes(event.request.url))return;
  event.respondWith(fetch(event.request).then(response=>{
    if(response.ok&&!response.redirected){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(event.request,copy)))}
    return response;
  }).catch(async()=>{
    const cache=await caches.open(CACHE),saved=await cache.match(event.request);
    return saved??(event.request.mode==="navigate"?await cache.match(new URL("./index.html",self.registration.scope)):undefined)??Response.error();
  }));
});
