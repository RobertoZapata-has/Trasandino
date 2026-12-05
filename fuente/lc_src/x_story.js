/* ================= story ================= */
const PAGES=[
 {id:0,p:[3.2,3.4],where:'Andén de la estación',tag:'PLACA DE LA ESTACIÓN',t:'LAS CUEVAS · ÚLTIMA ESTACIÓN ARGENTINA\nDesde acá el tren entraba al túnel de la cumbre y salía en Chile.\nEl último cruzó en 1984.'},
 {id:1,p:[PX+3.4,1.8],where:'Boca del túnel',tag:'RECORTE DE 1910',t:'Abril de 1910.\nSE INAUGURA EL TÚNEL DE LA CUMBRE\nPor primera vez, un tren cruza la cordillera de los Andes. El Ferrocarril Trasandino une la Argentina con Chile.'},
 {id:2,p:[-25,23.4],where:'Casas de los ferroviarios',tag:'LIBRO DE LA ESTACIÓN',t:'16 de agosto de 1965.\nAnoche el alud cayó sobre las casas del personal. Sacamos gente de la nieve hasta que salió el sol.\nNo me alcanzan las páginas para los nombres.'},
 {id:3,p:[GAL[0]+6,GAL[1]+GAL_D/2+1.5],where:'Frente al galpón',tag:'LEGAJO DEL PERSONAL',t:'F.C. TRASANDINO · LEGAJO 112\nWhitley, Arthur. Nacido en Liverpool en 1892.\nIngresa en abril de 1910 como auxiliar de contaduría. Llegó en el primer tren que cruzó la cordillera.\nBaja: octubre de 1943.'},
 {id:4,p:[-100,2.6],where:'Entre los durmientes, cerca de la boca',tag:'CARTA EN INGLÉS',t:'(Traducida a mano, en el margen)\nQuerida madre: mañana cruzo la cordillera en el primer tren. Dicen que adentro de la montaña hay una raya que separa dos países.\nCuando junte la plata, vuelvo a casa por el mismo camino.\nArthur.'}];
const PILLS=[{id:0,p:[-6.5,2.4]},{id:1,p:[GAL[0]-6,GAL[1]+GAL_D/2+1]}];
const SPAWN={x:GARITA[0],z:GARITA[1]-1.6,yaw:yawFor(-.4,-1)};
const LAST_CAR=[16.5,2.5];
const GUIDE=[-140,-168,-208,-248,-288,-328,LIMITE+8];
const TRAINS=[{at:-186,niche:-210,back:-170},{at:-266,niche:-290,back:-250}];
function objective(){
  if(S.done)return{t:'Seguí recorriendo Las Cuevas',p:null};
  if(S.awake)return{t:'Es de día. Ya no hay nada que buscar',p:null};
  if(isPast())return S.galera?{t:'Whitley cruza el límite',p:null}:{t:'Hablá con el joven de la galera',p:YW_P};
  if(S.inTunnel){if(S.train)return{t:'¡Viene un tren! ¡Metete en un refugio!',p:[S.train.niche,TUN.hw+.6]};return{t:'Seguí la luz del Futre por el túnel',p:[GUIDE[Math.min(S.gi,GUIDE.length-1)],0]}}
  if(S.ghost==='stop')return{t:'Subí al último vagón del tren fantasma',p:LAST_CAR};
  if(S.ghost)return{t:'Un tren viene subiendo desde el valle',p:[20,1]};
  if(S.pages.size<5){if(S.pages.size===0)return{t:'Caminá hasta la estación',p:[0,3]};return{t:'Juntá las hojas de Las Cuevas ('+S.pages.size+' de 5)',p:null}}
  return{t:'Esperá en el andén',p:[0,3]}}
