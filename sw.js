/* Trasandino · service worker: guarda el juego en el cel a medida que jugás (y todo de una con "Jugar sin internet") */
const V='trasandino-14671b8532';
const SHELL=["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "portada.jpg", "hub_cacheuta.jpg", "hub_guido.jpg", "hub_lascuevas.jpg", "hub_potrerillos.jpg", "hub_puentedelinca.jpg", "hub_puntavacas.jpg", "hub_uspallata.jpg"];
const ALL=["apple-touch-icon.png", "cacheuta.html", "cacheuta_model.js", "clara_model.js", "guido.html", "guido_model.js", "hub_cacheuta.jpg", "hub_guido.jpg", "hub_lascuevas.jpg", "hub_potrerillos.jpg", "hub_puentedelinca.jpg", "hub_puntavacas.jpg", "hub_uspallata.jpg", "icon-192.png", "icon-512.png", "index.html", "lascuevas.html", "lascuevas_model.js", "manifest.webmanifest", "portada.jpg", "potrerillos.html", "potrerillos_model.js", "puentedelinca.html", "puentedelinca_model.js", "puntavacas.html", "puntavacas_model.js", "sereno_model.js", "uspallata.html", "uspallata_model.js", "vigia_model.js", "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js", "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js"];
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
