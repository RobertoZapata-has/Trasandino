/* ================= fade and ending ================= */
function updRide(dt){}
function fadeTo(txt,mid){const f=$('#fade'),ft=$('#fadeTxt');f.style.opacity=1;ft.textContent=txt;ft.style.opacity=txt?1:0;setTimeout(()=>{mid();setTimeout(()=>{f.style.opacity=0;ft.style.opacity=0},txt?1600:300)},700)}
function ending(){S.done=true;S.dawnPhase=false;FS.state='off';if(FUT)FUT.g.visible=false;mode='end';unlockPointer();
  $('#endBag').textContent='Unos días después, en Potrerillos, Marcela, que ya es abuela, le muestra a Pedro la foto del último tren de 1979. En el último vagón hay un señor de galera, con cabeza, que saluda. Al costado del andén está Pedro, igual que hoy. Pedro le da las cartas de Esteban Kovač: el abuelo de Marcela era su hijo. Llegan ochenta años tarde, pero llegan.';
  $('#end').hidden=false;setTimeout(()=>$('#toGuido').focus(),60)}

/* ================= notebook: map + quests ================= */
function openBook(){if(mode!=='play')return;mode='book';unlockPointer();drawMap();drawQuests();$('#book').hidden=false;setTimeout(()=>$('#closeBook').focus(),50)}
function closeBook(){$('#book').hidden=true;mode='play'}
function drawQuests(){const ul=$('#quests');ul.innerHTML='';const q=[];
  const o=objective();q.push({t:o.t,done:S.done,main:1});
  if(!/hojas/.test(o.t))q.push({t:'Juntar las 5 hojas de Las Cuevas ('+S.pages.size+'/5)',done:S.pages.size>=5});
  q.push({t:'Subir al tren fantasma',done:!!S.inTunnel||!!S.awake});
  q.push({t:'Cruzar el túnel hasta el límite',done:!!S.crossed});
  q.push({t:'Despedir a Arthur Whitley',done:!!S.galera});
  for(const it of q){const li=document.createElement('li');if(it.done)li.classList.add('done');if(it.main)li.classList.add('main');li.innerHTML='<span class="bx">'+(it.done?'✓':'')+'</span><span></span>';li.lastChild.textContent=it.t;ul.appendChild(li)}
  const pb=$('#pages');pb.innerHTML='';const got=PAGES.filter(p=>S.pages.has(p.id));$('#pagesBox').hidden=!got.length;
  for(const p of got){const b=document.createElement('button');b.type='button';b.textContent='Hoja '+(p.id+1);b.addEventListener('click',()=>{closeBook();readPageAgain(p)});pb.appendChild(b)}}
