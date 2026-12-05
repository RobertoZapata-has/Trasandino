/* ================= story ================= */
const PAGES=[
 {id:0,p:[3.2,3.4],y:.32,where:'Andén de la estación',tag:'HORARIO DEL TRASANDINO',t:'F.C. TRASANDINO · INVIERNO DE 1943\nUspallata a Mendoza: sale 16.40.\nPara en Guido, Potrerillos y Cacheuta.\n\nAlguien marcó la hora con lápiz, apretando tanto que rompió el papel.'},
 {id:1,p:[19.4,22.6],y:.17,where:'Galería del boliche',tag:'LIBRETA DE FIADO',t:'BOLICHE LA AMISTAD · OCTUBRE DE 1943\n1/10 · Dos forasteros: 2 vinos, pan, salame. No pagaron.\n2/10 · Los mismos. Uno se hace el fino: dice que fue conserje del hotel de Cacheuta, antes del aluvión.\nPreguntaron a qué hora sale el pagador.\nElvira'},
 {id:2,p:[-18.6,-55],y:.04,where:'Calle de los álamos',tag:'FOLLETO DEL MUSEO',t:'LAS BÓVEDAS DE USPALLATA\nHornos de fundición de fines del siglo XVIII. Acá se fundía el mineral de las minas de Paramillos.\nDicen que en 1817 pasó por acá el ejército de San Martín.'},
 {id:3,p:[-42,-102.2],y:.04,where:'Frente a las Bóvedas',tag:'RECORTE DE DIARIO',t:'5 de octubre de 1943.\nTRAGEDIA EN LA ESTACIÓN GUIDO\nEl pagador del Ferrocarril Trasandino, A. Whitley, y el peón E. Kovač aparecieron muertos junto a la vía.\nLa policía cree que los arrolló el tren de la noche. La paga de octubre no apareció.'},
 {id:4,p:[-87.5,33.2],y:.04,where:'Adentro del cementerio',tag:'LIBRO DEL CEMENTERIO',t:'CEMENTERIO DE USPALLATA\n4 de octubre de 1943.\nSe da sepultura a restos hallados en la vía, sin identificar.\nCruz de palo, contra la tapia del fondo. N.N.'}];
const PILLS=[{id:0,p:[-6.5,2.4]},{id:1,p:[-79.2,38.9]}];
const SPAWN={x:GARITA[0],z:GARITA[1]-1.6,yaw:yawFor(0,-1)};
const ARRIVE={x:-15.6,z:-94.6,yaw:yawFor(-1,-.35)};
const MEN_C=[-30.3,-101.5],LISTEN=[-34,-110.6],SACO_P=[BOV_X[2],BOV_Z-1.9];
function objective(){
  if(S.done)return{t:'Seguí recorriendo Uspallata',p:null};
  if(S.dawnPhase)return{t:'Andá al cementerio. Buscá la cruz sin nombre',p:NN};
  if(isPast()){
    if(S.leaving)return{t:'Despedí al tren de las 16.40',p:null};
    if(!S.heard)return{t:'Escuchá a los dos hombres sin que te vean. Rodeá los hornos por atrás',p:LISTEN};
    if(!S.gotSaco)return{t:'Revisá el saco que dejaron en el tercer horno',p:[BOV_X[2],BOV_Z+2]};
    return{t:'Llevale los papeles a Whitley, al andén de la estación',p:WHIT.p}}
  if(S.pages.size<5){if(S.pages.size===0&&!FS.awake)return{t:'Caminá hasta la estación vieja',p:[0,3]};return{t:'Juntá las hojas de Uspallata ('+S.pages.size+' de 5)',p:null}}
  return{t:'El agua de la compuerta brilla. Tocala',p:CMP}}
