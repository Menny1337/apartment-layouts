// Photorealistic walk-in closet details for Original (photo-faithful) and
// ergonomic custom boutique dressing rooms for Office and Studio.
const closetMeshes=new Map();

// Replace coarse closet sponge blocks while keeping Original white shelf boards.
for(const [n,,b] of existing.parts){
 if(n==='Closet shelves'||n==='Closet side'){
  for(let i=b.length-1;i>=0;i--)if(b[i][6]!=='fbfaf6')b.splice(i,1);
 }else if(n==='Closet supports'||n==='Closet light')b.splice(0);
}
for(const m of [office,studio]){
 for(const [n,,b] of m.parts){
  if(['Closet shelves','Closet side','Closet supports','Closet light'].includes(n))b.splice(0);
 }
}

const closetMat=(key,opts)=>{
 if(!materials[key]){
  const m=new T.MeshStandardMaterial(opts);
  m.name=key;materials[key]=m
 }
 return materials[key]
};

function sneakerRugMat(){
 if(materials.sneakerRug)return materials.sneakerRug;
 const c=document.createElement('canvas');c.width=512;c.height=896;
 const g=c.getContext('2d'),w=512,h=896;
 g.fillStyle='#edeae3';g.fillRect(0,0,w,h);
 // Classic high-top sneaker silhouette oriented toe-up/left, heel-down/right
 const trace=(pad=0)=>{
  g.beginPath();
  g.moveTo(88+pad,165+pad);
  g.bezierCurveTo(75+pad,75+pad,190,42+pad,305-pad,78+pad);
  g.bezierCurveTo(395-pad,110,415-pad,250,415-pad,390);
  g.lineTo(445-pad,660);
  g.bezierCurveTo(455-pad,785-pad,390,842-pad,265,842-pad);
  g.bezierCurveTo(145+pad,842-pad,100+pad,780-pad,108+pad,665);
  g.bezierCurveTo(118+pad,520,178+pad,420,135+pad,305);
  g.closePath();
 };
 g.fillStyle='#f3efe7';trace(0);g.fill();
 g.strokeStyle='#181a1e';g.lineWidth=20;trace(0);g.stroke();
 g.strokeStyle='#22252a';g.lineWidth=5;g.setLineDash([16,10]);trace(22);g.stroke();g.setLineDash([]);
 // Royal blue toe mudguard & high-top heel collar
 g.fillStyle='#2b72ba';
 g.beginPath();g.moveTo(116,185);g.quadraticCurveTo(225,112,358,175);g.lineTo(368,285);g.quadraticCurveTo(240,248,145,295);g.closePath();g.fill();
 g.beginPath();g.moveTo(148,545);g.lineTo(392,505);g.lineTo(405,735);g.quadraticCurveTo(270,790,145,735);g.closePath();g.fill();
 // Crisp white mid-quarter + diagonal black swoosh + lace bars
 g.fillStyle='#f5f2eb';
 g.beginPath();g.moveTo(145,295);g.lineTo(372,278);g.lineTo(394,515);g.lineTo(148,552);g.closePath();g.fill();
 g.strokeStyle='#181a1e';g.lineWidth=12;
 g.beginPath();g.moveTo(145,295);g.lineTo(372,278);g.lineTo(394,515);g.lineTo(148,552);g.closePath();g.stroke();
 g.fillStyle='#191b1f';
 g.beginPath();g.moveTo(185,625);g.quadraticCurveTo(275,475,372,340);g.quadraticCurveTo(305,535,205,690);g.closePath();g.fill();
 for(let i=0;i<5;i++){g.fillRect(198,325+i*36,138,14)}
 const img=g.getImageData(0,0,w,h);let s=642;
 const rnd=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<img.data.length;i+=4){const n=(rnd()-.5)*22;img.data[i]+=n;img.data[i+1]+=n;img.data[i+2]+=n}
 g.putImageData(img,0,0);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 return materials.sneakerRug=new T.MeshStandardMaterial({map:tex,roughness:.96})
}

