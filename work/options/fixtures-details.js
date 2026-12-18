// Apartment-wide Israeli-style (Gewiss/Nisko) light switches and power inlets/outlets
// hunted from walk-through video frames, calibration photos and user reference images.
const fixtureMeshes=new Map();

// Replace coarse single-box Kitchen splashback outlet placeholders with full detailed sockets.
for(const m of [existing,office,studio]){
 if(!m.parts.some(p=>p[0]==='Living discs')){
  const discs=existing.parts.find(p=>p[0]==='Living discs');
  m.parts.push([discs[0],discs[1],discs[2].slice(0,2)]);
 }
 for(const [n,,b] of m.parts){
  if(n==='Hall finish')b.splice(1,2);
  if(n==='Kitchen splashback'){
   for(let i=b.length-1;i>=0;i--)if(b[i][2]>=1.09&&b[i][3]<.10)b.splice(i,1);
  }
 }
}

function fixturesDetails(group,name,full,ox,oy,layoutId){
 if(full&&name.includes(" casing "))addMezuzah(group,name,ox,oy);
 const isOrig=layoutId===0;
 const targets=[
  'Front 10','TV spine 23','TV spine 24','Living right pier 7','Sofa side 5',
  'Kitchen back 11','Front 9','Kitchen divider 18',
  'Room 2 back 19','Bathroom entry 27','WC tile','Console return 8','Room 2 entry 26','Room 2 window 21','Room 2 window 20',
  'Bedroom entry 36','Headboard 39','Headboard 40','Living discs'
 ];
 if(!targets.includes(name))return;
 const showHigh=full||(['Kitchen back 11','Front 9','Kitchen divider 18'].includes(name)&&typeof kShow==='function'&&kShow());
 const key=name+'_'+layoutId+'_'+(full?'full':'cut')+'_'+(showHigh?'hi':'lo');
 if(fixtureMeshes.has(key)){
  for(const m of fixtureMeshes.get(key))group.add(m.clone());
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
 function cyl(x,y,z,r1,h,col,r2=r1){
  return place(new T.CylinderGeometry(r2,r1,h,36),pt(x,y,z+h/2),col)
 }
 function cord(pts,r,col){
  const curve=new T.CatmullRomCurve3(pts.map(([x,y,z])=>pt(x,y,z)));
  return place(new T.TubeGeometry(curve,pts.length*6,r,8,false),new T.Vector3(),col)
 }
 // Matte white architectural up/down wall sconce mounted flush on face ('+x'|'-x'|'+y'|'-y')
 function wallSconce(wx,wy,wz,face,spanAlong,height,depth,zone=-1){
  if(!full)return;
  wallBox(wx,wy,wz,face,spanAlong+.014,height*.84,.005,0,'e5e3dc',.002);
  wallBox(wx,wy,wz,face,spanAlong,height,depth,.004,'f5f4f0',.004);
  for(const dz of [height/2-.001,-height/2+.001]){
   const glow=wallBox(wx,wy,wz+dz,face,spanAlong-.020,.008,depth-.018,.011,'fff6e5',.002);
   glow.castShadow=false;
   if(zone>=0)glow.userData.lightZone=zone
  }
 }
 // Linear ceiling LED batten stripe mounted flush to 2.60 m ceiling along X axis
 function ceilingStripe(cx,cy,lenX,zone=2,wY=.072,hZ=.032){
  if(!full)return;
  box(cx,cy,2.600-hZ*.55,lenX,wY,hZ*.55,'f1f0eb',.004);
  for(const sx of [cx-lenX/2+.009,cx+lenX/2-.009]){
   box(sx,cy,2.600-hZ,.018,wY,hZ,'eae8e2',.002)
  }
  const diff=box(cx,cy,2.600-hZ,lenX-.036,wY-.008,hZ*.60,'fff6e5',.003);
  diff.castShadow=false;
  if(zone>=0)diff.userData.lightZone=zone
 }
 // Flush round white ceiling disc (matches Living discs / bath-details entry light)
 function ceilingDisc(cx,cy,r=.195,zone=-1){
  if(!full)return;
  cyl(cx,cy,2.564,r,.036,'f2f1ec');
  const diff=cyl(cx,cy,2.560,r-.015,.032,'fff6e5');
  diff.castShadow=false;
  if(zone>=0)diff.userData.lightZone=zone
 }
 // 3-spot white ceiling light bar for Bedroom (verified in 0600.jpg, 0675.jpg)
 function bedroomSpotBar(cx,cy,zone=7){
  if(!full)return;
  box(cx,cy,2.582,.56,.068,.018,'f2f1ec',.004);
  const spots=[[-0.20,0,.28,-.10],[0,0,0,.22],[0.20,0,-.28,-.10]];
  for(const [dx,dy,rz,rx] of spots){
   const sx=cx+dx,sy=cy+dy;
   cyl(sx,sy,2.564,.010,.020,'e5e3dc');
   const e=new T.Euler(rx,0,rz);
   const h=.074;
   const can=place(new T.CylinderGeometry(.036,.036,h,28),pt(sx,sy,2.562).add(new T.Vector3(0,-h*.5,0).applyEuler(e)),'f5f4f0');
   can.rotation.copy(e);
   const lens=place(new T.CylinderGeometry(.031,.031,.008,28),pt(sx,sy,2.562).add(new T.Vector3(0,-h-.001,0).applyEuler(e)),'fff6e5');
   lens.rotation.copy(e);lens.castShadow=false;lens.userData.lightZone=zone
  }
 }
 // Mount a box of spanAlong (tangent along wall), height, thickness flush on face ('+x'|'-x'|'+y'|'-y')
 // offsetOut is distance from bare wall face to the back of this element.
 function wallBox(wx,wy,wz,face,spanAlong,height,thickness,offsetOut,col,rad=0,tiltX=0,tiltZ=0){
  const xAxis=face==='+x'||face==='-x';
  const dir=(face==='+x'||face==='+y')?1:-1;
  const cx=xAxis?wx+dir*(offsetOut+thickness/2):wx;
  const cy=xAxis?wy:wy+dir*(offsetOut+thickness/2);
  const w=xAxis?thickness:spanAlong;
  const d=xAxis?spanAlong:thickness;
  const m=box(cx,cy,wz-height/2,w,d,height,col,rad);
  if(tiltX)m.rotation.x=tiltX;
  if(tiltZ)m.rotation.z=tiltZ;
  return m
 }
 function offsetPoint(wx,wy,wz,face,along,dz,out){
  if(face==='+x')return [wx+out,wy+along,wz+dz];
  if(face==='-x')return [wx-out,wy+along,wz+dz];
  if(face==='+y')return [wx+along,wy+out,wz+dz];
  return [wx+along,wy-out,wz+dz]
 }
 function wallSwitch(wx,wy,wz,face,gangs=1,opts={}){
  if(wz>1.02&&!showHigh)return;
  const plateW=.086;
  const plateH=.084,frameT=.0075,innerT=.0025;
  // White chamfered outer frame + subtle recessed inner bezel
  wallBox(wx,wy,wz,face,plateW,plateH,frameT,0,'f4f3ee',.003);
  wallBox(wx,wy,wz,face,plateW-.032,plateH-.030,innerT,frameT,'c0bdb5',.001);
  // Rocker paddles separated by narrow vertical shadow reveals
  const innerW=plateW-.036,gap=.0024;
  const rockW=(innerW-gap*(gangs-1))/gangs,rockH=plateH-.034;
  for(let i=0;i<gangs;i++){
   const along=-innerW/2+rockW/2+i*(rockW+gap);
   const [px,py,pz]=offsetPoint(wx,wy,wz,face,along,0,0);
   const rk=wallBox(px,py,pz,face,rockW,rockH,.006,frameT+innerT,opts.red?'931b20':'fbfaf6',.001);
   if(opts.zones&&opts.zones.length){
    const zi=opts.zones[Math.min(i,opts.zones.length-1)];
    const lb=(opts.labels&&opts.labels[Math.min(i,opts.labels.length-1)])||'Room light';
    rk.userData.switchInfo={zone:zi,label:lb,face}
   }
   if(i>0){
    const [sx,sy,sz]=offsetPoint(wx,wy,wz,face,along-rockW/2-gap/2,0,0);
    wallBox(sx,sy,sz,face,gap,rockH,.003,frameT+innerT,'a8a59e',0)
   }
  }
  if(opts.pilot){
   const [lx,ly,lz]=offsetPoint(wx,wy,wz,face,0,.018,0);
   const led=wallBox(lx,ly,lz,face,.008,.006,.003,frameT+innerT+.0035,detailMat('switchPilot',{color:0xe5483a,emissive:0xe5483a,emissiveIntensity:.95}));
   led.castShadow=false
  }
 }
 function wallOutlet(wx,wy,wz,face,gangs=1,opts={}){
  if(wz>1.02&&!showHigh)return;
  const modW=.054,gap=.008,pad=.015;
  const plateW=gangs===1?.084:pad*2+gangs*modW+(gangs-1)*gap;
  const plateH=.084,frameT=.0075;
  wallBox(wx,wy,wz,face,plateW,plateH,frameT,0,'f4f3ee',.003);
  const start=-((gangs-1)*(modW+gap))/2;
  for(let i=0;i<gangs;i++){
   const along=start+i*(modW+gap);
   const [mx,my,mz]=offsetPoint(wx,wy,wz,face,along,0,0);
   // Recessed socket well
   wallBox(mx,my,mz,face,.042,.042,.0025,frameT,'dedcd5',.004);
   // Israeli Type-H 3-pin holes (Left, Right, Bottom Earth)
   for(const [da,dz] of [[-.0095,.006],[.0095,.006],[0,-.011]]){
    const [hx,hy,hz]=offsetPoint(wx,wy,wz,face,along+da,dz,0);
    wallBox(hx,hy,hz,face,.0045,.0045,.002,frameT+.0015,'26282b',.001)
   }
  }
  if(opts.plugged){
   // White moulded right-angle plug + drooping cord
   const [px,py,pz]=offsetPoint(wx,wy,wz,face,0,0,0);
   wallBox(px,py,pz,face,.036,.042,.024,frameT+.002,'f3f1ec',.006);
   const p0=offsetPoint(wx,wy,wz,face,0,-.018,frameT+.016);
   const p1=offsetPoint(wx,wy,wz,face,.015,-.14,frameT+.032);
   const p2=offsetPoint(wx,wy,wz,face,.035,-.32,frameT+.018);
   const p3=offsetPoint(wx,wy,wz,face,.05,-.44,.005);
   cord([p0,p1,p2,p3],.003,'eeece6')
  }
 }

 // ---- Place photo-hunted switches & power inlets per structural wall ----
 if(name==='Front 10'){
  // IMG_7259 01:40. Left controls the shelf niche. The lower red switch is inactive.
  wallSwitch(-2.280,-1.915,1.24,'+x',2,{zones:[11,1],labels:['Entry shelf light','Entry ceiling light']});
  wallSwitch(-2.280,-1.915,1.128,'+x',1,{red:true,zones:[-1],labels:['Inactive entry switch']});
  wallOutlet(-2.280,-1.78,.42,'+x',1)
 }
 else if(name==='TV spine 23'){
  // From the kitchen approach, +y is screen left.
  wallSwitch(0,-2.98,1.24,'-x',2,{zones:[13,12],labels:['Kitchen pendants','Window-side kitchen strip']});
  wallSwitch(0,-2.98,1.124,'-x',1,{zones:[2],labels:['Sink-side kitchen strip']});
  // Corridor low plugged outlet visible in media_1797114935125_071d7380.jpg (clear in Original; covered by shoe cabinet in Office/Studio)
  if(isOrig)wallOutlet(0.000,-2.42,0.48,'-x',1,{plugged:true})
 }
 else if(name==='TV spine 24'){
  // Living TV wall media outlet behind TV cabinet (12.jpg, 16.jpg) - Original only (Media wall clads x=0..-0.08 in Office/Studio)
  if(isOrig)wallOutlet(0.000,3.25,0.44,'-x',3);
  wallSwitch(isOrig?.12:.122,1.082,1.20,'+x',2,{zones:[3,-1],labels:['Hallway light','Unassigned rocker']});
  if(isOrig)wallSconce(.120,1.62,1.88,'+x',.38,.092,.095,3);
  // Bedroom walk-in closet light switch & west-wall power outlet (0695.jpg)
  wallSwitch(0.120,5.26,1.20,'+x',1,{zones:[8],labels:['Walk-in closet light']});
  wallOutlet(0.120,4.96,0.62,'+x',1)
 }
 else if(name==='Console return 8'&&!isOrig){
  wallSwitch(-2.435,.020,1.283,'+y',2,{zones:[0,16],labels:['Middle living room light','Dining lights']})
 }
 else if(name==='Living right pier 7'){
  // TV wall, about 13 cm past the 5.12 m pier edge, level with the upper half of the original screen.
  wallSwitch(0,4.99,1.335,'-x',1,{zones:[10],labels:['Living room window light']});
  // Record cabinet power outlet visible beside black speaker in media_1797114656441_6886f451.jpg
  if(isOrig)wallOutlet(-0.090,5.42,0.85,'-x',2)
 }
 else if(name==='Sofa side 5'&&isOrig){
  // Living west wall low power outlets (0060.jpg, 15.jpg)
  wallOutlet(-3.780,2.15,0.42,'+x',2);
  wallOutlet(-3.780,3.85,0.42,'+x',2)
 }
 else if(name==='Kitchen back 11'){
  // Subway splashback front face sits at y = -6.267 (13 mm tile thickness in front of y = -6.280)
  // IMG_7256: the backsplash is uninterrupted over both bowls.
  wallOutlet(-1.777,-6.267,1.10,'+y',1);
  wallOutlet(0.78,-6.267,1.10,'+y',2);
  wallOutlet(1.77,-6.267,1.10,'+y',1)
 }
 else if(name==='Room 2 back 19'&&isOrig){
  // Dryer/utility nook power outlet (south face)
  wallOutlet(2.65,-3.240,0.55,'-y',1)
 }
 else if(name==='Bathroom entry 27'){
  // Facing into the bath, left is the ceiling and right is the mirror.
  wallSwitch(isOrig?1:.998,.505,1.22,'-x',2,{zones:[14,4],labels:['Vanity light','Bathroom ceiling light']})
 }
 else if(name==='WC tile'){
  wallSwitch(1.335,2.594,1.23,'-y',1,{zones:[5],labels:['Separate WC light']})
 }
 else if(name==='Room 2 entry 26'){
  // Room 2 inside doorway switch & outlet (clear in Original; fits between casing and Office wall / Studio mirror at x=1.00)
  if(isOrig){
   wallSwitch(1.08,-0.120,1.24,'-y',1,{zones:[6],labels:['Room 2 light']});
   wallOutlet(1.08,-0.120,0.42,'-y',1)
  }else{
   wallSwitch(1.065,-0.120,1.24,'-y',1,{zones:[6],labels:['Room 2 light']})
  }
 }
 else if(name==='Room 2 window 21'){
  // Room 2 east wall low outlet (0385.jpg)
  wallOutlet(3.920,-0.55,0.40,'-x',1)
 }
 else if(name==='Room 2 window 20'){
  // Room 2 southeast corner outlet + high AC outlet beside Room 2 AC (clear of wardrobe in all 3 layouts)
  wallOutlet(3.920,-2.55,0.42,'-x',2);
  wallOutlet(3.920,-2.42,2.28,'-x',1)
 }
 else if(name==='Bedroom entry 36'){
  wallSwitch(isOrig?1.078:1.86,isOrig?2.72:2.82,1.24,'+y',1,{zones:[7],labels:['Bedroom spotlights']});
  if(isOrig)wallOutlet(1.24,2.720,.42,'+y',1)
 }
 else if(name==='Headboard 39'||name==='Headboard 40'){
  // Each switch is just outside its own sconce. Outlets are mirrored.
  const second=name==='Headboard 40',zone=second?15:9;
  const x=second?3.56:1.66;
  wallSwitch(isOrig?x+(second?.135:-.135):second?3.78:1.35,isOrig?5.72:second?5.6335:5.5875,.81,'-y',1,
   {zones:[zone],labels:[second?'Bedside light by window':'Bedside light by closet']});
  if(isOrig){
   wallOutlet(x,5.72,.81,'-y',1);
   wallSconce(x,5.72,1.05,'-y',.105,.105,.095,zone);
   if(second&&!full)wallOutlet(3.45,5.72,2.28,'-y',1)
  }
 }
 else if(name==='Living discs'){
  // Bathroom flush round ceiling light, WC flush round ceiling light,
  // Kitchen 2-stripe linear LED battens & Bedroom 3-spot ceiling light bar
  ceilingDisc(2.76,1.17,.195,4);
  ceilingDisc(1.68,2.24,.135,5);
  ceilingStripe(-0.55,-5.15,1.22,2);
  ceilingStripe(1.35,-5.15,1.22,12);
  if(full&&!isOrig){
   box(2.57,.07,1.982,.81,.04,.012,'fff6e5').userData.lightZone=14;
   cyl(-1.935,-3.345,1.942,.052,.018,'ffedcb').userData.lightZone=11
  }
  bedroomSpotBar(2.01,4.22,7)
 }

 fixtureMeshes.set(key,created)
}

// IMG_7258. Square painted architrave, separate head, and inset stop.
// Dimensions in metres. Local X follows the opening, Z is normal to the wall.
// face points toward the stop. seat is the closed leaf face relative to wall centre.
const frameProfiles={
 'Room 2':{face:-1,seat:.008,stop:.021,width:.09},
 Bedroom:{face:1,seat:-.0225,stop:.030,width:.08},
 Bath:{face:-1,seat:.0065,stop:.026,width:.067},
 'Separate WC':{face:1,seat:.001,stop:.021,width:.064},
 Closet:{face:1,width:.044,slide:true}
};
const trimProjection=.015;
function interiorTrim(group,door,ox,oy){
 const [label,axis,c,lo,hi,t,,h]=door;
 const profile=frameProfiles[label];
 if(!profile)return;
 const {face,seat,stop,width,slide}=profile;
 const horizontal=axis==='x',mid=(lo+hi)/2,w=hi-lo;
 const trim=new T.Group();trim.name='Painted frame · '+label;
 trim.position.set((horizontal?mid:c)-ox,0,oy-(horizontal?c:mid));
 if(!horizontal)trim.rotation.y=Math.PI/2;
 group.add(trim);
 function board(x,y,z,width,height,depth,color,r=.0015){
  const m=new T.Mesh(shape(width,height,depth,r,'b'),mat(color));
  m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;m.userData.trim=m.userData.fine=true;trim.add(m)
 }
 const paint='f4f2ec',outer=t/2+trimProjection;
 // Narrow the bathroom-side head beneath the frosted transom.
 for(const side of [-1,1]){
  const head=slide?.038:label==='Bath'&&side===1?.05:.07;
  const z=side*(outer-.008);
  const casing=side===face?width:Math.min(width,.067);
  for(const end of [-1,1]){
   const size=slide&&end===1?.04:casing;
   board(end*(w+size)/2,(h+head)/2,z,size,h+head,.016,paint,.002);
  }
  board(0,h+head/2,z,w-.002,head,.016,paint,.002);
  if(side===face&&!slide)board(0,h+head-.003,side*outer,w+2*casing,.006,.006,paint,.0025);
 }
 // Three joined lengths of stock, with no raised threshold.
 function surround(start,end,inset,thickness,color,r){
  const span=w-2*inset,top=h-inset,z=(start+end)/2,depth=Math.abs(end-start);
  for(const sign of [-1,1])
   board(sign*(span-thickness)/2,(top-thickness)/2,z,thickness,top-thickness,depth,color,r);
  board(0,top-thickness/2,z,span,thickness,depth,color,r);
 }
 if(slide){
  // Leave the sliding leaf and its unscaled chrome pull a clear central slot.
  for(const side of [-1,1]){
   surround(side*(outer-.001),side*.024,0,.013,'eeeae1',.0015);
   surround(side*.024,side*.0215,.008,.005,'938b80',.0006);
  }
  board(0,h-.002,0,w,.004,.043,'aba79f',.0007);
  return
 }
 // Finish the swing side up to the clearance behind the closed panel.
 const rear=-face*(outer-.001),clearance=seat-face*.037;
 if(Math.abs(rear-clearance)>.004)surround(rear,clearance,0,.004,'eeeae1',.001);
 const front=face*(outer-.001),back=seat+face*.004;
 surround(front,back,0,stop,'eeeae1',.0013);
 surround(front+face*.0005,front-face*.003,0,.002,'988f80',.0006);
 surround(front+face*.001,front-face*.004,.002,.006,paint,.002);
 surround(back+face*.0005,seat,stop-.005,.005,'82796d',.0016);
 if(label==='Room 2'){
  // Continue the tile skirting around the exposed end of the TV wall.
  board(-mid+(lo-width-.0065)/2,.0385,-t/2-.003,lo-width+.0065,.073,.007,'786e63',.0007);
 }
}
// Local +Z faces the opening. Local -X points into the room.
function addMezuzah(group,name,ox,oy){
 const door=model.openings.find(([label])=>name.startsWith(label+' casing '));
 if(!door)return;
 interiorTrim(group,door,ox,oy);
 const [label,,axis,lo,hi,,,height]=door,half=Math.PI/2;
 const mounts={
  Entry:[axis-.071,lo,Math.PI,.20],
  Passage:[model.openings.find(([id])=>id==='Room 2')[3]-frameProfiles['Room 2'].width/2,lo+trimProjection,Math.PI,.31],
  Bedroom:[hi-frameProfiles.Bedroom.stop,axis-.037,-half,.093],
  'Room 2':[lo+frameProfiles['Room 2'].stop,axis+.037,half,.093]
 };
 if(!mounts[label])return;
 const [x,y,yaw,tilt]=mounts[label],base=new T.Group(),body=new T.Group();
 base.name='Mezuzah · '+label;
 base.position.set(x-ox,height*2/3+.084,oy-y);base.rotation.y=yaw;
 body.rotation.z=tilt;base.add(body);group.add(base);
 function piece(geo,material,z,x=0,y=0){
  const mesh=new T.Mesh(geo,material);
  mesh.position.set(x,y,z);mesh.userData.trim=mesh.userData.fine=true;
  mesh.castShadow=!material.transparent;mesh.receiveShadow=true;body.add(mesh);return mesh
 }
 const shell=detailMat('Clear acrylic',{color:0xf4eee1,roughness:.13,transparent:true,opacity:.24,depthWrite:false});
 const clear=(w,h,d,z,r,x,y)=>{piece(shape(w,h,d,r,'b'),shell,z,x,y).userData.fabricKind=48};
 clear(.026,.162,.005,.0025,.002);
 clear(.020,.160,.017,.0125,.003);
 const insert=detailMat('Silver vine · IMG_7258',{map:scrollSample,roughness:.33,metalness:.32});
 piece(new T.PlaneGeometry(.012,.133),insert,.0201).userData.fabricKind=49;
 piece(shape(.0124,.1335,.001,.0004,'b'),mat('443e35'),.0195);
 piece(shape(.009,.135,.009,0,'c'),mat('cfc5aa'),.010);
 for(const s of [-1,1]){
  clear(.0024,.147,.003,.020,.001,s*.0077,0);
  clear(.018,.012,.015,.012,.0024,0,s*.073);
  piece(shape(.014,.001,.012,.0004,'b'),mat('ad9c79'),.011,0,s*.068)
 }
}
