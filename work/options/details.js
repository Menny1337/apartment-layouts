// Reference-photo details for the Existing (Original) apartment layout.
// World apartment [x, y, z] maps to group-local (x - ox, z, oy - y).
const detailMeshes=new Map();
existing.parts.find(([n])=>n==='Record cabinet')[2].splice(120);

const detailMat=(key,opts)=>{
 if(!materials[key]){
  const m=new T.MeshStandardMaterial(opts);
  m.name=key;materials[key]=m
 }
 return materials[key]
};

function makeCanvasTex(w,h,draw,emissive=false){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 draw(c.getContext('2d'),w,h);
 const tex=new T.CanvasTexture(c);
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 return {
  map:tex,roughness:emissive?.45:.9,
  ...(emissive?{emissive:new T.Color(0xffffff),emissiveMap:tex,emissiveIntensity:.85}:{})
 }
}

function pulpArtMat(){
 if(materials.pulpArt)return materials.pulpArt;
 const tex=images.pulpArt;
 tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping;
 return materials.pulpArt=new T.MeshStandardMaterial({map:tex,roughness:.92})
}

function sunsetArtMat(){
 if(materials.sunsetArt)return materials.sunsetArt;
 return materials.sunsetArt=new T.MeshStandardMaterial(makeCanvasTex(512,512,(c,w,h)=>{
  let s=1402;const rnd=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
  const sky=c.createRadialGradient(280,295,20,280,295,310);
  sky.addColorStop(0,'#fff3a8');sky.addColorStop(.26,'#ffae2b');sky.addColorStop(.52,'#e64815');
  sky.addColorStop(.76,'#4d2469');sky.addColorStop(1,'#142a6b');
  c.fillStyle=sky;c.fillRect(0,0,w,h);
  // Subtle stars in cobalt corners
  c.fillStyle='rgba(235,242,255,0.65)';
  for(let i=0;i<45;i++){const x=rnd()*w,y=rnd()*180;if(Math.hypot(x-280,y-295)>190)c.fillRect(x,y,2.5,2.5)}
  // Warm golden sun disk
  c.fillStyle='#ffe869';c.beginPath();c.arc(285,305,112,0,Math.PI*2);c.fill();
  // Dark hill & gnarled tree silhouette
  c.fillStyle='#140d12';
  c.beginPath();c.moveTo(0,445);c.quadraticCurveTo(180,415,512,468);c.lineTo(512,512);c.lineTo(0,512);c.closePath();c.fill();
  c.strokeStyle='#140d12';c.lineCap='round';
  const branch=(x1,y1,x2,y2,lw)=>{c.lineWidth=lw;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()};
  branch(92,460,118,170,26);branch(118,195,345,105,14);branch(118,240,390,185,11);
  branch(245,145,380,68,7);branch(105,210,18,110,10);branch(290,210,430,132,6);
  // Hanging swing & child silhouette
  c.lineWidth=2.5;c.beginPath();c.moveTo(236,158);c.lineTo(236,332);c.moveTo(266,144);c.lineTo(266,332);c.stroke();
  c.fillRect(228,330,46,6);
  c.beginPath();c.arc(251,280,13,0,Math.PI*2);c.fill();
  c.beginPath();c.ellipse(251,312,13,20,0,0,Math.PI*2);c.fill();
  branch(251,325,274,352,6);branch(248,325,264,354,6);
 }))
}

function sleeveArtMat(){
 if(materials.sleeveArt)return materials.sleeveArt;
 return materials.sleeveArt=new T.MeshStandardMaterial(makeCanvasTex(256,256,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,w,h);
  g.addColorStop(0,'#2e1a36');g.addColorStop(.5,'#8d3b72');g.addColorStop(1,'#d995a8');
  c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle='rgba(255,235,245,0.22)';c.beginPath();c.arc(135,122,68,0,Math.PI*2);c.fill();
  c.fillStyle='#1c1221';c.beginPath();c.arc(132,126,38,0,Math.PI*2);c.fill();
  c.fillStyle='#f3e8df';c.fillRect(16,18,52,18);
 }))
}

