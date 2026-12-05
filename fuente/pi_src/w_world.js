/* ================= terrain (Puente del Inca) ================= */
// La vía corre de este (+x, Punta de Vacas) a oeste (-x, Las Cuevas) por z=0. Al norte (-z) la garganta del río Cuevas,
// con el puente natural en x=-20; del otro lado, la Ruta 7. Al sur, la estación, el hotel al pie del cerro y la capilla.
function polyInfo(P,x,z){let best=1e9,res=null,acc=0;for(let i=0;i<P.length-1;i++){const ax=P[i][0],az=P[i][1],bx=P[i+1][0],bz=P[i+1][1];const dx=bx-ax,dz=bz-az,L=Math.hypot(dx,dz);let t=((x-ax)*dx+(z-az)*dz)/(L*L);t=t<0?0:t>1?1:t;const px=ax+dx*t,pz=az+dz*t;const d=Math.hypot(x-px,z-pz);
    if(d<best){best=d;res={d:(dz*(x-ax)-dx*(z-az))/L,s:acc+t*L,px,pz,dx:dx/L,dz:dz/L,a:d,t}}acc+=L}return res}
function polyLen(P){let a=0;for(let i=0;i<P.length-1;i++)a+=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);return a}
function polyAt(P,s){for(let i=0;i<P.length-1;i++){const dx=P[i+1][0]-P[i][0],dz=P[i+1][1]-P[i][1],L=Math.hypot(dx,dz);if(s<=L||i===P.length-2){const t=Math.max(0,Math.min(1,s/L));return{x:P[i][0]+dx*t,z:P[i][1]+dz*t,dx:dx/L,dz:dz/L}}s-=L}}
function toLocal(cx,cz,a,x,z){const dx=x-cx,dz=z-cz,c=Math.cos(a),s=Math.sin(a);return [dx*c-dz*s,dx*s+dz*c]}
function toWorld(cx,cz,a,lx,lz){const c=Math.cos(a),s=Math.sin(a);return [cx+lx*c+lz*s,cz-lx*s+lz*c]}
const yawFor=(dx,dz)=>Math.atan2(-dx,-dz);
const TRACK=[[-260,0],[260,0]];
const GZ=-34;                                      // eje del río Cuevas en el fondo de la garganta
const RIO=[[-260,GZ+1],[260,GZ-1]],RW=3,RIO_Y=-8.6;
const PB={x0:-25.6,x1:-14.4,z0:-50,z1:-18};        // el puente natural (por arriba se camina)
const PB_TOP=[[-52,.2],[-46,.6],[-40,.9],[-34,1.1],[-28,.9],[-22,.5],[-16,.2]];
const BAN=[-8,-28],BAN_Y=-8;                       // los baños termales, abajo
const POOL=[-8.5,-28];                             // la pileta: el portal
const RAMP={a:[8,-21.5],b:[-2.5,-27.4],w:1.3};     // el sendero que baja a los baños
const HOT=[-14,38],HW_=36,HD_=12;                  // el hotel (1965)
const CAP=[30,24],CAP_DOOR=[30,18.6];              // la capilla
const RUTA_Z=-62,GARITA=[-6,-58.5];
const PLAIN={x0:-150,x1:140,z0:-80,z1:54};
function rampK(x,z){const A=RAMP.a,B=RAMP.b,dx=B[0]-A[0],dz=B[1]-A[1],L2=dx*dx+dz*dz;let t=((x-A[0])*dx+(z-A[1])*dz)/L2;const tc=Math.max(0,Math.min(1,t));const px=A[0]+dx*tc,pz=A[1]+dz*tc;const d=Math.hypot(x-px,z-pz);return {d,t:tc,inside:t>-.05&&t<1.05}}
function gorge(z,n){const d=Math.abs(z-GZ);if(d<3)return -9+(n-.5)*.2;if(d<8)return -8+(n-.5)*.3;if(d<12.5)return lerp(-8,0,sm(8,12.5,d))+(n-.5)*.8*Math.sin((d-8)/4.5*PI);return null}
function H(x,z){const n=fbm(x*.02,z*.02);let h=0;
  h+=Math.max(0,PLAIN.x0-x)*.3+Math.max(0,x-PLAIN.x1)*.3;
  h+=Math.max(0,z-PLAIN.z1)*.7+Math.max(0,z-PLAIN.z1-25)*.8;           // el cerro, al sur: de ahí baja el alud
  h+=Math.max(0,PLAIN.z0-z)*.5+Math.max(0,PLAIN.z0-z-30)*.8;
  h+=(n-.5)*(.8+Math.min(8,h*.1));
  if(Math.abs(z)<4)h=lerp(h,0,1-sm(2.5,4,Math.abs(z)));
  const flat=(cx,cz,hx,hz)=>{const dx=Math.max(0,Math.abs(x-cx)-hx),dz=Math.max(0,Math.abs(z-cz)-hz);return 1-sm(0,4,Math.hypot(dx,dz))};
  h=lerp(h,0,Math.max(flat(0,6,18,7),flat(HOT[0],HOT[1]-2,20,9),flat(CAP[0],CAP[1]-1,5,7)));
  const g=gorge(z,n);if(g!==null)h=Math.min(h,g);
  const r=rampK(x,z);if(r.inside&&r.d<RAMP.w+1.5){const y=lerp(0,BAN_Y,r.t);h=lerp(y,h,sm(RAMP.w,RAMP.w+1.5,r.d))}
  return h}
function bridgeTop(z){for(let i=0;i<PB_TOP.length-1;i++){const a=PB_TOP[i],b=PB_TOP[i+1];if(z>=a[0]&&z<=b[0])return lerp(a[1],b[1],(z-a[0])/(b[0]-a[0]))}return .2}
const inStation=(x,z)=>(x>-10&&x<10&&z>4.75&&z<11.25)||(x>CAP[0]-3&&x<CAP[0]+3&&z>CAP[1]-5&&z<CAP[1]+5)||(x>BAN[0]-5&&x<BAN[0]+5&&z>BAN[1]-2&&z<BAN[1]+2);
function groundY(x,z){
  if(x>-17&&x<17&&z>1.3&&z<5.9)return .3;
  if(x>-9.9&&x<9.9&&z>4.75&&z<11.25)return .3;
  if(x>CAP[0]-3&&x<CAP[0]+3&&z>CAP[1]-6&&z<CAP[1]+5)return .15;
  if(x>PB.x0+.3&&x<PB.x1-.3&&z>PB.z0&&z<PB.z1)return Math.max(H(x,z),bridgeTop(z)+.05);
  if(x>BAN[0]-4.8&&x<BAN[0]+4.8&&z>BAN[1]-1.8&&z<BAN[1]+1.8){if(Math.abs(x-POOL[0])<1.4&&Math.abs(z-POOL[1])<.9)return BAN_Y-.3;return BAN_Y}
  return Math.max(H(x,z),RIO_Y-.4)}
