s=open('pi_src/w_models.js').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:70]; s=s.replace(a,b)
def cut(a,b,new):
    global s
    i=s.index(a);j=s.index(b,i);s=s[:i]+new+s[j:]
rep("let HOTEL=null,RUINA=null,HOTEL_C=null;\nfunction setupPI(gltf){const kids=[...gltf.scene.children];\n  for(const o of kids){const name=cleanName(o.name);\n    toonize(o,/^(piestacion|hotel|banos|capilla|puente)/.test(name));\n    if(name==='hotel__H')HOTEL=o;if(name==='hotel_cartel__H'){HOTEL_C=o}\n    if(name==='hotelruina'){RUINA=o;scene.add(o);continue}",
"let SELLO=null;\nfunction setupLC(gltf){const kids=[...gltf.scene.children];\n  for(const o of kids){const name=cleanName(o.name);\n    toonize(o,/^(lcestacion|lccasas|galpon|portal)/.test(name));\n    if(name==='sello__P'){SELLO=o;scene.add(o);continue}")
# guido parts: el tren de 1910 queda quieto junto al límite; un clon azul es el tren fantasma
rep("if(name.includes('__TRAIN')){toonize(o,false);TRN={g:o};for(const cx of[14.5,21,30.5]){const pl=new THREE.PointLight(C('#ffcf8a'),.9,7,2);pl.position.set(cx,3.3,0);o.add(pl)}o.traverse(c=>{if(/^rueda/.test(c.name))WHEELS.push({o:c,r:/rueda_g/.test(c.name)?.56:.38})});o.visible=false;scene.add(o);continue}",
    "if(name.includes('__TRAIN')){toonize(o,false);TRN={g:o};makeGhost(o);o.position.set(LIMITE-44,0,0);o.rotation.y=0;G.H.add(o);continue}")
rep("  o.visible=false;scene.add(o)}","  o.visible=false;scene.add(o);\n  const p=o.clone();p.children.forEach(c=>{c.visible=!c.isLight&&!/maletin/.test(c.name)});p.position.set(YW_P[0],0,YW_P[1]);p.rotation.y=PI/2;p.visible=true;G.H.add(p);PAG={g:p}}")
cut("// Rosa, la mucama del hotel","/* ================= colliders","""// 1910: el joven Whitley, con cabeza y galera, junto al último coche del primer tren
const YW_P=[LIMITE+3,1.1];
const NPCS={};
async function loadCharacters(){setLoad(.95)}
// el tren fantasma: el mismo tren, azul y transparente, que se puede atravesar
let GHOST=null;const GT={phase:'away',s:0,v:0,mode:'station'};
function makeGhost(o){const g=o.clone();const gm=new THREE.MeshBasicMaterial({color:C('#9fbcff'),transparent:true,opacity:.32,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
  g.traverse(c=>{if(c.isMesh){c.material=gm;c.castShadow=false}if(c.isLight)c.visible=false});
  const hl=new THREE.PointLight(C('#cfe0ff'),2.2,40,1.6);hl.position.set(-11,2.2,0);g.add(hl);const lb=new THREE.Mesh(new THREE.SphereGeometry(.35,10,10),new THREE.MeshBasicMaterial({color:C('#f2f6ff')}));lb.position.set(-11,2.2,0);g.add(lb);
  g.visible=false;scene.add(g);GHOST=g}

""")
cut("function initCols(){","function colList(){","""function initCols(){
  addCol('both',-5.75,4.92,0,4.25,.2,4);addCol('both',5.25,4.92,0,4.75,.2,4);addCol('both',0,11.08,0,10,.2,4);addCol('both',-9.82,8,0,.2,3.3,4);addCol('both',9.82,8,0,.2,3.3,4);
  addCol('both',-4,7.75,0,1.5,.3,1);
  for(const [x,z,a,w,d] of LC_CASAS)addCol('both',x,z,a,w/2+.1,d/2+.1,2.8);
  addCol('both',GAL[0],GAL[1],0,GAL_W/2+.1,GAL_D/2+.1,4.4);
  // la boca: la fachada a los costados del vano, y la tapia en el vano
  addCol('both',PX-.8,-5.4,0,.8,2.8,11);addCol('both',PX-.8,5.4,0,.8,2.8,11);addCol('both',PX-.5,0,0,.4,2.6,7);
  for(const s of[-1,1])addCol('both',PX+5.6,s*10.3,-s*.32,6,.6,6.5);
  // el túnel: pared norte entera; pared sur con los nichos de refugio
  addCol('both',(TUN.x0+TUN.x1)/2,-TUN.hw-.2,0,(TUN.x0-TUN.x1)/2,.2,6);
  const ed=[TUN.x0,...[...REFUGIOS].sort((a,b)=>b-a).flatMap(r=>[r+.8,r-.8]),TUN.x1];for(let i=0;i<ed.length;i+=2)addCol('both',(ed[i]+ed[i+1])/2,TUN.hw+.2,0,(ed[i]-ed[i+1])/2,.2,6);
  for(const r of REFUGIOS){addCol('both',r,TUN.hw+1.4,0,.8,.1,3);addCol('both',r-.9,TUN.hw+.65,0,.1,.65,3);addCol('both',r+.9,TUN.hw+.65,0,.1,.65,3)}
  addCol('both',TUN.x1,0,0,.3,TUN.hw,6);
  // 1910: el primer tren, quieto pasando el límite
  addCol('H',LIMITE-44+15.3,0,0,25.7,1.45,4.5);
  addCol('P',GARITA[0],GARITA[1]+1,0,1.6,.1,2.2)}
""")
rep("function colList(){const e=isPast()?'H':'P';return COLS.filter(b=>b.era==='both'||b.era===e||(b.era==='HOT'&&isPast()&&!S.avalDone)||(b.era==='RUI'&&(!isPast()||S.avalDone)))}",
    "function colList(){const e=isPast()?'H':'P';return COLS.filter(b=>b.era==='both'||b.era===e)}")
open('lc_src/x_models.js','w').write(s)
print('ok')
