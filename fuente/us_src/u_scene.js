/* ================= terrain mesh (heights computed once, two colourings) ================= */
const TER={x0:-200,x1:190,z0:-210,z1:160,step:2};
function roadK(x,z,pr){let k=0;
  const calle=1-sm(2,3.2,Math.abs(z-CALLE_Z));if(x>-70&&x<80)k=Math.max(k,calle);
  const al=1-sm(1.8,2.8,Math.abs(x-ALAMOS_X));if(z>-104&&z<2)k=Math.max(k,al);
  const pl=1-sm(0,3,Math.max(Math.abs(x)-16,Math.abs(z-14)-5));k=Math.max(k,pl);   // plazoleta de la estación
  const cem=1-sm(1.5,2.6,Math.abs(z-CEM.z));if(x>CEM.x+CEM.w/2&&x<-60)k=Math.max(k,cem);
  return k}
function terrainPair(){const nx=Math.round((TER.x1-TER.x0)/TER.step),nz=Math.round((TER.z1-TER.z0)/TER.step);const hs=new Float32Array((nx+1)*(nz+1));
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++)hs[j*(nx+1)+i]=H(TER.x0+i*TER.step,TER.z0+j*TER.step);
  const hAt=(i,j)=>hs[Math.max(0,Math.min(nz,j))*(nx+1)+Math.max(0,Math.min(nx,i))];
  const out={};
  for(const e of['present','past']){const pr=e==='present';const g=new THREE.PlaneGeometry(TER.x1-TER.x0,TER.z1-TER.z0,nx,nz);g.rotateX(-PI/2);const p=g.attributes.position,col=[];
    const sand=C(pr?'#b7a07e':'#c6aa7c'),sand2=C(pr?'#a38c6c':'#b6986e'),scrub=C(pr?'#7d8256':'#7e9450'),rock=C('#8c7466'),high=C('#9a8580'),
      dirt=C(pr?'#a99272':'#b89c72'),ball=C(pr?'#7d766c':'#8d877d'),wet=C('#5e5a46'),lawn=C(pr?'#7f8f52':'#7fa04c'),asph=C('#4f4e4b');const tmp=new THREE.Color();
    for(let k=0;k<p.count;k++){const i=k%(nx+1),j=F(k/(nx+1));const x=TER.x0+i*TER.step,z=TER.z0+j*TER.step;const y=hAt(i,j);p.setX(k,x);p.setY(k,y);p.setZ(k,z);
      const n=vn(x*.06,z*.06,7),n2=vn(x*.21,z*.21,8),slope=(Math.abs(hAt(i+1,j)-hAt(i-1,j))+Math.abs(hAt(i,j+1)-hAt(i,j-1)))/TER.step;
      tmp.copy(sand).lerp(sand2,n2);if(n>.55)tmp.lerp(scrub,sm(.55,.7,n)*.8);
      if(slope>.6)tmp.lerp(rock,sm(.6,1.6,slope));if(y>20)tmp.lerp(high,sm(20,70,y)*.6);
      const a=polyInfo(ACQ,x,z).a;if(a<2.6)tmp.lerp(lawn,(1-sm(1,2.6,a))*.7);if(a<1.1)tmp.lerp(wet,.8);
      tmp.lerp(dirt,roadK(x,z,pr)*.85);
      if(pr&&Math.abs(z-RUTA_Z)<4.2)tmp.lerp(asph,1-sm(3.4,4.2,Math.abs(z-RUTA_Z)));
      if(Math.abs(z)<1.7)tmp.copy(ball).lerp(sand2,n2*.25);
      if(!pr&&Math.abs(x-ALAMOS_X)<9&&z<-6&&z>-100&&Math.abs(x-ALAMOS_X)>3)tmp.lerp(lawn,.25*n2);
      col.push(tmp.r,tmp.g,tmp.b)}
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
    const m=new THREE.Mesh(g,toon({vc:true,ao:0,paint:1.3}));m.receiveShadow=true;out[e]=m}
  return out}

/* ================= water: la acequia y la compuerta ================= */
function flashGLSL(){return `uniform vec3 uFL,uFD;uniform float uFOn;
  float flashAt(vec3 w){vec3 v=w-uFL;float d=length(v);float c=dot(v/d,uFD);return uFOn*smoothstep(.86,.95,c)*(1.0-smoothstep(4.0,24.0,d));}`}
