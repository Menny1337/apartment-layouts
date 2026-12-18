// Keep the survey model and layout editor lightweight. All added components
// move with their host and are released when the walk scene is dropped.
function refineFurniture(source){
 const find=name=>source.getObjectByName(name);
 const original=model===existing;
 kitchenHardware(source);
 counterDetails(source);
 for(const name of ['Window / Bedroom side','Window / Headboard','Window / Room 2 window']){
  if(find(name))fitBedroomWindows(find(name))
 }
 if(original){
  for(const name of ['Bedroom wardrobe','Room 2 wardrobe'])if(find(name))wardrobeHardware(find(name));
  if(find('Spare chair'))visitorChair(find('Spare chair'));
  if(find('Ironing board'))ironingStation(find('Ironing board'));
  if(find('Media console'))consoleHardware(find('Media console'));
  if(find('Computer desk'))deskDetails(find('Computer desk'));
  if(find('Coffee table'))oakTable(find('Coffee table'));
  if(find('Bedroom shelf'))furnishShelf(find('Bedroom shelf'));
  if(find('Nightstand'))bedsideClock(find('Nightstand'));
 }
}
function botanicalPercale(){
 return printedFinish(1024,1024,(g,w,h)=>{
  g.fillStyle='#f7f5ef';g.fillRect(0,0,w,h);
  let seed=167;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  // Scatter sprigs once on a torus. Copies of boundary plants wrap seamlessly.
  const inks=['#99968f','#bebbb3','#aea99f','#827e77','#c5c2ba','#918f88','#aaa599'];
  const leaf=(x,y,phi,r)=>{
   g.save();g.translate(x,y);g.rotate(phi);
   g.fillStyle=inks[Math.floor(rand()*inks.length)];g.beginPath();
   g.moveTo(0,0);g.bezierCurveTo(-r*.3,-r*.29,-r*.31,-r*.7,0,-r);
   g.bezierCurveTo(r*.27,-r*.55,r*.29,-r*.38,0,0);g.fill();
   g.strokeStyle='#e5e6cb';g.lineWidth=1.2;g.beginPath();g.moveTo(0,0);g.lineTo(1,-r*.83);g.stroke();g.restore()
  };
  function sprig(x,y){
   g.save();g.translate(x,y);g.rotate(rand()*6.28);
   g.strokeStyle='#a09c93';g.lineWidth=1.8;g.beginPath();
   g.moveTo(0,0);g.quadraticCurveTo(-12,-52,12,-116);g.stroke();
   for(let j=0;j<5;j++){
    const t=.16+j*.17,X=-24*t+36*t*t,Y=-104*t-12*t*t;
    for(const side of [1,-1])leaf(X,Y,side*(.65+rand()*.61)+t*.39,22+rand()*30)
   }
   leaf(12,-115,.31,34);
   g.restore()
  }
  for(let i=0;i<52;i++){
   const x=rand()*w,y=rand()*h,s=seed;
   for(const a of [0,-w,w])for(const b of [0,-h,h]){
    if(x+a< -165||x+a>w+165||y+b< -165||y+b>h+165)continue;
    seed=s;sprig(x+a,y+b)
   }
  }
 })
}
function bedsideClock(group){
 const stand=group.children[0];group.remove(group.children[1]);
 const root=new T.Group();root.position.copy(stand.position);root.position.y=.5;group.add(root);
 const {box,cord}=millwork(root);

 const head=new T.Group();head.position.set(-.033,.073,-.026);head.rotation.set(-.12,-.41,0);root.add(head);
 const h=millwork(head);
 h.disc(0,0,0,.063,.053,'292b2c');
 h.disc(0,0,.026,.058,.004,'ae9c79','z',9);
 h.disc(0,0,.029,.054,.002,'f6f0e5');
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6;
  h.box(-.046*Math.sin(a),.046*Math.cos(a),.031,.0025,.009,.001,'36302b').rotation.z=a
 }
 head.userData.clockHead=true;
 h.disc(0,0,.034,.004,.003,'a47347');
 for(const side of [-1,1]){
  h.disc(.036*side,.056,0,.016,.007,'292a2c','y',9).rotation.z=-.52*side;
  h.disc(.041*side,.063,0,.02,.014,'222327','y',9,.014).rotation.z=-.52*side
 }
 h.cord([[-.024,.058,0],[-.018,.077,0],[0,.085,0],[.018,.077,0],[.024,.058,0]],.002,'343437',9);
 for(let i=0;i<60;i++){
  if(i%5===0)continue;
  const angle=i*Math.PI/30;
  h.box(.048*Math.sin(angle),.048*Math.cos(angle),.031,.0007,.004,.001,'424241').rotation.z=-angle
 }

 for(const side of [-1,1])h.box(.036*side,-.061,0,.011,.023,.023,'282622',.003).rotation.z=side*.23;
 cord([[0,.054,-.012],[.034,.004,-.074],[.06,.002,-.112],[.003,.002,-.167],[-.08,.004,-.177],[-.115,.076,-.23],[-.115,.14,-.253]],.003,'dddcd4')
}

