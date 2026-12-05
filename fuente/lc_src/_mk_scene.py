s=open('pi_src/w_scene.js').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:70]; s=s.replace(a,b)
def cut(a,b,new):
    global s
    i=s.index(a);j=s.index(b,i);s=s[:i]+new+s[j:]
rep("const TER={x0:-200,x1:190,z0:-150,z1:150,step:2};","const TER={x0:-220,x1:200,z0:-150,z1:150,step:2};")
cut("function roadK(x,z,pr){","function terrainPair(){","""function roadK(x,z,pr){let k=0;
  k=Math.max(k,1-sm(2,3.2,Math.abs(z-CALLE_Z))*(x>-60&&x<70?1:0));
  k=Math.max(k,1-sm(0,3,Math.max(Math.abs(x)-16,Math.abs(z-13)-4)));
  k=Math.max(k,segK(x,z,[GAL[0],GAL[1]+GAL_D/2],[GAL[0]-6,-2],1.4),segK(x,z,[30,CALLE_Z],[GARITA[0],RUTA_Z-4],1.6));
  return k}
""")
rep("const gd=Math.abs(z-GZ);if(gd<12.5){tmp.lerp(grav,(1-sm(7,9,gd))*.8);if(gd>7.5)tmp.lerp(rock,.6)}const near=Math.hypot(x-PB.x0-5.6,(z-GZ)*.6);if(near<22&&y<1.5)tmp.lerp(C(n>.5?'#d2a24a':'#c47a34'),(1-sm(8,22,near))*.75);if(Math.abs(x-BAN[0])<9&&gd<9&&gd>3)tmp.lerp(C('#c9a050'),.5);","")
rep("if(Math.abs(z)<1.7)tmp.lerp(ball,.55);","if(Math.abs(z)<1.7&&x>PX)tmp.lerp(ball,.55);")
i=s.index("let PORTAL=null;");j=s.index("/* ================= track")
s=s[:i]+"let PORTAL=null;\n\n"+s[j:]
rep("if(Math.abs(z-GZ)<13)return false;","if(x<PX+4&&Math.abs(z)<14)return false;")
rep("const GRASS_REG=[[-150,130,-78,54,1]];","const GRASS_REG=[[-110,140,-46,70,1]];")
rep("if(Math.abs(z-GZ)<2.5)continue;if(x>PB.x0-1&&x<PB.x1+1&&z>PB.z0&&z<PB.z1)continue;const far=x<PLAIN.x0||x>PLAIN.x1||z<PLAIN.z0||z>PLAIN.z1||z>PLAIN.z1-6;const bank=Math.abs(z-GZ)<9;",
    "if(x>PX-4&&x<PX+14&&Math.abs(z)<14)continue;const far=x<PLAIN.x0||x>PLAIN.x1||z<PLAIN.z0||z>PLAIN.z1;const bank=false;")
i=s.index("// el alud:");s=s[:i]+open('lc_src/_tunnel.js').read()
open('lc_src/x_scene.js','w').write(s)
print('ok')
