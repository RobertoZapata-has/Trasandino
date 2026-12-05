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
function setupPV(gltf){const kids=[...gltf.scene.children];
  for(const o of kids){const name=cleanName(o.name);
    toonize(o,/^(pvestacion|aduana|pvcasas|cobertizo)/.test(name));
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
function setupFutre(o){o.position.set(0,0,0);
  const parts=n=>o.children.find(c=>c.name.replace(/\d{3}$/,'').startsWith(n));
  FUT={g:o,hat:parts('futre_galera'),hatY:0};FUT.hatY=FUT.hat.position.y;
  const gl=new THREE.PointLight(C('#7f9cff'),1.4,4.5,2);gl.position.set(0,1.6,.6);o.add(gl);
  const head=parts('futre_cabeza'),bag=parts('futre_maletin');head.visible=false;if(bag)bag.visible=false;
  o.visible=false;scene.add(o)}
SETUP_ARMS_PLACEHOLDER

/* ---- la gente de 1943 ---- */
const MIX=[];
CHARFROM_PLACEHOLDER
// Nélida atiende la fonda de la estación. Sosa espera adentro, junto a la salamandra. El sargento cuida la aduana.
// Mardones no se ve: está escondido en un nicho del cobertizo; solo brilla su cigarrillo.
const SOSA_FONDA=[5.2,8.2],SOSA_PRESO=[28.4,19.6],SARG_P=[30.6,19.4],MARD_NICHO=[NICHOS[1],4.3];
const NPCS={nelida:{key:'CLARA',url:'clara_model.js',h:1.6,p:[-4,9.2],y:.3,rest:PI},
  sosa:{key:'SERENO',url:'sereno_model.js',h:1.8,p:SOSA_FONDA.slice(),y:.3,rest:-PI/2},
  sargento:{key:'VIGIA',url:'vigia_model.js',h:1.76,p:SARG_P.slice(),y:0,rest:PI}};
async function loadCharacters(){let k=0;const ids=Object.keys(NPCS);
  for(const id of ids){const n=NPCS[id];try{const g=await loadGLB(n.key,n.url);const ch=charFrom(g,n.h);ch.root.position.set(n.p[0],n.y,n.p[1]);ch.root.rotation.y=n.rest;ch.rest=n.rest;G.H.add(ch.root);NPC[id]=ch;
      if(id==='sargento')tintUniform(ch.root)}catch(err){console.warn(err)}k++;setLoad(.6+.35*k/ids.length)}
  const st=new THREE.PointLight(C('#ffb45a'),.9,7,2);st.position.set(3,1.4,8.6);G.H.add(st);
  const fa=new THREE.PointLight(C('#ffd08a'),.7,7,2);fa.position.set(ADU[0],2.4,ADU[1]-4.2);G.H.add(fa)}
// el sargento: uniforme verde de gendarme (se tiñe la ropa oscura, no la piel)
function tintUniform(root){root.traverse(c=>{if(!c.isMesh)return;const arr=Array.isArray(c.material);const ms=arr?c.material:[c.material];const out=ms.map(m=>{if(!m.map||!m.map.image)return m;
    try{const im=m.map.image,cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;const cx=cv.getContext('2d');cx.drawImage(im,0,0);const d=cx.getImageData(0,0,cv.width,cv.height),p=d.data;
      for(let i=0;i<p.length;i+=4){const r=p[i],g=p[i+1],b=p[i+2];const skin=r>95&&g>40&&b>20&&r>g&&r>b&&r-g>15&&r-b>25;if(skin)continue;const l=(r*.3+g*.59+b*.11)/255;if(l>.85)continue;p[i]=60+l*70;p[i+1]=72+l*80;p[i+2]=44+l*50}
      cx.putImageData(d,0,0);const t=new THREE.CanvasTexture(cv);t.flipY=m.map.flipY;t.encoding=m.map.encoding;t.wrapS=m.map.wrapS;t.wrapT=m.map.wrapT;const n=m.clone();n.map=t;n.onBeforeCompile=m.onBeforeCompile;n.customProgramCacheKey=m.customProgramCacheKey;n.needsUpdate=true;return n}catch(e){console.warn(e);return m}});c.material=arr?out:out[0]})}
function moveNPC(id,p,rest,y){const n=NPCS[id];n.p=p.slice();if(rest!==undefined)n.rest=rest;if(y!==undefined)n.y=y;const ch=NPC[id];if(!ch)return;ch.root.position.set(n.p[0],n.y,n.p[1]);ch.rest=n.rest;ch.root.rotation.y=n.rest}
// el cigarrillo de Mardones en el nicho
let EMBER=null;
function buildEmber(){const g=new THREE.Group();const m=new THREE.Mesh(new THREE.SphereGeometry(.03,6,6),new THREE.MeshBasicMaterial({color:C('#ff6a2a')}));g.add(m);const l=new THREE.PointLight(C('#ff7a3a'),.6,3,2);g.add(l);g.position.set(MARD_NICHO[0]+.2,1.55,MARD_NICHO[1]-.2);g.userData.l=l;G.H.add(g);EMBER=g;return g}

/* ================= colliders (oriented boxes) ================= */
const COLS=[];
function addCol(era,cx,cz,a,hx,hz,h){COLS.push({era,cx,cz,a,hx,hz,h:h||5,c:Math.cos(a),s:Math.sin(a)})}
function initCols(){
  addCol('both',-5.75,4.92,0,4.25,.2,4);addCol('both',5.25,4.92,0,4.75,.2,4);addCol('both',0,11.08,0,10,.2,4);addCol('both',-9.82,8,0,.2,3.3,4);addCol('both',9.82,8,0,.2,3.3,4);
  addCol('both',-4,7.75,0,1.5,.3,1);
  // aduana (frente con puerta en x=+0.3)
  addCol('both',ADU[0]-3.4,ADU[1]-3.36,0,2.6,.2,3.4);addCol('both',ADU[0]+3.6,ADU[1]-3.36,0,2.4,.2,3.4);addCol('both',ADU[0],ADU[1]+3.36,0,6,.2,3.4);addCol('both',ADU[0]-5.84,ADU[1],0,.2,3.5,3.4);addCol('both',ADU[0]+5.84,ADU[1],0,.2,3.5,3.4);
  addCol('H',ADU[0]-7.6,ADU[1]-4.2,0,.7,.7,2.3);
  for(const [x,z,a,w,d] of PV_CASAS)addCol('both',x,z,a,w/2+.1,d/2+.1,2.8);
  // cobertizo: el muro de la ladera con sus nichos, y los postes del lado del río
  const ed=[COB.x0,...NICHOS.flatMap(n=>[n-.8,n+.8]),COB.x1];for(let i=0;i<ed.length;i+=2)addCol('both',(ed[i]+ed[i+1])/2,COB.zs,0,(ed[i+1]-ed[i])/2,.4,4.6);
  for(const n of NICHOS){addCol('both',n,COB.zs+1.2,0,.8,.2,4.6);addCol('both',n-.95,COB.zs+.6,0,.15,.6,4.6);addCol('both',n+.95,COB.zs+.6,0,.15,.6,4.6)}
  for(let x=COB.x0+1.5;x<COB.x1;x+=3)addCol('both',x,COB.zn,0,.15,.15,3.7);
  // el remanso
  addCol('both',REM[0],REM[1]-4.6,0,5,.4,1)}
function colList(){const e=isPast()?'H':'P';const L=COLS.filter(b=>b.era==='both'||b.era===e);if(isPast()&&TRN&&TR.phase!=='away'&&TR.col)L.push(TR.col);return L}
function collide(x,z,r){for(const b of colList()){const dx=x-b.cx,dz=z-b.cz;let lx=dx*b.c-dz*b.s,lz=dx*b.s+dz*b.c;
    if(Math.abs(lx)<b.hx+r&&Math.abs(lz)<b.hz+r){const ox=b.hx+r-Math.abs(lx),oz=b.hz+r-Math.abs(lz);if(ox<oz)lx=(lx<0?-1:1)*(b.hx+r);else lz=(lz<0?-1:1)*(b.hz+r);x=b.cx+lx*b.c+lz*b.s;z=b.cz-lx*b.s+lz*b.c}}return [x,z]}
function blocked(x,z,m){m=m||0;for(const b of COLS){const dx=x-b.cx,dz=z-b.cz;const lx=dx*b.c-dz*b.s,lz=dx*b.s+dz*b.c;if(Math.abs(lx)<b.hx+m&&Math.abs(lz)<b.hz+m)return true}return false}
function segBlocked(ax,az,bx,bz,y){for(const b of colList()){if(b.h<y)continue;const L=(x,z)=>{const dx=x-b.cx,dz=z-b.cz;return [dx*b.c-dz*b.s,dx*b.s+dz*b.c]};const p=L(ax,az),q=L(bx,bz);let t0=0,t1=1;const dx=q[0]-p[0],dz=q[1]-p[1];
    const clip=(pp,qq)=>{if(Math.abs(pp)<1e-9)return qq>=0;const r=qq/pp;if(pp<0){if(r>t1)return false;if(r>t0)t0=r}else{if(r<t0)return false;if(r<t1)t1=r}return true};
    if(clip(-dx,p[0]+b.hx)&&clip(dx,b.hx-p[0])&&clip(-dz,p[1]+b.hz)&&clip(dz,b.hz-p[1]))return true}return false}
function npcBlock(x,z){if(!isPast())return [x,z];const L=[...Object.keys(NPCS).filter(id=>!NPCS[id].gone).map(id=>NPCS[id].p)];for(const [nx,nz] of L){const d=Math.hypot(x-nx,z-nz);if(d<.6&&d>0){x=nx+(x-nx)/d*.6;z=nz+(z-nz)/d*.6}}return [x,z]}

/* ================= el tren internacional, el primero en diez años, detenido por la nieve ================= */
// Máquina al oeste (x local negativa con T_D=[1,0]); cuando el quitanieves abre la vía, arranca para Chile.
const T_D=[1,0],T_A=Math.atan2(-T_D[1],T_D[0]);const T_O=[-14,0];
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
