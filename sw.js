// Uygulamayı telefonda saklar; internet olmadan da açılır.
const AD='ders-programim-9c77f80afa',L=["./", "yerel.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maske.png", "logo-ekran.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(AD).then(c=>c.addAll(L.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('ders-programim-')&&x!==AD).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(AD).then(c=>c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
