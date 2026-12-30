const prefix='imposter:'+self.registration.scope+':'
const cacheName=prefix+'1.3.1'
const files=['index.html','manifest.webmanifest','apple-touch-icon.png','icon-192.png','icon-512.png','maskable.png']
const url=file=>new URL(file,self.registration.scope).href
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files.map(file=>new Request(url(file),{cache:'reload'})))))
})
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys()
    await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)))
    await self.clients.claim()
  })())
})
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return
  const target=new URL(event.request.url)
  target.search=''
  const file=target.href===url('./')?'index.html':files.find(name=>url(name)===target.href)
  if(!file)return
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName)
    return (await cache.match(url(file))) || fetch(event.request)
  })())
})