// Two offset tracks, centre latches and exterior tilting blades as seen
// behind the AC. Reference the glazing itself, including any plan transforms.
function fitBedroomWindows(group){
 const glass=group.children.find(m=>m.material?.transparent);
 if(!glass)return;
 const side=group.name!=='Window / Headboard',second=group.name==='Window / Room 2 window';
 const root=new T.Group();root.position.copy(glass.position);
 if(side)root.rotation.y=-Math.PI/2;
 group.add(root);
 const {box,disc}=millwork(root),w=second?.87:side?1.03:1.07,h=second?.875:.745;
 const pearl='edece7',edge='c2c1bd';
 for(const sign of [-1,1]){
  const d=.046+.008*sign;
  box(sign*w*.496,0,d,.041,h,.032,pearl,.003);
  box(sign*w*.511,0,.105,.05,h+.12,.023,'f1f0ed',.003);
  box(0,sign*(h*.5+.033),.105,w+.096,.056,.021,'e9e8e3',.003);
  box(0,sign*(h*.5-.008),.069,w,.009,.005,edge,.002);
  box(sign*.023,0,d,.039,h-.012,.02,pearl,.002);
  box(sign*.023,-.012,d+.012,.017,.099,.006,edge,.002);
  box(sign*.024,-.012,d+.016,.009,.072,.004,'979691',.002);
  box(sign*.023,-.044,d+.024,.009,.034,.019,'f9f8f5',.003);
  box(sign*.031,-.057,d+.036,.025,.009,.009,'d9d7ce',.002);
  for(const t of [-1,1])disc(sign*.023,-.012+t*.044,d+.016,.002,.001,'787876')
 }
 const count=second?14:12;
 for(let i=0;i<count;i++){
  const yy=h*((i+.5)/count-.5);
  box(0,yy,-.072,w-.018,.01,.055,'d8dbd9',.002,10).rotation.x=second?.78:.46;
 }
 for(const t of [-1,1])box(t*.32*w,0,-.082,.009,h,.016,'dfdfd9');
 if(!second){
  box(-w*.406,0,.074,.032,h-.024,.022,pearl,.002);
  box(-w*.406,-.02,.086,.011,.104,.004,'bcbdb8',.002);
  box(-w*.413,-.032,.091,.009,.046,.01,'efeeea',.002)
 }
}
function wardrobeHardware(group){
 const pale=group.name==='Bedroom wardrobe';
 const {box,disc}=millwork(group);
 let index=0;
 for(const old of [...group.children]){
  if(!['8a9093','28292c'].includes(old.material?.name))continue;
  const {x,y,z}=old.position;
  const side=index++%2?1:-1;group.remove(old);
  if(pale){
   // A folded aluminium channel wrapping the inner door edge.
   const a=x-side*.028;
   box(a,y,z+.008,.0035,.28,.032,'b0aca3',.001,9);
   box(a+side*.009,y,z-.009,.021,.28,.004,'a8a59f',.001,9);
   box(a+side*.017,y,z-.006,.004,.28,.009,'d0d0ce',.001,9);
   box(a+side*.006,y,z+.004,.006,.28,.001,'696966')
  }else{
   box(x,y,z-.021,.013,.247,.015,'272729',.003);
   for(const k of [-1,1]){
    box(x,y+k*.117,z-.004,.013,.013,.035,'272729',.002);
    disc(x,y+k*.117,z+.011,.009,.003,'323234')
   }
  }
 }
}

// Reconstruct the wall print with vector strokes at a resolution suitable
// for viewing from the narrow passage between the shelf and the bed.
function californiaPrint(){
 return printedFinish(768,1024,(g,w,h)=>{
  let seed=17;
  const r=()=>((seed=(seed*16807)%2147483647)/2147483647);
  const sunset=g.createLinearGradient(0,0,0,748);
  sunset.addColorStop(0,'#be7651');sunset.addColorStop(.36,'#e6a16c');
  sunset.addColorStop(.78,'#f9c17b');sunset.addColorStop(1,'#f7d8a2');
  g.fillStyle=sunset;g.fillRect(0,0,w,h);
  g.fillStyle='#f7dc6a';g.beginPath();g.arc(354,394,214,0,Math.PI*2);g.fill();
  function poly(col,points){
   g.fillStyle=col;g.beginPath();for(const pt of points)g.lineTo(...pt);g.closePath();g.fill()
  }
  for(let i=0;i<24;i++){
   const x=r()*w,y=144+r()*406;
   g.fillStyle='#fff3c454';g.fillRect(x,y,74+135*r(),r()*5)
  }
  for(let j=0;j<3;j++){
   const pts=[[0,h]];
   for(let x=0;x<=w;x+=16)pts.push([x,616+j*78-absX(x)*100+16*Math.sin(.02*x+j*3)+26*r()]);
   poly(['#72978c','#438a79','#266761'][j],pts.concat([[w,h]]))
  }
  function absX(x){return Math.abs((x-377)/385)}
  for(let i=0;i<54;i++){
   const x=i*15,y=719-91*absX(x)-68*r();
   g.fillStyle=i%2?'#1f605a':'#30736d';g.fillRect(x,y,20,186);
   g.fillStyle='#f9c770';if(r()>.65)g.fillRect(x+5,y+12,4,5)
  }
  g.fillStyle='#75af98';g.fillRect(0,762,w,280);
  poly('#283d43',[[372,744],[394,744],[754,h],[32,h]]);
  for(const side of [1,-1]){
   poly('#e9c67f',[[383,751],[382+side*57,h],[380+side*44,h]]);
   for(let i=0;i<5;i++){
    const d=2**i;
    poly('#ecd1a0',[[382+side*d*9,745+10*d],[382+side*d*14,745+16*d],[382+side*d*14,745+15*d]])
   }
  }
  function palm(x,base,size,lean,ink){
   g.save();g.translate(x,base);g.scale(size,size);
   g.fillStyle=ink;g.beginPath();g.moveTo(-11,0);g.quadraticCurveTo(-5,-238,lean-5,-481);
   g.lineTo(lean+6,-481);g.quadraticCurveTo(7,-238,13,0);g.fill();
   g.translate(lean,-481);
   for(let j=0;j<15;j++){
    g.rotate(.422);const l=78+85*r();
    const blade=[[0,0]];
    for(let i=0;i<27;i++){
     const t=i/26;
     blade.push([t*l,56*t*t-(i%2?10:25+r()*13)*Math.sin(t*3.14)])
    }
    for(let i=26;i>=0;i--){
     const t=i/26;
     blade.push([t*l,56*t*t+(i%2?8:23+r()*17)*Math.sin(t*3.14)])
    }
    poly(ink,blade)
   }
   g.restore()
  }
  for(const s of [-1,1])for(let i=0;i<6;i++){
   const a=.12*Math.pow(1.59,i);
   palm(386+s*(25+244*a),749+133*a,a*(s===1?1.23:1.1),s*24-45*r(),'#302735')
  }
  g.textAlign='center';g.fillStyle='#fff4de';g.font='bold 82px Arial';g.fillText('LOS ANGELES',384,91,710);
  g.font='bold 39px Arial';g.fillText('C A L I F O R N I A',384,145,655);
  for(let i=0;i<68000;i++){g.fillStyle=r()>.48?'#3c204114':'#f4efd925';g.fillRect(w*r(),h*r(),1+r()*2,1.7)}
 })
}
function furnishShelf(group){
 const [body,art,item]=group.children;
 if(!body||!art)return;
 const root=new T.Group();root.position.copy(body.position);root.rotation.y=Math.PI*.5;group.add(root);
 const {box,disc,place}=millwork(root);
 group.remove(body,item);
 const face=place(new T.PlaneGeometry(.408,.518),californiaPrint(),0,0,0);
 face.position.copy(art.position).sub(root.position).applyAxisAngle(new T.Vector3(0,1,0),-Math.PI*.5);face.position.z+=.0214;
 // Slim timber moulding, inset reveal and frame joints.
 for(const sign of [-1,1]){
  const p=face.position;
  box(p.x+sign*.209,p.y,p.z,.012,.542,.031,'6b503a',.0016,1);
  box(p.x,p.y+sign*.265,p.z,.408,.012,.031,'76583d',.0016,1);
  box(p.x+sign*.203,p.y,p.z+.005,.003,.518,.003,'30271f')
 }
 const c='f5f3ec';
 box(0,0,-.135,.84,.255,.02,'dbd9d2').userData.fine=false;
 for(const s of [-1,1]){
  box(0,s*.118,0,.84,.019,.29,c,.002).userData.fine=false;
  box(s*.410,0,0,.02,.23,.286,c,.002)
 }
 box(-.102,0,0,.015,.224,.283,c);
 box(.148,0,.131,.493,.218,.024,c,.002);
 box(.147,.104,.144,.442,.004,.002,'d6d2c9');
 box(.132,-.026,.036,.478,.155,.141,'ddd8cf').userData.fine=false;
 // Dark flacons in the open cubby, travel bottles and a small folded note.
 function bottle(x,y,z,r,h,c){
  disc(x,y+h*.42,z,r,h*.84,c,'y',8,r*1.03);
  disc(x,y+h*.84,z,r*.57,h*.10,c,'y',8,r);
  disc(x,y+h*.95,z,r*.56,h*.17,'252427','y');
  disc(x,y+h*.86,z,r*.58,.004,'bc9561','y',9);
  box(x,y+h*.45,z+r,r*1.07,h*.34,.003,'e9dfca',.001)
 }
 bottle(-.339,.128,-.056,.03,.148,'383735');
 bottle(-.266,.128,-.041,.027,.083,'464443');
 box(-.301,.131,-.046,.167,.008,.091,'b9a58c',.003);
 bottle(-.316,-.109,.072,.049,.142,'352a24');
 bottle(-.192,-.109,.068,.042,.103,'a74932');
 for(let i=0;i<2;i++){
  const y=.128+.023*i;
  box(.236,y+.011,-.005,.222,.019,.147,'e9e0d0',.002,2);
  for(const f of [0,.021])box(.236,y+f,-.005,.229,.003,.151,i?'afa080':'5d6a64',.001,6);
  box(.236,y+.011,.07,.227,.022,.005,i?'afa080':'5d6a64',.002,6)
 }
}

