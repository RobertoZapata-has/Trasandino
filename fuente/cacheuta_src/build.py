import re,os
D=os.path.dirname(os.path.abspath(__file__))
base=open(os.path.join(D,'guido_base.html')).read()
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
st=re.sub(r"const S=\{.*?\};\n","const S={era:'present',scene:'main',x:0,z:0,yaw:0,pitch:0,light:true,bat:1,rezos:2,pages:new Set(),pills:new Set(),teased:false,nights:0,visited:false,seenPool:false,\n  metRosa:false,metW:false,gotBag:false,gaveBag:false,flood:null,done:false,rode:false,found:false,cN:0,rN:0,mN:0,wN:0};\n",st,flags=re.S)
st=rep(st,"const G={H:new THREE.Group(),P:new THREE.Group(),U:new THREE.Group()};","const G={H:new THREE.Group(),P:new THREE.Group()};")
# ---------- audio ----------
au=B['audio (procedural)']
au=rep(au,"this.wind=loop(500,.6);","this.wind=loop(500,.6);this.riv=loop(240,.5,'lowpass');this.flood=0;")
au=rep(au,"  if(past&&!TRANS&&S.scene==='guido'){this.pump-=dt;if(this.pump<=0){this.pump=.42;const d=Math.hypot(S.x-21.5,S.z-13.5);const v=Math.max(0,.3-d/90);if(v>.01)this.noise(.12,140,v)}}",
  "  {const rd=Math.abs(polyInfo(RIVER,S.x,S.z).d);this.riv.g.gain.setTargetAtTime(Math.min(.7,(.04+.2*sm(70,6,rd))*(S.flood?2:1)+(S.flood?this.flood*.4:0)),ct,.3);this.riv.bp.frequency.setTargetAtTime(S.flood?170:300,ct,.5)}")
au=rep(au," set(on){"," roar(){this.noise(3.5,110,.7);this.tone(42,3,.35,'sawtooth',30)},\n set(on){")
# ---------- futre ----------
fu=B['the Futre (AI)']
fu=re.sub(r"const HIDES=\[.*?\];\n","const HIDES=[{id:'estacion',p:SW(4.7,0),cam:SW(2.0,0),yaw:yawFor(0.977,-0.215),l:'Esconderse en la estación'},{id:'torre',p:TW(0,3.6),cam:TW(0,.8),yaw:yawFor(0.894,-0.447),l:'Esconderse en la torre'}];\n",fu,flags=re.S)
fu=rep(fu,"if(Math.abs(x)>160||z<-42||z>34)continue;","if(x<-60||x>225||z<-190||z>300)continue;if(Math.abs(polyInfo(RIVER,x,z).d)<RW+1)continue;")
fu=rep(fu,"S.x=17.5;S.z=10.5;S.yaw=PI*.2;","{const rp=respawnPoint();S.x=rp[0];S.z=rp[1];S.yaw=rp[2]}")
fu=rep(fu,"'Pedro se despierta tirado en la tierra, al lado del pozo.'","'Pedro se despierta tirado junto a las vías.'")
# ---------- player ----------
pl=B['player, camera, arms']
pl=rep(pl,"[nx,nz]=collide(nx,nz,.3);if(S.scene==='guido'){nx=Math.max(-138,Math.min(152,nx));nz=Math.max(-42,Math.min(33,nz))}else{nx=Math.max(UX-80,Math.min(UX+100,nx));nz=Math.max(-40,Math.min(30,nz))}\n    [nx,nz]=npcBlock(nx,nz);S.x=nx;S.z=nz;",
  "[nx,nz]=collide(nx,nz,.3);nx=Math.max(-75,Math.min(240,nx));nz=Math.max(-200,Math.min(310,nz));[nx,nz]=npcBlock(nx,nz);\n    {const g0=groundY(S.x,S.z),lim=(a,b)=>{const g=groundY(a,b),r=g-g0;return r<=Math.hypot(a-S.x,b-S.z)*.95+.03||(r<=.5&&Math.abs(g-.45)<.01)};if(!lim(nx,nz)){if(lim(nx,S.z))nz=S.z;else if(lim(S.x,nz))nx=S.x;else{nx=S.x;nz=S.z}}}\n    S.x=nx;S.z=nz;")
pl=rep(pl,"if(mode==='title'||mode==='loading'){const a=T*.04;camera.position.set(10+Math.cos(a)*30,6+Math.sin(T*.11),-2+Math.sin(a)*24);camera.lookAt(10,2.5,-6);return}",
  "if(mode==='title'||mode==='loading'){const a=T*.04;camera.position.set(TOWER[0]+14+Math.cos(a)*30,3+Math.sin(T*.11),TOWER[1]+16+Math.sin(a)*24);camera.lookAt(TOWER[0]+8,2,TOWER[1]+8);return}")