const ALEN=polyLen(ACQ);
function buildAcequia(){const pos=[],sw=[],idx=[];let N=0;
  for(let s=0;s<=ALEN;s+=1.5){const p=polyAt(ACQ,s);for(const w of[-ACQ_W,ACQ_W]){pos.push(p.x+p.dz*w,0,p.z-p.dx*w);sw.push(s,w)}N++}
  for(let i=0;i<N-1;i++){const a=i*2;idx.push(a,a+2,a+1,a+2,a+3,a+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aSW',new THREE.Float32BufferAttribute(sw,2));g.setIndex(idx);
  const m=new THREE.ShaderMaterial({fog:true,side:THREE.DoubleSide,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{uTime:{value:0},uA:{value:C('#5f8a8e')},uB:{value:C('#9fc0c0')},uF:{value:C('#e6efe8')},uK:{value:1}}]),
    vertexShader:'attribute vec2 aSW;varying vec2 vSW;\n#include <fog_pars_vertex>\nvoid main(){vSW=aSW;vec4 w=modelMatrix*vec4(position,1.0);vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader:`uniform float uTime,uK;uniform vec3 uA,uB,uF;varying vec2 vSW;${NOISE_GLSL}\n#include <fog_pars_fragment>\nvoid main(){float s=vSW.x,w=vSW.y;
      float n=tn(vec2(w*1.4,s*.5-uTime*1.6))*.6+tn(vec2(w*3.0,s*1.2-uTime*2.4))*.4;vec3 c=mix(uA,uB,step(.55,n));float f=step(.8,tn(vec2(w*4.0,s*2.0-uTime*3.0)));
      c=mix(c,uF,f*.6);gl_FragColor=vec4(c*uK,1.0);\n#include <fog_fragment>\n}`});
  const me=new THREE.Mesh(g,m);me.position.y=ACQ_Y;me.frustumCulled=false;WATER=m;return me}
let PORTAL=null;
function buildPortal(){const m=poolMat();const me=new THREE.Mesh(new THREE.PlaneGeometry(2.1,3.2),m);me.rotation.x=-PI/2;me.position.set(CMP[0],ACQ_Y+.05,CMP[1]);PORTAL=me;G.P.add(me);return me}

/* ================= track (metre gauge) ================= */
function buildTrack(e){const pr=e==='present',gr=new THREE.Group();const r=rng(pr?41:42);const L=polyLen(TRACK);
  const sl=new THREE.BoxGeometry(.22,.13,1.7);const xs=[];for(let s=0;s<=L;s+=.62){if(pr&&r()<.14)continue;xs.push(s)}
  const im=new THREE.InstancedMesh(sl,toon({color:C(pr?'#5a4636':'#6b4a2e'),ao:0}),xs.length);const d=new THREE.Object3D();
  xs.forEach((s,i)=>{const p=polyAt(TRACK,s);d.position.set(p.x,.33,p.z);d.rotation.set(0,Math.atan2(-p.dz,p.dx)+(pr?(r()-.5)*.12:0),0);d.updateMatrix();im.setMatrixAt(i,d.matrix)});im.receiveShadow=true;gr.add(im);
  const rm=toon({color:C(pr?'#7a5440':'#8f8a86'),ao:0});
  for(let i=0;i<TRACK.length-1;i++){const a=TRACK[i],b=TRACK[i+1];const dx=b[0]-a[0],dz=b[1]-a[1],Lg=Math.hypot(dx,dz);const ux=dx/Lg,uz=dz/Lg;
    for(const o of[-.5,.5]){const rl=new THREE.Mesh(new THREE.BoxGeometry(Lg+.1,.12,.08),rm);rl.position.set((a[0]+b[0])/2+uz*o,.46,(a[1]+b[1])/2-ux*o);rl.rotation.y=Math.atan2(-dz,dx);rl.castShadow=true;gr.add(rl)}}
  return gr}

/* ================= vegetation: pasto, jarilla y álamos ================= */
function slopeAt(x,z){return Math.abs(H(x+1.5,z)-H(x-1.5,z))+Math.abs(H(x,z+1.5)-H(x,z-1.5))}
function goodGround(x,z,maxSlope,maxY){const y=H(x,z);if(y>(maxY||40))return false;if(Math.abs(z)<2.6)return false;if(polyInfo(ACQ,x,z).a<1.3)return false;if(roadK(x,z)>.5)return false;if(Math.abs(z-RUTA_Z)<5)return false;if(blocked(x,z,.8))return false;return slopeAt(x,z)<(maxSlope||2.4)}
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
const GRASS_REG=[[-60,60,-120,-8,1.2],[-120,90,8,65,1],[-150,130,-150,100,.35]];
function buildGrass(e,N0,seed){const pr=e==='present';const r=rng(seed);
  const bg=new THREE.BufferGeometry();const w=.035;bg.setAttribute('position',new THREE.Float32BufferAttribute([-w,0,0, w,0,0, -w*.7,.45,0, w*.7,.45,0, 0,1,0],3));bg.setIndex([0,1,2,1,3,2,2,3,4]);
  const N=window.__TESTLITE?2500:window.__LOW?Math.round(N0*.45):N0,cols=[];const base=C(pr?'#c2ad6c':'#a9b45c'),alt=C(pr?'#ddcb8e':'#cfcf7a'),dry=C('#b8955a');const tc=new THREE.Color();
  const tw=GRASS_REG.reduce((a,g)=>a+g[4]*(g[1]-g[0])*(g[3]-g[2]),0);
  let n=0,tries=0;const im=new THREE.InstancedMesh(bg,null,N);const d=new THREE.Object3D();
  while(n<N&&tries<N*8){tries++;let pick=r()*tw,R=GRASS_REG[0];for(const g of GRASS_REG){pick-=g[4]*(g[1]-g[0])*(g[3]-g[2]);if(pick<=0){R=g;break}}
    const x=R[0]+r()*(R[1]-R[0]),z=R[2]+r()*(R[3]-R[2]);
    const wetk=1-sm(1.5,7,polyInfo(ACQ,x,z).a);
    const dens=vn(x*.09,z*.09,13)+wetk*.4;if(r()>sm(.25,.75,dens)+.05)continue;if(!goodGround(x,z,1.6,20))continue;
    const s=.3+r()*.5*(.6+dens);d.position.set(x,groundY(x,z)-.02,z);d.rotation.set((r()-.5)*.35,r()*PI,(r()-.5)*.35);d.scale.set(1+r()*.8,s,1);d.updateMatrix();im.setMatrixAt(n,d.matrix);
    tc.copy(base).lerp(alt,r()).lerp(dry,r()*.3*(pr?1:.3));if(wetk>.3)tc.lerp(C('#7f9a48'),wetk*.6);cols.push(tc.r,tc.g,tc.b);n++}
  im.count=n;bg.setAttribute('aCol',new THREE.InstancedBufferAttribute(new Float32Array(cols.concat(new Array((N-n)*3).fill(0))),3));
  im.material=grassMat();VEG.grassMats.push(im.material);im.frustumCulled=false;return im}
function blobGeo(seed,parts,elong){const r=rng(seed);const geos=[];for(let i=0;i<parts;i++){const g=new THREE.IcosahedronGeometry(.5+r()*.25,1);g.translate((r()-.5)*.7,.35+r()*.35*(elong||1)+i*.18*(elong||0),(r()-.5)*.7);geos.push(g)}
  let pos=[];for(const g of geos){const gg=g.index?g.toNonIndexed():g;pos.push(...gg.attributes.position.array)}
  const m=new THREE.BufferGeometry();m.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));m.computeVertexNormals();
  const p=m.attributes.position,n=m.attributes.normal;for(let i=0;i<p.count;i++){const v=new THREE.Vector3(p.getX(i),p.getY(i)-.45,p.getZ(i)).normalize();const o=new THREE.Vector3(n.getX(i),n.getY(i),n.getZ(i));o.lerp(v,.75).normalize();n.setXYZ(i,o.x,o.y,o.z)}
  return m}
