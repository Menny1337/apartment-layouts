// Walk-only fittings. A common frame points outward from each cistern.
// The two rooms share a bowl profile, with independent wall and hinge positions.
const basinsWC=[
 {name:'Separate WC bowl',lid:'lid_wc',label:'WC lid',flush:'flush_wc',x:2.035,z:-2.245,yaw:-Math.PI/2,wall:-.051,plate:.98},
 {name:'WC',lid:'lid_bath',label:'toilet lid',flush:'flush_bath',x:2.84,z:-2.375,yaw:0,wall:.003,plate:.985}
];
function fixtureFrame(group,x,y,z,yaw=0){
 const root=new T.Group();root.position.set(x,y,z);root.rotation.y=yaw;
 group.attach(root);return root
}
// Loft consecutive ceramic sections around an oval with a slightly squared back.
// Each row contains height, half-width, half-length and longitudinal centre.
function ceramicProfile(root,sections,color,kind=16){
 const {grid}=millwork(root);
 const obj=grid(64,sections.length-1,(u,v)=>{
  const [y,rx,rz,z=0]=sections[Math.round(v*(sections.length-1))];
  const t=u*2*Math.PI,a=Math.sin(t),b=Math.cos(t);
  const p=b<0?.81:.98;
  return [rx*Math.sign(a)*Math.abs(a)**p*(1-.038*b),y,z+rz*Math.sign(b)*Math.abs(b)**p]
 },color,kind);
 foamNormals(obj.geometry);
 return obj
}
function porcelainWC(root,unit){
 const {box,disc,place}=millwork(root);
 const white='f8f7f2',chrome='bfc1c3',z=unit.wall;
 const body=ceramicProfile(root,[
  [.105,.001,.001,.15],[.105,.09,.10,.14],[.11,.108,.126,.138],
  [.136,.12,.148,.143],[.19,.142,.194,.155],[.266,.169,.222,.177],
  [.327,.184,.237,.19],[.401,.19,.244,.195],[.422,.186,.24,.195],
  [.429,.178,.232,.195],[.43,.154,.197,.219],[.422,.14,.188,.219],
  [.406,.138,.185,.22],[.397,.143,.184,.219],[.385,.142,.179,.217],
  [.36,.135,.164,.211],[.323,.119,.145,.2],[.274,.091,.115,.182],
  [.244,.065,.087,.17],[.222,.061,.065,.155],[.202,.051,.05,.143],
  [.187,.03,.039,.137],[.182,.001,.001,.13]
 ],white);
 body.userData.trim=false;
 const mount=box(0,.272,z+.019,.266,.287,.046,white,.041,16);
 mount.userData.trim=false;
 // A water surface below the glaze with the darker throat beneath.
 ceramicProfile(root,[[.238,.067,.092,.166],[.236,.06,.082,.166],[.235,.001,.001,.166]],'9db2b4',19);
 const seat=ceramicProfile(root,[
  [.438,.155,.208,.215],[.438,.171,.217,.215],[.443,.178,.222,.215],
  [.452,.178,.221,.215],[.459,.17,.211,.215],[.461,.146,.178,.223],
  [.457,.129,.164,.223],[.45,.125,.161,.223],[.443,.125,.16,.223],
  [.438,.131,.17,.223],[.438,.155,.208,.215]
 ],'f6f4ec');
 seat.userData.trim=false;
 for(const sign of [-1,1]){
  for(const offset of [.11,.316])box(sign*.129,.434,offset,.024,.009,.036,'d7d5ce',.004);
  disc(.099*sign,.435,.012,.019,.017,chrome,'y',17);
  box(.099*sign,.451,.009,.021,.032,.026,'ededeb',.004,16);
  disc(.099*sign,.47,.006,.012,.047,chrome,'x',17);
  disc(.126*sign,.47,.006,.009,.01,'dddcd6','x')
 }
 // Satin backplate, recessed gaps and two unequal push buttons.
 const y=unit.plate;
 box(0,y,z+.005,.241,.157,.009,'4c5052',.004);
 box(0,y,z+.011,.238,.154,.008,'a9abae',.003,17);
 for(const [x,r] of [[-.04,.021],[.022,.029]]){
  disc(x,y,z+.015,r+.002,.002,'56595c');
  disc(x,y,z+.018,r,.005,'e6e7e7','z',17,r-.002);
  disc(x,y,z+.021,r-.004,.002,'c4c7c9','z',17)
 }
 // Ribbed toilet brush and stainless pedal bin.
 const side=unit.yaw?-.257:-.32;
 disc(side,.095,.114,.049,.183,'f4f1e9','y',16,.043);
 for(let i=0;i<16;i++)place(new T.TorusGeometry(.044+.00033*i,.0015,5,30),'e0dfdc',side,.017+i*.01,.114).rotation.x=Math.PI/2;
 disc(side,.187,.114,.037,.004,'bcbcb6','y');
 disc(side,.268,.114,.007,.183,'dddcd7','y');
 place(new T.SphereGeometry(1,16,12).scale(.015,.049,.015),'f2efe8',side,.361,.114,16);
 const bx=unit.yaw?.238:.334;
 disc(bx,.017,.127,.08,.024,'333538','y');
 disc(bx,.141,.127,.082,.238,'b1b0ac','y',17,.079);
 disc(bx,.264,.127,.084,.007,'383b3d','y');
 disc(bx,.274,.127,.084,.016,'e6e3da','y',16);
 box(bx,.031,.211,.066,.009,.044,chrome,.004,17)
}
function softClose(view,unit,finishFn,ownFn){
 const parts=new T.Group(),{disc,box}=millwork(parts);
 ceramicProfile(parts,[
  [.001,.001,.001,.214],[.001,.164,.206,.214],[.002,.176,.217,.214],
  [.008,.181,.221,.214],[.016,.18,.22,.214],[.022,.172,.213,.214],
  [.024,.14,.172,.214],[.026,.001,.001,.214]
 ],'f9f8f3');
 for(const sign of [-1,1]){
  box(.116*sign,-.003,.328,.018,.009,.033,'dad9d2',.004);
  box(.061*sign,.009,.038,.029,.019,.072,'f9f8f4',.009);
  disc(.062*sign,.003,.006,.012,.03,'e4e2df','x')
 }
 parts.updateMatrixWorld(true);
 const lid=bakeDynamicDoor(parts.children,0,0,finishFn,ownFn);
 const kinds=lid.geometry.attributes.finishInfo;
 for(let i=0;i<kinds.count;i++)kinds.setZ(i,16);
 const anchor=new T.Group();anchor.position.set(unit.x,.467,unit.z);anchor.rotation.y=unit.yaw;
 const pivot=new T.Group();pivot.add(lid);anchor.add(pivot);view.add(anchor);
 const hit=new T.Mesh(ownFn(new T.BoxGeometry(.332,.053,.395)),ownFn(new T.MeshBasicMaterial({transparent:true,opacity:0,colorWrite:false,depthWrite:false})));
 hit.position.set(0,.012,.21);pivot.add(hit);anchor.updateMatrixWorld(true);
 let progress=0;
 const item={
  id:unit.lid,label:unit.label,state:0,maxDist:2.8,meshes:[lid,hit],
  getTitle:()=>item.state?'Close '+unit.label:'Lift '+unit.label,
  toggle(){item.state=1-item.state;walkAudio.playToiletLid(!!item.state)},
  step(dt){
   const diff=item.state-progress;if(!diff)return false;
   progress+=Math.sign(diff)*Math.min(Math.abs(diff),dt*(item.state?1.84:1.12));
   pivot.rotation.x=-1.475*progress*progress*(3-2*progress);
   pivot.updateMatrixWorld(true);return true
  }
 };
 hit.userData.interactive=lid.userData.interactive=item;walkInteractives.push(item)
}
function detailWashrooms(source){
 const find=name=>source.getObjectByName(name);
 source.updateMatrixWorld(true);
 for(const unit of basinsWC){
  const group=find(unit.name);if(!group)continue;
  const body=group.children.find(o=>o.material.name===(unit.yaw?'a6a29e':'b7b1a8'));
  if(!body)continue;
  group.clear();group.add(body);
  porcelainWC(fixtureFrame(group,unit.x,0,unit.z,unit.yaw),unit);
 }
 wetWalls(source);powderRoom(source);
 if(find('Glass shower'))showerHardware(find('Glass shower'));
 if(find('Vanity'))vanityFittings(find('Vanity'));
 if(find('Window / Bathroom glazing'))louverWindow(find('Window / Bathroom glazing'));
 if(model===existing&&find('Bathroom washer'))laundryCounter(find('Bathroom washer'));
}

