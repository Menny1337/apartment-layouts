import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import proposed from './geo.json';
import existing from './base.json';
let model=proposed,extended=false;
const layouts=[{},{}];
const dinner=n=>n.startsWith('Dining table')||n.startsWith('Dining chair');
const standard=[proposed.parts.filter(t=>dinner(t[0])),proposed.furn.filter(t=>dinner(t[0]))];
const $=id=>document.getElementById(id), stage=$('stage'),scene=new T.Scene(),camera=new T.OrthographicCamera(-9,9,8,-8,.01,120),r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:true});
r.setPixelRatio(Math.min(2,devicePixelRatio));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
const canvas=r.domElement;stage.prepend(canvas);
let controls=new OrbitControls(camera,canvas);controls.enableDamping=false;controls.maxPolarAngle=Math.PI*.483;controls.minZoom=.25;controls.maxZoom=30;controls.zoomToCursor=true;
let kit=model.kitchen,kZones=kit.groups,kNames=Object.values(kZones).flat(),kZone=name=>Object.keys(kZones).find(key=>kZones[key].includes(name));
let kView=0;
const kShow=()=>focus===2&&mode==='cut';
let mirrorOpen=false;let mode='cut',tool='',focus=-1,active,drag,start,dim;
const light=new T.DirectionalLight(0xfff7e9,1.74);light.position.set(5,13,4);light.castShadow=true;light.shadow.mapSize.set(2048,2048);Object.assign(light.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.1,far:40});light.shadow.normalBias=.009;light.shadow.bias=-.00024;
const fill=new T.DirectionalLight(0xe5f2ff,.77);fill.position.set(-4,5,-6);scene.add(new T.HemisphereLight(0xfffdf9,0xd3d0c9,1.84),light,fill);
const materials={},geometry={};let transforms=layouts[0];
import swatches from './swatches.json';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const roomEnvironment=new RoomEnvironment(), pmrem=new T.PMREMGenerator(r);
scene.environment=pmrem.fromScene(roomEnvironment,.04).texture;scene.environmentIntensity=.22;
pmrem.dispose();roomEnvironment.dispose();
const images={},readyMaps=[],textureLoader=new T.TextureLoader();
for(const [key,url] of Object.entries(swatches)){
 readyMaps.push(new Promise((resolve,reject)=>{
 const m=textureLoader.load(url,resolve,undefined,reject);images[key]=m;
 m.colorSpace=T.SRGBColorSpace;m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy());
 if(key==='rug'){m.repeat.set(.55,.54);m.offset.set(.022,.053)}
 if(key==='floor')m.repeat.set(.50,.50);
 }));
}
const mapsDone=Promise.all(readyMaps);
const tileCol=['aca79f','aaa59d','aea9a1','aba79f'];
function mat(col){
 if(!materials[col]){
 const glass=col==='b8ddeb',tile=tileCol.indexOf(col);
 const key=tile>=0?'floor':col==='958d83'?'stone':col==='cec7ba'?'rug':['797977','949393','888783','656566'].includes(col)?'sofa':null;
 const steel=['737577','999a9c','8a9093','b4babc','878c90','706e6e','72777b','b1acaa','4e4d4d'].includes(col),dark=['243449','171e24','232324','31383b','11171b','15181b'].includes(col);
 const opt={color:'#'+col,roughness:glass?.12:steel?.32:dark?.19:['f4f1e9','fbfaf6','efece6'].includes(col)?.49:.81,metalness:steel?.51:dark?.22:0,transparent:glass,opacity:glass?.36:1,depthWrite:!glass};
 if(key){
  opt.map=images[key];opt.color=tile>=0?[0xececec,0xf6f6f6,0xffffff,0xfafafa][tile]:col==='656566'?0xc9c9c9:col==='797977'?0xdadada:0xffffff;
  opt.roughness={floor:.41,sofa:.94,rug:.98,stone:.27}[key]
 }
 if(col==='794931')opt.color=0x674534;
 if(col==='cb9955'){opt.metalness=.62;opt.roughness=.28}
 if(col==='ffce84'){opt.emissive=0xffca77;opt.emissiveIntensity=.74}
 const m=materials[col]=new T.MeshStandardMaterial(opt);m.name=key?key+' · video sample '+col:col;
 }
 return materials[col]
}
// Lighter versions of the loose details in the ray-traced views, parented to each movable item.
for(const [name,layer,boxes] of existing.parts){
 const add=(x,y,z,w,d,h,c,rad=0,type='b',a=0)=>boxes.push([x,y,z,w,d,h,c,rad,type,a]);
 if(name==='Sectional sofa'){
  for(const x of [-3.63,-2.83])for(const y of [2.26,4.88])add(x,y,0,.052,.052,.086,'212226',0,'c');
  for(let j=boxes.length-1;j>=0;j--)if(boxes[j][9]!==0)boxes.splice(j,1);
  [2.57,2.98,4.45,4.12].forEach((y,i)=>add(-3.18+.048*(i%2),y,.443,.19,.433,.392,['daa935','ded8ca','353743','b8b1aa'][i],.09,'b',i%2?-.32:.32));
 }
 if(name==='Ottoman')for(const x of [-2.62,-2.18])for(const y of [4.01,4.86])add(x,y,0,.052,.052,.063,'212226',0,'c');
 if(name==='Coffee table')for(let i=0;i<2;i++)add(-2.345,3.286,.454+i*.022,.205,.271,.021,['927151','29413f'][i],.003,'b',.11*i);
 if(name==='Double bed'){
  for(let i=boxes.length-1;i>=0;i--)if(boxes[i][6]==='b9aa96')boxes.splice(i,1);
  for(const b of boxes)if(b[6]==='d4c6ae')b[6]='e4ded2';
  add(2.575,4.09,.618,1.68,.434,.022,'617475',.01);
  for(const x of [1.744,3.406])add(x,4.09,.352,.024,.434,.284,'617475',.01);
  for(const x of [1.86,3.29])for(const y of [3.72,5.60])add(x,y,0,.084,.084,.069,'343334',0,'c')
 }
 if(name==='Window / Living glazing')for(const x of [-3.22,-.56])for(let j=0;j<34;j++)add(x,7.355,.34+.059*j,.867,.057,j<16?.053:.024,'edece8');
}
const newBed=proposed.parts.find(t=>t[0]==='Double bed')[2];
for(let i=newBed.length-1;i>=0;i--)if(newBed[i][2]===.623)newBed.splice(i,1);
newBed.push([2.575,4.09,.618,1.68,.434,.022,'535945',.01,'b',0]);
for(const x of [1.744,3.406])newBed.push([x,4.09,.352,.024,.434,.284,'535945',.01,'b',0]);
for(const x of [-3.22,-.56])for(let j=0;j<34;j++)proposed.parts.find(t=>t[0]==='Window / Living glazing')[2].push([x,7.355,.34+.059*j,.867,.057,j<16?.053:.024,'edece8',0,'b',0]);
function shape(w,h,d,rad,type){
 let key=[w,h,d,rad,type].join('/');if(!geometry[key]){
 if(type==='wire'){
 let pts=[[.053,-.1],[.077,-.04],[.079,.023],[.065,.065],[.024,.1]].map(([x,y])=>new T.Vector3(x,y,0));
 return geometry[key]=new T.TubeGeometry(new T.CatmullRomCurve3(pts),12,.003,6,false)}
 if(type==='taper'){
 let p=new T.Shape();p.moveTo(-w/2,-d/2);p.lineTo(w/2,-d/2);p.lineTo(w/2,rad-d/2);p.lineTo(-w/2,d/2);p.closePath();
 return geometry[key]=new T.ExtrudeGeometry(p,{depth:h,bevelEnabled:false}).translate(0,0,-h/2).rotateX(-Math.PI/2);
 }
 let obj=type==='c'?new T.CylinderGeometry(.5,.5,1,28).scale(w,h,d):type==='e'?new T.SphereGeometry(.5,20,14).scale(w,h,d):rad?new RoundedBoxGeometry(w,h,d,2,rad):new T.BoxGeometry(w,h,d);geometry[key]=obj}return geometry[key]
}
let footprints=Object.fromEntries(model.furn.map(it=>[it[0],it]));
function create(full=false,exporting=false){
 const root=new T.Group();root.name='Apartment';
 const layers={};
 for(let [name,layer,boxes] of model.parts){
  if(kShow()&&!exporting){
    const z=kZone(name);
    let show=[['bases','uppers','window','corner','tower','island','washer','cart'],['bases','uppers','window','corner'],['bases','uppers','corner','tower'],['island','washer','cart'],['bases','window','island','washer']][kView];
    if(kView===4&&z==='bases')continue;
    if(kView===0&&['Three oak shelves','Three pendants'].includes(name))continue; if(kView===2&&['Five burner hob','Graphite dishwasher','Three hob drawers','Utensil rail'].includes(name))continue;
    if(!show.includes(z)&&!((layer==='Floors'&&(name.startsWith('Kitchen ')||name.startsWith('Laundry ')))||(kView!==3&&name.startsWith('Kitchen back '))||([0,4].includes(kView)&&name.startsWith('Window / Kitchen side'))||([0,2].includes(kView)&&name.startsWith('Kitchen divider '))||([3,4].includes(kView)&&name.startsWith('Window / Laundry light'))))continue;
  }
  if(!exporting&&mirrorOpen&&focus===7&&mode==='cut'&&$('fixed').checked&&['75 inch TV','Media console','Record cabinet','TV AC','Closet shelves','Closet side','Closet supports'].includes(name))continue;
  if(name==='Closet light'&&focus===8&&!exporting)continue;
  if(layer==='Furniture'&&!$('loose').checked||layer==='Built-ins'&&!$('fixed').checked||['Ceilings','Door leaves'].includes(layer)&&!full)continue;
  if(!layers[layer]){let g=new T.Group();g.name=layer;layers[layer]=g;root.add(g)}
  const g=new T.Group();g.name=name;layers[layer].add(g);
  const fp=footprints[name];let ox=fp?fp[1]:0,oy=fp?fp[2]:0;
  if(name==='Angled mirror'){ox=model.mirror[2][0];oy=model.mirror[2][1]}
  const xf=transforms[name]||[0,0,0];g.position.set(ox+xf[0],0,-oy+xf[1]);g.rotation.y=xf[2]+(name==='Angled mirror'&&mirrorOpen?-65*Math.PI/180:0);g.userData={part:name,layer};
  for(let [x,y,z,w,d,h,col,rad,type,a] of boxes){
   if(kShow()&&kView===4&&!exporting&&name==='Kettle and grill'&&x<kit.windowX-.45)continue;
   let cut=false;
   if(!full&&!(kShow()&&(!exporting))){
    if(mode==='plan'&&['uppers'].includes(kZone(name)))continue;
    if(mode==='plan'&&['Kitchen splashback','Window blind','Three pendants','Three oak shelves','Corner wall pair'].includes(name))continue;
    if(mode==='cut'&&['Kitchen splashback','Window blind'].includes(name))continue;
    let level=mode==='plan'?1.18:1.04;
    if(['Headboard wall','Bedroom plaster','Linen blind','Office wall','Media wall','Living wall','Dressing wall','Dining triptych','Office print','Bronze round mirror'].includes(name)){
     if(z>=level)continue;h=Math.min(h,level-z)
    }
    if(mode==='plan'&&['Folding counter','Closet shelves','Closet side'].includes(name)&&z>1.2)continue;
    if(['Utility cupboard'].includes(name)&&mode==='cut')h=Math.min(h,1.28-z);
    
    if(['Walls','Doors','Windows'].includes(layer)||['Window returns','Closet supports','Room 2 curtain','Bathroom tile','WC tile'].includes(name)){
     if(z>=level)continue;if(z+h>level){h=level-z;cut=true}
    }else if(mode==='cut'&&['Bedroom end panel','Angled bay','Bay fittings','Angled mirror'].includes(name)){}
    else if(mode==='plan'&&['Bedroom end panel','Angled bay'].includes(name)&&z>1.18)continue;
    else if(layer==='Built-ins'&&((name.startsWith('Closet ')&&z>1.2)||z>=1.38||name==='Bedroom shelf'&&z>1))continue;
    else if(mode==='plan'&&layer==='Built-ins'&&h>1.25)h=1.19-z;
   }
   if(h<=.00001)continue;
   const obj=new T.Mesh(shape(w,h,d,rad,type),mat(col));obj.position.set(x-ox,z+h/2,oy-y);obj.rotation.y=a;obj.castShadow=layer!=='Floors'&&col!=='b8ddeb';obj.receiveShadow=true;g.add(obj);
   if(cut&&['Walls','Doors'].includes(layer)&&col!=='b8ddeb'){
    const cap=new T.Mesh(shape(w,.008,d,0,'b'),mat('415957'));cap.position.set(x-ox,z+h+.004,oy-y);g.add(cap)
   }
  }
 }
 if(kShow()&&!exporting){
   const wall=(x,y,z,w,h,d)=>{let m=new T.Mesh(shape(w,h,d,0,'b'),mat('f5f1e8'));m.position.set(x,y,-z);m.receiveShadow=true;root.add(m)};
   if(kView===4&&$('fixed').checked){
    const part=(y,h,col,depth)=>{let obj=new T.Mesh(shape(.65,h,depth,0,'b'),mat(col));obj.position.set(kit.windowX-.325,y,-kit.backY-depth/2);obj.receiveShadow=true;root.add(obj)};
    part(.0515,.103,'807d76',.60);part((kit.top-.04+.103)/2,kit.top-.143,'f5f5f3',.64);part(kit.top-.02,.04,'958d83',.66)
   }
   if(kView===0||kView===2)wall(kit.startX-.05,1.3,kit.backY+1.37,.1,2.60,2.74);
   if(kView===3||kView===4)wall((kit.windowX+1.22)/2,1.3,kit.backY+3.10,kit.windowX+1.22,2.60,.12);
 }
 return root
}
let root;
const shadowGroup=new T.Group();scene.add(shadowGroup)
const shCanvas=document.createElement('canvas');shCanvas.width=shCanvas.height=128;const ctx=shCanvas.getContext('2d');
ctx.filter='blur(10px)';ctx.fillStyle='#2b1f10';ctx.fillRect(17,17,94,94);const tex=new T.CanvasTexture(shCanvas);
const sm=new T.MeshBasicMaterial({map:tex,opacity:.16,transparent:true,depthWrite:false});
const geom=new T.PlaneGeometry(1,1);
function shadows(){
 shadowGroup.clear();
 for(let g of root.children.flatMap(g=>g.children)){
 let f=footprints[g.name];if(!f||['rug','tv'].includes(f[6]))continue;
 let s=new T.Mesh(geom,sm);s.scale.set((f[3]+.10)*1.36,(f[4]+.10)*1.36,1);s.rotation.order='YXZ';s.rotation.x=-Math.PI/2;s.rotation.y=g.rotation.y;s.position.copy(g.position);s.position.y=.002;shadowGroup.add(s)
 }
}
function rebuild(){if(root)scene.remove(root);root=create(mode==='full');scene.add(root);shadows();render()}
const labels=model.rooms.map((room,i)=>{let e=document.createElement('div');e.className='lab';e.innerHTML=room[0]+'<br><b>≈ '+(model.areas[i]+1e-8).toFixed(2)+' m²</b><i>'+room[3].toFixed(2)+' × '+room[4].toFixed(2)+'</i>';$('labels').append(e);let [x,y]=[room[1],room[2]];if(i===5)y=.78;if(i===6)x=3.18;return [e,new T.Vector3(x,.1,-y)]});
const heightLabels=[['Peninsula',kit.peninsula,kit.backY+2.31,kit.measured.peninsulaHeight],['Window return',kit.windowX-.65,kit.backY+.85,kit.top]].map(([n,x,y,h])=>{
 let e=document.createElement('div');e.className='lab';e.innerHTML=n+'<br><b>'+Math.round(100*h)+' cm</b>';e.style.transform='translate(-50%,-115%)';$('labels').append(e);return [e,new T.Vector3(x,h,-y)]
});
function render(){
 if(!root)return;r.render(scene,camera);
 for(let [e,v] of heightLabels){
  const p=v.clone().project(camera);e.style.display=kShow()&&kView===4&&$('fixed').checked?'':'none';e.style.left=((1+p.x)*50)+'%';e.style.top=((1-p.y)*50)+'%'
 }
 for(let [e,v] of labels){
 let p=v.clone().project(camera);e.style.display=$('labelsOn').checked&&(!kShow()||kView===0&&e===labels[2][0])?'':'none';e.style.left=((p.x+1)*50)+'%';e.style.top=((1-p.y)*50)+'%'
 }}