// The visitor chair has a steel frame. Its arms continue into the legs.
// Form the seat and back as separate, dished upholstered shells.
function visitorChair(group){
 const pivot=group.children.find(o=>o.isMesh&&Math.abs(o.position.y-.4725)<.002);
 if(!pivot)return;
 const root=new T.Group();root.position.copy(pivot.position);root.position.y=0;
 root.quaternion.copy(pivot.quaternion);
 group.clear();group.add(root);
 const {box,disc,cord,place}=millwork(root);
 const black='232427';
 for(const s of [-1,1]){
  const x=s*.238;
  for(const t of [-1,1]){
   const z=t*.24;
   cord([[x,.012,z],[x,.22,z*.87],[x,.386,z*.75],[s*.195,.407,z*.66],[0,.407,z*.66]],.0125,black);
   disc(x,.011,z,.0145,.022,'1c1d20','y')
  }
  cord([[x,-.004+.41,.109],[s*.268,.432,.177],[s*.274,.508,.174],[s*.266,.59,.13],[s*.257,.663,.025],[s*.242,.704,-.12],[s*.215,.686,-.187],[s*.196,.643,-.203],[s*.166,.425,-.195]],.017,black,0,false,10);
  disc(x,.659,-.151,.006,.004,'88898a','x')
 }
 const {sin,cos,PI,abs,pow}=Math;
 for(const back of [false,true]){
  const w=back?.435:.457,h=back?.241:.431,d=back?.062:.075;
  function padded(x,y,z){
   const u=2*x/w,v=2*y/h;
   x*=1-(back?.275:.125)*pow(abs(v),3);
   y-=u*u*(back?.027:.014)*Math.max(0,v);
   const arc=.054*u*u;
   return back?[x,.702+y,z-.19+arc-.149*y]:[x,.454+z+arc*.21,y+.017]
  }
  const g=tailoredBox(w,h,d,.03,30),a=g.attributes.position;
  for(let i=0;i<a.count;i++)a.setXYZ(i,...padded(a.getX(i),a.getY(i),a.getZ(i)));
  g.computeVertexNormals();
  // Reverse the cushion's local length axis, retaining a right-handed basis.
  if(!back){
   for(let i=0;i<a.count;i++)a.setZ(i,.034-a.getZ(i));
   g.computeVertexNormals()
  }
  const shell=place(foamNormals(g),back?'38373a':'414043',0,0,0,6);
  shell.userData={fabricKind:6};
  const ring=weltLoop(w-.001,h-.001,.03,(x,y)=>{
   const point=padded(x,y,.002);
   if(!back)point[2]=.034-point[2];return point
  });
  cord(ring,.002,'202125',6,true)
 }
 // A folded drying rack beside the chair, with enamelled wire rungs.
 const rack=new T.Group();rack.position.set(-.445,0,-.29);rack.rotation.x=-.077;root.add(rack);
 const r=millwork(rack);
 for(const s of [-1,1]){
  r.disc(.213*s,.496,0,.012,.986,'e3e3e0','y');
  r.disc(.213*s,.029,0,.015,.058,'433b65','y');
  r.box(.213*s,.979,0,.034,.057,.034,'473c74',.009);
  r.disc(0,.6+s*.365,0,.014,.427,'d7d7dc','x')
 }
 for(let i=1;i<12;i++)r.disc(-.21+i*.035,.60,0,.0028,.732,'d4d3d8','y');
 for(const s of [-1,1])r.disc(s*.166,.58,.022,.007,.76,'eeeef1','y').rotation.z=s*.10;
 r.disc(0,.988,.001,.012,.441,'524776','x')
}
function ironingStation(group){
 const top=group.children.find(o=>o.position.y>.82);if(!top)return;
 const root=new T.Group();root.position.copy(top.position);root.position.y=0;
 group.clear();group.add(root);
 const {disc,box,cord,grid}=millwork(root);
 for(const s of [-1,1]){
  for(const t of [-1,1]){
   const z=t*.125+s*.014;
   disc(0,.416,z,.015,1.093,'a7a6a0','y',9).rotation.z=s*.747;
   disc(0,.418,t*.159,.022,.007,'616066');
   disc(.374*s,.023,.161*t,.023,.057,'3d3a43')
  }
  disc(.374*s,.022,0,.018,.341,'b6b8bc');
  disc(-.374*s,.808,0,.014,.294,'8e9090')
 }
 const cotton=printedFinish(384,384,(g,w,h)=>{
  g.fillStyle='#e3dccb';g.fillRect(0,0,w,h);g.strokeStyle='#797970';g.lineWidth=4;
  for(let i=0;i<6;i++)for(let j=0;j<6;j++){
   const x=32+64*i,y=32+64*j;
   g.beginPath();g.moveTo(x-25,y);g.lineTo(x+25,y);g.moveTo(x,y-26);g.lineTo(x,y+26);g.stroke()
  }
 });
 const board=tailoredBox(1.19,.06,.37,.029,58),p=board.attributes.position,uv=board.attributes.uv;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const t=Math.max(0,(x-.107)/.488);
  const zz=z*(1-.53*Math.pow(t,2.5));
  p.setZ(i,zz);uv.setXY(i,x/.263,(zz+y*.21)/.263)
 }
 foamNormals(board);
 const pad=millwork(root).place(board,cotton,0,.86,0,2);pad.userData={fabricKind:2};
 box(-.087,.817,0,.952,.028,.297,'a8a59f',.01);
 // Folded linen with turned cuffs at the wider end of the board.
 for(let i=0;i<3;i++){
  const y=.892+.042*i,x=-.373+i*.006,col=['84948c','e5d6bd','f0eee8'][i];
  for(const dy of [.011,.03])box(x,y+dy,0,.278,.023,.237,col,.011,6);
  disc(x+.131,y+.02,0,.021,.214,col,'z',6);
  for(const s of [.078,.088])box(x,y+.041,s,.258,.002,.003,i?'baa990':'bfc7ba',.0007,6)
 }
}