function sneakerRugGeo(w,d,h){
 const s=new T.Shape();
 const x=u=>(u-.5)*w,y=v=>(.5-v)*d;
 s.moveTo(x(.17),y(.18));
 s.bezierCurveTo(x(.14),y(.08),x(.37),y(.05),x(.60),y(.09));
 s.bezierCurveTo(x(.77),y(.12),x(.81),y(.28),x(.81),y(.44));
 s.lineTo(x(.87),y(.74));
 s.bezierCurveTo(x(.89),y(.88),x(.76),y(.94),x(.52),y(.94));
 s.bezierCurveTo(x(.28),y(.94),x(.20),y(.87),x(.21),y(.74));
 s.bezierCurveTo(x(.23),y(.58),x(.35),y(.47),x(.26),y(.34));
 s.closePath();
 const geo=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.004,bevelThickness:.003});
 geo.rotateX(-Math.PI/2);
 const pos=geo.attributes.position,uv=new Float32Array(pos.count*2);
 for(let i=0;i<pos.count;i++){
  uv[i*2]=pos.getX(i)/w+.5;
  uv[i*2+1]=1-(pos.getZ(i)/d+.5);
 }
 geo.setAttribute('uv',new T.BufferAttribute(uv,2));
 geo.computeVertexNormals();
 return geo
}

function hangerGeo(span,drop){
 const curve=new T.CatmullRomCurve3([
  new T.Vector3(0,-drop,0),
  new T.Vector3(0,-drop-.025,-span*.48),
  new T.Vector3(0,-drop*.4,0),
  new T.Vector3(0,-drop-.025,span*.48),
  new T.Vector3(0,-drop,0)
 ]);
 return new T.TubeGeometry(curve,22,.007,8,false)
}

