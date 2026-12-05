/* ================= terrain mesh (heights computed once, two colourings) ================= */
const TER={x0:-120,x1:300,z0:-330,z1:400,step:2.5};
function terrainPair(){const nx=Math.round((TER.x1-TER.x0)/TER.step),nz=Math.round((TER.z1-TER.z0)/TER.step);const hs=new Float32Array((nx+1)*(nz+1));
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++)hs[j*(nx+1)+i]=H(TER.x0+i*TER.step,TER.z0+j*TER.step);
  const hAt=(i,j)=>hs[Math.max(0,Math.min(nz,j))*(nx+1)+Math.max(0,Math.min(nx,i))];
  const out={};
  for(const e of['present','past']){const pr=e==='present';const g=new THREE.PlaneGeometry(TER.x1-TER.x0,TER.z1-TER.z0,nx,nz);g.rotateX(-PI/2);const p=g.attributes.position,col=[];
    const sand=C(pr?'#b09a7c':'#c4a57a'),sand2=C(pr?'#9c876c':'#b3956c'),scrub=C(pr?'#77805a':'#7f9450'),rock=C(pr?'#86706a':'#9c7a66'),rockD=C(pr?'#5f4e4c':'#6e5650'),ball=C(pr?'#7d766c':'#8d877d'),grav=C('#a9a399'),high=C('#9a8580'),lawn=C('#86a050');const tmp=new THREE.Color();
    for(let k=0;k<p.count;k++){const i=k%(nx+1),j=F(k/(nx+1));const x=TER.x0+i*TER.step,z=TER.z0+j*TER.step;const y=hAt(i,j);p.setX(k,x);p.setY(k,y);p.setZ(k,z);
      const n=vn(x*.07,z*.07,7),n2=vn(x*.21,z*.21,8),slope=(Math.abs(hAt(i+1,j)-hAt(i-1,j))+Math.abs(hAt(i,j+1)-hAt(i,j-1)))/TER.step*1.0;
      tmp.copy(sand).lerp(sand2,n2);if(n>.58)tmp.lerp(scrub,sm(.58,.7,n)*.8);
      if(slope>.7)tmp.lerp(rock,sm(.7,1.6,slope));if(slope>2.2)tmp.lerp(rockD,sm(2.2,3.5,slope)*.7);if(y>40)tmp.lerp(high,sm(40,90,y)*.6);
      const rv=polyInfo(RIVER,x,z);if(Math.abs(rv.d)<RW+5&&y<-8.6)tmp.lerp(grav,.75);
      const t=polyInfo(TRACK,x,z);if(Math.abs(t.d)<1.7)tmp.copy(ball).lerp(sand2,n2*.25);
      if(!pr){const q=toLocal(HOT_C[0],HOT_C[1],HOT_A,x,z);if(q[0]>-36&&q[0]<36&&q[1]>-38&&q[1]<-20.5&&slope<.3)tmp.lerp(lawn,.6)}
      col.push(tmp.r,tmp.g,tmp.b)}
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
    const m=new THREE.Mesh(g,toon({vc:true,ao:0,paint:1.3}));m.receiveShadow=true;out[e]=m}
  return out}

/* ================= water: the river (and the flood) ================= */
function flashGLSL(){return `uniform vec3 uFL,uFD;uniform float uFOn;
  float flashAt(vec3 w){vec3 v=w-uFL;float d=length(v);float c=dot(v/d,uFD);return uFOn*smoothstep(.86,.95,c)*(1.0-smoothstep(4.0,24.0,d));}`}
const RLEN=polyLen(RIVER);
function riverFrame(s){const a=polyAt(RIVER,Math.max(0,s-8)),b=polyAt(RIVER,Math.min(RLEN,s+8)),p=polyAt(RIVER,Math.max(0,Math.min(RLEN,s)));let dx=b.x-a.x,dz=b.z-a.z;const L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;
  return{x:p.x+(s<0?dx*s:s>RLEN?dx*(s-RLEN):0),z:p.z+(s<0?dz*s:s>RLEN?dz*(s-RLEN):0),dx,dz,ex:dz,ez:-dx}} // e = east unit vector
