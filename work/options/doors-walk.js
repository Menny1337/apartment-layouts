// Interactive Walk-mode doors (4 detailed hinged leaves + Left-to-Right sliding
// Walk-in Closet pocket door) with sculpted hardware, smooth animation, real-time
// Walk shading, occlusion-safe raycasting, dynamic threshold collision and live minimap.
const walkDoors=[];

const DOOR_SPECS={
 'Room 2 leaf':{
  label:'Room 2 door',type:'hinge',hinge:[.225,-.084],
  openAngle:0,closedAngle:Math.PI/2,defaultOpen:1,
  axis:'z',dir:1,thickAxis:'x',thick:.032,span:.696,privacy:false,inSide:1,
  block:[.21,-.244,.92,.076]
 },
 'Bathroom leaf':{
  label:'Bathroom door',type:'hinge',hinge:[1.073,1.310],
  openAngle:0,closedAngle:-Math.PI/2,defaultOpen:1,
  axis:'x',dir:1,thickAxis:'z',thick:.033,span:.634,privacy:true,inSide:-1,
  block:[.913,.67,1.233,1.33]
 },
 'Bedroom leaf':{
  label:'Bedroom door',type:'hinge',hinge:[.224,2.699],
  openAngle:0,closedAngle:-Math.PI/2,defaultOpen:1,
  axis:'z',dir:-1,thickAxis:'x',thick:.032,span:.722,privacy:false,inSide:1,
  block:[.20,2.539,.94,2.859]
 },
 'WC leaf':{
  label:'Separate WC door',type:'hinge',hinge:[1.045,2.535],
  openAngle:-Math.PI*.44,closedAngle:0,defaultOpen:0,
  axis:'z',dir:1,thickAxis:'x',thick:.032,span:.640,privacy:true,inSide:1,
  block:[.885,1.895,1.205,2.535]
 }
};

function bakeDynamicDoor(items,originX,originY,finishFn,ownFn){
 let count=0,faces=0;
 for(const {geometry:g} of items){count+=g.attributes.position.count;faces+=g.index?.count||g.attributes.position.count}
 const pos=new Float32Array(count*3),norm=new Float32Array(count*3),uv=new Float32Array(count*2),color=new Float32Array(count*3),props=new Float32Array(count*3),idx=new Uint32Array(faces);
 const tmp=new T.Vector3();let base=0,offset=0;
 for(const {geometry:g,matrixWorld:matrix,material:m} of items){
  const a=g.attributes,n=a.position.count;
  for(let i=0;i<n;i++){
   const k=3*(base+i);
   tmp.fromBufferAttribute(a.position,i).applyMatrix4(matrix);
   pos[k]=tmp.x-originX;pos[k+1]=tmp.y;pos[k+2]=tmp.z+originY;
   tmp.fromBufferAttribute(a.normal,i).transformDirection(matrix).toArray(norm,k);
   m.color.toArray(color,k);
   props[k]=1-m.roughness+m.metalness;props[k+1]=0;props[k+2]=0
  }
  if(a.uv)uv.set(a.uv.array,base*2);
  if(g.index){for(let i of g.index.array)idx[offset++]=base+i}
  else for(let i=0;i<n;i++)idx[offset++]=base+i;
  base+=n
 }
 const geo=ownFn(new T.BufferGeometry());
 for(const [k,arr] of Object.entries({position:pos,normal:norm,tint:color,finishInfo:props,uv}))geo.setAttribute(k,new T.BufferAttribute(arr,k==='uv'?2:3));
 geo.setIndex(new T.BufferAttribute(idx,1));
 geo.computeBoundingBox();geo.computeBoundingSphere();
 return new T.Mesh(geo,finishFn(items[0].material,true))
}