function buildBushes(e,N0,seed){const pr=e==='present';const r=rng(seed);const N=window.__LOW?Math.round(N0*.5):N0;
  const im=new THREE.InstancedMesh(blobGeo(5,3,0),toon({color:0xffffff,ao:0,wind:.09}),N);const d=new THREE.Object3D();const c1=C(pr?'#6f7a44':'#6f8a45'),c2=C(pr?'#8a8f52':'#8aa257'),c3=C('#8a7a4a');const tc=new THREE.Color();let n=0;
  for(let i=0;i<N*8&&n<N;i++){const x=-160+r()*320,z=-170+r()*300;if(!goodGround(x,z,3.2,45))continue;
    const y=H(x,z);const s=.4+r()*.8;d.position.set(x,y-.1,z);d.rotation.set(0,r()*PI*2,0);d.scale.set(s*(1+r()*.5),s*(.6+r()*.4),s*(1+r()*.5));d.updateMatrix();im.setMatrixAt(n,d.matrix);
    tc.copy(c1).lerp(c2,r()).lerp(c3,r()*.35);im.setColorAt(n,tc);n++}
  im.count=n;im.castShadow=true;im.receiveShadow=true;return im}
// álamos: columnas altas y angostas que se mecen con el viento
function buildAlamos(e,pts,seed){const pr=e==='present';const gr=new THREE.Group();const r=rng(seed);pts=pts.filter(()=>!(pr&&r()<.12));
  const can=new THREE.InstancedMesh(blobGeo(9,6,1.6),toon({color:0xffffff,ao:0,wind:.04}),pts.length);const tr=new THREE.InstancedMesh(new THREE.CylinderGeometry(.14,.24,1,6),toon({color:C('#6a5a4a'),ao:0}),pts.length);
  const d=new THREE.Object3D();const c1=C(pr?'#4d6436':'#557a32'),c2=C(pr?'#6b7c44':'#7a9a40'),c3=C(pr?'#7a7a3e':'#a0a848');const tc=new THREE.Color();
  pts.forEach(([x,z],i)=>{const h=13+r()*6;const y=H(x,z);d.position.set(x,y+h*.25,z);d.rotation.set(0,0,0);d.scale.set(1,h*.5,1);d.updateMatrix();tr.setMatrixAt(i,d.matrix);
    d.position.set(x,y+1.6,z);d.rotation.set((r()-.5)*.05,r()*6,(r()-.5)*.05);d.scale.set(1.5+r()*.5,h*.62,1.5+r()*.5);d.updateMatrix();can.setMatrixAt(i,d.matrix);tc.copy(c1).lerp(c2,r()).lerp(c3,r()*.3);can.setColorAt(i,tc)});
  can.castShadow=tr.castShadow=true;gr.add(tr,can);return gr}
