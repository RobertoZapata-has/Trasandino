/* ================= el túnel de la cumbre (por dentro) ================= */
// Sección: piso, paredes hasta 4,6 m y bóveda de medio punto. Cada tramo es un polígono extruido a lo largo de -x;
// donde hay un refugio, la pared sur se abre abajo y atrás queda el nicho.
function archPts(r,cy,a0,a1,n){const P=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;P.push([Math.cos(a)*r,cy+Math.sin(a)*r])}return P}
function tunnelShape(open){const hw=TUN.hw,t=.6,sp=TUN.spring,sh=new THREE.Shape();
  // contorno: pared interior norte, bóveda, pared interior sur, y vuelta por afuera (u = z, v = y)
  const inner=archPts(hw,sp,PI,0,18),outer=archPts(hw+t,sp,0,PI,18);
  sh.moveTo(-hw,0);sh.lineTo(-hw,sp);for(const p of inner)sh.lineTo(p[0],p[1]);
  if(open){sh.lineTo(hw,2.4);sh.lineTo(hw+t,2.4)}else{sh.lineTo(hw,0);sh.lineTo(hw+t,0)}
  sh.lineTo(hw+t,sp);for(const p of outer)sh.lineTo(p[0],p[1]);sh.lineTo(-hw-t,0);sh.lineTo(-hw,0);return sh}
let TUNNEL=null,ICE=null;
function buildTunnel(){const g=new THREE.Group();const m=toon({color:C('#6a645c'),ao:0,paint:1.4});m.side=THREE.DoubleSide;const fl=toon({color:C('#4a4640'),ao:0,paint:1.2});
  const seg=(xa,xb,open)=>{const geo=new THREE.ExtrudeGeometry(tunnelShape(open),{depth:xa-xb,bevelEnabled:false,curveSegments:1});
    // extruido en +Z local; lo giramos para que avance hacia -x: (u,v,w) -> (x=xa-w, y=v, z=u)
    geo.rotateY(-PI/2);geo.translate(xa,0,0);const me=new THREE.Mesh(geo,m);me.position.x=0;me.receiveShadow=true;g.add(me)};
  let x=TUN.x0;const stops=[...REFUGIOS].sort((a,b)=>b-a);
  for(const r of stops){if(x>r+.8)seg(x,r+.8,false);seg(r+.8,r-.8,true);x=r-.8;
    // el nicho: fondo, costados y techo
    const nm=toon({color:C('#5a554e'),ao:0,paint:1.3});const back=new THREE.Mesh(new THREE.BoxGeometry(1.6,2.4,.2),nm);back.position.set(r,1.2,TUN.hw+1.3);g.add(back);
    for(const s of[-1,1]){const sd=new THREE.Mesh(new THREE.BoxGeometry(.2,2.4,1.3),nm);sd.position.set(r+s*.9,1.2,TUN.hw+.65);g.add(sd)}
    const top=new THREE.Mesh(new THREE.BoxGeometry(1.8,.2,1.3),nm);top.position.set(r,2.5,TUN.hw+.65);g.add(top);
    const cr=new THREE.Mesh(new THREE.BoxGeometry(.05,.5,.05),toon({color:C('#d8d2c6')}));cr.position.set(r,2.05,TUN.hw+1.18);g.add(cr)}
  seg(x,TUN.x1,false);
  const floor=new THREE.Mesh(new THREE.BoxGeometry(TUN.x0-TUN.x1,.2,TUN.hw*2+.2),fl);floor.position.set((TUN.x0+TUN.x1)/2,-.1,0);floor.receiveShadow=true;g.add(floor);
  // carámbanos y hielo en la bóveda
  const r=rng(1910),N=420,im=new THREE.InstancedMesh(new THREE.ConeGeometry(.06,1,5),toon({color:C('#cfe2f2'),ao:0,emissive:C('#20303c')}),N);const d=new THREE.Object3D();
  for(let i=0;i<N;i++){const xx=TUN.x0-2-r()*(TUN.x0-TUN.x1-4),a=PI*(.12+r()*.76),len=.25+r()*r()*1.4;d.position.set(xx,TUN.spring+Math.sin(a)*(TUN.hw-.05)-len/2,Math.cos(a)*(TUN.hw-.05));d.rotation.set(PI,0,0);d.scale.set(1+r(),len,1+r());d.updateMatrix();im.setMatrixAt(i,d.matrix)}
  g.add(im);ICE=im;
  // el límite con Chile: una franja pintada y un cartel
  const band=new THREE.Mesh(new THREE.TorusGeometry(TUN.hw-.02,.06,4,40,PI),toon({color:C('#e8e2d4'),ao:0}));band.rotation.y=PI/2;band.position.set(LIMITE,TUN.spring,0);g.add(band);
  for(const s of[-1,1]){const st=new THREE.Mesh(new THREE.BoxGeometry(.12,TUN.spring,.06),band.material);st.position.set(LIMITE,TUN.spring/2,s*(TUN.hw-.03));g.add(st)}
  const ln=new THREE.Mesh(new THREE.BoxGeometry(.12,.02,TUN.hw*2),band.material);ln.position.set(LIMITE,.01,0);g.add(ln);
  const cv=document.createElement('canvas');cv.width=512;cv.height=160;const cx=cv.getContext('2d');cx.fillStyle='#d9d2c2';cx.fillRect(0,0,512,160);cx.strokeStyle='#2a211b';cx.lineWidth=6;cx.strokeRect(6,6,500,148);
  cx.fillStyle='#2a211b';cx.font='bold 54px Georgia,serif';cx.textAlign='center';cx.fillText('ARGENTINA',128,98);cx.fillText('CHILE',390,98);cx.fillRect(254,24,4,112);cx.font='22px Georgia,serif';cx.fillText('LÍMITE INTERNACIONAL',256,140);
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(2.4,.75),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)}));sg.position.set(LIMITE,2.9,-TUN.hw+.04);g.add(sg);
  TUNNEL=g;scene.add(g);return g}
// 1910: el día del primer tren. Banderas, faroles y gente en el túnel cerca del límite.
let DECO1910=null;const LAMPS=[];
function build1910(){const g=new THREE.Group();const cel=toon({color:C('#74acdf')}),bla=toon({color:C('#f2efe6')}),roj=toon({color:C('#c8352e')}),azu=toon({color:C('#2b4a9a')});
  const tri=new THREE.BufferGeometry();tri.setAttribute('position',new THREE.Float32BufferAttribute([-.22,0,0,.22,0,0,0,-.42,0],3));tri.computeVertexNormals();
  for(let x=LIMITE+44;x>LIMITE-40;x-=.7){const chile=x<LIMITE;const mat=chile?[roj,bla,azu][F((LIMITE-x)/.7)%3]:[cel,bla][F((x-LIMITE)/.7)%2];
    for(const s of[-1,1]){const p=new THREE.Mesh(tri,mat);p.material.side=THREE.DoubleSide;p.position.set(x,TUN.spring+.3,s*(TUN.hw-.15));p.rotation.y=PI/2;g.add(p)}}
  for(let x=LIMITE+40;x>LIMITE-36;x-=12){const l=new THREE.PointLight(C('#ffcf8a'),1.1,14,2);l.position.set(x,3.4,0);g.add(l);LAMPS.push(l);
    const lb=new THREE.Mesh(new THREE.SphereGeometry(.12,8,8),new THREE.MeshBasicMaterial({color:C('#ffe2a8')}));lb.position.copy(l.position);g.add(lb)}
  DECO1910=g;G.H.add(g);return g}
