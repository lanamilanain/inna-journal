const c='inna-journal-amber-v6'
self.addEventListener('install',e=>e.waitUntil(caches.open(c).then(a=>a.addAll(['./','index.html','style.css','data.js','app.js?v=5','logo.png','icon.png','journal.jpg','over.ttf','bold.ttf','app.webmanifest'])).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{if(e.request.url.startsWith(self.registration.scope))e.respondWith(fetch(e.request,{cache:'no-cache'}).catch(()=>caches.match(e.request,{cacheName:c})))})

self.addEventListener('push',event=>event.waitUntil((async()=>{
 let body='Загляни в план на сегодня'
 try{
  const r=await (await caches.open('inna-times')).match('./reminder-labels')
  if(r){
   const slots=await r.json(),now=Date.now()
   const current=slots.filter(([t])=>t<=now&&t>now-300000).at(-1)
   if(current)body=current[1]
  }
 }catch{}
 await self.registration.showNotification('Inna Journal',{body,icon:'./icon.png',tag:'inna-'+Math.floor(Date.now()/60000)})
})()))
self.addEventListener('notificationclick',e=>{
 e.notification.close()
 e.waitUntil((async()=>{
  const url=self.registration.scope
  const tab=(await self.clients.matchAll({type:'window'})).find(w=>w.url.startsWith(url))
  if(tab){await tab.focus();tab.postMessage('journal-today')}
  else await self.clients.openWindow(url)
 })())
})

