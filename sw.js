// Opt-in full offline copy. No external analytics, user files or saved data are cached.
const PREFIX='tayyar-'+self.registration.scope+'-';
const CACHE=PREFIX+'__BUILD__';
const root=new URL('./',self.location).href,entry=new URL('index.html',root).href;
const paths=__PATHS__.map(p=>new URL(p,root).href);
const known=new Set(paths);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 try{
  const queue=[entry,...paths];
  async function download(){
   while(queue.length){
    const url=queue.shift();
    const result=await fetch(url,{cache:url===entry?'reload':'force-cache'});
    if(!result.ok||result.type==='opaque'||(url!==entry&&result.headers.get('content-type')?.includes('text/html')))throw Error('Resource unavailable');
    await cache.put(url,result)
   }
  }
  await Promise.all(Array.from({length:5},download));
  await self.skipWaiting()
 }catch(e){await caches.delete(CACHE);throw e}
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await Promise.all((await caches.keys()).filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)));
 await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin)return;
 url.search='';url.hash='';
 if(request.mode==='navigate'&&(url.href===root||url.href===entry)){
  event.respondWith((async()=>{
   try{const res=await fetch(request);if(res.ok)return res}catch{}
   return (await caches.open(CACHE)).match(entry)
  })());
 }else if(known.has(url.href)){
  event.respondWith((async()=>await (await caches.open(CACHE)).match(url.href)||fetch(request))())
 }
});
