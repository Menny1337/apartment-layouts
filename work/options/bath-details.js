// Missing entry/passage ceiling light and photo-faithful Original bathroom details.
const bathMeshes=new Map();

// Add the missing entry/passage round ceiling disc, clear coarse bathroom placeholders,
// carve deep recessed Vanity sink basin, and upgrade Separate WC / WC across all layouts.
for(const [n,,b] of existing.parts){
 if(n==='Living discs')b.push([-1.16,-1.75,2.560,.440,.440,.036,'fff6e5',0,'c',0]);
 else if(n==='Glass shower')b.splice(3);
 else if(n==='Bath casing Bathroom entry')b.splice(3);
 else if(n==='Bathroom tile')b.splice(0);
}
for(const m of [existing,office,studio]){
 for(const [n,,b] of m.parts){
  if(n==='Vanity'&&b.length>=3){
   b[0][5]=.52;
   b.splice(1,2)
  }else if(n==='WC tile')b.splice(0);
  else if(n==='Separate WC bowl'&&b.length>=5)b.splice(3,2);
  else if(n==='WC'&&b.length>=4)b.splice(3,1);
 }
}

function bathTileMat(){
 if(materials.bathTile)return materials.bathTile;
 const c=document.createElement('canvas');c.width=512;c.height=512;
 const g=c.getContext('2d'),w=512,h=512;
 g.fillStyle='#8c9094';g.fillRect(0,0,w,h);
 // 2 columns x 4 rows of 60 x 30 cm chevron-ribbed grey ceramic tiles
 const cols=2,rows=4,tw=w/cols,th=h/rows;
 let seed=412;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let r=0;r<rows;r++){
  for(let col=0;col<cols;col++){
   const x0=col*tw,y0=r*th,tone=(rnd()-.5)*8;
   const base=Math.round(140+tone);
   g.fillStyle=`rgb(${base},${base+3},${base+7})`;
   g.fillRect(x0+2,y0+2,tw-4,th-4);
   g.save();g.beginPath();g.rect(x0+2,y0+2,tw-4,th-4);g.clip();
   // Alternating diagonal ribbed relief grooves per tile
   const dir=(r+col)%2?1:-1;
   for(let d=-th;d<tw+th;d+=9){
    g.strokeStyle='rgba(255,255,255,0.09)';g.lineWidth=2.2;
    g.beginPath();g.moveTo(x0+d,y0);g.lineTo(x0+d+dir*th*.6,y0+th);g.stroke();
    g.strokeStyle='rgba(25,28,32,0.13)';g.lineWidth=1.8;
    g.beginPath();g.moveTo(x0+d+3,y0);g.lineTo(x0+d+3+dir*th*.6,y0+th);g.stroke();
   }
   g.restore()
  }
 }
 // Subtle thin grout lines
 g.fillStyle='#72767b';
 for(let r=0;r<=rows;r++)g.fillRect(0,Math.min(h-3,r*th),w,3);
 for(let col=0;col<=cols;col++)g.fillRect(Math.min(w-3,col*tw),0,3,h);
 // Subtle stone micro-grain
 const img=g.getImageData(0,0,w,h);
 for(let i=0;i<img.data.length;i+=4){
  const n=(rnd()-.5)*12;img.data[i]+=n;img.data[i+1]+=n;img.data[i+2]+=n
 }
 g.putImageData(img,0,0);
 const tex=new T.CanvasTexture(c);
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;
 return materials.bathTile=new T.MeshStandardMaterial({map:tex,roughness:.54})
}