function buildRiver(){const W=72,N=Math.ceil((RLEN+120)/3),pos=[],sw=[],idx=[];
  for(let i=0;i<=N;i++){const s=-60+i*3;const f=riverFrame(s);for(const w of[-W,-RW-3,-RW,0,RW,RW+3,W]){pos.push(f.x+f.ex*w,0,f.z+f.ez*w);sw.push(s,w)}}
  const C7=7;for(let i=0;i<N;i++)for(let k=0;k<C7-1;k++){const a=i*C7+k,b=a+C7;idx.push(a,b,a+1,b,b+1,a+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aSW',new THREE.Float32BufferAttribute(sw,2));g.setIndex(idx);
  const m=new THREE.ShaderMaterial({fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{uTime:{value:0},uA:{value:C('#6f98a6')},uB:{value:C('#a9c7cc')},uF:{value:C('#eef4f0')},uM:{value:C('#6b4a30')},uK:{value:1},uFlood:{value:0}}]),
    vertexShader:'attribute vec2 aSW;varying vec2 vSW;\n#include <fog_pars_vertex>\nvoid main(){vSW=aSW;vec4 w=modelMatrix*vec4(position,1.0);vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader:`uniform float uTime,uK,uFlood;uniform vec3 uA,uB,uF,uM;varying vec2 vSW;${NOISE_GLSL}\n#include <fog_pars_fragment>\nvoid main(){float s=vSW.x,w=vSW.y;float sp=1.4+uFlood*3.5;
      float n=tn(vec2(w*.35,s*.18+uTime*sp))*.6+tn(vec2(w*.9,s*.5+uTime*sp*1.6))*.4;vec3 c=mix(uA,uB,step(.55,n));float f=step(.78,tn(vec2(w*1.2,s*.9+uTime*sp*2.0)));
      float edge=smoothstep(${(RW-1.6).toFixed(1)},${(RW+.4).toFixed(1)},abs(w))*(1.0-uFlood);c=mix(c,uF,max(f*.85,edge));
      vec3 m=mix(uM,uM*1.3,step(.5,n));m=mix(m,vec3(.78,.7,.6),f*.55);c=mix(c,m,uFlood);gl_FragColor=vec4(c*uK,1.0);\n#include <fog_fragment>\n}`});
  const me=new THREE.Mesh(g,m);me.position.y=WATER_Y;me.frustumCulled=false;WATER=m;RIVERMESH=me;return me}
let RIVERMESH=null,FRONT=null;
function buildFront(){const gr=new THREE.Group();const mud=toon({color:C('#6b4a30'),ao:0,paint:1.6}),foam=toon({color:C('#d8cdb8'),ao:0,paint:1.4});
  for(const [w,h] of [[52,1],[40,1.25],[26,1.45]]){const body=new THREE.Mesh(new THREE.BoxGeometry(10-h*2,h,w),mud);body.position.y=h/2;gr.add(body)}
  for(let i=0;i<18;i++){const b=new THREE.Mesh(new THREE.IcosahedronGeometry(1.4+Math.random()*1.6,0),Math.random()<.55?foam:mud);b.position.set(-3+Math.random()*6,1+Math.random()*.4,-25+i*2.9+Math.random()*2);b.userData.ph=Math.random()*6;gr.add(b)}
  gr.visible=false;return gr}

/* ================= track (metre gauge) along the polyline ================= */
function buildTrack(e){const pr=e==='present',gr=new THREE.Group();const r=rng(pr?41:42);const L=polyLen(TRACK);
  const sl=new THREE.BoxGeometry(.22,.13,1.7);const xs=[];for(let s=0;s<=L;s+=.62){if(pr&&r()<.12)continue;xs.push(s)}
  const im=new THREE.InstancedMesh(sl,toon({color:C(pr?'#5a4636':'#6b4a2e'),ao:0}),xs.length);const d=new THREE.Object3D();
  xs.forEach((s,i)=>{const p=polyAt(TRACK,s);d.position.set(p.x,.33,p.z);d.rotation.set(0,Math.atan2(-p.dz,p.dx)+(pr?(r()-.5)*.12:0),0);d.updateMatrix();im.setMatrixAt(i,d.matrix)});im.receiveShadow=true;gr.add(im);
  const rm=toon({color:C(pr?'#7a5440':'#8f8a86'),ao:0});
  for(let i=0;i<TRACK.length-1;i++){const a=TRACK[i],b=TRACK[i+1];const dx=b[0]-a[0],dz=b[1]-a[1],Lg=Math.hypot(dx,dz);const ux=dx/Lg,uz=dz/Lg;
    for(const o of[-.5,.5]){const rl=new THREE.Mesh(new THREE.BoxGeometry(Lg+.1,.12,.08),rm);rl.position.set((a[0]+b[0])/2+uz*o,.46,(a[1]+b[1])/2-ux*o);rl.rotation.y=Math.atan2(-dz,dx);rl.castShadow=true;gr.add(rl)}}
  return gr}

/* ================= vegetation ================= */
function slopeAt(x,z){return Math.abs(H(x+1.5,z)-H(x-1.5,z))+Math.abs(H(x,z+1.5)-H(x,z-1.5))}
function goodGround(x,z,maxSlope,maxY){const y=H(x,z);if(y<WATER_Y+.8||y>(maxY||40))return false;if(Math.abs(polyInfo(TRACK,x,z).d)<2.2)return false;if(blocked(x,z,.6))return false;return slopeAt(x,z)<(maxSlope||2.4)}
const VEG={grassMats:[]};
function grassMat(){return new THREE.ShaderMaterial({side:THREE.DoubleSide,fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{uTime:{value:0},uPlayer:{value:new THREE.Vector3()},uLight:{value:1},uTint:{value:new THREE.Color()},uFL:U.uFL,uFD:U.uFD,uFOn:U.uFOn}]),
    vertexShader:`attribute vec3 aCol;uniform float uTime;uniform vec3 uPlayer;varying float vT;varying vec3 vC;varying vec3 vW;\n#include <fog_pars_vertex>\n
      void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.0);float t=position.y;
        float wv=sin(uTime*1.9+w.x*.32+w.z*.22)*.55+sin(uTime*3.4+w.x*.9+w.z*.5)*.2;
        float gust=pow(max(0.0,sin(uTime*.55+w.x*.045-w.z*.02)),6.0);
        w.x+=(wv*.16+gust*.55)*t*t;w.z+=(wv*.08+gust*.15)*t*t;
        vec2 dp=w.xz-uPlayer.xz;float dd=length(dp);w.xz+=dp/(dd+.001)*(1.0-smoothstep(.0,1.0,dd))*.4*t;
        vT=t;vC=aCol*(1.0+gust*.25*t);vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}`,
    fragmentShader:`uniform float uLight;uniform vec3 uTint;varying float vT;varying vec3 vC;varying vec3 vW;${NOISE_GLSL}${flashGLSL()}\n#include <fog_pars_fragment>\n
      void main(){vec3 c=vC*mix(.5,1.08,smoothstep(0.0,1.0,vT));float pn=tn(vW.xz*.35);c*=.9+pn*.2;c=mix(c*uTint,c,smoothstep(.15,.7,vT))*uLight;c+=vC*flashAt(vW)*1.3;gl_FragColor=vec4(c,1.0);\n#include <fog_fragment>\n}`})}
