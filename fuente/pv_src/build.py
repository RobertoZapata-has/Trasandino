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
st=re.sub(r"const S=\{.*?\};\n","const S={era:'present',scene:'main',x:0,z:0,yaw:0,pitch:0,light:true,bat:1,rezos:2,pages:new Set(),pills:new Set(),teased:false,nights:0,visited:false,seenPool:false,\n  metNelida:false,metSarg:false,sawWatch:false,sosaArrested:false,mardArrested:false,confessed:false,plow:0,plowEnd:false,dawnPhase:false,seenEnd:false,done:false,found:false,nN:0,sN:0};\n",st,flags=re.S)
st=rep(st,"const G={H:new THREE.Group(),P:new THREE.Group(),U:new THREE.Group()};","const G={H:new THREE.Group(),P:new THREE.Group()};")
# ---------- audio ----------
au=B['audio (procedural)']
au=rep(au,"this.wind=loop(500,.6);","this.wind=loop(500,.6);this.riv=loop(300,.5,'lowpass');")
au=rep(au,"  if(past&&!TRANS&&S.scene==='guido'){this.pump-=dt;if(this.pump<=0){this.pump=.42;const d=Math.hypot(S.x-21.5,S.z-13.5);const v=Math.max(0,.3-d/90);if(v>.01)this.noise(.12,140,v)}}",
  "  {const rd=Math.min(polyInfo(RIO,S.x,S.z).a,polyInfo(RIO_V,S.x,S.z).a);this.riv.g.gain.setTargetAtTime(.04+.3*sm(40,5,rd),ct,.3);this.wind.g.gain.setTargetAtTime((past?.5:.3)*(inStation(S.x,S.z)?.4:1),ct,.5)}")
# ---------- futre ----------
fu=B['the Futre (AI)']
fu=re.sub(r"const HIDES=\[.*?\];\n","const HIDES=[{id:'estacion',p:[-1,4.2],cam:[-3.5,8.6],yaw:yawFor(.25,-1),l:'Esconderse en la estación'},{id:'nicho1',p:[NICHOS[0],1.6],cam:[NICHOS[0],4.1],yaw:yawFor(0,-1),l:'Esconderse en el nicho'},{id:'nicho3',p:[NICHOS[2],1.6],cam:[NICHOS[2],4.1],yaw:yawFor(0,-1),l:'Esconderse en el nicho'}];\n",fu,flags=re.S)
fu=re.sub(r"const FUTRE_LINES=\[.*?\];","const FUTRE_LINES=['¿Quién les dijo a qué hora pasaba?','Hace frío sin cabeza…','No me olvido de las caras…','R… ¿quién firma con R?','No me dejaron ni la cabeza.','Kovač…'];",fu,flags=re.S)
fu=rep(fu,"if(Math.abs(x)>160||z<-42||z>34)continue;","if(x<-160||x>140||z<-30||z>70)continue;")
fu=rep(fu,"S.x=17.5;S.z=10.5;S.yaw=PI*.2;","{const rp=respawnPoint();S.x=rp[0];S.z=rp[1];S.yaw=rp[2]}")
fu=rep(fu,"'Pedro se despierta tirado en la tierra, al lado del pozo.'","'Pedro se despierta tirado en la nieve, al lado de la vía.'")
# ---------- player ----------
pl=B['player, camera, arms']
pl=rep(pl,"[nx,nz]=collide(nx,nz,.3);if(S.scene==='guido'){nx=Math.max(-138,Math.min(152,nx));nz=Math.max(-42,Math.min(33,nz))}else{nx=Math.max(UX-80,Math.min(UX+100,nx));nz=Math.max(-40,Math.min(30,nz))}\n    [nx,nz]=npcBlock(nx,nz);S.x=nx;S.z=nz;",
  "[nx,nz]=collide(nx,nz,.3);nx=Math.max(-165,Math.min(150,nx));nz=Math.max(-31,Math.min(72,nz));[nx,nz]=npcBlock(nx,nz);S.x=nx;S.z=nz;")