function buildHingedDetails(spec,originX,originY,disposeQueue){
 const {axis,dir,thick,span,privacy,inSide}=spec;
 const chromeMat=new T.MeshStandardMaterial({color:0xc5c9cf,roughness:.24,metalness:.84});
 const trimMat=new T.MeshStandardMaterial({color:0xdedad2,roughness:.56});
 const darkMat=new T.MeshStandardMaterial({color:0x27292d,roughness:.5});
 const brassHingeMat=new T.MeshStandardMaterial({color:0xb2b6bc,roughness:.30,metalness:.78});
 const items=[];
 const pushItem=(g,lx,ly,lz,m,rx=0,ry=0,rz=0)=>{
  const q=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz));
  const matW=new T.Matrix4().compose(new T.Vector3(originX+lx,ly,-originY+lz),q,new T.Vector3(1,1,1));
  disposeQueue.push(g);
  items.push({geometry:g,matrixWorld:matW,material:m})
 };
 const leafPt=(u,y,v)=>axis==='x'?[u,y,v]:[v,y,u];
 const boxPart=(u,y,v,lenU,hY,thV,m)=>{
  const [lx,ly,lz]=leafPt(u,y,v);
  const g=axis==='x'?new T.BoxGeometry(lenU,hY,thV):new T.BoxGeometry(thV,hY,lenU);
  pushItem(g,lx,ly,lz,m)
 };
 const faceCyl=(u,y,v,r,h,m)=>{
  const [lx,ly,lz]=leafPt(u,y,v);
  const g=new T.CylinderGeometry(r,r,h,24);
  if(axis==='x')pushItem(g,lx,ly,lz,m,Math.PI/2,0,0);
  else pushItem(g,lx,ly,lz,m,0,0,Math.PI/2)
 };

 // Top & bottom edge trims + brushed stainless latch faceplate on the latch stile
 boxPart(dir*span,2.012,0,.002,.004,thick-.004,trimMat);
 boxPart(dir*span,.985,0,.003,.138,.020,brassHingeMat);
 // Two metallic barrel hinges along the hinge stile
 for(const hy of [.28,1.74]){
  const [lx,ly,lz]=leafPt(0,hy,0);
  pushItem(new T.CylinderGeometry(.0075,.0075,.084,16),lx,ly,lz,brassHingeMat)
 }
 // Sculpted lever handles & lower lock rosettes on BOTH faces
 const uRose=dir*(span-.082);
 const uLever=dir*(span-.138);
 const uTip=dir*(span-.198);
 for(const s of [-1,1]){
  const vRose=s*(thick*.5+.0035);
  const vNeck=s*(thick*.5+.016);
  const vBar=s*(thick*.5+.031);
  // Circular rose escutcheon
  faceCyl(uRose,.995,vRose,.026,.007,chromeMat);
  // Spindle neck & elbow collar
  faceCyl(uRose,.995,vNeck,.0085,.024,chromeMat);
  boxPart(uRose,.995,vBar,.018,.017,.014,chromeMat);
  // Tapered brushed-chrome lever arm pointing toward hinge
  boxPart(uLever,.995,vBar,.122,.014,.012,chromeMat);
  // Rounded lever tip cap
  faceCyl(uTip,.995,vBar,.007,.012,chromeMat);
  // Lower lock rosette (privacy thumbturn inside / cylinder keyhole outside)
  faceCyl(uRose,.915,vRose,.023,.007,chromeMat);
  if(privacy&&s===inSide){
   boxPart(uRose,.915,s*(thick*.5+.012),.008,.030,.014,chromeMat)
  }else if(privacy){
   boxPart(uRose,.915,s*(thick*.5+.0075),.016,.003,.002,darkMat)
  }else{
   boxPart(uRose,.915,s*(thick*.5+.0075),.004,.014,.002,darkMat)
  }
 }
 return {items,disposeMats:[chromeMat,trimMat,darkMat,brassHingeMat]}
}

