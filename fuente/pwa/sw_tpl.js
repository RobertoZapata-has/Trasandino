/* Trasandino · service worker: guarda el juego en el cel a medida que jugás (y todo de una con "Jugar sin internet") */
const V='trasandino-__VER__';
const SHELL=__SHELL__;
const ALL=__ALL__;
const CDN=['cdnjs.cloudflare.com','cdn.jsdelivr.net','fonts.googleapis.com','fonts.gstatic.com'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('trasandino-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);const same=u.origin===location.origin;
  if(!same&&!CDN.includes(u.hostname))return;
  if(r.mode==='navigate'||(same&&u.pathname.endsWith('.html'))){
    // páginas: primero internet (para tener la última versión), si no hay, lo guardado
    e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res})
      .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('index.html'))));return}
  // modelos, imágenes, three.js y letras: primero lo guardado
  e.respondWith(caches.match(r,{ignoreSearch:same}).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res})));
});