function readPageAgain(p){$('#pageTag').textContent=p.tag+' · HOJA '+(p.id+1)+' DE 5';$('#pageTxt').textContent=p.t;$('#page').hidden=false;mode='page'}
function drawMap(){const cv=$('#map'),c=cv.getContext('2d'),W=cv.width,Hh=cv.height;c.clearRect(0,0,W,Hh);
  const tun=S.inTunnel||isPast();const X0=tun?-380:-130,X1=tun?-110:75,Z0=tun?-40:-40,Z1=tun?40:64,k=Math.min(W/(X1-X0),Hh/(Z1-Z0)),ox=(W-(X1-X0)*k)/2,oz=(Hh-(Z1-Z0)*k)/2;const sx=x=>ox+(x-X0)*k,sz=z=>oz+(z-Z0)*k;
  c.fillStyle='#efe3c6';c.fillRect(0,0,W,Hh);c.lineCap='round';c.lineJoin='round';const ink='#3a2a1e';
  const line=(P,w,col,dash)=>{c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash||[]);c.beginPath();P.forEach((p,i)=>i?c.lineTo(sx(p[0]),sz(p[1])):c.moveTo(sx(p[0]),sz(p[1])));c.stroke();c.setLineDash([])};
  const txt=(t,x,z,sz_)=>{c.fillStyle=ink;c.font=(sz_||20)+'px Caveat,cursive';c.fillText(t,x,z)};
  const box=(cx,cz,hx,hz,label,fill,dx,dz)=>{c.fillStyle=fill||'rgba(170,110,70,.4)';c.strokeStyle=ink;c.lineWidth=1.6;c.fillRect(sx(cx-hx),sz(cz-hz),2*hx*k,2*hz*k);c.strokeRect(sx(cx-hx),sz(cz-hz),2*hx*k,2*hz*k);if(label)txt(label,sx(cx)+(dx||8),sz(cz)+(dz||4))};
  c.fillStyle='rgba(120,110,100,.35)';c.fillRect(sx(X0),0,sx(PX)-sx(X0),Hh);txt('la montaña',sx(PX)-110,30);
  c.fillStyle='rgba(60,50,40,.5)';c.fillRect(sx(Math.max(X0,TUN.x1)),sz(-TUN.hw),sx(TUN.x0)-sx(Math.max(X0,TUN.x1)),TUN.hw*2*k);
  for(const r of REFUGIOS){c.fillStyle='#8a6a1e';c.fillRect(sx(r)-3,sz(TUN.hw),6,6)}
  line([[LIMITE,-TUN.hw-2],[LIMITE,TUN.hw+2]],3,'#a8352a');txt('Chile ← | → Argentina',sx(LIMITE)-80,sz(-TUN.hw)-10,17);
  if(!isPast()){line([[X0,RUTA_Z],[X1,RUTA_Z]],3,'rgba(90,80,70,.7)');txt('Ruta 7',sx(40),sz(RUTA_Z)-6,18)}
  line(TRACK,3,ink);
  box(0,8,10,3.25,'Estación',null,-30,26);box(GAL[0],GAL[1],GAL_W/2,GAL_D/2,'Galpón',null,-24,4);for(const [x,z,a,w,d] of LC_CASAS)box(x,z,w/2,d/2,'','rgba(170,110,70,.25)');
  txt('boca del túnel',sx(PX)+6,sz(-8),17);txt('Puente del Inca →',W-130,sz(0)-8);
  if(!tun){for(const pg of PAGES){const x=sx(pg.p[0]),y=sz(pg.p[1]);c.font='bold 22px Caveat,cursive';c.fillStyle=S.pages.has(pg.id)?'#4a7a3a':'#a8352a';c.fillText(S.pages.has(pg.id)?'✓':'?',x-5,y+8)}}
  const o=objective();if(o.p){const x=sx(o.p[0]),y=sz(o.p[1]);c.fillStyle='#a8352a';c.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,r=i%2?5:12;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}c.closePath();c.fill()}
  const px=sx(S.x),pz=sz(S.z);c.save();c.translate(px,pz);c.rotate(-S.yaw);c.fillStyle='#1d3f6a';c.beginPath();c.moveTo(0,-13);c.lineTo(8,9);c.lineTo(0,4);c.lineTo(-8,9);c.closePath();c.fill();c.restore();
  txt('N ↑',W-46,30);if(tun)txt('refugios ■',W-110,Hh-12)}
function updCompass(){const el=$('#compass');if(!el.children.length){const names=['N','NE','E','SE','S','SO','O','NO'];for(let i=0;i<24;i++){const s=document.createElement('span');s.className='tick'+(i%3?' minor':'');s.textContent=i%3?'·':names[i/3];s.dataset.a=i*PI/12;el.appendChild(s)}const ob=document.createElement('span');ob.className='obj';el.appendChild(ob)}
  const W=el.clientWidth;const head=-S.yaw;
  for(const s of el.querySelectorAll('.tick')){const a=+s.dataset.a;const d=angDiff(a,head+0);const x=W/2+d/(PI/2)*W*.5;s.style.left=x+'px';s.style.display=Math.abs(d)<PI/2?'':'none'}
  const o=objective(),ob=el.querySelector('.obj');if(o.p){const a=Math.atan2(o.p[0]-S.x,-(o.p[1]-S.z));const d=angDiff(a,head);ob.style.left=(W/2+Math.max(-1,Math.min(1,d/(PI/2)))*W*.5)+'px';ob.style.display=''}else ob.style.display='none'}

