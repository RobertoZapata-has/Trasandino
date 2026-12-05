import os,shutil
R='/home/claude/trasandino-fp'
def wrap(src):
    i=src.index('<div id="app">')
    return '<!DOCTYPE html>\n<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>[hidden]{display:none!important}body{margin:0}</style>\n'+src[:i]+'</head><body>\n'+src[i:]+'\n</body></html>\n'
os.makedirs(R+'/dist',exist_ok=True)
open(R+'/dist/guido.html','w').write(wrap(open(R+'/guido.html').read()))
open(R+'/dist/cacheuta.html','w').write(wrap(open(R+'/cacheuta.html').read()))
open(R+'/dist/potrerillos.html','w').write(wrap(open(R+'/potrerillos.html').read()))
shutil.copy(R+'/hub.html',R+'/dist/index.html')
for f in ['cacheuta_model.js','potrerillos_model.js','guido_model.js','clara_model.js','sereno_model.js','vigia_model.js']:shutil.copy(R+'/'+f,R+'/dist/'+f)
for f in ['hub_potrerillos.jpg']:shutil.copy('/tmp/claude-0/t5/'+f,R+'/dist/'+f)
print(sorted(os.listdir(R+'/dist')))
