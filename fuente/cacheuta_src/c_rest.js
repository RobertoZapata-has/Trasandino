/* ================= the ride out (escape from the flood) ================= */
const RT_FL=1.41;
function startRide(){S.rode=true;TR.phase='ride';TR.ride={t:0,v:0};mode='ride';S.yaw=yawFor(0.894,-0.447);S.pitch=-.08;AU.whistle(1);toast('¡ARRANCA EL TREN!',2.4);unlockPointer()}
function seatPos(){const [x,z]=trainXZ();const w=toWorld(x,z,T_A,14.65,.42);return{x:w[0],y:RT_FL+1.15,z:w[1]}}
function updRide(dt){const R=TR.ride;R.t+=dt;if(R.t>1.4)R.v=Math.min(9,R.v+dt*1.8);TR.s-=R.v*dt;
  if(R.t>10&&!R.faded){R.faded=true;fadeTo('El tren sube la cuesta. Atrás, el agua llena el cañón.',ending)}}
function fadeTo(txt,mid){const f=$('#fade'),ft=$('#fadeTxt');f.style.opacity=1;ft.textContent=txt;ft.style.opacity=txt?1:0;setTimeout(()=>{mid();setTimeout(()=>{f.style.opacity=0;ft.style.opacity=0},txt?1600:300)},700)}
function ending(){S.done=true;S.flood=null;FRONT.visible=false;TR.phase='stop';TR.s=0;S.era='present';dawn=1;setEra();RIVERMESH.position.y=WATER_Y;WATER.uniforms.uFlood.value=0;FS.state='off';
  S.x=AW(0,1.6)[0];S.z=AW(0,1.6)[1];S.yaw=yawFor(0.894,-0.447);S.pitch=0;mode='end';unlockPointer();
  $('#endBag').textContent=S.gaveBag?'Whitley llegó a Mendoza con la paga de cuatro cuadrillas. Nueve años después, en Guido, su suerte iba a ser otra.':'El maletín de Whitley se lo llevó el río, con la paga adentro.';
  $('#end').hidden=false;setTimeout(()=>$('#toGuido').focus(),60)}

/* ================= notebook: map + quests ================= */
function openBook(){if(mode!=='play')return;mode='book';unlockPointer();drawMap();drawQuests();$('#book').hidden=false;setTimeout(()=>$('#closeBook').focus(),50)}
function closeBook(){$('#book').hidden=true;mode='play'}
function drawQuests(){const ul=$('#quests');ul.innerHTML='';const q=[];
  const o=objective();q.push({t:o.t,done:S.done,main:1});
  if(!/hojas/.test(o.t))q.push({t:'Juntar las 5 hojas de las termas ('+S.pages.size+'/5)',done:S.pages.size>=5});
  q.push({t:'Conocer a la gente del hotel: Rosa, el conserje, Ramiro y Whitley',done:S.metRosa&&S.cN>0&&S.mN>0&&S.metW});
  q.push({t:'Devolverle el maletín a Whitley',done:!!S.gaveBag});
  q.push({t:'Escapar del aluvión en el tren',done:S.rode});
  for(const it of q){const li=document.createElement('li');if(it.done)li.classList.add('done');if(it.main)li.classList.add('main');li.innerHTML='<span class="bx">'+(it.done?'✓':'')+'</span><span></span>';li.lastChild.textContent=it.t;ul.appendChild(li)}
  const pb=$('#pages');pb.innerHTML='';const got=PAGES.filter(p=>S.pages.has(p.id));$('#pagesBox').hidden=!got.length;
  for(const p of got){const b=document.createElement('button');b.type='button';b.textContent='Hoja '+(p.id+1);b.addEventListener('click',()=>{closeBook();readPageAgain(p)});pb.appendChild(b)}}
