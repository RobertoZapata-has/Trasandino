import re,os
D=os.path.dirname(os.path.abspath(__file__))
base=open(os.path.join(D,'..','cacheuta_src','guido_base.html')).read()
rd=lambda f:open(os.path.join(D,f)).read()
i=base.index('<script>\n',base.index('GLTFLoader.js'))+9;j=base.rindex('</script>')
head,js,tail=base[:i],base[i:j],base[j:]
parts=re.split(r'(?m)^(?=/\* =================)',js)
B={}
for p in parts:
    m=re.match(r'/\* ================= (.*?) =',p)
    key=m.group(1) if m else 'pre'
    if key in B: key=key+'#2'
    B[key]=p
def fn(src,name):
    m=re.search(r'(?m)^(async )?function '+re.escape(name)+r'\(',src)
    assert m,name
    k=m.start();e=re.search(r'(?m)^(?:function |async function |const |let |var |/\*|window\.)',src[m.end():])
    return src[k:m.end()+(e.start() if e else len(src))]
def rep(s,a,b,n=1):
    c=s.count(a)
    assert c==n,(a[:90],c)
    return s.replace(a,b)
# ---------- state ----------
st=B['state']
st=re.sub(r"const S=\{.*?\};\n","const S={era:'present',scene:'main',x:0,z:0,yaw:0,pitch:0,light:true,bat:1,rezos:2,pages:new Set(),pills:new Set(),teased:false,nights:0,visited:false,seenPool:false,\n  metElvira:false,metW:false,heard:false,gotSaco:false,warned:false,leaving:false,dawnPhase:false,named:false,done:false,found:false,eN:0,sN:0,wN:0};\n",st,flags=re.S)
st=rep(st,"const G={H:new THREE.Group(),P:new THREE.Group(),U:new THREE.Group()};","const G={H:new THREE.Group(),P:new THREE.Group()};")
# ---------- audio ----------
au=B['audio (procedural)']
au=rep(au,"this.wind=loop(500,.6);","this.wind=loop(500,.6);this.riv=loop(700,.4,'lowpass');")
au=rep(au,"  if(past&&!TRANS&&S.scene==='guido'){this.pump-=dt;if(this.pump<=0){this.pump=.42;const d=Math.hypot(S.x-21.5,S.z-13.5);const v=Math.max(0,.3-d/90);if(v>.01)this.noise(.12,140,v)}}",
  "  {const rd=polyInfo(ACQ,S.x,S.z).a;this.riv.g.gain.setTargetAtTime(.16*sm(14,1,rd),ct,.3)}")
# ---------- futre ----------
fu=B['the Futre (AI)']
fu=re.sub(r"const HIDES=\[.*?\];\n","const HIDES=[{id:'estacion',p:[-1,4.2],cam:[-3.5,8.6],yaw:yawFor(.25,-1),l:'Esconderse en la estación'},{id:'boveda1',p:[BOV_X[0],BOV_Z+BOV_R+1],cam:[BOV_X[0],BOV_Z-.6],yaw:yawFor(0,1),l:'Esconderse en el horno'},{id:'boveda4',p:[BOV_X[3],BOV_Z+BOV_R+1],cam:[BOV_X[3],BOV_Z-.6],yaw:yawFor(0,1),l:'Esconderse en el horno'}];\n",fu,flags=re.S)
fu=re.sub(r"const FUTRE_LINES=\[.*?\];","const FUTRE_LINES=['¿Dónde está mi plata?','¿Quién les dijo a qué hora pasaba?','No me olvido de las caras…','El de las 16.40… siempre puntual…','No me dejaron ni la cabeza.','Kovač…'];",fu,flags=re.S)
fu=rep(fu,"if(Math.abs(x)>160||z<-42||z>34)continue;","if(x<-150||x>140||z<-150||z>100)continue;")
fu=rep(fu,"S.x=17.5;S.z=10.5;S.yaw=PI*.2;","{const rp=respawnPoint();S.x=rp[0];S.z=rp[1];S.yaw=rp[2]}")
fu=rep(fu,"'Pedro se despierta tirado en la tierra, al lado del pozo.'","'Pedro se despierta tirado entre los álamos.'")
# ---------- player ----------
pl=B['player, camera, arms']
pl=rep(pl,"[nx,nz]=collide(nx,nz,.3);if(S.scene==='guido'){nx=Math.max(-138,Math.min(152,nx));nz=Math.max(-42,Math.min(33,nz))}else{nx=Math.max(UX-80,Math.min(UX+100,nx));nz=Math.max(-40,Math.min(30,nz))}\n    [nx,nz]=npcBlock(nx,nz);S.x=nx;S.z=nz;",
  "[nx,nz]=collide(nx,nz,.3);nx=Math.max(-165,Math.min(155,nx));nz=Math.max(-170,Math.min(112,nz));[nx,nz]=npcBlock(nx,nz);S.x=nx;S.z=nz;")
pl=rep(pl,"if(mode==='title'||mode==='loading'){const a=T*.04;camera.position.set(10+Math.cos(a)*30,6+Math.sin(T*.11),-2+Math.sin(a)*24);camera.lookAt(10,2.5,-6);return}",
  "if(mode==='title'||mode==='loading'){const a=T*.04;camera.position.set(-34+Math.cos(a)*22,3.2+Math.sin(T*.11),BOV_Z+6+Math.sin(a)*16);camera.lookAt(-34,2.2,BOV_Z);return}")
