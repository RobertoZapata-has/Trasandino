/* ================= boot ================= */
async function boot(){
  ENV.past=Object.assign({},ENV.past,{sunDir:[-.5,.55,-.3],sun:'#eef0f4',sunI:.85,sky:'#d8dfe8',gnd:'#8a8e96',hemiI:.75,fog:'#c9d0da',fn:18,ff:150,top:'#7f8fa6',hor:'#d9dee6',sunCol:'#f2f4f8',cloudA:'#e8ecf2',cloudB:'#a9b2c0',tint:'#7a86a8',rim:'#ffffff'});ENV.present.ff=64;ENV.present.fog='#0e1420';
  POST_SETUP_PLACEHOLDER
  setLoad(.05,'Pintando la cordillera…');
  RIDGES.present=buildRidges('present');RIDGES.past=buildRidges('past');RIDGES.dawn=buildRidges('dawn');scene.add(RIDGES.present,RIDGES.past,RIDGES.dawn);
  initCols();
  scene.add(buildRiver(RIO,RW,1),buildRiver(RIO_V,RW*.8,2));
  setLoad(.1,'Tapando todo de nieve…');await new Promise(r=>setTimeout(r,0));
  const ter=terrainPair();G.P.add(ter.present);G.H.add(ter.past);
  G.P.add(buildTrack('present'));G.H.add(buildTrack('past'));
  scene.add(buildRocks(520,55));
  setLoad(.18,'Abriendo el cobertizo…');await new Promise(r=>setTimeout(r,0));
  VEG.present=new THREE.Group();VEG.past=new THREE.Group();
  for(const e of['present','past']){VEG[e].add(buildGrass(e,14000,e==='present'?71:72),buildBushes(e,500,e==='present'?91:92));scene.add(VEG[e])}
  EXTRA.present=buildPresentExtras();scene.add(EXTRA.present);
  scene.add(G.H,G.P);buildPortal();scene.add(buildSnowfall());buildPlow();buildEmber();
  initSmoke();
  PAGEPROPS=buildPageProps();
  MOTES=buildMotes();scene.add(MOTES);
  setEra();
  requestAnimationFrame(loop);
  setLoad(.25,'Levantando la estación y la aduana…');
  try{const g=await loadGLB('PUNTAVACAS','puntavacas_model.js');setupPV(g)}catch(err){console.error(err);setLoad(.3,'No se pudo cargar Punta de Vacas. Recargá la página.');return}
  setLoad(.4,'Trayendo el tren y al Futre…');
  try{const g=await loadGLB('GUIDO','guido_model.js');setupGuidoParts(g);setEra()}catch(err){console.error(err);setLoad(.45,'No se pudo cargar el tren. Recargá la página.');return}
  setLoad(.6,'Llamando a la gente de 1944…');
  await loadCharacters();
  setLoad(1,'Listo');layout();
  $('#loading').hidden=true;$('#title').hidden=false;mode='title';
  setTimeout(()=>$('#start').focus(),60)}
boot().catch(err=>{console.error(err);$('#app').insertAdjacentHTML('beforeend','<div id="err">Este dispositivo no pudo iniciar el modo 3D ('+String(err.message||err).slice(0,90)+').</div>')});
window.__G={S,TR,FS,say,travel,goal,act,K,D,start,endIntro,setEra,HOT,PAGES,readPage,closePage,openBook,closeBook,catchPlayer,prayAct,HIDES,hideIn,unhide,RAD,applyEnv,groundY,H,NPCS,NPC,REM,COB,ADU,SARG_P,MARD_SPOT,dawnPresent,lookCobertizo,get mode(){return mode},set mode(v){mode=v}};