// regions: [x0,x1,z0,z1,weight]
const GRASS_REG=[[-30,45,-50,70,1],[20,80,60,180,.6],[60,180,170,290,1.3],[-40,40,-200,-60,.5]];
function buildGrass(e,N0,seed){const pr=e==='present';const r=rng(seed);
  const bg=new THREE.BufferGeometry();const w=.035;bg.setAttribute('position',new THREE.Float32BufferAttribute([-w,0,0, w,0,0, -w*.7,.45,0, w*.7,.45,0, 0,1,0],3));bg.setIndex([0,1,2,1,3,2,2,3,4]);
  const N=window.__TESTLITE?2500:window.__LOW?Math.round(N0*.45):N0,cols=[];const base=C(pr?'#c9b06a':'#a9b45c'),alt=C(pr?'#e2cf8e':'#cfcf7a'),dry=C('#b8955a');const tc=new THREE.Color();
  const tw=GRASS_REG.reduce((a,g)=>a+g[4]*(g[1]-g[0])*(g[3]-g[2]),0);
  let n=0,tries=0;const im=new THREE.InstancedMesh(bg,null,N);const d=new THREE.Object3D();
  while(n<N&&tries<N*8){tries++;let pick=r()*tw,R=GRASS_REG[0];for(const g of GRASS_REG){pick-=g[4]*(g[1]-g[0])*(g[3]-g[2]);if(pick<=0){R=g;break}}
    const x=R[0]+r()*(R[1]-R[0]),z=R[2]+r()*(R[3]-R[2]);
    const dens=vn(x*.09,z*.09,13);if(r()>sm(.25,.75,dens)+.05)continue;if(!goodGround(x,z,1.6,20))continue;
    const s=.32+r()*.5*(.6+dens);d.position.set(x,groundY(x,z)-.02,z);d.rotation.set((r()-.5)*.35,r()*PI,(r()-.5)*.35);d.scale.set(1+r()*.8,s,1);d.updateMatrix();im.setMatrixAt(n,d.matrix);
    tc.copy(base).lerp(alt,r()).lerp(dry,r()*.3*(pr?1:.3));cols.push(tc.r,tc.g,tc.b);n++}
  im.count=n;bg.setAttribute('aCol',new THREE.InstancedBufferAttribute(new Float32Array(cols.concat(new Array((N-n)*3).fill(0))),3));
  im.material=grassMat();VEG.grassMats.push(im.material);im.frustumCulled=false;return im}
