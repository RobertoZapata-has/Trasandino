/* ================= story ================= */
const SW=(lx,lz)=>toWorld(STATION[0],STATION[1],STATION_A,lx,lz),AW=(lx,lz)=>toWorld(HALT[0],HALT[1],HALT_A,lx,lz),TW=(lx,lz)=>toWorld(TOWER[0],TOWER[1],TOWER_A,lx,lz),BW=(lx,lz)=>toWorld(BANOS[0],BANOS[1],HOT_A,lx,lz);
const PAGES=[
 {id:0,p:SW(5.2,-6),y:.47,where:'Andén de la estación',tag:'LIBRO DE HUÉSPEDES',t:'GRAN HOTEL CACHEUTA · ENERO DE 1934\nHab. 9 · Familia Ortiz, de San Juan\nHab. 14 · A. Whitley, pagador del F.C. Trasandino\nHab. 21 · Dr. Lemos y señora\n"Baños a las 11 y a las 17. Se ruega puntualidad."'},
 {id:1,p:[33.5,100.8],y:.15,where:'Junto a la vía',tag:'CARTA SIN TERMINAR',t:'Cacheuta, 9 de enero.\nQuerida mamá: hace tres días que llueve en la cordillera. Acá abajo hay sol, pero el río viene marrón y hace un ruido que no me gusta.\nEl señor Whitley dice que me preocupo por nada.\nRosa'},
 {id:2,p:AW(-7,.6),y:.47,where:'Apeadero de las termas',tag:'FOLLETO DEL HOTEL',t:'TERMAS DE CACHEUTA\nAguas a 47 grados, buenas para el reuma y los nervios.\nEl tren lo deja en la puerta: apeadero propio, escalera al hotel y ascensor para el equipaje en la torre.'},
 {id:3,p:HW(-12,-16),y:-4.98,where:'Terraza del hotel',tag:'LIBRETA DE WHITLEY',t:'10 de enero de 1934.\nDejé el maletín de la paga en los baños, con la toalla. Rosa me lo va a traer.\nEl tren de las dos sale puntual. Siempre sale puntual.'},
 {id:4,p:BW(-2,7.5),y:-6.98,where:'Piletas termales',tag:'RECORTE DE DIARIO',t:'11 de enero de 1934.\nUN ALUVIÓN ARRASÓ LAS TERMAS DE CACHEUTA\nEl agua bajó de la cordillera de golpe y se llevó el Gran Hotel. De pie quedó solamente la torre del ascensor.'}];
const PILLS=[{id:0,p:SW(6.4,7.5)},{id:1,p:AW(8,.5)}];
const SPAWN={x:SW(5.5,-9)[0],z:SW(5.5,-9)[1],yaw:yawFor(0.215,0.977)};
const ARRIVE={x:BW(0,6)[0],z:BW(0,6)[1],yaw:yawFor(-0.737,0.675)};
const BAG_P=BW(2.5,1.5);
function objective(){
  if(S.done)return{t:'Seguí recorriendo Cacheuta',p:null};
  if(isPast()){
    if(S.flood)return{t:'¡Subí al apeadero y tomá el tren!',p:AW(0,0)};
    if(!S.metRosa)return{t:'Recorré el Gran Hotel. Hay una mucama en la terraza',p:NPCS.rosa.p};
    if(!S.gotBag)return{t:'Buscá el maletín de Whitley en los baños',p:BANOS};
    return{t:'Llevale el maletín a Whitley, al apeadero',p:AW(0,0)}}
  if(S.pages.size<5){if(S.pages.size===0&&!FS.awake)return{t:'Caminá por la vía hasta las termas',p:[33,101]};return{t:'Juntá las hojas de las termas ('+S.pages.size+' de 5)',p:null}}
  return{t:'El agua de las piletas brilla. Tocala',p:TERMAS}}
