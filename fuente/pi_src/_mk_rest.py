s=open('pv_src/v_rest.js').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:80]; s=s.replace(a,b)
def cut(a,b,new):
    global s
    i=s.index(a);j=s.index(b,i);s=s[:i]+new+s[j:]
rep("$('#endBag').textContent='Sosa y Mardones bajaron del tren esposados. Ríos nunca fue juzgado: siguió en el ferrocarril hasta el último tren de 1979.';",
    "$('#endBag').textContent='Rosa vivió muchos años más. El rosario se lo dejó a su hija Teresa, y Teresa, a su nieto Pedro.';")
cut("q.push({t:'Encontrar a Sosa en la fonda'","  for(const it of q)","""q.push({t:'Encontrar a Rosa en el hotel',done:!!S.metRosa});
  q.push({t:'Mostrarle el rosario',done:!!S.revealed});
  q.push({t:'Llevar a Rosa a la capilla antes del alud',done:!!S.avalDone});
""")
rep("q.push({t:'Juntar las 5 hojas de Punta de Vacas ('","q.push({t:'Juntar las 5 hojas de Puente del Inca ('")
cut("function drawMap(){","function updCompass","""function drawMap(){const cv=$('#map'),c=cv.getContext('2d'),W=cv.width,Hh=cv.height;c.clearRect(0,0,W,Hh);
  const X0=-70,X1=50,Z0=-68,Z1=52,k=Math.min(W/(X1-X0),Hh/(Z1-Z0)),ox=(W-(X1-X0)*k)/2,oz=(Hh-(Z1-Z0)*k)/2;const sx=x=>ox+(x-X0)*k,sz=z=>oz+(z-Z0)*k;
  c.fillStyle='#efe3c6';c.fillRect(0,0,W,Hh);c.lineCap='round';c.lineJoin='round';const ink='#3a2a1e';
  const line=(P,w,col,dash)=>{c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash||[]);c.beginPath();P.forEach((p,i)=>i?c.lineTo(sx(p[0]),sz(p[1])):c.moveTo(sx(p[0]),sz(p[1])));c.stroke();c.setLineDash([])};
  const txt=(t,x,z,sz_)=>{c.fillStyle=ink;c.font=(sz_||20)+'px Caveat,cursive';c.fillText(t,x,z)};
  c.fillStyle='rgba(120,100,80,.25)';c.fillRect(sx(X0),sz(GZ-12),sx(X1)-sx(X0),24*k);
  line(RIO,RW*2*k,'#7fa3b8');c.fillStyle='#4f7f98';c.font='italic 16px Georgia,serif';c.fillText('río Cuevas',sx(10),sz(GZ)+5);
  c.fillStyle='rgba(200,130,60,.75)';c.fillRect(sx(PB.x0),sz(PB.z0),(PB.x1-PB.x0)*k,(PB.z1-PB.z0)*k);txt('Puente',sx(PB.x0)-58,sz(GZ)-8);
  line([RAMP.a,RAMP.b],2.5,'rgba(90,70,50,.8)',[3,3]);
  if(!isPast()){line([[X0,RUTA_Z],[X1,RUTA_Z]],3,'rgba(90,80,70,.7)');txt('Ruta 7',sx(20),sz(RUTA_Z)-6,18)}
  line(TRACK,4,ink);
  const box=(cx,cz,hx,hz,label,fill,dx,dz)=>{c.fillStyle=fill||'rgba(170,110,70,.4)';c.strokeStyle=ink;c.lineWidth=1.6;c.fillRect(sx(cx-hx),sz(cz-hz),2*hx*k,2*hz*k);c.strokeRect(sx(cx-hx),sz(cz-hz),2*hx*k,2*hz*k);if(label)txt(label,sx(cx)+(dx||8),sz(cz)+(dz||4))};
  box(0,8,10,3.25,'Estación',null,-30,26);box(CAP[0],CAP[1],3,5,'Capilla',null,-26,34);box(BAN[0],BAN[1],5,2,'Baños','rgba(200,150,80,.5)',10,4);
  if(isPast()&&!S.avalDone)box(HOT[0],HOT[1],HW_/2,HD_/2,'Hotel',null,-24,4);else{c.setLineDash([4,4]);box(HOT[0],HOT[1],HW_/2,HD_/2,'Ruinas del hotel','rgba(170,110,70,.15)',-50,4);c.setLineDash([])}
  {c.fillStyle='#4f7f98';c.beginPath();c.arc(sx(POOL[0]),sz(POOL[1]),4,0,PI*2);c.fill()}
  txt('← Las Cuevas',8,sz(0)-8);txt('Punta de Vacas →',W-120,sz(0)-8);txt('el cerro ↓',W/2-30,Hh-14);
  if(!isPast()){for(const hd of HIDES){const x=sx(hd.p[0]),y=sz(hd.p[1]);c.fillStyle='#8a6a1e';c.fillRect(x-4,y-4,8,8)}
    for(const pg of PAGES){const x=sx(pg.p[0]),y=sz(pg.p[1]);c.font='bold 22px Caveat,cursive';c.fillStyle=S.pages.has(pg.id)?'#4a7a3a':'#a8352a';c.fillText(S.pages.has(pg.id)?'✓':'?',x-5,y+8)}}
  const o=objective();if(o.p){const x=sx(o.p[0]),y=sz(o.p[1]);c.fillStyle='#a8352a';c.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,r=i%2?5:12;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}c.closePath();c.fill()}
  const px=sx(S.x),pz=sz(S.z);c.save();c.translate(px,pz);c.rotate(-S.yaw);c.fillStyle='#1d3f6a';c.beginPath();c.moveTo(0,-13);c.lineTo(8,9);c.lineTo(0,4);c.lineTo(-8,9);c.closePath();c.fill();c.restore();
  txt('N ↑',W-46,30);txt('escondites ■',W-120,Hh-12)}
""")
rep("pl(RIO,RW*2*k,'rgba(95,143,168,.35)');pl(RIO_V,RW*1.6*k,'rgba(95,143,168,.35)');","pl(RIO,RW*2*k,'rgba(95,143,168,.35)');")
rep("{const q=P(REM[0],REM[1]);","{const q=P(POOL[0],POOL[1]);")
rep("if(past&&TR.phase==='away'&&!S.leaving){TR.phase='stop';TR.s=0}if(!past)TR.phase='away';","TR.phase='away';")
cut("function updWorld(dt){","function buildMotes","""function updWorld(dt){U.uTime.value=T;for(const w of WATERS)w.uniforms.uTime.value=T;for(const g of VEG.grassMats){g.uniforms.uTime.value=T;g.uniforms.uPlayer.value.copy(U.uPlayer.value)}
  for(const k in RIDGES)RIDGES[k].position.set(camera.position.x,0,camera.position.z);
  sky.position.copy(camera.position);
  if(SNOWP){const u=SNOWP.material.uniforms;u.uTime.value=T;u.uCam.value.copy(camera.position);u.uWind.value=.5;SNOWP.visible=!isPast()}
  if(!isPast())updCars(dt);
  else{if(Math.random()<dt*1.2&&!S.avalDone){smoke(HOT[0]-12,11.5,HOT[1]+1.6,.25)}if(Math.random()<dt*2){smoke(BAN[0]+(Math.random()-.5)*3,BAN_Y+.6,BAN[1],.15)}
    const face=(ch,p,rest,dt)=>{const d=Math.hypot(S.x-p[0],S.z-p[1]);const want=d<5.5?Math.atan2(S.x-p[0],S.z-p[1]):rest;ch.root.rotation.y+=angDiff(want,ch.root.rotation.y)*Math.min(1,dt*3.5)};
    for(const id in NPC){if(id==='rosa'&&S.escort)continue;face(NPC[id],NPCS[id].p,NPCS[id].rest,dt)}}
  for(const ch of MIX)ch.mixer.update(dt);
  updSmoke(dt);updEscort(dt);updAval(dt);
  if(RUINA)RUINA.visible=!isPast()||!!S.avalDone||(S.aval&&S.aval.swapped);
  const v=ENV[dawn?'dawn':isPast()?'past':'present'].sunDir;const c=new THREE.Vector3(camera.position.x,0,camera.position.z);sun.position.set(c.x+v[0]*90,v[1]*90,c.z+v[2]*90);sun.target.position.copy(c);
  if(MOTES){MOTES.material.uniforms.uTime.value=T;MOTES.visible=!isPast()&&S.pages.size>=5&&!S.done}
  if(PORTAL)PORTAL.visible=!isPast()}
""")
rep("pos[i*3]=REM[0]+(Math.random()-.5)*3.5;pos[i*3+1]=RIO_Y;pos[i*3+2]=REM[1]-2.2+(Math.random()-.5)*3;","pos[i*3]=POOL[0]+(Math.random()-.5)*2.4;pos[i*3+1]=BAN_Y-.2;pos[i*3+2]=POOL[1]+(Math.random()-.5)*1.6;")
rep("function respawnPoint(){const L=[[SPAWN.x,SPAWN.z,SPAWN.yaw],[2,3.5,yawFor(0,-1)],[COB.x1+4,0,yawFor(-1,0)],[REM[0]+1,REM[1]+5,yawFor(0,-1)],[ADU[0],ADU[1]-6,yawFor(0,-1)]];",
    "function respawnPoint(){const L=[[SPAWN.x,SPAWN.z,SPAWN.yaw],[2,3.5,yawFor(0,-1)],[-20,-16,yawFor(0,-1)],[ARRIVE.x,ARRIVE.z,ARRIVE.yaw],[HOT[0],HOT[1]-HD_/2-5,yawFor(0,-1)]];")
rep("if(!S.teased&&!isPast()&&!S.dawnPhase&&mode==='play'&&S.x<COB.x1+6&&Math.abs(S.z)<4&&FS.state==='off'){S.teased=true;FS.state='tease';FS.t=2.6;FS.x=S.x-24;FS.z=0;AU.sting()}",
    "if(!S.teased&&!isPast()&&mode==='play'&&S.z>-20&&S.z<-12&&FS.state==='off'&&S.pages.size>0){S.teased=true;FS.state='tease';FS.t=2.6;FS.x=HOT[0];FS.z=HOT[1]-HD_/2-2;AU.sting()}")
rep("const fear=!isPast()?Math.max(FS.look*.9,FS.near*.35,mode==='caught'?1:0):(S.plow>.8&&!S.plowEnd?.25:0);","const fear=!isPast()?Math.max(FS.look*.9,FS.near*.35,mode==='caught'?1:0):(S.aval&&!S.avalDone?.12+.35*Math.min(1,S.aval.t/AVAL_T):0);")
open('pi_src/w_rest.js','w').write(s)
print('ok')