pl=rep(pl,"if(mode!=='caught'){camera.position.set(S.x,eyeY+bob,S.z);camera.rotation.set(S.pitch,S.yaw,0,'YXZ')}}",
  "if(mode!=='caught'){camera.position.set(S.x,eyeY+bob,S.z);camera.rotation.set(S.pitch,S.yaw,0,'YXZ')}}")
# ---------- models ----------
mo=rd('u_models.js')
mdl=B['model loading']
mo=mo.replace('SETUP_ARMS_PLACEHOLDER',fn(mdl,'setupArms'))
mo=mo.replace('CHARFROM_PLACEHOLDER',fn(mdl,'charFrom')+fn(mdl,'play'))
# ---------- boot ----------
bt=rd('u_boot.js')
bb=B['boot']
post=bb[bb.index('async function boot(){\n')+len('async function boot(){\n'):bb.index("  setLoad(.05")]
bt=bt.replace('  POST_SETUP_PLACEHOLDER\n',post)
# ---------- assemble ----------
out=[B['pre'],rd('u_world.js'),st,B['toon material'],B['sky'],B['distant painted mountains (follow the camera)'],rd('u_scene.js'),B['smoke'],mo,
     B['audio (procedural)'] and au,B['dialogue'],rd('u_story.js'),fu,rd('u_rest.js').split('/* ================= main loop')[0],
     B['input'],pl,'/* ================= main loop'+rd('u_rest.js').split('/* ================= main loop')[1],B['layout'],bt]
code=''.join(out)
code=code.replace("S.scene==='guido'","S.scene==='main'")
# ---------- html ----------
h=head
h=rep(h,'<title>Trasandino · Guido</title>','<title>Trasandino · Uspallata</title>')
h=rep(h,'aria-label="Juego Trasandino en primera persona, estación Guido"','aria-label="Juego Trasandino en primera persona, Uspallata y las Bóvedas"')
h=rep(h,'<div id="era">HOY · NOCHE</div><div id="goal">Explorá la estación</div>','<div id="era">USPALLATA · HOY · NOCHE</div><div id="goal">Caminá hasta la estación vieja</div>')
h=re.sub(r'<div class="ov safe" id="title" hidden>.*?</div>\n  <div class="ov safe" id="intro" hidden>.*?</div>\n  <div class="ov safe" id="end" hidden>.*?</div>\n  </div>\n',
'''<div class="ov safe" id="title" hidden>
    <div class="sub">CAPÍTULO 4 · USPALLATA</div>
    <h1>TRASANDINO</h1>
    <div class="line">El 2 de octubre de 1943, en Uspallata, dos forasteros preguntaron a qué hora pasaba el pagador. Esa misma noche lo mataron en Guido.</div>
    <div class="warn">Juego de terror. Mejor con auriculares.</div>
    <button class="pbtn" id="start" type="button">EMPEZAR</button>
    <a class="back" href="index.html">← Capítulos</a>
  </div>
  <div class="ov safe" id="intro" hidden>
    <p class="small">USPALLATA · HOY</p>
    <p>Pedro baja del micro en Uspallata cuando ya es de noche. El viento no para.</p>
    <p>Trae la linterna, el rosario de su abuela y una pregunta que le dejó el último tren: quiénes fueron.</p>
  </div>
  <div class="ov safe" id="end" hidden>
    <div class="k">CAPÍTULO 4 · USPALLATA</div>
    <h2>Los dos hombres</h2>
    <p>Las Bóvedas de Uspallata son hornos de fundición de fines del siglo XVIII. Hoy son un museo. La estación quedó sin trenes en 1984.</p>
    <p id="endBag"></p>
    <p class="next">Próximo capítulo: Punta de Vacas, 1944.</p>
    <div class="row"><a class="pbtn" id="toGuido" href="puntavacas.html">SEGUIR A PUNTA DE VACAS →</a><button class="pbtn" id="keep" type="button">SEGUIR RECORRIENDO</button><button class="pbtn" id="again" type="button">JUGAR DE NUEVO</button></div>
  </div>
''',h,flags=re.S)
assert 'id="toGuido"' in h
h=rep(h,'<p id="lmsg">Cargando la estación…</p>','<p id="lmsg">Cargando Uspallata…</p>')
h=rep(h,'<h3 id="mapTitle">GUIDO · KM 67</h3>','<h3 id="mapTitle">USPALLATA</h3>')
h=rep(h,'HOJAS DEL LIBRO DE PAGOS</h3>','HOJAS DE USPALLATA</h3>')
h=rep(h,'<span class="tag" id="pageTag">HOJA DEL LIBRO DE PAGOS</span>','<span class="tag" id="pageTag">HOJA</span>')
h=rep(h,'.sheet .pbtn{','#title .back,.ov a.back{color:#cfd8ee;font-size:14px;text-decoration:underline;margin-top:4px}\na.pbtn{display:inline-block;text-decoration:none}\n.sheet .pbtn{')
open(os.path.join(D,'..','uspallata.html'),'w').write(h+code+tail)
print('ok',len(h+code+tail))
