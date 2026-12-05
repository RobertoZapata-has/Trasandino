# ---------- snow on every upward face ----------
tm=B['toon material']
tm=rep(tm,"s.uniforms.uTime=U.uTime;","s.uniforms.uTime=U.uTime;s.uniforms.uSnow=U.uSnow;")
tm=rep(tm,"'#include <common>\\nvarying vec3 vWPos;\\nuniform float uTime;'","'#include <common>\\nvarying vec3 vWPos;\\nvarying vec3 vWN;\\nuniform float uTime;'")
tm=rep(tm,"vWPos=(modelMatrix*wp4).xyz;}`);","vWPos=(modelMatrix*wp4).xyz;mat3 nm3=mat3(modelMatrix);\n        #ifdef USE_INSTANCING\n        nm3=mat3(modelMatrix*instanceMatrix);\n        #endif\n        vWN=normalize(nm3*objectNormal);}`);")
tm=rep(tm,"'#include <common>\\nvarying vec3 vWPos;\\nuniform vec3 uShadowTint;","'#include <common>\\nvarying vec3 vWPos;\\nvarying vec3 vWN;\\nuniform float uSnow;\\nuniform vec3 uShadowTint;")
tm=rep(tm,"diffuseColor.rgb*=mix(1.0,.7,${ao.toFixed(2)}*(1.0-smoothstep(0.0,.9,vWPos.y)));}`)","diffuseColor.rgb*=mix(1.0,.7,${ao.toFixed(2)}*(1.0-smoothstep(0.0,.9,vWPos.y)));\n        {float sn=uSnow*smoothstep(.55,.85,normalize(vWN).y)*smoothstep(.35,.6,pn+.15)*smoothstep(.4,.6,vWPos.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.95,.99),sn);}}`)")
B['toon material']=tm
