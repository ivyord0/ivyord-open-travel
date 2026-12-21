// A versioned, complete app shell: HTML and its dependencies are served together.
const CACHE='ivyord-open-travel-v1.0.2';
const PREFIX='ivyord-open-travel-';
const scope=new URL(self.registration.scope);
const FILES=['./index.html','./styles.css','./app.mjs','./data.mjs','./planner.mjs','./i18n.mjs','./locales/en.json','./locales/bg.json','./locales/de.json','./manifest.webmanifest','./icon.png'];
const assets=new Set(FILES.map(file=>new URL(file,scope).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  try { await cache.addAll(FILES.map(file=>new Request(new URL(file,scope),{cache:'reload'}))); }
  catch(error) { await caches.delete(CACHE); throw error; }
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  if(url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
  const entry=new URL('./index.html',scope);
  const navigation=event.request.mode==='navigate'&&(url.pathname===scope.pathname||url.pathname===entry.pathname);
  url.search='';url.hash='';
  if(!navigation&&!assets.has(url.href))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const cached=await cache.match(navigation?entry.href:url.href);
    return cached||fetch(event.request);
  })());
});