function goal(){const o=objective();const el=$('#goal');if(el.textContent!==o.t){el.textContent=o.t;el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')}
  $('#era').textContent=isPast()?'TÚNEL DE LA CUMBRE · ABRIL DE 1910':S.inTunnel?'TÚNEL DE LA CUMBRE · HOY':dawn?'LAS CUEVAS · HOY · AMANECER':'LAS CUEVAS · HOY · NOCHE';
  $('#app').classList.toggle('era-past',isPast());$('#app').classList.toggle('past',isPast());
  $('#pagesN').textContent=S.pages.size+' de 5';$('#beads').textContent='●'.repeat(S.rezos)+'○'.repeat(Math.max(0,3-S.rezos))}

/* ---- el Futre, esta vez, espera y guía ---- */
function guideAt(x,z,face){S.guide=true;if(!FUT)return;FUT.g.visible=true;FUT.g.position.set(x,groundY(x,z)+.05,z);FUT.g.rotation.y=face;FUT.hat.position.y=FUT.hatY+.24}
function updGuide(dt){if(!S.guide||!FUT)return;const g=FUT.g;g.position.y+=Math.sin(T*1.6)*.002;
  if(S.inTunnel&&!isPast()){const tx=GUIDE[Math.min(S.gi,GUIDE.length-1)];const d=g.position.x-tx;
    if(Math.abs(d)>.05){const st=Math.min(Math.abs(d),dt*2.4)*Math.sign(d);g.position.x-=st;g.rotation.y=-PI/2;g.position.z=lerp(g.position.z,-.9,dt)}
    else g.rotation.y=Math.atan2(S.x-g.position.x,S.z-g.position.z);
    if(S.gi<GUIDE.length-1&&S.x<GUIDE[S.gi]+7&&!S.train)S.gi++;goal()}}

/* ---- el tren fantasma llega a Las Cuevas ---- */
function ghostArrive(){S.ghost='arrive';GT.phase='arrive';GT.s=230;GT.v=13;AU.whistle(.6);subtitle('Desde el valle llega un silbato. Ningún tren pasa por acá desde 1984.',4);goal()}
function updGhost(dt){if(!GHOST)return;
  if(GT.phase==='arrive'){GT.v=Math.max(1.2,Math.min(13,GT.s*.11));GT.s=Math.max(0,GT.s-GT.v*dt);GHOST.visible=true;GHOST.position.set(-14+GT.s,0,0);GHOST.rotation.y=0;
    if(Math.random()<dt*10)smoke(-14+GT.s-3,4.6,0,.6,true);
    if(GT.s<=0){GT.phase='stop';S.ghost='stop';AU.whistle(.9);guideAt(LAST_CAR[0]+1.6,2.9,PI);goal();say(['El tren se detiene en el andén. Es azul y transparente: a través de los coches se ven las montañas.','En la puerta del último vagón, un señor de galera espera. Sin cabeza.'])}}
  else if(GT.phase==='stop'){GHOST.visible=true}
  else if(GT.phase==='tunnel'){const tr=S.train;if(!tr){GHOST.visible=false;return}tr.x+=16*dt;GHOST.visible=true;GHOST.rotation.y=PI;GHOST.position.set(tr.x,0,0);
    const d=S.x-(tr.x+10);AU.noise(.05,120,Math.min(.5,.6-Math.abs(d)/180));
    if(!tr.hit&&tr.x+11>=S.x-1){tr.hit=true;if(S.hiding){subtitle('El tren pasa a centímetros, como un viento helado. Adentro no va nadie.',3.4);tr.done=true}
      else{AU.sting();fadeTo('El tren pasa a través de Pedro. Un frío que no se va. Despierta en el refugio de atrás.',()=>{S.x=tr.back+1;S.z=1.6;S.yaw=yawFor(-1,0);S.pitch=0;tr.fired=false;S.train=null;GHOST.visible=false;goal()})}}
    if(tr.done&&tr.x>S.x+60){S.train=null;GHOST.visible=false;goal()}}
  else GHOST.visible=false}
function board(){S.ghost='board';
  say(['Pedro sube al último vagón. Adentro hace más frío que afuera. Los asientos están vacíos y el piso cruje.','El señor de la galera se sienta enfrente. Golpea dos veces el vidrio con los nudillos.','El tren arranca para el lado de la montaña. La tapia de hormigón se viene encima, y el tren la atraviesa como si fuera humo.'],
    ()=>fadeTo('Adentro, el tren frena de golpe. Las luces se apagan.',enterTunnel))}
function enterTunnel(){S.inTunnel=true;GT.phase='tunnel';GHOST.visible=false;S.x=TUN.x0-6;S.z=-.6;S.yaw=yawFor(-1,0);S.pitch=0;S.light=true;S.gi=0;guideAt(GUIDE[0],-.9,PI/2);setEra();goal();
  say(['Pedro está parado sobre las vías, en el túnel. El tren desapareció.','Más adelante, una luz azul: el Futre camina despacio para el lado de Chile, y cada tanto se da vuelta para esperarlo.'])}
function updTunnel(dt){if(!S.inTunnel||isPast())return;
  for(const tr of TRAINS){if(!tr.done&&!S.train&&S.x<tr.at&&!tr.fired&&mode==='play'){tr.fired=true;tr.hit=false;tr.x=S.x-120;S.train=tr;AU.whistle(.7);subtitle('Del fondo del túnel viene una luz. Y un ruido de rieles.',3);setTimeout(()=>subtitle('Futre: ¡Al refugio, muchacho!',2.4),1600);goal()}}
  if(S.x<LIMITE+1.5&&!S.crossed){S.crossed=true;cross1910()}}

/* ---- 1910: el primer tren ---- */
function cross1910(){fadeTo('Al pisar la raya pintada, el túnel se llena de luz.',()=>{S.era='past';S.guide=false;if(FUT)FUT.g.visible=false;S.x=LIMITE+11;S.z=-.4;S.yaw=yawFor(-1,0);S.pitch=0;setEra();goal();
  say(['Hay banderas de los dos países, faroles colgados, gente con sombrero que aplaude. Pasando la raya, humea una locomotora.','Junto al último coche, un muchacho de galera mira todo como si no lo pudiera creer.'])})}
function talkYoung(){if(S.galera){say([{w:'Arthur',t:'Ya me voy, muchacho. Por donde vine.'}]);return}
  if(!S.metYoung){S.metYoung=true;say([{w:'El muchacho de la galera',t:'¡Qué día! ¿Usted también viene a ver el primer tren?'},
    {w:'Arthur',t:'Arthur Whitley, auxiliar de contaduría. Dieciocho años. Vengo de Liverpool: bajé del barco en Valparaíso y me subí a este tren.'},
    {w:'Arthur',t:'Del otro lado me espera un puesto en el Ferrocarril Trasandino. Dicen que voy a pagar los sueldos de media cordillera.'},
    {w:'Arthur',t:'Usted me mira como si me conociera. ¿Nos vimos antes?'},
    {t:'¿Qué le decís?',c:[{l:'Contarle todo',f:tellAll},{l:'Decirle que no',f:()=>say([{w:'Arthur',t:'Qué raro. Tengo la sensación de que le debo algo. Y yo no me olvido de las caras.'}],farewell)}]}]);return}
  farewell()}
function tellAll(){say(['Pedro le cuenta. Cacheuta y el maletín. Guido, la paga y Kovač. Uspallata, la nieve de Punta de Vacas, Rosa y la capilla.',
  {w:'Arthur',t:'…Treinta y tres años de paga puntual, y al final me la cobran en Guido. No está mal, para un muchacho de Liverpool.'},
  {w:'Arthur',t:'¿Y la paga de octubre? ¿Llegó a la cuadrilla?'},'Pedro le dice que sí. Que llegó.',
  {w:'Arthur',t:'Entonces no le debo nada a nadie.'}],farewell)}
function farewell(){S.galera=true;goal();
  say([{w:'Arthur',t:'Tenga. Es de Londres. Mi madre dice que un hombre sin sombrero no es nadie, pero a mí ya no me va a hacer falta.'},
    'Le pone la galera en las manos. Es pesada, y está tibia.',{w:'Arthur',t:'Me vuelvo a casa. Por el mismo camino.'}],()=>{
    S.yLeave=0;AU.whisper();setTimeout(()=>subtitle('El muchacho camina hacia la raya pintada. Al cruzarla, la luz lo atraviesa.',3.6),300);
    setTimeout(()=>fadeTo('Los faroles se apagan uno por uno, del lado de Chile hasta el lado argentino.',wakeUp),5600)})}
function updYoung(dt){if(!PAG||!isPast())return;if(S.yLeave!==undefined&&S.galera){S.yLeave+=dt;PAG.g.rotation.y=-PI/2;PAG.g.position.x-=dt*1.1;const hat=PAG.g.children.find(c=>/galera/.test(c.name));if(hat)hat.visible=false;
    PAG.g.traverse(c=>{if(c.isMesh&&c.material){c.material.transparent=true;c.material.opacity=Math.max(0,1-Math.max(0,LIMITE-PAG.g.position.x)/3)}})}
  else{const d=Math.hypot(S.x-YW_P[0],S.z-YW_P[1]);const want=d<8?Math.atan2(S.x-YW_P[0],S.z-YW_P[1]):PI/2;PAG.g.rotation.y+=angDiff(want,PAG.g.rotation.y)*Math.min(1,dt*3)}}
function wakeUp(){S.inTunnel=false;S.awake=true;S.era='present';dawn=1;S.light=false;GT.phase='away';if(GHOST)GHOST.visible=false;S.guide=false;if(FUT)FUT.g.visible=false;
  S.x=PX+3.2;S.z=1.6;S.yaw=yawFor(1,.15);S.pitch=0;setEra();mode='play';
  say(['Pedro se despierta sentado contra la tapia del túnel. Es de día. El viento no para.','En las manos tiene una galera vieja, de Londres, con el forro gastado.'],()=>setTimeout(ending,1800))}

let TRANS=null;function travel(){}function endTravel(){TRANS=null;mode="play"}function poolAct(){}
/* ---- hoja, pilas, hotspots ---- */
let dawn=0;
function readPage(pg){S.pages.add(pg.id);AU.paper();$('#pageTag').textContent=pg.tag+' · HOJA '+(pg.id+1)+' DE 5';$('#pageTxt').textContent=pg.t;$('#page').hidden=false;mode='page';unlockPointer();goal();setTimeout(()=>$('#closePage').focus(),50)}
function closePage(){$('#page').hidden=true;mode='play';const n=S.pages.size;
  if(n===1)setTimeout(()=>{subtitle('Ya no le debo nada a nadie… casi.',3);AU.whisper()},900);
  if(n===3&&!S.ghost){setTimeout(()=>{guideAt(PX+4.5,-1.2,PI/2);subtitle('En la boca del túnel hay alguien parado. Una galera. Espera.',3.6)},700)}
  if(n===5)setTimeout(ghostArrive,1500);
  goal()}
function closeLetter(){$('#letter').hidden=true;mode='play'}
const HOT_L=[
 {p:[2,4.4],r:3,l:'Mirar',when:()=>!S.inTunnel,a:()=>say(['La estación de Las Cuevas. Piedra, chapa y nieve. Más allá de acá, la vía se mete en la montaña.'])},
 {p:[PX+2,0],r:3,l:'Mirar',when:()=>!S.inTunnel&&!isPast(),a:()=>say(S.awake?['La boca del túnel, tapiada. En la placa: 1910.']:['La boca del túnel de la cumbre. Una tapia de hormigón y una puertita con candado.','Del otro lado, la montaña respira: sale aire helado por las rendijas.'])},
 {p:[-25,25],r:3.4,l:'Mirar',when:()=>!S.inTunnel&&!isPast(),a:()=>say(['Las casas del personal del ferrocarril. Sin techo, sin puertas. La nieve entra por todos lados.'])},
 {p:[GAL[0],GAL[1]+GAL_D/2+.6],r:3,l:'Mirar',when:()=>!S.inTunnel&&!isPast(),a:()=>say(['El galpón de las máquinas. Adentro todavía hay olor a grasa y a carbón.'])},
 {p:[GARITA[0],GARITA[1]+.4],r:2.6,l:'Mirar',when:()=>!S.inTunnel&&!isPast(),a:()=>say(['La parada del micro sobre la Ruta 7. Pasan camiones para Chile con las cadenas puestas.'])},
 {p:LAST_CAR,r:2.8,l:'Subir al último vagón',when:()=>S.ghost==='stop',a:board},
 {p:[LIMITE+2,-2.2],r:2.4,l:'Mirar',when:()=>S.inTunnel&&!isPast(),a:()=>say(['El cartel del límite: ARGENTINA, CHILE. En el piso, una raya pintada.'])},
 {p:YW_P,r:2.2,l:'Hablar',when:()=>isPast()&&!S.galera,a:talkYoung},
];
const isHotIn=()=>true;
function curHot(){if(S.hiding)return{l:'Salir del refugio',a:unhide};let best=null,bs=-1;const fx=-Math.sin(S.yaw),fz=-Math.cos(S.yaw);
  const cands=HOT_L.filter(h=>!h.when||h.when());
  if(!isPast()&&!S.awake){if(!S.inTunnel){for(const pg of PAGES)if(!S.pages.has(pg.id))cands.push({p:pg.p,r:1.6,l:'Agarrar la hoja',a:()=>readPage(pg)});
      for(const pl of PILLS)if(!S.pills.has(pl.id))cands.push({p:pl.p,r:1.5,l:'Agarrar pilas',a:()=>{S.pills.add(pl.id);S.bat=1;AU.click();toast('PILAS NUEVAS PARA LA LINTERNA')}})}
    else for(const hd of HIDES)cands.push({p:hd.p,r:1.9,l:hd.l,a:()=>hideIn(hd)})}
  for(const h of cands){const dx=h.p[0]-S.x,dz=h.p[1]-S.z;const d=Math.hypot(dx,dz);if(d>h.r)continue;const fac=d<.6?1:(dx*fx+dz*fz)/d;if(fac<.35)continue;const sc=fac-d/h.r*.5;if(sc>bs){bs=sc;best=h}}return best}