// A 1.2 metre repeat with fine relief changing direction in narrow courses.
function washTile(ribbed){
 return printedFinish(768,768,(g,w,h)=>{
  const image=g.createImageData(w,h),p=image.data;
  let seed=1203;
  const random=()=>((seed=Math.imul(16807,seed)>>>0)/4294967296);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const n=(j*w+i)*4,band=Math.floor(j/64),s=band%2?1:-1;
   const grain=2.6*Math.sin(i*.056+j*.09+Math.sin(i*.057)*1.1)+1.3*Math.sin(j*.57+i*.11);
   const stone=3*Math.cos(i*.032-j*.073+3*Math.sin(j*.03))+grain+(random()-.5)*13;
   const flute=ribbed?9*Math.cos((i+s*(j%64)*.52)*Math.PI/2.5)+4*Math.sin(band*17):0;
   const grout=(i%384===0||j%192===0)?28:0;
   const value=(ribbed?157:153)+stone+flute+grout;
   p[n]=value;p[n+1]=value+.4;p[n+2]=value+2;p[n+3]=255
  }
  g.putImageData(image,0,0)
 })
}
function wetWalls(source){
 const woven=washTile(true),stone=washTile(false);
 for(const name of ['Bathroom tile','WC tile']){
  const group=source.getObjectByName(name);if(!group)continue;
  if(name==='Bathroom tile'&&model!==existing){
   group.clear();
   bathDetails(group,name,true,0,0);
   group.updateMatrixWorld(true)
  }
  for(const part of group.children){
   if(part.material!==materials.bathTile)continue;
   const p=part.getWorldPosition(new T.Vector3());
   part.material=(name==='WC tile'?p.x<2:p.z>-.1||p.x<2.35)?woven:stone;
   part.userData.fabricKind=18
  }
 }
 for(const unit of basinsWC){
  const group=source.getObjectByName(unit.name);if(!group)continue;
  const root=fixtureFrame(group,unit.x,0,unit.z,unit.yaw),{box,place}=millwork(root);
  const width=unit.yaw?.763:.898,height=unit.yaw?1.14:1.17,depth=unit.yaw?.14:.22;
  const front=place(new T.PlaneGeometry(width,height),stone,0,height/2,unit.wall+.0007,18);
  const uv=front.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*width/1.2,uv.getY(i)*height/1.2);
  box(0,height+.004,unit.wall-depth/2,width,.01,depth+.009,stone,.003,18);
  box(0,height-.004,unit.wall+.003,width,.009,.006,'d1cbc1',.002)
 }
}
function powderRoom(source){
 const cabinet=source.getObjectByName('WC cabinet');
 if(!cabinet)return;
 cabinet.clear();
 const root=fixtureFrame(cabinet,2.086,0,-2.235,-Math.PI/2),{box,disc,cord,place,grid}=millwork(root);
 const veneer=printedFinish(512,512,(g,w,h)=>{
  for(let i=0;i<w;i++){
   const tint=3*Math.sin(i*.085)+3*Math.sin(i*.214)+3*Math.sin(i*1.55);
   g.fillStyle='rgb('+(210+tint)+','+(195+tint)+','+(164+tint)+')';g.fillRect(i,0,1,h);
   g.strokeStyle=i%3?'#8f6a4118':'#fff9de38';g.beginPath();g.moveTo(i,0);
   g.quadraticCurveTo(i+Math.sin(i*.018)*11,h*.6,i,h);g.stroke()
  }
 });
 box(0,1.792,.011,.621,.67,.296,'bba882',.005).userData.fine=false;
 box(0,1.793,.161,.61,.664,.004,'453c2d');
 for(const s of [-1,1]){
  box(s*.155,1.794,.169,.307,.665,.024,veneer,.003,1);
  const x=s*.031;
  cord([[x,1.538,.181],[x,1.542,.202],[x,1.591,.208],[x,1.632,.203],[x,1.64,.181]],.006,'282626');
  for(const y of [1.538,1.64])disc(x,y,.184,.008,.008,'29282a')
 }
 box(0,1.293,-.124,.614,.305,.017,'888581',.002,18);
 box(0,1.144,-.059,.622,.015,.155,'bcb4a7',.004,16);
 // Three small metal pots, purple foliage in the middle and a reed diffuser.
 for(let i=0;i<3;i++){
  const x=[-.238,-.056,.22][i];
  disc(x,1.192,-.062,.038,.081,'a7a6a5','y',17,.029);
  disc(x,1.234,-.062,.034,.004,'443630','y');
  for(let j=0;j<12;j++){
   const a=j*2.4+i,high=.055+j*.008;
   const base=[x,1.23,-.06],tip=[x+.032*Math.sin(a),1.23+high,-.06+.027*Math.cos(a)];
   cord([base,tip],.0016,'4c4b35');
   const leaf=(u,v)=>{
    const edge=(2*u-1)*.021*Math.sin(v*Math.PI)**.75;
    return [edge,.033*v+.017*Math.sin(v*Math.PI)+.32*Math.abs(edge),.06*v]
   };
   for(const side of [false,true]){
    const blade=grid(4,7,leaf,(i===1?['644856','8e536a','624150']:['52613e','394634','78855a'])[j%3],4,side);
    blade.position.set(...tip);blade.rotation.y=a
   }
  }
 }
 disc(.067,1.187,-.056,.019,.071,'bbaa83','y',8,.032);
 disc(.067,1.23,-.056,.012,.023,'d6ccad','y',17);
 for(let j=-3;j<=3;j++)cord([[.067,1.222,-.056],[.067+.023*j,1.409-.004*j*j,-.049+.037*Math.cos(j*4)]],.0023,'e2d4b4');
 const vent=source.getObjectByName('WC grille');
 if(vent){
  vent.clear();
  box(0,2.34,-.143,.466,.359,.013,'64675f');
  for(let i=0;i<5;i++){
   box(0,2.198+i*.071,-.115,.435,.063,.008,'a7afa2',.002,8).rotation.x=-.47;
   box(0,2.172+i*.071,-.101,.443,.007,.01,'dfded9',.002)
  }
  for(const s of [-1,1]){
   box(s*.232,2.34,-.111,.025,.392,.061,'f6f4ed',.002);
   box(0,2.34+.186*s,-.111,.454,.019,.061,'eeede7',.002)
  }
 }
 disc(.377,.652,.658,.026,.018,'a6a6a4','x',17);
 cord([[.374,.652,.658],[.308,.652,.658],[.306,.652,.685],[.306,.652,.8]],.006,'b5b6b6',17);
 const paper=place(new T.LatheGeometry([[.018,-.05],[.053,-.05],[.053,.05],[.018,.05],[.018,-.05]].map(v=>new T.Vector2(...v)),36),'f7efeb',.306,.652,.739,2);
 paper.rotation.x=Math.PI/2;
 disc(.306,.652,.739,.0178,.099,'86705f');
 box(.255,.603,.739,.002,.106,.098,'f7f3eb',.001,2).rotation.z=-.082
}