// Sculpted 3D draped garment shell with rounded cloth volume (shoulders along Z, thickness along X)
function garmentGeo(span,len,thick,style,seed){
 const cols=18,rows=12,verts=[],idx=[];
 const splay=style==='coat'?.024:style==='blazer'?.016:.010;
 const sq=(v,p)=>Math.sign(v)*Math.pow(Math.abs(v),p);
 for(let j=0;j<=rows;j++){
  const v=j/rows;
  for(let i=0;i<=cols;i++){
   const u=i/cols,ang=u*Math.PI*2;
   const side=sq(Math.cos(ang),.62),front=sq(Math.sin(ang),.72);
   const sh=v<.18?(.40+.60*Math.sin((v/.18)*Math.PI*.5)):1.;
   const halfW=(span*.5)*sh+v*splay;
   const pleat=Math.sin(ang*4+seed)*.008*v+Math.cos(ang*6-seed*.7)*.004*v;
   const open=style==='blazer'&&front<0&&v>.08&&v<.88?.010*(1-Math.abs(side)*.6):0;
   const zPos=side*halfW;
   const xPos=front*(thick*.5*(.78+.22*Math.sin(v*Math.PI)))+pleat+open;
   const shoulderSlope=Math.max(0,1-v/.22)*.036*Math.pow(Math.cos(ang),2);
   const yDrop=-v*len-shoulderSlope-.005*Math.sin(ang*4+seed)*v;
   verts.push(xPos,yDrop,zPos);
   if(i&&j){const k=j*(cols+1)+i;idx.push(k-cols-2,k-1,k,k-cols-2,k,k-cols-1)}
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 geo.setIndex(idx);geo.computeVertexNormals();
 return geo
}

function closetDetails(group,name,full,ox,oy,layoutId){
 if(!['Closet shelves','Closet side','Closet supports','Closet light'].includes(name))return;
 const key=name+'_'+layoutId+'_'+(full?'full':'cut');
 if(closetMeshes.has(key)){
  for(const m of closetMeshes.get(key))group.add(m.clone());
  return
 }
 const created=[],up=new T.Vector3(0,1,0);
 const pt=(x,y,z)=>new T.Vector3(x-ox,z,oy-y);
 function place(geo,pos,col,kind=''){
  const m=new T.Mesh(geo,typeof col==='string'?mat(col):col);
  m.position.copy(pos);m.castShadow=m.receiveShadow=true;m.userData.fine=true;
  if(kind==='cloth')m.userData.cloth=true;
  if(kind==='wood')m.userData.wood=true;
  group.add(m);created.push(m);return m
 }
 function box(x,y,z,w,d,h,col,r=0,a=0,kind=''){
  const m=place(shape(w,h,d,r,'b'),pt(x,y,z+h/2),col,kind);
  m.rotation.y=a;return m
 }
 function cyl(x,y,z,r1,h,col,r2=r1,kind=''){
  return place(new T.CylinderGeometry(r2,r1,h,16),pt(x,y,z+h/2),col,kind)
 }
 function ell(x,y,z,w,d,h,col,a=0,kind=''){
  const m=place(shape(w,h,d,0,'e'),pt(x,y,z+h/2),col,kind);
  m.rotation.y=a;return m
 }

 // Multi-layer folded clothing stack with rounded fold lips along the aisle edge
 function foldedStack(x,y,zBase,w,d,layers,faceAxis,seed=1,layerH=.024){
  let s=seed*977+13;
  const rnd=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
  let curZ=zBase;
  for(let i=0;i<layers.length;i++){
   const col=layers[i],h=layerH*(.86+rnd()*.24);
   const jx=(rnd()-.5)*.012,jy=(rnd()-.5)*.012,ang=(rnd()-.5)*.065;
   const lw=w*(.94+rnd()*.08),ld=d*(.94+rnd()*.08);
   box(x+jx,y+jy,curZ,lw,ld,h,col,h*.42,ang,'cloth');
   // Fuller rolled front fold lip facing the aisle (-Y for back wall, +X for left wall)
   const lipR=h*.47;
   const lx=faceAxis==='x'?x+jx+lw*.46:x+jx;
   const ly=faceAxis==='y'?y+jy-ld*.46:y+jy;
   const len=faceAxis==='x'?ld*.92:lw*.92;
   const lip=place(new T.CylinderGeometry(lipR,lipR,len,10),pt(lx,ly,curZ+h*.52),col,'cloth');
   lip.rotation.set(faceAxis==='x'?Math.PI/2:0,ang,faceAxis==='x'?0:Math.PI/2);
   curZ+=h*.94
  }
 }

 function fabricBin(x,y,z,w,d,h,col,handleCol,faceAxis){
  box(x,y,z,w,d,h,col,.014,0,'cloth');
  if(faceAxis==='y'){
   box(x,y-d*.504,z+h*.52,.115,.010,.026,handleCol,.003,0,'cloth');
  }else{
   box(x+w*.504,y,z+h*.52,.010,.115,.026,handleCol,.003,0,'cloth');
  }
 }

 function sneakerPair(x,y,z,yaw,col,soleCol='eae7df',accentCol='1f2124',tiltZ=0){
  for(const side of [-1,1]){
   const a=yaw+side*.07,ca=Math.cos(a),sa=Math.sin(a);
   const ox2=x-sa*side*.055,oy2=y+ca*side*.055;
   const put=(dx,dy,dz,w,d,h,c,r,kind='')=>{
    const m=box(ox2+dx,oy2+dy,z+dz+dx*Math.sin(tiltZ),w,d,h,c,r,0,kind);
    m.rotation.set(0,a,tiltZ,'ZYX');return m
   };
   // Sole + upper vamp + raised heel collar + tongue
   put(0,0,0,.245,.088,.026,soleCol,.012);
   put(ca*.01,sa*.01,.022,.222,.080,.042,col,.020,'cloth');
   put(-ca*.062,-sa*.062,.052,.085,.074,.044,col,.022,'cloth');
   put(-ca*.098,-sa*.098,.046,.016,.052,.040,accentCol,.005,'cloth');
   put(ca*.012,sa*.012,.058,.055,.046,.022,accentCol,.008,'cloth')
  }
 }

 function hangingItem(x,y,zRod,span,len,thick,col,style='shirt',seed=1){
  // Brushed brass hook + contoured wooden hanger + draped 3D garment
  const hook=place(new T.TorusGeometry(.016,.0025,8,16,Math.PI*1.35),pt(x,y,zRod),'cb9955');
  hook.rotation.y=Math.PI/2;
  place(hangerGeo(span*.92,.065),pt(x,y,zRod-.012),'794931','wood');
  const g=place(garmentGeo(span,len,thick,style,seed),pt(x,y,zRod-.082),col,'cloth');
  g.rotation.y=(seed%3-1)*.03
 }

 // ---------------------------------------------------------
 // CLOSEST LIGHT (all layouts: crisp round ceiling dome)
 // ---------------------------------------------------------
 if(name==='Closet light'){
  cyl(.782,6.598,2.568,.155,.018,'f5f3ef');
  cyl(.782,6.598,2.548,.140,.024,'fff6e5').castShadow=false;
  closetMeshes.set(key,created);return
 }

 // =========================================================
 // ORIGINAL (layoutId === 0): Photo-faithful recreation
 // =========================================================
 if(layoutId===0){
  if(name==='Closet supports'){
   // White slotted wall tracks (clamped to cutaway height when !full) + shelf brackets
   for(const sx of [.24,.66,1.06]){
    box(sx,7.412,.36,.022,.018,full?2.04:.68,'f1efe9',.002);
    for(const sz of [.42,.82,1.085,1.385,1.69,2.00,2.30]){
     if(!full&&sz>1.20)continue;
     box(sx,7.26,sz-.052,.012,.30,.022,'e4e2dc',.002);
     const br=box(sx,7.33,sz-.09,.010,.19,.014,'e4e2dc');br.rotation.x=.45
    }
   }
   for(const sy of [5.96,6.44,6.92]){
    box(.134,sy,.12,.018,.022,full?2.24:.92,'f1efe9',.002);
    for(const sz of [.42,.82,1.085,1.385,1.69,2.00,2.30]){
     if(!full&&sz>1.20)continue;
     box(.28,sy,sz-.052,.28,.012,.022,'e4e2dc',.002);
     const br=box(.21,sy,sz-.09,.19,.010,.014,'e4e2dc');br.rotation.z=-.45
    }
   }
   if(full){
    // Static export only. Walk supplies its own moving stile and flush pull.
    box(.409,5.775,.01,.038,.034,2.00,'dbd8d1',.003).userData.staticPocket=true;
    box(.428,5.775,.94,.003,.020,.11,'a8abae',.001).userData.staticPocket=true;
   }
  }

  if(name==='Closet shelves'){
   // Iconic sneaker-silhouette rug on the closet floor
   const rug=place(sneakerRugGeo(.48,.82,.007),pt(.80,6.56,.001),sneakerRugMat(),'cloth');
   rug.rotation.y=.08;rug.castShadow=false;
   // Brown storage box tucked under bottom corner
   box(.36,7.14,.002,.28,.24,.16,'8b6d4e',.004);
   // Shelf z=0.42: cream duvet on left + burgundy shopping bag, kraft pouch & black tote on right
   ell(.48,7.22,.44,.44,.34,.20,'d8d2c5',.12,'cloth');
   box(.94,7.28,.442,.30,.24,.095,'8c2325',.015,-.08,'cloth');
   box(.94,7.24,.53,.11,.08,.018,'d9b938',.002,-.08,'cloth');
   box(.95,7.12,.440,.28,.32,.016,'1d1f23',.004,0,'cloth');
   ell(.94,7.14,.46,.22,.18,.14,'b49872',.35,'cloth');
   // Shelf z=0.82: folded grey & white bulky bedding/jackets
   foldedStack(.56,7.21,.840,.34,.31,['dedcd6','dcdad4','585653','706c66'], 'y',11,.034);
   foldedStack(.95,7.21,.840,.32,.30,['e8e6e0','dcdad4','36383c','5e5b58'], 'y',12,.028);
   // Shelf z=1.085: navy graphic hoodie + 4-layer stack
   foldedStack(.58,7.21,1.104,.33,.30,['222742','262d4d','2c3356'],'y',13,.026);
   box(.59,7.18,1.182,.14,.11,.004,'9ba6bd',0,.05,'cloth');
   foldedStack(.96,7.21,1.104,.32,.30,['23283c','ebe8e0','4d242a','383a3f'],'y',14,.025);
   if(full){
    // Shelf z=1.385: black graphic hoodies + neon-yellow over coral-orange sweatshirts!
    foldedStack(.58,7.21,1.404,.34,.30,['212226','26282d','1c1e22','25272b'],'y',15,.026);
    box(.60,7.14,1.505,.09,.08,.004,'eae7df',0,.1,'cloth');
    foldedStack(.96,7.21,1.404,.33,.30,['de482c','de482c','e4dc38','e4dc38'],'y',16,.024);
    // Shelf z=1.69: grey/navy tees + cream fabric cube with cream handle
    foldedStack(.58,7.21,1.709,.33,.30,['252938','2c3142','62666d'],'y',17,.024);
    fabricBin(.95,7.22,1.709,.33,.32,.25,'d8d2c3','ede9df','y');
    // Shelf z=2.00: stacked baseball caps + taupe fabric cube with dark handle
    for(const [i,col] of [[0,'1b1d21'],[1,'46494e'],[2,'23252a']]){
     ell(.57+i*.015,7.22,2.020+i*.026,.18,.18,.088,col,0,'cloth');
     box(.57+i*.015,7.12,2.022+i*.026,.11,.085,.010,col,.004,.1*i,'cloth')
    }
    fabricBin(.95,7.22,2.019,.33,.32,.25,'a8957e','4d3f33','y');
    // Shelf z=2.30: folded grey garment/bag on top right
    ell(.88,7.22,2.320,.38,.28,.075,'6c7076',-.12,'cloth')
   }
  }

  if(name==='Closet side'){
   // Two lower shoe shelves (z=0.12 & 0.265) with sculpted sneakers brought forward to the lip
   sneakerPair(.42,5.97,.139,.26,'eae8e1','f4f2ec','1b1d21');
   sneakerPair(.42,6.24,.139,.18,'27292d','dedad2','eae7df');
   sneakerPair(.42,6.51,.139,.12,'969a9e','d4b888','e56242');
   sneakerPair(.42,6.78,.139,.16,'31343a','202226','787b80');
   sneakerPair(.42,5.99,.284,.24,'f0eee8','1b1d21','1b1d21');
   sneakerPair(.42,6.26,.284,.14,'32353b','e8e5dc','202226');
   sneakerPair(.42,6.53,.284,.18,'5c6166','c8b798','d96e4c');
   sneakerPair(.42,6.80,.284,.10,'202225','191a1d','4a4d52');
   // Shelf z=0.42: dark charcoal hoodie front + gym bag back
   ell(.32,6.08,.440,.34,.38,.17,'343130',.08,'cloth');
   box(.32,6.64,.440,.30,.38,.20,'222428',.035,0,'cloth');
   box(.34,6.64,.63,.22,.022,.015,'eae7df',.003);
   // Shelf z=0.82: blue denim jeans + plaid dark stack
   foldedStack(.32,6.06,.839,.32,.36,['597798','6a89ab','4b6888','3f5a78'],'x',21,.025);
   foldedStack(.32,6.50,.839,.30,.34,['362c28','4c3f39','2b2a2d'],'x',22,.024);
   // Shelf z=1.085: black pants/hoodies + grey & olive tees
   foldedStack(.32,6.06,1.104,.32,.36,['1c1d21','202226','1a1b1f','24262a','2a2c30'],'x',23,.024);
   foldedStack(.32,6.46,1.104,.30,.32,['9ca0a5','606469','2b2e33','8a8d92'],'x',24,.022);
   foldedStack(.32,6.82,1.104,.28,.28,['454b3f','353a31','27292c'],'x',25,.022);
   if(full){
    // Shelf z=1.385: two denim jeans stacks + black striped athletic shorts
    foldedStack(.32,6.05,1.404,.33,.36,['527193','6282a6','395474','486688','2c425e'],'x',26,.024);
    foldedStack(.32,6.45,1.404,.31,.34,['2a3e58','334b68','233348','3d5676'],'x',27,.024);
    foldedStack(.32,6.81,1.404,.28,.26,['1d1e22','24262b','1a1b1e'],'x',28,.024);
    box(.42,6.81,1.474,.05,.24,.005,'eae7df',0,0,'cloth');
    // Shelf z=1.69: crisp white tees stack + navy/grey stack + brown corner bin
    foldedStack(.32,6.06,1.709,.33,.36,['eae8e2','f0eee8','e3e0d8','eceae4','e6e3db','d8d2c6'],'x',29,.025);
    foldedStack(.32,6.50,1.709,.30,.34,['292e3a','393e4a','242832','d96236'],'x',30,.022);
    fabricBin(.32,6.88,1.709,.32,.31,.23,'685b4c','4a4035','x');
    // Shelf z=2.00: tall denim jeans stack + dark patterned shirts
    foldedStack(.32,6.08,2.019,.33,.36,['3d5776','4e6c8e','334a66','5d7c9e','374e6c','456182'],'x',31,.025);
    foldedStack(.32,6.56,2.019,.30,.38,['26282d','34363c','5e2b2f','2b3142'],'x',32,.024)
   }
  }
  closetMeshes.set(key,created);return
 }

 // =========================================================
 // OFFICE (1) & STUDIO (2): Ergonomic Boutique Dressing Room
 // =========================================================
 const studio=layoutId===2;
 const mill=studio?'64402d':'794931';
 const millDark=studio?'492d1e':'5a3421';
 const brass='cb9955';
 const basket=studio?'d6cfc0':'d4cab8';
 const basketPull=studio?'625343':'794931';

 if(name==='Closet shelves'){
  // Back wall 3-drawer built-in dresser chest (z=0.04..0.72, y=6.92..7.42)
  box(.645,7.17,.000,1.02,.47,.045,millDark,0,0,'wood');
  box(.645,7.17,.045,1.04,.50,.655,mill,.003,0,'wood');
  for(const dz of [.062,.274,.486]){
   box(.645,6.912,dz,1.00,.020,.198,mill,.003,0,'wood');
   box(.645,6.893,dz+.092,.26,.014,.014,brass,.003)
  }
  box(.645,7.16,.700,1.04,.52,.024,mill,.003,0,'wood');
  // Leather/walnut valet catchall tray, watch roll, sunglasses & amber cologne bottle
  box(.42,7.10,.724,.24,.17,.020,'2f2b28',.004,0,'wood');
  cyl(.38,7.11,.744,.026,.095,'7b5134');
  box(.48,7.08,.744,.11,.036,.014,'1e1f22',.004,.22);
  cyl(.88,7.10,.724,.028,.082,'8b5a2b');
  cyl(.88,7.10,.806,.014,.024,brass);

  if(full){
   // Upper millwork shelves (z=1.98 & z=2.30), side gables & brushed-brass hanging rod (z=1.86)
   for(const sx of [.135,1.155])box(sx,7.17,.724,.022,.50,1.59,mill,0,0,'wood');
   box(.645,7.17,1.98,1.04,.50,.024,mill,.002,0,'wood');
   box(.645,7.17,2.30,1.04,.50,.024,mill,.002,0,'wood');
   // Recessed warm LED strip under z=1.98 shelf + brushed brass hanging rod + end flanges
   box(.645,7.06,1.970,.96,.018,.008,'ffedcb').castShadow=false;
   const rod=cyl(.645,7.15,1.86,.013,1.00,brass);rod.rotation.z=Math.PI/2;
   for(const fx of [.155,1.135]){const fl=cyl(fx,7.15,1.86,.028,.012,brass);fl.rotation.z=Math.PI/2}
   // 11 sculpted 3D hanging garments with ergonomic spacing above the dresser
   const rack=studio?[
    [.23,.42,.92,.058,'24262b','coat',1],
    [.31,.40,.84,.050,'3a4539','blazer',2],
    [.39,.39,.72,.042,'e8e4db','shirt',3],
    [.47,.39,.70,.042,'f2efe8','shirt',4],
    [.56,.40,.75,.046,'5c6552','shirt',5],
    [.65,.41,.82,.052,'8c4f38','blazer',6],
    [.74,.39,.71,.042,'d8d1c4','shirt',7],
    [.83,.40,.74,.048,'404246','knit',8],
    [.92,.40,.80,.050,'2d384a','blazer',9],
    [1.01,.39,.70,.044,'c7beb0','shirt',10],
    [1.09,.42,.90,.056,'2c322b','coat',11]
   ]:[
    [.23,.42,.92,.058,'222428','coat',1],
    [.31,.40,.84,.050,'2d3b4e','blazer',2],
    [.39,.39,.72,.042,'f0ede6','shirt',3],
    [.47,.39,.71,.042,'e6e2d8','shirt',4],
    [.56,.40,.74,.046,'c2c8d2','shirt',5],
    [.65,.41,.82,.052,'8d6e52','blazer',6],
    [.74,.39,.72,.044,'4b5446','knit',7],
    [.83,.40,.75,.048,'3c4047','knit',8],
    [.92,.40,.82,.050,'252c3b','blazer',9],
    [1.01,.39,.70,.044,'d6cfc2','shirt',10],
    [1.09,.42,.88,.056,'36322f','coat',11]
   ];
   for(const [gx,span,len,thick,col,st,sd] of rack)hangingItem(gx,7.15,1.86,span,len,thick,col,st,sd);
   // Upper baskets & weekender bag
   fabricBin(.39,7.15,2.004,.38,.36,.24,basket,basketPull,'y');
   fabricBin(.90,7.15,2.004,.38,.36,.24,basket,basketPull,'y');
   box(.44,7.16,2.324,.40,.28,.22,studio?'4a382b':'6c4f38',.045,.08,'cloth');
   foldedStack(.92,7.16,2.324,.32,.30,[studio?'5c6552':'b8ae9c',studio?'d6cfc0':'d8d3c8',studio?'8c4f38':'6f7668'],'y',41,.032)
  }
 }

 if(name==='Closet side'){
  // Left-wall ergonomic millwork (x=0.12..0.48, y=5.90..6.82 -> leaves spacious 67cm aisle)
  for(const sy of [5.91,6.81])box(.30,sy,.000,.36,.022,full?2.32:1.04,mill,0,0,'wood');
  box(.30,6.36,.000,.34,.88,.040,millDark,0,0,'wood');
  // 2 angled shoe display shelves (z=0.14 & z=0.40) with brass heel-stop bars
  for(const sz of [.14,.40]){
   const sh=box(.30,6.36,sz,.34,.88,.020,mill,.002,0,'wood');
   sh.rotation.z=-.19;
   box(.445,6.36,sz-.014,.008,.86,.014,brass,.002)
  }
  sneakerPair(.30,6.04,.162,-.04,'f1efe9','e6e2da','c8c2b6',-.19);
  sneakerPair(.30,6.28,.162,.04,'8b684c','2b221c','594230',-.19);
  sneakerPair(.30,6.52,.162,-.05,'3d2c24','231914','231914',-.19);
  sneakerPair(.30,6.72,.162,.03,'3c4046','eae7df','282b30',-.19);
  sneakerPair(.30,6.05,.422,.03,'d8d3c8','eae7df','8b7b68',-.19);
  sneakerPair(.30,6.30,.422,-.04,'232529','eae7df','3d4045',-.19);
  sneakerPair(.30,6.56,.422,.02,studio?'5c6552':'6e5a47','dedad0','3a3d38',-.19);
  // Waist-level shelf (z=0.68) & mid-level shelf (z=1.00)
  for(const sz of [.68,1.00])box(.30,6.36,sz,.36,.88,.022,mill,.002,0,'wood');
  foldedStack(.31,6.12,.702,.30,.34,['344a68','476488','2c3f58','567396'],'x',51,.025);
  foldedStack(.31,6.58,.702,.30,.34,[studio?'c8bfa8':'b8aa92',studio?'5c6552':'6e675a',studio?'8c4f38':'4a5448'],'x',52,.025);
  foldedStack(.31,6.12,1.022,.30,.34,['f0ede6','e8e4dc','edeae2','dfd9ce'],'x',53,.024);
  fabricBin(.31,6.58,1.022,.31,.34,.18,basket,basketPull,'x');
  if(full){
   for(const sz of [1.32,1.64,1.98,2.30]){
    box(.30,6.36,sz,.36,.88,.022,mill,.002,0,'wood');
    if(sz<1.9)box(.42,6.36,sz-.008,.014,.84,.008,'ffedcb').castShadow=false
   }
   foldedStack(.31,6.12,1.342,.30,.34,[studio?'5c6552':'4a5547',studio?'4a5343':'757c70',studio?'d6cfc0':'c8c0b2'],'x',54,.025);
   foldedStack(.31,6.58,1.342,.30,.34,['2a2c30','3c3f45','232528','4e5158'],'x',55,.024);
   foldedStack(.31,6.12,1.662,.30,.34,[studio?'8c4f38':'947656',studio?'d6cfc0':'c8baa4',studio?'404246':'2d3646'],'x',56,.025);
   fabricBin(.31,6.58,1.662,.31,.34,.20,basket,basketPull,'x');
   fabricBin(.31,6.14,2.002,.32,.36,.24,basket,basketPull,'x');
   fabricBin(.31,6.58,2.002,.32,.36,.24,basket,basketPull,'x')
  }
 }

 if(name==='Closet supports'&&full){
  // Slim right-wall brushed-brass valet pegs with leather belt & linen tote (zero aisle intrusion)
  for(const py of [6.14,6.35,6.51]){
   const peg=cyl(1.135,py,1.54,.009,.042,brass);peg.rotation.z=Math.PI/2;
   const cap=cyl(1.112,py,1.54,.014,.008,brass);cap.rotation.z=Math.PI/2
  }
  box(1.125,6.14,1.12,.012,.034,.41,'5c3a24',.004,0,'cloth');
  box(1.123,6.14,1.11,.015,.038,.024,brass,.002);
  box(1.118,6.43,1.15,.028,.26,.31,'dcd5c6',.008,0,'cloth');
  for(const sy of [6.35,6.51])box(1.118,sy,1.45,.008,.018,.11,'b8aa94',.003,0,'cloth')
 }

 closetMeshes.set(key,created)
}