controls.addEventListener('change',render);
const sq=a=>(a+1e-8).toFixed(2)+' m²';
$('total').textContent='≈ '+model.total.toFixed(1)+' m²';
$('areas').innerHTML=model.rooms.map(([n,x,y,w,d],i)=>'<tr><td><button data-i="'+i+'">'+n+'</button></td><td>'+w.toFixed(2)+' × '+d.toFixed(2)+'</td><td>'+(model.areas[i]+1e-8).toFixed(2)+'</td></tr>').join('')+'<tr><td colspan="2">Interior thresholds</td><td>'+model.reveals.toFixed(2)+'</td></tr>';
$('areas').querySelectorAll('button').forEach(el=>el.onclick=()=>{focus=+el.dataset.i;rebuild();$('room').value=String(focus);fit()});
function fit(){
 $('roomInfo').textContent=focus<0?'':model.rooms[focus][3].toFixed(2)+' × '+model.rooms[focus][4].toFixed(2)+' m  ·  ≈ '+sq(model.areas[focus])+'  ·  '+(focus===5?'2.10':'2.60')+' m high';
 $('kview').hidden=focus!==2;
 $('kcaption').textContent=kShow()?['The peninsula is 111 cm high, 20 cm above the main counter. Suspended fittings and the near wall are hidden in this view.', 'Upper cabinets 78 cm high. From left to right, 70 cm open shelves, an 80 cm cupboard and a 38 cm door. Dishwasher 60 cm wide.', 'Two 40 cm corner doors. Oven 60 cm wide. Microwave recess ≈ 50 cm high × 60 cm deep. Doors above the oven and fridge are 49 and 38 cm high.', 'Peninsula top 111 cm above the floor. The cabinet depth, overhang and shelf positions are estimated.','Peninsula 111 cm · Window return 91 cm. The 20 cm step is measured from a common floor level.'][kView]:'';
 document.querySelectorAll('[data-k]').forEach(b=>b.classList.toggle('active',kShow()&&+b.dataset.k===kView));
 const note=model===proposed?{
 0:extended?'A 54 cm leaf extends the table to 188 × 86 cm. Three seats on each side leave the hall end open.':'The 134 × 86 cm walnut table seats four. Switch to six to see the leaf and two extra chairs.',
 3:'Pull-out pantry drawers occupy the former washer bay beside the peninsula.',
 4:'Your 160 × 70 cm desk faces the charcoal wall. Opposite it, a 134 cm counter covers the washer and two sorting bins. Desk to folding counter ≈ 1.48 m. Roll the chair in for loading.',
 7:'The bed keeps its modeled 163 × 207 cm footprint. A 73 cm chest and round mirror replace the long wardrobe. The walk-in now holds the hanging clothes.',
 8:'A 1.04 m hanging rail at the back and shorter side shelves keep the entrance clear.',
 2:'The existing worktop, peninsula and cooking layout stay. Pantry drawers take the place of the washer.'}[focus]:{2:'Worktop ≈ '+Math.round(kit.width*100)+' cm along the back wall. Counter height 91 cm. Window return 65 × 121 cm.',0:'Window 3.60 × 2.10 m. The span to the kitchen wall is calculated at 13.50 m.',4:'Earlier plan 3.80 × 3.00 m. Wardrobe 3.60 × 0.60 m, 2.35 m high. Right return 0.50 m. About '+sq(model.areas[4]-2.46)+' outside the wardrobe.',7:'Earlier plan 3.80 × 3.00 m plus the walk-in. Wardrobe 2.75 m overall, 2.35 m high. Four doors across 2.00 m, with a 50 cm angled mirror on the left. The end projects about 30 cm beyond the doors.',8:'Separate walk-in storage. Shelf depths and wall spans are estimated.'}[focus];
 $('mirrorControl').hidden=focus!==7||model===proposed;
 $('mirrorControl').textContent=mirrorOpen?'Close mirror door':'Open mirror door';
 if(note){const e=document.createElement('div');e.textContent=note;e.style.cssText='margin-top:6px;color:#466664';$('roomInfo').append(e)}
 Array.from($('areas').rows).forEach((row,i)=>row.classList.toggle('focused',i===focus));

 const q=model.rooms[focus],p=q?new T.Vector3(q[1],mode==='full'?1.30:mode==='plan'?0:[4,7].includes(focus)?1.18:.74,-q[2]):new T.Vector3((Math.max(4.68,model.rooms[4][1]+model.rooms[4][3]/2+.20)-model.rooms[0][3]-.20)/2,.45,-(model.rooms[8][2]+model.rooms[8][4]/2+model.rooms[2][2]-1.52)/2);
 const detail=mirrorOpen&&focus===7&&mode==='cut'&&$('fixed').checked;
 if(kShow()){
   const [xx,zz,yy]=[[(kit.startX+kit.windowX+.45)/2,1.43,1.11],[(kit.startX+kit.windowX)/2,.43,1.24],[kit.startX+.51,1.40,1.21],[kit.windowX-.26,2.36,1.23],[kit.windowX-.3,1.52,1.28]][kView];p.set(xx,yy,-kit.backY-zz)
 }
 if(detail)p.set(2.96,1.20,-2.96);
 const top=mode==='plan';camera.position.copy(p).add(kShow()?new T.Vector3(...[[14,18,-26],[.001,3,-30],[30,4,-2],[-30,6,11],[-30,.02,.001]][kView]):top?new T.Vector3(0,30,.00001):detail?new T.Vector3(-17,11,-23):focus===7?new T.Vector3(-6,18,-23):focus===4?new T.Vector3(10,30,-15):focus===8?new T.Vector3(8,32,17):new T.Vector3(-18,30,8));controls.target.copy(p);controls.enableRotate=!top;camera.zoom=1;camera.updateProjectionMatrix();controls.update();camera.updateMatrixWorld(true);
 let w=stage.clientWidth,h=stage.clientHeight;
 const corners=[];let sx=q?q[3]/2+.22:p.x+model.rooms[0][3]+.20,sy=q?q[4]/2+.22:model.rooms[8][2]+model.rooms[8][4]/2+.24+p.z;
 if(kShow()){[sx,sy]=[[kit.width/2+.69,1.64],[kit.width/2+.08,.65],[.64,1.56],[1.69,.78],[1.29,1.72]][kView]}
 if(detail){sx=1.01;sy=.55}
 for(let i of [-1,1])for(let j of [-1,1])for(let z of [0,top?0:mode==='full'||kShow()||[4,7].includes(focus)?(kShow()&&kView===4?2.76:2.6):1.48])corners.push(new T.Vector3(p.x+i*sx,z,p.z+j*sy).project(camera));
 let scale=Math.max(...corners.map(v=>Math.max(Math.abs(v.x)*1.03,Math.abs(v.y)*(top?1.13:1.05))));camera.zoom=1/scale;camera.updateProjectionMatrix();render()
}
function resize(){let w=stage.clientWidth,h=stage.clientHeight;r.setSize(w,h);camera.left=-8*w/h;camera.right=8*w/h;camera.top=8;camera.bottom=-8;camera.updateProjectionMatrix();fit()}
let ring;
function clean(){if(dim){scene.remove(dim);dim.geometry.dispose();dim=null}if(ring){scene.remove(ring);ring=null}active=drag=start=null;$('sel').innerHTML='';controls.enabled=true}
function setMode(m,t=''){
 clean();mode=m;tool=t;
 for(let k of ['cut','full','plan','move','measure'])$(k).classList.toggle('active',mode===k||tool===k)
 $('hint').textContent=t==='move'?'Drag a loose item · R rotates · No collision checks':t==='measure'?'Click two floor points · Esc clears':mode==='plan'?'Scroll to zoom · Right-drag to pan':'Drag to orbit · Scroll to zoom · Right-drag to pan';
 if(t==='move')$('loose').checked=true;
 rebuild();fit()
}
document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{kView=+b.dataset.k;$('fixed').checked=true;setMode('cut')});
for(let k of ['cut','full','plan'])$(k).onclick=()=>setMode(k);
for(let k of ['loose','fixed'])$(k).onchange=()=>{clean();rebuild();if(focus===7&&mirrorOpen)fit()};
$('labelsOn').onchange=render;
$('mirrorControl').onclick=()=>{clean();$('fixed').checked=true;mirrorOpen=!mirrorOpen;rebuild();fit()};
for(let k of ['move','measure'])$(k).onclick=()=>setMode('plan',tool===k?'':k);
$('home').onclick=()=>{focus=-1;$('room').value=-1;rebuild();fit()};
model.rooms.forEach((q,i)=>$('room').add(new Option(q[0]+'   ·   '+sq(model.areas[i]),i)));
$('room').onchange=()=>{focus=+$('room').value;rebuild();fit()};
$('reset').onclick=()=>{mirrorOpen=false;$('mirrorControl').textContent='Open mirror door';for(let key in transforms)delete transforms[key];clean();rebuild();fit()};
for(let k of ['in','out'])$(k).onclick=()=>{camera.zoom=T.MathUtils.clamp(camera.zoom*(k==='in'?1.3:1/1.3),.25,30);camera.updateProjectionMatrix();render()};
let ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0);
function mouse(e){let b=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2(2*(e.clientX-b.left)/b.width-1,1-2*(e.clientY-b.top)/b.height),camera);return ray.ray.intersectPlane(plane,new T.Vector3())}
function changed(){
 if(!active)return;let f=footprints[active.name];transforms[active.name]=[active.position.x-f[1],active.position.z+f[2],active.rotation.y];ring.update();shadows();render()
}
function turn(){if(active){active.rotation.y+=Math.PI/2;changed()}}
function measure(q){
 if(dim){scene.remove(dim);dim.geometry.dispose()}
 let pts=[start.clone(),q.clone()];for(let p of pts)p.y=3;
 let v=pts[1].clone().sub(pts[0]).normalize(),d=new T.Vector3(-v.z,0,v.x).multiplyScalar(.083);
 const line=[...pts];for(let p of pts)line.push(p.clone().add(d),p.clone().sub(d))
 dim=new T.LineSegments(new T.BufferGeometry().setFromPoints(line),new T.LineBasicMaterial({color:0xcf4321,depthTest:false}));dim.renderOrder=100;scene.add(dim);$('sel').textContent='Model distance ≈ '+start.distanceTo(q).toFixed(2)+' m';render()
}
canvas.addEventListener('pointerdown',e=>{
 if(!tool||e.button!==0)return;let p=mouse(e);
 if(tool==='measure'){if(!start){clean();start=p;measure(p)}else{measure(p);start=null}return}
 clean();const hits=ray.intersectObject(root,true).filter(v=>v.object.parent.userData.layer==='Furniture'&&footprints[v.object.parent.name]);
 if(!hits.length){render();return}
 active=hits[0].object.parent;drag=p.sub(active.position);controls.enabled=false;canvas.setPointerCapture(e.pointerId);ring=new T.BoxHelper(active,0xb74723);scene.add(ring);
 let f=footprints[active.name];$('sel').innerHTML='<b>'+active.name+'</b> · '+f[3].toFixed(2)+' × '+f[4].toFixed(2)+' m<div class="row"><button id="turn">Rotate 90°</button><button id="undo">Restore item</button></div>';
 $('turn').onclick=turn;$('undo').onclick=()=>{delete transforms[active.name];clean();rebuild()};render()
},true);
canvas.addEventListener('pointermove',e=>{if(start)measure(mouse(e));if(active&&drag){active.position.copy(mouse(e).sub(drag));changed()}});
window.addEventListener('pointerup',()=>{drag=null;controls.enabled=true});window.addEventListener('keydown',e=>{if(document.querySelector('dialog[open]'))return;if(e.key==='Escape'){clean();render()}if(e.key.toLowerCase()==='r')turn()});
async function exportGLB(){
 $('save').disabled=true;$('save').textContent='Saving…';
 try{await mapsDone;let base=create(true,true);base.userData={units:'metres',scheme:model===existing?'Existing plan':'Walnut and graphite',seats:model===existing?null:extended?6:4,source:'Planning study. Dimensions approximate. Laundry relocation requires a site check.',mainCeiling:2.6,hallCeiling:2.1,kitchenCabinets:{widthsFromWindowM:kit.units,measuredMetres:kit.measured,worktopHeightM:kit.top,fridgeWidthM:kit.fridge},drawing:model.planSource,references:model.refs,interiorAreaM2:model.total,thresholdAreaM2:model.reveals,areaBasis:'Inside wall faces, including built-ins and interior thresholds. Excludes walls and entry reveal.',roomAreasM2:Object.fromEntries(model.rooms.map((q,i)=>[q[0],model.areas[i]]))};base.updateMatrixWorld(true);let bytes=await new GLTFExporter().parseAsync(base,{binary:true});let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([bytes],{type:'model/gltf-binary'}));a.download=model===existing?'Original-copy.glb':extended?'Walnut-six.glb':'Walnut-four.glb';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
 finally{$('save').disabled=false;$('save').textContent='Save GLB ↓'}
}
$('save').onclick=exportGLB;