function alamoPoints(){const P=[];const r=rng(77);
  for(let z=-98;z<=-10;z+=4.6){P.push([ALAMOS_X-4.2+r()*.6,z+r()]);P.push([-10.8+r()*.6,z+r()])}       // calle de los álamos (y la acequia)
  for(let x=-60;x<=74;x+=5.2){if(Math.abs(x-ALAMOS_X)<4)continue;P.push([x+r(),CALLE_Z-4.4+r()*.5])}    // frente a la estación, del otro lado de la calle
  for(let x=-70;x<=80;x+=6.4)P.push([x+r(),CALLE_Z+15.5+r()]);                                     // fondo de las casas
  for(let x=-150;x<=150;x+=7){P.push([x+r(),RUTA_Z-6+r()]);P.push([x+r()*1.5,RUTA_Z+6.5+r()])}       // la ruta
  for(let x=-56;x<=-8;x+=5)P.push([x+r(),BOV_Z-9+r()]);                                              // detrás de las Bóvedas
  for(let z=-150;z<=-104;z+=5)P.push([-10.8+r()*.6,z+r()]);                                          // la acequia sigue para la sierra
  for(let z=CEM.z-12;z<=CEM.z+12;z+=4.5)P.push([CEM.x-CEM.w/2-3,z+r()]);                             // ciprés... álamos del cementerio
  return P}
function buildRocks(N,seed){const r=rng(seed);const im=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),toon({color:0xffffff,ao:0}),N);const d=new THREE.Object3D();const tc=new THREE.Color();const c1=C('#9a8b7c'),c2=C('#b3a28e'),c3=C('#8a6f60');let n=0;
  for(let i=0;i<N*6&&n<N;i++){const x=-190+r()*380,z=-200+r()*350;if(blocked(x,z,2))continue;if(Math.abs(z)<3||roadK(x,z)>.3)continue;const y=H(x,z);
    const far=x<PLAIN.x0||x>PLAIN.x1||z<PLAIN.z0||z>PLAIN.z1;if(!far&&r()>.25)continue;const s=(far?1.6:.45)*(.4+r()*r()*2.2);
    d.position.set(x,y+s*.15,z);d.rotation.set(r()*2,r()*6,r()*2);d.scale.set(s*(1+r()*.5),s*(.55+r()*.4),s*(1+r()*.4));d.updateMatrix();im.setMatrixAt(n,d.matrix);tc.copy(c1).lerp(c2,r()).lerp(c3,r()*.5);im.setColorAt(n,tc);n++}
  im.count=n;im.castShadow=true;im.receiveShadow=true;return im}