function coffeeArtMat(){
 if(materials.coffeeArt)return materials.coffeeArt;
 return materials.coffeeArt=new T.MeshStandardMaterial(makeCanvasTex(320,384,(c,w,h)=>{
  c.fillStyle='#ddd1bd';c.fillRect(0,0,w,h);
  c.strokeStyle='#9b8466';c.lineWidth=6;c.strokeRect(18,18,w-36,h-36);
  c.fillStyle='#6d5a46';c.font='bold 46px Georgia,serif';c.textAlign='center';
  c.fillText('COFFEE',w/2,92);
  c.font='italic 16px Georgia,serif';c.fillStyle='#8c765c';c.fillText('POSTCARD  ·  ESPRESSO',w/2,50);
  // Warm sepia cup & saucer
  c.fillStyle='#c4a889';c.beginPath();c.ellipse(168,236,78,24,0,0,Math.PI*2);c.fill();
  c.fillStyle='#f3ebe0';c.beginPath();c.ellipse(168,225,58,42,0,0,Math.PI);c.fill();
  c.fillStyle='#5c3a24';c.beginPath();c.ellipse(168,188,52,14,0,0,Math.PI*2);c.fill();
  // Rose accent bottom-left
  c.fillStyle='#a84448';c.beginPath();c.arc(84,304,26,0,Math.PI*2);c.fill();
  c.fillStyle='#48633e';c.beginPath();c.ellipse(54,322,18,8,-.5,0,Math.PI*2);c.fill();
  c.beginPath();c.ellipse(112,324,18,8,.5,0,Math.PI*2);c.fill();
 }))
}

