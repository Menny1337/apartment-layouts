// Detail geometry uses metre units in each item's frame. Small trim is batched
// into the parent finish but excluded from navigation and solid voxel stamps.
function millwork(parent){
 function place(geometry,c,x=0,y=0,z=0,kind=0){
  const m=new T.Mesh(own(geometry),typeof c==='string'?mat(c):c);
  m.position.set(x,y,z);m.userData={trim:true,fine:true,fabricKind:kind};
  parent.add(m);return m
 }
 function box(x,y,z,w,h,d,c,r=0,k=0){
  return place(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),c,x,y,z,k)
 }
 function disc(x,y,z,r,h,c,axis='z',k=0,r2=r){
  const m=place(new T.CylinderGeometry(r,r2,h,28),c,x,y,z,k);
  if(axis==='z')m.rotation.x=Math.PI/2;
  if(axis==='x')m.rotation.z=-Math.PI/2;
  return m
 }
 function cord(pts,r,c,k=0,loop=false,n=6){
  const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),loop);
  return place(new T.TubeGeometry(path,Math.max(14,pts.length*3),r,n,loop),c,0,0,0,k)
 }
 function grid(nx,ny,fn,c,k=0,flip=false){
  const geo=new T.BufferGeometry(),pos=[],uv=[],indices=[];
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const u=i/nx,v=j/ny,p=fn(u,v);
   pos.push(...p.slice(0,3));uv.push(p[3]??u,p[4]??v);
   const a=pos.length/3-1,b=a+nx+1;
   if(i<nx&&j<ny)indices.push(...(flip?[a,b,a+1,b,b+1,a+1]:[a,a+1,b,b,a+1,b+1]))
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);
  geo.computeVertexNormals();return place(geo,c,0,0,0,k)
 }
 return {place,box,disc,cord,grid}
}
function printedFinish(w,h,draw){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 draw(canvas.getContext('2d'),w,h);
 const map=own(new T.CanvasTexture(canvas));map.colorSpace=T.SRGBColorSpace;
 map.anisotropy=4;map.wrapS=map.wrapT=T.RepeatWrapping;
 return own(new T.MeshStandardMaterial({map,roughness:.84}))
}
function fitSplits(source){
 const units={};
 source.updateMatrixWorld(true);
 for(const name of ['TV AC','Room 2 AC','Bedroom AC']){
  const group=source.getObjectByName(name);if(!group)continue;
  const housing=new T.Box3();
  for(const part of [...group.children]){
   const bounds=new T.Box3().setFromObject(part);
   if(bounds.max.z-bounds.min.z<.25)continue;
   housing.union(bounds);group.remove(part)
  }
  if(housing.isEmpty())continue;
  const mount=new T.Group(),s=housing.getSize(new T.Vector3());
  mount.position.set(housing.max.x,housing.min.y,(housing.max.z+housing.min.z)*.5);
  mount.rotation.y=-Math.PI/2;
  group.attach(mount);
  const W=s.z,H=s.y,D=s.x,big=name==='TV AC',full=W>1;
  const {box,disc,cord,grid,place}=millwork(mount);
  const enamel='faf9f5',liner='dfdfdc',gasket='4f5253';
  const lip=H*(big?.288:.247),low=.069*H,top=D-.012;
  const angle=.47,span=W-(big?.115:.096),drop=(lip-low-.007)/Math.cos(angle);
  const endZ=top-drop*Math.sin(angle);
  // Folded shell, narrower rear chassis and a shadow line under the cover.
  box(0,H*.49,.016,W-.046,H-.039,.036,'bcbbb7',.016);
  const core=box(0,H*.493,D*.35,W-.012,H*.975,D*.68,liner,.021);
  core.userData.fine=false;
  box(0,(lip+H)*.5,D*.637,W-.009,H-lip-.009,D*.53,'f1f0ec',.017);
  box(0,low*.53,endZ*.52,W-.022,low+.006,endZ*.925,liner,.008);
  box(0,(low+lip)*.5,D*.69,span+.006,lip-low,.011,'242628',.004);
  for(let i=-10;i<=10;i++){
   box(i*(span-.05)/20,(low+lip)*.5,D*.742,.003,lip-low-.006,D*.098,gasket).rotation.y=.19;
  }
  for(let i=1;i<3;i++)box(0,low+(lip-low)*i/3,D*.739,span,.004,.028,'686c6c',.001).rotation.x=-.18;
  for(const side of [-1,1]){
   const x=side*(W+span-.008)/4;
   box(x,(low+lip)*.5,D*.71,(W-span-.014)*.5,lip-low+.024,D*.23,liner,.009);
   box(x,(low+lip)*.5,(top+endZ)*.5-.011,(W-span-.012)*.5,drop+.009,.019,'f0efed',.005,8).rotation.x=angle;
   for(let i=0;i<5;i++)box(side*(W*.5-.0056),H*.69+i*.012,D*.36,.0015,.003,D*.38,'aeaeaa');
   disc(side*(W*.5-.005),H*.25,D*.31,.006,.001,'c0c1bd','x')
  }
  // Continuous moulded face. The return curves into the side caps,
  // with a shallow crown across the front that catches the ceiling lamps.
  const face=(u,v)=>{
   const a=2*u-1,b=2*v-1;
   return [a*W*.5,(lip+.005)+(H-lip-.005)*v,
    D-.010*b*b-.003*a*a-.009*Math.pow(a,60)-.004*Math.pow(b,24)]
  };
  grid(78,38,face,enamel,8);
  for(const i of [0,1]){
   grid(78,1,(u,v)=>{const [x,y,z]=face(u,i);return [x,y,z+v*(D*.79-z)]},'f2f1ed',8,!i);
   grid(1,38,(u,v)=>{const [x,y,z]=face(i,v);return [x,y,z+u*(D*.8-z)]},'eeedea',8,!i)
  }
  box(0,lip+.001,D-.027,W-.014,.006,.029,'737577',.002,9);
  box(0,lip-.002,D-.029,W-.024,.002,.026,'343432');
  box(0,low+.001,endZ-.011,span,.004,.021,gasket);
  for(let i=0;i<3;i++)box(W*.38+i*.016,.0002,D*.455,.01,.0017,.004,'838480');
  if(big){
   const badge=printedFinish(256,54,(g)=>{
    g.fillStyle='#faf9f5';g.fillRect(0,0,256,54);g.fillStyle='#222523';g.font='bold 37px Arial';g.fillText('T A D I R A N',8,41,238)
   });
   grid(10,3,(u,v)=>face(.056+u*.063,.155+v*.055).map((a,i)=>i===2?a+.00045:a),badge,8)
  }
  const led=face(.88,.52);led[2]+=.0008;
  disc(...led,.009,.001,'e5e1da');
  // Supply lead and a moulded right angle plug. The TV outlet and the
  // second room's faceplate are already present in the measured model.
  const socketX=full?.555:big?.54:name==='Room 2 AC'?.58:.66;
  const sy=full?.124:big?.09:name==='Bedroom AC'?.115:.08;
  if(!full&&name!=='Room 2 AC')box(socketX,sy,.01,.082,.082,.02,'eeede8',.005);
  disc(socketX,sy,.023,.022,.005,'a9aaa5');
  disc(socketX,sy,.035,.018,.023,'dfded8');
  box(socketX,sy-.011,.046,.022,.036,.017,'edece6',.005);
  const z=.046;
  if(name==='Bedroom AC'){
   cord([[.66,sy-.02,z],[.663,.016,z],[.672,-.083,.068],[.716,-.154,.094],[.74,-.13,.082],[.686,-.086,.076],[.598,-.047,.041],[.56,-.068,.042],[.627,-.103,.054],[.754,-.102,.063],[.769,-.13,.077],[.702,-.146,.084],[.61,-.091,.068],[.5,.013,.039],[.42,.071,.033]],.0044,'dfdeda');
   box(.666,-.091,.071,.028,.011,.021,'bdbebc',.003)
  }else cord([[socketX,sy-.02,z],[socketX-.003,sy-.06,z],[socketX-.02,big?-.04:-.003,z],[W*.5-.012,big?-.047:.049,.033],[W*.5-.052,.084,.024]],.004,'dadad4');
  if(full)cord([[.51,.062,.061],[.518,-.024,.059],[.524,-.075,.06],[.532,-.116,.042]],.0028,'60685b');
  mount.updateWorldMatrix(true,false);
  units[name]={world:mount.matrixWorld.clone(),W,H,D,lip,top,angle,span,drop,led}
 }
 return units
}