/* ================= radar (NFS style): the Futre shows at mid range, static up close ================= */
const RAD={R:38,near:9,st:0,lbl:''};
function drawRadar(){const cv=$('#radar'),lb=$('#radarLbl');const show=false;cv.hidden=lb.hidden=!show;if(!show)return;
  const c=cv.getContext('2d'),W=cv.width,r=W/2,k=(r-10)/RAD.R,cs=Math.cos(S.yaw),sn=Math.sin(S.yaw);
  const P=(x,z)=>{const dx=x-S.x,dz=z-S.z;return [r+(dx*cs-dz*sn)*k,r-(-dx*sn-dz*cs)*k]};
  const pl=(Pts,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();Pts.forEach((p,i)=>{const q=P(p[0],p[1]);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.stroke()};
  c.clearRect(0,0,W,W);c.save();c.beginPath();c.arc(r,r,r-3,0,PI*2);c.clip();
  c.fillStyle='rgba(7,10,20,.8)';c.fillRect(0,0,W,W);
  c.strokeStyle='rgba(159,182,232,.18)';c.lineWidth=1.5;for(const f of [.33,.66]){c.beginPath();c.arc(r,r,(r-10)*f,0,PI*2);c.stroke()}
  pl(RIO,RW*2*k,'rgba(95,143,168,.35)');pl(TRACK,5,'rgba(239,228,207,.35)');
  c.fillStyle='rgba(159,182,232,.26)';for(const b of colList()){if(Math.hypot(b.cx-S.x,b.cz-S.z)>RAD.R+40)continue;if(b.hx<.3||b.hz<.3)continue;
    const q=[[-b.hx,-b.hz],[b.hx,-b.hz],[b.hx,b.hz],[-b.hx,b.hz]].map(([u,v])=>P(b.cx+u*b.c+v*b.s,b.cz-u*b.s+v*b.c));c.beginPath();c.moveTo(q[0][0],q[0][1]);for(let i=1;i<4;i++)c.lineTo(q[i][0],q[i][1]);c.closePath();c.fill()}
  c.fillStyle='rgba(232,214,138,.85)';for(const hd of HIDES){const q=P(hd.p[0],hd.p[1]);c.fillRect(q[0]-3,q[1]-3,6,6)}
  {const q=P(POOL[0],POOL[1]);c.strokeStyle='rgba(159,182,232,.7)';c.lineWidth=2;c.beginPath();c.arc(q[0],q[1],5,0,PI*2);c.stroke()}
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
  for(const w of WATERS)w.uniforms.uK.value=v.night?.18:1;if(SNOWP)SNOWP.material.uniforms.uK.value=v.night?.55:1;
  armsHemi.color.copy(C(v.night?'#3a4a70':'#ffe2c0'));armsHemi.groundColor.copy(C(v.night?'#08080c':'#5a4636'));armsHemi.intensity=v.night?.35:.9;armsSun.intensity=v.night?.0:.9}
function setEra(){const past=isPast();G.H.visible=past;G.P.visible=!past;EXTRA.present.visible=!past;VEG.present.visible=!past;VEG.past.visible=past;
  TR.phase='away';
  applyEnv(dawn?'dawn':past?'past':'present');goal()}
const EXTRA={};
function updWorld(dt){U.uTime.value=T;for(const g of VEG.grassMats){g.uniforms.uTime.value=T;g.uniforms.uPlayer.value.copy(U.uPlayer.value)}
  for(const k in RIDGES)RIDGES[k].position.set(camera.position.x,0,camera.position.z);
  sky.position.copy(camera.position);
  if(SNOWP){const u=SNOWP.material.uniforms;u.uTime.value=T;u.uCam.value.copy(camera.position);u.uWind.value=.9;SNOWP.visible=!S.inTunnel&&!isPast()&&!S.awake}
  if(!isPast())updCars(dt);
  for(const ch of MIX)ch.mixer.update(dt);
  updSmoke(dt);updGuide(dt);updGhost(dt);updTunnel(dt);updYoung(dt);
  if(S.inTunnel||isPast()){const past=isPast();scene.fog.color.set(past?'#3a2c1e':'#05070b');scene.fog.near=past?8:1.5;scene.fog.far=past?70:30;hemi.intensity=past?.55:.06;sun.intensity=0;renderer.setClearColor(scene.fog.color);
    for(const l of LAMPS)l.intensity=1+.15*Math.sin(T*7+l.position.x)}
  const v=ENV[dawn?'dawn':isPast()?'past':'present'].sunDir;const c=new THREE.Vector3(camera.position.x,0,camera.position.z);sun.position.set(c.x+v[0]*90,v[1]*90,c.z+v[2]*90);sun.target.position.copy(c);
  if(MOTES)MOTES.visible=false;
  if(SELLO)SELLO.visible=true}
function buildMotes(){const N=40,pos=new Float32Array(N*3),seed=new Float32Array(N);for(let i=0;i<N;i++){pos[i*3]=PX+3;pos[i*3+1]=1;pos[i*3+2]=0;seed[i]=Math.random()}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aS',new THREE.BufferAttribute(seed,1));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uTime:{value:0},uPx:{value:1}},
    vertexShader:'attribute float aS;uniform float uTime;uniform float uPx;varying float vA;void main(){float t=fract(uTime*.12+aS);vec3 p=position;p.y+=t*3.2;p.x+=sin(uTime+aS*20.0)*.25;vA=sin(t*3.1416);vec4 mv=modelViewMatrix*vec4(p,1.0);gl_PointSize=uPx*70.0/-mv.z;gl_Position=projectionMatrix*mv;}',
    fragmentShader:'varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.0,d)*vA*.8;gl_FragColor=vec4(vec3(1.0,.92,.7)*a,a);}'});
  const pts=new THREE.Points(g,m);pts.frustumCulled=false;return pts}
