/* ================= terrain (Cacheuta canyon) ================= */
// The canyon runs roughly north (-z) to south (+z). Track on the west slope, río Mendoza along the east cliffs.
const TRACK=[[-40,-260],[-10,-120],[8,0],[30,100],[62,170],[85,215],[100,245],[120,280],[160,330]];
const RIVER=[[-12,-300],[8,-170],[38,-80],[62,20],[95,120],[130,178],[184,238],[244,316]];
const RW=7,WATER_Y=-10.2;
function polyInfo(P,x,z){let best=1e9,res=null,acc=0;for(let i=0;i<P.length-1;i++){const ax=P[i][0],az=P[i][1],bx=P[i+1][0],bz=P[i+1][1];const dx=bx-ax,dz=bz-az,L=Math.hypot(dx,dz);let t=((x-ax)*dx+(z-az)*dz)/(L*L);t=t<0?0:t>1?1:t;const px=ax+dx*t,pz=az+dz*t;const d=Math.hypot(x-px,z-pz);
    if(d<best){best=d;res={d:(dz*(x-ax)-dx*(z-az))/L,s:acc+t*L,px,pz,dx:dx/L,dz:dz/L}}acc+=L}return res}
function polyLen(P){let a=0;for(let i=0;i<P.length-1;i++)a+=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);return a}
function polyAt(P,s){for(let i=0;i<P.length-1;i++){const dx=P[i+1][0]-P[i][0],dz=P[i+1][1]-P[i][1],L=Math.hypot(dx,dz);if(s<=L||i===P.length-2){const t=Math.max(0,Math.min(1,s/L));return{x:P[i][0]+dx*t,z:P[i][1]+dz*t,dx:dx/L,dz:dz/L}}s-=L}}
// local frames use three.js rotation.y: local (lx,lz) -> world
function toLocal(cx,cz,a,x,z){const dx=x-cx,dz=z-cz,c=Math.cos(a),s=Math.sin(a);return [dx*c-dz*s,dx*s+dz*c]}
function toWorld(cx,cz,a,lx,lz){const c=Math.cos(a),s=Math.sin(a);return [cx+lx*c+lz*s,cz-lx*s+lz*c]}
const yawFor=(dx,dz)=>Math.atan2(-dx,-dz);
// places (same numbers as the Blender scene, m_cacheuta.py)
const HOT_C=[125,238],HOT_A=-0.83;          // Gran Hotel: local x along the river, local -z faces the river
const BANOS=[152.4,226.6],TERMAS=[154,228.3];
const TOWER=[94.2,216.2],TOWER_A=2.034;
const HALT=[92.9,223.6],HALT_A=2.034;       // apeadero de las termas: local -z faces the track
const STAIR=[95.5,223.5],STAIR_A=-0.684,STAIR_L=16.9;
const STATION=[-1,0],STATION_A=0.217;
const BRIDGE=[8,-170],BRIDGE_A=0.3215,BRIDGE_Y=-1;
const MODERN=[136,252];
const HW=(lx,lz)=>toWorld(HOT_C[0],HOT_C[1],HOT_A,lx,lz);
const PADS=[
  {c:HOT_C,a:HOT_A,x0:-50,x1:45,z0:12.5,z1:30,y:0,fe:1.5},                 // bench along the track, behind the hotel
  {c:HOT_C,a:HOT_A,x0:-38,x1:38,z0:-20,z1:11,y:-5,fe:1},                   // hotel terrace level
  {c:HOT_C,a:HOT_A,x0:-28,x1:38,z0:-38,z1:-21,y:-7,fe:1.5},                // baths, by the river
  {c:HOT_C,a:HOT_A,x0:31,x1:37,z0:-27,z1:-17,y:(lx,lz)=>lerp(-5,-7,sm(-18,-26,lz)),fe:1}, // ramp hotel -> baths
  {c:STAIR,a:STAIR_A,x0:-.5,x1:STAIR_L+2,z0:-1.7,z1:1.7,y:lx=>-5*Math.max(0,Math.min(1,lx/STAIR_L)),fe:1.2},
  {c:HALT,a:HALT_A,x0:-13,x1:13,z0:-2.5,z1:2.5,y:0,fe:1.5},
  {c:TOWER,a:TOWER_A,x0:-3,x1:3,z0:-3,z1:3,y:-5,fe:1},
  {c:STATION,a:STATION_A,x0:-8,x1:11,z0:-15,z1:15,y:0,fe:3},
  {c:BRIDGE,a:BRIDGE_A,x0:25,x1:42,z0:-3,z1:3,y:BRIDGE_Y,fe:4},
  {c:BRIDGE,a:BRIDGE_A,x0:-42,x1:-25,z0:-3,z1:3,y:BRIDGE_Y,fe:4}];
function H(x,z){const t=polyInfo(TRACK,x,z),r=polyInfo(RIVER,x,z);const n=fbm(x*.025,z*.025);let h;
  if(r.d>RW){const e=r.d-RW;h=WATER_Y-.6+sm(0,5,e)*2.5+sm(2,34,e)*(85+n*70)}
  else if(r.d>=-RW){const k=Math.abs(r.d)/RW;h=-12.6+k*k*1.8}
  else if(t.d<0){const w=-t.d;h=sm(4,70,w)*(62+n*50)+(n-.5)*1.4*sm(3,9,w)}
  else{const dB=-r.d-RW;h=-6*sm(5,16,t.d)+(n-.5)*.9*sm(6,14,t.d)*sm(3,9,dB);h=lerp(WATER_Y-.4,h,sm(0,8,dB))}
  if(Math.abs(t.d)<3.6)h=lerp(h,0,1-sm(2.2,3.6,Math.abs(t.d)));
  for(const p of PADS){const q=toLocal(p.c[0],p.c[1],p.a,x,z);const dx=Math.max(p.x0-q[0],0,q[0]-p.x1),dz=Math.max(p.z0-q[1],0,q[1]-p.z1);const d=Math.hypot(dx,dz);if(d>=p.fe)continue;
    const y=typeof p.y==='function'?p.y(Math.max(p.x0,Math.min(p.x1,q[0])),Math.max(p.z0,Math.min(p.z1,q[1]))):p.y;h=lerp(h,y,1-sm(0,p.fe,d))}
  return h}
const inStation=()=>false;
function groundY(x,z){let q;
  q=toLocal(HALT[0],HALT[1],HALT_A,x,z);if(Math.abs(q[0])<12&&Math.abs(q[1])<1.8)return .45;
  q=toLocal(STATION[0],STATION[1],STATION_A,x,z);if(q[0]>3.5&&q[0]<7.5&&Math.abs(q[1])<11)return .45;
  q=toLocal(STAIR[0],STAIR[1],STAIR_A,x,z);if(q[0]>0&&q[0]<STAIR_L&&Math.abs(q[1])<1.5)return -5*q[0]/STAIR_L;
  q=toLocal(BRIDGE[0],BRIDGE[1],BRIDGE_A,x,z);if(Math.abs(q[0])<28&&Math.abs(q[1])<.95){const t=q[0]/28;return BRIDGE_Y-.7*(1-t*t)+.03}
  const h=H(x,z);return Math.max(h,WATER_Y-1.15)}