function bathDetails(group,name,full,ox,oy){
 const targets=['Living discs','Bathroom tile','Bath casing Bathroom entry','Vanity','Glass shower','WC'];
 if(!targets.includes(name))return;
 const key=name+'_'+(full?'full':'cut');
 if(bathMeshes.has(key)){
  for(const m of bathMeshes.get(key))group.add(m.clone());
  return
 }
 const created=[];
 const pt=(x,y,z)=>new T.Vector3(x-ox,z,oy-y);
 function place(geo,pos,col){
  const m=new T.Mesh(geo,typeof col==='string'?mat(col):col);
  m.position.copy(pos);m.castShadow=m.receiveShadow=true;m.userData.fine=true;
  group.add(m);created.push(m);return m
 }
 function box(x,y,z,w,d,h,col,r=0,a=0){
  const m=place(shape(w,h,d,r,'b'),pt(x,y,z+h/2),col);
  m.rotation.y=a;return m
 }
 function cyl(x,y,z,r1,h,col,r2=r1){
  return place(new T.CylinderGeometry(r2,r1,h,24),pt(x,y,z+h/2),col)
 }
 function horizCyl(x,y,zCenter,r1,len,axis,col,r2=r1){
  const m=place(new T.CylinderGeometry(r2,r1,len,24),pt(x,y,zCenter),col);
  if(axis==='x')m.rotation.z=Math.PI/2;
  else if(axis==='y')m.rotation.x=Math.PI/2;
  return m
 }
 function cord(pts,r,col){
  const curve=new T.CatmullRomCurve3(pts.map(([x,y,z])=>pt(x,y,z)));
  return place(new T.TubeGeometry(curve,pts.length*6,r,8,false),new T.Vector3(),col)
 }
 function tilePlane(x,y,zBase,wSpan,hSpan,rotY){
  const geo=new T.PlaneGeometry(wSpan,hSpan);
  const uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*wSpan/1.20,uv.getY(i)*hSpan/1.20);
  const m=place(geo,pt(x,y,zBase+hSpan/2),bathTileMat());
  m.rotation.y=rotY;m.castShadow=false;return m
 }

 if(name==='Living discs'&&full){
  // Crisp white outer trim bezels around all three flush-mount ceiling lights
  for(const [dx,dy,rad] of [[-1.89,2.90,.25],[-1.89,6.06,.18],[-1.16,-1.75,.22]]){
   const rim=cyl(dx,dy,2.576,rad+.016,.024,'f5f3ef',rad+.018);
   rim.castShadow=false
  }
 }

 if(name==='Bathroom tile'){
  const top=full?2.04:1.04;
  // North back wall, South vanity wall, WC partition, NW return, and doorway wall
  tilePlane(3.42,2.582,0,2.14,top,0);
  tilePlane(2.79,.014,0,3.38,top,Math.PI);
  tilePlane(2.354,2.15,0,.88,top,Math.PI/2);
  tilePlane(1.725,1.705,0,1.25,top,0);
  tilePlane(1.104,.345,0,.67,top,Math.PI/2);
  tilePlane(1.104,1.52,0,.38,top,Math.PI/2);
  // Tiled dwarf wall under the bathroom window
  tilePlane(4.476,1.30,0,2.54,Math.min(.845,top),-Math.PI/2)
 }

 if(name==='Bath casing Bathroom entry'){
  if(full){
   // White aluminum-framed frosted transom window above bathroom doorway
   box(1.05,1.01,2.08,.125,.64,.032,'fbfaf6',.002);
   box(1.05,1.01,2.41,.125,.64,.032,'fbfaf6',.002);
   for(const ty of [.706,1.314])box(1.05,ty,2.08,.125,.032,.36,'fbfaf6',.002);
   box(1.05,1.01,2.11,.106,.58,.30,'cfd8da');
   box(1.106,1.01,2.11,.006,.58,.30,'9fb1b6');
   const firstHeater=created.length;
   horizCyl(1.52,1.62,2.18,.062,.52,'x','b4babc');
   horizCyl(1.52,1.585,2.148,.044,.42,'x','383a3e');
   for(const hx of [1.26,1.78])horizCyl(hx,1.62,2.18,.066,.024,'x','8a9093');
   cord([[1.76,1.64,2.12],[1.76,1.64,1.78],[1.76,1.64,1.48]],.002,'ebe8e0');
   for(const m of created.slice(firstHeater))m.userData.simpleHeater=true;
   // Delicate ceiling hook and thin hanging wire near center
   cyl(2.05,.85,2.585,.009,.015,'28292c');
   cord([[2.05,.85,2.585],[2.05,.85,2.28],[2.05,.85,2.02]],.0012,'b4babc')
  }
 }

 if(name==='Vanity'){
  if(full){
   // Glowing vanity LED strip above mirror + chrome towel rail past vanity
   const vLed=box(2.57,.07,1.982,.81,.04,.012,'fff6e5');
   vLed.castShadow=false;vLed.userData.lightZone=14;
   horizCyl(1.52,.075,1.48,.010,.56,'x','b4babc');
   for(const rx of [1.26,1.78])horizCyl(rx,.045,1.48,.012,.06,'y','b4babc');
   // Wall outlet & coiled charging cord for electric toothbrush
   box(1.90,.020,1.08,.082,.014,.082,'f3f1eb',.004);
   cord([[1.90,.028,1.08],[1.93,.06,.98],[1.97,.10,.92],[2.00,.14,.89]],.0022,'f0eee8')
  }
  // Electric toothbrush on charging stand, black cup + toothbrushes, soap pump, hairbrush
  cyl(2.00,.14,.885,.022,.014,'f4f2ec');
  cyl(2.00,.14,.899,.013,.145,'232529');
  cyl(2.00,.14,1.044,.005,.055,'f4f2ec');
  cyl(2.09,.15,.885,.034,.085,'222428');
  cyl(2.08,.14,.92,.004,.13,'3b8594');cyl(2.10,.16,.92,.004,.12,'eae8e1');
  cyl(2.22,.15,.885,.034,.11,'a3c6ce');
  cyl(2.22,.15,.995,.010,.032,'242528');
  box(2.02,.36,.885,.18,.048,.024,'1e2024',.008,.18)
 }

 if(name==='Glass shower'){
  // Round chrome floor drain
  cyl(3.92,2.12,.026,.054,.004,'8a9093').castShadow=false;
  cyl(3.92,2.12,.028,.042,.004,'383a3e').castShadow=false;
  // Mixer valve, handheld shower wand & looping stainless hose
  horizCyl(3.80,2.55,1.08,.032,.048,'y','b4babc');
  box(3.96,2.54,1.16,.024,.035,.045,'b4babc',.004);
  cyl(3.96,2.51,1.14,.011,.13,'323438');
  cyl(3.96,2.50,1.26,.028,.024,'242629');
  cord([[3.80,2.53,1.06],[3.82,2.51,.84],[3.89,2.50,.68],[3.95,2.51,.88],[3.96,2.51,1.14]],.006,'9ea2a6');
  if(full){
   // Black/chrome rainfall shower head & curved arm + chrome stabilizer bar + hinges
   horizCyl(3.94,2.41,2.18,.012,.36,'y','b4babc');
   cyl(3.94,2.24,2.16,.012,.022,'b4babc');
   cyl(3.94,2.24,2.14,.145,.020,'2b2d30');
   cord([[3.36,1.98,1.98],[3.62,2.58,1.98]],.010,'b4babc');
   for(const hz of [.45,1.65])box(3.36,1.71,hz,.032,.042,.068,'b4babc',.003);
   // Chrome wall shelf with purple shampoo bottle
   box(3.94,2.50,1.62,.48,.11,.014,'b4babc',.002);
   horizCyl(3.84,2.50,1.662,.028,.18,'x','8c24a8');
   // Two-tier hanging wire caddy on glass panel with bottles
   for(const cz of [1.34,1.68]){
    box(3.41,2.28,cz,.09,.24,.012,'eae7df',.002);
    box(3.45,2.28,cz+.028,.006,.24,.045,'eae7df')
   }
   for(const cy of [2.17,2.39])box(3.38,cy,1.34,.005,.005,.65,'eae7df');
   cyl(3.41,2.23,1.35,.028,.14,'d89a28');
   cyl(3.41,2.32,1.35,.020,.10,'eae8e1');
   cyl(3.41,2.24,1.69,.028,.16,'3d8f4e')
  }
 }

 if(name==='WC'){
  // Clad WC cistern in textured chevron tile + dual-flush buttons + succulent + toilet brushes
  const hCis=full?1.17:1.04;
  tilePlane(2.84,2.372,0,.90,hCis,0);
  tilePlane(2.388,2.485,0,.22,hCis,-Math.PI/2);
  tilePlane(3.292,2.485,0,.22,hCis,Math.PI/2);
  const topGeo=new T.PlaneGeometry(.90,.22);topGeo.rotateX(-Math.PI/2);
  const uv=topGeo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.90/1.20,uv.getY(i)*.22/1.20);
  place(topGeo,pt(2.84,2.485,hCis+.003),bathTileMat()).castShadow=false;
  if(full){
   // Tiny potted green succulent on left cistern ledge
   cyl(2.49,2.46,1.173,.026,.042,'282a2e');
   for(let i=0;i<6;i++){
    const a=i*1.047;
    box(2.49+Math.cos(a)*.015,2.46+Math.sin(a)*.015,1.215,.024,.016,.018,'4c6b3b',.005,a)
   }
  }
  // Chrome dual-flush buttons + two toilet brush holders on floor
  horizCyl(2.815,2.356,.915,.022,.008,'y','d4d7da');
  horizCyl(2.865,2.356,.915,.014,.008,'y','d4d7da');
  cyl(2.50,2.44,.002,.048,.16,'e8e5dc');cyl(2.50,2.44,.16,.010,.22,'d8d5cc');
  box(3.18,2.44,.002,.088,.088,.14,'b4b8bc',.006);cyl(3.18,2.44,.14,.009,.22,'8a9093')
 }

 bathMeshes.set(key,created)
}

