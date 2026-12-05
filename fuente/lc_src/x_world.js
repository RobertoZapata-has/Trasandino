/* ================= terrain (Las Cuevas, la última estación argentina) ================= */
// La vía viene del este (+x, Puente del Inca) y al oeste se mete en la montaña por la boca del túnel de la cumbre (x=-120).
// Adentro, el túnel sigue recto hasta el límite con Chile (x=-360) y más allá. Al sur, las casas y la Ruta 7; al norte, el galpón.
function polyInfo(P,x,z){let best=1e9,res=null,acc=0;for(let i=0;i<P.length-1;i++){const ax=P[i][0],az=P[i][1],bx=P[i+1][0],bz=P[i+1][1];const dx=bx-ax,dz=bz-az,L=Math.hypot(dx,dz);let t=((x-ax)*dx+(z-az)*dz)/(L*L);t=t<0?0:t>1?1:t;const px=ax+dx*t,pz=az+dz*t;const d=Math.hypot(x-px,z-pz);
    if(d<best){best=d;res={d:(dz*(x-ax)-dx*(z-az))/L,s:acc+t*L,px,pz,dx:dx/L,dz:dz/L,a:d,t}}acc+=L}return res}
function polyLen(P){let a=0;for(let i=0;i<P.length-1;i++)a+=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);return a}
function polyAt(P,s){for(let i=0;i<P.length-1;i++){const dx=P[i+1][0]-P[i][0],dz=P[i+1][1]-P[i][1],L=Math.hypot(dx,dz);if(s<=L||i===P.length-2){const t=Math.max(0,Math.min(1,s/L));return{x:P[i][0]+dx*t,z:P[i][1]+dz*t,dx:dx/L,dz:dz/L}}s-=L}}
function toLocal(cx,cz,a,x,z){const dx=x-cx,dz=z-cz,c=Math.cos(a),s=Math.sin(a);return [dx*c-dz*s,dx*s+dz*c]}
function toWorld(cx,cz,a,lx,lz){const c=Math.cos(a),s=Math.sin(a);return [cx+lx*c+lz*s,cz-lx*s+lz*c]}
const yawFor=(dx,dz)=>Math.atan2(-dx,-dz);
const PX=-120;                                         // cara de la boca del túnel
const TUN={x0:-120.6,x1:-540,hw:2.6,spring:4.6};       // interior: 5,2 m de ancho, arco desde 4,6 m
const REFUGIOS=[-170,-210,-250,-290,-330];             // nichos de refugio en la pared sur
const LIMITE=-360;                                      // el límite con Chile, adentro del túnel
const TRACK=[[-600,0],[260,0]];
const LC_CASAS=[[-40,26,0,6.5,5],[-25,27,.04,6,5],[30,25,-.03,7,5],[46,26,0,6,4.5]];
const GAL=[58,-16],GAL_W=20,GAL_D=9;
const RUTA_Z=60,CALLE_Z=18,GARITA=[38,54];
const PLAIN={x0:-120,x1:150,z0:-48,z1:72};
function H(x,z){const n=fbm(x*.02,z*.02);let h=0;
  const x0=PX-.5+Math.max(0,Math.abs(z)-7)*.9;           // la montaña del túnel, con la trinchera de la boca
  h+=sm(x0,x0-3,x)*13+Math.max(0,x0-3-x)*1.1;
  h+=Math.max(0,x-PLAIN.x1)*.3;
  h+=Math.max(0,z-PLAIN.z1)*.6+Math.max(0,z-PLAIN.z1-30)*.8;
  h+=Math.max(0,PLAIN.z0-z)*.6+Math.max(0,PLAIN.z0-z-30)*.9;
  h+=(n-.5)*(.9+Math.min(8,h*.1));
  if(Math.abs(z)<4&&x>x0)h=lerp(h,0,1-sm(2.5,4,Math.abs(z)));
  const flat=(cx,cz,hx,hz)=>{const dx=Math.max(0,Math.abs(x-cx)-hx),dz=Math.max(0,Math.abs(z-cz)-hz);return 1-sm(0,4,Math.hypot(dx,dz))};
  h=lerp(h,0,Math.max(flat(0,6,18,7),flat(GAL[0],GAL[1],GAL_W/2+2,GAL_D/2+2),flat(PX+6,0,5,7)*(x>PX?1:0)));
  return h}
const inTunnel=(x,z)=>x<TUN.x0&&Math.abs(z)<TUN.hw+1.4;
const inStation=(x,z)=>(x>-10&&x<10&&z>4.75&&z<11.25)||inTunnel(x,z);
function groundY(x,z){
  if(inTunnel(x,z))return 0;
  if(x>-17&&x<17&&z>1.3&&z<5.9)return .3;
  if(x>-9.9&&x<9.9&&z>4.75&&z<11.25)return .3;
  return H(x,z)}
