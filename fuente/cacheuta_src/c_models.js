/* ================= model loading ================= */
function loadScript(url){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=url;s.async=true;s.onload=()=>res();s.onerror=()=>rej(new Error('no se pudo cargar '+url));document.head.appendChild(s)})}
async function loadGLB(key,url){await loadScript(url);const b64=window['MODEL_'+key];if(!b64)throw new Error('modelo vacío '+key);delete window['MODEL_'+key];
  const bin=atob(b64),buf=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)buf[i]=bin.charCodeAt(i);
  return new Promise((res,rej)=>new THREE.GLTFLoader().parse(buf.buffer,'',res,rej))}
const MATC={};
function toonFrom(m,ds){const k=(m.name||m.uuid)+(ds?'~ds':'');if(MATC[k])return MATC[k];const em=m.emissive&&(m.emissive.r+m.emissive.g+m.emissive.b)>0.01;
  let t;
  if(/^vidrio_coche/.test(k))t=new THREE.MeshBasicMaterial({color:m.color.clone(),transparent:true,opacity:.18,depthWrite:false});
  else t=toon({color:m.color.clone(),emissive:em?m.color.clone().multiplyScalar(.55):null,paint:/vidrio|cartel|negro|grafiti|placa|letras/.test(k)?.3:1,stone:/^(sillar|torre_piedra|piedra$)/.test(k)});
  if(ds)t.side=THREE.DoubleSide;t.name=k;MATC[k]=t;return t}
const WHEELS=[];
const cleanName=n=>n.replace(/\.\d+$/,'').replace(/\d{3}$/,'');
function toonize(o,ds){o.traverse(c=>{if(c.isMesh){const ms=Array.isArray(c.material)?c.material.map(x=>toonFrom(x,ds)):toonFrom(c.material,ds);c.material=ms;c.castShadow=true;c.receiveShadow=true}})}
const MOVE={banos__H:[BANOS,HOT_A],termas__P:[TERMAS,HOT_A],agua_termal:[TERMAS,HOT_A]};
let POOLW=null;
function setupCacheuta(gltf){const kids=[...gltf.scene.children];
  for(const o of kids){const name=cleanName(o.name);
    if(MOVE[name]){const [p,a]=MOVE[name];o.position.x=p[0];o.position.z=p[1];o.rotation.set(0,a,0)}
    if(name==='agua_termal'){o.traverse(c=>{if(c.isMesh)c.material=poolMat()});POOLW=o;G.P.add(o);continue}
    toonize(o,/^(estacion_cacheuta|torre)__P/.test(name));
    const era=name.includes('__H')?'H':name.includes('__P')?'P':null;(era?G[era]:scene).add(o)}}
