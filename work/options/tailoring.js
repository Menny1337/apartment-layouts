// Textile finishes are generated once per Walk scene. UV space follows the
// unrolled cloth, keeping the yarn direction continuous over rounded edges.
function borderCase(left,plain=false){
 return printedFinish(768,480,(g,w,h)=>{
  g.fillStyle=plain?'#e7ded0':left?'#b4a28e':'#f0e9d9';
  g.fillRect(0,0,w,h);
  for(const side of [0,1]){
   g.save();if(side){g.translate(w,0);g.scale(-1,1)}
   g.fillStyle=plain?'#ded3c4':left?(side?'#49434a':'#8a7f7b'):'#c3b296';
   const band=plain?44:left?90:60;
   g.fillRect(0,0,band,h);
   for(const offset of [3,9,band-6,band+9,band+14]){
    g.fillStyle=offset===band+14?'#fff5dc87':'#392e242f';
    g.fillRect(offset,0,2,h)
   }
   g.restore()
  }
 })
}
function stripedCase(c,b){
 return printedFinish(512,512,(g,w,h)=>{
  g.fillStyle='#'+c;g.fillRect(0,0,w,h);
  for(let i=8;i<w;i+=64){
   g.fillStyle='#'+b;g.fillRect(i,0,2,h);g.fillRect(i+5,0,1,h);
   g.fillStyle='#b6a58c';g.fillRect(0,i,w,1)
  }
 })
}
function woolWeave(hex,small=false){
 const wool=printedFinish(1024,256,(g,w,h)=>{
  const img=g.createImageData(w,h),pixels=img.data;
  const base=[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16));
  let seed=13819;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const line=(Math.floor(i/16)%2?i:15-i)+j;
   const warp=.081*Math.cos(line*Math.PI*.5)+.054*Math.sin(j*1.57)+.08*Math.cos(line*Math.PI/4);
   const k=(j*w+i)*4,t=Math.min(j,h-1-j);
   const edge=small?0:(t<3||t>=8&&t<10||t>=14&&t<15)?.69:t<18?-.14:0;
   const factor=1+warp+(rand()-.5)*.22+.038*Math.cos(j*2.75)+.025*Math.cos(i*.11);
   for(let c=0;c<3;c++)pixels[k+c]=factor*(base[c]+edge*(229-base[c]));
   pixels[k+3]=255
  }
  g.putImageData(img,0,0)
 });
 return wool
}
// Tint contact points in the object's own coordinate system so shadows stay
// in place when furniture is moved. Distances are measured in metres.
function clothShade(m,fn){
 const p=m.geometry.attributes.position,a=new Float32Array(p.count);
 const q=new T.Vector3();
 for(let i=0;i<p.count;i++){
  q.fromBufferAttribute(p,i).applyQuaternion(m.quaternion).add(m.position);
  a[i]=fn(q.x,q.y,q.z)
 }
 m.userData.fabricShade=a
}
function clothContact(group,pillows){
 const bed=group.name==='Double bed';
 const proxies=pillows.map(m=>{
  const p=m.position;
  return bed?[p.x,p.z,.304,.16]:[p.x,p.z,.119,.20]
 });
 for(const m of group.children){
  if(!m.isMesh||!m.userData.contactReceiver)continue;
  clothShade(m,(x,y,z)=>{
   let factor=1;
   for(const [cx,cz,w,d] of proxies){
    const h=bed?x-cx:x-cx+.32*(y-.61);
    const du=Math.max(0,Math.abs(h)-w+.06),dv=Math.max(0,Math.abs(z-cz)-d+.06);
    const distance=du*du+dv*dv;
    const reach=bed?1:Math.max(0,1-Math.max(0,y-.73)*7);
    factor*=1-reach*(.33*Math.exp(-distance/.013)+.36*Math.exp(-distance/.003))
   }
   return factor
  })
 }
}