// Unlike a bevel-only box, this mesh also samples the middle of each
// panel. Subsequent cloth and foam displacements can bend a complete face.
function tailoredBox(w,h,d,r,n=22){
 const density=L=>Math.max(6,Math.round(n*L/Math.max(w,h,d)));
 const g=new T.BoxGeometry(w,h,d,density(w),density(h),density(d));
 const P=g.attributes.position,corner=new T.Vector3(),p=new T.Vector3();
 for(let i=0;i<P.count;i++){
  p.fromBufferAttribute(P,i);
  corner.set(clamp(p.x,-w*.5+r,w*.5-r),clamp(p.y,-h*.5+r,h*.5-r),clamp(p.z,-d*.5+r,d*.5-r));
  p.sub(corner).normalize().multiplyScalar(r).add(corner);
  P.setXYZ(i,p.x,p.y,p.z)
 }
 return g
}
function foamNormals(g){
 g.computeVertexNormals();
 const P=g.attributes.position,N=g.attributes.normal,acc=new Map(),keys=[],a=new T.Vector3();
 for(let i=0;i<P.count;i++){
  const k=Math.round(1e5*P.getX(i))+','+Math.round(1e5*P.getY(i))+','+Math.round(1e5*P.getZ(i));keys.push(k);
  if(!acc.has(k))acc.set(k,new T.Vector3());
  acc.get(k).add(a.fromBufferAttribute(N,i))
 }
 for(let i=0;i<P.count;i++){
  const b=acc.get(keys[i]).normalize();N.setXYZ(i,b.x,b.y,b.z)
 }
 return g
}
function weltLoop(w,h,r,fn){
 const points=[];
 for(let i=0;i<4;i++){
  const sx=i===0||i===3?1:-1,sy=i<2?1:-1;
  for(let j=0;j<8;j++){
   const a=(i+j/7)*Math.PI*.5;
   points.push(fn(sx*(w*.5-r)+r*Math.cos(a),sy*(h*.5-r)+r*Math.sin(a)))
  }
  for(let j=1;j<15;j++){
   const t=1-2*j/15;
   points.push(i%2?fn(sx*w*.5,sy*(h*.5-r)*t):fn(sx*(w*.5-r)*t,sy*h*.5))
  }
 }
 return points
}

