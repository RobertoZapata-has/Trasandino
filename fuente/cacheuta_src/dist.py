import os,shutil
R='/home/claude/trasandino-fp'
def wrap(src):
    i=src.index('<div id="app">')
    return '<!DOCTYPE html>\n<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>[hidden]{display:none!important}body{margin:0}</style>\n'+src[:i]+'</head><body>\n'+src[i:]+'\n</body></html>\n'
os.makedirs(R+'/dist',exist_ok=True)
open(R+'/dist/guido.html','w').write(wrap(open(R+'/guido.html').read()))
open(R+'/dist/cacheuta.html','w').write(wrap(open(R+'/cacheuta.html').read()))
open(R+'/dist/potrerillos.html','w').write(wrap(open(R+'/potrerillos.html').read()))
open(R+'/dist/uspallata.html','w').write(wrap(open(R+'/uspallata.html').read()))
open(R+'/dist/puntavacas.html','w').write(wrap(open(R+'/puntavacas.html').read()))
open(R+'/dist/puentedelinca.html','w').write(wrap(open(R+'/puentedelinca.html').read()))
open(R+'/dist/lascuevas.html','w').write(wrap(open(R+'/lascuevas.html').read()))
shutil.copy(R+'/hub.html',R+'/dist/index.html')
for f in ['cacheuta_model.js','potrerillos_model.js','uspallata_model.js','puntavacas_model.js','puentedelinca_model.js','lascuevas_model.js','guido_model.js','clara_model.js','sereno_model.js','vigia_model.js']:shutil.copy(R+'/'+f,R+'/dist/'+f)
for f in ['hub_potrerillos.jpg']:shutil.copy('/tmp/claude-0/t5/'+f,R+'/dist/'+f)
shutil.copy(R+'/hub_uspallata.jpg',R+'/dist/hub_uspallata.jpg')
shutil.copy(R+'/hub_puntavacas.jpg',R+'/dist/hub_puntavacas.jpg')
shutil.copy(R+'/hub_puentedelinca.jpg',R+'/dist/hub_puentedelinca.jpg')
shutil.copy(R+'/hub_lascuevas.jpg',R+'/dist/hub_lascuevas.jpg')
for _f in ['hub_cacheuta.jpg','hub_guido.jpg']:shutil.copy(R+'/'+_f,R+'/dist/'+_f)
print(sorted(os.listdir(R+'/dist')))

# ---- portada de cada capítulo con la tipografía del menú (Eater + Special Elite) ----
import glob as _g
_OLD='family=Alfa+Slab+One&'
_NEW='family=Alfa+Slab+One&family=Eater&family=Special+Elite&'
_CSS='<style id="titlefont">#title h1{font-family:"Eater","Alfa Slab One",serif!important;letter-spacing:.02em;text-shadow:0 3px 0 #2a0d0a,0 0 26px rgba(179,38,30,.55),0 0 70px rgba(179,38,30,.3)!important}#title .sub,#end .k,#title .warn{font-family:"Special Elite","Courier New",monospace!important}#end h2{font-family:"Eater","Alfa Slab One",serif!important;font-weight:400}</style>'
for _f in _g.glob(R+'/dist/*.html'):
    if _f.endswith('index.html'): continue
    _s=open(_f).read()
    if 'id="titlefont"' in _s: continue
    _s=_s.replace(_OLD,_NEW,1).replace('</head>',_CSS+'</head>',1)
    open(_f,'w').write(_s)
shutil.copy(R+'/portada.jpg',R+'/dist/portada.jpg')

# ---- app instalable (PWA): íconos, manifest, service worker y registro en cada capítulo ----
import hashlib as _h, json as _j
for _f in ['icon-192.png','icon-512.png','apple-touch-icon.png','manifest.webmanifest']:shutil.copy(R+'/pwa/'+_f,R+'/dist/'+_f)
_HEAD=('<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#070606">'
 '<link rel="icon" href="icon-192.png" type="image/png"><link rel="apple-touch-icon" href="apple-touch-icon.png">'
 '<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">'
 '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Trasandino">'
 '<script id="swreg">if("serviceWorker"in navigator&&/github\\.io$|^localhost$|^127\\.0\\.0\\.1$/.test(location.hostname))addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}))</script>')
for _f in _g.glob(R+'/dist/*.html'):
    if _f.endswith('index.html'): continue
    _s=open(_f).read()
    if 'id="swreg"' in _s: continue
    open(_f,'w').write(_s.replace('</head>',_HEAD+'</head>',1))
_all=sorted(f for f in os.listdir(R+'/dist') if f!='sw.js' and not f.startswith('.'))
_hs=_h.sha1()
for f in _all:_hs.update(open(R+'/dist/'+f,'rb').read())
_shell=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png','portada.jpg']+[f for f in _all if f.startswith('hub_')]
_cdn=['https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js']
_sw=open(R+'/pwa/sw_tpl.js').read().replace('__VER__',_hs.hexdigest()[:10]).replace('__SHELL__',_j.dumps(_shell)).replace('__ALL__',_j.dumps(_all+_cdn))
open(R+'/dist/sw.js','w').write(_sw)
