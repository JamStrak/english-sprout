// Isolated to /play/. Use the last installed version on unreliable connections.
const prefix='xiaoya-family-play-',name=prefix+'c23f619e2a9957ae',home=self.registration.scope;
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(name);
  const res=await fetch(home,{cache:'reload',credentials:'omit'});
  if(!res.ok||res.redirected||!res.headers.get('content-type')?.includes('text/html'))throw Error('Unavailable');
  const bytes=await res.clone().arrayBuffer();
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
  if(!digest.startsWith('c23f619e2a9957ae'))throw Error('Retry once the deployment is ready');
  await cache.put(home,res);
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  await self.clients.claim();
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==name).map(k=>caches.delete(k)));
})()));
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='GET'||e.request.mode!=='navigate'||![home,home+'index.html'].includes(url.origin+url.pathname))return;
  e.respondWith((async()=>{
    const file=await caches.match(home,{cacheName:name});
    return file||fetch(e.request);
  })());
});