// One local wall clock. Refresh canvases in place so the batched Walk
// materials and the layout editor always reference the same texture.
let houseTime=new Date(),clockTimer;
const clockFaces=new Map();
const clockText=()=>[houseTime.getHours(),houseTime.getMinutes()].map(x=>String(x).padStart(2,'0')).join(':');
function syncClocks(){
 clearTimeout(clockTimer);
 if(document.hidden)return;
 houseTime=new Date();
 for(const draw of clockFaces.values())draw();
 if(walking&&walkScene)walkDraw();else render();
 clockTimer=setTimeout(syncClocks,60025-houseTime.getSeconds()*1000-houseTime.getMilliseconds())
}
document.addEventListener('visibilitychange',syncClocks);
window.addEventListener('pageshow',syncClocks);
window.addEventListener('focus',syncClocks);
setTimeout(syncClocks,0);
function clockMat(key,fg){
 if(materials[key])return materials[key];
 const paint=(c,w,h)=>{
  c.fillStyle='#090d10';c.fillRect(0,0,w,h);
  c.fillStyle=fg;c.font='500 67px monospace';c.textAlign='center';c.textBaseline='middle';
  c.shadowBlur=5;c.shadowColor=fg;c.fillText(clockText(),w/2,h/2+3)
 };
 const m=new T.MeshStandardMaterial(makeCanvasTex(256,96,paint,true));
 const canvas=m.map.image;
 clockFaces.set(key,()=>{paint(canvas.getContext('2d'),256,96);m.map.needsUpdate=true});
 return materials[key]=m
}
function roomDetails(group,name,full,ox,oy){
 const targets=['Record cabinet','Media console','Computer desk','Corner base','Kitchen counter','Oven stack','Microwave niche','Entry storage'];
 if(!targets.includes(name))return;
 const showHigh=full||kShow();
 const key=(model===studio?'studio:':'')+name+(full?'full':showHigh?'kit':'cut');
 if(detailMeshes.has(key)){
  for(const m of detailMeshes.get(key))group.add(m.clone());
  return
 }
 const created=[],up=new T.Vector3(0,1,0);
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
  return place(new T.CylinderGeometry(r2,r1,h,20),pt(x,y,z+h/2),col)
 }
 function ell(x,y,z,w,d,h,col,a=0){
  const m=place(shape(w,h,d,0,'e'),pt(x,y,z+h/2),col);
  m.rotation.y=a;return m
 }
 function cord(pts,r,col){
  const curve=new T.CatmullRomCurve3(pts.map(([x,y,z])=>pt(x,y,z)));
  return place(new T.TubeGeometry(curve,pts.length*6,r,7,false),new T.Vector3(),col)
 }
 function tiltedCanvas(x,y,zBase,thick,w,h,tilt,artMaterial,frameCol='27211d',dir=-1){
  const q=new T.Quaternion().setFromEuler(new T.Euler(0,0,dir<0?-tilt:tilt));
  const qFace=new T.Quaternion().setFromAxisAngle(up,dir<0?-Math.PI/2:Math.PI/2);
  const center=pt(x,y,zBase+h/2);
  const frame=place(shape(thick,h,w,.002,'b'),center,frameCol);
  frame.quaternion.copy(q);
  const face=place(new T.PlaneGeometry(w-.004,h-.004),center.clone().add(new T.Vector3(dir*(thick/2+.0007),0,0).applyQuaternion(q)),artMaterial);
  face.quaternion.copy(q).multiply(qFace)
 }

 if(name==='Record cabinet'&&model===studio&&showHigh){
  function ledge(y,z,w){
   box(-.212,y,z-.032,.244,w,.032,'794931',.003);
   box(-.214,y,z-.034,.23,w-.024,.005,'513425',.001);
   // Concealed channel 10 cm from the wall with an opal diffuser.
   box(-.19,y,z-.038,.022,w-.10,.004,'574537',.001);
   box(-.19,y,z-.039,.015,w-.12,.002,'eee2cb',.0008).userData.fabricKind=51
  }
  function pot(y,z,s,color,trailing=false){
   const x=-.222,top=z+s*.88;
   cyl(x,y,z,.39*s,.88*s,color,.5*s);
   cyl(x,y,top-.015,.507*s,.014,color);
   cyl(x,y,top-.005,.456*s,.006,'372821');
   const greens=['354923','627b3e','52713a','405d30','859452'];
   function leaf(cx,cy,cz,len,width,a,tilt,k){
    const geo=new T.PlaneGeometry(1,1,4,8),p=geo.attributes.position;
    for(let i=0;i<p.count;i++){
     const u=p.getX(i)*2,v=p.getY(i)+.5;
     const r=width*Math.pow(Math.max(0,Math.sin(Math.PI*v)),.77)*(1.2-.5*v);
     p.setXYZ(i,u*r,len*v,.28*r*Math.abs(u)-len*.38*v*v);
    }
    geo.computeVertexNormals();
    const m=place(geo,pt(cx,cy,cz),greens[k%5]);
    m.rotation.order='YXZ';m.rotation.y=a;m.rotation.x=tilt;m.rotation.z=.23*Math.sin(k*5);
    const rev=geo.clone(),ix=rev.index.array;
    for(let j=0;j<ix.length;j+=3)[ix[j],ix[j+1]]=[ix[j+1],ix[j]];
    rev.computeVertexNormals();
    place(rev,m.position,greens[(k+3)%5]).rotation.copy(m.rotation)
   }
   for(let i=0;i<27;i++){
    const a=i*2.4,r=s*(.36+.42*(i%4)/3),h=s*(.22+.13*(i%7));
    const X=x+Math.sin(a)*r,Y=y-Math.cos(a)*r;
    cord([[x,y,top],[x+.4*(X-x),y+.4*(Y-y),top+h*.82],[X,Y,top+h]],.0018,'4a602c');
    leaf(X,Y,top+h,s*(.64+.32*Math.sin(i*5)),s*.2,a,.25+(i%5)*.31,i)
   }
   if(trailing)for(let k=0;k<4;k++){
    const pts=[[x,y,top],[-.332,y+(k-1.5)*.042,top-.045]];
    for(let j=0;j<8+(k*3)%7;j++){
     const Y=y+(k-1.5)*.052+.028*Math.sin(j*.64+k),Z=z+.038-j*.034;
     pts.push([-.35,Y,Z]);
     leaf(-.35,Y,Z,.089,.032,-1.52+.48*Math.sin(j),2.75,j+k)
    }
    cord(pts,.002,'465631')
   }
  }
  function books(y,z){
   ['c9bca5','49322a','a06b4c','e7e0ce'].forEach((c,i)=>box(-.22,y,z+i*.026,.17,.264-i*.011,.025,c,.002,.04*Math.sin(3*i)));
  }
   ledge(6.02,1.79,1.13);ledge(5.75,1.16,1.05);
   pot(6.42,1.79,.155,'d8d0be',true);books(5.68,1.79);
   pot(5.72,1.894,.1,'393431');pot(5.405,1.16,.186,'a96847');
   books(6.035,1.16);
 }
 if(name==='Record cabinet'&&model===existing){
  tiltedCanvas(-.124,6.050,.534,.024,.458,.878,.055,pulpArtMat());
  tiltedCanvas(-.140,5.572,.534,.022,.432,.478,.06,sunsetArtMat());
  // Hinged acrylic dust cover & vinyl LP sleeve resting on the turntable
  box(-.294,5.620,.596,.326,.432,.052,'b8ddeb',.002);
  const lp=box(-.292,5.628,.648,.312,.312,.005,sleeveArtMat(),.001,.11);
  lp.castShadow=false;
  // Metallic tonearm & counterweight detail
  cyl(-.212,5.442,.600,.016,.016,'8a9093');
  box(-.212,5.442,.614,.022,.022,.018,'242427',.002);
  // Stereo receiver knobs + 6 colorful mini figurines lined up on top
  for(const ky of [5.97,6.23]){
   const knob=cyl(-.456,ky,.564,.014,.014,'232426');knob.rotation.z=Math.PI/2
  }
  const led=box(-.456,6.02,.582,.004,.012,.005,detailMat('recLed',{color:0xe58a30,emissive:0xe58a30,emissiveIntensity:1.2}));
  led.castShadow=false;
  const figs=[['3b75c4',5.95,-.26],['e6b922',6.01,-.33],['eae6dc',6.07,-.24],['e06d2c',6.13,-.31],['3b948b',6.19,-.26],['563d2d',6.25,-.32]];
  for(const [col,fy,fx] of figs){
   cyl(fx,fy,.618,.013,.020,col,.010);
   ell(fx,fy,.636,.032,.028,.026,col);
   ell(fx,fy-.009,.656,.010,.008,.014,col);
   ell(fx,fy+.009,.656,.010,.008,.014,col)
  }
  // Wooden puck on left speaker & subtle speaker badges
  cyl(-.28,6.46,.824,.041,.021,'794931');
  for(const sy of [5.26,6.46])box(-.429,sy,.556,.004,.018,.014,'b4babc');
  // Cobalt yoga mat tucked between cabinet and window wall
  cyl(-.25,6.67,.004,.062,.62,'295186');
  cyl(-.25,6.67,.30,.0635,.018,'1a1b1e')
 }

 if(name==='Media console'){
  // White patch cords between Google Wifi puck and streaming hub + TV lead
  cord([[-.326,3.588,.522],[-.29,3.66,.518],[-.22,3.65,.516],[-.175,3.725,.520]],.0026,'eceae4');
  cord([[-.305,3.57,.520],[-.24,3.59,.516],[-.19,3.70,.516],[-.14,3.74,.520]],.0024,'eceae4');
  cord([[-.11,3.77,.520],[-.04,3.82,.53],[-.025,3.84,.90]],.0026,'1b1c1f');
  box(-.184,3.77,.521,.003,.008,.004,detailMat('hubLed',{color:0x4ce07a,emissive:0x4ce07a,emissiveIntensity:1.1}));
  // Fuller Monstera/pothos foliage on the left end of the media console
  for(let i=0;i<14;i++){
   const ang=i*2.399,r=.03+.075*(i/14),h=.638+.011*i;
   const lx=-.226+Math.cos(ang)*r,ly=2.777+Math.sin(ang)*r;
   ell(lx,ly,h,.088,.056,.014,['30472e','426039','4c6134','627746'][i%4],ang)
  }
 }

 if(name==='Computer desk'){
  // Apple Magic Trackpad beside keyboard + coiled white USB-C cable
  box(-3.065,6.068,.798,.112,.084,.007,'35373a',.002);
  cord([[-3.22,5.67,.801],[-3.26,5.74,.801],[-3.21,5.79,.801],[-3.16,5.73,.801],[-3.20,5.66,.801]],.0022,'e9e7e2');
  // Frosted acrylic award trophy with blue base + upright dark headphone case
  box(-3.46,6.22,.794,.068,.092,.015,'f2efe8',.002);
  box(-3.46,6.22,.809,.058,.082,.008,'1d4d9c',.001);
  box(-3.46,6.22,.817,.018,.066,.135,'b8ddeb',.002);
  box(-3.49,6.38,.794,.082,.125,.168,'292b2f',.032);
  // Stack of notebooks & pen cleanly in front of ThinkPad + under-desk height controller
  box(-3.03,6.28,.795,.13,.17,.012,'eae6dd',.002,.08);
  box(-3.03,6.28,.807,.12,.16,.007,'243449',.002,-.04);
  box(-2.96,6.54,.745,.046,.115,.020,'191a1d',.004);
  // Power strip, brick and cords under desk
  box(-3.55,5.58,.36,.052,.29,.028,'eae7e0',.004,.22);
  box(-3.58,5.78,.002,.062,.135,.028,'1c1d20',.004,-.35);
  cord([[-3.45,5.93,.79],[-3.56,5.88,.55],[-3.55,5.62,.38]],.0032,'1c1d20');
  cord([[-3.36,5.42,.79],[-3.50,5.46,.55],[-3.55,5.54,.38]],.0025,'1c1d20');
  if(full){
   box(-3.75,5.12,.76,.018,.11,.078,'e6e3da',.004);
   cord([[-3.73,5.12,.76],[-3.62,5.18,.48],[-3.55,5.46,.37]],.0028,'e9e7e2')
  }
 }

 if(name==='Kitchen counter'){
  // Coffee nook: leaning framed COFFEE print facing +X, black espresso machine, cups, jar & soap
  tiltedCanvas(-2.228,-5.84,.910,.020,.31,.37,.07,coffeeArtMat(),'7e644b',1);
  // Black Nespresso espresso machine
  box(-2.06,-5.74,.910,.20,.105,.235,'1d1e21',.018);
  box(-1.94,-5.74,.910,.11,.095,.018,'26272a',.004);
  box(-1.93,-5.74,.928,.095,.085,.003,'b4babc');
  cyl(-1.96,-5.74,1.08,.018,.042,'1d1e21');
  cyl(-2.02,-5.74,1.14,.008,.045,'b4babc');
  // Espresso tray + two ceramic cups
  box(-1.90,-5.96,.910,.085,.145,.008,'8d6746',.003);
  for(const cy of [-6.00,-5.92])cyl(-1.90,cy,.918,.024,.046,'f2efe8');
  // Glass capsule bowl with colorful pods
  cyl(-2.04,-5.58,.910,.056,.065,'b8ddeb');
  for(const [dx,dy,c] of [[-.02,-.01,'c8962e'],[.015,-.02,'2a6b48'],[.02,.015,'a62e32'],[-.01,.02,'42376b'],[0,0,'5c3926']]){
   cyl(-2.04+dx,-5.58+dy,.925,.014,.020,c,.010)
  }
  // Glass canister with wood lid & green Fairy dish-soap bottle near sink
  cyl(-2.14,-6.05,.910,.042,.125,'b8ddeb');
  cyl(-2.14,-6.05,1.035,.043,.018,'986641');


  if(showHigh){
   box(-2.265,-5.64,1.12,.016,.085,.075,'e6e3da',.004);
   cord([[-2.25,-5.64,1.12],[-2.19,-5.68,1.01],[-2.14,-5.74,.96]],.0026,'1e1f22')
  }
 }

 if(name==='Corner base'){
  // Chrome wire dish-drying rack on kitchen towel mat + water bottle + paper towel roll
  box(-1.98,-5.36,.910,.34,.29,.004,'cfd69e',.001);
  for(let i=-3;i<=3;i++)box(-1.98,-5.36+i*.04,.915,.31,.004,.004,'b4babc');
  for(const dx of [-.15,.15])for(const dy of [-.12,.12])cyl(-1.98+dx,-5.36+dy,.915,.003,.07,'b4babc');
  for(const z of [.95,.985]){
   for(const dx of [-.15,.15])box(-1.98+dx,-5.36,z,.004,.24,.004,'b4babc');
   for(const dy of [-.12,.12])box(-1.98,-5.36+dy,z,.30,.004,.004,'b4babc')
  }
  for(let i=0;i<4;i++)cyl(-2.06+i*.055,-5.36,.920,.028,.085,'b8ddeb');
  // Plastic water bottle & paper towel roll
  cyl(-1.76,-5.17,.910,.042,.24,'b8ddeb');
  cyl(-1.76,-5.17,1.15,.015,.018,'4da84b');
  cyl(-1.86,-5.16,.910,.056,.22,'f2efe8');
  if(showHigh){
   cyl(-2.24,-5.36,1.35,.006,.24,'b4babc').rotation.x=Math.PI/2;
   for(const [by,c] of [[-5.42,'5ea844'],[-5.30,'6ec44a']])cyl(-2.22,by,1.25,.010,.16,c)
  }
 }

 if(name==='Oven stack'&&showHigh){
  const clk=box(-1.635,-4.815,1.233,.004,.092,.036,clockMat('ovenClk','#eef4ff'));
  clk.castShadow=false
 }

 if(name==='Microwave niche'&&showHigh){
  const clk=box(-1.695,-4.627,1.535,.004,.058,.024,clockMat('mwClk','#4fa8ff'));
  clk.castShadow=false;
  // Grey mixing bowl & small plastic tub sitting on top of the microwave
  cyl(-1.93,-4.93,1.619,.085,.095,'54575a',.125);
  box(-1.92,-4.64,1.619,.18,.19,.072,'c8bc8e',.008)
 }

 if(name==='Entry storage'){
  // Stacked baseball caps on the exposed right top of the bottom cubby
  for(const [i,col] of [[0,'1e2024'],[1,'2c3b52'],[2,'191a1d']]){
   const z=0.576+i*.026,off=i*.010;
   ell(-1.66+off,-3.24,z,.17,.17,.082,col);
   box(-1.58+off,-3.24,z,.09,.125,.010,col,.004,.15*i)
  }
  // Reed diffuser bottle + second tiny succulent beside existing pot on shelf z=1.305
  cyl(-1.58,-3.34,1.305,.026,.078,'c9b79f');
  cyl(-1.58,-3.34,1.383,.011,.018,'242322');
  for(let i=0;i<5;i++){
   const a=(i-2)*.14;
   const r=cyl(-1.58+Math.sin(a)*.03,-3.34+Math.cos(a)*.02,1.39,.002,.13,'b89c72');
   r.rotation.z=-a;r.rotation.x=.12*(i%2?-1:1)
  }
  cyl(-1.70,-3.22,1.305,.026,.042,'e6dfd2');
  ell(-1.70,-3.22,1.345,.058,.058,.038,'496942')
 }

 detailMeshes.set(key,created)
}