function readPageAgain(p){$('#pageTag').textContent=p.tag+' · HOJA '+(p.id+1)+' DE 5';$('#pageTxt').textContent=p.t;$('#page').hidden=false;mode='page'}
function drawMap(){const cv=$('#map'),c=cv.getContext('2d'),W=cv.width,Hh=cv.height;c.clearRect(0,0,W,Hh);
  const X0=-75,X1=205,Z0=-198,Z1=300,k=Math.min(W/(X1-X0),Hh/(Z1-Z0)),ox=(W-(X1-X0)*k)/2;const sx=x=>ox+(x-X0)*k,sz=z=>(z-Z0)*k;
  c.fillStyle='#efe3c6';c.fillRect(0,0,W,Hh);c.lineCap='round';c.lineJoin='round';const ink='#3a2a1e';
  const line=(P,w,col,dash)=>{c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash||[]);c.beginPath();P.forEach((p,i)=>i?c.lineTo(sx(p[0]),sz(p[1])):c.moveTo(sx(p[0]),sz(p[1])));c.stroke();c.setLineDash([])};
  // cliffs hatching east of the river, hills west of the road
  c.strokeStyle='rgba(90,60,40,.35)';c.lineWidth=1.4;for(let i=0;i<260;i++){const x=X0+hh(i,1,3)*(X1-X0),z=Z0+hh(i,2,3)*(Z1-Z0);const r=polyInfo(RIVER,x,z),t=polyInfo(ROAD,x,z);if(r.d<RW+6&&t.d>-4)continue;const px=sx(x),pz=sz(z);c.beginPath();c.moveTo(px-5,pz+3);c.lineTo(px,pz-2);c.lineTo(px+5,pz+3);c.stroke()}
  line(RIVER,RW*2*k+2,'#5f8fa8');c.fillStyle='#4f7f98';c.font='italic 18px Georgia,serif';c.save();c.translate(sx(70),sz(60));c.rotate(1.2);c.fillText('río Mendoza',0,0);c.restore();
  if(!isPast()){line(ROAD,3,'rgba(90,80,70,.6)',[8,6]);c.fillStyle='rgba(70,60,50,.8)';c.font='16px Caveat,cursive';c.fillText('Ruta 82',sx(-55),sz(40))}
  line(TRACK,4,ink);
  const box=(cx,cz,a,hx,hz,label,fill,dx,dz)=>{const q=[[-hx,-hz],[hx,-hz],[hx,hz],[-hx,hz]].map(([u,v])=>toWorld(cx,cz,a,u,v));c.fillStyle=fill||'rgba(170,110,70,.4)';c.strokeStyle=ink;c.lineWidth=1.6;c.beginPath();q.forEach((p,i)=>i?c.lineTo(sx(p[0]),sz(p[1])):c.moveTo(sx(p[0]),sz(p[1])));c.closePath();c.fill();c.stroke();
    if(label){c.fillStyle=ink;c.font='20px Caveat,cursive';c.fillText(label,sx(cx)+(dx||8),sz(cz)+(dz||4))}};
  box(STATION[0],STATION[1],STATION_A,3.6,8.1,'Estación',null,-70,4);
  box(TOWER[0],TOWER[1],TOWER_A,2.5,2.5,'Torre','rgba(150,90,60,.6)',-46,0);
  box(HALT[0],HALT[1],HALT_A,12,1.8,'Apeadero','rgba(150,140,120,.35)',-88,-6);
  box(STAIR[0]+3.3,STAIR[1]+5.3,STAIR_A,8.4,1.6,'','rgba(150,140,120,.35)');
  if(isPast()){box(HOT_C[0],HOT_C[1],HOT_A,31,8,'Gran Hotel',null,-30,30);box(BANOS[0],BANOS[1],HOT_A,9,4,'Baños',null,12,4)}
  else{c.setLineDash([4,4]);box(HOT_C[0],HOT_C[1],HOT_A,28,7,'Ruinas del hotel','rgba(170,110,70,.15)',-60,34);c.setLineDash([]);box(MODERN[0],MODERN[1],HOT_A,15,5,'Hotel nuevo',null,10,26);box(TERMAS[0],TERMAS[1],HOT_A,9,4,'Piletas','rgba(95,143,168,.55)',14,2)}
  {const a=toWorld(BRIDGE[0],BRIDGE[1],BRIDGE_A,-28,0),b=toWorld(BRIDGE[0],BRIDGE[1],BRIDGE_A,28,0);line([a,b],3,ink,[2,3]);c.fillStyle=ink;c.font='20px Caveat,cursive';c.fillText('Puente colgante',sx(b[0])+6,sz(b[1]))}
  c.fillStyle=ink;c.font='20px Caveat,cursive';c.fillText('↑ Mendoza',sx(-40)-20,22);c.fillText('Potrerillos ↓',sx(130),Hh-10);
  if(!isPast()){c.font='18px Caveat,cursive';for(const hd of HIDES){const x=sx(hd.p[0]),y=sz(hd.p[1]);c.fillStyle='#8a6a1e';c.fillRect(x-4,y-4,8,8)}
    for(const pg of PAGES){const x=sx(pg.p[0]),y=sz(pg.p[1]);c.font='bold 22px Caveat,cursive';c.fillStyle=S.pages.has(pg.id)?'#4a7a3a':'#a8352a';c.fillText(S.pages.has(pg.id)?'✓':'?',x-5,y+8)}}
  const o=objective();if(o.p){const x=sx(o.p[0]),y=sz(o.p[1]);c.fillStyle='#a8352a';c.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,r=i%2?5:12;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}c.closePath();c.fill()}
  const px=sx(S.x),pz=sz(S.z);c.save();c.translate(px,pz);c.rotate(-S.yaw);c.fillStyle='#1d3f6a';c.beginPath();c.moveTo(0,-13);c.lineTo(8,9);c.lineTo(0,4);c.lineTo(-8,9);c.closePath();c.fill();c.restore();
  c.fillStyle=ink;c.font='20px Caveat,cursive';c.fillText('N ↑',W-46,30);c.fillText('escondites ■',W-120,Hh-12)}