/* ================= hoy: la Ruta 7 con tránsito de noche, la garita del micro ================= */
const DYN={cars:[],smoke:[]};
const ROAD=[[-260,RUTA_Z],[260,RUTA_Z]];
function buildPresentExtras(){const gr=new THREE.Group();
  const lm=new THREE.MeshBasicMaterial({color:C('#fff4d0')}),tm=new THREE.MeshBasicMaterial({color:C('#ff3a2a')});const L=polyLen(ROAD);
  for(let i=0;i<3;i++){const g2=new THREE.Group();const big=i===1;const body=new THREE.Mesh(new THREE.BoxGeometry(big?11:4,big?2.6:1.1,big?2.5:1.8),toon({color:C(['#5a1e1a','#c9c2b0','#1e2c48'][i])}));body.position.y=big?1.7:.8;g2.add(body);
    for(const z of[-.6,.6]){const h=new THREE.Mesh(new THREE.BoxGeometry(.05,.2,.3),lm);h.position.set(big?5.52:2.02,.85,z);g2.add(h);const t=new THREE.Mesh(new THREE.BoxGeometry(.05,.15,.25),tm);t.position.set(big?-5.52:-2.02,.9,z);g2.add(t)}
    const cone=new THREE.Mesh(new THREE.ConeGeometry(3,22,16,1,true),new THREE.MeshBasicMaterial({color:C('#fff0c0'),transparent:true,opacity:.07,depthWrite:false,side:THREE.DoubleSide}));cone.rotation.z=PI/2;cone.position.set(big?16:13,.9,0);g2.add(cone);
    gr.add(g2);DYN.cars.push({g:g2,s:i*L/3,d:i%2?-1:1,v:i===0?16:i===1?12:21,L})}
  // garita del micro
  const gm=toon({color:C('#8a8d90')}),gb=toon({color:C('#4a6a8a')});
  const back=new THREE.Mesh(new THREE.BoxGeometry(3.2,2.2,.12),gm);back.position.set(GARITA[0],1.1,GARITA[1]+1);gr.add(back);
  const roof=new THREE.Mesh(new THREE.BoxGeometry(3.6,.1,1.6),gb);roof.position.set(GARITA[0],2.25,GARITA[1]+.4);gr.add(roof);
  for(const sx of[-1.5,1.5]){const s=new THREE.Mesh(new THREE.BoxGeometry(.1,2.2,1.2),gm);s.position.set(GARITA[0]+sx,1.1,GARITA[1]+.45);gr.add(s)}
  const bench=new THREE.Mesh(new THREE.BoxGeometry(2.6,.08,.4),toon({color:C('#6a5a48')}));bench.position.set(GARITA[0],.5,GARITA[1]+.7);gr.add(bench);
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,2.6,6),gm);pole.position.set(GARITA[0]+2.6,1.3,GARITA[1]-.4);gr.add(pole);
  const sg=new THREE.Mesh(new THREE.BoxGeometry(.6,.45,.04),toon({color:C('#2d4f8a')}));sg.position.set(GARITA[0]+2.6,2.5,GARITA[1]-.4);gr.add(sg);
  const lamp=new THREE.PointLight(C('#ffcf8a'),.7,9,2);lamp.position.set(GARITA[0],2,GARITA[1]+.3);gr.add(lamp);
  return gr}
const GARITA=[34,63];
function updCars(dt){for(const c of DYN.cars){c.s+=c.d*c.v*dt;if(c.s>c.L)c.s=0;if(c.s<0)c.s=c.L;const p=polyAt(ROAD,c.s);const o=c.d>0?1.6:-1.6;const x=p.x,z=p.z+o;c.g.position.set(x,H(x,z)+.1,z);c.g.rotation.y=c.d>0?0:PI}}