// Bake in hinge space so pitching the flap never moves the pivot. Keep
// the interaction volume stationary, even halfway through reversing a cycle.
function splitControls(view,units,finishFn,ownFn){
 for(const [name,id,label] of [['TV AC','ac_living','Living room AC'],['Bedroom AC','ac_bed','Bedroom AC'],['Room 2 AC','ac_room2','Room 2 AC']]){
  const unit=units[name];if(!unit)continue;
  const {world,W,H,D,lip,top,angle,span,drop,led}=unit;
  const root=new T.Group();
  world.decompose(root.position,root.quaternion,root.scale);view.add(root);
  const panel=new T.Group();
  const {box}=millwork(panel);
  box(0,-drop*.5,-.003,span-.005,drop,.008,'f5f4f0',.003);
  box(0,-drop+.004,-.006,span-.012,.007,.011,'e1e0da',.002);
  for(const side of [-1,1])box(side*(span*.5-.009),-.012,-.008,.009,.024,.009,'d2d1cc',.003);
  panel.updateMatrixWorld(true);
  const vane=bakeDynamicDoor(panel.children,0,0,finishFn,ownFn);
  const props=vane.geometry.attributes.finishInfo;
  for(let i=0;i<props.count;i++)props.setZ(i,8);
  vane.position.set(0,lip-.004,top);
  vane.rotation.x=angle;
  const lamp=ownFn(new T.MeshBasicMaterial({color:0xff7971,toneMapped:false}));
  const ring=new T.Mesh(ownFn(new T.TorusGeometry(.0055,.0011,6,28,5.3)),lamp);
  ring.position.set(...led);ring.position.z+=.001;ring.rotation.z=2.06;
  const line=new T.Mesh(ownFn(new T.BoxGeometry(.0016,.006,.0017)),lamp);
  line.position.copy(ring.position);line.position.y+=.004;
  const target=new T.Mesh(ownFn(new T.BoxGeometry(W+.025,H+.024,D+.012)),ownFn(new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false})));
  target.position.set(0,H/2,D/2);
  root.add(target,vane,ring,line);root.updateMatrixWorld(true);
  let progress=0;
  const ac={id,label,state:0,maxDist:4.8,meshes:[target,vane],
   getTitle:()=> (ac.state?'Turn off ':'Turn on ')+label,
   toggle(){
    ac.state=1-ac.state;
    lamp.color.setHex(ac.state?0x5af2ba:0xff7971);
    walkAudio.playAcBeep(!!ac.state);
    walkAudio.setAc(walkInteractives.filter(x=>x.id.startsWith('ac_')&&x.state).length)
   },
   step(dt){
    const delta=ac.state-progress;
    if(Math.abs(delta)<1e-5)return false;
    progress+=Math.sign(delta)*Math.min(Math.abs(delta),dt*.91);
    vane.rotation.x=angle-1.41*progress*progress*(3-2*progress);
    vane.updateMatrixWorld(true);return true
   }
  };
  target.userData.interactive=vane.userData.interactive=ac;
  walkInteractives.push(ac)
 }
}