// Quartered oak with a few cathedrals and medullary rays. Sample grain
// along the long edge and continue it around the 28 mm lipped perimeter.
function oakVeneer(){
 return printedFinish(512,1024,(g,w,h)=>{
  const image=g.createImageData(w,h),p=image.data;
  let seed=84;
  const rand=()=>((seed=(seed*48271)%2147483647)/2147483647);
  const {sin,cos,hypot}=Math;
  const rays=Array.from({length:256},()=>rand());
  for(let x=0;x<w;x++)for(let y=0;y<h;y++){
   const i=(x+w*y)*4,a=x/w,b=y/h;
   const r=hypot((a-.31)*1.3,(b-.18)*.5);
   const drift=sin(b*5+sin(a*17))*2.1+sin(a*7+b*2)*4.4;
   const rings=188*r+drift+2*sin(b*8+1.4*a);
   const grain=sin(rings)*3+4*cos(2.7*rings)+2.1*cos(6.3*rings);
   const fibres=9*(rays[(x+Math.floor(3*sin(a*20+b*11)))&255]-.5);
   const line=sin(94*a+2.3*sin(14*a+b*5)+sin(8*b))*3;
   const shade=grain+fibres+line+(rand()-.5)*11+6*sin(a*23+b*3);
   p[i]=190+shade;p[i+1]=149+shade;p[i+2]=109+shade;p[i+3]=255
  }
  g.putImageData(image,0,0);
  // Ambient contact stays registered when the whole table is moved.
  function shade(x,z,w,d,a){
   g.save();g.translate((.5+x/.51)*512,(.5+z/.96)*1024);g.scale(w*1004,d*1067);
   const s=g.createRadialGradient(0,0,0,0,0,1);
   s.addColorStop(0,'rgba(38,23,14,'+a+')');s.addColorStop(.53,'rgba(38,23,14,'+a*.61+')');s.addColorStop(1,'rgba(38,23,14,0)');
   g.fillStyle=s;g.fillRect(-1,-1,2,2);g.restore()
  }
  for(const [x,z,r] of [[.033,-.227,.037],[.033,-.227,.043]]){
   shade(x,z,r*1.62,r*1.62,.74);shade(x,z+.028,r*1.9,r*2.21,.29)
  }
  g.fillStyle='#241a1254';g.shadowColor='#21150eaa';g.shadowBlur=18;g.shadowOffsetY=7;
  g.fillRect(160,581,213,291);
  g.shadowBlur=0;g.shadowColor='transparent';
  for(let i=-3;i<=3;i++)shade(-.086-.004*i,-.185+.024*i,.04,.037,.43)
 })
}
function oakTable(group){
 const slab=group.children.find(o=>o.material.name==='b38865');if(!slab)return;
 const root=new T.Group();root.position.copy(slab.position);root.position.y=.453;group.add(root);
 const {place,box,cord,disc,grid}=millwork(root),steel='262629';
 slab.geometry=own(new RoundedBoxGeometry(.45,.028,.9,3,.003));
 slab.material=oakVeneer();
 const uv=slab.geometry.attributes.uv,P=slab.geometry.attributes.position;
 for(let i=0;i<P.count;i++){
  const x=P.getX(i),z=P.getZ(i),y=P.getY(i);
  uv.setXY(i,.5+x/.51+Math.sign(x)*(.014-y)*Math.abs(x)*7.2,.5-z/.96-Math.sign(z)*(.014-y)*Math.abs(z)*2)
 }
 for(const o of [...group.children]){
  if(['efe7d8','927151','29413f'].includes(o.material?.name))group.remove(o);
  if(o.material?.name==='28292c'&&o.position.y>.2)o.geometry=own(new RoundedBoxGeometry(.022,.425,.022,2,.0027))
 }
 for(const s of [-1,1]){
  box(s*.185,-.041,0,.022,.023,.841,steel,.002);
  box(0,-.041,s*.41,.36,.023,.022,steel,.002);
  for(const t of [-1,1]){
   box(s*.185,-.45,t*.41,.023,.007,.023,'151519',.002);
   disc(s*.186,-.046,t*.421,.0035,.002,'878889')
  }
 }
 // Remote control with a navigation ring and raised button array.
 const remote=new T.Group();root.add(remote);remote.position.set(-.086,.004,-.185);remote.rotation.y=-.18;
 const hand=millwork(remote);
 hand.box(0,.008,0,.044,.016,.178,'202126',.007);
 hand.disc(0,.017,-.021,.016,.003,'505154','y');
 hand.disc(0,.019,-.021,.009,.002,'222224','y');
 for(let i=-1;i<=1;i++)for(let j=0;j<5;j++)hand.box(i*.012,.017,.011+j*.013,.008,.0025,.0065,'636569',.002);
 hand.disc(-.012,.017,-.066,.004,.002,'bf4a37','y');
 for(const i of [-1,1])hand.box(i*.01,.017,-.05,.014,.002,.006,'666767',.002);
 // Two cloth-bound books, fine endpapers and foil embossing.
 for(let i=0;i<2;i++){
  const book=new T.Group();root.add(book);
  book.position.set(.012,i*.032,.199);book.rotation.y=i?.046:0;
  const bind=millwork(book),linen=i?'415c51':'b98159';
  bind.box(.002,.016,0,.202,.026,.271,'e9e1d2',.002,2);
  for(const y of [.0015,.0305])bind.box(0,y,0,.213,.003,.278,linen,.001,6);
  bind.box(-.104,.016,0,.007,.032,.277,linen,.003,6);
  for(let j=0;j<5;j++)bind.box(.1033,.006+j*.004,0,.0004,.0004,.266,'b9af9e');
  for(const z of [-.099,-.093,.093,.099])bind.box(-.1077,.016,z,.001,.026,.0015,'caaf7e',0,9);
  if(i)tableBook(bind);
  if(i)for(let j=0;j<8;j++)bind.place(new T.TorusGeometry(.051-j*.004,.00085,5,48),'d4bd87',.006,.0323,.026-j*.003,9).rotation.x=Math.PI/2
 }
 const vessel=new T.Group();root.add(vessel);vessel.position.set(.033,0,-.227);
 oliveSprig(vessel,.88)
}

function deskDetails(group){
 const slab=group.children.find(m=>m.material.name==='212125');if(!slab)return;
 const root=new T.Group();root.position.copy(slab.position);root.position.y=.794;group.add(root);
 const {box,disc,cord,place}=millwork(root);
 for(const obj of group.children)if(obj.material?.name==='11171b')obj.userData.fabricKind=12;
 // Replace the solid laptop block with an open, folded metal stand.
 const wedge=group.children.find(m=>m.material?.name==='232323'&&m.position.y>.8);
 if(wedge)group.remove(wedge);
 box(-.073,.009,.54,.173,.01,.163,'313338',.004);
 for(const s of [-1,1]){
  box(-.068,.066,.54+s*.048,.144,.009,.025,'38393d',.004).rotation.z=-.94;
  box(-.066,.118,.54+s*.078,.192,.008,.026,'242529',.003);
  box(.028,.129,.54+s*.078,.011,.021,.026,'3e4044',.003)
 }
 box(-.108,.137,.54,.112,.004,.289,'1c1d20',.002);
 for(let row=0;row<5;row++)for(let col=0;col<14;col++){
  box(-.148+row*.019,.14,.54+(col-6.5)*.019,.016,.003,.016,'38393b',.001)
 }
 box(.003,.137,.54,.075,.002,.129,'525355',.001);
 disc(-.181,.137,.54,.005,.296,'343439');
 box(-.158,.081,-.015,.014,.078,.059,'292a30',.003);
 box(-.157,.095,-.015,.015,.008,.062,'8a9093');
 box(-.138,.153,0,.007,.012,.598,'232429',.002);
 box(-.138,.141,-.28,.004,.0015,.003,'ffce84');
 // Coiled leads on the desk, cable drop, power brick and inline plugs.
 cord([[-.051,.132,.705],[-.049,.101,.727],[-.121,.019,.723],[-.244,.008,.706],[-.308,.009,.618],[-.363,-.075,.572],[-.365,-.4,.421],[-.29,-.409,.358]],.0028,'27282b');
 cord([[-.261,-.418,.291],[-.252,-.506,.218],[-.252,-.738,.201],[-.265,-.787,.099],[-.178,-.789,.073],[-.163,-.788,.16],[-.282,-.782,.176],[-.301,-.776,.12]],.0037,'17191a');
 cord([[-.326,-.755,.205],[-.219,-.789,.214],[-.183,-.787,.098],[-.211,-.788,.03],[-.322,-.762,.089],[-.339,-.483,.055],[-.331,-.471,.034],[-.283,-.688,.007],[-.239,-.352,-.019],[-.223,.11,-.058]],.0036,'28292d');
 cord([[-.375,-.061,.796],[-.351,-.225,.79],[-.349,-.681,.721],[-.304,-.787,.694],[-.206,-.79,.659],[-.151,-.782,.61],[-.178,-.788,.542],[-.312,-.79,.496],[-.34,-.732,.385],[-.296,-.42,.414]],.0035,'ebeae6');
 for(let i=0;i<3;i++)box(-.269,-.404,.276+i*.074,.034,.03,.048,'222326',.005);
 disc(-.38,-.034,.8,.019,.032,'ebe6de','x');
 // Split mouse buttons, wheel, notebook spine and pen.
 box(.169,.036,-.217,.066,.002,.0018,'16171b');
 box(.151,.037,-.217,.023,.006,.008,'17181c',.003);
 box(.232,.023,-.303,.108,.005,.003,'b99f78',.001,9).rotation.y=-.13;
 disc(.259,.021,-.38,.004,.139,'21252b','x').rotation.y=-.24;
 box(.268,.026,-.378,.057,.003,.002,'989995',.001);
 // A dark zip gusset gives the upright case its depth.
 const loop=weltLoop(.121,.159,.031,(x,y)=>[-.208,.086+y,-.45+x]);
 cord(loop,.0025,'16171b',6,true)
}

