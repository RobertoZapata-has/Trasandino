// Nélida atiende la fonda de la estación. Sosa espera adentro, junto a la salamandra. El sargento cuida la aduana.
// Mardones no se ve: está escondido en un nicho del cobertizo; solo brilla su cigarrillo.
const SOSA_FONDA=[5.2,8.2],SOSA_PRESO=[28.4,19.6],SARG_P=[30.6,19.4],MARD_NICHO=[NICHOS[1],4.3];
const NPCS={nelida:{key:'CLARA',url:'clara_model.js',h:1.6,p:[-4,9.2],y:.3,rest:PI},
  sosa:{key:'SERENO',url:'sereno_model.js',h:1.8,p:SOSA_FONDA.slice(),y:.3,rest:-PI/2},
  sargento:{key:'VIGIA',url:'vigia_model.js',h:1.76,p:SARG_P.slice(),y:0,rest:PI}};
async function loadCharacters(){let k=0;const ids=Object.keys(NPCS);
  for(const id of ids){const n=NPCS[id];try{const g=await loadGLB(n.key,n.url);const ch=charFrom(g,n.h);ch.root.position.set(n.p[0],n.y,n.p[1]);ch.root.rotation.y=n.rest;ch.rest=n.rest;G.H.add(ch.root);NPC[id]=ch;
      if(id==='sargento')tintUniform(ch.root)}catch(err){console.warn(err)}k++;setLoad(.6+.35*k/ids.length)}
  const st=new THREE.PointLight(C('#ffb45a'),.9,7,2);st.position.set(3,1.4,8.6);G.H.add(st);
  const fa=new THREE.PointLight(C('#ffd08a'),.7,7,2);fa.position.set(ADU[0],2.4,ADU[1]-4.2);G.H.add(fa)}
// el sargento: uniforme verde de gendarme (se tiñe la ropa oscura, no la piel)
function tintUniform(root){root.traverse(c=>{if(!c.isMesh)return;const arr=Array.isArray(c.material);const ms=arr?c.material:[c.material];const out=ms.map(m=>{if(!m.color)return m;const l=m.color.r*.3+m.color.g*.59+m.color.b*.11;if(l>.45)return m;const n=m.clone();n.color=C('#4f5a3c').multiplyScalar(.7+l);return n});c.material=arr?out:out[0]})}
function moveNPC(id,p,rest,y){const n=NPCS[id];n.p=p.slice();if(rest!==undefined)n.rest=rest;if(y!==undefined)n.y=y;const ch=NPC[id];if(!ch)return;ch.root.position.set(n.p[0],n.y,n.p[1]);ch.rest=n.rest;ch.root.rotation.y=n.rest}
// el cigarrillo de Mardones en el nicho
let EMBER=null;
function buildEmber(){const g=new THREE.Group();const m=new THREE.Mesh(new THREE.SphereGeometry(.03,6,6),new THREE.MeshBasicMaterial({color:C('#ff6a2a')}));g.add(m);const l=new THREE.PointLight(C('#ff7a3a'),.6,3,2);g.add(l);g.position.set(MARD_NICHO[0]+.2,1.55,MARD_NICHO[1]-.2);g.userData.l=l;G.H.add(g);EMBER=g;return g}

