/* ================= terrain (Punta de Vacas, invierno) ================= */
// La vía corre de este (+x, hacia Uspallata y Mendoza) a oeste (-x, hacia Puente del Inca y Chile) por z=0.
// Al norte (-z) los ríos: el Cuevas baja del oeste, el Vacas del norte, y desde acá sigue el río Mendoza.
// Al oeste, el cobertizo contra la nieve tapa la vía 90 metros. Al sur, las casas, la aduana y la Ruta 7.
function polyInfo(P,x,z){let best=1e9,res=null,acc=0;for(let i=0;i<P.length-1;i++){const ax=P[i][0],az=P[i][1],bx=P[i+1][0],bz=P[i+1][1];const dx=bx-ax,dz=bz-az,L=Math.hypot(dx,dz);let t=((x-ax)*dx+(z-az)*dz)/(L*L);t=t<0?0:t>1?1:t;const px=ax+dx*t,pz=az+dz*t;const d=Math.hypot(x-px,z-pz);
    if(d<best){best=d;res={d:(dz*(x-ax)-dx*(z-az))/L,s:acc+t*L,px,pz,dx:dx/L,dz:dz/L,a:d}}acc+=L}return res}
function polyLen(P){let a=0;for(let i=0;i<P.length-1;i++)a+=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);return a}
function polyAt(P,s){for(let i=0;i<P.length-1;i++){const dx=P[i+1][0]-P[i][0],dz=P[i+1][1]-P[i][1],L=Math.hypot(dx,dz);if(s<=L||i===P.length-2){const t=Math.max(0,Math.min(1,s/L));return{x:P[i][0]+dx*t,z:P[i][1]+dz*t,dx:dx/L,dz:dz/L}}s-=L}}
function toLocal(cx,cz,a,x,z){const dx=x-cx,dz=z-cz,c=Math.cos(a),s=Math.sin(a);return [dx*c-dz*s,dx*s+dz*c]}
function toWorld(cx,cz,a,lx,lz){const c=Math.cos(a),s=Math.sin(a);return [cx+lx*c+lz*s,cz-lx*s+lz*c]}
const yawFor=(dx,dz)=>Math.atan2(-dx,-dz);
const TRACK=[[-260,0],[260,0]];
const RIO=[[-260,-40],[-120,-37],[-50,-36],[40,-39],[260,-46]];      // el Cuevas y, desde la junta, el Mendoza
const RIO_V=[[-62,-260],[-58,-120],[-50,-38]];                        // el río Vacas, que baja del norte
const RW=5,RIO_Y=-1.6;
const REM=[-50,-30];                                                  // el remanso: el portal
const COB={x0:-150,x1:-60,zs:3.4,zn:-2.9},NICHOS=[-135,-112,-75];
const ADU=[30,24];                                                    // aduana y gendarmería
const PV_CASAS=[[-30,26,0,6.5,5],[-15,27,.04,6,5],[58,25,-.03,7,5],[72,26,0,6,4.5]];
const RUTA_Z=60,CALLE_Z=18;
const PLAIN={x0:-170,x1:150,z0:-34,z1:74};
function H(x,z){const n=fbm(x*.02,z*.02);let h=0;
  h+=Math.max(0,PLAIN.x0-x)*.3+Math.max(0,x-PLAIN.x1)*.3;
  h+=Math.max(0,z-PLAIN.z1)*.55+Math.max(0,z-PLAIN.z1-30)*.9;             // la ladera sur, empinada
  h+=Math.max(0,-z-60)*.5+Math.max(0,-z-90)*.9;                          // del otro lado del río, la ladera norte
  h+=(n-.5)*(.9+Math.min(8,h*.12));
  if(Math.abs(z)<4)h=lerp(h,0,1-sm(2.5,4,Math.abs(z)));
  const flat=(cx,cz,hx,hz)=>{const dx=Math.max(0,Math.abs(x-cx)-hx),dz=Math.max(0,Math.abs(z-cz)-hz);return 1-sm(0,4,Math.hypot(dx,dz))};
  h=lerp(h,0,Math.max(flat(0,6,18,7),flat(ADU[0],ADU[1],9,6),flat(-105,0,48,5)));
  const r=Math.min(polyInfo(RIO,x,z).a,polyInfo(RIO_V,x,z).a*1.15);if(r<RW+6)h=lerp(-2.6,h,sm(RW-1.5,RW+6,r));
  return h}
const inStation=(x,z)=>(x>-10&&x<10&&z>4.75&&z<11.25)||(x>COB.x0&&x<COB.x1&&z>COB.zn&&z<COB.zs);
function groundY(x,z){
  if(x>-17&&x<17&&z>1.3&&z<5.9)return .3;
  if(x>-9.9&&x<9.9&&z>4.75&&z<11.25)return .3;
  return Math.max(H(x,z),RIO_Y-.6)}