pl=rep(pl,"if(mode!=='caught'){camera.position.set(S.x,eyeY+bob,S.z);camera.rotation.set(S.pitch,S.yaw,0,'YXZ')}}",
  "if(mode!=='caught'){camera.position.set(S.x,eyeY+bob,S.z);camera.rotation.set(S.pitch,S.yaw,0,'YXZ');if(S.flood&&mode==='play'){const k=(S.flood.shake||0)*.06;camera.position.x+=(Math.random()-.5)*k;camera.position.y+=(Math.random()-.5)*k}}}")
# ---------- models ----------
mo=rd('c_models.js')
mdl=B['model loading']
mo=mo.replace('SETUP_ARMS_PLACEHOLDER',fn(mdl,'setupArms'))
mo=mo.replace('CHARFROM_PLACEHOLDER',fn(mdl,'charFrom')+fn(mdl,'play'))
# ---------- boot ----------
bt=rd('c_boot.js')
bb=B['boot']
post=bb[bb.index('async function boot(){\n')+len('async function boot(){\n'):bb.index("  setLoad(.05")]
bt=bt.replace('  POST_SETUP_PLACEHOLDER\n',post)
# ---------- assemble ----------
out=[B['pre'],rd('c_world.js'),st,B['toon material'],B['sky'],B['distant painted mountains (follow the camera)'],rd('c_scene.js'),B['smoke'],mo,
     B['audio (procedural)'] and au,B['dialogue'],rd('c_story.js'),fu,rd('c_rest.js').split('/* ================= main loop')[0],
     B['input'],pl,'/* ================= main loop'+rd('c_rest.js').split('/* ================= main loop')[1],B['layout'],bt]
code=''.join(out)
code=code.replace("S.scene==='guido'","S.scene==='main'")
# ---------- html ----------
h=head
h=rep(h,'<title>Trasandino · Guido</title>','<title>Trasandino · Cacheuta</title>')
h=rep(h,'aria-label="Juego Trasandino en primera persona, estación Guido"','aria-label="Juego Trasandino en primera persona, termas de Cacheuta"')
h=rep(h,'<div id="era">HOY · NOCHE</div><div id="goal">Explorá la estación</div>','<div id="era">CACHEUTA · HOY · NOCHE</div><div id="goal">Caminá por la vía hasta las termas</div>')
h=rep(h,'<span id="pagesN">0 de 5</span>','<span id="pagesN">0 de 5</span>')
h=re.sub(r'<div class="ov safe" id="title" hidden>.*?</div>\n  <div class="ov safe" id="intro" hidden>.*?</div>\n  <div class="ov safe" id="end" hidden>.*?</div>\n  </div>\n',
'''<div class="ov safe" id="title" hidden>
    <div class="sub">CAPÍTULO 1 · TERMAS DE CACHEUTA</div>
    <h1>TRASANDINO</h1>
    <div class="line">El 10 de enero de 1934 el río Mendoza se llevó un hotel entero. De noche, entre las ruinas, alguien sigue preguntando por su plata.</div>
    <div class="warn">Juego de terror. Mejor con auriculares.</div>
    <button class="pbtn" id="start" type="button">EMPEZAR</button>
    <a class="back" href="index.html">← Capítulos</a>
  </div>
  <div class="ov safe" id="intro" hidden>
    <p class="small">CACHEUTA · HOY</p>
    <p>Pedro baja del colectivo en Cacheuta cuando ya es de noche.</p>
    <p>Abajo, junto al río, quedan la torre y las ruinas del Gran Hotel.</p>
  </div>
  <div class="ov safe" id="end" hidden>
    <div class="k">CAPÍTULO 1 · CACHEUTA</div>
    <h2>El río</h2>
    <p>El aluvión del 10 de enero de 1934 destruyó el Gran Hotel de Cacheuta. De pie quedó solamente la torre.</p>
    <p id="endBag"></p>
    <p class="next">Sigue en el capítulo 2: Guido, 1943.</p>
    <div class="row"><a class="pbtn" id="toGuido" href="guido.html">SEGUIR A GUIDO →</a><button class="pbtn" id="keep" type="button">SEGUIR RECORRIENDO</button><button class="pbtn" id="again" type="button">JUGAR DE NUEVO</button></div>
  </div>
''',h,flags=re.S)
assert 'id="toGuido"' in h
h=rep(h,'<p id="lmsg">Cargando la estación…</p>','<p id="lmsg">Cargando Cacheuta…</p>')
h=rep(h,'<h3 id="mapTitle">GUIDO · KM 67</h3>','<h3 id="mapTitle">CACHEUTA</h3>')
h=rep(h,'HOJAS DEL LIBRO DE PAGOS</h3>','HOJAS DE LAS TERMAS</h3>')
h=rep(h,'<span class="tag" id="pageTag">HOJA DEL LIBRO DE PAGOS</span>','<span class="tag" id="pageTag">HOJA</span>')
h=rep(h,'.sheet .pbtn{','#title .back,.ov a.back{color:#cfd8ee;font-size:14px;text-decoration:underline;margin-top:4px}\na.pbtn{display:inline-block;text-decoration:none}\n.sheet .pbtn{')
open(os.path.join(D,'..','cacheuta.html'),'w').write(h+code+tail)
print('ok',len(h+code+tail))