// Folded throw over the outside arm. A centre line wraps the padded edge;
// perturb along the outward normal to preserve thickness at the turn.
function armThrow(arm){
 const root=new T.Group();arm.parent.add(root);
 root.position.copy(arm.position);
 arm.geometry.computeBoundingBox();
 const half=arm.geometry.boundingBox.max;
 const h=half.y,d=half.z;
 const {grid,cord}=millwork(root);
 const path=new T.CatmullRomCurve3([
  [-d-.208,h-.145],[-d-.105,h-.151],[-d-.027,h-.132],
  [-d-.019,h-.043],[-d+.007,h+.007],[0,h+.019],[d-.021,h+.016],
  [d+.009,h-.004],[d+.019,h-.047],[d+.028,h-.186],[d+.027,h-.327],[d+.033,h-.411]
 ].map(([z,y])=>new T.Vector3(0,y,z)));
 const material=woolWeave(model===existing?'b2a593':choice===1?'735846':'b6a581');
 // Cache the transverse profiles, which are shared by both faces and edges.
 const rows=Array.from({length:69},(_,j)=>{
  const center=path.getPointAt(j/68),t=path.getTangentAt(j/68);
  return {center,normal:new T.Vector3(0,t.z,-t.y)}
 });
 const {sin,cos,PI}=Math;
 function drape(u,v,depth){
  const {center,normal}=rows[Math.round(v*68)];
  const a=2*u-1;
  const f=(.008*cos(14*a+2.5*v)+.006*sin(6*a-4*v)+.004*cos(26*a+v*4));
  const q=center.clone().addScaledVector(normal,.014+depth+f*(.71+.50*v));
  q.x=.222+.19*a+.018*sin(4*v)+.008*a*sin(7*v+u);
  q.y+=v**4*(.015*sin(a*4)+.007*cos(a*9))+.006*a;
  q.z+=.007*Math.cos(7*u+v)*v**4;
  return q
 }
 for(const back of [0,1])grid(48,68,(u,v)=>[...drape(u,v,-.009*back).toArray(),v,u],material,22,!back);
 for(const u of [0,1]){
  grid(1,68,(t,v)=>drape(u,v,-.009*t).toArray(),material,22,!u);
  cord(rows.map((_,j)=>drape(u,j/68,-.004).toArray()),.004,'9e907d',6);
 }
 for(const v of [0,1]){
  grid(48,1,(u,t)=>drape(u,v,-.009*t).toArray(),material,22,!!v)
 }
 for(let i=0;i<53;i++){
  const q=drape((i+.5)/53,1,-.005);
  const len=.038+.006*sin(i*7.1),tilt=.008*sin(i*1.277);
  cord([q.toArray(),[q.x+tilt*.4,q.y-.016,q.z+.004],[q.x+tilt,q.y-len,q.z+.005*sin(i*3.2)]],
   i%2?.0017:.0014,i%3?'bcaf99':'978976',6,false,4)
 }
}

function tailoredDetails(source){
 const find=name=>source.getObjectByName(name);
 const sofa=find('Sectional sofa')||find('Linen sofa');
 if(sofa){
  const arm=sofa.children.find(o=>o.geometry&&o.position.z>.96&&o.position.y>.35&&o.position.y<.46);
  if(arm)armThrow(arm)
 }
 // Edge binding and shallow, irregular cut pile on the carpet perimeter.
 const rug=find('Woven rug')||find('Lounge wool rug');
 if(rug){
  const m=rug.children[0],bounds=new T.Box3().setFromBufferAttribute(m.geometry.attributes.position);
  const s=bounds.getSize(new T.Vector3()),anchor=new T.Group();
  anchor.position.copy(m.position);rug.add(anchor);
  const {cord}=millwork(anchor);
  for(const pad of [.006,.014]){
   const path=weltLoop(s.x-pad,s.z-pad,.013,(x,z)=>[x,s.y*.5-.0006,z]);
   cord(path,pad<.01?.0024:.0011,pad<.01?'8b8176':'b7ad9d',5,true)
  }
 }
 const night=find('Nightstand');
 if(night)nightJoinery(night);
 const bed=find('Double bed');
 if(bed)bedJoinery(bed);
 const head=find('Headboard wall');
 if(head){
  for(const panel of [...head.children].filter(o=>o.material?.name==='93806a')){
   panel.geometry=own(foamNormals(tailoredBox(.344,.648,.067,.032,30)));
   panel.userData.fabricKind=11;
   const {cord}=millwork(panel);
   cord(weltLoop(.338,.642,.027,(x,y)=>[x,y,.015]),.002,'695747',6,true)
  }
 }
}
function bedJoinery(group){
 const frame=group.children.find(m=>m.position.y<.19&&m.geometry?.boundingBox?.max.x>.75);
 if(!frame)return;
 const {box,disc}=millwork(group);
 const y=frame.position.y,H=frame.geometry.boundingBox.max.y*2;
 const wood=model===existing?'a67753':'65442e';
 frame.geometry=own(new RoundedBoxGeometry(1.584,H-.014,2.024,2,.012));
 frame.material=mat('533925');
 for(const side of [-1,1]){
  box(0,y,side*1.023,1.582,H,.024,wood,.005,1);
  box(side*.803,y,0,.024,H,2.07,wood,.005,1);
  for(const z of [-.948,.948])for(const dy of [-.059,.059]){
   disc(side*.815,y+dy,z,.006,.0016,'785338','x',1);
   disc(side*.816,y+dy,z,.004,.0007,'977254','x',1)
  }
 }
}
function nightJoinery(group){
 const stand=group.children[0];
 stand.geometry=own(new RoundedBoxGeometry(.402,.407,.399,3,.005));
 stand.position.y=.266;stand.position.z-=.01;
 const {box,disc}=millwork(group);
 box(0,.485,0,.41,.03,.42,'f4f2eb',.004,14);
 box(0,.06,0,.377,.025,.366,'d1cfc7',.003);
 box(0,.265,.19,.4,.403,.007,'736c62');
 for(const y of [.164,.366]){
  box(0,y,.201,.4,.197,.018,'f6f5f0',.003,14);
  box(0,y+.058,.218,.097,.011,.021,'f2f0ec',.003,14);
  box(0,y+.051,.222,.093,.003,.013,'bdb9ae',.001)
 }
 for(const x of [-.176,.176])for(const z of [-.173,.173])disc(x,.028,z,.014,.05,'8c8880','y',9);
 // Hardback with its dust jacket and inset paper block.
 const book=new T.Group();group.add(book);book.position.set(.025,.502,.121);book.rotation.y=-.09;
 const b=millwork(book);
 b.box(0,.011,0,.168,.019,.113,'e7dfce',.002,2);
 for(const y of [.001,.022])b.box(0,y,0,.174,.002,.118,'58675f',.001,6);
 b.box(0,.011,.058,.174,.022,.004,'4a5851',.001,6);
 for(let i=0;i<3;i++)b.box(.048,.0232,.002+i*.004,.001,.0005,.081-i*.012,'cdaf71');
}

