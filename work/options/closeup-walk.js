// Small fittings specific to eye-level Walk views. Distances are in metres.
function closeups(source){
 source.updateMatrixWorld(true);
 const stereo=source.getObjectByName('Record cabinet');
 if(stereo)hiFi(stereo);
 fitDeck(source);oledDetail(source);kitchenCloseups(source);
 const desk=source.getObjectByName("Computer desk");
 if(model===existing&&desk)deskCloseup(desk)
}
function hiFi(group){
 // Cabinet-local axes point towards the right speaker, up, and into the room.
 for(const m of [...group.children]){
  if(!m.isMesh)continue;
  const p=m.getWorldPosition(new T.Vector3());
  if(m.material.name==='302f2c')m.position.x+=.347;
  if(m.material.name==='232325'&&Math.abs(p.y-.3025)<.002)group.remove(m);
  if(p.z< -5.37&&p.z> -5.85&&p.y>.593&&p.y<.68)group.remove(m)
 }
 const root=fixtureFrame(group,-.294,0,-5.62,-Math.PI/2);
 const {disc,box,cord,place}=millwork(root);
 const silver='aaaaa7',black='17181a';
 // Plinth, flywheel, strobe markings, slipmat and centre spindle.
 box(0,.597,0,.434,.005,.327,'292a2e',.002,7);
 for(const [r,y,height,c] of [[.156,.603,.009,black],[.155,.610,.007,silver],[.154,.617,.009,'34353a'],[.153,.623,.004,'0a0c10'],[.0033,.632,.017,silver]]){
  disc(-.039,y,0,r,height,c,'y',c===silver?17:0)
 }
 for(let i=0;i<108;i++){
  const a=i*Math.PI/54;
  box(-.039+.154*Math.sin(a),.617,.154*Math.cos(a),.004,.003,.0015,'c6c6bd',0,9).rotation.y=a
 }
 for(const [x,z,r] of [[-.199,.135,.011],[.161,.137,.014],[.194,.137,.01]]){
  disc(x,.602,z,r,.007,'616264','y',9);
  disc(x,.606,z,r*.82,.003,'c3c4bf','y',17)
 }
 for(const x of [-.19,.18])box(x,.603,-.158,.039,.009,.014,'131517',.002);
 // Pivot and record arm support.
 for(const [r,y,h,c] of [[.039,.604,.009,'131517'],[.032,.613,.011,'737575'],[.029,.619,.004,black],[.015,.631,.021,silver],[.021,.644,.009,'383839']]){
  disc(.165,y,-.101,r,h,c,'y',9)
 }
 disc(.165,.623,.043,.004,.049,'393a3d','y');
 box(.165,.646,.043,.022,.004,.01,'35383b',.002);
 for(const x of [.156,.174])box(x,.65,.043,.003,.01,.01,black,.001);
 // Receiver face, volume dial, input selector and a perforated top panel.
 box(-.485,.574,.157,.407,.074,.007,'1d1e21',.003,7);
 box(-.5,.578,.162,.187,.037,.005,'0d1417',.002,12);
 for(let k=0;k<9;k++)box(-.564+k*.016,.552,.163,.011,.003,.005,'626264',.001,9);
 for(const [x,r] of [[-.635,.021],[-.332,.028]]){
  disc(x,.574,.166,r,.016,'767779','z',9);
  disc(x,.574,.176,r*.96,.009,black,'z');
  box(x,.574+r*.693,.181,.0015,r*.36,.001,'efeae1')
 }
 for(let k=0;k<22;k++)box(-.475,.6182,-.098+k*.007,.224,.001,.003,'070809');
 for(let k=0;k<4;k++)disc(-.391+.009*k,.592,.163,.0018,.003,k?'555353':'d5aa5d');
 // Cloth baffles. A dark driver and tweeter read through the fine mesh.
 const woven=printedFinish(384,576,(g,w,h)=>{
  g.fillStyle='#242529';g.fillRect(0,0,w,h);
  for(const [y,r] of [[141,59],[384,151]]){
   const grad=g.createRadialGradient(w/2,y,1,w/2,y,r);
   for(const [at,color] of [[0,'#191c20'],[.22,'#25282b'],[.25,'#111215'],[.72,'#222327'],[.82,'#141519'],[.9,'#303134'],[1,'#202125']])grad.addColorStop(at,color);
   g.fillStyle=grad;g.beginPath();g.arc(w/2,y,r,0,Math.PI*2);g.fill()
  }
  for(let i=0;i<w;i+=4)for(let j=0;j<h;j+=4){
   const y=j+(i%8?2:0);
   g.fillStyle='#06070ac9';g.fillRect(i,y,3,2);g.fillStyle='#5a5a5eab';g.fillRect(i,y+2,2,1)
  }
 });
 for(const speaker of group.children.filter(m=>m.material?.name==='1c1b1b')){
  const pos=speaker.getWorldPosition(new T.Vector3());
  const x=pos.z+5.62, lift=pos.y-.679;
  const depth=-pos.x-.287;
  place(new T.PlaneGeometry(.163,.256),woven,x,.68+lift,.1355+depth,6);
  box(x,.554+lift,.137+depth,.024,.007,.002,'aba18b',.001,9);
  for(let i=0;i<4;i++)box(x-.007+i*.004,.554+lift,.1385+depth,.002,.004,.0007,'262724');
 }
 // Slim rows of LP spines visible through the metal mesh.
 for(let j=0;j<3;j++){
  let u=-.915+.472*j;
  for(let i=0;i<38-j*6;i++){
   const d=.006+.004*(.5+.5*Math.cos(i*7.38));
   box(u,.269,-.007,d-.0005,.322,.314,['513a34','887b64','353739','734032','27282a','373932','2a3942'][(i*13+j)%7]);
   if(i%3!==0)box(u,.367,.1506,d*.57,.034,.001,'b7ad96');
   u+=d
  }
  box(u+.007,.22,.024,.009,.22,.26,'23252a',.002,7)
 }
}
function turntable(view,finish){
 const root=new T.Group();root.position.set(-.294,0,-5.62);root.rotation.y=-Math.PI/2;view.add(root);
 const label=printedFinish(768,768,(g,w,h)=>{
  g.translate(w/2,h/2);
  g.fillStyle='#17191f';g.fillRect(-384,-384,768,768);
  for(let i=134;i<380;i+=1.7){
   g.strokeStyle=i%52<4?'#0c0d12':'rgba(74,77,83,'+(.22+.16*Math.sin(i*3.88))+')';
   g.beginPath();g.arc(0,0,i,0,2*Math.PI);g.stroke()
  }
  g.fillStyle='#bf5131';g.beginPath();g.arc(0,0,129,0,2*Math.PI);g.fill();
  g.textAlign='center';g.fillStyle='#f5e9c6';g.font='bold 23px Georgia';g.fillText('Window Seat',0,-56);
  g.font='11px sans-serif';g.fillText('S T E R E O',0,-32);g.fillText('SIDE A',-72,8);g.fillText('33 ⅓',76,8);
  for(let i=0;i<6;i++)g.fillRect(-63+i*3,44+i*6,126-i*6,2);
  g.strokeStyle='#ecd2ac';g.lineWidth=2;g.beginPath();g.arc(0,0,119,0,2*Math.PI);g.stroke()
 });
 const spin=own(new T.ShaderMaterial({uniforms:{label:{value:label.map},daylight,golden},
 vertexShader:`varying vec2 U;varying vec3 W;void main(){U=uv;W=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);}`,
 fragmentShader:`varying vec2 U;varying vec3 W;uniform float daylight,golden;uniform sampler2D label;
 void main(){
  vec2 d=U-.5;float r=length(d);vec3 pigment=texture2D(label,U).rgb;
  vec2 radial=normalize(W.xz-vec2(-.294,-5.659));
  vec2 reflected=normalize(normalize(cameraPosition-W).xz+vec2(-.11,-.86));
  float arc=pow(max(.0,1.-abs(dot(radial,reflected))),8.);
  float rings=.84+.16*sin(r*2250.)*(1.-smoothstep(.0007,.003,fwidth(r)));
  vec3 light=mix(vec3(.56,.368,.203),vec3(1.06,1.04,1.02),daylight);
  vec3 color=pigment*light+smoothstep(.163,.172,r)*light*vec3(.108,.12,.151)*rings*(arc+.052);
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
 }`}));
 const lp=new T.Mesh(own(new T.CircleGeometry(.151,108)),spin);
 lp.position.set(-.039,.627,0);lp.rotation.x=-Math.PI*.5;root.add(lp);
 const raw=new T.Group(),{disc,box,cord}=millwork(raw);
 disc(0,0,0,.011,.033,'8e928c','x',17);
 disc(0,0,-.035,.017,.031,'59595c','z',9);
 for(const z of [-.049,-.045,-.041,-.025])disc(0,0,z,.0175,.001,'b7b5af','z',9);
 cord([[0,0,-.026],[0,0,.02],[.001,0,.133],[-.007,0,.172],[-.018,0,.191]],.0031,'c6c7c6',17,false,10);
 box(-.018,-.002,.191,.014,.008,.035,'23252b',.002).rotation.y=-.36;
 box(-.018,-.011,.191,.011,.011,.019,'38393a',.002);
 box(-.02,-.017,.193,.009,.006,.012,'bb4c31',.001);
 disc(-.02,-.022,.193,.0006,.005,'bab6aa','y');
 cord([[-.011,0,.181],[.011,.006,.189],[.014,.011,.191]],.0014,'6a6b71');
 raw.updateMatrixWorld(true);
 const arm=bakeDynamicDoor(raw.children,0,0,finish,own);
 arm.position.set(.165,.661,-.101);root.add(arm);
 const led=new T.Mesh(own(new T.CircleGeometry(.003,16)),own(new T.MeshBasicMaterial({color:0xff9f42})));
 led.position.set(-.179,.601,.135);led.rotation.x=-Math.PI*.5;led.visible=false;root.add(led);
 const hit=new T.Mesh(own(new T.BoxGeometry(.435,.126,.333)),own(new T.MeshBasicMaterial({opacity:0,transparent:true,depthWrite:false,colorWrite:false})));
 hit.position.y=.633;root.add(hit);root.updateMatrixWorld(true);
 // One draw for both rows of LEDs. Sample the two real speaker feeds
 // before panning so turning the listener doesn't change the display.
 const levels={value:new T.Vector2()};
 const meter=new T.Mesh(own(new T.PlaneGeometry(.146,.021)),own(new T.ShaderMaterial({
  uniforms:{levels},
  vertexShader:`varying vec2 U;void main(){U=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 U;uniform vec2 levels;
  void main(){
   vec2 cell=U*vec2(18.,2.);
   float led=step(floor(cell.x)+.5,18.*(U.y>.5?levels.x:levels.y));
   vec2 d=abs(fract(cell)-.5);
   vec3 hue=U.x>.87?vec3(1.,.26,.054):vec3(.25,.79,.61);
   gl_FragColor=vec4(vec3(.004,.006,.008)+hue*(.014+.75*led)*(1.-smoothstep(.3,.47,d.x))*(1.-smoothstep(.18,.36,d.y)),1.);
   #include <colorspace_fragment>
  }`
 })));
 meter.position.set(-.5,.578,.165);root.add(meter);
 let speed=0,cue=0,elapsed=0,last=0;
 const item={id:'turntable',label:'Vinyl turntable',state:0,maxDist:3.2,meshes:[hit],
  getTitle:()=>item.state?'Stop vinyl record':'Play vinyl record',
  toggle(){last=performance.now();item.state=1-item.state;led.visible=!!item.state;walkAudio.playSwitch(!!item.state);walkAudio.setVinyl(!!item.state);if(!item.state)elapsed=0},
  step(dt){
   if(!item.state&&!cue&&!speed){levels.value.set(0,0);return false}
   const t=performance.now();
   dt=Math.min(1,(t-last)*.001);last=t;
   const on=item.state;
   walkAudio.readLevels(levels.value,dt,on);
   speed+=Math.sign(on-speed)*Math.min(Math.abs(on-speed),dt*(on?1.74:1.22));
   cue+=Math.sign(on-cue)*Math.min(Math.abs(on-cue),dt*1.19);
   if(cue>=.999)elapsed+=dt;
   const swing=T.MathUtils.smoothstep(cue,.10,.76);
   arm.rotation.y=-swing*(.323+.32*(1-Math.exp(-elapsed/220)));
   arm.position.y=.659+.009*Math.sin(cue*Math.PI)-.0078*T.MathUtils.smoothstep(cue,.76,1);
   lp.rotation.z-=dt*speed*Math.PI*10/9;
   return true
  }};
 hit.userData.interactive=item;walkInteractives.push(item)
}
function kitchenCloseups(source){
 for(const small of [false,true]){
  const group=source.getObjectByName(small?'Microwave niche':'Oven stack');
  if(!group)continue;
  for(const part of [...group.children]){
   if(!part.isMesh)continue;
   const p=part.getWorldPosition(new T.Vector3());
   if(small?Math.abs(p.x+1.701)<.001&&Math.abs(p.z-4.627)<.001:
    Math.abs(p.x+1.643)<.001||Math.abs(p.y-1.1755)<.001)group.remove(part)
  }
  const root=fixtureFrame(group,small?-1.695:-1.64,0,4.815,Math.PI/2);
  const {box,disc}=millwork(root);
  const metal='bfc1c0',charcoal='222527';
  const r=small?.018:.028;
  for(const [x,y] of small?[[.188,1.3975],[.188,1.4705]]:[[-.181,1.2475],[.181,1.2475]]){
   disc(x,y,0,r+.004,.013,'101315','z');
   disc(x,y,.011,r,.018,metal,'z',17);
   disc(x,y,.021,r*.96,.004,'898d8d','z',7);
   disc(x,y,.023,r*.80,.003,charcoal,'z',9);
   box(x,y+.66*r,.025,.0019,r*.56,.001,'f7f3e8');
   for(let i=-6;i<=6;i++){
    const a=i*.39;
    box(x+Math.sin(a)*(r+.009),y+Math.cos(a)*(r+.009),small?-.003:-.003,.0016,i%3?.002:.005,small?.013:.002,'b9bbbc').rotation.z=-a
   }
  }
  if(small){
   box(.146,1.474,.004,.013,.222,.019,metal,.006,17);
   box(.188,1.351,0,.058,.019,.012,'777978',.004,7);
   for(let i=0;i<5;i++)box(-.037,1.592+i*.003,0,.367,.0012,.004,charcoal)
  }else{
   for(const x of [-.228,.228])box(x,1.171,.016,.019,.025,.048,'56595b',.005,17);
   box(0,1.171,.041,.551,.024,.021,metal,.007,17);
   box(0,1.161,.046,.527,.002,.009,'545458',.001);
   for(let j=0;j<4;j++)box(0,1.135+j*.0045,.001,.52,.0015,.003,'34373a',0,7);
   for(const x of [-.079,.079])disc(x,1.248,.001,.007,.004,'8a8b89','z',9)
  }
 }

 for(const index of [1,2]){
  const group=source.getObjectByName('Stainless sink '+index);if(!group)continue;
  const center=model.parts.find(row=>row[0]===group.name)[2][0];
  for(const part of [...group.children]){
   if(part.isMesh&&part.getWorldPosition(new T.Vector3()).y<.92)group.remove(part)
  }
  const root=fixtureFrame(group,center[0],0,-center[1]);
  const {grid,disc,box}=millwork(root);
  // Pressed bowls. Start at the waste, roll through the bottom radius,
  // flare into the deck and tuck the outer bead under the countertop.
  const profile=[[.048,.761,.048],[.127,.77,.036],[.143,.774,.031],
   [.154,.781,.04],[.163,.794,.04],[.167,.813,.04],[.174,.905,.04],
   [.175,.909,.04],[.178,.912,.04],[.182,.913,.04],[.189,.913,.042],
   [.191,.912,.043],[.192,.910,.044],[.192,.908,.044]];
  grid(68,profile.length-1,(u,v)=>{
   const i=Math.round(v*(profile.length-1)),[r,h,b]=profile[i];
   const k=Math.round(u*68)%68,j=Math.floor(k/17),a=(j+k%17/16)*Math.PI*.5;
   return [(j===0||j===3?1:-1)*(r-b)+b*Math.cos(a),h,(j<2?1:-1)*(r-b+(i?.0145:0))+b*Math.sin(a)]
  },'a9adb0',30);
  disc(0,.761,0,.052,.003,'9b9da0','y',17);
  // Chrome collar and mixer lever with a hot/cold marker.
  disc(0,.942,.239,.023,.014,'aaaead','y',17);
  box(-.048,1.036,.239,.008,.084,.009,'bcbeba',.003,31).rotation.x=-.125;
  disc(-.048,.998,.229,.003,.005,'95514a','z');
  for(let k=0;k<3;k++)disc(0,1.138+.003*k,.077,.0165,.001,'c1c1bd','y',17)
 }
}
// A dark enamel cavity behind tinted glass. The illumination affects the
// interior only, while the reflected window follows the viewer independently.
function cookerDoor(view,small){
 const cavity=printedFinish(768,480,(g,w,h)=>{
  const polygon=(c,...pts)=>{
   g.fillStyle=c;g.beginPath();for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fill()
  };
  const line=(c,width,...pts)=>{
   g.lineWidth=width;g.strokeStyle=c;g.beginPath();for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.stroke()
  };
  const ellipse=(c,x,y,a,b=a)=>{
   g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fill()
  };
  g.fillStyle='#17181a';g.fillRect(0,0,w,h);
  g.save();g.beginPath();g.roundRect(20,19,728,442,22);g.clip();
  polygon('#737473',100,78,668,78,668,382,100,382);
  polygon('#535553',0,0,100,78,100,382,0,480);
  polygon('#9a9b99',768,0,668,78,668,382,768,480);
  polygon('#92928f',0,480,100,382,668,382,768,480);
  if(small){
   for(let j=0;j<10;j++)for(let i=0;i<16;i++)ellipse('#333332',144+i*9,114+j*8,2.5);
   for(const [k,c] of ['#474338','#d8d2c6','#777770','#b1afa6'].entries())ellipse(c,384,406-3*k,288-k*5,40-k);
  }else{
   for(const [i,c] of ['#242527','#999894','#4e504d','#83837e'].entries())ellipse(c,384,223,127-6*i);
   for(let i=0;i<7;i++){
    g.lineWidth=6;g.strokeStyle='#262627';
    for(let j=0;j<6;j++){
     g.beginPath();g.arc(384,223,31+i*11,j*1.047+.09,j*1.047+.99);g.stroke()
    }
   }
   ellipse('#383733',384,223,26);ellipse('#737270',384,223,13);
   for(let i=0;i<5;i++){
    const y=125+i*54,z=71+i*79;
    for(const x of [0,768]){
     line('#333',13,x,z,x?672:96,y);
     line('#ddd',3,x,z-4,x?672:96,y-4)
    }
   }
   for(const [back,front] of [[322,381],[221,226]]){
    line('#292929',12,74,back,694,back);
    for(let n=0;n<35;n++){
     const x=81+17.8*n,X=31+n*20.76;
     line('#252527',6,x,back,X,front);line('#e7e7df',2,x,back,X,front)
    }
    line('#383637',13,20,front,748,front);line('#faf8ed',4,20,front-4,748,front-4)
   }
  }
  const light=g.createRadialGradient(613,103,18,440,215,440);
  light.addColorStop(0,'#ffffffdc');light.addColorStop(.36,'#ffffff36');light.addColorStop(.8,'#09080762');light.addColorStop(1,'#080607fa');
  g.fillStyle=light;g.fillRect(0,0,w,h);g.restore()
 });
 const lamp={value:0};
 const glass=own(new T.ShaderMaterial({uniforms:{lamp,daylight,micro:{value:+small},interiorMap:{value:cavity.map}},
 vertexShader:`varying vec2 U;varying vec3 point;
 void main(){U=uv;point=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);}`,
 fragmentShader:`varying vec2 U;varying vec3 point;
 uniform sampler2D interiorMap;uniform float lamp,daylight,micro;
 void main(){
  vec3 ray=normalize(point-cameraPosition);ray.x=-ray.x;
  vec2 q=(point+ray*2.46).zy;
  float windowPane=1.-smoothstep(.0,.16,max(abs(q.x-4.72)-1.45,abs(q.y-1.51)-.96));
  float frame=smoothstep(.0,.12,abs(sin(q.x*3.56)));
  float facing=pow(1.-max(ray.x,0.),3.);
  vec3 reflection=(vec3(.009,.012,.017)+(.7+.3*frame)*windowPane*vec3(.05,.061,.073)+facing*.185)*mix(.30,1.,daylight);
  float inset=min(min(U.x,1.-U.x)*1.6,min(U.y,1.-U.y));
  vec2 holes=U*vec2(118.,75.);
  float dots=1.-smoothstep(.24,.44,length(fract(holes)-.5));
  dots=mix(dots,.35,smoothstep(.25,1.,fwidth(holes.x)+fwidth(holes.y)));
  float frit=mix(1.,dots,max(micro,1.-smoothstep(.04,.13,inset)));
  float gray=texture2D(interiorMap,U).r;
  vec3 rgb=reflection+frit*gray*mix(vec3(.105,.114,.124)*(.25+.75*daylight),vec3(2.14,.83,.22),lamp);
  gl_FragColor=vec4(rgb,1.);
  #include <colorspace_fragment>
 }`}));
 const panel=new T.Mesh(own(new T.PlaneGeometry(...(small?[.36,.209]:[.519,.357]))),glass);
 panel.rotation.y=Math.PI*.5;
 panel.position.set(...(small?[-1.694,1.474,4.855]:[-1.639,.937,4.815]));
 view.add(panel);
 return (on,dt)=>{
  lamp.value=T.MathUtils.damp(lamp.value,+on,on?12:7,dt);
  if(Math.abs(lamp.value-on)<.001)lamp.value=+on;
  return lamp.value!==+on
 }
}
// Put an actual plan of the chosen design on the main monitor, in landscape
// orientation. No screen captures, network resources or personal files.
function workstation(){
 return printedFinish(1280,720,(g,w,h)=>{
  const ink='#e4e8ea',mint='#a1ddca',quiet='#8fa4ad',face='system-ui, sans-serif';
  function text(t,x,y,size,c=ink,weight=500){
   g.font=weight+' '+size+'px '+face;g.fillStyle=c;g.fillText(t,x,y)
  }
  function rect(x,y,w,h,c,r=0){
   g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
  }
  rect(0,0,w,h,'#18242d');rect(0,0,w,62,'#10171e');rect(971,62,309,h-62,'#202f39');
  for(let x=20;x<971;x+=20)for(let y=80;y<720;y+=20)rect(x,y,2,2,'#3c4d59');
  for(let i=0;i<3;i++)rect(24+24*i,24,14,14,['#fb826c','#eac87a','#74b895'][i],7);
  text('Apartment   /   Floor plan',140,40,25);
  text('DESIGN   '+('0'+(choice+1)),1004,40,20,mint,650);
  // Plan x points down the display, north points to screen right.
  g.save();g.translate(454,372);g.scale(61,61);
  for(const [x,y,X,Y,name] of model.floors){
   rect(y,x,Y-y,X-x,name==='Living room'?'#4c7778':'#334958')
  }
  for(const [,x,y,w,d,,kind] of model.furn){
   rect(y-d/2,x-w/2,d,w,kind==='rug'?'#557b84':'#729a9d',.04);
   g.strokeStyle='#bad3cd';g.lineWidth=.014;g.stroke()
  }
  for(const [a,p,l,r,d] of model.walls){
   if(a==='x')rect(p-d*.5,l,d,r-l,ink);
   else rect(l,p-d*.5,r-l,d,ink)
  }
  g.restore();
  text(['Original','Office','Studio'][choice],1004,140,42,ink,600);
  text(model.total.toFixed(1)+' m²',1006,185,28,mint);
  text('ROOMS',1006,255,18,quiet,650);
  ['Living room','Entry','Kitchen','Room 2','Bathroom','Bedroom'].forEach((label,i)=>{
   if(!i)rect(991,277,267,49,'#324c55',8);
   rect(1008,295+i*58,12,12,i?quiet:mint,6);text(label,1040,310+i*58,22,i?ink:mint)
  });
  rect(70,660,122,4,ink);rect(70,651,3,13,ink);rect(189,651,3,13,ink);text('2 m',209,667,18);
  text('PLAN VIEW',1006,676,18,quiet,650)
 }).map
}
function deskCloseup(group){
 const root=fixtureFrame(group,-3.061,.811,-5.802,Math.PI/2);
 const {box,disc,place}=millwork(root);
 for(const key of [...group.children]){
  if(key.material?.name==='39393b')group.remove(key)
 }
 const labels=printedFinish(1536,400,(g,w,h)=>{
  g.fillStyle='#2c2d30';g.fillRect(0,0,w,h);
  g.font='500 22px system-ui';g.textAlign='center';g.textBaseline='middle';
  const rows=[
   'Esc 1 2 3 4 5 6 7 8 9 0 – = Back:2 7 8 9',
   'Tab:1.6 Q W E R T Y U I O P [ ] /:1.4 4 5 6',
   'Caps:1.9 A S D F G H J K L ; ’ Enter:2.1 1 2 3',
   'Shift:2.3 Z X C V B N M , . / Shift:2.7 ↑ Pg End',
   'Ctrl:1.5 Fn Alt:1.5 Cmd:1.5 _:5 Cmd:1.5 Alt Ctrl:2 ← ↓ →'
  ];
  rows.forEach((keys,j)=>{
   let x=-.213;
   for(const spec of keys.split(' ')){
    const [l,s]=spec.split(':'),len=Number(s||1)*.0236,c=x+len/2;
    const z=(j-2)*.023;
    box(c,.002,z,len-.0022,.005,.021,'202125',.0015);
    g.fillStyle=l==='Esc'?'#bb7053':'#3b3d42';
    g.beginPath();g.roundRect((x+.214)*w/.43,17+j*74,(len-.0032)*w/.43,62,8);g.fill();
    g.fillStyle='#dddcd9';if(l!=='_')g.fillText(l,(c+.215)*w/.43,48+j*74);
    x+=len
   }
  })
 });
 place(new T.PlaneGeometry(.43,.124),labels,0,.0048,0).rotation.x=-Math.PI*.5;
 // Webcams in the upper frames, track point, hinge light.
 for(const [x,y,z] of [[.128,.454,-.364],[-.412,.328,-.399]]){
  disc(x,y,z,.0037,.002,'06080a');disc(x,y,z+.001,.002,.002,'254859','z',12)
 }
 disc(-.412,.125,-.315,.004,.004,'b3382a','y');
 box(.128,.105,-.363,.022,.002,.002,'828688')
}
function laptopScene(){
 return printedFinish(768,502,(g,w,h)=>{
  const sky=g.createLinearGradient(0,0,0,420);
  ['#253752','#716889','#e58772','#ffcb8c'].forEach((c,i)=>sky.addColorStop(i/3,c));
  g.fillStyle=sky;g.fillRect(0,0,w,h);
  g.fillStyle='#fff3d3';g.beginPath();g.arc(454,244,65,0,Math.PI*2);g.fill();
  ['#a26468','#774a60','#4a3854','#292945','#121d35'].forEach((c,i)=>{
   g.fillStyle=c;g.beginPath();g.moveTo(0,h);
   for(let x=0;x<=w;x++){
    const y=259+i*41+49*Math.cos(i*2+x*.008)+16*Math.sin(x*.02+i*3)+5*Math.cos(x*.072+i*5)+3*Math.sin(x*.142+i*3);
    g.lineTo(x,y)
   }
   g.lineTo(w,h);g.fill()
  })
 }).map
}
// One quartz slab over a pair of inset bowls. The short steel bridge and
// rolled perimeter follow IMG_7256. Both centers come from the plan.
function fitDeck(source){
 const counter=source.getObjectByName('Kitchen counter');
 if(!counter)return;
 for(const o of [...counter.children]){
  if(o.isMesh&&Math.abs(o.getWorldPosition(new T.Vector3()).y-.89)<.002)counter.remove(o)
 }
 const centers=[1,2].map(i=>model.parts.find(row=>row[0]==='Stainless sink '+i)[2][0][0]);
 const base=fixtureFrame(counter,0,0,5.95);
 const {place,box,disc}=millwork(base);
 const slab=new T.Shape();
 slab.moveTo(-2.28,-.33);slab.lineTo(-2.28,.33);slab.lineTo(2.29,.33);slab.lineTo(2.29,-.33);slab.closePath();
 for(const x of centers){
  const p=new T.Path();
  for(let j=0;j<4;j++){
   const a=j*Math.PI/2;
   p.absarc(x+(j===0||j===3?.144:-.144),j<2?.1585:-.1585,.042,a,a+Math.PI/2,false)
  }
  p.closePath();slab.holes.push(p)
 }
 const geo=new T.ExtrudeGeometry(slab,{depth:.04,bevelEnabled:false,curveSegments:10});
 geo.rotateX(-Math.PI/2);
 place(geo,'9b9084',0,.87,0,32);
 const x=(centers[0]+centers[1])/2;
 box(x,.911,0,.036,.004,.348,'a0a09b',.001,30);
 // A sponge basket straddles the divider at the front, clear of both jets.
 if(model===existing){
  const z=-.089;
  box(x,.912,z,.064,.006,.114,'adaaa2',.002);
  box(x+.029,.895,z,.004,.036,.114,'adaaa2',.002);
  box(x-.03,.881,z,.006,.068,.114,'adaaa2',.002);
  box(x-.081,.843,z,.106,.008,.114,'93918a',.003);
  for(const dir of [-1,1])box(x-.081,.877,z+dir*.055,.106,.065,.006,'aba89e',.002);
  box(x-.132,.877,z,.006,.065,.114,'a39f96',.002);
  box(x-.077,.879,z,.072,.051,.095,'e4d792',.009);
  box(x-.077,.906,z,.072,.006,.095,'777f4d',.003);
  disc(-1.503,.844,-.085,.032,.152,'497946','y',8,.028);
  disc(-1.503,.927,-.085,.017,.023,'ba3324','y',8)
 }
}

