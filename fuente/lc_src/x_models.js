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
let SELLO=null;
function setupLC(gltf){const kids=[...gltf.scene.children];
  for(const o of kids){const name=cleanName(o.name);
    toonize(o,/^(lcestacion|lccasas|galpon|portal)/.test(name));
    if(name==='sello__P'){SELLO=o;scene.add(o);continue}
    const era=name.includes('__H')?'H':name.includes('__P')?'P':null;(era?G[era]:scene).add(o)}}
function poolMat(){return new THREE.ShaderMaterial({uniforms:{uTime:U.uTime,uK:{value:.12}},
  vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform float uTime,uK;varying vec3 vW;${NOISE_GLSL}
    void main(){vec2 p=vW.xz*.9;float n=tn(p*1.7+vec2(uTime*.1,-uTime*.6));float ring=step(.92,fract(length(fract(p*.35)-.5)*5.0-uTime*.5))*.4;
      vec3 night=mix(vec3(.06,.12,.14),vec3(.14,.24,.26),n),day=mix(vec3(1.0,.8,.46),vec3(.66,.78,.62),n);vec3 c=mix(night,day+ring*.4,uK);c*=1.0+.15*sin(uTime*2.0)*uK;gl_FragColor=vec4(c,1.0);}`})}
function setupGuidoParts(gltf){const kids=[...gltf.scene.children];
  for(const o of kids){const name=cleanName(o.name);
    if(name.includes('__TRAIN')){toonize(o,false);TRN={g:o};makeGhost(o);o.position.set(LIMITE-44,0,0);o.rotation.y=0;G.H.add(o);continue}
    if(name.includes('__FUTRE')){toonize(o,false);setupFutre(o);continue}
    if(name.includes('__ARMS')){toonize(o,false);setupArms(o);continue}}}

/* ---- el Futre (fantasma hoy); el 2 de octubre de 1943 Whitley está vivo, en el andén, con su cabeza y su galera ---- */
function setupFutre(o){o.position.set(0,0,0);
  const parts=n=>o.children.find(c=>c.name.replace(/\d{3}$/,'').startsWith(n));
  FUT={g:o,hat:parts('futre_galera'),hatY:0};FUT.hatY=FUT.hat.position.y;
  const gl=new THREE.PointLight(C('#7f9cff'),1.4,4.5,2);gl.position.set(0,1.6,.6);o.add(gl);
  const head=parts('futre_cabeza'),bag=parts('futre_maletin');head.visible=false;if(bag)bag.visible=false;
  o.visible=false;scene.add(o);
  const p=o.clone();p.children.forEach(c=>{c.visible=!c.isLight&&!/maletin/.test(c.name)});p.position.set(YW_P[0],0,YW_P[1]);p.rotation.y=PI/2;p.visible=true;G.H.add(p);PAG={g:p}}
SETUP_ARMS_PLACEHOLDER

/* ---- la gente de 1943 ---- */
const MIX=[];
CHARFROM_PLACEHOLDER
// 1910: el joven Whitley, con cabeza y galera, junto al último coche del primer tren
const YW_P=[LIMITE+3,1.1];
const NPCS={};
async function loadCharacters(){setLoad(.95)}
// el tren fantasma: el mismo tren, azul y transparente, que se puede atravesar
let GHOST=null;const GT={phase:'away',s:0,v:0,mode:'station'};
function makeGhost(o){const g=o.clone();const gm=new THREE.MeshBasicMaterial({color:C('#9fbcff'),transparent:true,opacity:.32,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
  g.traverse(c=>{if(c.isMesh){c.material=gm;c.castShadow=false}if(c.isLight)c.visible=false});
  const hl=new THREE.PointLight(C('#cfe0ff'),2.2,40,1.6);hl.position.set(-11,2.2,0);g.add(hl);const lb=new THREE.Mesh(new THREE.SphereGeometry(.35,10,10),new THREE.MeshBasicMaterial({color:C('#f2f6ff')}));lb.position.set(-11,2.2,0);g.add(lb);
  g.visible=false;scene.add(g);GHOST=g}

/* ================= colliders (oriented boxes) ================= */
const COLS=[];
function addCol(era,cx,cz,a,hx,hz,h){COLS.push({era,cx,cz,a,hx,hz,h:h||5,c:Math.cos(a),s:Math.sin(a)})}
function initCols(){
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
function colList(){const e=isPast()?'H':'P';return COLS.filter(b=>b.era==='both'||b.era===e)}
function collide(x,z,r){for(const b of colList()){const dx=x-b.cx,dz=z-b.cz;let lx=dx*b.c-dz*b.s,lz=dx*b.s+dz*b.c;
    if(Math.abs(lx)<b.hx+r&&Math.abs(lz)<b.hz+r){const ox=b.hx+r-Math.abs(lx),oz=b.hz+r-Math.abs(lz);if(ox<oz)lx=(lx<0?-1:1)*(b.hx+r);else lz=(lz<0?-1:1)*(b.hz+r);x=b.cx+lx*b.c+lz*b.s;z=b.cz-lx*b.s+lz*b.c}}return [x,z]}
function blocked(x,z,m){m=m||0;for(const b of COLS){const dx=x-b.cx,dz=z-b.cz;const lx=dx*b.c-dz*b.s,lz=dx*b.s+dz*b.c;if(Math.abs(lx)<b.hx+m&&Math.abs(lz)<b.hz+m)return true}return false}
function segBlocked(ax,az,bx,bz,y){for(const b of colList()){if(b.h<y)continue;const L=(x,z)=>{const dx=x-b.cx,dz=z-b.cz;return [dx*b.c-dz*b.s,dx*b.s+dz*b.c]};const p=L(ax,az),q=L(bx,bz);let t0=0,t1=1;const dx=q[0]-p[0],dz=q[1]-p[1];
    const clip=(pp,qq)=>{if(Math.abs(pp)<1e-9)return qq>=0;const r=qq/pp;if(pp<0){if(r>t1)return false;if(r>t0)t0=r}else{if(r<t0)return false;if(r<t1)t1=r}return true};
    if(clip(-dx,p[0]+b.hx)&&clip(dx,b.hx-p[0])&&clip(-dz,p[1]+b.hz)&&clip(dz,b.hz-p[1]))return true}return false}
function npcBlock(x,z){if(!isPast())return [x,z];const L=[...Object.keys(NPCS).filter(id=>!NPCS[id].gone).map(id=>NPCS[id].p)];for(const [nx,nz] of L){const d=Math.hypot(x-nx,z-nz);if(d<.6&&d>0){x=nx+(x-nx)/d*.6;z=nz+(z-nz)/d*.6}}return [x,z]}

/* ================= sin tren en esta tarde: el modelo de Guido solo aporta al Futre y los brazos ================= */
const T_D=[1,0],T_A=0;const T_O=[0,0];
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
