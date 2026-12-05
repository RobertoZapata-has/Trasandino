/* ================= boot ================= */
async function boot(){
  ENV.past=Object.assign({},ENV.past,{sun:'#ffd8a0',sunI:0,sky:'#ffcf9a',gnd:'#4a3a2a',hemiI:.55,fog:'#3a2c1e',fn:8,ff:70});ENV.present.ff=64;ENV.present.fog='#0e1420';
  POST_SETUP_PLACEHOLDER
  setLoad(.05,'Pintando la cordillera…');
  RIDGES.present=buildRidges('present');RIDGES.past=buildRidges('past');RIDGES.dawn=buildRidges('dawn');scene.add(RIDGES.present,RIDGES.past,RIDGES.dawn);
  initCols();
  
  setLoad(.1,'Tapando la cordillera de nieve…');await new Promise(r=>setTimeout(r,0));
  const ter=terrainPair();G.P.add(ter.present);G.H.add(ter.past);
  G.P.add(buildTrack('present'));G.H.add(buildTrack('past'));
  scene.add(buildRocks(520,55));
  setLoad(.18,'Abriendo el túnel de la cumbre…');await new Promise(r=>setTimeout(r,0));
  VEG.present=new THREE.Group();VEG.past=new THREE.Group();
  for(const e of['present','past']){VEG[e].add(buildGrass(e,14000,e==='present'?71:72),buildBushes(e,500,e==='present'?91:92));scene.add(VEG[e])}
  EXTRA.present=buildPresentExtras();scene.add(EXTRA.present);
  scene.add(G.H,G.P);scene.add(buildSnowfall());buildTunnel();build1910();
  initSmoke();
  PAGEPROPS=buildPageProps();
  MOTES=buildMotes();scene.add(MOTES);
  setEra();
  requestAnimationFrame(loop);
  setLoad(.25,'Levantando la estación y la boca del túnel…');
  try{const g=await loadGLB('LASCUEVAS','lascuevas_model.js');setupLC(g)}catch(err){console.error(err);setLoad(.3,'No se pudo cargar Las Cuevas. Recargá la página.');return}
  setLoad(.4,'Trayendo el tren y al Futre…');
  try{const g=await loadGLB('GUIDO','guido_model.js');setupGuidoParts(g);setEra()}catch(err){console.error(err);setLoad(.45,'No se pudo cargar el tren. Recargá la página.');return}
  setLoad(.6,'Esperando el último tren…');
  await loadCharacters();
  setLoad(1,'Listo');layout();
  $('#loading').hidden=true;$('#title').hidden=false;mode='title';
  setTimeout(()=>$('#start').focus(),60)}
boot().catch(err=>{console.error(err);$('#app').insertAdjacentHTML('beforeend','<div id="err">Este dispositivo no pudo iniciar el modo 3D ('+String(err.message||err).slice(0,90)+').</div>')});
window.__G={S,TR,GT,FS,say,goal,act,K,D,start,endIntro,setEra,HOT_L,PAGES,readPage,closePage,openBook,closeBook,HIDES,hideIn,unhide,applyEnv,groundY,H,LAST_CAR,LIMITE,REFUGIOS,YW_P,ghostArrive,board,enterTunnel,cross1910,talkYoung,wakeUp,get mode(){return mode},set mode(v){mode=v}};
