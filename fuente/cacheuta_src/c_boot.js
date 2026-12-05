/* ================= boot ================= */
async function boot(){
  ENV.past.ff=380;ENV.past.fn=50;ENV.present.ff=70;
  POST_SETUP_PLACEHOLDER
  setLoad(.05,'Pintando la cordillera…');
  RIDGES.present=buildRidges('present');RIDGES.past=buildRidges('past');RIDGES.dawn=buildRidges('dawn');scene.add(RIDGES.present,RIDGES.past,RIDGES.dawn);
  initCols();
  scene.add(buildRiver());FRONT=buildFront();scene.add(FRONT);
  setLoad(.1,'Cavando el cañón…');await new Promise(r=>setTimeout(r,0));
  const ter=terrainPair();G.P.add(ter.present);G.H.add(ter.past);
  G.P.add(buildTrack('present'));G.H.add(buildTrack('past'));
  scene.add(buildRocks(380,55));
  setLoad(.18,'Sembrando jarilla…');await new Promise(r=>setTimeout(r,0));
  VEG.present=new THREE.Group();VEG.past=new THREE.Group();const TP=treePoints();
  for(const e of['present','past']){VEG[e].add(buildGrass(e,46000,e==='present'?71:72),buildBushes(e,1300,e==='present'?91:92),buildTrees(e,TP,e==='present'?33:34,e==='past'?11:9));scene.add(VEG[e])}
  EXTRA.present=buildPresentExtras();scene.add(EXTRA.present);
  scene.add(G.H,G.P);
  initSmoke();
  PAGEPROPS=buildPageProps();BAGPROP=buildBagProp();
  MOTES=buildMotes();scene.add(MOTES);
  setEra();
  requestAnimationFrame(loop);
  setLoad(.25,'Levantando el hotel y la torre…');
  try{const g=await loadGLB('CACHEUTA','cacheuta_model.js');setupCacheuta(g)}catch(err){console.error(err);setLoad(.3,'No se pudo cargar Cacheuta. Recargá la página.');return}
  setLoad(.4,'Trayendo el tren y al Futre…');
  try{const g=await loadGLB('GUIDO','guido_model.js');setupGuidoParts(g);setEra()}catch(err){console.error(err);setLoad(.45,'No se pudo cargar el tren. Recargá la página.');return}
  setLoad(.6,'Llamando a la gente de 1934…');
  await loadCharacters();
  setLoad(1,'Listo');layout();
  $('#loading').hidden=true;$('#title').hidden=false;mode='title';
  setTimeout(()=>$('#start').focus(),60)}
boot().catch(err=>{console.error(err);$('#app').insertAdjacentHTML('beforeend','<div id="err">Este dispositivo no pudo iniciar el modo 3D ('+String(err.message||err).slice(0,90)+').</div>')});
window.__G={S,TR,FS,say,travel,goal,act,K,D,start,endIntro,setEra,HOT,PAGES,readPage,closePage,startRide,openBook,closeBook,catchPlayer,prayAct,HIDES,hideIn,unhide,RAD,applyEnv,startFlood,takeBag,boardTrain,groundY,H,NPCS,TERMAS,BANOS,WHIT,HALT,get mode(){return mode},set mode(v){mode=v}};