function blobGeo(seed,parts,elong){const r=rng(seed);const geos=[];for(let i=0;i<parts;i++){const g=new THREE.IcosahedronGeometry(.5+r()*.25,1);g.translate((r()-.5)*.7,.35+r()*.35*(elong||1)+i*.18*(elong||0),(r()-.5)*.7);geos.push(g)}
  let pos=[];for(const g of geos){const gg=g.index?g.toNonIndexed():g;pos.push(...gg.attributes.position.array)}
  const m=new THREE.BufferGeometry();m.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));m.computeVertexNormals();
  const p=m.attributes.position,n=m.attributes.normal;for(let i=0;i<p.count;i++){const v=new THREE.Vector3(p.getX(i),p.getY(i)-.45,p.getZ(i)).normalize();const o=new THREE.Vector3(n.getX(i),n.getY(i),n.getZ(i));o.lerp(v,.75).normalize();n.setXYZ(i,o.x,o.y,o.z)}
  return m}
function buildBushes(e,N0,seed){const pr=e==='present';const r=rng(seed);const N=window.__LOW?Math.round(N0*.5):N0;
  const im=new THREE.InstancedMesh(blobGeo(5,3,0),toon({color:0xffffff,ao:0,wind:.09}),N);const d=new THREE.Object3D();const c1=C(pr?'#6f7a44':'#6f8a45'),c2=C(pr?'#8a8f52':'#8aa257'),c3=C('#8a7a4a');const tc=new THREE.Color();let n=0;
  for(let i=0;i<N*8&&n<N;i++){const x=-90+r()*340,z=-220+r()*540;if(!goodGround(x,z,3.2,45))continue;
    const y=H(x,z);const s=.45+r()*.9;d.position.set(x,y-.1,z);d.rotation.set(0,r()*PI*2,0);d.scale.set(s*(1+r()*.5),s*(.6+r()*.4),s*(1+r()*.5));d.updateMatrix();im.setMatrixAt(n,d.matrix);
    tc.copy(c1).lerp(c2,r()).lerp(c3,r()*.35);im.setColorAt(n,tc);n++}
  im.count=n;im.castShadow=true;im.receiveShadow=true;return im}
function buildTrees(e,pts,seed,hmin){const pr=e==='present';const gr=new THREE.Group();const r=rng(seed);pts=pts.filter(()=>!(pr&&r()<.45));
  const can=new THREE.InstancedMesh(blobGeo(9,4,1.1),toon({color:0xffffff,ao:0,wind:.05}),pts.length);const tr=new THREE.InstancedMesh(new THREE.CylinderGeometry(.12,.2,1,6),toon({color:C('#5d4a3a'),ao:0}),pts.length);
  const d=new THREE.Object3D();const c1=C(pr?'#4f6a36':'#4f7a34'),c2=C(pr?'#6f8348':'#6a9440');const tc=new THREE.Color();
  pts.forEach(([x,z],i)=>{const h=(hmin||10)+r()*4;const y=H(x,z);d.position.set(x,y+h*.5,z);d.rotation.set(0,0,0);d.scale.set(1,h,1);d.updateMatrix();tr.setMatrixAt(i,d.matrix);
    d.position.set(x,y+2.2,z);d.rotation.set(0,r()*6,0);d.scale.set(2.4+r()*.6,h*.9,2.4+r()*.6);d.updateMatrix();can.setMatrixAt(i,d.matrix);tc.copy(c1).lerp(c2,r());can.setColorAt(i,tc)});
  can.castShadow=tr.castShadow=true;gr.add(tr,can);return gr}