function updCompass(){const el=$('#compass');if(!el.children.length){const names=['N','NE','E','SE','S','SO','O','NO'];for(let i=0;i<24;i++){const s=document.createElement('span');s.className='tick'+(i%3?' minor':'');s.textContent=i%3?'·':names[i/3];s.dataset.a=i*PI/12;el.appendChild(s)}const ob=document.createElement('span');ob.className='obj';el.appendChild(ob)}
  const W=el.clientWidth;const head=-S.yaw;
  for(const s of el.querySelectorAll('.tick')){const a=+s.dataset.a;const d=angDiff(a,head+0);const x=W/2+d/(PI/2)*W*.5;s.style.left=x+'px';s.style.display=Math.abs(d)<PI/2?'':'none'}
  const o=objective(),ob=el.querySelector('.obj');if(o.p){const a=Math.atan2(o.p[0]-S.x,-(o.p[1]-S.z));const d=angDiff(a,head);ob.style.left=(W/2+Math.max(-1,Math.min(1,d/(PI/2)))*W*.5)+'px';ob.style.display=''}else ob.style.display='none'}

/* ================= radar (NFS style): the Futre shows at mid range, static up close ================= */
const RAD={R:38,near:9,st:0,lbl:''};
function drawRadar(){const cv=$('#radar'),lb=$('#radarLbl');const show=(mode==='play'||mode==='caught')&&!isPast()&&!dawn&&!S.done;cv.hidden=lb.hidden=!show;if(!show)return;
  const c=cv.getContext('2d'),W=cv.width,r=W/2,k=(r-10)/RAD.R,cs=Math.cos(S.yaw),sn=Math.sin(S.yaw);
  const P=(x,z)=>{const dx=x-S.x,dz=z-S.z;return [r+(dx*cs-dz*sn)*k,r-(-dx*sn-dz*cs)*k]};
  const pl=(Pts,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();Pts.forEach((p,i)=>{const q=P(p[0],p[1]);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.stroke()};
  c.clearRect(0,0,W,W);c.save();c.beginPath();c.arc(r,r,r-3,0,PI*2);c.clip();
  c.fillStyle='rgba(7,10,20,.8)';c.fillRect(0,0,W,W);
  c.strokeStyle='rgba(159,182,232,.18)';c.lineWidth=1.5;for(const f of [.33,.66]){c.beginPath();c.arc(r,r,(r-10)*f,0,PI*2);c.stroke()}
  pl(RIVER,RW*2*k,'rgba(95,143,168,.35)');pl(TRACK,5,'rgba(239,228,207,.35)');
  c.fillStyle='rgba(159,182,232,.26)';for(const b of colList()){if(Math.hypot(b.cx-S.x,b.cz-S.z)>RAD.R+40)continue;if(b.hx<.3||b.hz<.3)continue;
    const q=[[-b.hx,-b.hz],[b.hx,-b.hz],[b.hx,b.hz],[-b.hx,b.hz]].map(([u,v])=>P(b.cx+u*b.c+v*b.s,b.cz-u*b.s+v*b.c));c.beginPath();c.moveTo(q[0][0],q[0][1]);for(let i=1;i<4;i++)c.lineTo(q[i][0],q[i][1]);c.closePath();c.fill()}
  c.fillStyle='rgba(232,214,138,.85)';for(const hd of HIDES){const q=P(hd.p[0],hd.p[1]);c.fillRect(q[0]-3,q[1]-3,6,6)}
  {const q=P(TERMAS[0],TERMAS[1]);c.strokeStyle='rgba(159,182,232,.7)';c.lineWidth=2;c.beginPath();c.arc(q[0],q[1],5,0,PI*2);c.stroke()}
  const live=FS.state==='stalk'||FS.state==='flee';const d=Math.hypot(FS.x-S.x,FS.z-S.z);let st=mode==='caught'?1:0,lbl='';
  if(live){if(d<RAD.near){st=Math.max(st,Math.min(1,(RAD.near-d)/(RAD.near-2.5)));lbl='¡CORRÉ!'}
    else if(d<RAD.R){const q=P(FS.x,FS.z);const pu=.5+.5*Math.sin(T*7);c.fillStyle='rgba(179,38,30,'+(.25+.25*pu)+')';c.beginPath();c.arc(q[0],q[1],11+pu*5,0,PI*2);c.fill();c.fillStyle='#ff4a3a';c.beginPath();c.arc(q[0],q[1],6,0,PI*2);c.fill();lbl=Math.round(d)+' M'}
    else lbl='LEJOS'}
  else lbl=FS.awake?'SILENCIO':'';
  if(S.hiding)lbl='ESCONDIDO'+(live&&d<RAD.near?' · CERCA':'');
  RAD.st+=(st-RAD.st)*.2;
  if(RAD.st>.02){const n=F(700*RAD.st);for(let i=0;i<n;i++){const g=F(120+Math.random()*135);c.fillStyle='rgba('+g+','+g+','+g+','+(.35+.6*RAD.st)+')';c.fillRect(Math.random()*W,Math.random()*W,2+Math.random()*4,2)}
    const bands=F(1+RAD.st*4);for(let i=0;i<bands;i++){c.fillStyle='rgba(200,40,30,'+(.18*RAD.st)+')';c.fillRect(0,Math.random()*W,W,3+Math.random()*10)}}
  c.restore();
  c.strokeStyle='rgba(239,228,207,.7)';c.lineWidth=3;c.beginPath();c.arc(r,r,r-3,0,PI*2);c.stroke();
  {const q=P(S.x,S.z-1);const vx=q[0]-r,vy=q[1]-r,vl=Math.hypot(vx,vy)||1;c.fillStyle='#efe4cf';c.font='bold 20px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText('N',r+vx/vl*(r-18),r+vy/vl*(r-18))}
  c.fillStyle='#9fb6e8';c.beginPath();c.moveTo(r,r-11);c.lineTo(r+8,r+8);c.lineTo(r,r+4);c.lineTo(r-8,r+8);c.closePath();c.fill();
  if(lbl!==RAD.lbl){RAD.lbl=lbl;lb.textContent=lbl}}

/* ================= era & world ================= */
function applyEnv(e){const v=ENV[e];sun.color.copy(C(v.sun));sun.intensity=v.sunI;hemi.color.copy(C(v.sky));hemi.groundColor.copy(C(v.gnd));hemi.intensity=v.hemiI;
  scene.fog.color.copy(C(v.fog));scene.fog.near=v.fn;scene.fog.far=v.ff;U.uShadowTint.value.copy(C(v.tint));U.uRim.value.copy(C(v.rim));U.uNight.value=v.night;
  const su=sky.material.uniforms;su.uTop.value.copy(C(v.top));su.uHor.value.copy(C(v.hor));su.uSunCol.value.copy(C(v.sunCol));su.uSunDir.value.set(...v.sunDir).normalize();su.uCA.value.copy(C(v.cloudA));su.uCB.value.copy(C(v.cloudB));
  for(const k in RIDGES)RIDGES[k].visible=k===(e==='present'?'present':e==='dawn'?'dawn':'past');
  sun.castShadow=!v.night&&!window.__TESTLITE;
  for(const g of VEG.grassMats){g.uniforms.uTint.value.copy(C(v.tint)).lerp(new THREE.Color(1,1,1),.35);g.uniforms.uLight.value=v.night?.18:1}
  if(WATER)WATER.uniforms.uK.value=v.night?.14:1;
  armsHemi.color.copy(C(v.night?'#3a4a70':'#ffe2c0'));armsHemi.groundColor.copy(C(v.night?'#08080c':'#5a4636'));armsHemi.intensity=v.night?.35:.9;armsSun.intensity=v.night?.0:.9}
function setEra(){const past=isPast();G.H.visible=past;G.P.visible=!past;EXTRA.present.visible=!past;VEG.present.visible=!past;VEG.past.visible=past;
  if(past&&TR.phase==='away'){TR.phase='stop';TR.s=0}if(!past&&TR.phase!=='ride')TR.phase='away';
  applyEnv(dawn?'dawn':past?'past':'present');goal()}
const EXTRA={};
function updWorld(dt){U.uTime.value=T;if(WATER)WATER.uniforms.uTime.value=T;for(const g of VEG.grassMats){g.uniforms.uTime.value=T;g.uniforms.uPlayer.value.copy(U.uPlayer.value)}
  for(const k in RIDGES)RIDGES[k].position.set(camera.position.x,0,camera.position.z);
  sky.position.copy(camera.position);
  if(!isPast())updCars(dt);
  else{if(Math.random()<dt*1.4){const p=SW(-1.2,4.5);smoke(p[0],6.6,p[1],.3)}if(Math.random()<dt*1.2){const p=HW(-20,3);smoke(p[0],11,p[1],.25)}
    const face=(ch,p,dt)=>{const d=Math.hypot(S.x-p[0],S.z-p[1]);const want=d<5.5&&!S.flood?Math.atan2(S.x-p[0],S.z-p[1]):ch.rest;ch.root.rotation.y+=angDiff(want,ch.root.rotation.y)*Math.min(1,dt*3.5)};
    for(const id in NPC)face(NPC[id],NPCS[id].p,dt);
    if(PAG){const d=Math.hypot(S.x-WHIT.p[0],S.z-WHIT.p[1]);const want=d<7||S.flood?Math.atan2(S.x-WHIT.p[0],S.z-WHIT.p[1]):WHIT.rest;PAG.g.rotation.y+=angDiff(want,PAG.g.rotation.y)*Math.min(1,dt*3);PAG.g.visible=TR.phase!=='ride'}}
  for(const ch of MIX)ch.mixer.update(dt);
  updSmoke(dt);updFlood(dt);
  if(S.flood){const k=Math.min(1,S.flood.t/12);scene.fog.color.copy(C(ENV.past.fog)).lerp(C('#8a6a4e'),k);scene.fog.far=lerp(ENV.past.ff,140,k)}
  const v=ENV[dawn?'dawn':isPast()?'past':'present'].sunDir;const c=new THREE.Vector3(camera.position.x,0,camera.position.z);sun.position.set(c.x+v[0]*90,v[1]*90,c.z+v[2]*90);sun.target.position.copy(c);
  if(MOTES){MOTES.material.uniforms.uTime.value=T;MOTES.visible=!isPast()&&S.pages.size>=5}}
function buildMotes(){const N=40,pos=new Float32Array(N*3),seed=new Float32Array(N);for(let i=0;i<N;i++){pos[i*3]=TERMAS[0]+(Math.random()-.5)*7;pos[i*3+1]=-6.6;pos[i*3+2]=TERMAS[1]+(Math.random()-.5)*7;seed[i]=Math.random()}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aS',new THREE.BufferAttribute(seed,1));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uTime:{value:0},uPx:{value:1}},
    vertexShader:'attribute float aS;uniform float uTime;uniform float uPx;varying float vA;void main(){float t=fract(uTime*.12+aS);vec3 p=position;p.y+=t*3.2;p.x+=sin(uTime+aS*20.0)*.25;vA=sin(t*3.1416);vec4 mv=modelViewMatrix*vec4(p,1.0);gl_PointSize=uPx*70.0/-mv.z;gl_Position=projectionMatrix*mv;}',
    fragmentShader:'varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.0,d)*vA*.8;gl_FragColor=vec4(vec3(1.0,.92,.7)*a,a);}'});
  const pts=new THREE.Points(g,m);pts.frustumCulled=false;return pts}
function buildPageProps(){const gr=new THREE.Group();const m=new THREE.MeshBasicMaterial({color:C('#f2e8cc')});const g=new THREE.PlaneGeometry(.22,.3);
  for(const pg of PAGES){const me=new THREE.Mesh(g,m);me.rotation.x=-PI/2;me.rotation.z=hh(pg.id,1,1)*3;me.position.set(pg.p[0],pg.y+.02,pg.p[1]);me.userData.id=pg.id;gr.add(me)}
  const bm=toon({color:C('#2b4a7a')}),bg=new THREE.CylinderGeometry(.03,.03,.11,8);for(const pl of PILLS){const y=groundY(pl.p[0],pl.p[1]);for(let i=0;i<2;i++){const me=new THREE.Mesh(bg,bm);me.rotation.z=PI/2;me.position.set(pl.p[0]+i*.07,y+.06,pl.p[1]);me.userData.pill=pl.id;gr.add(me)}}
  G.P.add(gr);return gr}
function buildBagProp(){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(.42,.3,.14),toon({color:C('#5a3420'),ao:0}));b.position.y=.15;g.add(b);const t=new THREE.Mesh(new THREE.BoxGeometry(.5,.04,.32),toon({color:C('#f2ede0'),ao:0}));t.position.set(.05,.32,0);g.add(t);
  g.position.set(BAG_P[0],-6.55,BAG_P[1]);g.rotation.y=HOT_A;G.H.add(g);return g}
