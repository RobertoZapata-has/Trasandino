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
st=re.sub(r"const S=\{.*?\};\n","const S={era:'present',scene:'main',x:0,z:0,yaw:0,pitch:0,light:true,bat:1,rezos:2,pages:new Set(),pills:new Set(),teased:false,nights:0,visited:false,seenPool:false,\n  metRosa:false,revealed:false,aval:null,avalDone:false,escort:false,turned:false,futrePast:false,dawnPhase:false,done:false,found:false,aN:0};\n",st,flags=re.S)
st=rep(st,"const G={H:new THREE.Group(),P:new THREE.Group(),U:new THREE.Group()};","const G={H:new THREE.Group(),P:new THREE.Group()};")
# ---------- audio ----------
au=B['audio (procedural)']
au=rep(au," set(on){"," roar(){this.noise(4,100,.75);this.tone(40,3.5,.4,'sawtooth',28)},\n set(on){")
au=rep(au,"this.wind=loop(500,.6);","this.wind=loop(500,.6);this.riv=loop(300,.5,'lowpass');")
au=rep(au,"  if(past&&!TRANS&&S.scene==='guido'){this.pump-=dt;if(this.pump<=0){this.pump=.42;const d=Math.hypot(S.x-21.5,S.z-13.5);const v=Math.max(0,.3-d/90);if(v>.01)this.noise(.12,140,v)}}",
  "  {const rd=Math.abs(S.z-GZ);this.riv.g.gain.setTargetAtTime(.04+.3*sm(40,5,rd),ct,.3);this.wind.g.gain.setTargetAtTime((past?.5:.3)*(inStation(S.x,S.z)?.4:1),ct,.5)}")
# ---------- futre ----------
fu=B['the Futre (AI)']
fu=re.sub(r"const HIDES=\[.*?\];\n","const HIDES=[{id:'estacion',p:[-1,4.2],cam:[-3.5,8.6],yaw:yawFor(.25,-1),l:'Esconderse en la estación'},{id:'banos',p:[BAN[0]+3,BAN[1]-2.6],cam:[BAN[0]+2.6,BAN[1]+.8],yaw:yawFor(0,-1),l:'Esconderse en los baños'},{id:'capilla',p:[CAP_DOOR[0],CAP_DOOR[1]-1],cam:[CAP[0]+1.2,CAP[1]+2.5],yaw:yawFor(0,-1),l:'Esconderse en la capilla'}];\n",fu,flags=re.S)
fu=rep(fu,"if(!active){g.visible=false;","if(!active){if(!S.futrePast)g.visible=false;")
fu=re.sub(r"const FUTRE_LINES=\[.*?\];","const FUTRE_LINES=['Le debo una…','No me olvido de las caras…','Rosa… ¿dónde está Rosa?','El cerro… el cerro se viene…','No me dejaron ni la cabeza.','Ríos…'];",fu,flags=re.S)
fu=rep(fu,"if(Math.abs(x)>160||z<-42||z>34)continue;","if(x<-100||x>90||z<-70||z>52)continue;if(Math.abs(z-GZ)<12.5&&!(x>PB.x0&&x<PB.x1))continue;")
fu=rep(fu,"S.x=17.5;S.z=10.5;S.yaw=PI*.2;","{const rp=respawnPoint();S.x=rp[0];S.z=rp[1];S.yaw=rp[2]}")
fu=rep(fu,"'Pedro se despierta tirado en la tierra, al lado del pozo.'","'Pedro se despierta tirado en la nieve, al lado del puente.'")
# ---------- player ----------
pl=B['player, camera, arms']
pl=rep(pl,"[nx,nz]=collide(nx,nz,.3);if(S.scene==='guido'){nx=Math.max(-138,Math.min(152,nx));nz=Math.max(-42,Math.min(33,nz))}else{nx=Math.max(UX-80,Math.min(UX+100,nx));nz=Math.max(-40,Math.min(30,nz))}\n    [nx,nz]=npcBlock(nx,nz);S.x=nx;S.z=nz;",
  "[nx,nz]=collide(nx,nz,.3);nx=Math.max(-110,Math.min(100,nx));nz=Math.max(-74,Math.min(54,nz));[nx,nz]=npcBlock(nx,nz);S.x=nx;S.z=nz;")
pl=rep(pl,"if(mode==='title'||mode==='loading'){const a=T*.04;camera.position.set(10+Math.cos(a)*30,6+Math.sin(T*.11),-2+Math.sin(a)*24);camera.lookAt(10,2.5,-6);return}",
  "if(mode==='title'||mode==='loading'){const a=T*.04;camera.position.set(-2+Math.cos(a)*14,-2+Math.sin(T*.11),-30+Math.sin(a)*8);camera.lookAt(-20,-3,-34);return}")
pl=rep(pl,"if(mode!=='caught'){camera.position.set(S.x,eyeY+bob,S.z);camera.rotation.set(S.pitch,S.yaw,0,'YXZ')}}",
  "if(mode!=='caught'){camera.position.set(S.x,eyeY+bob,S.z);camera.rotation.set(S.pitch,S.yaw,0,'YXZ')}}")
