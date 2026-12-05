/* ================= story ================= */
const PAGES=[
 {id:0,p:[3.2,3.4],where:'Andén de la estación',tag:'AVISO DEL FERROCARRIL',t:'F.C. TRASANDINO · 1944\nSE RESTABLECE EL SERVICIO INTERNACIONAL\nDespués de diez años, vuelve el tren de Mendoza a Los Andes.\nEn invierno, el viaje queda sujeto al estado de la vía.'},
 {id:1,p:[27.2,19.8],where:'Puerta de la aduana',tag:'LIBRO DE GUARDIA',t:'GENDARMERÍA NACIONAL · PUNTA DE VACAS\nJulio de 1944. Tren internacional detenido por la nieve. 112 pasajeros.\nLa línea de abajo está tachada con tanta fuerza que rompió el papel.'},
 {id:2,p:[-92,-1.7],where:'Adentro del cobertizo',tag:'NOTA DE UN GUARDAVÍA',t:'Cobertizo de la vía.\nCuando baja la nieve de la ladera, pasa por arriba del techo y el tren sigue abajo, a oscuras.\nNo dormir acá adentro. Se oyen pasos.'},
 {id:3,p:[-45.4,-27.6],where:'Junto al remanso',tag:'FOLLETO',t:'PUNTA DE VACAS\nAcá se juntan los ríos Cuevas, Vacas y Tupungato, y nace el río Mendoza.\nLa vía del Trasandino llegó hasta acá el 17 de noviembre de 1893.'},
 {id:4,p:[-15,23.6],where:'Casa de los ferroviarios',tag:'CARTA SIN MANDAR',t:'Ríos:\nLo del inglés se complicó. Si alguien pregunta, usted no nos conoce.\nCruzamos a Chile con el primer tren que pase.\nS.'}];
const PILLS=[{id:0,p:[-6.5,2.4]},{id:1,p:[-61,-1.5]}];
const SPAWN={x:GARITA[0],z:GARITA[1]-1.6,yaw:yawFor(-.2,-1)};
const ARRIVE={x:REM[0]+1.2,z:REM[1]+4.4,yaw:yawFor(.5,1)};
const PLOW_T=420;                                    // segundos hasta que el quitanieves abre la vía
const MARD_SPOT=[NICHOS[1],1.2];
function objective(){
  if(S.done)return{t:'Seguí recorriendo Punta de Vacas',p:null};
  if(S.dawnPhase)return{t:'Andá a la boca del cobertizo',p:[COB.x1+2,0]};
  if(isPast()){
    if(S.confessed)return{t:'El quitanieves abre la vía',p:null};
    if(!S.sawWatch)return{t:'Buscá a los forasteros. Probá en la fonda de la estación',p:[-1,4.2]};
    if(!S.sosaArrested)return{t:'Contale al sargento de la aduana lo del reloj',p:SARG_P};
    if(!S.mardArrested)return{t:'Encontrá al otro forastero en el cobertizo',p:[COB.x1-4,0]};
    return{t:'Sosa quiere hablar. Andá a la aduana',p:NPCS.sosa.p}}
  if(S.pages.size<5){if(S.pages.size===0&&!FS.awake)return{t:'Bajá hasta la estación',p:[0,3]};return{t:'Juntá las hojas de Punta de Vacas ('+S.pages.size+' de 5)',p:null}}
  return{t:'El agua del remanso brilla. Tocala',p:REM}}