// The 240 cm sideboard is made from two separate cases. Use each
// door's existing centre and align all four fronts.
function consoleHardware(group){
 const fronts=group.children.filter(o=>o.material?.name==='f8f7f3').sort((a,b)=>b.position.z-a.position.z);
 if(fronts.length!==4)return;
 const root=new T.Group();group.add(root);
 root.position.copy(fronts[0].position);root.position.set(root.position.x+.408,0,root.position.z+2.92);
 const {box,disc,place,cord}=millwork(root);
 for(const panel of fronts){
  box(-.398,.312,panel.position.z-root.position.z,.003,.364,.599,'423d37');
  panel.userData.fabricKind=13
 }
 box(-.399,.496,-3.82,.005,.006,2.39,'827b72');
 for(const y of [.194,.438])box(-.402,y,-3.26,.01,.024,.041,'8c8d87',.003,9);
 // Puck indicator and a short cable run to the rear channel.
 disc(-.326,.519,-3.527,.0615,.002,'e0ded7','y');
 disc(-.326,.535,-3.527,.057,.001,'f3f2ee','y');
 box(-.387,.521,-3.525,.001,.002,.011,'8ec2ab');
 cord([[-.277,.521,-3.493],[-.188,.519,-3.494],[-.066,.519,-3.506],[-.024,.519,-3.508]],.0026,'efece5');
 pothos(group,root);
 // Pale woven cachepot. First and last courses roll over the rim.
 for(let i=0;i<14;i++)place(new T.TorusGeometry(.0698+.001*Math.sin(i*3),.0028,5,42),'b8a78d',-.226,.519+i*.008,-2.777,2).rotation.x=Math.PI/2;
 for(let j=0;j<20;j++){
  const phase=j*.31416;
  cord(Array.from({length:11},(_,i)=>{
   const a=phase+.071*(i%2),r=.071;
   return [-.226+Math.cos(a)*r,.516+.011*i,-2.777+Math.sin(a)*r]
  }),.0014,'ddcfb8',2)
 }
 for(const z of [-3.112,-4.83]){
  disc(-.21,.592,z,.0276,.002,'eadfc4','y');
  disc(-.21,.595,z,.0015,.008,'524635','y');
  place(new T.TorusGeometry(.031,.0022,6,32),'e7dfc9',-.21,.592,z,8).rotation.x=Math.PI/2
 }
}
// Trim follows the measured cabinets, using dimensions in each layout
// instead of duplicating appliance positions between the three designs.
function kitchenHardware(source){
 const find=n=>source.getObjectByName(n);
 for(const name of ['Wide base door','Narrow base door','Three hob drawers','Sink door A','Sink door B','Sink upper cabinets','Corner base','Corner wall pair','Oven stack','Over-oven cabinet','Over-fridge cabinet','Laundry peninsula']){
  const g=find(name);if(!g)continue;
  for(const m of g.children){
   if(!m.isMesh)continue;
   if(m.material.name==='f5f5f3')m.userData.fabricKind=14;
   if(m.material.name!=='737577')continue;
   m.geometry.computeBoundingBox();const s=m.geometry.boundingBox.getSize(new T.Vector3());
   if(Math.max(s.x,s.z)<.1||s.y>.025)continue;
   const geo=new T.CylinderGeometry(.007,.007,Math.max(s.x,s.z),16);
   if(s.x>s.z)geo.rotateZ(Math.PI/2);else geo.rotateX(Math.PI/2);
   m.geometry=own(geo);m.userData.fabricKind=9
  }
 }
 const fan=find('Room 2 fan');
 if(fan){
  const hub=fan.children.find(o=>o.isMesh&&Math.abs(o.position.y-2.34)<.005);
  if(hub){
   const root=new T.Group();root.position.copy(hub.position);fan.add(root);
   const {disc,box,place,cord}=millwork(root);
   disc(0,.223,0,.085,.071,'212225','y',0,.058);
   disc(0,.171,0,.036,.037,'2b2b2d','y');
   disc(0,.065,0,.074,.079,'292a2d','y',0,.119);
   disc(0,.038,0,.13,.007,'353637','y');
   disc(0,-.036,0,.129,.009,'131416','y');
   disc(0,-.066,0,.114,.014,'474745','y');
   for(let j=0;j<28;j++){
    const a=j*Math.PI/14;
    box(.127*Math.sin(a),.016,.127*Math.cos(a),.012,.015,.0023,'161618',.001).rotation.y=a
   }
   for(const blade of fan.children){
    if(!blade.isMesh||blade.material.name!=='171e24')continue;
    const geo=tailoredBox(.505,.021,.124,.01,28),p=geo.attributes.position;
    for(let i=0;i<p.count;i++){
     const x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=x/.505+.5;
     p.setXYZ(i,x-.012*(z/.062)**2*u,y+.15*z+.006*u*u,z*(.57+.56*Math.sin(u*1.94))+.035*u*u)
    }
    blade.geometry=own(foamNormals(geo))
   }
   cord([[0,.251,.013],[.104,.253,.008],[.34,.254,.022],[.42,.254,.043]],.0036,'b9b6ab');
   disc(.42,.255,.043,.035,.01,'eceae2','y')
  }
 }
 const dish=find('Graphite dishwasher');
 if(dish){
  const plate=dish.children.find(o=>o.material?.name==='393939');if(plate){
   const root=new T.Group();root.position.copy(plate.position);dish.add(root);
   const {box,disc}=millwork(root);
   box(0,-.066,-.013,.592,.004,.004,'292a2b');
   box(0,.02,-.021,.144,.006,.007,'57585a',.001);
   box(0,.003,-.021,.127,.021,.004,'111212',.002);
   box(.165,.03,-.021,.096,.004,.003,'2f3336');
   for(let i=-1;i<3;i++)disc(.151+i*.022,.015,-.022,.003,.002,i===1?'b3c3c9':'474b4c');
   for(const o of dish.children)if(o.material?.name==='4e4d4d')o.userData.fabricKind=15
  }
 }
 for(const name of ['Stainless sink 1','Stainless sink 2']){
  const sink=find(name);if(!sink)continue;
  const faucet=sink.children.find(o=>o.material?.name==='878c90');if(!faucet)continue;
  const root=new T.Group();root.position.copy(faucet.position);root.position.y=.91;
  sink.add(root);const {disc,place,cord}=millwork(root);
  for(const o of [...sink.children]){
   if(['999a9c','8a9093'].includes(o.material?.name))sink.remove(o);
   if(o.material?.name==='878c90'){
    o.geometry=own(new T.CylinderGeometry(.017,.020,.252,28));o.userData.fabricKind=31
   }
  }
  disc(0,.009,0,.031,.018,'8a9093','y',31);
  disc(0,.116,0,.022,.055,'878c90','y',31);
  disc(-.026,.088,0,.021,.025,'737577','x',31);
  disc(-.046,.088,0,.019,.017,'8a9093','x',31);
  cord([[0,.184,0],[0,.239,0],[0,.257,-.018],[0,.257,-.123],[0,.253,-.154],[0,.235,-.162]],.0135,'999a9c',31,false,20);
  disc(0,.235,-.162,.016,.024,'737577','y',31);
  disc(0,.222,-.162,.014,.003,'333335','y');
  disc(0,-.146,-.239,.049,.005,'72777b','y',9);
  disc(0,-.143,-.239,.035,.003,'363a3e','y');
  disc(0,-.139,-.239,.022,.004,'b4babc','y',9);
  for(let i=0;i<8;i++)disc(0,-.14,-.239,.0018,.061,'b4babc','x').rotation.y=i*Math.PI/8
 }
 const hob=find('Five burner hob');
 if(hob){
  const {disc,box,place}=millwork(hob);
  for(const b of [...hob.children]){
   if(b.material?.name!=='282828')continue;
   const {x,y,z}=b.position;
   b.geometry.computeBoundingBox();const radius=b.geometry.boundingBox.max.x;
   place(new T.TorusGeometry(radius+.024,.005,7,32),'25262a',x,y+.009,z).rotation.x=Math.PI/2;
   disc(x,y+.009,z,radius*.84,.011,'72777b','y',9);
   disc(x,y+.017,z,radius*.79,.006,'202123','y');
   for(let j=0;j<16;j++){
    const a=j*Math.PI/8;
    box(x+.84*radius*Math.sin(a),y+.008,z+.84*radius*Math.cos(a),.004,.009,.003,'26262a').rotation.y=a
   }
  }
 }
}
function counterDetails(source){
 const station=source.getObjectByName('Kettle and grill');
 if(station){
  const [grill,lid,jug,cap,handle]=station.children;
  if(jug?.material.name==='89989a'){
   const root=new T.Group();root.position.copy(jug.position);root.position.y=.91;station.add(root);
   station.remove(jug,handle,cap);
   const {box,disc,place,cord,grid}=millwork(root),black='222226';
   disc(0,.012,0,.083,.024,black,'y');
   disc(0,.034,0,.083,.022,'8a9093','y',9);
   const glass=[[.08,.043],[.084,.071],[.078,.135],[.07,.193],[.067,.21]];
   place(new T.LatheGeometry(glass.map(a=>new T.Vector2(...a)),36),'b8ddeb');
   disc(0,.048,0,.077,.01,'999a9c','y',9);
   disc(0,.052,0,.061,.004,'60696a','y',9);
   for(const [y,r] of [[.044,.08],[.071,.084],[.196,.07]])place(new T.TorusGeometry(r,.0021,6,42),'babfc2',0,y,0,9).rotation.x=Math.PI/2;
   disc(0,.21,0,.073,.025,black,'y',0,.071);
   disc(0,.224,0,.056,.006,'444447','y');
   disc(0,.229,0,.015,.009,black,'y');
   cord([[-.059,.213,0],[-.111,.205,0],[-.128,.179,0],[-.121,.121,0],[-.09,.08,0],[-.076,.076,0]],.014,black,0,false,10);
   box(-.089,.066,0,.037,.006,.014,'b6b9bb',.002,9);
   for(const side of [-1,1])grid(10,8,(u,v)=>[.06+u*.04*v,.169+.05*v,side*.033*(1-u*v)],'afb2b3',9,side<0);
   for(let i=0;i<5;i++)box(0,.083+i*.018,-.083+.003*i,.018-(i%2)*.007,.0015,.001,'74767a');
   cord([[0,.012,.068],[-.08,.004,.089],[-.158,.005,.065],[-.217,.005,.022],[-.176,.005,-.047],[-.11,.006,-.011],[-.19,.006,.089],[-.077,.011,.12],[.006,.16,.126]],.0036,'28292c');
   box(.006,.16,.135,.04,.04,.028,black,.006);
   const grillRoot=new T.Group();station.add(grillRoot);
   grillRoot.position.copy(grill.position);grillRoot.position.y=.91;
   const iron=millwork(grillRoot);
   lid.userData.fabricKind=9;
   iron.box(0,.095,0,.253,.009,.294,'14161b',.003);
   iron.box(0,.13,0,.231,.014,.275,'97999b',.006,9);
   for(const sign of [-1,1]){
    iron.box(-.117,.103,sign*.114,.062,.027,.026,'1c1d20',.007);
    iron.disc(.12,.091,sign*.103,.018,.03,'53555a');
    iron.disc(-.068,.017,sign*.12,.014,.034,black,'y');
    iron.disc(.076,.017,sign*.12,.014,.034,black,'y');
    iron.disc(-.081,.14,sign*.012,.004,.003,sign===1?'ab4835':'729644','y')
   }
   iron.disc(-.15,.104,0,.014,.252,black);
   // Black elastic cord and folded chrome edge at the hinge.
   iron.cord([[.086,.041,.097],[.146,.016,.131],[.127,.003,.19],[.103,.006,.25],[.072,.015,.312]],.003,black);
   for(const plant of [...station.children]){
    if(!plant.isMesh||plant.geometry.type!=='SphereGeometry')continue;
    const r=new T.Group();r.position.copy(plant.position);station.add(r);
    r.rotation.set(.62+Math.sin(plant.position.y*200)*.41,plant.position.y*111,.4);
    const blade=millwork(r);
    for(const turn of [false,true])blade.grid(5,7,(u,v)=>{
     const x=(2*u-1)*.032*Math.pow(Math.sin(Math.PI*v),.7);
     return [x,.008*Math.sin(v*3.1)-.28*Math.abs(x),(v-.49)*.092]
    },plant.material,4,turn);
    station.remove(plant)
   }
  }
 }
 const rail=source.getObjectByName('Utensil rail');
 if(rail){
  const parts=[...rail.children],{place,disc,box,cord,grid}=millwork(rail);
  for(let i=0;i<5;i++){
   const grip=parts[2*i+1],spoon=parts[2*i+2];if(!spoon)continue;
   const {x,y,z}=grip.position;
   grip.material=mat(['a5b548','2eaab7','ceb541','ca374f','a5413e'][i]);
   grip.geometry=own(new T.CylinderGeometry(.011,.009,.14,16));
   place(new T.TorusGeometry(.016,.0028,6,24),'717579',x,y+.078,z+.002,9).rotation.y=Math.PI*.5;
   disc(x,y-.075,z,.007,.093,'252629','y');
   if(i===0||i===3){
    rail.remove(spoon);
    box(x,y-.104,z,.061,.024,.013,'232427',.004);
    box(x,y-.178,z,.068,.012,.014,'232427',.004);
    for(let j=-2;j<3;j++)box(x+.015*j,y-.144,z,.008,.064,.013,'232427',.004).rotation.z=.034*j
   }else{
    spoon.geometry=own(new T.SphereGeometry(1,16,12).scale(.028,.049,.01));
    spoon.rotation.x=-.19;
    place(new T.TorusGeometry(1,.071,6,24).scale(.026,.046,.028),'393a3d',x,y-.122,z-.004).rotation.x=-.19
   }
  }
  const towel=parts[11];
  if(towel){
   for(const rev of [false,true])grid(32,16,(u,v)=>[towel.position.x+.148*(u-.5),1.421-.164*v-.009*v*Math.sin(u*6),towel.position.z-.012*Math.sin(19*u+v*2)-.021*Math.sin(3*v)],'d78133',2,rev);
   rail.remove(towel)
  }
 }
 const china=source.getObjectByName('Open crockery shelves');
 if(china){
  const {cord,disc,place}=millwork(china);
  for(const mug of [...china.children]){
   if(mug.geometry?.type!=='CylinderGeometry')continue;
   mug.geometry.computeBoundingBox();const s=mug.geometry.boundingBox.getSize(new T.Vector3());
   if(s.y<.075||s.y>.144||s.x>.1)continue;
   const {x,y,z}=mug.position,r=s.x*.5;
   const c=mug.material;
   cord([[x-r*.81,y+.036,z],[x-r-.02,y+.031,z],[x-r-.03,y+.005,z],[x-r-.022,y-.019,z],[x-r*.79,y-.027,z]],.006,c,8);
   place(new T.TorusGeometry(r-.002,.003,5,34),c,x,y+s.y*.5,z,8).rotation.x=Math.PI/2;
   disc(x,y+s.y*.5+.003,z,r-.006,.001,'605953','y');
   mug.userData.fabricKind=8
  }
 }
}

