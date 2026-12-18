// Bathroom return in Walk. Metres in the same apartment coordinates as the
// two existing partition planes. Photo-based fixture sizes, not survey data.
const heaterLevel={value:0};
const radiant={x:2.018,y:2.196,z:-1.619,angle:.49,cordX:2.268,cordZ:-1.635,top:2.101};

function bathroomReturn(source){
 const vent=source.getObjectByName('Bathroom transom vent');
 const wall=source.getObjectByName('WC return 30');
 if(vent&&wall)insetVent(vent,wall);
 const tiles=source.getObjectByName('Bathroom tile');
 if(tiles)partitionTile(tiles);
 const casing=source.getObjectByName('Bath casing Bathroom entry');
 if(casing&&model===existing){
  for(const m of [...casing.children])if(m.userData.simpleHeater)casing.remove(m);
  radiantHeater(casing);
  doorFanlight(casing)
 }
}

function insetVent(vent,wall){
 // Cut a reveal into the 120 mm return. Retain a back skin on the WC side
 // behind its own grille. The four thick glass blades sit within the reveal.
 const face=wall.children.find(m=>m.isMesh&&m.position.y>1);
 if(!face)return;
 vent.clear();wall.remove(face);
 const center=2.276,cy=2.362,w=.54,h=.415;
 const root=fixtureFrame(vent,2.35,cy,-center,Math.PI/2);
 const {box,disc,place}=millwork(root);
 const plaster=face.material;
 function fill(x0,x1,y0,y1){
  const m=box((x0+x1)/2-center,(y0+y1)/2-cy,-.06,x1-x0,y1-y0,.12,plaster);
  m.userData.fine=false
 }
 const low=cy-h/2,high=cy+h/2,L=center-w/2,R=center+w/2;
 fill(1.71,2.60,0,low);fill(1.71,2.60,high,2.6);
 fill(1.71,L,low,high);fill(R,2.60,low,high);
 box(0,0,-.117,w,h,.006,plaster);
 const cavity=printedFinish(128,192,(g,W,H)=>{
  const dark=g.createLinearGradient(0,0,W,H);
  dark.addColorStop(0,'#525753');dark.addColorStop(.47,'#374140');
  dark.addColorStop(.92,'#606960');dark.addColorStop(1,'#4a514b');
  g.fillStyle=dark;g.fillRect(0,0,W,H)
 });
 place(new T.PlaneGeometry(w,h),cavity,0,0,-.112);
 // Powder-coated perimeter frame, inset liner, mitres and pivot channels.
 for(const s of [-1,1]){
  box(0,s*(h/2-.005),-.044,w,.012,.115,'dedfd9',.0018,14);
  box(s*(w/2-.006),0,-.044,.013,h-.019,.114,'dbdcd5',.001,14);
  box(s*(w/2+.004),0,.006,.031,h+.042,.016,'f6f6ef',.0016,14);
  box(0,s*(h/2+.004),.006,w-.023,.031,.016,'f6f6ef',.0016,14);
  box(s*(w/2-.016),0,-.073,.009,h-.02,.04,'8e938c',.001,9);
  for(const t of [-1,1]){
   box(s*(w/2+.004),t*(h/2+.004),.0142,.00065,.042,.0004,'c2c2b9').rotation.z=-t*s*.786;
   disc(s*(w/2+.004),t*(h/2-.021),.0143,.0021,.0008,'b2b5ac','z',9)
  }
 }
 for(let j=0;j<4;j++){
  const y=-.15+j*.098;
  // The green edge catches light even when the smoked face is in shadow.
  const blade=new T.Group();root.add(blade);
  blade.position.set(0,y,-.046);blade.rotation.x=.345;
  const b=millwork(blade);
  b.box(0,0,0,w-.057,.006,.108,'677260',.0014,25);
  b.box(0,0,.0525,w-.057,.0058,.0016,'465341',.0006,25);
  b.box(0,.0027,.0528,w-.057,.0013,.002,'b1b8aa',0,9);
  for(const s of [-1,1]){
   b.box(s*(w/2-.026),-.003,0,.019,.009,.107,'d7d9cf',.001,9);
   b.box(s*(w/2-.026),0,.05,.02,.012,.012,'e2e4da',.001,9);
   b.disc(s*(w/2-.022),0,-.022,.011,.022,'888f87','x',9)
  }
 }
}