function goal(){const o=objective();const el=$('#goal');if(el.textContent!==o.t){el.textContent=o.t;el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')}
  $('#era').textContent=isPast()?'PUNTA DE VACAS · JULIO DE 1944':dawn?'PUNTA DE VACAS · HOY · AMANECER':'PUNTA DE VACAS · HOY · NOCHE';
  $('#app').classList.toggle('era-past',isPast());$('#app').classList.toggle('past',isPast());
  $('#pagesN').textContent=S.pages.size+' de 5';$('#beads').textContent='●'.repeat(S.rezos)+'○'.repeat(Math.max(0,3-S.rezos))}

/* ---- 1944: la gente ---- */
function talkNelida(){
  if(!S.metNelida){S.metNelida=true;say([{w:'La de la fonda',t:'Pase, que afuera se le congelan las ideas. ¿Viene del tren?'},{w:'Nélida',t:'Nélida. Diez años sin tren internacional, y el primer invierno que vuelve, la cordillera lo para acá.'},
    {w:'Nélida',t:'Dicen que el quitanieves viene bajando de Las Cuevas. Cuando abra la vía, el tren sigue para Chile.'},
    {w:'Nélida',t:'Ese señor de la mesa no pidió nada en toda la tarde. Mira el reloj cada dos minutos, como si lo esperaran.'}],goal);return}
  S.nN++;say([{w:'Nélida',t:['¿Un mate cocido? Va por cuenta de la casa, que con esta nieve nadie paga.','El otro que venía con ese señor se fue para el cobertizo. Raro: ahí adentro hace más frío que afuera.','Mi marido es guardahilos. Cuando la nieve tapa la vía, duerme en el cobertizo. Dice que se oyen cosas.'][(S.nN-1)%3]}])}
function talkSosa(){
  if(S.sosaArrested){if(!S.mardArrested){say([{w:'Sosa',t:'Mardones no se va a entregar. Ni lo busque.'}]);return}if(!S.confessed){confess();return}say([{w:'Sosa',t:'Ya dije todo lo que sé.'}]);return}
  if(!S.sawWatch){S.sawWatch=true;say([{w:'El hombre de la mesa',t:'Usted otra vez.'},{w:'Sosa',t:'Cacheuta, Uspallata, y ahora acá arriba. Siempre con la misma cara. ¿Quién es usted?'},
    'Saca del chaleco un reloj de oro y lo mira. En la tapa, grabadas, dos letras: A. W.',
    {w:'Sosa',t:'Siga su camino. Cuando abran la vía, yo me voy a Chile y usted se queda con sus preguntas.'}],goal);return}
  S.sN++;say([{w:'Sosa',t:['El quitanieves ya viene. Lo escucho desde acá.','No me mire así. Yo no le debo nada a nadie.'][(S.sN-1)%2]}])}
function talkSargento(){
  if(S.confessed){say([{w:'El sargento',t:'Estos dos se quedan conmigo. El tren sigue sin ellos.'}]);return}
  if(S.sosaArrested&&!S.mardArrested){say([{w:'El sargento',t:'Yo cuido a este. Si encuentra al otro en el cobertizo, grite fuerte: lo voy a oír.'}]);return}
  if(S.mardArrested){say([{w:'Aguirre',t:'El de la voz fina quiere hablar con usted. Está acá al lado, esposado.'}]);return}
  if(!S.metSarg){S.metSarg=true;say([{w:'El gendarme',t:'Sargento Aguirre, Gendarmería Nacional. Si viene por el tren, espere en la fonda como todos.'},
    'Pedro le muestra el horario marcado y la nota firmada con una R.',
    {w:'Aguirre',t:'¿El pagador muerto en Guido? Lo leí en el diario. La policía dijo que fue el tren de la noche.'},
    {w:'Aguirre',t:'Una nota con una letra no es prueba de nada, muchacho. Sin pruebas no detengo a nadie, y menos a un pasajero del internacional.'},
    ...(S.sawWatch?[]:[{w:'Aguirre',t:'Tráigame algo que se pueda tocar.'}])],()=>{if(S.sawWatch)arrestSosa();else goal()});return}
  if(S.sawWatch){arrestSosa();return}
  say([{w:'Aguirre',t:'Tráigame algo que se pueda tocar, y lo detengo.'}])}
function arrestSosa(){say(['Pedro le cuenta lo del reloj de oro con las iniciales A. W.',{w:'Aguirre',t:'A. W. … Arthur Whitley. El pagador.'},{w:'Aguirre',t:'Eso sí se puede tocar. Venga conmigo.'}],()=>{
  fadeTo('El sargento entra a la fonda. Sosa no se resiste: el reloj lo tiene en el chaleco.',()=>{S.sosaArrested=true;moveNPC('sosa',SOSA_PRESO,PI,0);toast('SOSA, DETENIDO',2.6);
    say([{w:'Aguirre',t:'Falta el otro. Dicen que se metió en el cobertizo. Yo cuido a este; búsquelo usted y, si lo ve, grite.'}],goal)})})}
function mardones(){
  say(['En el nicho del muro brilla la punta de un cigarrillo. Alguien respira despacio.',{w:'Una voz',t:'Ni un paso más, pibe. Ya me arruinaste el viaje.'},
    {t:'¿Qué hacés?',c:[{l:'Gritar para que venga el sargento',f:shout},{l:'Acercarte despacio',f:approach}]}])}
function shout(){if(!S.sosaArrested){say(['El grito retumba en todo el cobertizo. No viene nadie: el sargento todavía no sabe nada.',{w:'Mardones',t:'¿Viste? Nadie te escucha.'}],pushOut);return}
  say(['El grito retumba en todo el cobertizo. Se oyen botas corriendo sobre la nieve.'],()=>fadeTo('El sargento llega con el farol. Mardones levanta las manos.',()=>{S.mardArrested=true;if(EMBER)EMBER.visible=false;toast('MARDONES, DETENIDO',2.6);goal();
    say([{w:'Aguirre',t:'Listo. Los dos en la aduana. El de la voz fina quiere hablar con usted, y con nadie más.'}])}))}
function approach(){say([{w:'Mardones',t:'Te dije.'}],pushOut)}
function pushOut(){AU.sting();fadeTo('Mardones empuja a Pedro contra la nieve y vuelve a su hueco.',()=>{S.x=COB.x1+3;S.z=.5;S.yaw=yawFor(-1,0);S.pitch=0})}
function confess(){S.confessed=true;
  say([{w:'Sosa',t:'Usted no envejece. Ya lo entendí. Por eso le voy a decir la verdad, para que me deje de mirar así.'},
    {w:'Sosa',t:'Nosotros no queríamos matar a nadie. Queríamos la plata. El inglés no la tenía encima, y el croata se metió en el medio.'},
    {w:'Sosa',t:'La hora nos la dio uno de Guido. Nos escribió que el sobre venía con el inglés, que esa noche dormía en la casilla.'},
    {w:'Sosa',t:'Ríos. El jefe de estación. Por unos pesos. Él tampoco pensó que iba a terminar así.'},
    {w:'Aguirre',t:'Ríos… Eso lo anoto. Pero sin más que la palabra de este, no hay juez que lo toque.'}],()=>{goal();startPlow(true)})}

/* ---- el quitanieves (el reloj de la tarde) ---- */
function startPlow(won){S.plowEnd=true;S.plowWon=won;AU.whistle(.8);toast(won?'¡LLEGA EL QUITANIEVES!':'EL QUITANIEVES ABRIÓ LA VÍA',2.6);
  if(PLOW){PLOW.visible=true;PLOW.position.set(-175,0,0);PLOW.userData.t=0}}
function updPlow(dt){
  if(isPast()&&!S.plowEnd&&mode==='play'&&!D.cur){S.plow=Math.min(1,S.plow+dt/PLOW_T);if(S.plow>=1)plowFail()}
  const el=$('#plowS');if(el){el.hidden=!isPast()||S.confessed||S.plowEnd;$('#plow').firstChild.style.width=Math.round(S.plow*100)+'%';$('#plow').classList.toggle('low',S.plow>.8)}
  if(PLOW&&PLOW.visible){const u=PLOW.userData;u.t+=dt;PLOW.position.x=Math.min(-38,-175+u.t*9);u.fan.rotation.x-=dt*14;if(Math.random()<dt*20&&PLOW.position.x<-38){const ch=PLOW.position.x-2;smoke(ch,3.6,1.5,.6)}
    if(u.t>18&&S.plowWon&&!u.faded){u.faded=true;TR.phase='leave';TR.ride={t:0,v:0};AU.whistle(1);
      setTimeout(()=>fadeTo('El tren internacional arranca para Chile. En la aduana quedan dos hombres esposados y un nombre anotado en un libro: Ríos.',dawnPresent),5200)}}}
function plowFail(){S.plowEnd=true;S.plowWon=false;startPlow(false);
  setTimeout(()=>say(['El quitanieves abrió la vía. El tren arranca para Chile, con los dos forasteros adentro.'],()=>fadeTo('La nieve lo tapa todo. Pedro vuelve a empezar la tarde.',resetPast)),1200)}
function resetPast(){S.plow=0;S.plowEnd=false;S.sawWatch=false;S.sosaArrested=false;S.mardArrested=false;S.confessed=false;moveNPC('sosa',SOSA_FONDA,-PI/2,.3);if(EMBER)EMBER.visible=true;
  if(PLOW)PLOW.visible=false;TR.phase='stop';TR.s=0;S.x=ARRIVE.x;S.z=ARRIVE.z;S.yaw=ARRIVE.yaw;S.pitch=0;goal()}
function updLeave(dt){const R=TR.ride;R.t+=dt;if(R.t>1.6)R.v=Math.min(9,R.v+dt*1.4);TR.s-=R.v*dt}

/* ---- el amanecer: el Futre se va para el oeste ---- */
function dawnPresent(){TR.phase='away';TR.s=0;S.era='present';dawn=1;FS.state='off';S.dawnPhase=true;S.light=false;if(PLOW)PLOW.visible=false;setEra();
  S.x=REM[0]+1;S.z=REM[1]+5;S.yaw=yawFor(.4,1);S.pitch=0;mode='play';
  say(['Pedro vuelve en sí junto al remanso, con las manos heladas. Dejó de nevar y está amaneciendo.','Desde el cobertizo llega un ruido de pasos, lento, para el lado de la cordillera.'],goal)}
function lookCobertizo(){S.seenEnd=true;
  say(['Adentro del cobertizo, entre las vigas caídas, hay alguien parado sobre la vía. Una galera. Ninguna cabeza.'],()=>{
    FS.x=COB.x1-14;FS.z=0;FS.state='leave';FS.t=0;if(FUT){FUT.g.visible=true;placeFutre(0,14,false)}AU.whisper();
    setTimeout(()=>subtitle('Ríos… Durante años le firmé la paga.',3.6),900);
    setTimeout(()=>subtitle('Me voy para arriba, muchacho. Donde hay que pagar lo que se debe.',3.8),4800);
    setTimeout(ending,9200)})}

/* ---- hoy: el remanso es el portal ---- */
let TRANS=null;
function travel(){if(TRANS)return;TRANS={t:0,dur:2.8,to:'past',swapped:false};mode='trans';AU.ripple();$('#prompt').hidden=true}
function endTravel(){TRANS=null;mode='play';S.visited=true;S.x=ARRIVE.x;S.z=ARRIVE.z;S.yaw=ARRIVE.yaw;S.pitch=0;if(TR.phase==='away'){TR.phase='stop';TR.s=0}goal();
  say(['Julio de 1944. Nieva fuerte. El tren internacional, el primero en diez años, está parado en la estación.','La nieve tapó la vía más arriba. Cuando llegue el quitanieves, el tren sigue para Chile, y con él los dos forasteros.'])}
function poolAct(){
  if(S.pages.size<5){const first=!S.seenPool;S.seenPool=true;goal();say(first?['El remanso, donde los ríos se juntan y el agua se queda quieta un momento antes de seguir.','Por un segundo, debajo del hielo de la orilla, te pareció ver luz de día. Ahora no.']:['El agua gira, oscura. Algo no la deja brillar.']);return}
  say(['El agua brilla. No refleja la noche: refleja una tarde blanca, un tren detenido y humo de salamandra.',{t:'¿Metés las manos en el agua?',c:[{l:'Tocar el agua',f:travel},{l:'Todavía no'}]}])}
let dawn=0;
function readPage(pg){S.pages.add(pg.id);AU.paper();$('#pageTag').textContent=pg.tag+' · HOJA '+(pg.id+1)+' DE 5';$('#pageTxt').textContent=pg.t;$('#page').hidden=false;mode='page';unlockPointer();
  if(!FS.awake){FS.awake=true;FS.state='hidden';FS.t=7}goal();setTimeout(()=>$('#closePage').focus(),50)}
function closePage(){$('#page').hidden=true;mode='play';const n=S.pages.size;
  if(n===1)setTimeout(()=>{subtitle('¿Quién les dijo a qué hora pasaba?',3);AU.whisper()},900);
  if(n===5){toast('EL AGUA DEL REMANSO BRILLA',3);AU.ripple();if(PORTAL)PORTAL.material.uniforms.uK.value=1}
  goal()}
function closeLetter(){$('#letter').hidden=true;mode='play'}
const HOT=[
 {p:[2,4.4],r:3,l:'Mirar',a:()=>say(isPast()?['La estación de Punta de Vacas, llena de pasajeros con las valijas a los pies. Adentro, la fonda y la salamandra.']:['La estación de Punta de Vacas. Piedra y chapa, y nieve hasta las ventanas.','La puerta del frente está abierta. Adentro hace el mismo frío que afuera.'])},
 {p:[ADU[0]+.3,ADU[1]-5],r:3,l:'Mirar',when:()=>!isPast(),a:()=>say(['La vieja aduana. En la pared todavía se lee GENDARMERÍA NACIONAL.','Hoy los controles de frontera están más arriba. Esto quedó para el viento.'])},
 {p:[COB.x1+1.5,0],r:3.4,l:'Mirar',when:()=>!(S.dawnPhase&&!S.seenEnd),a:()=>say(isPast()?['El cobertizo contra la nieve: noventa metros de techo sobre la vía. Adentro está oscuro aunque sea de día.']:['La boca del cobertizo. Adentro la vía sigue a oscuras, entre vigas caídas y montones de nieve.'])},
 {p:[COB.x1+1.5,0],r:3.4,l:'Mirar adentro',when:()=>S.dawnPhase&&!S.seenEnd,a:lookCobertizo},
 {p:REM,r:3.4,l:'Asomarse',when:()=>!isPast()&&!S.dawnPhase,a:poolAct},
 {p:REM,r:3,l:'Mirar',when:()=>isPast(),a:()=>say(['El remanso, medio congelado. Del otro lado del río, la montaña desaparece en la nevada.'])},
 {p:[GARITA[0],GARITA[1]+.4],r:2.6,l:'Mirar',when:()=>!isPast(),a:()=>say(['La parada del micro sobre la Ruta 7. Pasan camiones para Chile con las cadenas puestas.'])},
 {p:[-14,26.5],r:3,l:'Mirar',when:()=>!isPast(),a:()=>say(['Las casas de los ferroviarios. Sin techo, sin puertas, con la nieve adentro.'])},
 {p:[-6,2.2],r:3.6,l:'Mirar el tren',when:()=>isPast()&&!S.plowEnd,a:()=>say(['El internacional, con nieve hasta los ejes. La máquina echa vapor para no congelarse.','En el último coche, una ventanilla está abierta. El asiento de al lado de la ventana, vacío.'])},
 {p:MARD_SPOT,r:2.6,l:'Acercarte al nicho',when:()=>isPast()&&!S.mardArrested&&!S.plowEnd,a:mardones},
];
const isHotIn=()=>true;
function curHot(){if(S.hiding)return{l:'Salir del escondite',a:unhide};let best=null,bs=-1;const fx=-Math.sin(S.yaw),fz=-Math.cos(S.yaw);
  const cands=HOT.filter(h=>!h.when||h.when());
  if(isPast()&&!S.plowEnd){for(const id in NPCS){const n=NPCS[id];if(n.gone)continue;cands.push({p:n.p,r:1.9,l:'Hablar',a:id==='nelida'?talkNelida:id==='sosa'?talkSosa:talkSargento})}}
  if(!isPast()&&!S.dawnPhase){for(const pg of PAGES)if(!S.pages.has(pg.id))cands.push({p:pg.p,r:1.6,l:'Agarrar la hoja',a:()=>readPage(pg)});
    if(!S.done)for(const hd of HIDES)cands.push({p:hd.p,r:1.7,l:hd.l,a:()=>hideIn(hd)});
    for(const pl of PILLS)if(!S.pills.has(pl.id))cands.push({p:pl.p,r:1.5,l:'Agarrar pilas',a:()=>{S.pills.add(pl.id);S.bat=1;AU.click();toast('PILAS NUEVAS PARA LA LINTERNA')}})}
  for(const h of cands){const dx=h.p[0]-S.x,dz=h.p[1]-S.z;const d=Math.hypot(dx,dz);if(d>h.r)continue;const fac=d<.6?1:(dx*fx+dz*fz)/d;if(fac<.35)continue;const sc=fac-d/h.r*.5;if(sc>bs){bs=sc;best=h}}return best}
