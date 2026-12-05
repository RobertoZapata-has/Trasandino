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