function partitionTile(group){
 const root=fixtureFrame(group,0,0,0),{box,disc}=millwork(root);
 for(const part of group.children){
  if(!part.isMesh||part.userData.fabricKind!==18)continue;
  const p=part.getWorldPosition(new T.Vector3());
  const heaterFace=Math.abs(p.z+1.705)<.004;
  const returnFace=Math.abs(p.x-2.354)<.004;
  if(!heaterFace&&!returnFace)continue;
  part.userData.fabricKind=heaterFace?23:24;
  part.material=heaterFace?mat('898581'):rakeCeramic();
  if(returnFace){
   // The original plane also appears in the layout editor.
   part.geometry=own(part.geometry.clone());
   const {position,uv}=part.geometry.attributes;
   for(let i=0;i<position.count;i++)uv.setXY(i,(position.getX(i)+.44)/.6,1-(1.02-position.getY(i))/.6)
  }
 }
 // Satin extruded trim on the corner. No white gap between the two fields.
 box(2.35,1.019,-1.709,.012,2.038,.012,'bfbcb4',.003,9);
 disc(2.353,1.02,-1.705,.0045,2.04,'dad6ca','y',9);
 box(1.725,2.038,-1.707,1.25,.004,.007,'c2baad',.001);
 box(2.352,2.038,-2.148,.006,.004,.877,'a6a5a0',.001)
}

function doorFanlight(casing){
 const root=fixtureFrame(casing,1.11,2.257,-1.01,Math.PI/2);
 const {box,disc}=millwork(root);
 box(0,0,-.001,.563,.264,.006,'707372',.002,25);
 for(const s of [-1,1]){
  box(0,s*.139,.007,.582,.028,.023,'ecebe5',.002,14);
  box(s*.274,0,.007,.029,.255,.022,'ecebe5',.002,14);
  box(0,s*.127,.004,.527,.006,.009,'c6c6bf',.001);
  box(s*.261,0,.004,.005,.255,.01,'bfbfb7');
  disc(.306,s*.099,.016,.005,.043,'c1bfb5','y',9)
 }
 box(.277,.001,.021,.012,.065,.02,'d5d4c9',.003,9)
}