function applyDoorTransform(d){
 const t=d.open*d.open*(3-2*d.open);
 if(d.type==='hinge'){
  d.group.rotation.y=d.closedAngle+(d.openAngle-d.closedAngle)*t
 }else{
  // Left-to-Right pocket door anchored at West jamb (x = 0.390):
  // Open (t = 1) -> retracted inside West jamb (3.6 cm edge peeking on the Left);
  // Closed (t = 0) -> extends Left -> Right across full 74.2 cm doorway.
  const s=1-.952*t;
  d.panelMesh.scale.x=s;
  d.edgeMesh.position.x=d.span*s;
  d.group.updateMatrixWorld(true);
  return
 }
 d.group.updateMatrixWorld(true)
}

function buildWalkDoors(view,doorGroups,finishFn,ownFn){
 walkDoors.length=0;
 const disposeQueue=[],disposeMats=[];
 for(const [name,spec] of Object.entries(DOOR_SPECS)){
  const raw=doorGroups.get(name);
  if(!raw||!raw.length)continue;
  // Keep raw[0] door leaf panel and replace raw[1] coarse box handle with sculpted hardware
  const det=buildHingedDetails(spec,spec.hinge[0],spec.hinge[1],disposeQueue);
  disposeMats.push(...det.disposeMats);
  const mesh=bakeDynamicDoor([raw[0],...det.items],spec.hinge[0],spec.hinge[1],finishFn,ownFn);
  const group=new T.Group();
  group.position.set(spec.hinge[0],0,-spec.hinge[1]);
  group.add(mesh);
  view.add(group);
  const door={
   id:name,label:spec.label,type:spec.type,group,meshes:[mesh],
   hinge:spec.hinge,openAngle:spec.openAngle,closedAngle:spec.closedAngle,
   axis:spec.axis,dir:spec.dir,span:spec.span,
   open:spec.defaultOpen,target:spec.defaultOpen,block:spec.block
  };
  mesh.userData.door=door;
  applyDoorTransform(door);
  walkDoors.push(door)
 }
 // Left-to-Right sliding Walk-in Closet pocket door anchored at West jamb (x = 0.390, y = 5.775)
 const pocketMat=new T.MeshStandardMaterial({color:0xf2efe9,roughness:.60});
 const grooveMat=new T.MeshStandardMaterial({color:0xdcd8d0,roughness:.58});
 const railMat=new T.MeshStandardMaterial({color:0xb8bcc2,roughness:.26,metalness:.80});
 const recessMat=new T.MeshStandardMaterial({color:0x36393e,roughness:.55});
 disposeMats.push(pocketMat,grooveMat,railMat,recessMat);

 const spanW=.742;
 const mkBox=(arr,w,h,d,px,py,pz,m)=>{
  const g=new T.BoxGeometry(w,h,d);
  disposeQueue.push(g);
  arr.push({geometry:g,matrixWorld:new T.Matrix4().makeTranslation(px,py,pz),material:m})
 };
 // Panel sub-mesh built in local x in [0, spanW] so scaling x shrinks cleanly toward West jamb
 const panelItems=[];
 mkBox(panelItems,spanW,2.025,.034,spanW*.5,1.0125,0,pocketMat);
 const panelMesh=bakeDynamicDoor(panelItems,0,0,finishFn,ownFn);

 // Unscaled leading-edge stile, flush chrome pull frames, dark grip recesses & edge finger pull
 const edgeItems=[];
 mkBox(edgeItems,.008,2.022,.038,-.004,1.011,0,railMat);
 mkBox(edgeItems,.003,.138,.020,.001,.99,0,railMat);
 for(const sz of [-.0185,.0185]){
  mkBox(edgeItems,.038,.144,.003,-.046,.99,sz,railMat);
  mkBox(edgeItems,.022,.110,.003,-.046,.99,sz+(sz>0?.001:-.001),recessMat)
 }
 const edgeMesh=bakeDynamicDoor(edgeItems,0,0,finishFn,ownFn);

 const pocketGroup=new T.Group();
 pocketGroup.position.set(.390,0,-5.775);
 pocketGroup.add(panelMesh,edgeMesh);
 view.add(pocketGroup);
 const closetDoor={
  id:'Closet door',label:'Walk-in closet door',type:'slide',
  group:pocketGroup,panelMesh,edgeMesh,meshes:[panelMesh,edgeMesh],
  jambLeft:.390,jambY:5.775,span:spanW,
  open:1,target:1,block:[.39,5.615,1.13,5.935]
 };
 panelMesh.userData.door=closetDoor;
 edgeMesh.userData.door=closetDoor;
 applyDoorTransform(closetDoor);
 walkDoors.push(closetDoor);

 for(const g of disposeQueue)g.dispose();
 for(const m of disposeMats)m.dispose()
}