function goal(){const o=objective();const el=$('#goal');if(el.textContent!==o.t){el.textContent=o.t;el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')}
  $('#era').textContent=isPast()?'CACHEUTA · 10 DE ENERO DE 1934':dawn?'CACHEUTA · HOY · AMANECER':'CACHEUTA · HOY · NOCHE';
  $('#app').classList.toggle('era-past',isPast());$('#app').classList.toggle('past',isPast());
  $('#pagesN').textContent=S.pages.size+' de 5';$('#beads').textContent='●'.repeat(S.rezos)+'○'.repeat(Math.max(0,3-S.rezos))}

/* ---- 1934: the people ---- */
function talkRosa(){if(S.flood){say([{w:'Rosa',t:'¡Corra! ¡Por la escalera, al tren!'}]);return}
  if(!S.metRosa){S.metRosa=true;say([{w:'Rosa',t:'Buenas tardes, señor. ¿Recién llega? No lo vi bajar del tren.'},{w:'Rosa',t:'Rosa, para servirle. Limpio las habitaciones y atiendo la terraza.'},
    {w:'Rosa',t:'¿Escucha el río? Hace tres días que llueve en la cordillera. Mi abuelo decía que cuando el río cambia de voz, hay que subir.'},
    {w:'Rosa',t:'Le pido un favor. El señor Whitley, el pagador, se olvidó el maletín en los baños, con la toalla. Está en el apeadero esperando el tren de las dos.'},
    {w:'Rosa',t:'¿Se lo busca? Yo no puedo dejar la terraza.'}],goal);return}
  S.rN++;say([{w:'Rosa',t:['Los baños están abajo, al lado del río. La puerta mira para acá.','El agua de las termas sale a 47 grados. Dicen que cura todo, menos el apuro.','Mire el río… ¿no está más alto que a la mañana?'][(S.rN-1)%3]}])}
function talkCon(){if(S.flood){say([{w:'El conserje',t:'¡Arriba, todos arriba! ¡Por la escalera!'}]);return}
  S.cN++;say([[{w:'El conserje',t:'Bienvenido al Gran Hotel Cacheuta. Lo atendería mejor si tuviera reserva, pero usted no tiene cara de tener reserva.'},{w:'El conserje',t:'Si viene por el tren, la escalera sube al apeadero. Las valijas suben por la torre, en el ascensor.'}],
    [{w:'El conserje',t:'El río viene color chocolate. En el 20 pasó algo parecido y no fue nada.'}],[{w:'El conserje',t:'El señor Whitley paga puntual a las cuadrillas, pero se olvida todo. El sombrero, el paraguas, el maletín…'}]][(S.cN-1)%3])}
function talkRam(){if(S.flood){say([{w:'Ramiro',t:'¡El ascensor no anda! ¡Suba por la escalera, rápido!'}]);return}
  S.mN++;say([[{w:'Ramiro',t:'Ramiro, el del ascensor. Subo y bajo valijas todo el día. Treinta metros de torre, la más alta del valle.'},{w:'Ramiro',t:'Desde arriba se ve el río hasta la curva. Hoy viene feo.'}],
    [{w:'Ramiro',t:'Esta torre es de piedra y cal. Esa no se la lleva nadie.'}]][(S.mN-1)%2])}
function talkWhitley(){
  if(S.flood){boardTrain();return}
  if(!S.metW){S.metW=true;say([{w:'El pagador',t:'Arthur Whitley, pagador del Ferrocarril Trasandino. Buenas tardes.'},{w:'Whitley',t:'Traigo la paga de las cuadrillas. Mendoza, Cacheuta, Potrerillos, Guido… estación por estación.'},
    {w:'Whitley',t:S.gotBag?'¡Ese es mi maletín! Muchacho, me salvó el mes.':'Y para colmo me olvidé el maletín en los baños. Rosa me lo iba a traer… ¿lo vio?'}],()=>{if(S.gotBag)giveBag()});return}
  if(S.gotBag&&!S.gaveBag){giveBag();return}
  S.wN++;say([{w:'Whitley',t:['El tren sale a las dos. Puntual, como la paga.','Mi galera es de Londres. Este viento me la quiere robar todos los meses.','¿Escucha ese ruido? Debe ser el río. O el estómago del maquinista.'][(S.wN-1)%3]}])}
function giveBag(){S.gaveBag=true;if(PAG&&PAG.bag)PAG.bag.visible=true;say([{w:'Whitley',t:'Gracias. Acá adentro va la paga de cuatro cuadrillas. Le debo una, y no me olvido de las caras.'}],goal)}
function takeBag(){S.gotBag=true;AU.paper();toast('MALETÍN DE WHITLEY',2.4);goal();
  setTimeout(()=>{say(['Pedro sale de los baños con el maletín bajo el brazo.','Entonces el río deja de sonar. Un segundo de silencio.','Y después, desde arriba del cañón, un trueno que no termina nunca.'],startFlood)},400)}

/* ---- the flood (10 de enero de 1934) ---- */
const FLOOD_T=58;
function floodLevel(t){return WATER_Y+7.6*Math.pow(Math.min(1,t/FLOOD_T),1.3)}
function startFlood(){S.flood={t:0,front:0,hit:false};AU.sting();AU.roar();toast('¡ALUVIÓN!',3);subtitle('Rosa: ¡El río! ¡Viene el aluvión! ¡Todos arriba!',3.4);goal();
  if(NPC.rosa)play(NPC.rosa,'surprised');if(NPC.con)play(NPC.con,'surprised');if(NPC.ram)play(NPC.ram,'surprised')}
const S_HOTEL=polyInfo(RIVER,...HW(0,-44)).s;
function updFlood(dt){const F_=S.flood;if(!F_)return;if(mode==='play')F_.t+=dt;const lv=floodLevel(F_.t);RIVERMESH.position.y=lv;WATER.uniforms.uFlood.value=Math.min(1,F_.t/6);
  // the mud front comes down the canyon (from the south) and passes the hotel at ~30 s
  const sF=RLEN+40-(RLEN+40-S_HOTEL)*(F_.t/30);const f=riverFrame(sF);FRONT.visible=sF>-80;FRONT.position.set(f.x,lv-.5,f.z);FRONT.rotation.y=Math.atan2(-f.dz,f.dx);FRONT.scale.y=3+lv-WATER_Y;
  for(const b of FRONT.children)if(b.userData.ph!==undefined){b.position.y=1+Math.sin(T*3+b.userData.ph)*.3;b.rotation.x+=dt*(1+b.userData.ph*.2)}
  const df=Math.hypot(S.x-f.x,S.z-f.z);F_.shake=Math.max(0,1-df/90)*.6+.15;
  AU.flood=Math.max(.25,1-df/150);
  if(mode==='play'&&!F_.hit&&lv>groundY(S.x,S.z)+.55){F_.hit=true;floodFail()}}
function floodFail(){mode='caught2';unlockPointer();AU.scream();fadeTo('El agua arrastra a Pedro…',()=>{
  S.flood={t:0,front:0,hit:false};S.x=ARRIVE.x;S.z=ARRIVE.z;S.yaw=ARRIVE.yaw;S.pitch=0;RIVERMESH.position.y=WATER_Y;mode='play';
  say(['Pedro abre los ojos frente a los baños. El maletín sigue bajo su brazo.','El trueno vuelve a empezar. Esta vez sabe para dónde correr.'],goal)})}
function boardTrain(){if(!S.flood){say([{t:'El tren a Mendoza sale a las dos. Todavía falta.'}]);return}
  if(S.gotBag&&!S.gaveBag){S.gaveBag=true;if(PAG&&PAG.bag)PAG.bag.visible=true;subtitle('Whitley: ¡Mi maletín! ¡Suba, suba!',2.6)}else subtitle('Whitley: ¡Suba! ¡Arranca!',2.4);
  startRide()}

/* ---- the present: the thermal water is the portal ---- */
let TRANS=null;
function travel(){if(TRANS)return;TRANS={t:0,dur:2.8,to:'past',swapped:false};mode='trans';AU.ripple();$('#prompt').hidden=true}
function endTravel(){TRANS=null;mode='play';S.visited=true;S.x=ARRIVE.x;S.z=ARRIVE.z;S.yaw=ARRIVE.yaw;S.pitch=0;goal();
  say(['10 de enero de 1934. Hace calor y hay olor a azufre.','En la terraza del hotel, la gente toma el té. En la cordillera, el cielo está negro.'])}
function poolAct(){
  if(S.pages.size<5){const first=!S.seenPool;S.seenPool=true;goal();say(first?['Tres piletas de piedra. El agua está caliente y sale vapor.','Por un segundo, en el fondo, te pareció ver luz de día. Ahora no.']:['El agua humea, oscura. Algo no la deja brillar.']);return}
  say(['El agua brilla. No refleja la noche: refleja una tarde de sol, y una terraza llena de gente.',{t:'¿Metés la mano en el agua?',c:[{l:'Tocar el agua',f:travel},{l:'Todavía no'}]}])}
let dawn=0;
function readPage(pg){S.pages.add(pg.id);AU.paper();$('#pageTag').textContent=pg.tag+' · HOJA '+(pg.id+1)+' DE 5';$('#pageTxt').textContent=pg.t;$('#page').hidden=false;mode='page';unlockPointer();
  if(!FS.awake){FS.awake=true;FS.state='hidden';FS.t=7}goal();setTimeout(()=>$('#closePage').focus(),50)}
function closePage(){$('#page').hidden=true;mode='play';const n=S.pages.size;
  if(n===1)setTimeout(()=>{subtitle('¿Dónde está mi plata?',3);AU.whisper()},900);
  if(n===5){toast('EL AGUA DE LAS TERMAS BRILLA',3);AU.ripple();if(POOLW)POOLW.traverse(c=>{if(c.isMesh)c.material.uniforms.uK.value=1})}
  goal()}
function closeLetter(){$('#letter').hidden=true;mode='play'}
const HOT=[
 {p:toWorld(BRIDGE[0],BRIDGE[1],BRIDGE_A,-29,0),r:5,l:'Mirar',a:()=>say(isPast()?['El puente colgante, recién pintado. Lo cruzan los que van a pescar al otro lado.']:['El puente colgante de Cacheuta. Las tablas crujen con el viento.','Abajo, el río Mendoza. De noche se lo oye más de lo que se lo ve.'])},
 {p:SW(4.4,5.5),r:2.4,l:'Mirar',a:()=>say(isPast()?['La estación del pueblo. El tren sigue un kilómetro más, hasta el apeadero de las termas.']:['La estación de Cacheuta. Hoy es un restaurante con un museíto ferroviario.','A esta hora está cerrado. Por la ventana se ven fotos viejas del hotel.'])},
 {p:TW(0,-3.2),r:3,l:'Mirar',a:()=>say(isPast()?['La torre del ascensor. Por adentro suben las valijas desde el hotel hasta el andén.']:['La torre del ascensor de equipajes.','Del aluvión del 34 fue lo único que quedó en pie. Las piedras todavía tienen la marca del barro.'])},
 {p:TW(0,3.4),r:2.6,l:'Mirar',when:()=>isPast(),a:()=>say(['Abajo de la torre, la puerta del ascensor. Huele a aceite y a cuero de valija.'])},
 {p:HW(0,-13),r:6,l:'Mirar',when:()=>!isPast(),a:()=>say(['Un zócalo de piedra, pedazos de pared, una baranda rota.','Acá estaba la terraza del Gran Hotel. Dicen que se servía el té mirando el río.'])},
 {p:toWorld(MODERN[0],MODERN[1],HOT_A,0,-6),r:4,l:'Mirar',when:()=>!isPast(),a:()=>say(['Un hotel chico, construido en 1986 entre las ruinas.','Las ventanas están oscuras. Nadie se asoma.'])},
 {p:TERMAS,r:6,l:'Asomarse',when:()=>!isPast(),a:poolAct},
 {p:BW(0,4.8),r:2.2,l:()=>S.gotBag?'Mirar':'Buscar el maletín',when:()=>isPast()&&!S.flood,a:()=>{if(!S.gotBag){if(!S.metRosa){say(['Los baños termales. Adentro, una pileta humeante y bancos de mármol.','Sobre un banco hay un maletín de cuero con una toalla encima.']);S.sawBag=true;return}
    say(['Adentro, el vapor no deja ver. Sobre un banco de mármol, una toalla doblada y un maletín de cuero.','Tiene una chapita: A. W. · F.C.T.'],takeBag);return}say(['La pileta humea. Afuera, el río suena distinto.'])}},
 {p:NPCS.rosa.p,r:1.8,l:'Hablar',when:()=>isPast(),a:talkRosa},
 {p:NPCS.con.p,r:1.8,l:'Hablar',when:()=>isPast(),a:talkCon},
 {p:NPCS.ram.p,r:1.8,l:'Hablar',when:()=>isPast(),a:talkRam},
 {p:WHIT.p,r:1.9,l:()=>S.flood?'¡Subir al tren!':'Hablar',when:()=>isPast(),a:talkWhitley},
 {p:AW(0,-1.4),r:3.4,l:'Subir al tren',when:()=>isPast()&&S.flood,a:boardTrain},
 {p:HW(30,-34),r:8,l:'Mirar',a:()=>say(isPast()?['El río Mendoza. Viene marrón y crecido, con ramas y espuma.']:['El río Mendoza, negro y rápido.','En 1934 bajó una ola de barro desde la cordillera. Nadie la vio venir.'])},
];
const isHotIn=()=>true;
function curHot(){if(S.hiding)return{l:'Salir del escondite',a:unhide};let best=null,bs=-1;const fx=-Math.sin(S.yaw),fz=-Math.cos(S.yaw);
  const cands=HOT.filter(h=>!h.when||h.when());
  if(!isPast()){for(const pg of PAGES)if(!S.pages.has(pg.id))cands.push({p:pg.p,r:1.6,l:'Agarrar la hoja',a:()=>readPage(pg)});
    if(!S.done)for(const hd of HIDES)cands.push({p:hd.p,r:1.7,l:hd.l,a:()=>hideIn(hd)});
    for(const pl of PILLS)if(!S.pills.has(pl.id))cands.push({p:pl.p,r:1.5,l:'Agarrar pilas',a:()=>{S.pills.add(pl.id);S.bat=1;AU.click();toast('PILAS NUEVAS PARA LA LINTERNA')}})}
  for(const h of cands){const dx=h.p[0]-S.x,dz=h.p[1]-S.z;const d=Math.hypot(dx,dz);if(d>h.r)continue;const fac=d<.6?1:(dx*fx+dz*fz)/d;if(fac<.35)continue;const sc=fac-d/h.r*.5;if(sc>bs){bs=sc;best=h}}return best}
