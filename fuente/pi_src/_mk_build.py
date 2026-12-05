b=open('../us_src/build.py').read()
exec(open('_pi_pre.py').read())
def rb(a,c):
    global b
    assert b.count(a)==1,a[:80]; b=b.replace(a,c)
rb("metElvira:false,metW:false,heard:false,gotSaco:false,warned:false,leaving:false,dawnPhase:false,named:false,done:false,found:false,eN:0,sN:0,wN:0};","metNelida:false,metSarg:false,sawWatch:false,sosaArrested:false,mardArrested:false,confessed:false,plow:0,plowEnd:false,dawnPhase:false,seenEnd:false,done:false,found:false,nN:0,sN:0};")
rb("""  "  {const rd=polyInfo(ACQ,S.x,S.z).a;this.riv.g.gain.setTargetAtTime(.16*sm(14,1,rd),ct,.3)}")""","""  "  {const rd=Math.min(polyInfo(RIO,S.x,S.z).a,polyInfo(RIO_V,S.x,S.z).a);this.riv.g.gain.setTargetAtTime(.04+.3*sm(40,5,rd),ct,.3);this.wind.g.gain.setTargetAtTime((past?.5:.3)*(inStation(S.x,S.z)?.4:1),ct,.5)}")""")
rb("this.riv=loop(700,.4,'lowpass');","this.riv=loop(300,.5,'lowpass');")
rb("const HIDES=[{id:'estacion',p:[-1,4.2],cam:[-3.5,8.6],yaw:yawFor(.25,-1),l:'Esconderse en la estación'},{id:'boveda1',p:[BOV_X[0],BOV_Z+BOV_R+1],cam:[BOV_X[0],BOV_Z-.6],yaw:yawFor(0,1),l:'Esconderse en el horno'},{id:'boveda4',p:[BOV_X[3],BOV_Z+BOV_R+1],cam:[BOV_X[3],BOV_Z-.6],yaw:yawFor(0,1),l:'Esconderse en el horno'}];",
   "const HIDES=[{id:'estacion',p:[-1,4.2],cam:[-3.5,8.6],yaw:yawFor(.25,-1),l:'Esconderse en la estación'},{id:'nicho1',p:[NICHOS[0],1.6],cam:[NICHOS[0],4.1],yaw:yawFor(0,-1),l:'Esconderse en el nicho'},{id:'nicho3',p:[NICHOS[2],1.6],cam:[NICHOS[2],4.1],yaw:yawFor(0,-1),l:'Esconderse en el nicho'}];")
rb("const FUTRE_LINES=['¿Dónde está mi plata?','¿Quién les dijo a qué hora pasaba?','No me olvido de las caras…','El de las 16.40… siempre puntual…','No me dejaron ni la cabeza.','Kovač…'];",
   "const FUTRE_LINES=['¿Quién les dijo a qué hora pasaba?','Hace frío sin cabeza…','No me olvido de las caras…','R… ¿quién firma con R?','No me dejaron ni la cabeza.','Kovač…'];")
rb("""fu=rep(fu,"if(Math.abs(x)>160||z<-42||z>34)continue;","if(x<-150||x>140||z<-150||z>100)continue;")""","""fu=rep(fu,"if(Math.abs(x)>160||z<-42||z>34)continue;","if(x<-160||x>140||z<-30||z>70)continue;")""")
rb("'Pedro se despierta tirado entre los álamos.'","'Pedro se despierta tirado en la nieve, al lado de la vía.'")
rb("nx=Math.max(-165,Math.min(155,nx));nz=Math.max(-170,Math.min(112,nz));","nx=Math.max(-165,Math.min(150,nx));nz=Math.max(-31,Math.min(72,nz));")
rb("camera.position.set(-34+Math.cos(a)*22,3.2+Math.sin(T*.11),BOV_Z+6+Math.sin(a)*16);camera.lookAt(-34,2.2,BOV_Z);","camera.position.set(-40+Math.cos(a)*16,3.4+Math.sin(T*.11),6+Math.sin(a)*12);camera.lookAt(-62,2.2,0);")
for a,c in [("rd('u_models.js')","rd('v_models.js')"),("rd('u_boot.js')","rd('v_boot.js')"),("rd('u_world.js')","rd('v_world.js')"),("rd('u_scene.js')","rd('v_scene.js')"),("rd('u_story.js')","rd('v_story.js')"),("rd('u_rest.js')","rd('v_rest.js')")]:
    assert a in b,a; b=b.replace(a,c)
rb("# ---------- assemble ----------",open('_snow.py').read()+"# ---------- assemble ----------")
rb("<title>Trasandino · Uspallata</title>","<title>Trasandino · Punta de Vacas</title>")
rb('aria-label="Juego Trasandino en primera persona, Uspallata y las Bóvedas"','aria-label="Juego Trasandino en primera persona, Punta de Vacas en invierno"')
rb('<div id="era">USPALLATA · HOY · NOCHE</div><div id="goal">Caminá hasta la estación vieja</div>','<div id="era">PUNTA DE VACAS · HOY · NOCHE</div><div id="goal">Bajá hasta la estación</div>')
i=b.index('<div class="ov safe" id="title" hidden>\n    <div class="sub">CAPÍTULO 4');j=b.index("''',h,flags=re.S)",i)
b=b[:i]+open('_html.txt').read()+b[j:]
rb("'<p id=\"lmsg\">Cargando Uspallata…</p>'","'<p id=\"lmsg\">Cargando Punta de Vacas…</p>'")
rb("'<h3 id=\"mapTitle\">USPALLATA</h3>'","'<h3 id=\"mapTitle\">PUNTA DE VACAS</h3>'")
rb("'HOJAS DE USPALLATA</h3>'","'HOJAS DE PUNTA DE VACAS</h3>'")
rb("h=rep(h,'.sheet .pbtn{','#title .back,",open('_hud.py').read()+"h=rep(h,'.sheet .pbtn{','#title .back,")
rb("open(os.path.join(D,'..','uspallata.html'),'w')","open(os.path.join(D,'..','puntavacas.html'),'w')")
open('build.py','w').write(b)
