/* ================= story ================= */
const PAGES=[
 {id:0,p:[3.2,3.4],where:'Andén de la estación',tag:'CARTEL DE LA ESTACIÓN',t:'F.C. TRASANDINO · PUENTE DEL INCA\nLos pasajeros bajaban acá para los baños termales y el hotel.\nDesde 1984 no para ningún tren.'},
 {id:1,p:[-20,-31],where:'Arriba del puente',tag:'FOLLETO TURÍSTICO',t:'PUENTE DEL INCA\nUn puente de piedra que hizo el río, y que el agua termal pintó de amarillo y naranja.\nLo que se deja en el agua se cubre de minerales y parece de piedra.'},
 {id:2,p:[-4.6,-27.4],where:'En los baños, abajo',tag:'TARJETA DE LOS BAÑOS',t:'BAÑOS TERMALES · HOTEL PUENTE DEL INCA\nPiletas de agua caliente debajo del puente.\nCuando el hotel desapareció, los baños quedaron solos, con el agua todavía tibia.'},
 {id:3,p:[-6,30.6],where:'Ruinas del hotel',tag:'RECORTE DE DIARIO',t:'16 de agosto de 1965.\nUn alud que bajó del cerro destruyó el Hotel Termas de Puente del Inca. Quedaron en pie los baños y la capilla.\nMurieron tres personas. Esa misma noche, otro alud cayó sobre Las Cuevas.'},
 {id:4,p:[31.6,17.9],where:'Atrio de la capilla',tag:'ESTAMPITA',t:'Una estampita de la capilla. Atrás, con letra de mujer:\n"Gracias por el muchacho del rosario.\n15-8-1965. Rosa."'}];
const PILLS=[{id:0,p:[-6.5,2.4]},{id:1,p:[2.6,-14.4]}];
const SPAWN={x:GARITA[0],z:GARITA[1]+1.8,yaw:yawFor(-.3,1)};
const ARRIVE={x:-4.2,z:-27.4,yaw:yawFor(-1,0)};
const AVAL_T=58;
function objective(){
  if(S.done)return{t:'Seguí recorriendo Puente del Inca',p:null};
  if(isPast()){
    if(S.avalDone)return{t:'Quedate con Rosa en la capilla',p:null};
    if(S.aval)return{t:'¡Llevá a Rosa a la capilla, rápido!',p:CAP_DOOR};
    if(!S.metRosa)return{t:'Subí al hotel. La mucama está en la galería',p:ROSA_P};
    return{t:'Hablá con Rosa',p:ROSA_P}}
  if(S.pages.size<5){if(S.pages.size===0&&!FS.awake)return{t:'Cruzá el puente hasta la estación',p:[-20,-20]};return{t:'Juntá las hojas de Puente del Inca ('+S.pages.size+' de 5)',p:null}}
  return{t:'El agua de la pileta brilla. Bajá a los baños',p:POOL}}