# ---------- models ----------
mo=rd('w_models.js')
mdl=B['model loading']
mo=mo.replace('SETUP_ARMS_PLACEHOLDER',fn(mdl,'setupArms'))
mo=mo.replace('CHARFROM_PLACEHOLDER',fn(mdl,'charFrom')+fn(mdl,'play'))
# ---------- boot ----------
bt=rd('w_boot.js')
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
out=[B['pre'],rd('w_world.js'),st,B['toon material'],B['sky'],B['distant painted mountains (follow the camera)'],rd('w_scene.js'),B['smoke'],mo,
     B['audio (procedural)'] and au,B['dialogue'],rd('w_story.js'),fu,rd('w_rest.js').split('/* ================= main loop')[0],
     B['input'],pl,'/* ================= main loop'+rd('w_rest.js').split('/* ================= main loop')[1],B['layout'],bt]
code=''.join(out)
code=code.replace("S.scene==='guido'","S.scene==='main'")
# ---------- html ----------
h=head
h=rep(h,'<title>Trasandino · Guido</title>','<title>Trasandino · Puente del Inca</title>')
h=rep(h,'aria-label="Juego Trasandino en primera persona, estación Guido"','aria-label="Juego Trasandino en primera persona, el Puente del Inca y el alud de 1965"')
h=rep(h,'<div id="era">HOY · NOCHE</div><div id="goal">Explorá la estación</div>','<div id="era">PUENTE DEL INCA · HOY · NOCHE</div><div id="goal">Cruzá el puente hasta la estación</div>')
h=re.sub(r'<div class="ov safe" id="title" hidden>.*?</div>\n  <div class="ov safe" id="intro" hidden>.*?</div>\n  <div class="ov safe" id="end" hidden>.*?</div>\n  </div>\n',
'''<div class="ov safe" id="title" hidden>
    <div class="sub">CAPÍTULO 6 · PUENTE DEL INCA</div>
    <h1>TRASANDINO</h1>
    <div class="line">El 15 de agosto de 1965, a las dos de la tarde, un alud bajó del cerro y se llevó el Hotel Termas. Ese día, una mucama tenía que estar adentro.</div>
    <div class="warn">Juego de terror. Mejor con auriculares.</div>
    <button class="pbtn" id="start" type="button">EMPEZAR</button>
    <a class="back" href="index.html">← Capítulos</a>
  </div>
  <div class="ov safe" id="intro" hidden>
    <p class="small">PUENTE DEL INCA · HOY</p>
    <p>Pedro baja del micro en Puente del Inca. Del otro lado del puente de piedra quedan la estación, la capilla y lo que dejó el alud.</p>
    <p>El Futre le debe una desde 1934. Esta noche, dice, la va a pagar.</p>
  </div>
  <div class="ov safe" id="end" hidden>
    <div class="k">CAPÍTULO 6 · PUENTE DEL INCA</div>
    <h2>El alud</h2>
    <p>El 15 de agosto de 1965 un alud destruyó el Hotel Termas de Puente del Inca. Quedaron en pie los baños y la capilla. Esa misma noche, otro alud cayó sobre Las Cuevas.</p>
    <p id="endBag"></p>
    <p class="next">Último capítulo: Las Cuevas y el túnel.</p>
    <div class="row"><a class="pbtn" id="toGuido" href="lascuevas.html">SEGUIR AL FINAL →</a><button class="pbtn" id="keep" type="button">SEGUIR RECORRIENDO</button><button class="pbtn" id="again" type="button">JUGAR DE NUEVO</button></div>
  </div>
''',h,flags=re.S)
assert 'id="toGuido"' in h
h=rep(h,'<p id="lmsg">Cargando la estación…</p>','<p id="lmsg">Cargando Puente del Inca…</p>')
h=rep(h,'<h3 id="mapTitle">GUIDO · KM 67</h3>','<h3 id="mapTitle">PUENTE DEL INCA</h3>')
h=rep(h,'HOJAS DEL LIBRO DE PAGOS</h3>','HOJAS DE PUENTE DEL INCA</h3>')
h=rep(h,'<span class="tag" id="pageTag">HOJA DEL LIBRO DE PAGOS</span>','<span class="tag" id="pageTag">HOJA</span>')
h=rep(h,'<div class="stat night-only"><span class="lbl">LINTERNA</span><div id="bat"><i></i></div></div>','<div class="stat night-only"><span class="lbl">LINTERNA</span><div id="bat"><i></i></div></div>\n    <div class="stat" id="plowS" hidden><span class="lbl">EL CERRO</span><div id="plow"><i></i></div></div>')
h=rep(h,'.sheet .pbtn{','#plow{width:110px;height:9px;border-radius:2px;background:rgba(0,0,0,.18);box-shadow:inset 0 0 0 1px rgba(0,0,0,.35);overflow:hidden}\n#plow i{display:block;height:100%;width:0;background:linear-gradient(90deg,#c9a43a,#8e2f27)}\n#plow.low i{background:var(--blood)}\n.sheet .pbtn{')
h=rep(h,'.sheet .pbtn{','#title .back,.ov a.back{color:#cfd8ee;font-size:14px;text-decoration:underline;margin-top:4px}\na.pbtn{display:inline-block;text-decoration:none}\n.sheet .pbtn{')
open(os.path.join(D,'..','puentedelinca.html'),'w').write(h+code+tail)
print('ok',len(h+code+tail))