pl=rep(pl,"if(mode==='title'||mode==='loading'){const a=T*.04;camera.position.set(10+Math.cos(a)*30,6+Math.sin(T*.11),-2+Math.sin(a)*24);camera.lookAt(10,2.5,-6);return}",
  "if(mode==='title'||mode==='loading'){const a=T*.04;camera.position.set(-40+Math.cos(a)*16,3.4+Math.sin(T*.11),6+Math.sin(a)*12);camera.lookAt(-62,2.2,0);return}")
pl=rep(pl,"if(mode!=='caught'){camera.position.set(S.x,eyeY+bob,S.z);camera.rotation.set(S.pitch,S.yaw,0,'YXZ')}}",
  "if(mode!=='caught'){camera.position.set(S.x,eyeY+bob,S.z);camera.rotation.set(S.pitch,S.yaw,0,'YXZ')}}")
# ---------- models ----------
mo=rd('v_models.js')
mdl=B['model loading']
mo=mo.replace('SETUP_ARMS_PLACEHOLDER',fn(mdl,'setupArms'))
mo=mo.replace('CHARFROM_PLACEHOLDER',fn(mdl,'charFrom')+fn(mdl,'play'))
# ---------- boot ----------
bt=rd('v_boot.js')
bb=B['boot']
post=bb[bb.index('async function boot(){\n')+len('async function boot(){\n'):bb.index("  setLoad(.05")]
bt=bt.replace('  POST_SETUP_PLACEHOLDER\n',post)
# ---------- snow on every upward face ----------
tm=B['toon material']
tm=rep(tm,"s.uniforms.uTime=U.uTime;","s.uniforms.uTime=U.uTime;s.uniforms.uSnow=U.uSnow;")
tm=rep(tm,"'#include <common>\\nvarying vec3 vWPos;\\nuniform float uTime;'","'#include <common>\\nvarying vec3 vWPos;\\nvarying vec3 vWN;\\nuniform float uTime;'")
tm=rep(tm,"vWPos=(modelMatrix*wp4).xyz;}`);","vWPos=(modelMatrix*wp4).xyz;mat3 nm3=mat3(modelMatrix);\n        #ifdef USE_INSTANCING\n        nm3=mat3(modelMatrix*instanceMatrix);\n        #endif\n        vWN=normalize(nm3*objectNormal);}`);")
tm=rep(tm,"'#include <common>\\nvarying vec3 vWPos;\\nuniform vec3 uShadowTint;","'#include <common>\\nvarying vec3 vWPos;\\nvarying vec3 vWN;\\nuniform float uSnow;\\nuniform vec3 uShadowTint;")
tm=rep(tm,"diffuseColor.rgb*=mix(1.0,.7,${ao.toFixed(2)}*(1.0-smoothstep(0.0,.9,vWPos.y)));}`)","diffuseColor.rgb*=mix(1.0,.7,${ao.toFixed(2)}*(1.0-smoothstep(0.0,.9,vWPos.y)));\n        {float sn=uSnow*smoothstep(.55,.85,normalize(vWN).y)*smoothstep(.35,.6,pn+.15)*smoothstep(.4,.6,vWPos.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.95,.99),sn);}}`)")
B['toon material']=tm
# ---------- assemble ----------
out=[B['pre'],rd('v_world.js'),st,B['toon material'],B['sky'],B['distant painted mountains (follow the camera)'],rd('v_scene.js'),B['smoke'],mo,
     B['audio (procedural)'] and au,B['dialogue'],rd('v_story.js'),fu,rd('v_rest.js').split('/* ================= main loop')[0],
     B['input'],pl,'/* ================= main loop'+rd('v_rest.js').split('/* ================= main loop')[1],B['layout'],bt]