function radiantHeater(casing){
 const {x,y,z,angle,cordX,cordZ,top}=radiant;
 const base=fixtureFrame(casing,x,y,z),mount=millwork(base);
 for(const s of [-1,1]){
  mount.box(s*.189,0,-.085,.046,.131,.011,'8e8a80',.005,28);
  mount.box(s*.189,-.006,-.058,.031,.076,.061,'aaa698',.006,28);
  mount.disc(s*.189,-.006,-.032,.035,.037,'8b887c','x',28)
 }
 const body=new T.Group();base.add(body);body.rotation.x=angle;
 const {box,disc,place,grid}=millwork(body),silver='9a978f',rim='c9b999';
 // Folded housing and bright reflector, tipped toward the floor. The
 // grille bows out from both long rails and follows the end cheek profile.
 box(0,0,-.015,.561,.193,.063,'999b98',.018,28);
 const bow=t=>.037+.027*(1.-t*t);
 for(const s of [-1,1]){
  box(0,s*.091,.025,.541,.019,.038,silver,.004,28);
  box(0,s*.087,.045,.538,.004,.006,rim,.001,28);
  // Rounded end profiles meet the curved front and the return lip.
  box(s*.274,0,.002,.042,.196,.093,'8c8e88',.016,28);
  const shell=(u,v)=>{
   const t=2*v-1;
   return [s*(.27+.026*u),t*.096,.046+.025*(1.-t*t)-.008*u*u]
  };
  grid(8,26,shell,'999a94',28,s<0);
  grid(1,26,(u,v)=>[s*.296,(2*v-1)*.096,-.031+u*(shell(1,v)[2]+.031)],'8a8e89',28,s>0);
  for(const end of [-1,1])box(s*.282,end*.094,.004,.026,.006,.079,'9c9e95',.002,28);
  grid(4,24,(u,v)=>{const p=shell(.10*u,v);p[2]+=.001;return p},rim,28,s<0);
  for(const h of [-.068,.068]){
   disc(s*.297,h,0,.004,.002,'827f75','x',28);
   box(s*.2984,h,0,.0009,.001,.005,'514f49').rotation.x=.5
  }
 }
 // Shallow parabolic channels behind each quartz tube.
 for(const s of [-1,1]){
  grid(1,24,(u,v)=>[(u-.5)*.463-.013,.042*s+.081*(v-.5),.018+.021*(2*v-1)**2],'958877',27);
  for(const end of [-1,1]){
   disc(end*.219-.013,s*.043,.036,.013,.022,'dad4be','x',28)
  }
  disc(-.013,s*.043,.037,.009,.426,'55524a','x',26);
  disc(-.013,s*.043,.037,.0076,.431,'5f5954','x',26);
 }
 // Narrow, individually curved bars, rolled edges and centre brace.
 for(let i=0;i<=38;i++){
  grid(6,12,(u,v)=>{
   const t=v*2-1,a=u*Math.PI*2;
   return [-.24+.0119*i+.00143*Math.sin(a),t*.085,bow(t)+.00143*Math.cos(a)]
  },'b2aca0',29)
 }
 for(const t of [-.91,-.15,.15,.91])disc(-.014,.084*t,bow(t)+.001,.0019,.464,'b8b3a9','x',29);
 box(-.014,0,.061,.46,.009,.006,'a6a69c',.002,29);
 // Curved switch fascia, ceramic end caps and a mechanical indicator.
 for(const [pos,width] of [[-.251,.019],[.245,.055]]){
  grid(2,22,(u,v)=>[pos+(u-.5)*width,(v-.5)*.176,bow(v*2-1)+.002],silver,28);
  for(const side of [-1,1]){
   grid(1,24,(u,v)=>[pos+width/2*side,(v-.5)*.176,.005+u*(bow(v*2-1)-.003)],rim,28,side>0)
  }
 }
 const badge=printedFinish(192,384,(g,w,h)=>{
  g.fillStyle='#b9b6ae';g.fillRect(0,0,w,h);
  g.fillStyle='#943f2e';g.strokeStyle='#943f2e';g.lineWidth=6;
  g.beginPath();g.arc(96,60,25,.48,Math.PI*1.93);g.stroke();
  for(const t of [-1,0,1]){
   const x=96+9*t;g.beginPath();g.moveTo(x,75);g.bezierCurveTo(x-10,65,x+9,59,x,46);g.stroke()
  }
  g.textAlign='center';g.font='bold 18px sans-serif';g.fillText('QUARTZ',96,306);
  g.font='12px sans-serif';g.fillText('1  •  0',96,268)
 });
 grid(1,28,(u,v)=>[.245+(u-.5)*.05,(v-.5)*.165,bow((v-.5)*1.875)+.0026],badge,28);
 disc(.245,0,.068,.011,.004,'7a776d','z',28);
 disc(.245,0,.071,.0076,.003,'58423a','z',28);
 for(let i=0;i<19;i++)box(-.228+i*.024,-.1006,.019,.014,.0014,.004,'454443',.0006);
 mount.disc(cordX-x,top-y,cordZ-z,.006,.016,'e0d1b6','y',28)
}

