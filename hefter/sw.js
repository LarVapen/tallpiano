/* Gjør at appen virker uten nett. Øk V når noe endres. */
const V='hefter-4',L='heftelyd'; /* L: opplesningen. Filnavnene er unike, så den kan ligge når V øker. */
const F=['./','index.html','style.css','lyd.js','data.js','art.js','books.js','app.js','manifest.webmanifest','icon.png','icon-512.png','fonts/lilita.woff2','fonts/andika.woff2','fonts/baloo.woff2','fonts/baloo7.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('hefter-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(u.pathname.includes('/lyd/'))return e.respondWith(caches.open(L).then(c=>c.match(u.href).then(h=>h||fetch(u.href).then(r=>{if(r.ok&&r.status===200)c.put(u.href,r.clone());return r}))));
 e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true}).then(h=>h||fetch(e.request))))});