let PAGEPROPS=null,BAGPROP=null;
function respawnPoint(){const L=[[SPAWN.x,SPAWN.z,SPAWN.yaw],[33,98,yawFor(.3,.95)],[...AW(0,1.6),yawFor(.447,.894)],[...HW(0,-15),yawFor(-0.737,0.675)]];let best=L[0],bd=1e9;for(const p of L){const d=Math.hypot(p[0]-S.x,p[1]-S.z);if(d<bd){bd=d;best=p}}return best}

/* ================= main loop ================= */
function update(dt){T+=dt;if(subT>0){subT-=dt;if(subT<=0)$('#sub').classList.remove('on')}if(toastT>0){toastT-=dt;if(toastT<=0)$('#toast').classList.remove('on')}
  if(mode==='title'||mode==='loading'){updTrain(dt);updWorld(dt);updCamera(dt);updFlash(dt);AU.upd(dt);return}
  if(mode==='caught'){updCaught(dt);updWorld(dt);updArms(dt);updFlash(dt);AU.upd(dt);drawRadar();return}
  updPlayer(dt);updCamera(dt);updTrain(dt);updFutre(dt);updWorld(dt);updArms(dt);updFlash(dt);updDlg(dt);AU.upd(dt);
  if(PAGEPROPS)for(const me of PAGEPROPS.children){if(me.userData.id!==undefined)me.visible=!S.pages.has(me.userData.id);if(me.userData.pill!==undefined)me.visible=!S.pills.has(me.userData.pill)}
  if(BAGPROP)BAGPROP.visible=!S.gotBag;
  if(!S.teased&&!isPast()&&mode==='play'&&S.z>40&&FS.state==='off'){S.teased=true;FS.state='tease';FS.t=2.6;const t=polyInfo(TRACK,S.x,S.z);const p=polyAt(TRACK,t.s+26);FS.x=p.x+p.dz*2;FS.z=p.z-p.dx*2;AU.sting()}
  if(TRANS){TRANS.t+=dt;const k=TRANS.t/TRANS.dur;if(k>=.5&&!TRANS.swapped){TRANS.swapped=true;S.era=TRANS.to;FS.state='off';setEra()}if(k>=1)endTravel()}
  const pr=$('#prompt');const h=(mode==='play'&&!D.cur)?curHot():null;
  if(h){$('#plabel').textContent=typeof h.l==='function'?h.l():h.l;pr.hidden=false;pr.querySelector('b').textContent=TOUCH?'●':'E'}else pr.hidden=true;
  $('#compass').hidden=!(mode==='play');updCompass();drawRadar()}