function buildPageProps(){const gr=new THREE.Group();const m=new THREE.MeshBasicMaterial({color:C('#f2e8cc')});const g=new THREE.PlaneGeometry(.22,.3);
  for(const pg of PAGES){const me=new THREE.Mesh(g,m);me.rotation.x=-PI/2;me.rotation.z=hh(pg.id,1,1)*3;me.position.set(pg.p[0],groundY(pg.p[0],pg.p[1])+.03,pg.p[1]);me.userData.id=pg.id;gr.add(me)}
  const bm=toon({color:C('#2b4a7a')}),bg=new THREE.CylinderGeometry(.03,.03,.11,8);for(const pl of PILLS){const y=groundY(pl.p[0],pl.p[1]);for(let i=0;i<2;i++){const me=new THREE.Mesh(bg,bm);me.rotation.z=PI/2;me.position.set(pl.p[0]+i*.07,y+.06,pl.p[1]);me.userData.pill=pl.id;gr.add(me)}}
  G.P.add(gr);return gr}
let PAGEPROPS=null;
function respawnPoint(){const L=[[SPAWN.x,SPAWN.z,SPAWN.yaw],[2,3.5,yawFor(0,-1)]];let best=L[0],bd=1e9;for(const p of L){const d=Math.hypot(p[0]-S.x,p[1]-S.z);if(d<bd){bd=d;best=p}}return best}

/* ================= main loop ================= */
function update(dt){T+=dt;if(subT>0){subT-=dt;if(subT<=0)$('#sub').classList.remove('on')}if(toastT>0){toastT-=dt;if(toastT<=0)$('#toast').classList.remove('on')}
  if(mode==='title'||mode==='loading'){updTrain(dt);updWorld(dt);updCamera(dt);updFlash(dt);AU.upd(dt);return}
  if(mode==='caught'){updCaught(dt);updWorld(dt);updArms(dt);updFlash(dt);AU.upd(dt);drawRadar();return}
  updPlayer(dt);updCamera(dt);updTrain(dt);updFutre(dt);updWorld(dt);updArms(dt);updFlash(dt);updDlg(dt);AU.upd(dt);
  if(PAGEPROPS)for(const me of PAGEPROPS.children){if(me.userData.id!==undefined)me.visible=!S.pages.has(me.userData.id);if(me.userData.pill!==undefined)me.visible=!S.pills.has(me.userData.pill)}
  
  if(TRANS){TRANS.t+=dt;const k=TRANS.t/TRANS.dur;if(k>=.5&&!TRANS.swapped){TRANS.swapped=true;S.era=TRANS.to;FS.state='off';setEra()}if(k>=1)endTravel()}
  const pr=$('#prompt');const h=(mode==='play'&&!D.cur)?curHot():null;
  if(h){$('#plabel').textContent=typeof h.l==='function'?h.l():h.l;pr.hidden=false;pr.querySelector('b').textContent=TOUCH?'●':'E'}else pr.hidden=true;
  $('#compass').hidden=!(mode==='play');updCompass();drawRadar()}
let armsLight,armsHemi,armsSun;
function render(){renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,camera);if(ARMS&&ARMS.g.visible){renderer.clearDepth();renderer.render(armsScene,armsCam)}renderer.setRenderTarget(null);
  let warp=0,fl=0;if(TRANS){const k=TRANS.t/TRANS.dur;warp=Math.sin(PI*k);fl=Math.max(0,1-Math.abs(k-.5)*5)*.85}
  const pu=postMat.uniforms;pu.uWarp.value=warp;pu.uFlash.value=fl;pu.uTime.value=T;pu.uPast.value+=((isPast()?1:0)-pu.uPast.value)*.08;
  const fear=S.train&&!S.train.done?Math.min(.8,Math.max(.15,1-(S.x-S.train.x)/120)):0;pu.uFear.value+=(fear-pu.uFear.value)*.15;pu.uNight.value+=((!isPast()&&!dawn?1:0)-pu.uNight.value)*.05;
  renderer.render(postScene,postCam)}
let last=performance.now();
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;try{update(dt);render()}catch(err){console.error(err)}requestAnimationFrame(loop)}

/* ================= flow ================= */
let introTimer=null;
function start(){$('#title').hidden=true;mode='intro';const ov=$('#intro');ov.hidden=false;const ps=[...ov.querySelectorAll('p')];ps.forEach((p,i)=>setTimeout(()=>p.classList.add('on'),250+i*1600));introTimer=setTimeout(endIntro,250+ps.length*1600+2000)}
function endIntro(){if(mode!=='intro')return;clearTimeout(introTimer);$('#intro').hidden=true;$('#hud').hidden=false;$('#stats').hidden=false;$('#cross').hidden=false;$('#bookBtn').hidden=false;$('#keys').hidden=TOUCH;mode='play';
  S.x=SPAWN.x;S.z=SPAWN.z;S.yaw=SPAWN.yaw;S.pitch=0;goal();setTimeout(()=>toast(TOUCH?'TOCÁ LIBRETA PARA VER EL MAPA':'TAB: LIBRETA CON EL MAPA',3),1200)}
function setLoad(f,msg){$('#lbar').style.width=Math.round(f*100)+'%';if(msg)$('#lmsg').textContent=msg}