function goal(){const o=objective();const el=$('#goal');if(el.textContent!==o.t){el.textContent=o.t;el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')}
  $('#era').textContent=isPast()?'USPALLATA · 2 DE OCTUBRE DE 1943':dawn?'USPALLATA · HOY · AMANECER':'USPALLATA · HOY · NOCHE';
  $('#app').classList.toggle('era-past',isPast());$('#app').classList.toggle('past',isPast());
  $('#pagesN').textContent=S.pages.size+' de 5';$('#beads').textContent='●'.repeat(S.rezos)+'○'.repeat(Math.max(0,3-S.rezos))}

/* ---- 1943: la gente ---- */
function talkElvira(){
  if(!S.metElvira){S.metElvira=true;say([{w:'La bolichera',t:'Buenas tardes. Usted no es de acá, ¿no? Se le nota en los zapatos.'},{w:'Elvira',t:'Elvira, para servirle. Boliche La Amistad: vino, pan, yerba y conversación.'},
    ...(S.heard?[{w:'Elvira',t:'¿Busca a esos dos? Ahí los tiene, en la galería, tomando a cuenta. Sosa y Mardones, dicen que se llaman.'}]:
      [{w:'Elvira',t:'Si busca a los forasteros, andan por las Bóvedas. Duermen en los hornos viejos, como los perros.'},{w:'Elvira',t:'Uno se hace el fino. Sosa, se llama: dice que fue conserje del hotel de Cacheuta, antes del aluvión. El otro, Mardones, no habla.'}]),
    {w:'Elvira',t:'Ayer preguntaron a qué hora pasa el pagador. Yo les dije que eso no se pregunta.'}],goal);return}
  S.eN++;say([{w:'Elvira',t:['El inglés, el pagador, pasa una vez por mes. Siempre paga lo que toma. Eso ya es mucho.','El de las 16.40 sale puntual. El maquinista es mi sobrino, y si se atrasa lo reto yo.','Acá el viento te saca la gorra y te la devuelve en Guido.'][(S.eN-1)%3]}])}
function talkSosa(){if(!S.heard){menCatch();return}
  S.sN++;say(S.sN===1?[{w:'El forastero fino',t:'Usted… a usted lo conozco. ¿Cacheuta?'},{w:'Sosa',t:'No, no puede ser. Eso fue hace nueve años, y usted era igual de pibe.'},{w:'Sosa',t:'Siga su camino, amigo. Acá no hay nada que ver.'}]
    :[{w:'Sosa',t:['Le dije que siga su camino.','¿Qué mira? ¿Nunca vio a un hombre tomando un vino?'][(S.sN)%2]}])}
function talkSocio(){if(!S.heard){menCatch();return}say(['Mardones no contesta. Te mira fijo hasta que te das vuelta.'])}
function menCatch(){if(S.menCaught)return;S.menCaught=true;mode='play';unlockPointer();AU.sting();
  if(NPC.sosa)play(NPC.sosa,'surprised');
  say([{w:'El forastero fino',t:'¿Y vos qué mirás, pibe?'},{w:'El otro',t:'Tomátela. Si te vemos otra vez cerca de los hornos, no la contás.'}],()=>{
    fadeTo('Pedro se va por donde vino.',()=>{S.x=ARRIVE.x;S.z=ARRIVE.z;S.yaw=ARRIVE.yaw;S.pitch=0;S.menCaught=false;toast('ACERCATE POR ATRÁS DE LOS HORNOS',3)})})}
function listen(){S.heard=true;AU.paper();
  say(['Pedro se pega a la pared del horno. Del otro lado se oyen dos voces.',
    {w:'El de la voz fina',t:'El inglés vuelve en el de las 16.40. Baja en Guido a pagarle a la cuadrilla.'},
    {w:'El otro',t:'¿Y quién te asegura que trae la plata encima?'},
    {w:'El de la voz fina',t:'R. Me lo escribió clarito: el sobre viaja con él, y esta noche duerme en la casilla de la estación.'},
    {w:'El otro',t:'¿Y si hay gente?'},
    {w:'El de la voz fina',t:'En Guido, de noche, no hay nadie. Un croata que escribe cartas, nada más.'},
    {w:'El de la voz fina',t:'Yo era conserje del Gran Hotel. El agua se llevó el hotel, el sueldo, todo. Que pague el inglés, que siempre paga puntual.'},
    {w:'El otro',t:'Vamos al boliche. Que la vieja nos fíe otro vino, y a las cuatro y media, al tren.'},
    'Los pasos se alejan para el lado del pueblo. Adentro del tercer horno quedó algo colgado.'],()=>{moveNPC('sosa',MEN_BOL.sosa,PI*.85,.15);moveNPC('socio',MEN_BOL.socio,PI*1.1,.15);goal()})}
function takeSaco(){S.gotSaco=true;AU.paper();if(SACO){const pp=SACO.children.find(c=>/papel/.test(c.name));if(pp)pp.visible=false}
  showDoc('PAPELES DEL SACO','Un horario del Trasandino con una hora marcada en lápiz: 16.40.\n\nY una nota doblada en cuatro:\n"El inglés trae el sobre de la paga de Guido. Baja del de las 16.40 y duerme en la casilla. Lo demás es cosa de ustedes.\n— R."');goal()}
function showDoc(tag,t){$('#pageTag').textContent=tag;$('#pageTxt').textContent=t;$('#page').hidden=false;mode='page';unlockPointer();S.docOpen=true;setTimeout(()=>$('#closePage').focus(),50)}
function talkWhitley(){
  if(S.leaving){say([{w:'Whitley',t:'Vaya, muchacho. El tren no espera.'}]);return}
  if(!S.metW){S.metW=true;say([{w:'El pagador',t:'Arthur Whitley, pagador del Ferrocarril Trasandino. Buenas tardes.'},
    {w:'Whitley',t:'Un momento. A usted lo conozco. Cacheuta, enero del 34: el muchacho del maletín.'},
    {w:'Whitley',t:'Nueve años, y usted no envejeció un día. Yo, en cambio, perdí el pelo y la paciencia.'},
    ...(S.gotSaco?[]:[{w:'Whitley',t:'El tren sale a las 16.40. Puntual, como la paga.'}])],()=>{if(S.gotSaco)warnWhitley();else goal()});return}
  if(S.gotSaco&&!S.warned){warnWhitley();return}
  S.wN++;say([{w:'Whitley',t:['El tren sale a las 16.40. Puntual, como la paga.','Mi galera es de Londres. Este viento de Uspallata me la quiere robar todos los meses.','Treinta familias esperan la paga en la cuadrilla de Guido. No se puede llegar tarde.'][(S.wN-1)%3]}])}
function warnWhitley(){S.warned=true;
  say(['Pedro le muestra el horario marcado y la nota firmada con una R.',
    {w:'Whitley',t:'…'},
    {w:'Whitley',t:'Ya lo sé, muchacho. Ayer, en el boliche, dos hombres preguntaron a qué hora pasa el pagador. Uno era el conserje de Cacheuta. No me olvido de las caras.'},
    {w:'Whitley',t:'Por eso le dejé el sobre a Kovač, en Guido. Si buscan la plata, no la van a encontrar encima mío.'},
    {w:'Whitley',t:'R… En Guido hay un solo hombre que firma así. No lo voy a nombrar sin pruebas.'},
    {t:'¿Qué le decís?',c:[{l:'Que no suba al tren',f:()=>whitleyAnswer(true)},{l:'Quedarte callado',f:()=>whitleyAnswer(false)}]}])}
function whitleyAnswer(asked){say([...(asked?[{w:'Whitley',t:'Si no subo, la cuadrilla no cobra. Yo subo.'}]:[{w:'Whitley',t:'No ponga esa cara. Ya pasé por cosas peores. Un aluvión, por ejemplo.'}]),
    {w:'Whitley',t:'Le debo una, ¿se acuerda? Guárdese esos papeles. Algún día alguien los va a necesitar.'},
    {w:'Whitley',t:'Y no suba usted. Lo de esta noche no es asunto suyo.'}],startLeaving)}
function startLeaving(){S.leaving=true;goal();AU.whistle(1);
  fadeTo('Los dos forasteros cruzan la calle y suben al último coche. Whitley se acomoda la galera y sube al primero.',()=>{
    for(const id of['sosa','socio']){NPCS[id].gone=true;if(NPC[id])NPC[id].root.visible=false}
    if(PAG)PAG.g.visible=false;S.x=2.5;S.z=4.4;S.yaw=yawFor(1,-.15);S.pitch=0;
    TR.phase='leave';TR.ride={t:0,v:0};toast('¡ARRANCA EL TREN DE LAS 16.40!',2.6)})}
function updLeave(dt){const R=TR.ride;R.t+=dt;if(R.t>1.6)R.v=Math.min(10,R.v+dt*1.6);TR.s-=R.v*dt;
  if(R.t>2.2&&R.t-dt<=2.2)subtitle('Desde la ventanilla, una galera se levanta en el aire. Un saludo.',3.2);
  if(R.t>13&&!R.faded){R.faded=true;fadeTo('El tren se pierde entre los álamos, para el lado de Guido. Esa noche, Whitley y Kovač no llegan a la mañana.',dawnPresent)}}

/* ---- el amanecer: la cruz sin nombre ---- */
function dawnPresent(){TR.phase='away';TR.s=0;S.era='present';dawn=1;FS.state='off';S.dawnPhase=true;S.light=false;setEra();
  S.x=CMP[0]-1.8;S.z=CMP[1]+4;S.yaw=yawFor(-.3,1);S.pitch=0;mode='play';
  say(['Pedro vuelve en sí junto a la compuerta, empapado hasta las rodillas. Está amaneciendo.','En el bolsillo tiene todavía el horario y la nota de R.'],goal)}
function writeName(){S.named=true;AU.paper();
  say(['La cruz de palo tiene una chapita oxidada: N.N. · 3-X-1943.','Pedro la raspa con una piedra hasta dejarla brillante, y con un clavo escribe el nombre.'],()=>{
    if(PLACA_NN)PLACA_NN.visible=false;if(PLACA_NOMBRE)PLACA_NOMBRE.visible=true;toast('ARTHUR WHITLEY · 1943',3.4);
    FS.x=CEM.x+CEM.w/2+2.5;FS.z=CEM.z;FS.state='leave';FS.t=0;if(FUT){FUT.g.visible=true;placeFutre(0,10,false)}AU.whisper();
    setTimeout(()=>subtitle('Gracias, muchacho. Ahora falta saber quién es R.',3.6),900);
    setTimeout(ending,5200)})}

/* ---- hoy: el agua de la compuerta es el portal ---- */
let TRANS=null;
function travel(){if(TRANS)return;TRANS={t:0,dur:2.8,to:'past',swapped:false};mode='trans';AU.ripple();$('#prompt').hidden=true}
function endTravel(){TRANS=null;mode='play';S.visited=true;S.x=ARRIVE.x;S.z=ARRIVE.z;S.yaw=ARRIVE.yaw;S.pitch=0;if(TR.phase==='away'){TR.phase='stop';TR.s=0}goal();
  say(['2 de octubre de 1943. Sol de primavera, viento, olor a leña.','Delante de las Bóvedas, dos hombres hablan en voz baja. Si te ven, se callan.'])}
function poolAct(){
  if(S.pages.size<5){const first=!S.seenPool;S.seenPool=true;goal();say(first?['La compuerta de la acequia. El agua baja helada de la sierra y hace un ruido de conversación.','Por un segundo, en el fondo, te pareció ver luz de día. Ahora no.']:['El agua corre, oscura. Algo no la deja brillar.']);return}
  say(['El agua brilla. No refleja la luna: refleja una tarde de sol, álamos con hojas nuevas y humo de locomotora.',{t:'¿Metés las manos en el agua?',c:[{l:'Tocar el agua',f:travel},{l:'Todavía no'}]}])}
let dawn=0;
function readPage(pg){S.pages.add(pg.id);AU.paper();$('#pageTag').textContent=pg.tag+' · HOJA '+(pg.id+1)+' DE 5';$('#pageTxt').textContent=pg.t;$('#page').hidden=false;mode='page';unlockPointer();
  if(!FS.awake){FS.awake=true;FS.state='hidden';FS.t=7}goal();setTimeout(()=>$('#closePage').focus(),50)}
function closePage(){$('#page').hidden=true;mode='play';if(S.docOpen){S.docOpen=false;goal();return}const n=S.pages.size;
  if(n===1)setTimeout(()=>{subtitle('¿Dónde está mi plata?',3);AU.whisper()},900);
  if(n===5){toast('EL AGUA DE LA COMPUERTA BRILLA',3);AU.ripple();if(PORTAL)PORTAL.material.uniforms.uK.value=1}
  goal()}
function closeLetter(){$('#letter').hidden=true;mode='play'}
const HOT=[
 {p:[2,4.4],r:3,l:'Mirar',a:()=>say(isPast()?['La estación de Uspallata. Desde el aluvión del 34, acá termina el viaje: el internacional no pasa.','El tren de las 16.40 espera con la caldera encendida.']:['La estación de Uspallata. Desde 1984 no para ningún tren.','Las ventanas están tapiadas con tablas. La puerta del frente cede con un empujón.'])},
 {p:[BOL[0],20.8],r:2.6,l:'Mirar',when:()=>!isPast(),a:()=>say(['El boliche La Amistad. Cerrado hace años.','La persiana tiene un candado nuevo y un cartel que nadie lee: SE VENDE.'])},
 {p:[-34,-101.2],r:4,l:'Mirar',when:()=>!isPast()||S.heard,a:()=>say(isPast()?['Los hornos de la vieja fundición, descascarados. Adentro huele a carbón frío y a tabaco.']:['Las Bóvedas. Hornos de barro de más de doscientos años, blancos como huesos bajo la luna.','Adentro no se ve nada. Afuera, los álamos no paran de moverse.'])},
 {p:CMP,r:3.2,l:'Asomarse',when:()=>!isPast()&&!S.dawnPhase,a:poolAct},
 {p:CMP,r:3,l:'Mirar',when:()=>isPast(),a:()=>say(['La compuerta de la acequia. El agua baja fría de la sierra y riega los álamos del pueblo.'])},
 {p:[CEM.x+CEM.w/2+1.5,CEM.z],r:3,l:'Mirar',a:()=>say(isPast()?['El cementerio de Uspallata. Tapia de adobe, cruces de palo, un portón de hierro.']:['El cementerio del pueblo. El portón está abierto; las bisagras ya no cierran.'])},
 {p:NN,r:1.8,l:()=>S.dawnPhase&&!S.named?'Escribir el nombre':'Mirar',when:()=>!S.named,a:()=>{if(S.dawnPhase){writeName();return}
    say(isPast()?['Un pedazo de tierra contra la tapia, sin cruz todavía.']:['Una cruz de palo torcida. La chapita dice: N.N. · 3-X-1943.','El día después de que encontraran al pagador en Guido.'])}},
 {p:[GARITA[0],GARITA[1]+.4],r:2.6,l:'Mirar',when:()=>!isPast(),a:()=>say(['La parada del micro, sobre la Ruta 7. El último para Mendoza ya pasó.'])},
 {p:LISTEN,r:2.4,l:'Escuchar detrás del horno',when:()=>isPast()&&!S.heard,a:listen},
 {p:SACO_P,r:2.3,l:'Revisar el saco',when:()=>isPast()&&S.heard&&!S.gotSaco,a:takeSaco},
 {p:[22,2.2],r:3.4,l:'Mirar el tren',when:()=>isPast()&&!S.leaving,a:()=>say(['La Garratt del Trasandino, larga como dos locomotoras pegadas. Echa vapor por todos lados.','El fogonero palea carbón y canta un tango, desafinado.'])},
 {p:WHIT.p,r:1.9,l:'Hablar',when:()=>isPast()&&!S.leaving,a:talkWhitley},
];
const isHotIn=()=>true;
function curHot(){if(S.hiding)return{l:'Salir del escondite',a:unhide};let best=null,bs=-1;const fx=-Math.sin(S.yaw),fz=-Math.cos(S.yaw);
  const cands=HOT.filter(h=>!h.when||h.when());
  if(isPast()){for(const id in NPCS){const n=NPCS[id];if(n.gone)continue;cands.push({p:n.p,r:1.9,l:'Hablar',a:id==='elvira'?talkElvira:id==='sosa'?talkSosa:talkSocio})}}
  if(!isPast()&&!S.dawnPhase){for(const pg of PAGES)if(!S.pages.has(pg.id))cands.push({p:pg.p,r:1.6,l:'Agarrar la hoja',a:()=>readPage(pg)});
    if(!S.done)for(const hd of HIDES)cands.push({p:hd.p,r:1.7,l:hd.l,a:()=>hideIn(hd)});
    for(const pl of PILLS)if(!S.pills.has(pl.id))cands.push({p:pl.p,r:1.5,l:'Agarrar pilas',a:()=>{S.pills.add(pl.id);S.bat=1;AU.click();toast('PILAS NUEVAS PARA LA LINTERNA')}})}
  for(const h of cands){const dx=h.p[0]-S.x,dz=h.p[1]-S.z;const d=Math.hypot(dx,dz);if(d>h.r)continue;const fac=d<.6?1:(dx*fx+dz*fz)/d;if(fac<.35)continue;const sc=fac-d/h.r*.5;if(sc>bs){bs=sc;best=h}}return best}
// los dos hombres, mientras hablan frente a las Bóvedas: si Pedro se les pone adelante, lo ven
function updMen(dt){if(!isPast()||S.heard||S.menCaught||mode!=='play'||D.cur)return;
  const d=Math.hypot(S.x-MEN_C[0],S.z-MEN_C[1]);if(d<6.2&&S.z>BOV_Z+BOV_R-.6){S.menSeen=(S.menSeen||0)+dt*(d<3.5?3:1);if(S.menSeen>.9){S.menSeen=0;menCatch()}}else S.menSeen=Math.max(0,(S.menSeen||0)-dt)}
