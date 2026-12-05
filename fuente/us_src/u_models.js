/* ================= model loading ================= */
function loadScript(url){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=url;s.async=true;s.onload=()=>res();s.onerror=()=>rej(new Error('no se pudo cargar '+url));document.head.appendChild(s)})}
async function loadGLB(key,url){await loadScript(url);const b64=window['MODEL_'+key];if(!b64)throw new Error('modelo vacío '+key);delete window['MODEL_'+key];
  const bin=atob(b64),buf=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)buf[i]=bin.charCodeAt(i);
  return new Promise((res,rej)=>new THREE.GLTFLoader().parse(buf.buffer,'',res,rej))}
const MATC={};
function toonFrom(m,ds){const k=(m.name||m.uuid)+(ds?'~ds':'');if(MATC[k])return MATC[k];const em=m.emissive&&(m.emissive.r+m.emissive.g+m.emissive.b)>0.01;
  let t;
  if(/^vidrio_coche/.test(k))t=new THREE.MeshBasicMaterial({color:m.color.clone(),transparent:true,opacity:.18,depthWrite:false});
  else t=toon({color:m.color.clone(),map:m.map||null,emissive:em?m.color.clone().multiplyScalar(.55):null,paint:m.map?.3:(/vidrio|cartel|negro|blanco|placa|letras|farol|hojalata/.test(k)?.3:1),ao:m.map?0:1});
  if(m.map){m.map.anisotropy=4}
  if(ds)t.side=THREE.DoubleSide;t.name=k;MATC[k]=t;return t}
const WHEELS=[];
const cleanName=n=>n.replace(/\.\d+$/,'').replace(/\d{3}$/,'');
function toonize(o,ds){o.traverse(c=>{if(c.isMesh){const ms=Array.isArray(c.material)?c.material.map(x=>toonFrom(x,ds)):toonFrom(c.material,ds);c.material=ms;c.castShadow=true;c.receiveShadow=true}})}
let SACO=null,PLACA_NN=null,PLACA_NOMBRE=null;
function setupUspa(gltf){const kids=[...gltf.scene.children];
  for(const o of kids){const name=cleanName(o.name);
    if(name==='saco__H'){toonize(o,false);SACO=o;G.H.add(o);continue}
    if(name==='placa_nn'){toonize(o,false);PLACA_NN=o;scene.add(o);continue}
    if(name==='placa_nombre'){toonize(o,false);PLACA_NOMBRE=o;o.visible=false;scene.add(o);continue}
    toonize(o,/^(estacion|boliche|casas|bovedas|cementerio)/.test(name));
    const era=name.includes('__H')?'H':name.includes('__P')?'P':null;(era?G[era]:scene).add(o)}}
