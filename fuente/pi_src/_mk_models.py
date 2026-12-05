s=open('pv_src/v_models.js').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:70]; s=s.replace(a,b)
def cut(a,b,new):
    global s
    i=s.index(a);j=s.index(b,i);s=s[:i]+new+s[j:]
rep("function setupPV(gltf){const kids=[...gltf.scene.children];\n  for(const o of kids){const name=cleanName(o.name);\n    toonize(o,/^(pvestacion|aduana|pvcasas|cobertizo)/.test(name));",
"let HOTEL=null,RUINA=null;\nfunction setupPI(gltf){const kids=[...gltf.scene.children];\n  for(const o of kids){const name=cleanName(o.name);\n    toonize(o,/^(piestacion|hotel|banos|capilla|puente)/.test(name));\n    if(name==='hotel__H')HOTEL=o;if(name==='hotel_cartel__H'){HOTEL_C=o}\n    if(name==='hotelruina'){RUINA=o;scene.add(o);continue}")
rep("let HOTEL=null,RUINA=null;","let HOTEL=null,RUINA=null,HOTEL_C=null;")
cut("// Nélida atiende la fonda","/* ================= colliders","""// Rosa, la mucama del hotel (la misma de Cacheuta, treinta y un años después). Don Aurelio, el jefe de estación.
const ROSA_P=[-12.6,29.6];
const NPCS={rosa:{key:'CLARA',url:'clara_model.js',h:1.58,p:ROSA_P.slice(),y:.3,rest:PI},
  aurelio:{key:'VIGIA',url:'vigia_model.js',h:1.76,p:[6.5,3.0],y:.3,rest:PI*.15}};
async function loadCharacters(){let k=0;const ids=Object.keys(NPCS);
  for(const id of ids){const n=NPCS[id];try{const g=await loadGLB(n.key,n.url);const ch=charFrom(g,n.h);ch.root.position.set(n.p[0],n.y,n.p[1]);ch.root.rotation.y=n.rest;ch.rest=n.rest;G.H.add(ch.root);NPC[id]=ch;
      if(id==='rosa')greyHair(ch.root)}catch(err){console.warn(err)}k++;setLoad(.6+.35*k/ids.length)}}
// Rosa ya tiene canas: se aclaran los tonos oscuros del pelo en la textura
function greyHair(root){root.traverse(c=>{if(!c.isMesh)return;const arr=Array.isArray(c.material);const ms=arr?c.material:[c.material];const out=ms.map(m=>{if(!m.map||!m.map.image)return m;
    try{const im=m.map.image,cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;const cx=cv.getContext('2d');cx.drawImage(im,0,0);const d=cx.getImageData(0,0,cv.width,cv.height),p=d.data;
      for(let i=0;i<p.length;i+=4){const r=p[i],g=p[i+1],b=p[i+2];const l=(r+g+b)/3;if(l<70&&r>=b-8){const v=150+l;p[i]=v;p[i+1]=v-4;p[i+2]=v-10}}
      cx.putImageData(d,0,0);const t=new THREE.CanvasTexture(cv);t.flipY=m.map.flipY;t.encoding=m.map.encoding;const n=m.clone();n.map=t;n.onBeforeCompile=m.onBeforeCompile;n.customProgramCacheKey=m.customProgramCacheKey;n.needsUpdate=true;return n}catch(e){return m}});c.material=arr?out:out[0]})}
function moveNPC(id,p,rest,y){const n=NPCS[id];n.p=p.slice();if(rest!==undefined)n.rest=rest;if(y!==undefined)n.y=y;const ch=NPC[id];if(!ch)return;ch.root.position.set(n.p[0],n.y,n.p[1]);ch.rest=n.rest;ch.root.rotation.y=n.rest}

""")
cut("function initCols(){","function colList(){","""function initCols(){
  addCol('both',-5.75,4.92,0,4.25,.2,4);addCol('both',5.25,4.92,0,4.75,.2,4);addCol('both',0,11.08,0,10,.2,4);addCol('both',-9.82,8,0,.2,3.3,4);addCol('both',9.82,8,0,.2,3.3,4);
  addCol('both',-4,7.75,0,1.5,.3,1);
  addCol('HOT',HOT[0],HOT[1],0,HW_/2+.1,HD_/2+.1,9);                   // el hotel entero, antes del alud
  addCol('RUI',HOT[0],HOT[1],0,HW_/2,HD_/2,1.2);                      // sus ruinas: muros bajos
  // capilla, con la puerta al norte
  const [cx,cz]=CAP;addCol('both',cx-2.15,cz-4.75,0,.85,.25,4);addCol('both',cx+2.15,cz-4.75,0,.85,.25,4);addCol('both',cx,cz+4.75,0,3,.25,4);addCol('both',cx-2.75,cz,0,.25,5,4);addCol('both',cx+2.75,cz,0,.25,5,4);
  addCol('both',cx,cz+3.8,0,1,.45,1);
  // baños: muro de atrás y laterales
  addCol('both',BAN[0],BAN[1]+2,0,5,.25,3);addCol('both',BAN[0]-5,BAN[1],0,.25,2,3);addCol('both',BAN[0]+5,BAN[1],0,.25,2,3);
  for(let i=0;i<4;i++)addCol('both',BAN[0]-5+.35+i*(10-.7)/3,BAN[1]-2,0,.35,.3,3);
  // bordes del puente natural (no caerse por el costado)
  addCol('both',PB.x0,-34,0,.15,15,1.2);addCol('both',PB.x1,-34,0,.15,15,1.2);
  // puestos de artesanías y garita (hoy)
  for(let i=0;i<5;i++)addCol('P',-8+i*4.2,-15.5,0,1.5,.4,2.4);
  addCol('P',GARITA[0],GARITA[1]+1,0,1.6,.1,2.2)}
""")
rep("function colList(){const e=isPast()?'H':'P';const L=COLS.filter(b=>b.era==='both'||b.era===e);if(isPast()&&TRN&&TR.phase!=='away'&&TR.col)L.push(TR.col);return L}",
    "function colList(){const e=isPast()?'H':'P';return COLS.filter(b=>b.era==='both'||b.era===e||(b.era==='HOT'&&isPast()&&!S.avalDone)||(b.era==='RUI'&&(!isPast()||S.avalDone)))}")
cut("/* ================= el tren internacional","function trainXZ()","""/* ================= sin tren en esta tarde: el modelo de Guido solo aporta al Futre y los brazos ================= */
const T_D=[1,0],T_A=0;const T_O=[0,0];
const TR={phase:'away',s:0,v:0,dist:0,lastQ:0,ride:null,col:null};
""")

open('pi_src/w_models.js','w').write(s)
print('ok')
