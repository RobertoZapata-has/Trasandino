/* ================= terrain (valle de Uspallata) ================= */
// La vía corre de este (+x, hacia Guido y Mendoza) a oeste (-x, hacia Río Blanco y Chile) por z=0.
// El pueblo al sur (+z), con la Ruta 7 más abajo. Al norte (-z), la calle de los álamos y la acequia suben hasta las Bóvedas.
// El cementerio al oeste del pueblo. Mismos números que la escena de Blender (m_uspallata.py).
function polyInfo(P,x,z){let best=1e9,res=null,acc=0;for(let i=0;i<P.length-1;i++){const ax=P[i][0],az=P[i][1],bx=P[i+1][0],bz=P[i+1][1];const dx=bx-ax,dz=bz-az,L=Math.hypot(dx,dz);let t=((x-ax)*dx+(z-az)*dz)/(L*L);t=t<0?0:t>1?1:t;const px=ax+dx*t,pz=az+dz*t;const d=Math.hypot(x-px,z-pz);
    if(d<best){best=d;res={d:(dz*(x-ax)-dx*(z-az))/L,s:acc+t*L,px,pz,dx:dx/L,dz:dz/L,a:d}}acc+=L}return res}
function polyLen(P){let a=0;for(let i=0;i<P.length-1;i++)a+=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);return a}
function polyAt(P,s){for(let i=0;i<P.length-1;i++){const dx=P[i+1][0]-P[i][0],dz=P[i+1][1]-P[i][1],L=Math.hypot(dx,dz);if(s<=L||i===P.length-2){const t=Math.max(0,Math.min(1,s/L));return{x:P[i][0]+dx*t,z:P[i][1]+dz*t,dx:dx/L,dz:dz/L}}s-=L}}
function toLocal(cx,cz,a,x,z){const dx=x-cx,dz=z-cz,c=Math.cos(a),s=Math.sin(a);return [dx*c-dz*s,dx*s+dz*c]}
function toWorld(cx,cz,a,lx,lz){const c=Math.cos(a),s=Math.sin(a);return [cx+lx*c+lz*s,cz-lx*s+lz*c]}
const yawFor=(dx,dz)=>Math.atan2(-dx,-dz);
const TRACK=[[-260,0],[260,0]];
const ACQ=[[-14,-190],[-14,-7],[70,-7]];        // la acequia: baja de la sierra, pasa por las Bóvedas y dobla junto a la vía
const ACQ_W=.75,ACQ_Y=-.32;
const CMP=[-14,-100];                             // la compuerta de la acequia, frente a las Bóvedas: el portal
const BOV_X=[-46,-38,-30,-22],BOV_Z=-108,BOV_R=3.2;
const BOL=[24,26];                                // boliche "La Amistad"
const CEM={x:-92,z:36,w:22,d:16},NN=[-97.5,41];   // cementerio y la cruz sin nombre
const RUTA_Z=70;                                  // Ruta 7 (hoy, asfalto)
const CALLE_Z=20.5;                               // la calle de tierra del pueblo
const ALAMOS_X=-20;                               // la calle de los álamos, de la estación a las Bóvedas
const CASAS=[[-30,28.5,0,7,5],[-16,29,.05,6,5],[46,28,-.04,8,5.5],[60,28.5,0,6.5,5],[-44,28,.03,6,4.5],[-4,-112,PI,7,5]];
const PLAIN={x0:-150,x1:140,z0:-160,z1:110};
function H(x,z){const n=fbm(x*.018,z*.018);let h=0;
  h+=Math.max(0,PLAIN.x0-x)*.22+Math.max(0,PLAIN.x0-x-40)*.4;
  h+=Math.max(0,x-PLAIN.x1)*.2+Math.max(0,x-PLAIN.x1-50)*.4;
  h+=Math.max(0,z-PLAIN.z1)*.25+Math.max(0,z-PLAIN.z1-40)*.5;
  h+=Math.max(0,PLAIN.z0-z)*.3+Math.max(0,PLAIN.z0-z-40)*.55;
  h+=(n-.5)*(.7+Math.min(5,h*.1));
  // el andén y la vía a nivel 0
  if(Math.abs(z)<4)h=lerp(h,0,1-sm(2.5,4,Math.abs(z)));
  // alrededor de los edificios, plano
  const flat=(cx,cz,hx,hz)=>{const dx=Math.max(0,Math.abs(x-cx)-hx),dz=Math.max(0,Math.abs(z-cz)-hz);return 1-sm(0,4,Math.hypot(dx,dz))};
  const f=Math.max(flat(0,6,18,7),flat(BOL[0],BOL[1],8,6),flat(-34,BOV_Z,22,8),flat(CEM.x,CEM.z,12,9));
  h=lerp(h,0,f);
  // la acequia: un canal angosto con agua
  const a=polyInfo(ACQ,x,z).a;if(a<1.6)h=lerp(-.72,h,sm(.55,1.5,a));
  return h}
const inStation=(x,z)=>x>-14&&x<14&&z>4.75&&z<11.25;
function groundY(x,z){
  if(x>-17&&x<17&&z>1.3&&z<5.9)return .3;             // andén
  if(x>-9.9&&x<9.9&&z>4.75&&z<11.25)return .3;        // piso de la estación
  if(x>BOL[0]-7.5&&x<BOL[0]+7.5&&z>BOL[1]-5&&z<BOL[1]+5)return .15;   // vereda y piso del boliche
  return H(x,z)}