function poolMat(){return new THREE.ShaderMaterial({uniforms:{uTime:U.uTime,uK:{value:.12}},
  vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform float uTime,uK;varying vec3 vW;${NOISE_GLSL}
    void main(){vec2 p=vW.xz*.9;float n=tn(p*1.7+vec2(uTime*.1,-uTime*.6));float ring=step(.92,fract(length(fract(p*.35)-.5)*5.0-uTime*.5))*.4;
      vec3 night=mix(vec3(.06,.12,.14),vec3(.14,.24,.26),n),day=mix(vec3(1.0,.8,.46),vec3(.66,.78,.62),n);vec3 c=mix(night,day+ring*.4,uK);c*=1.0+.15*sin(uTime*2.0)*uK;gl_FragColor=vec4(c,1.0);}`})}
function setupGuidoParts(gltf){const kids=[...gltf.scene.children];
  for(const o of kids){const name=cleanName(o.name);
    if(name.includes('__TRAIN')){toonize(o,false);TRN={g:o};for(const cx of[14.5,21,30.5]){const pl=new THREE.PointLight(C('#ffcf8a'),.9,7,2);pl.position.set(cx,3.3,0);o.add(pl)}o.traverse(c=>{if(/^rueda/.test(c.name))WHEELS.push({o:c,r:/rueda_g/.test(c.name)?.56:.38})});o.visible=false;scene.add(o);continue}
    if(name.includes('__FUTRE')){toonize(o,false);setupFutre(o);continue}
    if(name.includes('__ARMS')){toonize(o,false);setupArms(o);continue}}}

/* ---- el Futre (fantasma hoy); el 2 de octubre de 1943 Whitley está vivo, en el andén, con su cabeza y su galera ---- */
const WHIT={p:[-1.5,2.9],rest:PI};
function setupFutre(o){o.position.set(0,0,0);
  const parts=n=>o.children.find(c=>c.name.replace(/\d{3}$/,'').startsWith(n));
  FUT={g:o,hat:parts('futre_galera'),hatY:0};FUT.hatY=FUT.hat.position.y;
  const gl=new THREE.PointLight(C('#7f9cff'),1.4,4.5,2);gl.position.set(0,1.6,.6);o.add(gl);
  const head=parts('futre_cabeza'),bag=parts('futre_maletin');head.visible=false;if(bag)bag.visible=false;
  o.visible=false;scene.add(o);
  const p=o.clone();p.children.forEach(c=>{c.visible=!c.isLight});p.position.set(WHIT.p[0],.3,WHIT.p[1]);p.rotation.y=WHIT.rest;p.visible=true;G.H.add(p);PAG={g:p,bag:p.children.find(c=>c.name.replace(/\d{3}$/,'').startsWith('futre_maletin'))};
  if(PAG.bag)PAG.bag.visible=false}
SETUP_ARMS_PLACEHOLDER

/* ---- la gente de 1943 ---- */
const MIX=[];
CHARFROM_PLACEHOLDER
// doña Elvira atiende el boliche. Los dos forasteros: Sosa, el que fue conserje del Gran Hotel de Cacheuta, y su socio, Mardones.
const MEN_BOV={sosa:[-29.4,-101.2],socio:[-31.2,-101.9]},MEN_BOL={sosa:[20.2,21.5],socio:[22.1,21.2]},MEN_TREN={sosa:[-22.5,2.6],socio:[-24.2,2.9]};
const NPCS={elvira:{key:'CLARA',url:'clara_model.js',h:1.6,p:[26.6,21.4],y:.15,rest:PI},
  sosa:{key:'SERENO',url:'sereno_model.js',h:1.8,p:MEN_BOV.sosa.slice(),y:0,rest:Math.atan2(-1.8,-.7)},
  socio:{key:'VIGIA',url:'vigia_model.js',h:1.76,p:MEN_BOV.socio.slice(),y:0,rest:Math.atan2(1.8,.7)}};
async function loadCharacters(){let k=0;const ids=Object.keys(NPCS);
  for(const id of ids){const n=NPCS[id];try{const g=await loadGLB(n.key,n.url);const ch=charFrom(g,n.h);ch.root.position.set(n.p[0],n.y,n.p[1]);ch.root.rotation.y=n.rest;ch.rest=n.rest;G.H.add(ch.root);NPC[id]=ch;
      if(id==='elvira'){const l=new THREE.PointLight(C('#ffb45a'),.7,6,2);l.position.set(BOL[0],2.6,BOL[1]-1);G.H.add(l)}}catch(err){console.warn(err)}k++;setLoad(.6+.35*k/ids.length)}}
function moveNPC(id,p,rest,y){const n=NPCS[id];n.p=p.slice();if(rest!==undefined)n.rest=rest;if(y!==undefined)n.y=y;const ch=NPC[id];if(!ch)return;ch.root.position.set(n.p[0],n.y,n.p[1]);ch.rest=n.rest;ch.root.rotation.y=n.rest}

/* ================= colliders (oriented boxes) ================= */
const COLS=[];
function addCol(era,cx,cz,a,hx,hz,h){COLS.push({era,cx,cz,a,hx,hz,h:h||5,c:Math.cos(a),s:Math.sin(a)})}
function initCols(){
  // estación: muros de a tramos, con la puerta del frente (x=-1) libre para esconderse adentro
  addCol('both',-5.75,4.92,0,4.25,.2,4);addCol('both',5.25,4.92,0,4.75,.2,4);addCol('both',0,11.08,0,10,.2,4);addCol('both',-9.82,8,0,.2,3.3,4);addCol('both',9.82,8,0,.2,3.3,4);
  // boliche (frente con puerta al medio)
  addCol('both',BOL[0]-3.3,BOL[1]-3.32,0,2.2,.2,3.4);addCol('both',BOL[0]+3.3,BOL[1]-3.32,0,2.2,.2,3.4);addCol('both',BOL[0],BOL[1]+3.32,0,5.5,.2,3.4);addCol('both',BOL[0]-5.32,BOL[1],0,.2,3.5,3.4);addCol('both',BOL[0]+5.32,BOL[1],0,.2,3.5,3.4);
  addCol('both',BOL[0]-2,BOL[1]+1.5,0,2,.35,1);
  for(const [x,z,a,w,d] of CASAS)addCol('both',x,z,a,w/2+.1,d/2+.1,2.8);
  // las Bóvedas: cada horno es un anillo de 16 tramos; el del frente (la puerta) queda libre
  for(const bx of BOV_X)for(let i=0;i<16;i++){const a=i/16*PI*2;if(i===4)continue;const cx=bx+Math.cos(a)*(BOV_R-.2),cz=BOV_Z+Math.sin(a)*(BOV_R-.2);addCol('both',cx,cz,-a,.22,.66,4.5)}
  addCol('both',-32,BOV_Z-5.5,0,21,.25,2.2);addCol('both',-53.2,BOV_Z-1.5,0,.25,4.5,2);addCol('both',-10.8,BOV_Z-1.5,0,.25,4.5,2);
  // compuerta
  addCol('both',CMP[0]-1.35,CMP[1],0,.25,1.7,1);addCol('both',CMP[0]+1.35,CMP[1],0,.25,1.7,1);
  // cementerio: tapias, con el portón al este
  const {x:cx,z:cz,w,d}=CEM,g=2.6;addCol('both',cx,cz-d/2,0,w/2,.2,1.7);addCol('both',cx,cz+d/2,0,w/2,.2,1.7);addCol('both',cx-w/2,cz,0,.2,d/2,1.7);
  addCol('both',cx+w/2,cz-d/2+(d-g)/4,0,.25,(d-g)/4,1.7);addCol('both',cx+w/2,cz+d/2-(d-g)/4,0,.25,(d-g)/4,1.7);addCol('both',cx+4.5,cz-d/2+.65,0,2.5,.45,2.1);
  // garita del micro (hoy)
  addCol('P',GARITA[0],GARITA[1]+1,0,1.6,.1,2.2)}
function colList(){const e=isPast()?'H':'P';const L=COLS.filter(b=>b.era==='both'||b.era===e);if(isPast()&&TRN&&TR.phase!=='away'&&TR.col)L.push(TR.col);return L}
function collide(x,z,r){for(const b of colList()){const dx=x-b.cx,dz=z-b.cz;let lx=dx*b.c-dz*b.s,lz=dx*b.s+dz*b.c;
    if(Math.abs(lx)<b.hx+r&&Math.abs(lz)<b.hz+r){const ox=b.hx+r-Math.abs(lx),oz=b.hz+r-Math.abs(lz);if(ox<oz)lx=(lx<0?-1:1)*(b.hx+r);else lz=(lz<0?-1:1)*(b.hz+r);x=b.cx+lx*b.c+lz*b.s;z=b.cz-lx*b.s+lz*b.c}}return [x,z]}
function blocked(x,z,m){m=m||0;for(const b of COLS){const dx=x-b.cx,dz=z-b.cz;const lx=dx*b.c-dz*b.s,lz=dx*b.s+dz*b.c;if(Math.abs(lx)<b.hx+m&&Math.abs(lz)<b.hz+m)return true}return false}
function segBlocked(ax,az,bx,bz,y){for(const b of colList()){if(b.h<y)continue;const L=(x,z)=>{const dx=x-b.cx,dz=z-b.cz;return [dx*b.c-dz*b.s,dx*b.s+dz*b.c]};const p=L(ax,az),q=L(bx,bz);let t0=0,t1=1;const dx=q[0]-p[0],dz=q[1]-p[1];
    const clip=(pp,qq)=>{if(Math.abs(pp)<1e-9)return qq>=0;const r=qq/pp;if(pp<0){if(r>t1)return false;if(r>t0)t0=r}else{if(r<t0)return false;if(r<t1)t1=r}return true};
    if(clip(-dx,p[0]+b.hx)&&clip(dx,b.hx-p[0])&&clip(-dz,p[1]+b.hz)&&clip(dz,b.hz-p[1]))return true}return false}
function npcBlock(x,z){if(!isPast())return [x,z];const L=[...Object.keys(NPCS).filter(id=>!NPCS[id].gone).map(id=>NPCS[id].p)];if(PAG&&PAG.g.visible)L.push(WHIT.p);for(const [nx,nz] of L){const d=Math.hypot(x-nx,z-nz);if(d<.6&&d>0){x=nx+(x-nx)/d*.6;z=nz+(z-nz)/d*.6}}return [x,z]}

/* ================= el tren de las 16.40, de Uspallata a Mendoza, esperando en el andén ================= */
// El modelo tiene la máquina en su x local negativa; con T_D=[-1,0] la máquina queda al este y el tren arranca para Guido.
const T_D=[-1,0],T_A=Math.atan2(-T_D[1],T_D[0]);const T_O=[14,0];
const TR={phase:'away',s:0,v:0,dist:0,lastQ:0,ride:null,col:null};
function trainXZ(){return [T_O[0]+T_D[0]*TR.s,T_O[1]+T_D[1]*TR.s]}
function trainMove(ds){TR.dist+=Math.abs(ds);for(const w of WHEELS)w.o.rotation.z+=ds/w.r}
function updTrain(dt){if(!TRN)return;const vis=isPast()&&TR.phase!=='away';TRN.g.visible=vis;if(!vis)return;const old=TR.s;
  if(TR.phase==='stop'){if(Math.random()<dt*.03)AU.whistle(Math.max(.15,1-Math.hypot(S.x,S.z)/150))}
  else if(TR.phase==='leave')updLeave(dt);
  const [x,z]=trainXZ();TRN.g.position.set(x,0,z);TRN.g.rotation.y=T_A;
  const c=toWorld(x,z,T_A,15.3,0);TR.col={era:'H',cx:c[0],cz:c[1],a:T_A,hx:25.7,hz:1.45,h:4.5,c:Math.cos(T_A),s:Math.sin(T_A)};
  const ds=TR.s-old;if(ds)trainMove(ds);
  const q=F(TR.dist/1.4);if(q!==TR.lastQ){TR.lastQ=q;AU.chuff(Math.max(0,.55-Math.hypot(x-S.x,z-S.z)/160))}
  if(Math.random()<dt*(Math.abs(ds)>.001?14:2.5)){const ch=toWorld(x,z,T_A,-3,0);smoke(ch[0],4.6,ch[1],Math.abs(ds)>.001?1:.4,true)}}