// Keep the pull cord and the heat response independent of the static scene.
// Both the front grille and the cord are tap targets on small screens.
function heaterControl(view,ownFn){
 const {x,y,z,angle,cordX,cordZ,top}=radiant;
 const pull=new T.Group();pull.position.set(cordX,top,cordZ);view.add(pull);
 const invisible=ownFn(new T.MeshBasicMaterial({transparent:true,colorWrite:false,depthWrite:false,opacity:0}));
 const hit=new T.Mesh(ownFn(new T.BoxGeometry(.606,.22,.156)),invisible);
 hit.position.set(x,y,z+.008);hit.rotation.x=angle;view.add(hit);
 const handle=new T.Mesh(ownFn(new T.BoxGeometry(.079,.733,.074)),invisible);
 handle.position.y=-.381;pull.add(handle);
 const cotton=ownFn(new T.MeshBasicMaterial({color:0xe3d7bf}));
 const string=new T.Mesh(ownFn(new T.CylinderGeometry(.00148,.00164,.687,9)),cotton);
 string.position.y=-.3435;pull.add(string);
 const knot=new T.Mesh(ownFn(new T.SphereGeometry(.0047,12,8)),cotton);
 knot.position.set(0,-.687,0);knot.scale.y=1.63;pull.add(knot);
 const loop=new T.Mesh(ownFn(new T.TorusGeometry(.007,.00145,6,16)),cotton);
 loop.scale.x=.5;loop.position.set(-.003,-.697,.002);pull.add(loop);
 pull.updateMatrixWorld(true);hit.updateMatrixWorld(true);
 let age=9;
 const heatItem={
  id:'bath_heater',label:'bathroom heater',state:0,maxDist:3.8,meshes:[hit,handle],
  getTitle:()=>heatItem.state?'Turn off wall heater':'Turn on wall heater',
  toggle(){
   heatItem.state=1-heatItem.state;age=0;
   walkAudio.playSwitch(!!heatItem.state)
  },
  step(dt){
   if(age>1.75&&heaterLevel.value===heatItem.state)return false;
   age+=dt;
   const on=heatItem.state;
   heaterLevel.value=T.MathUtils.damp(heaterLevel.value,on,on?4.7:3.15,dt);
   if(Math.abs(heaterLevel.value-on)<.002)heaterLevel.value=on;
   pull.scale.y=1+.047*Math.sin(Math.min(1,age/.245)*Math.PI);
   pull.rotation.z=.058*Math.sin(age*11)*Math.exp(-age*2.4);
   pull.rotation.x=.046*Math.sin(age*9)*Math.exp(-age*2.8);
   if(age>1.75)pull.rotation.set(0,0,0);
   pull.updateMatrixWorld(true);
   return true
  }
 };
 hit.userData.interactive=handle.userData.interactive=heatItem;
 walkInteractives.push(heatItem)
}

// Metric wall pattern. Each 30 cm course has five narrow, alternately
// raked bands. Use mipmapped pigment so the striations survive oblique views.
function rakeCeramic(){
 return printedFinish(1024,1024,(g,w,h)=>{
  const image=g.createImageData(w,h),pixels=image.data;
  let seed=7241;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let b=0;b<10;b++){
   const dir=b%2?1:-1;
   const stripes=new Float32Array(w);
   for(let k=0;k<w;k++){
    const pitch=5+Math.floor(rand()*13),contrast=rand();
    const a=(rand()-.5)*17;
    for(let t=0;t<pitch&&k+t<w;t++){
     stripes[k+t]=a+(t===0?-25:t<3?16+contrast*46:t===3?9:t>pitch-3?-9:0)
    }
    k+=pitch-1
   }
   const j0=Math.round(b*h/10),j1=Math.round((b+1)*h/10);
   for(let j=j0;j<j1;j++)for(let i=0;i<w;i++){
    const u=i+dir*(j-j0)*.828+1.3*Math.sin(i*.024+b)+.28*Math.sin(i*.158);
    const index=Math.floor(u),frac=u-index;
    const lines=stripes[index&1023]*(1-frac)+stripes[(index+1)&1023]*frac;
    const t=(i+w*j)*4;
    const variation=2.7*Math.sin(3*b+u*.15)+1.6*Math.cos(.081*(i-j));
    const value=106+(dir>0?-3:4)+lines*1.04+variation+(rand()-.5)*23+(j===j0?24:j===j1-1?-26:0);
    pixels[t]=value-2;pixels[t+1]=value+1;pixels[t+2]=value+3;pixels[t+3]=255
   }
  }
  g.putImageData(image,0,0)
 })
}