// High-fidelity Separate WC, bathroom WC bowl interior, and 13 cm deep recessed
// Vanity sink basin shared across all 3 layouts (Original, Office, Studio).
const wcSinkMeshes=new Map();
function wcAndSinkDetails(group,name,full,ox,oy){
 const targets=['Vanity','WC tile','Separate WC bowl','WC cabinet','WC grille','WC'];
 if(!targets.includes(name))return;
 const key=name+'_'+(full?'full':'cut');
 if(wcSinkMeshes.has(key)){
  for(const m of wcSinkMeshes.get(key))group.add(m.clone());
  return
 }
 const created=[];
 const pt=(x,y,z)=>new T.Vector3(x-ox,z,oy-y);
 function place(geo,pos,col){
  const m=new T.Mesh(geo,typeof col==='string'?mat(col):col);
  m.position.copy(pos);m.castShadow=m.receiveShadow=true;m.userData.fine=true;
  group.add(m);created.push(m);return m
 }
 function box(x,y,z,w,d,h,col,r=0){
  return place(shape(w,h,d,r,'b'),pt(x,y,z+h/2),col)
 }
 function cyl(x,y,z,r1,h,col,r2=r1,segs=24){
  return place(new T.CylinderGeometry(r2,r1,h,segs),pt(x,y,z+h/2),col)
 }
 function ellip(x,y,z,rx,ry,h,col){
  const g=new T.CylinderGeometry(1,1,h,28);g.scale(rx,1,ry);
  return place(g,pt(x,y,z+h/2),col)
 }
 function horizCyl(x,y,zCenter,r,len,axis,col){
  const m=place(new T.CylinderGeometry(r,r,len,20),pt(x,y,zCenter),col);
  if(axis==='x')m.rotation.z=Math.PI/2;
  else if(axis==='y')m.rotation.x=Math.PI/2;
  return m
 }
 function tilePlane(x,y,zBase,wSpan,hSpan,rotY){
  const geo=new T.PlaneGeometry(wSpan,hSpan);
  const uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*wSpan/1.20,uv.getY(i)*hSpan/1.20);
  const m=place(geo,pt(x,y,zBase+hSpan/2),bathTileMat());
  m.rotation.y=rotY;m.castShadow=false;return m
 }

 if(name==='Vanity'){
  // Dark upper vanity cabinet aprons flanking the cutout (keeps z=0.75..0.83 flush under counter)
  box(2.0725,.267,.75,.255,.52,.08,'5a5651',.008);
  box(3.0675,.267,.75,.255,.52,.08,'5a5651',.008);
  box(2.57,.507,.75,.74,.04,.08,'5a5651',.006);
  // Dark drawer reveal line & slim satin aluminum drawer pull bar across cabinet front
  box(2.57,.528,.515,1.24,.004,.005,'2c2b29');
  box(2.57,.531,.802,.70,.012,.012,'9ca0a6',.003);
  // White porcelain countertop deck framing the 0.74 x 0.30 m recessed cutout (cx=2.57, cy=0.325)
  box(2.0625,.27,.83,.275,.54,.055,'fbfaf6',.010);
  box(3.0775,.27,.83,.275,.54,.055,'fbfaf6',.010);
  box(2.57,.0875,.83,.74,.175,.055,'fbfaf6',.008);
  box(2.57,.5075,.83,.74,.065,.055,'fbfaf6',.008);
  // 13 cm deep recessed glazed ceramic sink basin (z=0.755..0.885)
  box(2.57,.325,.755,.76,.32,.014,'eae9e4',.004);
  box(2.57,.182,.758,.74,.014,.126,'f2f1ed');
  box(2.57,.468,.758,.74,.014,.126,'f2f1ed');
  box(2.207,.325,.758,.014,.30,.126,'e8e7e2');
  box(2.933,.325,.758,.014,.30,.126,'e8e7e2');
  // Inner lip shadow bevel & chrome overflow ring + center drain assembly
  box(2.57,.178,.878,.74,.006,.007,'dfded8');
  box(2.57,.472,.878,.74,.006,.007,'dfded8');
  horizCyl(2.57,.191,.850,.012,.004,'y','b8bcc0');
  horizCyl(2.57,.192,.850,.007,.004,'y','2b2d30');
  cyl(2.57,.325,.768,.030,.003,'b8bcc0');
  cyl(2.57,.325,.770,.021,.003,'323539');
  cyl(2.57,.325,.772,.015,.005,'d2d5da')
 }
 else if(name==='WC tile'){
  // Chevron-ribbed grey ceramic tile walls + white trim cap inside Separate WC
  const hWall=full?1.45:1.04;
  tilePlane(1.675,1.836,0,1.11,hWall,Math.PI);
  tilePlane(1.675,2.594,0,1.11,hWall,0);
  tilePlane(2.086,2.215,0,.77,Math.min(1.14,hWall),-Math.PI/2);
  if(full){
   box(1.675,1.836,1.45,1.11,.014,.012,'e6e4de');
   box(1.675,2.594,1.45,1.11,.014,.012,'e6e4de')
  }
 }
 else if(name==='Separate WC bowl'){
  // Porcelain seat rim, shadowed inner bowl recess + aqua water oval + chrome lid hinges
  ellip(1.855,2.245,.467,.185,.135,.004,'cbcac4');
  ellip(1.835,2.245,.470,.115,.082,.003,'9fc4ce');
  box(2.04,2.245,.466,.042,.23,.010,'f5f4f0',.004);
  for(const hy of [2.15,2.34])cyl(2.04,hy,.474,.012,.008,'c4c8ce');
  // Brushed-chrome dual-flush cistern plate (on West cistern face x = 2.086)
  box(2.080,2.245,.905,.010,.232,.152,'c4c8ce',.004);
  box(2.075,2.245,.913,.004,.208,.132,'a9adb3',.003);
  horizCyl(2.072,2.218,.980,.028,.006,'x','dfe2e6');
  horizCyl(2.072,2.275,.980,.019,.006,'x','dfe2e6');
  // Wall-mounted chrome toilet paper holder + paper roll on South WC wall
  horizCyl(1.56,1.838,.68,.020,.008,'y','c4c8ce');
  horizCyl(1.56,1.872,.68,.007,.068,'y','b8bcc0');
  horizCyl(1.615,1.906,.68,.006,.115,'x','b8bcc0');
  horizCyl(1.615,1.906,.68,.048,.098,'x','f5f4ef');
  horizCyl(1.615,1.906,.68,.018,.100,'x','8c7559');
  box(1.615,1.860,.60,.085,.003,.080,'f2f1eb');
  // Floor-standing brushed-chrome toilet brush holder beside cistern
  cyl(2.00,1.95,.002,.048,.15,'b8bcc0');
  cyl(2.00,1.95,.15,.009,.24,'d4d7dc')
 }
 else if(name==='WC cabinet'){
  if(full){
   box(1.901,2.235,1.46,.004,.005,.67,'2a2520')
  }
 }
 else if(name==='WC grille'&&full){
  // Crisp white aluminum perimeter bezel around Separate WC exhaust grille
  box(2.20,2.26,2.148,.038,.48,.018,'f1f0eb',.002);
  box(2.20,2.26,2.520,.038,.48,.018,'f1f0eb',.002);
  for(const gy of [2.025,2.495])box(2.20,gy,2.148,.038,.018,.39,'f1f0eb',.002)
 }
 else if(name==='WC'){
  // Bathroom WC sculpted bowl recess + aqua water oval + chrome soft-close hinge bar
  ellip(2.84,2.170,.470,.132,.182,.004,'cbcac4');
  ellip(2.84,2.148,.473,.080,.112,.003,'9fc4ce');
  box(2.84,2.380,.470,.23,.042,.010,'f5f4f0',.004);
  for(const hx of [2.74,2.94])cyl(hx,2.380,.478,.012,.008,'c4c8ce')
 }

 wcSinkMeshes.set(key,created)
}
