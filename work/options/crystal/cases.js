// IMG_7258. Square painted architrave, separate head, and inset stop.
// Local X runs along the opening. Keep the narrow stops behind the leaf swing.
function interiorTrim(group,door,ox,oy){
 const [label,axis,c,lo,hi,t,,h]=door;
 if(!['Room 2','Bedroom','Bath','Separate WC'].includes(label))return;
 const horizontal=axis==='x',mid=(lo+hi)/2,w=hi-lo;
 const trim=new T.Group();trim.name='Painted frame · '+label;
 trim.position.set((horizontal?mid:c)-ox,0,oy-(horizontal?c:mid));
 if(!horizontal)trim.rotation.y=Math.PI/2;
 group.add(trim);
 function board(x,y,z,width,height,depth,color,r=.0015){
  const m=new T.Mesh(shape(width,height,depth,r,'b'),mat(color));
  m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;m.userData.trim=m.userData.fine=true;trim.add(m)
 }
 const paint='f4f2ec',edge='e6e3dc',seam='aaa599';
 for(const side of [-1,1]){
  const z=side*(t/2+.012);
  for(const end of [-1,1]){
   const width=label==='Room 2'&&end===-1&&side===-1?.089:.067;
   board(end*(w+width)/2,(h+.07)/2,z,width,h+.07,.024,paint,.0024);
   board(end*(w/2+.004),h/2,z+side*.012,.007,h,.003,edge,.001);
  }
  board(0,h+.035,z,w-.002,.07,.024,paint,.002);
  board(0,h+.004,z+side*.012,w,.007,.003,edge,.001);
  for(const end of [-1,1])board(end*(w/2-.0005),h+.035,z+side*.01,.001,.069,.002,seam,0)
 }
 const sign=label==='Room 2'?-1:1;
 const d=label==='Separate WC'?.026:.046;
 const z=sign*(t/2-d/2);
 for(const end of [-1,1]){
  board(end*(w/2-.005),h/2,z,.01,h,d,edge);
  board(end*(w/2-.005),h/2,z-sign*d/2,.009,h,.002,seam,.0006)
 }
 board(0,h-.005,z,w-.02,.01,d,edge)
}

// Sample only the narrow ornamental insert. Linear sampling lifts the underexposed silver.
const scrollSample=textureLoader.load('data:image/jpeg;base64,INSERT_DATA');
scrollSample.anisotropy=4;readyMaps.push(new Promise(resolve=>{
 if(scrollSample.image)resolve();else scrollSample.onUpdate=()=>{scrollSample.onUpdate=null;resolve()}
}));
// Local +Z faces the opening. Local -X points into the room.
function addMezuzah(group,name,ox,oy){
 const door=model.openings.find(([label])=>name.startsWith(label+' casing '));
 if(!door)return;
 interiorTrim(group,door,ox,oy);
 const [label,,axis,lo,hi,,,height]=door,half=Math.PI/2;
 const mounts={
  Entry:[axis-.071,lo,Math.PI,.20],
  Passage:[axis,lo+.024,Math.PI,.31],
  Bedroom:[hi-.01,axis-.037,-half,.093],
  'Room 2':[lo+.01,axis+.037,half,.093]
 };
 if(!mounts[label])return;
 if(label==='Passage'){
  const panel=new T.Mesh(shape(.121,2.10,.024,.0018,'b'),mat('f4f2ec'));
  panel.position.set(axis-ox,1.05,oy-lo-.012);panel.userData.trim=panel.userData.fine=true;
  panel.castShadow=panel.receiveShadow=true;group.add(panel)
 }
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
 piece(new T.PlaneGeometry(.012,.133),insert,.0201);
 piece(shape(.0124,.1335,.001,.0004,'b'),mat('443e35'),.0195);
 const roll=piece(shape(.009,.135,.009,0,'c'),mat('cfc5aa'),.010);
 for(const s of [-1,1]){
  clear(.0024,.147,.003,.020,.001,s*.0077,0);
  clear(.018,.012,.015,.012,.0024,0,s*.073);
  piece(shape(.014,.001,.012,.0004,'b'),mat('ad9c79'),.011,0,s*.068)
 }
}
