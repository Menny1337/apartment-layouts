// IMG_7226. Local metres run right from the return, out from its face, then up.
// All furniture details are children of movable groups, independent of the wall.
const cornerDesk='Entry console',cornerChair='Writing chair',cornerWall='Desk wall fittings';
existing.parts.find(([n])=>n===cornerDesk)[2].splice(5);
existing.parts.push([cornerChair,'Furniture',[]],[cornerWall,'Built-ins',[]]);
existing.furn.push([cornerChair,-3.04,.892,.51,.536,'29272a','chair',false]);
const spotPower={value:1},taskPower={value:0};
const cornerMeshes=new Map();
const cornerCoord=([u,d,h])=>new T.Vector3(-2.28-u,h,-.02-d);
const cornerMat=(color,properties={})=>{
 const key='corner'+color;
 if(!materials[key]){
  const m=new T.MeshStandardMaterial({color:'#'+color,roughness:.64,...properties});
  m.name=key;materials[key]=m
 }
 return materials[key]
};

// A narrow botanical print, with a layered, hand-drawn surface like the canvas
// leaning against the end wall. No photographs or personal papers are embedded.
function cornerPrint(){
 if(materials.cornerPrint)return materials.cornerPrint;
 const paper=document.createElement('canvas');paper.width=360;paper.height=720;
 const c=paper.getContext('2d');let seed=7226;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 c.fillStyle='#dcd0ba';c.fillRect(0,0,360,720);
 for(let i=0;i<62;i++){
  const x=rand()*365,y=rand()*760;
  c.strokeStyle=['#7393bb','#1b2843','#b99a60','#3967b6','#4c7098','#e7b340','#eee0bf'][i%7];
  c.globalAlpha=.34+rand()*.4;c.lineWidth=rand()*36+5;
  c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+rand()*140,y-60,x-123,y-105,x-30,y-206);c.stroke()
 }
 for(const [xx,yy,size,color] of [[29,334,.8,'#242638'],[203,363,1.02,'#1d2942'],[108,535,1.17,'#2c3957'],[330,600,.77,'#182e4b'],[140,177,.57,'#2c2c40'],[271,710,1.1,'#354971']]){
  c.save();c.translate(xx,yy);c.scale(size,size);c.rotate(rand()*.56-.29);c.strokeStyle=color;
  c.lineWidth=4;c.globalAlpha=.94;c.beginPath();c.moveTo(0,160);c.lineTo(0,-129);c.stroke();
  for(let j=0;j<360;j++){
   const t=rand(),x=(rand()-.5)*140*Math.sqrt(t),y=-154+172*t+Math.abs(x)*.7;
   c.globalAlpha=.4+rand()*.6;c.fillStyle=j%7?color:'#c8bd9f';
   c.beginPath();c.ellipse(x,y,2+rand()*3,2+rand()*9,x*.011,0,Math.PI*2);c.fill()
  }
  c.restore()
 }
 const pixels=c.getImageData(0,0,360,720);
 for(let i=0;i<pixels.data.length;i+=4){const a=(rand()-.5)*59;for(let k=0;k<3;k++)pixels.data[i+k]+=a}
 c.putImageData(pixels,0,0);
 const tex=new T.CanvasTexture(paper);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 return materials.cornerPrint=new T.MeshStandardMaterial({map:tex,roughness:.93})
}
function cornerDetails(group,name,full,ox,oy){
 if(![cornerDesk,cornerChair,cornerWall].includes(name))return;
 function leadConnected(){return $('loose').checked&&!(transforms[cornerDesk]||[]).some(v=>Math.abs(v)>.001)}
 const key=name+(full?'full':'cut');
 if(cornerMeshes.has(key)){
  for(const m of cornerMeshes.get(key))if(!m.userData.lead||leadConnected())group.add(m.clone());
  return
 }
 const created=[],offset=new T.Vector3(-ox,0,oy),up=new T.Vector3(0,1,0);
 const black=cornerMat('242427',{metalness:.39,roughness:.38}),brass=cornerMat('c89b58',{roughness:.32,metalness:.65});
 const white='e1ddd2',bone='f5f1e6',dark='17191c';
 function place(geo,p,col){
  const m=new T.Mesh(geo,typeof col==='string'?mat(col):col);
  m.position.copy(p).add(offset);m.castShadow=m.receiveShadow=true;group.add(m);
  m.userData.fine=geo.type==='TubeGeometry'||geo.type==='LatheGeometry'||(geo.type==='CylinderGeometry'&&geo.parameters.radiusTop<.024);
  created.push(m);return m
 }
 function box(u,d,h,w,depth,height,c,r=0,angle=0){
  const o=place(shape(w,height,depth,r,'b'),cornerCoord([u,d,h]),c);
  o.rotation.y=angle;return o
 }
 function sphere(p,w,h,d,c){
  return place(shape(w,h,d,0,'e'),cornerCoord(p),c)
 }
 function rod(a,b,r,col,r2=r){
  const x=cornerCoord(a),y=cornerCoord(b),len=x.distanceTo(y);
  const mesh=place(new T.CylinderGeometry(r2,r,len,24),x.clone().lerp(y,.5),col);
  mesh.quaternion.setFromUnitVectors(up,y.sub(x).normalize());return mesh
 }
 function cord(points,r,c){
  const curve=new T.CatmullRomCurve3(points.map(cornerCoord));
  return place(new T.TubeGeometry(curve,points.length*6,r,7,false),new T.Vector3(),c)
 }
 function shade(origin,axis,profile,c){
  const geo=new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),40);
  const mesh=place(geo,cornerCoord(origin),c);
  mesh.quaternion.setFromUnitVectors(up,new T.Vector3(-axis[0],axis[2],-axis[1]).normalize());
  return mesh
 }
 if(name===cornerWall){
  // Three-position plate, recessed sockets, central plug and lead.
  box(1.491,.984,.708,.019,.226,.078,white,.005);
  for(const d of [.916,.984,1.052]){
   box(1.480,d,.708,.008,.063,.063,'cecac2',.004);
   rod([1.476,d,.708],[1.474,d,.708],.024,bone);
   for(const [dy,dh] of [[-.009,0],[.009,0],[0,-.011]])rod([1.474,d+dy,.708+dh],[1.471,d+dy,.708+dh],.0028,'453f39');
  }
  const leadStart=created.length;
  rod([1.474,.984,.708],[1.441,.984,.708],.019,dark);
  rod([1.441,.984,.708],[1.424,.984,.708],.011,black,.006);
  cord([[1.425,.984,.708],[1.404,.968,.692],[1.4,.876,.671],[1.423,.71,.7],[1.431,.584,.811],[1.417,.477,.948],[1.378,.504,1.083],[1.344,.572,1.237],[1.334,.58,1.274]],.0026,'373635');
  for(const m of created.slice(leadStart)){m.userData.lead=true;if(!leadConnected())group.remove(m)}
  if(full){
   // The wall switch has two rockers in a white surround.
   box(.155,.007,1.283,.09,.014,.09,'d3cfc5',.005);
   box(.155,.016,1.283,.084,.006,.084,bone,.003);
   box(.155,.02,1.283,.06,.004,.057,'a6a198',.002);
   for(let i=0;i<2;i++){
    const u=.141+i*.028;
    const rk=box(u,.0235,1.283,.026,.009,.054,white,.0016);
    rk.userData.switchInfo={zone:i?0:16,label:i?'Middle living room light':'Wall spotlight',face:'+y'}
   }
   rod([.416,0,2.083],[.416,.005,2.083],.042,'dedad1');
   rod([.416,.005,2.083],[.416,.006,2.083],.04,'f1eee8');
   // Pivot, swivel yoke, tapered black cup and recessed lens.
   rod([1.155,0,2.159],[1.155,.024,2.159],.035,black);
   rod([1.155,.024,2.159],[1.155,.089,2.159],.013,dark);
   rod([1.141,.089,2.159],[1.182,.089,2.159],.022,black);
   rod([1.14,.089,2.159],[1.137,.089,2.159],.009,'797673');
   const a=[1.168,.088,2.156],dir=[.442,.412,-.797];
   const pt=s=>a.map((v,i)=>v+s*dir[i]);
   rod(a,pt(.039),.017,dark);
   shade(a,dir,[[0,.027],[.023,.027],[.029,.034],[.034,.046],[.047,.124],[.047,.132],[.044,.132],[.043,.124],[.027,.04],[0,.04]],black);
   rod(pt(.126),pt(.1315),.0438,'e6ddc8').userData.emitter=2;
  }
 }
 if(name===cornerDesk){
  for(const d of [.09,.57])box(.78,d,.732,1.156,.024,.033,black,.001);
  for(const u of [.22,1.34])box(u,.33,.732,.024,.48,.033,black,.001);
  box(.78,.09,.166,1.13,.015,.018,black);
  cord([[.236,.085,.156],[.213,.085,.205],[1.291,.085,.718]],.0032,black);
  cord([[1.323,.087,.156],[1.338,.087,.197],[.22,.087,.716]],.0032,black);
  // Tall leaning print. Its patterned front remains part of the desk group.
  const painting=box(1.337,.322,1.201,.023,.433,.836,'c7b398',.003);
  painting.rotation.z=.088;
  const face=place(new T.PlaneGeometry(.428,.831),cornerCoord([1.324,.322,1.202]),cornerPrint());
  face.rotation.set(0,Math.PI/2,.088,'ZXY');
  // Black swing arm and brass thumb screws.
  const foot=[1.334,.57,.798],joint=[1.334,.57,1.274],head=[.992,.36,1.434];
  box(1.334,.57,.79,.063,.058,.012,black,.003);
  rod(foot,joint,.008,black);
  // Local push button at the base of the articulated lamp, separate from the wall plate.
  const button=box(1.334,.605,.844,.026,.021,.042,black,.005);
  button.userData.lampButton=true;
  box(1.334,.618,.844,.016,.006,.027,'565657',.003);
  rod([1.334,.57,.797],[1.334,.57,.877],.012,black);
  rod([1.429,.628,1.23],head,.0075,black);
  rod([1.429,.628,1.23],[1.384,.6,1.251],.013,black);
  rod([1.334,.551,1.274],[1.334,.593,1.274],.022,brass);
  rod([1.334,.593,1.274],[1.334,.601,1.274],.008,dark);
  rod([.992,.36,1.434],[.992,.36,1.386],.012,brass);
  cord([[1.333,.579,.821],[1.34,.58,1.202],[1.334,.579,1.298],[1.128,.441,1.407],[1.005,.37,1.46],[.982,.359,1.442],[.992,.36,1.417]],.0026,'29282a');
  shade([.992,.36,1.405],[-.14,.058,-.988],[[0,0],[.022,0],[.022,.011],[.045,.02],[.062,.036],[.079,.059],[.085,.082],[.085,.09],[.081,.09],[.078,.074],[.067,.045],[.035,.022],[0,.019]],black);
  rod([.981,.364,1.332],[.98,.365,1.323],.079,white).userData.emitter=3;
  // Closed stationery box, a single bound sketchbook and pencils.
  box(1.14,.21,.831,.29,.18,.094,'343132',.007);
  box(1.14,.21,.886,.292,.182,.016,'242225',.003);
  box(.432,.459,.793,.292,.19,.015,'802532',.003,-.095);
  box(.426,.454,.803,.282,.182,.011,'ece4d5',.002,-.095);
  box(.434,.45,.812,.295,.191,.008,'973842',.002,-.095);
  rod([.322,.198,.785],[.322,.198,.891],.039,'697566',.036);
  rod([.322,.198,.89],[.322,.198,.893],.034,'333933');
  for(let i=0;i<5;i++){
   const top=.288+i*.018;
   rod([.322,.197,.835],[top,.2+.01*Math.sin(i),.945+i*.006],.004,i%2?'b68f54':'2d3131')
  }
 }
 if(name===cornerChair){
  const u=.76;
  for(const side of [-1,1]){
   for(const end of [-1,1])rod([u+side*.219,.865+end*.217,.008],[u+side*.19,.865+end*.181,.439],.012,black);
   rod([u+side*.191,1.043,.403],[u+side*.191,1.107,.914],.011,black)
  }
  box(u,.872,.416,.465,.435,.034,'242326',.011);
  box(u,.865,.46,.468,.45,.079,'cec6b8',.036);
  box(u,1.085,.785,.479,.069,.293,'2a2b2c',.034).rotation.x=-.14;
 }
 cornerMeshes.set(key,created);
}
