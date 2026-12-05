p='pv_src/v_models.js';s=open('us_src/u_models.js').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:70]; s=s.replace(a,b)
def cut(a,b,new):
    global s
    i=s.index(a);j=s.index(b,i);s=s[:i]+new+s[j:]
rep("let SACO=null,PLACA_NN=null,PLACA_NOMBRE=null;\nfunction setupUspa(gltf){const kids=[...gltf.scene.children];\n  for(const o of kids){const name=cleanName(o.name);\n    if(name==='saco__H'){toonize(o,false);SACO=o;G.H.add(o);continue}\n    if(name==='placa_nn'){toonize(o,false);PLACA_NN=o;scene.add(o);continue}\n    if(name==='placa_nombre'){toonize(o,false);PLACA_NOMBRE=o;o.visible=false;scene.add(o);continue}\n    toonize(o,/^(estacion|boliche|casas|bovedas|cementerio)/.test(name));",
"function setupPV(gltf){const kids=[...gltf.scene.children];\n  for(const o of kids){const name=cleanName(o.name);\n    toonize(o,/^(pvestacion|aduana|pvcasas|cobertizo)/.test(name));")
rep("const WHIT={p:[-1.5,2.9],rest:PI};\n","")
rep("  o.visible=false;scene.add(o);\n  const p=o.clone();p.children.forEach(c=>{c.visible=!c.isLight});p.position.set(WHIT.p[0],.3,WHIT.p[1]);p.rotation.y=WHIT.rest;p.visible=true;G.H.add(p);PAG={g:p,bag:p.children.find(c=>c.name.replace(/\\d{3}$/,'').startsWith('futre_maletin'))};\n  if(PAG.bag)PAG.bag.visible=false}",
"  o.visible=false;scene.add(o)}")
cut("// doña Elvira atiende el boliche.","/* ================= colliders",open('pv_src/_npcs.js').read())
cut("function initCols(){","function colList(){",open('pv_src/_cols.js').read())
cut("/* ================= el tren de las 16.40","function trainXZ()","""/* ================= el tren internacional, el primero en diez años, detenido por la nieve ================= */
// Máquina al oeste (x local negativa con T_D=[1,0]); cuando el quitanieves abre la vía, arranca para Chile.
const T_D=[1,0],T_A=Math.atan2(-T_D[1],T_D[0]);const T_O=[-14,0];
const TR={phase:'away',s:0,v:0,dist:0,lastQ:0,ride:null,col:null};
""")
rep("if(PAG&&PAG.g.visible)L.push(WHIT.p);","")
open(p,'w').write(s)
print('ok')
