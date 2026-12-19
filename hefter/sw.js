/* Gjør at appen virker uten nett. Øk V når noe endres. */
const V='hefter-3';
const F=['./','index.html','style.css','data.js','art.js','books.js','app.js','manifest.webmanifest','icon.png','icon-512.png','fonts/lilita.woff2','fonts/andika.woff2','fonts/baloo.woff2','fonts/baloo7.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('hefter-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true}).then(h=>h||fetch(e.request))))});
