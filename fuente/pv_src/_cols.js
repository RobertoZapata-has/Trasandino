function initCols(){
  addCol('both',-5.75,4.92,0,4.25,.2,4);addCol('both',5.25,4.92,0,4.75,.2,4);addCol('both',0,11.08,0,10,.2,4);addCol('both',-9.82,8,0,.2,3.3,4);addCol('both',9.82,8,0,.2,3.3,4);
  addCol('both',-4,7.75,0,1.5,.3,1);
  // aduana (frente con puerta en x=+0.3)
  addCol('both',ADU[0]-3.4,ADU[1]-3.36,0,2.6,.2,3.4);addCol('both',ADU[0]+3.6,ADU[1]-3.36,0,2.4,.2,3.4);addCol('both',ADU[0],ADU[1]+3.36,0,6,.2,3.4);addCol('both',ADU[0]-5.84,ADU[1],0,.2,3.5,3.4);addCol('both',ADU[0]+5.84,ADU[1],0,.2,3.5,3.4);
  addCol('H',ADU[0]-7.6,ADU[1]-4.2,0,.7,.7,2.3);
  for(const [x,z,a,w,d] of PV_CASAS)addCol('both',x,z,a,w/2+.1,d/2+.1,2.8);
  // cobertizo: el muro de la ladera con sus nichos, y los postes del lado del río
  const ed=[COB.x0,...NICHOS.flatMap(n=>[n-.8,n+.8]),COB.x1];for(let i=0;i<ed.length;i+=2)addCol('both',(ed[i]+ed[i+1])/2,COB.zs,0,(ed[i+1]-ed[i])/2,.4,4.6);
  for(const n of NICHOS){addCol('both',n,COB.zs+1.2,0,.8,.2,4.6);addCol('both',n-.95,COB.zs+.6,0,.15,.6,4.6);addCol('both',n+.95,COB.zs+.6,0,.15,.6,4.6)}
  for(let x=COB.x0+1.5;x<COB.x1;x+=3)addCol('both',x,COB.zn,0,.15,.15,3.7);
  // el remanso
  addCol('both',REM[0],REM[1]-4.6,0,5,.4,1)}