let armsLight,armsHemi,armsSun;
function render(){renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,camera);if(ARMS&&ARMS.g.visible){renderer.clearDepth();renderer.render(armsScene,armsCam)}renderer.setRenderTarget(null);
  let warp=0,fl=0;if(TRANS){const k=TRANS.t/TRANS.dur;warp=Math.sin(PI*k);fl=Math.max(0,1-Math.abs(k-.5)*5)*.85}
  const pu=postMat.uniforms;pu.uWarp.value=warp;pu.uFlash.value=fl;pu.uTime.value=T;pu.uPast.value+=((isPast()?1:0)-pu.uPast.value)*.08;
  const fear=!isPast()?Math.max(FS.look*.9,FS.near*.35,mode==='caught'?1:0):(S.flood?.18+.25*Math.min(1,S.flood.shake||0):0);pu.uFear.value+=(fear-pu.uFear.value)*.15;pu.uNight.value+=((!isPast()&&!dawn?1:0)-pu.uNight.value)*.05;
  renderer.render(postScene,postCam)}
let last=performance.now();
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;try{update(dt);render()}catch(err){console.error(err)}requestAnimationFrame(loop)}

/* ================= flow ================= */
let introTimer=null;
function start(){$('#title').hidden=true;mode='intro';const ov=$('#intro');ov.hidden=false;const ps=[...ov.querySelectorAll('p')];ps.forEach((p,i)=>setTimeout(()=>p.classList.add('on'),250+i*1600));introTimer=setTimeout(endIntro,250+ps.length*1600+2000)}
function endIntro(){if(mode!=='intro')return;clearTimeout(introTimer);$('#intro').hidden=true;$('#hud').hidden=false;$('#stats').hidden=false;$('#cross').hidden=false;$('#bookBtn').hidden=false;$('#keys').hidden=TOUCH;mode='play';
  S.x=SPAWN.x;S.z=SPAWN.z;S.yaw=SPAWN.yaw;S.pitch=0;goal();setTimeout(()=>toast(TOUCH?'TOCÁ LIBRETA PARA VER EL MAPA':'TAB: LIBRETA CON EL MAPA',3),1200)}
function setLoad(f,msg){$('#lbar').style.width=Math.round(f*100)+'%';if(msg)$('#lmsg').textContent=msg}