function poolMat(){return new THREE.ShaderMaterial({uniforms:{uTime:U.uTime,uK:{value:.15}},
  vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform float uTime,uK;varying vec3 vW;${NOISE_GLSL}
    void main(){vec2 p=vW.xz*.45;float n=tn(p*1.7+vec2(uTime*.25,-uTime*.18));float ring=step(.92,fract(length(fract(p*.35)-.5)*5.0-uTime*.5))*.4;
      vec3 night=mix(vec3(.08,.16,.22),vec3(.16,.3,.36),n),day=mix(vec3(1.0,.74,.42),vec3(.62,.52,.72),n);vec3 c=mix(night,day+ring*.4,uK);c*=1.0+.15*sin(uTime*2.0)*uK;gl_FragColor=vec4(c,1.0);}`})}
function setupGuidoParts(gltf){const kids=[...gltf.scene.children];
  for(const o of kids){const name=cleanName(o.name);
    if(name.includes('__TRAIN')){toonize(o,false);TRN={g:o};for(const cx of[14.5,21,30.5]){const pl=new THREE.PointLight(C('#ffcf8a'),.9,7,2);pl.position.set(cx,3.3,0);o.add(pl)}o.traverse(c=>{if(/^rueda/.test(c.name))WHEELS.push({o:c,r:/rueda_g/.test(c.name)?.56:.38})});o.visible=false;scene.add(o);continue}
    if(name.includes('__FUTRE')){toonize(o,false);setupFutre(o);continue}
    if(name.includes('__ARMS')){toonize(o,false);setupArms(o);continue}}}

/* ---- the Futre (ghost tonight); in 1934 Whitley is alive, with his head and his briefcase ---- */
const WHIT={p:toWorld(HALT[0],HALT[1],HALT_A,-3,.3),rest:Math.atan2(-0.894,0.447)};
function setupFutre(o){o.position.set(0,0,0);
  const parts=n=>o.children.find(c=>c.name.replace(/\d{3}$/,'').startsWith(n));
  FUT={g:o,hat:parts('futre_galera'),hatY:0};FUT.hatY=FUT.hat.position.y;
  const gl=new THREE.PointLight(C('#7f9cff'),1.4,4.5,2);gl.position.set(0,1.6,.6);o.add(gl);
  const head=parts('futre_cabeza'),bag=parts('futre_maletin');head.visible=false;bag.visible=false;
  o.visible=false;scene.add(o);
  const p=o.clone();p.children.forEach(c=>{c.visible=!c.isLight});p.position.set(WHIT.p[0],.45,WHIT.p[1]);p.rotation.y=WHIT.rest;p.visible=true;G.H.add(p);PAG={g:p,bag:p.children.find(c=>c.name.replace(/\d{3}$/,'').startsWith('futre_maletin'))};
  if(PAG.bag)PAG.bag.visible=false}
SETUP_ARMS_PLACEHOLDER

/* ---- 1934 people ---- */
const MIX=[];
CHARFROM_PLACEHOLDER
const NPCS={rosa:{key:'CLARA',url:'clara_model.js',h:1.62,p:HW(-6,-14),y:-5,rest:Math.atan2(0.737,-0.675)},
  con:{key:'SERENO',url:'sereno_model.js',h:1.8,p:HW(-9,9.6),y:-5,rest:Math.atan2(-0.737,0.675)},
  ram:{key:'VIGIA',url:'vigia_model.js',h:1.76,p:toWorld(TOWER[0],TOWER[1],TOWER_A,2.3,3.7),y:-5,rest:Math.atan2(0.894,-0.447)}};
async function loadCharacters(){let k=0;const ids=Object.keys(NPCS);
  for(const id of ids){const n=NPCS[id];try{const g=await loadGLB(n.key,n.url);const ch=charFrom(g,n.h);ch.root.position.set(n.p[0],n.y,n.p[1]);ch.root.rotation.y=n.rest;ch.rest=n.rest;G.H.add(ch.root);NPC[id]=ch;
      if(id==='con'){const l=new THREE.PointLight(C('#ffb45a'),.8,5,2);l.position.set(n.p[0]-.3,n.y+1.2,n.p[1]);G.H.add(l)}}catch(err){console.warn(err)}k++;setLoad(.6+.35*k/ids.length)}}

/* ================= colliders (oriented boxes, the hotel is not square to the world) ================= */
const COLS=[];
function addCol(era,cx,cz,a,hx,hz,h){COLS.push({era,cx,cz,a,hx,hz,h:h||5,c:Math.cos(a),s:Math.sin(a)})}
function colAt(era,c,a,lx,lz,hx,hz,h){const w=toWorld(c[0],c[1],a,lx,lz);addCol(era,w[0],w[1],a,hx,hz,h)}
function initCols(){
  // Gran Hotel (1934)
  colAt('H',HOT_C,HOT_A,0,0,28,7,15);colAt('H',HOT_C,HOT_A,0,-9.6,7,2.6,15);colAt('H',HOT_C,HOT_A,-24.5,0,3.5,8.2,13);colAt('H',HOT_C,HOT_A,24.5,0,3.5,8.2,13);
  colAt('H',HOT_C,HOT_A,0,-19.3,31,.2,.6);
  addCol('H',BANOS[0],BANOS[1],HOT_A,9,4,8);
  // today: the small hotel among the ruins
  colAt('P',MODERN,HOT_A,0,0,15,5,4);
  // both eras
  addCol('both',TOWER[0],TOWER[1],TOWER_A,2.5,2.5,26);
  addCol('both',STATION[0],STATION[1],STATION_A,3.6,8.1,6);
  colAt('both',STAIR,STAIR_A,STAIR_L/2,1.62,STAIR_L/2,.08,.5);colAt('both',STAIR,STAIR_A,STAIR_L/2,-1.62,STAIR_L/2,.08,.5);
  colAt('both',BRIDGE,BRIDGE_A,0,1.05,28,.08,.5);colAt('both',BRIDGE,BRIDGE_A,0,-1.05,28,.08,.5)}
function colList(){const e=isPast()?'H':'P';const L=COLS.filter(b=>b.era==='both'||b.era===e);if(isPast()&&TRN&&TR.phase!=='away'&&TR.col)L.push(TR.col);return L}
function collide(x,z,r){for(const b of colList()){const dx=x-b.cx,dz=z-b.cz;let lx=dx*b.c-dz*b.s,lz=dx*b.s+dz*b.c;
    if(Math.abs(lx)<b.hx+r&&Math.abs(lz)<b.hz+r){const ox=b.hx+r-Math.abs(lx),oz=b.hz+r-Math.abs(lz);if(ox<oz)lx=(lx<0?-1:1)*(b.hx+r);else lz=(lz<0?-1:1)*(b.hz+r);x=b.cx+lx*b.c+lz*b.s;z=b.cz-lx*b.s+lz*b.c}}return [x,z]}
function blocked(x,z,m){m=m||0;for(const b of COLS){const dx=x-b.cx,dz=z-b.cz;const lx=dx*b.c-dz*b.s,lz=dx*b.s+dz*b.c;if(Math.abs(lx)<b.hx+m&&Math.abs(lz)<b.hz+m)return true}return false}
function segBlocked(ax,az,bx,bz,y){for(const b of colList()){if(b.h<y)continue;const L=(x,z)=>{const dx=x-b.cx,dz=z-b.cz;return [dx*b.c-dz*b.s,dx*b.s+dz*b.c]};const p=L(ax,az),q=L(bx,bz);let t0=0,t1=1;const dx=q[0]-p[0],dz=q[1]-p[1];
    const clip=(pp,qq)=>{if(Math.abs(pp)<1e-9)return qq>=0;const r=qq/pp;if(pp<0){if(r>t1)return false;if(r>t0)t0=r}else{if(r<t0)return false;if(r<t1)t1=r}return true};
    if(clip(-dx,p[0]+b.hx)&&clip(dx,b.hx-p[0])&&clip(-dz,p[1]+b.hz)&&clip(dz,b.hz-p[1]))return true}return false}
function npcBlock(x,z){if(!isPast())return [x,z];const L=[...Object.values(NPCS).map(n=>n.p),WHIT.p];for(const [nx,nz] of L){const d=Math.hypot(x-nx,z-nz);if(d<.6&&d>0){x=nx+(x-nx)/d*.6;z=nz+(z-nz)/d*.6}}return [x,z]}

/* ================= train: the 14.10 back to Mendoza, waiting at the halt ================= */
const T_D=[0.447,0.894],T_A=Math.atan2(-T_D[1],T_D[0]);const T_O=[82.1,209.1];
const TR={phase:'away',s:0,v:0,dist:0,lastQ:0,ride:null,col:null};
function trainXZ(){return [T_O[0]+T_D[0]*TR.s,T_O[1]+T_D[1]*TR.s]}
function trainMove(ds){TR.dist+=Math.abs(ds);for(const w of WHEELS)w.o.rotation.z+=ds/w.r}
function updTrain(dt){if(!TRN)return;const vis=isPast()&&TR.phase!=='away';TRN.g.visible=vis;if(!vis)return;const old=TR.s;
  if(TR.phase==='stop'){if(Math.random()<dt*(S.flood?.25:.03))AU.whistle(Math.max(.15,1-Math.hypot(S.x-HALT[0],S.z-HALT[1])/150))}
  else if(TR.phase==='ride')updRide(dt);
  const [x,z]=trainXZ();TRN.g.position.set(x,0,z);TRN.g.rotation.y=T_A;
  const c=toWorld(x,z,T_A,15.3,0);TR.col={era:'H',cx:c[0],cz:c[1],a:T_A,hx:25.7,hz:1.45,h:4.5,c:Math.cos(T_A),s:Math.sin(T_A)};
  const ds=TR.s-old;if(ds)trainMove(ds);
  const q=F(TR.dist/1.4);if(q!==TR.lastQ){TR.lastQ=q;AU.chuff(TR.phase==='ride'?.3:Math.max(0,.55-Math.hypot(x-S.x,z-S.z)/160))}
  if(Math.random()<dt*(Math.abs(ds)>.001?14:2.5)){const ch=toWorld(x,z,T_A,-3,0);smoke(ch[0],4.6,ch[1],Math.abs(ds)>.001?1:.4,true)}}
