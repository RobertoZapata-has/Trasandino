/* ================= boot ================= */
async function boot(){
  ENV.past.ff=420;ENV.past.fn=60;ENV.present.ff=72;
  POST_SETUP_PLACEHOLDER
  setLoad(.05,'Pintando la cordillera…');
  RIDGES.present=buildRidges('present');RIDGES.past=buildRidges('past');RIDGES.dawn=buildRidges('dawn');scene.add(RIDGES.present,RIDGES.past,RIDGES.dawn);
  initCols();
  scene.add(buildAcequia());
  setLoad(.1,'Aplanando el valle…');await new Promise(r=>setTimeout(r,0));
  const ter=terrainPair();G.P.add(ter.present);G.H.add(ter.past);
  G.P.add(buildTrack('present'));G.H.add(buildTrack('past'));
  scene.add(buildRocks(420,55));
  setLoad(.18,'Plantando álamos…');await new Promise(r=>setTimeout(r,0));
  VEG.present=new THREE.Group();VEG.past=new THREE.Group();const AP=alamoPoints();
  for(const e of['present','past']){VEG[e].add(buildGrass(e,42000,e==='present'?71:72),buildBushes(e,1100,e==='present'?91:92),buildAlamos(e,AP,e==='present'?33:34));scene.add(VEG[e])}
  EXTRA.present=buildPresentExtras();scene.add(EXTRA.present);
  scene.add(G.H,G.P);buildPortal();
  initSmoke();
  PAGEPROPS=buildPageProps();
  MOTES=buildMotes();scene.add(MOTES);
  setEra();
  requestAnimationFrame(loop);
  setLoad(.25,'Levantando la estación y las Bóvedas…');
  try{const g=await loadGLB('USPALLATA','uspallata_model.js');setupUspa(g)}catch(err){console.error(err);setLoad(.3,'No se pudo cargar Uspallata. Recargá la página.');return}
  setLoad(.4,'Trayendo el tren y al Futre…');
  try{const g=await loadGLB('GUIDO','guido_model.js');setupGuidoParts(g);setEra()}catch(err){console.error(err);setLoad(.45,'No se pudo cargar el tren. Recargá la página.');return}
  setLoad(.6,'Llamando a la gente de 1943…');
  await loadCharacters();
  setLoad(1,'Listo');layout();
  $('#loading').hidden=true;$('#title').hidden=false;mode='title';
  setTimeout(()=>$('#start').focus(),60)}
boot().catch(err=>{console.error(err);$('#app').insertAdjacentHTML('beforeend','<div id="err">Este dispositivo no pudo iniciar el modo 3D ('+String(err.message||err).slice(0,90)+').</div>')});
window.__G={S,TR,FS,say,travel,goal,act,K,D,start,endIntro,setEra,HOT,PAGES,readPage,closePage,openBook,closeBook,catchPlayer,prayAct,HIDES,hideIn,unhide,RAD,applyEnv,groundY,H,NPCS,NPC,CMP,WHIT,listen,takeSaco,warnWhitley,writeName,dawnPresent,LISTEN,SACO_P,NN,BOL,get mode(){return mode},set mode(v){mode=v}};