// Thrown stoneware, recessed lip and lanceolate leaves with a raised midrib.
function oliveSprig(root,scale){
 root.scale.setScalar(scale);
 const {grid,place,disc,cord}=millwork(root),{sin,cos,PI}=Math;
 const lathe=[[.001,0],[.046,0],[.051,.006],[.057,.025],[.059,.054],[.054,.089],[.043,.113],[.027,.126],[.021,.139],[.021,.16],[.017,.161],[.017,.135]];
 const clay=printedFinish(192,192,(g,w,h)=>{
  g.fillStyle='#d2c7b2';g.fillRect(0,0,w,h);
  for(let k=0;k<1450;k++){
   g.fillStyle=k%9?'#65523830':'#554127aa';g.fillRect((k*131.33)%w,(k*33.342+k*k*.002)%h,.9,.91)
  }
 });
 place(new T.LatheGeometry(lathe.map(p=>new T.Vector2(...p)),48),clay);
 disc(0,.135,0,.017,.004,'3a382d','y');
 for(let j=0;j<6;j++){
  const a=j*2.397,b=.076+.037*cos(6.22*j+.87*j),rise=.118+.111*(1+sin(a))*.5;
  const twig=t=>[b*t**1.35*cos(a),.15+rise*t,b*t**1.35*sin(a)];
  cord([[0,.119,0],twig(0),twig(.4),twig(.7),twig(1)],.00165,'645d39');
  for(let i=0;i<9;i++){
   const p=twig(.21+i*.098),phi=a+(i%2?1:-1)*(1.47-i*.082);
   const blade=(u,v)=>{
    const w=(v-.5)*.017*sin(u*PI)**.71;
    return [p[0]+.049*u*cos(phi)-w*sin(phi),p[1]+.024*u+.012*sin(u*2.83)+Math.abs(w)*.47,p[2]+.049*u*sin(phi)+w*cos(phi)]
   };
   grid(7,2,blade,i%2?'526447':'68754b');
   grid(7,2,blade,'929875',0,true)
  }
 }
}

function liveHands(view,head){
 const pivot=new T.Group();head.matrixWorld.decompose(pivot.position,pivot.quaternion,pivot.scale);view.add(pivot);
 const hands=[.029,.042].map((len,i)=>{
  const mesh=new T.Mesh(own(new T.BoxGeometry(i?.0024:.0036,len,.001).translate(0,len*.5,0)),mat('34302d'));
  mesh.position.z=.032+i*.0012;pivot.add(mesh);return mesh
 });
 const draw=()=>{
  const min=houseTime.getMinutes();
  hands[0].rotation.z=-(houseTime.getHours()%12+min/60)*Math.PI/6;
  hands[1].rotation.z=-min*Math.PI/30
 };
 clockFaces.set('bedside',draw);draw()
}