code=''.join(out)
code=code.replace("S.scene==='guido'","S.scene==='main'")
# ---------- html ----------
h=head
h=rep(h,'<title>Trasandino · Guido</title>','<title>Trasandino · Punta de Vacas</title>')
h=rep(h,'aria-label="Juego Trasandino en primera persona, estación Guido"','aria-label="Juego Trasandino en primera persona, Punta de Vacas en invierno"')
h=rep(h,'<div id="era">HOY · NOCHE</div><div id="goal">Explorá la estación</div>','<div id="era">PUNTA DE VACAS · HOY · NOCHE</div><div id="goal">Bajá hasta la estación</div>')
h=re.sub(r'<div class="ov safe" id="title" hidden>.*?</div>\n  <div class="ov safe" id="intro" hidden>.*?</div>\n  <div class="ov safe" id="end" hidden>.*?</div>\n  </div>\n',
'''<div class="ov safe" id="title" hidden>
    <div class="sub">CAPÍTULO 5 · PUNTA DE VACAS</div>
    <h1>TRASANDINO</h1>
    <div class="line">En 1944 volvió el tren internacional después de diez años. En el primer invierno, la nieve lo paró en Punta de Vacas, con dos asesinos a bordo.</div>
    <div class="warn">Juego de terror. Mejor con auriculares.</div>
    <button class="pbtn" id="start" type="button">EMPEZAR</button>
    <a class="back" href="index.html">← Capítulos</a>
  </div>
  <div class="ov safe" id="intro" hidden>
    <p class="small">PUNTA DE VACAS · HOY</p>
    <p>Pedro baja del micro a Chile en Punta de Vacas. Nieva despacio y el río suena debajo del hielo.</p>
    <p>En el bolsillo trae el horario marcado y la nota de R. En la cabeza, una sola pregunta: quién es R.</p>
  </div>
  <div class="ov safe" id="end" hidden>
    <div class="k">CAPÍTULO 5 · PUNTA DE VACAS</div>
    <h2>La nieve</h2>
    <p>En 1944 el Trasandino volvió a cruzar la cordillera, diez años después del aluvión de 1934. En Punta de Vacas se juntan los ríos Cuevas, Vacas y Tupungato, y nace el río Mendoza.</p>
    <p id="endBag"></p>
    <p class="next">Próximo capítulo: Puente del Inca, 1965.</p>
    <div class="row"><a class="pbtn" id="toGuido" href="puentedelinca.html">SEGUIR A PUENTE DEL INCA →</a><button class="pbtn" id="keep" type="button">SEGUIR RECORRIENDO</button><button class="pbtn" id="again" type="button">JUGAR DE NUEVO</button></div>
  </div>
''',h,flags=re.S)
assert 'id="toGuido"' in h
h=rep(h,'<p id="lmsg">Cargando la estación…</p>','<p id="lmsg">Cargando Punta de Vacas…</p>')
h=rep(h,'<h3 id="mapTitle">GUIDO · KM 67</h3>','<h3 id="mapTitle">PUNTA DE VACAS</h3>')
h=rep(h,'HOJAS DEL LIBRO DE PAGOS</h3>','HOJAS DE PUNTA DE VACAS</h3>')
h=rep(h,'<span class="tag" id="pageTag">HOJA DEL LIBRO DE PAGOS</span>','<span class="tag" id="pageTag">HOJA</span>')
h=rep(h,'<div class="stat night-only"><span class="lbl">LINTERNA</span><div id="bat"><i></i></div></div>','<div class="stat night-only"><span class="lbl">LINTERNA</span><div id="bat"><i></i></div></div>\n    <div class="stat" id="plowS" hidden><span class="lbl">QUITANIEVES</span><div id="plow"><i></i></div></div>')
h=rep(h,'.sheet .pbtn{','#plow{width:110px;height:9px;border-radius:2px;background:rgba(0,0,0,.18);box-shadow:inset 0 0 0 1px rgba(0,0,0,.35);overflow:hidden}\n#plow i{display:block;height:100%;width:0;background:linear-gradient(90deg,#c9a43a,#8e2f27)}\n#plow.low i{background:var(--blood)}\n.sheet .pbtn{')
h=rep(h,'.sheet .pbtn{','#title .back,.ov a.back{color:#cfd8ee;font-size:14px;text-decoration:underline;margin-top:4px}\na.pbtn{display:inline-block;text-decoration:none}\n.sheet .pbtn{')
open(os.path.join(D,'..','puntavacas.html'),'w').write(h+code+tail)
print('ok',len(h+code+tail))