// Curled leaves on separate petioles, with raised secondary veins. Keep the
// measured cachepot and the top of the leaf canopy below the TV bezel.
function pothos(group,root){
 const {grid,cord,disc,place}=millwork(root),{sin,cos,PI}=Math;
 for(const m of [...group.children]){
  if(m.isMesh&&m.position.y>.632&&m.geometry.type==='SphereGeometry')group.remove(m)
 }
 const base=new T.Vector3(-.226,.632,-2.777);
 for(let j=0;j<22;j++){
  const a=j*2.399,dx=cos(a),dz=sin(a);
  const f=j/21,r=.098-.069*f+.009*sin(j*.61);
  const len=.097+.025*cos(23*j);
  const tip=base.clone().add(new T.Vector3(r*dx,.066+.131*f+.019*sin(j),r*dz));
  const foot=base.clone().add(new T.Vector3(dx*.025,-.003,dz*.025));
  const bend=foot.clone().lerp(tip,.56);bend.y+=.026;
  cord([foot.toArray(),bend.toArray(),tip.toArray()],.0018,'51602c');
  const blade=(u,v)=>{
   const s=2*v-1;
   const width=.043*Math.pow(Math.max(0,sin(PI*u)),.65)*(1.33-.76*u);
   const across=s*width;
   const run=len*(u-.188*Math.sin(u*PI*2)*Math.abs(s))*(1.-.32*f);
   const height=.024*sin(u*3.4)+(.119*f-.084)*u*u+Math.abs(across)*.27+.43*across*sin(a*3)
    +.0021*sin(39*u+Math.abs(s)*3)*Math.abs(s);
   return [tip.x+run*dx-across*dz,tip.y+height,tip.z+run*dz+across*dx]
  };
  grid(16,8,blade,['374f26','466237','526d32','344c2c'][j%4],4,true);
  grid(16,8,blade,'64743e',4);
  cord(Array.from({length:12},(_,i)=>blade(i/12,.5)),.00072,'839057');
  for(let k=1;k<4;k++)for(const side of [-1,1]){
   const u=k*.148;
   cord([blade(u,.5),blade(u+.067,.5+side*.178),blade(u+.152,.5+side*.38)],.00032,'758646',0,false,3)
  }
 }
 for(const z of [-3.112,-4.830]){
  place(new T.TorusGeometry(.032,.0019,6,36),'f3f0e8',-.21,.59,z,8).rotation.x=PI*.5;
  disc(-.21,.594,z,.00093,.008,'483529','y');
  disc(-.21,.517,z,.034,.003,'c2af93','y',9)
 }
}

// Cover art, set parallel to the book. Light grazing the gilded rings
// comes from the physical geometry above this print.
function tableBook(bind){
 const cover=printedFinish(512,668,(g,w,h)=>{
  g.fillStyle='#2a4840';g.fillRect(0,0,w,h);
  g.fillStyle='#243832';g.fillRect(0,0,19,h);
  g.strokeStyle='#a6987044';g.lineWidth=2;g.strokeRect(33,20,459,628);
  g.fillStyle='#ddc599';g.textAlign='center';
  g.font='58px Georgia';g.fillText('FORMA',265,117);
  g.font='500 14px system-ui';g.fillText('O B J E C T S     &     S P A C E S',265,158);
  g.font='italic 17px Georgia';g.fillText('Volume 01',265,597);
  for(let i=0;i<13;i++){
   g.strokeStyle='rgba(203,190,153,.25)';g.beginPath();g.arc(253,358,143+i*2.8,0,Math.PI*2);g.stroke()
  }
 });
 bind.place(new T.PlaneGeometry(.212,.276),cover,0,.03216,0,6).rotation.x=-Math.PI/2
}