function stepDoors(dt){
 let moving=false;
 for(const d of walkDoors){
  const diff=d.target-d.open;
  if(Math.abs(diff)<1e-4){d.open=d.target;continue}
  const step=Math.min(Math.abs(diff),dt*2.8)*Math.sign(diff);
  d.open+=step;
  applyDoorTransform(d);
  if(Math.abs(d.target-d.open)>1e-4)moving=true;
  else{
   d.open=d.target;applyDoorTransform(d);
   if(!d.open)walkAudio.at(d,()=>walkAudio.doorContact(d.type==='slide'))
  }
 }
 return moving
}

function toggleDoor(d){
 if(!d||!walking)return;
 d.target=d.target?0:1;
 walkAudio.at(d,()=>walkAudio.playDoor(d.target===1,d.type==='slide'));
 canvas.title=(d.target?'Close ':'Open ')+d.label;
 updateWalk()
}

function doorsOk(nx,ny){
 for(const d of walkDoors){
  if(d.open>=.68)continue;
  const [x1,y1,x2,y2]=d.block;
  if(nx>=x1&&nx<=x2&&ny>=y1&&ny<=y2){
   if(wx>=x1&&wx<=x2&&wy>=y1&&wy<=y2){
    const cx=(x1+x2)*.5,cy=(y1+y2)*.5;
    if(Math.hypot(nx-cx,ny-cy)>Math.hypot(wx-cx,wy-cy)-1e-4)continue
   }
   return false
  }
 }
 return true
}

const doorRay=new T.Raycaster();
function doorHit(e){
 if(!walking||!walkScene||!walkDoors.length)return null;
 const rect=canvas.getBoundingClientRect();
 if(!rect.width||!rect.height)return null;
 const ndc=new T.Vector2(((e.clientX-rect.left)/rect.width)*2-1,1-((e.clientY-rect.top)/rect.height)*2);
 doorRay.setFromCamera(ndc,walkCam);
 doorRay.near=.02;doorRay.far=3.6;
 const targets=[];
 for(const d of walkDoors)for(const m of d.meshes)targets.push(m);
 const hits=doorRay.intersectObjects(targets,false);
 if(!hits.length)return null;
 const best=hits[0];
 const blockers=doorRay.intersectObjects(walkScene.children,false);
 for(const b of blockers){
  if(b.distance>=best.distance-.04)break;
  if(!b.object.isReflector&&!b.object.material?.transparent)return null
 }
 return best.object.userData.door||null
}

function paintDoorsMap(g){
 if(!walkDoors.length)return;
 g.save();
 g.setTransform(30,0,0,-30,142,247);
 g.lineCap='round';
 for(const d of walkDoors){
  const t=d.open*d.open*(3-2*d.open);
  let x1,y1,x2,y2;
  if(d.type==='hinge'){
   const a=d.closedAngle+(d.openAngle-d.closedAngle)*t;
   const dx0=d.axis==='x'?d.dir*d.span:0;
   const dy0=d.axis==='z'?-d.dir*d.span:0;
   x1=d.hinge[0];y1=d.hinge[1];
   x2=x1+dx0*Math.cos(a)-dy0*Math.sin(a);
   y2=y1+dx0*Math.sin(a)+dy0*Math.cos(a)
  }else{
   const s=1-.952*t;
   x1=d.jambLeft;x2=d.jambLeft+d.span*s;
   y1=y2=d.jambY
  }
  g.strokeStyle=d.target?'#8b7a5e':'#be581d';
  g.lineWidth=.06;
  g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()
 }
 g.restore()
}
