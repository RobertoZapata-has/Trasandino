/* ================= boot ================= */
async function boot(){
  ENV.past=Object.assign({},ENV.past,{sunDir:[-.35,.7,.45],sun:'#fff6e6',sunI:1.25,sky:'#cfe0f2',gnd:'#9a9488',hemiI:.65,fog:'#dbe6f2',fn:60,ff:420,top:'#3f6fb8',hor:'#cfe2f4',sunCol:'#fff4dc',cloudA:'#ffffff',cloudB:'#c9d6e6',tint:'#6a7ab0',rim:'#ffffff'});ENV.present.ff=66;ENV.present.fog='#0e1420';
  POST_SETUP_PLACEHOLDER
  setLoad(.05,'Pintando la cordillera…');
  RIDGES.present=buildRidges('present');RIDGES.past=buildRidges('past');RIDGES.dawn=buildRidges('dawn');scene.add(RIDGES.present,RIDGES.past,RIDGES.dawn);
  initCols();
  scene.add(buildRiver(RIO,RW,1));
  setLoad(.1,'Cavando la garganta del río Cuevas…');await new Promise(r=>setTimeout(r,0));
  const ter=terrainPair();G.P.add(ter.present);G.H.add(ter.past);
  G.P.add(buildTrack('present'));G.H.add(buildTrack('past'));
  scene.add(buildRocks(520,55));
  setLoad(.18,'Pintando el puente de azufre…');await new Promise(r=>setTimeout(r,0));
  VEG.present=new THREE.Group();VEG.past=new THREE.Group();
  for(const e of['present','past']){VEG[e].add(buildGrass(e,14000,e==='present'?71:72),buildBushes(e,500,e==='present'?91:92));scene.add(VEG[e])}
  EXTRA.present=buildPresentExtras();scene.add(EXTRA.present);
  scene.add(G.H,G.P);buildPortal();scene.add(buildSnowfall());buildAlud();buildMound();
  initSmoke();
  PAGEPROPS=buildPageProps();
  MOTES=buildMotes();scene.add(MOTES);
  setEra();
  requestAnimationFrame(loop);
  setLoad(.25,'Levantando el hotel y la capilla…');
  try{const g=await loadGLB('PUENTEDELINCA','puentedelinca_model.js');setupPI(g)}catch(err){console.error(err);setLoad(.3,'No se pudo cargar Puente del Inca. Recargá la página.');return}
  setLoad(.4,'Trayendo el tren y al Futre…');
  try{const g=await loadGLB('GUIDO','guido_model.js');setupGuidoParts(g);setEra()}catch(err){console.error(err);setLoad(.45,'No se pudo cargar el tren. Recargá la página.');return}
  setLoad(.6,'Llamando a la gente de 1965…');
  await loadCharacters();
  setLoad(1,'Listo');layout();
  $('#loading').hidden=true;$('#title').hidden=false;mode='title';
  setTimeout(()=>$('#start').focus(),60)}
boot().catch(err=>{console.error(err);$('#app').insertAdjacentHTML('beforeend','<div id="err">Este dispositivo no pudo iniciar el modo 3D ('+String(err.message||err).slice(0,90)+').</div>')});
window.__G={S,TR,FS,say,travel,goal,act,K,D,start,endIntro,setEra,HOT_L,PAGES,readPage,closePage,openBook,closeBook,catchPlayer,prayAct,HIDES,hideIn,unhide,RAD,applyEnv,groundY,H,NPCS,NPC,POOL,CAP,CAP_DOOR,ROSA_P,HOT,ARRIVE,talkRosa,get mode(){return mode},set mode(v){mode=v}};