function goal(){const o=objective();const el=$('#goal');if(el.textContent!==o.t){el.textContent=o.t;el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')}
  $('#era').textContent=isPast()?'PUENTE DEL INCA · 15 DE AGOSTO DE 1965':'PUENTE DEL INCA · HOY · NOCHE';
  $('#app').classList.toggle('era-past',isPast());$('#app').classList.toggle('past',isPast());
  $('#pagesN').textContent=S.pages.size+' de 5';$('#beads').textContent='●'.repeat(S.rezos)+'○'.repeat(Math.max(0,3-S.rezos))}

/* ---- 1965: la gente ---- */
function talkAurelio(){S.aN++;
  if(S.aval){say([{w:'Don Aurelio',t:'¡A la capilla! ¡Lejos del cerro!'}]);return}
  say(S.aN===1?[{w:'El jefe de estación',t:'Buenas tardes. Aurelio, jefe de estación. Hoy es domingo y no hay tren hasta la noche.'},{w:'Aurelio',t:'Nevó una semana entera y hoy salió el sol. El cerro está cargado. A mí no me gusta ese ruido que hace.'}]
    :[{w:'Aurelio',t:['Mire el Banderita, allá arriba. Esa nieve no se va a quedar quieta.','En el hotel están todos en la galería tomando sol. Como si nada.'][S.aN%2]}])}
function talkRosa(){
  if(S.avalDone){say([{w:'Rosa',t:'Quédese un ratito más, ¿sí? Todavía me tiemblan las manos.'}]);return}
  if(S.aval){say([{w:'Rosa',t:'¡Vamos, vamos! ¡Lo sigo!'}]);return}
  if(!S.metRosa){S.metRosa=true;say([{w:'La mucama',t:'Buenas tardes. ¿Busca habitación? Hoy está lleno: domingo de sol, después de tanta nevada.'},
    'La mujer se queda quieta, con el trapo en la mano. Lo mira como si viera un fantasma.',
    {w:'La mucama',t:'Usted… El muchacho de Cacheuta. El que le llevó el maletín al señor Whitley.'},
    {w:'Rosa',t:'Rosa. ¿Se acuerda? Treinta y un años, y usted con la misma cara. Yo ya tengo canas.'},
    {t:'¿Qué hacés?',c:[{l:'Mostrarle el rosario',f:reveal},{l:'Quedarte callado',f:()=>say([{w:'Rosa',t:'No me diga nada. Hay cosas que es mejor no entender.'}],reveal)}]}]);return}
  reveal()}
function reveal(){if(S.revealed){rumble();return}S.revealed=true;
  say(['Pedro saca el rosario de su abuela.','Rosa se lleva la mano al delantal y saca uno igual: las mismas cuentas, la misma medallita gastada.',
    {w:'Rosa',t:'Este me lo dio mi madre. No hay otro igual en el mundo. ¿De dónde lo sacó?'},
    'Pedro le dice la verdad: que era de su abuela. Que su abuela se llamaba Teresa.',
    {w:'Rosa',t:'Teresa es mi hija. Tiene veinte años y se casa en marzo.'},
    {w:'Rosa',t:'Entonces usted es… el nieto de mi Teresa.'}],rumble)}
function rumble(){AU.roar();subtitle('Arriba, en el cerro, algo se rompe. Un ruido como de tren, pero no hay tren.',3.6);
  setTimeout(()=>{say([{w:'Rosa',t:'¡El cerro! ¡Se viene el cerro!'},{w:'Rosa',t:'¿Adónde vamos? ¡Dígame adónde!'}],startAval)},1200)}
function startAval(){S.aval={t:0};S.escort=true;S.turned=false;toast('¡A LA CAPILLA!',2.6);goal();if(NPC.rosa)play(NPC.rosa,'surprised')}

/* ---- Rosa sigue a Pedro; a mitad de camino quiere volver por la foto de Teresa ---- */
function updEscort(dt){const ch=NPC.rosa;if(!ch||!isPast())return;const n=NPCS.rosa;
  if(!S.escort){if(S.avalDone)return;return}
  let tx=S.x,tz=S.z,stop=1.9,sp=3.1;
  if(S.turned==='back'){tx=HOT[0]+2;tz=HOT[1]-HD_/2-1;stop=.5;sp=2.4}
  if(S.turned==='freeze'){play(ch,'surprised');return}
  const dx=tx-n.p[0],dz=tz-n.p[1],d=Math.hypot(dx,dz);
  if(d>stop&&mode==='play'&&!D.cur){let nx=n.p[0]+dx/d*sp*Math.min(dt,.05),nz=n.p[1]+dz/d*sp*Math.min(dt,.05);[nx,nz]=collide(nx,nz,.3);n.p=[nx,nz];n.y=groundY(nx,nz);ch.root.position.set(nx,n.y,nz);
    const want=Math.atan2(dx,dz);ch.root.rotation.y+=angDiff(want,ch.root.rotation.y)*Math.min(1,dt*6);play(ch,'walk')}
  else{play(ch,'idle');const want=Math.atan2(S.x-n.p[0],S.z-n.p[1]);ch.root.rotation.y+=angDiff(want,ch.root.rotation.y)*Math.min(1,dt*4)}
  // la foto de Teresa
  if(!S.turned&&Math.hypot(n.p[0]-CAP_DOOR[0],n.p[1]-CAP_DOOR[1])<24&&S.aval&&S.aval.t>8){S.turned='back';subtitle('Rosa: ¡La foto de Teresa! ¡Está en mi pieza!',2.8);S.turnT=0}
  if(S.turned==='back'){S.turnT+=dt;if(S.turnT>2.2){S.turned='freeze';S.turnT=0;futreBlock()}}}
function futreBlock(){const n=NPCS.rosa;const hx=HOT[0]+2-n.p[0],hz=HOT[1]-HD_/2-1-n.p[1],hl=Math.hypot(hx,hz)||1;
  S.futrePast=true;FS.x=n.p[0]+hx/hl*3.2;FS.z=n.p[1]+hz/hl*3.2;if(FUT){FUT.g.visible=true;FUT.g.position.set(FS.x,groundY(FS.x,FS.z)+.05,FS.z);FUT.g.rotation.y=Math.atan2(n.p[0]-FS.x,n.p[1]-FS.z);FUT.hat.position.y=FUT.hatY+.24}
  AU.whisper();subtitle('Delante de Rosa, sobre la nieve, un señor de galera. Sin cabeza. Levanta una mano: por acá no.',3.6);
  setTimeout(()=>subtitle('Rosa: ¡Virgen santa…! Señor Whitley…',2.6),3600);
  setTimeout(()=>{S.futrePast=false;if(FUT)FUT.g.visible=false;S.turned='done'},6200)}
function updAval(dt){if(!S.aval||S.avalDone)return;const A=S.aval;if(mode==='play'&&!D.cur&&!A.cine)A.t+=dt;
  const el=$('#plowS');if(el){el.hidden=!!A.cine;$('#plow').firstChild.style.width=Math.round(Math.min(1,A.t/AVAL_T)*100)+'%';$('#plow').classList.toggle('low',A.t/AVAL_T>.75)}
  if(Math.random()<dt*(.4+A.t/AVAL_T*2))AU.noise(.6,90,.12+.2*A.t/AVAL_T);
  if(!A.cine){const inCap=S.x>CAP[0]-2.6&&S.x<CAP[0]+2.6&&S.z>CAP[1]-4.3&&S.z<CAP[1]+4.3;const rp=NPCS.rosa.p;const rosaIn=Math.hypot(rp[0]-CAP_DOOR[0],rp[1]-CAP_DOOR[1])<3.8||(rp[0]>CAP[0]-2.6&&rp[0]<CAP[0]+2.6&&rp[1]>CAP[1]-4.6&&rp[1]<CAP[1]+4.3);
    if(inCap&&rosaIn&&S.turned==='done'){A.cine='win';A.ct=0;winAval();return}
    if(A.t>=AVAL_T){A.cine='lose';A.ct=0;loseAval();return}}
  if(A.cine)A.ct+=dt;
  // el frente del alud baja del cerro
  if(ALUD&&A.cine){const k=Math.min(1,A.ct/5.5);const z=lerp(150,HOT[1]-HD_/2-4,k*k*(3-2*k)),x=HOT[0];ALUD.visible=true;ALUD.position.set(x,H(x,z)-1,z);
    const fade=Math.max(0,1-Math.max(0,A.ct-5.5)/2.5);for(const b of ALUD.children)if(b.userData.ph!==undefined){b.position.y=b.userData.y0*(b.userData.puff?1+.4*(A.ct-5.5>0?A.ct-5.5:0):1)+Math.abs(Math.sin(T*3+b.userData.ph))*1.4;b.rotation.x+=dt*2;b.scale.setScalar(b.userData.puff?1+Math.max(0,A.ct-4)*.25:Math.max(.05,fade))}
    if(Math.random()<dt*30)smoke(x-24+Math.random()*48,H(x,z)+3,z+Math.random()*4,1.4);
    if(k>.92&&!A.swapped){A.swapped=true;if(HOTEL)HOTEL.visible=false;if(HOTEL_C)HOTEL_C.visible=false;if(RUINA)RUINA.visible=true;if(MOUND)MOUND.visible=true;$('#fade').style.opacity=.8;setTimeout(()=>{$('#fade').style.opacity=0},600)}
    if(A.ct>8&&ALUD.visible){ALUD.visible=false}}}
function winAval(){say(['Pedro y Rosa entran a la capilla. Rosa se arrodilla detrás del último banco.','Desde el cerro baja un ruido como de cien trenes juntos.'],()=>{
  S.x=CAP_DOOR[0]-4.2;S.z=CAP_DOOR[1]-1.8;S.yaw=yawFor(-1,.62);S.pitch=.16;mode='cine';AU.roar();
  setTimeout(afterAval,8200)})}
function afterAval(){if(ALUD)ALUD.visible=false;mode='play';S.avalDone=true;S.escort=false;$('#plowS').hidden=true;goal();
  moveNPC('rosa',[CAP[0]-1,CAP[1]+1],PI,.15);
  say(['El ruido para. Después, un silencio que zumba en los oídos.','Por la puerta de la capilla, donde estaba el hotel, ahora hay una loma blanca. Humea.',
    {w:'Rosa',t:'El hotel… La foto de Teresa estaba ahí adentro.'},{w:'Rosa',t:'Si no era por usted, yo estaba ahí adentro también.'}],()=>{
    S.futrePast=true;FS.x=CAP_DOOR[0];FS.z=CAP_DOOR[1]-2.6;if(FUT){FUT.g.visible=true;FUT.g.position.set(FS.x,groundY(FS.x,FS.z)+.05,FS.z);FUT.g.rotation.y=Math.atan2(S.x-FS.x,S.z-FS.z);FUT.hat.position.y=FUT.hatY+.24}AU.whisper();
    setTimeout(()=>subtitle('En la puerta, contra el sol, el señor de la galera.',3),400);
    setTimeout(()=>subtitle('Ahora estamos a mano, muchacho.',3.6),3600);
    setTimeout(()=>{say([{w:'Rosa',t:'¿Lo vio? Era el señor Whitley. En Cacheuta siempre me dejaba propina, y se olvidaba todo.'},{w:'Rosa',t:'Esta vez no se olvidó.'}],()=>{S.futrePast=false;if(FUT)FUT.g.visible=false;setTimeout(ending,1400)})},7600)})}
function loseAval(){AU.roar();subtitle('La nieve baja del cerro como una pared.',3);
  setTimeout(()=>fadeTo('La nieve lo tapa todo. Pedro vuelve a escuchar el primer ruido del cerro.',resetAval),5600)}
function resetAval(){if(ALUD)ALUD.visible=false;if(HOTEL)HOTEL.visible=true;if(HOTEL_C)HOTEL_C.visible=true;if(RUINA)RUINA.visible=false;if(MOUND)MOUND.visible=false;
  S.aval={t:0};S.turned=false;S.escort=true;moveNPC('rosa',ROSA_P,PI,.3);S.x=ROSA_P[0]+1.2;S.z=ROSA_P[1]-1.8;S.yaw=yawFor(1,-.4);S.pitch=0;goal()}

/* ---- hoy: el agua de los baños es el portal ---- */
let TRANS=null;
function travel(){if(TRANS)return;TRANS={t:0,dur:2.8,to:'past',swapped:false};mode='trans';AU.ripple();$('#prompt').hidden=true}
function endTravel(){TRANS=null;mode='play';S.visited=true;S.x=ARRIVE.x;S.z=ARRIVE.z;S.yaw=ARRIVE.yaw;S.pitch=0;goal();if(RUINA)RUINA.visible=false;
  say(['15 de agosto de 1965. Domingo. Después de una semana de nevadas, salió el sol.','Arriba, en la galería del hotel, la gente toma sol. Los baños humean.'])}
function poolAct(){
  if(S.pages.size<5){const first=!S.seenPool;S.seenPool=true;goal();say(first?['La pileta de los baños. El agua sale tibia de la piedra y huele a azufre.','Por un segundo, en el fondo, te pareció ver un cielo azul. Ahora no.']:['El agua humea, oscura. Algo no la deja brillar.']);return}
  say(['El agua brilla. No refleja la noche: refleja un domingo de sol, un hotel lleno y una galería con mesas.',{t:'¿Metés las manos en el agua?',c:[{l:'Tocar el agua',f:travel},{l:'Todavía no'}]}])}
let dawn=0;
function readPage(pg){S.pages.add(pg.id);AU.paper();$('#pageTag').textContent=pg.tag+' · HOJA '+(pg.id+1)+' DE 5';$('#pageTxt').textContent=pg.t;$('#page').hidden=false;mode='page';unlockPointer();
  if(!FS.awake){FS.awake=true;FS.state='hidden';FS.t=7}goal();setTimeout(()=>$('#closePage').focus(),50)}
function closePage(){$('#page').hidden=true;mode='play';const n=S.pages.size;
  if(n===1)setTimeout(()=>{subtitle('Le debo una… y no me olvido de las caras…',3);AU.whisper()},900);
  if(n===5){toast('EL AGUA DE LOS BAÑOS BRILLA',3);AU.ripple();if(PORTAL)PORTAL.material.uniforms.uK.value=1}
  goal()}
function closeLetter(){$('#letter').hidden=true;mode='play'}
const HOT_L=[
 {p:[2,4.4],r:3,l:'Mirar',a:()=>say(isPast()?['La estación de Puente del Inca. Domingo: el tren no pasa hasta la noche.']:['La estación de Puente del Inca. Piedra, chapa y nieve. Sin trenes desde 1984.'])},
 {p:[-20,-22],r:3.2,l:'Mirar',a:()=>say(isPast()?['El puente del Inca, amarillo y naranja contra la nieve. Abajo, los baños humean.']:['El puente natural. De noche, la piedra parece de otro color. Abajo suena el río.'])},
 {p:[RAMP.a[0]-1,RAMP.a[1]],r:2.6,l:'Mirar',a:()=>say(['El sendero baja a los baños, pegado a la pared de la garganta. Resbala.'])},
 {p:POOL,r:2.2,l:'Asomarse',when:()=>!isPast(),a:poolAct},
 {p:POOL,r:2,l:'Mirar',when:()=>isPast(),a:()=>say(['La pileta de los baños, llena de agua caliente. Hoy no se baña nadie: están todos al sol, arriba.'])},
 {p:[HOT[0],HOT[1]-HD_/2-4],r:4,l:'Mirar',when:()=>!isPast(),a:()=>say(['Las ruinas del Hotel Termas. Cimientos, pedazos de pared, una chimenea sola.','El cerro, atrás, parece tranquilo. Parece.'])},
 {p:[CAP_DOOR[0],CAP_DOOR[1]-.6],r:2.4,l:'Mirar',when:()=>isPast()&&!S.aval,a:()=>say(isPast()?['La capilla, de piedra, con su campana. Un poco apartada del hotel.']:['La capilla. El alud de 1965 pasó al lado y la dejó en pie.'])},
 {p:[0,-15.5],r:3,l:'Mirar',when:()=>!isPast(),a:()=>say(['Los puestos de artesanías, cerrados. Botas, botellas y muñecos petrificados en el agua del puente.'])},
 {p:[GARITA[0],GARITA[1]+.4],r:2.6,l:'Mirar',when:()=>!isPast(),a:()=>say(['La parada del micro sobre la Ruta 7. El último ya pasó.'])},
];
const isHotIn=()=>true;
function curHot(){if(S.hiding)return{l:'Salir del escondite',a:unhide};let best=null,bs=-1;const fx=-Math.sin(S.yaw),fz=-Math.cos(S.yaw);
  const cands=HOT_L.filter(h=>!h.when||h.when());
  if(isPast()){for(const id in NPCS){const n=NPCS[id];cands.push({p:n.p,r:2,l:'Hablar',a:id==='rosa'?talkRosa:talkAurelio})}}
  if(!isPast()){for(const pg of PAGES)if(!S.pages.has(pg.id))cands.push({p:pg.p,r:1.6,l:'Agarrar la hoja',a:()=>readPage(pg)});
    if(!S.done)for(const hd of HIDES)cands.push({p:hd.p,r:1.7,l:hd.l,a:()=>hideIn(hd)});
    for(const pl of PILLS)if(!S.pills.has(pl.id))cands.push({p:pl.p,r:1.5,l:'Agarrar pilas',a:()=>{S.pills.add(pl.id);S.bat=1;AU.click();toast('PILAS NUEVAS PARA LA LINTERNA')}})}
  for(const h of cands){const dx=h.p[0]-S.x,dz=h.p[1]-S.z;const d=Math.hypot(dx,dz);if(d>h.r)continue;const fac=d<.6?1:(dx*fx+dz*fz)/d;if(fac<.35)continue;const sc=fac-d/h.r*.5;if(sc>bs){bs=sc;best=h}}return best}