// The bathroom camera looks toward -Z. Construct the single-piece vanity
// top as a continuous loft so its rounded lip meets the basin without seams.
function vanityFittings(group){
 const mirror=group.children.find(m=>m.material.name==='abc1c7');
 if(!mirror)return;
 const block=group.children.find(m=>m.material.name==='5a5651'&&!m.userData.fine);
 // Door, wall and lighting details remain in the survey frame.
 for(const m of [...group.children]){
  const pt=m.getWorldPosition(new T.Vector3());
  if(m===mirror||m===block||pt.y>1.92||pt.x<1.94)continue;
  group.remove(m)
 }
 const root=fixtureFrame(group,2.57,0,-.27);
 const {box,disc,place,cord,grid}=millwork(root),silver='c2c4c6',white='f8f8f2';
 const rings=[
  [.828,1.276,.527,.01,0],[.831,1.288,.537,.013,0],[.841,1.29,.54,.014,0],
  [.877,1.29,.54,.014,0],[.884,1.284,.534,.013,0],[.885,1.269,.523,.011,0],
  [.885,.765,.329,.039,-.047],[.884,.746,.31,.032,-.051],
  [.879,.736,.3,.029,-.053],[.864,.726,.29,.026,-.055],
  [.8,.703,.263,.031,-.055],[.788,.693,.25,.034,-.055],
  [.78,.674,.238,.036,-.055],[.775,.638,.22,.047,-.055],
  [.768,.167,.142,.048,-.055],[.766,.05,.05,.021,-.055],[.766,.001,.001,.0004,-.055]
 ].map(([y,w,h,r,offset])=>weltLoop(w,h,r,(x,z)=>[x,y,z+offset]));
 const n=rings[0].length;
 const sink=grid(n,rings.length-1,(u,v)=>rings[Math.round(v*(rings.length-1))][Math.round(u*n)%n],white,16,true);
 foamNormals(sink.geometry);sink.userData.trim=false;
 const dark=printedFinish(512,256,(g,w,h)=>{
  g.fillStyle='#4c4846';g.fillRect(0,0,w,h);
  for(let i=0;i<480;i++){
   const t=.5+.5*Math.sin(i*1317.8);
   g.strokeStyle=i%3?'rgba(172,155,149,.105)':'rgba(28,22,23,.18)';
   g.beginPath();g.moveTo(0,t*h);g.bezierCurveTo(121,t*h+8*Math.cos(i),240,t*h-18*Math.sin(i),w,t*h+2);g.stroke()
  }
 });
 if(block)block.material=dark;
 for(let side of [-1,1]){
  box(.611*side,.53,.003,.028,.598,.521,dark,.004);
  box(0,.53+side*.149,-.253,1.202,.291,.024,dark,.004);
  box(0,.644+side*.15,-.283,.46,.014,.032,'c4c5c1',.004,17);
  box(0,.64+side*.15,-.271,.46,.02,.007,'8e8c86',.001,17)
 }
 box(0,.53,-.258,1.211,.012,.005,'262423');
 disc(0,.769,-.055,.033,.003,'5e6063','y');
 disc(0,.772,-.055,.026,.006,silver,'y',17);
 disc(0,.84,.08,.011,.013,silver,'z',17);
 disc(0,.84,.073,.007,.003,'343638');
 disc(0,.892,.16,.033,.012,silver,'y',17);
 disc(0,.968,.16,.023,.151,'a9afb3','y',17);
 disc(0,1.046,.16,.024,.008,'484a4c','y');
 disc(0,1.063,.16,.024,.025,silver,'y',17);
 box(0,1.048,.091,.034,.021,.15,silver,.006,17);
 disc(0,1.037,.015,.013,.012,'8d8f92','y',17);
 box(0,1.078,.114,.025,.009,.12,'cfcecc',.004,17).rotation.x=.048;
 // Counter mirror on a curved polished stand and hand soap.
 disc(.525,.9,.076,.072,.018,silver,'y',17);
 disc(.525,1.011,.076,.006,.214,silver,'y',17);
 const mirrorFace=new T.Group();root.add(mirrorFace);mirrorFace.position.set(.525,1.186,.076);
 mirrorFace.rotation.set(-.21,-.33,0);
 const face=millwork(mirrorFace);
 face.disc(0,0,0,.104,.017,'a4afb4','z',17);
 face.place(new T.TorusGeometry(.101,.005,8,48),silver,0,0,-.011,17);
 disc(.337,.945,.136,.035,.118,'e9dcb1','y',8,.04);
 disc(.337,1.011,.136,.017,.019,'a5a5a3','y',17);
 disc(.337,1.03,.136,.007,.027,'5a5651','y');
 box(.324,1.044,.13,.046,.008,.009,'302e2e',.002);
 disc(-.369,.946,.105,.036,.119,'c9d8d7','y',8);
 disc(-.369,1.01,.105,.018,.013,'20242a','y');
 disc(-.369,1.026,.105,.007,.027,'272928','y');
 box(-.35,1.043,.103,.057,.009,.011,'20242a',.003);
 // Thick charcoal bath mat in front of the vanity.
 const matTop=box(-.082,.016,-.702,1.11,.02,.531,'242226',.009,6);
 const hem=weltLoop(1.083,.51,.036,(x,z)=>[x-.082,.026,z-.702]);
 cord(hem,.0029,'3d393d',6,true);
 // A folded powder-blue hand towel.
 for(let j=0;j<3;j++)box(.455,.896+j*.018,-.135,.162,.02,.14,j===2?'b8cad3':'a5b8c6',.009,6).rotation.y=-.12
}
function louverWindow(group){
 const root=fixtureFrame(group,4.58,1.71,-1.30,-Math.PI/2);
 const {box}=millwork(root);
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.6095;
  for(let j=0;j<24;j++){
   const closed=i<1||i===2&&j<11;
   box(x,(j-11.5)*.067,-.072,.572,.009,.069,'d6d8d6',.002,10).rotation.x=closed?1.25:.43
  }
  for(const sign of [-1,1]){
   box(x+sign*.288,0,-.068,.015,1.64,.051,'eeefe8',.002);
   box(x+sign*.268,-.11,.046,.016,.124,.008,'c6c9c6',.002);
   box(x+sign*.268,-.14,.055,.011,.066,.012,'e7e6e1',.003)
  }
 }
}
function laundryCounter(group){
 const root=fixtureFrame(group,4.126,.962,-.38);
 const {box,disc,cord,place}=millwork(root);
 box(-.331,-.31,.005,.003,.008,.669,'222328');
 box(-.335,-.237,.005,.009,.016,.394,'a1a09e',.003,17);
 // Pair of folded cotton towels and a fitted wood tray.
 for(const sign of [-1,1]){
  box(.034+sign*.158,.018,.177,.01,.032,.174,'947050',.002);
  box(.034,.018,.177+sign*.082,.307,.032,.01,'a6805e',.002)
 }
 box(.034,.005,.177,.31,.009,.168,'846449',.002);
 for(let i=0;i<3;i++){
  const x=-.063+.096*i,h=[.146,.21,.115][i],y=.009;
  disc(x,y+h*.46,.175,.034,h*.92,['414c42','c3ad8b','f4eee4'][i],'y',8);
  disc(x,y+h*.96,.175,.017,h*.09,'b7aa96','y',8,.034);
  disc(x,y+h+.015,.175,.018,.032,'323239','y',8);
  disc(x,y+h*.42,.175,.0346,h*.37,'eee9dc','y');
  disc(x,y+h*.32,.175,.035,.004,'918469','y')
 }
 for(let i=0;i<2;i++){
  const c=i?'ede7dc':'849692',y=.036+i*.069;
  box(.034,y,-.115,.308,.071,.238,c,.021,6);
  for(let j=0;j<2;j++)box(-.116,y,-.04+j*.009,.009,.053,.004,'cec8b9',.002,6)
 }
 box(-.312,.325,.347,.094,.094,.019,'f9f8f3',.004);

}