function treePoints(){const P=[];for(let u=-26;u<=36;u+=4.6)P.push(HW(u,-36.5));for(let z=-12;z<=12;z+=3.2)P.push(toWorld(STATION[0],STATION[1],STATION_A,-6.5,z));for(let u=-34;u<=40;u+=7)P.push(HW(u,22));return P}
function buildRocks(N,seed){const r=rng(seed);const im=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),toon({color:0xffffff,ao:0}),N);const d=new THREE.Object3D();const tc=new THREE.Color();const c1=C('#9a8b7c'),c2=C('#b3a28e'),c3=C('#8a6f60');let n=0;
  for(let i=0;i<N*6&&n<N;i++){const x=-90+r()*340,z=-220+r()*540;if(blocked(x,z,2))continue;const t=polyInfo(TRACK,x,z);if(Math.abs(t.d)<3)continue;const rv=polyInfo(RIVER,x,z);const y=H(x,z);
    const nearBank=Math.abs(Math.abs(rv.d)-RW)<5,steep=slopeAt(x,z)>2.5;if(!nearBank&&!steep&&r()>.15)continue;const s=(nearBank?.9:steep?1.4:.5)*(.4+r()*r()*2.2);
    d.position.set(x,y+s*.15,z);d.rotation.set(r()*2,r()*6,r()*2);d.scale.set(s*(1+r()*.5),s*(.55+r()*.4),s*(1+r()*.4));d.updateMatrix();im.setMatrixAt(n,d.matrix);tc.copy(c1).lerp(c2,r()).lerp(c3,r()*.5);im.setColorAt(n,tc);n++}
  im.count=n;im.castShadow=true;im.receiveShadow=true;return im}

/* ================= present-day: Ruta 82 up on the west slope, with night traffic ================= */
const DYN={cars:[],smoke:[]};
const ROAD=TRACK.map((p,i)=>{const a=TRACK[Math.max(0,i-1)],b=TRACK[Math.min(TRACK.length-1,i+1)];const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);return [p[0]-dz/L*34,p[1]+dx/L*34]});
function buildPresentExtras(){const gr=new THREE.Group();const L=polyLen(ROAD),N=Math.ceil(L/4),pos=[],idx=[];
  for(let i=0;i<=N;i++){const p=polyAt(ROAD,i*4);for(const o of[-3.2,3.2]){const x=p.x+p.dz*o,z=p.z-p.dx*o;pos.push(x,H(x,z)+.15,z)}}
  for(let i=0;i<N;i++){const a=i*2;idx.push(a,a+2,a+1,a+2,a+3,a+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  gr.add(new THREE.Mesh(g,toon({color:C('#55534f'),ao:0,side:THREE.DoubleSide})));
  const lm=new THREE.MeshBasicMaterial({color:C('#fff4d0')}),tm=new THREE.MeshBasicMaterial({color:C('#ff3a2a')});
  for(let i=0;i<3;i++){const g2=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(4,1.1,1.8),toon({color:C(['#5a1e1a','#8a8478','#1e2c48'][i])}));body.position.y=.8;g2.add(body);
    for(const z of[-.6,.6]){const h=new THREE.Mesh(new THREE.BoxGeometry(.05,.2,.3),lm);h.position.set(2.02,.85,z);g2.add(h);const t=new THREE.Mesh(new THREE.BoxGeometry(.05,.15,.25),tm);t.position.set(-2.02,.9,z);g2.add(t)}
    const cone=new THREE.Mesh(new THREE.ConeGeometry(3,22,16,1,true),new THREE.MeshBasicMaterial({color:C('#fff0c0'),transparent:true,opacity:.07,depthWrite:false,side:THREE.DoubleSide}));cone.rotation.z=PI/2;cone.position.set(13,.9,0);g2.add(cone);
    gr.add(g2);DYN.cars.push({g:g2,s:i*L/3,d:i%2?-1:1,v:i===0?13:19,L})}
  return gr}
function updCars(dt){for(const c of DYN.cars){c.s+=c.d*c.v*dt;if(c.s>c.L)c.s=0;if(c.s<0)c.s=c.L;const p=polyAt(ROAD,c.s);const o=c.d>0?-1.6:1.6;const x=p.x+p.dz*o,z=p.z-p.dx*o;c.g.position.set(x,H(x,z)+.1,z);c.g.rotation.y=Math.atan2(-p.dz,p.dx)+(c.d>0?0:PI)}}
