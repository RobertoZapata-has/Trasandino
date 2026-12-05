s=open('pv_src/v_scene.js').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:70]; s=s.replace(a,b)
def cut(a,b,new):
    global s
    i=s.index(a);j=s.index(b,i);s=s[:i]+new+s[j:]
rep("const TER={x0:-230,x1:200,z0:-170,z1:140,step:2};","const TER={x0:-200,x1:190,z0:-150,z1:150,step:2};")
cut("function roadK(x,z,pr){","function terrainPair(){","""function segK(x,z,a,b,w){const dx=b[0]-a[0],dz=b[1]-a[1],L2=dx*dx+dz*dz;const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/L2));return 1-sm(w,w+1,Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t))}
function roadK(x,z,pr){let k=0;
  k=Math.max(k,segK(x,z,[-20,-52],[-20,-17],1.6),segK(x,z,[-20,-17],[-10,-4],1.6),segK(x,z,[-20,-56],[-20,RUTA_Z],1.6));
  k=Math.max(k,1-sm(0,3,Math.max(Math.abs(x)-16,Math.abs(z-13)-4)));
  k=Math.max(k,segK(x,z,[-14,17],[-14,30],1.8),segK(x,z,[10,14],[CAP_DOOR[0],CAP_DOOR[1]-1],1.4),segK(x,z,[-12,-17],[14,-17],1.3));
  return k}
""")
rep("const r=Math.min(polyInfo(RIO,x,z).a,polyInfo(RIO_V,x,z).a*1.15);if(r<RW+3)tmp.lerp(grav,(1-sm(RW,RW+3,r))*.85);",
    "const gd=Math.abs(z-GZ);if(gd<12.5){tmp.lerp(grav,(1-sm(7,9,gd))*.8);if(gd>7.5)tmp.lerp(rock,.6)}const near=Math.hypot(x-PB.x0-5.6,(z-GZ)*.6);if(near<22&&y<1.5)tmp.lerp(C(n>.5?'#d2a24a':'#c47a34'),(1-sm(8,22,near))*.75);if(Math.abs(x-BAN[0])<9&&gd<9&&gd>3)tmp.lerp(C('#c9a050'),.5);")
rep("if(Math.abs(z)<1.7&&!(x>COB.x0&&x<COB.x1))tmp.lerp(ball,.55);\n      if(x>COB.x0&&x<COB.x1&&z>COB.zn&&z<COB.zs)tmp.copy(ball).lerp(grav,n2*.4);","if(Math.abs(z)<1.7)tmp.lerp(ball,.55);")
rep("if(pr&&Math.abs(z-RUTA_Z)<4.2)tmp.lerp(asph,1-sm(3.4,4.2,Math.abs(z-RUTA_Z)));","if(pr&&Math.abs(z-RUTA_Z)<4.2)tmp.lerp(asph,1-sm(3.4,4.2,Math.abs(z-RUTA_Z)));if(!pr&&Math.abs(z-RUTA_Z)<3.5)tmp.lerp(mud,.5);")
rep("function buildPortal(){const m=poolMat();const me=new THREE.Mesh(new THREE.CircleGeometry(2.3,24),m);me.rotation.x=-PI/2;me.position.set(REM[0],RIO_Y+.08,REM[1]-2.2);PORTAL=me;G.P.add(me);return me}",
    "function buildPortal(){const m=poolMat();const me=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.8),m);me.rotation.x=-PI/2;me.position.set(POOL[0],BAN_Y-.12,POOL[1]);PORTAL=me;scene.add(me);return me}")
rep("if(Math.min(polyInfo(RIO,x,z).a,polyInfo(RIO_V,x,z).a)<RW+1)return false;","if(Math.abs(z-GZ)<13)return false;")
rep("const GRASS_REG=[[-160,140,-30,70,1]];","const GRASS_REG=[[-150,130,-78,54,1]];")
rep("if(Math.min(polyInfo(RIO,x,z).a,polyInfo(RIO_V,x,z).a)<RW-1)continue;const far=x<PLAIN.x0||x>PLAIN.x1||z<PLAIN.z0||z>PLAIN.z1;const bank=Math.min(polyInfo(RIO,x,z).a,polyInfo(RIO_V,x,z).a)<RW+5;",
    "if(Math.abs(z-GZ)<2.5)continue;if(x>PB.x0-1&&x<PB.x1+1&&z>PB.z0&&z<PB.z1)continue;const far=x<PLAIN.x0||x>PLAIN.x1||z<PLAIN.z0||z>PLAIN.z1||z>PLAIN.z1-6;const bank=Math.abs(z-GZ)<9;")
rep("const GARITA=[40,53];","")
i=s.index("// el quitanieves rotativo");s=s[:i]
s+="""// el alud: un frente de nieve que baja del cerro, sigue el terreno y pasa por encima del hotel
let ALUD=null;
function buildAlud(){const g=new THREE.Group();const wm=toon({color:C('#f2f5f8'),ao:0,paint:.5}),gm=toon({color:C('#c9d2dc'),ao:0,paint:.6});
  for(let i=0;i<46;i++){const b=new THREE.Mesh(new THREE.IcosahedronGeometry(1.6+Math.random()*2.4,1),i%3?wm:gm);b.position.set(-26+Math.random()*52,Math.random()*4,-3+Math.random()*10);b.userData.ph=Math.random()*6;b.userData.y0=b.position.y;g.add(b)}
  const wall=new THREE.Mesh(new THREE.BoxGeometry(56,7,14),wm);wall.position.set(0,2.5,6);g.add(wall);
  g.visible=false;ALUD=g;scene.add(g);return g}
let MOUND=null;
function buildMound(){const g=new THREE.Group();const wm=toon({color:C('#eef2f6'),ao:0,paint:.5});
  for(let i=0;i<30;i++){const b=new THREE.Mesh(new THREE.IcosahedronGeometry(2.2+Math.random()*2.8,1),wm);b.position.set(HOT[0]-20+Math.random()*40,.4+Math.random()*1.2,HOT[1]-6+Math.random()*16);b.scale.y=.45+Math.random()*.3;g.add(b)}
  g.visible=false;MOUND=g;G.H.add(g);return g}
"""
s=s.replace('const x=-190+r()*380,z=-200+r()*350','const x=-190+r()*370,z=-145+r()*290');open('pi_src/w_scene.js','w').write(s)
print('ok')