function switchLayout(before,seats){
 clean();mirrorOpen=false;
 if(!before && extended!==seats){
   extended=seats;
   const p=seats?proposed.alt:standard;
   proposed.parts=proposed.parts.filter(t=>!dinner(t[0])).concat(p[0]);
   proposed.furn=proposed.furn.filter(t=>!dinner(t[0])).concat(p[1]);
   Object.keys(layouts[0]).filter(dinner).forEach(n=>delete layouts[0][n]);
 }
 model=before?existing:proposed;transforms=layouts[+before];
 kit=model.kitchen;kZones=kit.groups;kNames=Object.values(kZones).flat();
 footprints=Object.fromEntries(model.furn.map(f=>[f[0],f]));
 model.rooms.forEach((v,i)=>{
  const name=v[0];$('room').options[i+1].text=name+'   ·   '+sq(model.areas[i]);
  labels[i][0].firstChild.nodeValue=name;document.querySelector('[data-i="'+i+'"]').textContent=name;
 });
 $('original').classList.toggle('active',before);$('proposal').classList.toggle('active',!before);
 $('seats').hidden=before;$('four').classList.toggle('active',!extended);$('six').classList.toggle('active',extended);
 $('leaf').textContent=extended?'188 × 86 cm':'134 × 86 cm';$('gallery').hidden=before;
 $('note').innerHTML=before?'<b>Existing apartment</b>Comparison copy. The original files are untouched.':'<b>Before installation</b>Check the room sizes and washer connections on site. The new laundry position assumes services can cross the shared wall.';
 rebuild();fit()
}
$('proposal').onclick=()=>switchLayout(false,extended);
$('original').onclick=()=>switchLayout(true,extended);
for(const n of ['four','six'])$(n).onclick=()=>{focus=0;$('room').value='0';$('loose').checked=true;switchLayout(false,n==='six')};
if(location.hash==='#heights')kView=4; if(['#kitchen','#heights'].includes(location.hash)){focus=2;$('room').value='2'}
new ResizeObserver(resize).observe(stage);rebuild();resize();mapsDone.then(()=>{switchLayout(false,false);render();window.ready=true});