function oledDetail(source){
 const tv=source.getObjectByName('Sony BRAVIA XR-77A80K');if(!tv)return;
 const ref=tv.children.find(o=>o.material?.name==='243449');
 const face=ref.getWorldPosition(new T.Vector3());
 const root=fixtureFrame(tv,face.x-.0005,face.y-.5,face.z,-Math.PI/2);
 const {box,cord,place}=millwork(root);
 for(const side of [-1,1]){
  box(side*.8607,.499,-.005,.0006,.992,.005,'35363a',0,7);
  for(let j=0;j<51;j++)box(side*.8207,.136+j*.0087,-.016,.0006,.004,.009,'0e0f11')
 }
 for(let j=0;j<110;j++)box((j-54.5)*.010,.6002,-.038,.006,.0004,.021,'101114');
 const badge=printedFinish(256,56,(g,w,h)=>{
  g.fillStyle='#17181a';g.fillRect(0,0,w,h);g.fillStyle='#b2b2af';g.font='bold 45px Georgia';g.fillText('SONY',33,44)
 });
 place(new T.PlaneGeometry(.036,.008),badge,-.827,.007,-.0008);
 for(const side of [-1,1]){
  cord([[side*.58,.26,-.054],[side*.54,.154,-.069],[side*.43,.108,-.073],[side*.22,.176,-.086],[side*.13,.236,-.083]],.003,'131419');
 }
}