// Keep the original door mesh for its hinge and touch target, and fasten
// the edge seals to the same pivot. Fixed panels never follow the door.
function showerHardware(group){
 const survey=group.children.filter(o=>o.isMesh&&!o.userData.fine);
 const panes=survey.filter(o=>o.material.transparent),tray=survey[0];
 if(!tray||panes.length!==2)return;
 group.clear();group.add(tray,...panes);
 const root=fixtureFrame(group,0,0,0);
 const {box,disc,cord,place,grid}=millwork(root),nickel='adafb3',seal='95aba9';
 box(4.241,1.015,-1.69,.465,1.98,.011,'b8ddeb').userData.trim=false;
 for(const x of [3.36,4.008,4.47])box(x,1.014,-1.69,.009,1.974,.012,seal,.002);
 for(const y of [.035,1.999]){
  box(3.36,y,-2.137,.013,.011,.9,seal,.002);
  box(4.241,y,-1.69,.461,.012,.012,seal,.002)
 }
 for(const y of [.462,1.677]){
  box(3.36,y,-1.732,.027,.083,.082,nickel,.006,17);
  disc(3.359,y,-1.687,.011,.081,'949ca0','y',17);
  disc(3.344,y,-1.741,.006,.004,'606466','x',17)
 }
 cord([[3.36,1.99,-1.99],[3.618,1.99,-2.565]],.01,nickel,17);
 // Stainless stabilizer, deflector and drain grate.
 disc(3.623,1.99,-2.563,.023,.025,nickel,'z',17);
 disc(3.92,.028,-2.12,.063,.004,'615f59','y');
 disc(3.92,.031,-2.12,.058,.003,nickel,'y',17);
 for(let i=-4;i<=4;i++)box(3.92,.033,-2.12+i*.011,.093*Math.sqrt(1-(i/5)**2),.002,.004,'444646',.001);
 for(const s of [-1,1])box(3.92+s*.277,.026,-2.144,.002,.001,.904,'a8a5a1');
 // Round perforated rain head and articulated supply arm.
 disc(3.94,2.18,-2.564,.039,.031,nickel,'z',17);
 cord([[3.94,2.18,-2.566],[3.94,2.18,-2.29],[3.94,2.174,-2.244],[3.94,2.147,-2.24]],.013,nickel,17,false,12);
 disc(3.94,2.15,-2.24,.147,.019,nickel,'y',17);
 disc(3.94,2.138,-2.24,.143,.009,'292b2d','y');
 for(const jet of showerJets())disc(jet.x,2.132,jet.z,.0034,.005,'8a8d8d','y');
 disc(3.8,1.082,-2.565,.075,.021,nickel,'z',17);
 disc(3.8,1.082,-2.533,.037,.057,'81858a','z',17);
 disc(3.8,1.082,-2.487,.03,.041,nickel,'z',17);
 cord([[3.8,1.082,-2.47],[3.804,1.045,-2.45],[3.808,.988,-2.448]],.009,nickel,17);
 for(const s of [-1,1])disc(3.8+s*.017,1.105,-2.465,.003,.003,s<0?'bf4737':'448fc3');
 box(4.219,1.263,-2.539,.04,.06,.08,nickel,.005,17);
 const wand=new T.Group();root.add(wand);wand.position.set(4.219,1.287,-2.477);wand.rotation.x=.3;
 const tool=millwork(wand);
 tool.disc(0,0,0,.016,.179,'70767b','y',17);
 tool.disc(0,.115,0,.053,.026,nickel,'z',17);
 tool.disc(0,.115,.015,.047,.006,'242525');
 for(let i=0;i<16;i++)tool.disc(.034*Math.sin(i*.393),.115+.034*Math.cos(i*.393),.02,.002,.005,'848786');
 cord([[3.8,1.052,-2.527],[3.819,.762,-2.486],[3.946,.55,-2.468],[4.108,.582,-2.476],[4.198,.855,-2.522],[4.219,1.21,-2.502]],.008,nickel,17);
 // Pair of hanging wire baskets and retaining hooks.
 for(const z of [2.142,2.408])cord([[3.413,1.342,-z],[3.412,1.935,-z],[3.403,2.015,-z],[3.347,2.015,-z],[3.34,1.947,-z]],.004,'f4f0e6',16);
 for(const y of [1.313,1.671]){
  for(let i=0;i<10;i++)disc(3.441,y,-2.153-i*.027,.0028,.126,'e9e6df','x');
  for(const dy of [.001,.044,.067])cord([[3.383,y+dy,-2.141],[3.489,y+dy,-2.141],[3.498,y+dy,-2.164],[3.498,y+dy,-2.393],[3.483,y+dy,-2.41],[3.383,y+dy,-2.41]],.0032,'eeeae4');
  for(const z of [2.155,2.392])disc(3.498,y+.033,-z,.003,.071,'f9f6f2','y');
  for(let j=0;j<3;j++){
   const z=2.192+j*.081,h=.143+.049*Math.cos(j*4+y*17);
   disc(3.443,y+.005+h/2,-z,.032,h,j===2?'b79a5f':'edece4','y',8);
   disc(3.443,y+h+.019,-z,.026,.029,(y>1.5?['4b9340','f9faf6','958dc1']:['143774','f4da99','ebd6ac'])[j],'y');
   disc(3.443,y+h*.5,-z,.0324,h*.31,j===0?'609272':'c6b593','y')
  }
 }
 box(3.834,1.585,-2.505,.371,.012,.131,nickel,.003,17);
 disc(3.825,1.629,-2.485,.031,.184,'813596','x',8);
 disc(3.928,1.629,-2.485,.025,.026,'ebe5cf','x')
}
function doorTrims(hinge,finishFn,ownFn){
 const pieces=new T.Group(),{box,disc}=millwork(pieces);
 for(const y of [.462,1.677])box(.048,y,0,.077,.083,.026,'bdbfc0',.005);
 for(const x of [.012,.634])box(x,1.014,0,.007,1.973,.016,'b8d2ce',.002);
 for(const y of [.034,1.999])box(.321,y,0,.624,.009,.015,'a3bcba',.002);
 for(const s of [-1,1]){
  disc(.56,1.02,s*.009,.027,.006,'7c8087');
  disc(.56,1.02,s*.034,.025,.012,'b4babc')
 }
 pieces.updateMatrixWorld(true);
 const mesh=bakeDynamicDoor(pieces.children,0,0,finishFn,ownFn);
 hinge.add(mesh)
}

function showerJets(){
 const jets=[];
 for(let ring=1;ring<=5;ring++)for(let i=0;i<ring*6;i++){
  const a=Math.PI*2*i/(6*ring)+ring*.3;
  jets.push({x:3.94+.024*ring*Math.cos(a),z:-2.24-.024*ring*Math.sin(a)})
 }
 return jets
}
