const c='inna-journal-amber-v2'
self.addEventListener('install',e=>e.waitUntil(caches.open(c).then(a=>a.addAll(['./','index.html','style.css','data.js','app.js','logo.png','icon.png','journal.jpg','over.ttf','bold.ttf','app.webmanifest'])).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{if(e.request.url.startsWith(self.registration.scope))e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)))})
