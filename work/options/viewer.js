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
// Sample only the narrow ornamental insert.
let scrollSample;
readyMaps.push(new Promise((resolve,reject)=>{
 scrollSample=textureLoader.load('data:image/jpeg;base64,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',resolve,undefined,reject);
 scrollSample.colorSpace=T.SRGBColorSpace;scrollSample.anisotropy=4
}));
const mapsDone=Promise.all(readyMaps);
const tileCol=['aca79f','aaa59d','aea9a1','aba79f'];
function mat(col){
 if(!materials[col]){
 const glass=col==='b8ddeb',tile=tileCol.indexOf(col);
 const ref=['968879','96897a','978b7b','918576'].indexOf(col);const key=ref>=0?'limestone':tile>=0?'floor':col==='958d83'?'stone':col==='cec7ba'?'rug':['797977','949393','888783','656566'].includes(col)?'sofa':null;
 const steel=['737577','999a9c','8a9093','b4babc','878c90','706e6e','72777b','b1acaa','4e4d4d'].includes(col),dark=['243449','171e24','232324','31383b','11171b','15181b'].includes(col);
 const opt={color:'#'+col,roughness:glass?.12:steel?.32:dark?.19:['f4f1e9','fbfaf6','efece6'].includes(col)?.49:.81,metalness:steel?.51:dark?.22:0,transparent:glass,opacity:glass?.36:1,depthWrite:!glass};
 if(key){
  opt.map=images[key];opt.color=tile>=0?[0xececec,0xf6f6f6,0xffffff,0xfafafa][tile]:col==='656566'?0xc9c9c9:col==='797977'?0xdadada:0xffffff;
  if(key==='limestone')opt.color=[0xc3cbd7,0xc6cedc,0xcad1e0,0xc0c9d4][ref];opt.roughness={limestone:.37,floor:.41,sofa:.94,rug:.98,stone:.27}[key]
 }
 if(col==='a69786'){opt.map=images.stone;opt.color=0xfffcf8}if(col==='794931')opt.color=0x674534;
 if(col==='cb9955'){opt.metalness=.62;opt.roughness=.28}
 if(col==='ffce84'){opt.emissive=0xffca77;opt.emissiveIntensity=.74}
 const m=materials[col]=new T.MeshStandardMaterial(opt);m.name=key?key+(key==='limestone'?' · IMG_7214 ':' · video sample ')+col:col;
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
  for(const x of [1.86,3.29])for(const y of [3.72,5.60])add(x,y,0,.084,.084,.069,'343334',0,'c')
 }
 if(name==='Window / Living glazing')for(const x of [-3.22,-.56])for(let j=0;j<34;j++)add(x,7.095,.34+.059*j,.867,.057,j<16?.053:.024,'edece8');
}
const newBed=proposed.parts.find(t=>t[0]==='Double bed')[2];
for(let i=newBed.length-1;i>=0;i--)if(newBed[i][2]===.623)newBed.splice(i,1);
for(const x of [-3.22,-.56])for(let j=0;j<34;j++)proposed.parts.find(t=>t[0]==='Window / Living glazing')[2].push([x,7.095,.34+.059*j,.867,.057,j<16?.053:.024,'edece8',0,'b',0]);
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
// UVs follow the physical grout grid, including clipped perimeter pieces.
function tileShape(x,y,w,h,d){
 const [pitch,phase]=model.tileGrid;
 const i=Math.floor(x/pitch),j=Math.floor((y-phase)/pitch);
 const dx=x-i*pitch,dy=y-phase-j*pitch;
 const key=['tile',w,h,d,dx.toFixed(6),dy.toFixed(6),i&1,j&1].join('/');
 if(!geometry[key]){
  const g=new T.BoxGeometry(w,h,d);
  const {position:p,uv}=g.attributes;
  for(let k=0;k<p.count;k++){
   const u=(dx+p.getX(k))/pitch,v=(dy-p.getZ(k))/pitch;
   uv.setXY(k,i&1?1-u:u,j&1?1-v:v)
  }
  geometry[key]=g
 }
 return geometry[key]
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
    if(!show.includes(z)&&!((layer==='Floors'&&(name.startsWith('Kitchen ')||name.startsWith('Laundry ')||name.startsWith('Utility ')))||(kView!==3&&name.startsWith('Kitchen back '))||([0,4].includes(kView)&&name.startsWith('Window / Kitchen side'))||([0,2].includes(kView)&&name.startsWith('Kitchen divider '))||([3,4].includes(kView)&&(name.startsWith('Window / Laundry light')||kView===4&&['Utility return 15','Window / Utility return'].includes(name)))))continue;
  }
  if(!exporting&&mirrorOpen&&focus===7&&mode==='cut'&&$('fixed').checked&&['Sony BRAVIA XR-77A80K','Media console','Record cabinet','TV AC','Trailing plant by AC','Closet shelves','Closet side','Closet supports'].includes(name))continue;
  if(!full&&name==='Trailing plant by AC')continue; if(name==='Closet light'&&focus===8&&!exporting)continue;
  if(layer==='Furniture'&&!$('loose').checked||layer==='Built-ins'&&!$('fixed').checked||['Ceilings','Door leaves'].includes(layer)&&!full)continue;
  if(!layers[layer]){let g=new T.Group();g.name=layer;layers[layer]=g;root.add(g)}
  const g=new T.Group();g.name=name;layers[layer].add(g);
  const fp=footprints[name];let ox=fp?fp[1]:0,oy=fp?fp[2]:0;
  if(name==='Angled mirror'){ox=model.mirror[2][0];oy=model.mirror[2][1]}
  const xf=transforms[name]||[0,0,0];g.position.set(ox+xf[0],0,-oy+xf[1]);g.rotation.y=xf[2]+(name==='Angled mirror'&&mirrorOpen?-65*Math.PI/180:0);g.userData={part:name,layer};
  if(model===existing){cornerDetails(g,name,full,ox,oy);roomDetails(g,name,full,ox,oy);bathDetails(g,name,full,ox,oy)}
  if(model!==existing&&['Oven stack','Microwave niche','Record cabinet'].includes(name))roomDetails(g,name,full,ox,oy);
  closetDetails(g,name,full,ox,oy,model===existing?0:model===office?1:2);
  fixturesDetails(g,name,full,ox,oy,model===existing?0:model===office?1:2);
  wcAndSinkDetails(g,name,full,ox,oy);
  // Replace only the three cutaway boards, retaining transom and hardware.
  const framed=full&&name.includes(' casing ')&&frameProfiles[name.split(' casing ')[0]];
  for(let [x,y,z,w,d,h,col,rad,type,a] of framed?boxes.slice(3):boxes){
   // Only the isolated kitchen cutaway clips the shared field at the entry.
   if(kShow()&&!exporting&&layer==='Floors'&&z>-.01){
    const edge=model.floors[5][3],lo=y-d/2,hi=Math.min(y+d/2,edge);
    if(hi<=lo)continue;
    y=(lo+hi)/2;d=hi-lo;
   }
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
   const meshShape=layer==='Floors'&&z>-.01?tileShape(x,y,w,h,d):shape(w,h,d,rad,type);
   const obj=new T.Mesh(meshShape,mat(col));obj.position.set(x-ox,z+h/2,oy-y);obj.rotation.y=a;obj.castShadow=layer!=='Floors'&&col!=='b8ddeb';obj.receiveShadow=true;g.add(obj);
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
 $('kcaption').textContent=kShow()?['The peninsula is 111 cm high, 20 cm above the main counter. Suspended fittings and the near wall are hidden in this view.', 'Upper cabinets 78 cm high. From left to right, 70 cm open shelves, an 80 cm cupboard and a 38 cm door. Dishwasher 60 cm wide.', 'Two 40 cm corner doors. Oven 60 cm wide. Microwave recess ≈ 50 cm high × 60 cm deep. Doors above the oven and fridge are 49 and 38 cm high.', 'Peninsula top 111 cm above the floor. The cabinet depth, overhang and shelf positions are estimated.',choice?'Peninsula 111 cm · Window return 91 cm. The 20 cm step is measured from a common floor level.':'Raised top 104 cm deep and 111 cm high. The lower counter is 91 cm high.'][kView]:'';
 document.querySelectorAll('[data-k]').forEach(b=>b.classList.toggle('active',kShow()&&+b.dataset.k===kView));
 const note=model===proposed?{
 0:extended?'A 54 cm leaf extends the table to 188 × 86 cm. Three seats on each side leave the hall end open.':'The 134 × 86 cm walnut table seats four. Switch to six to see the leaf and two extra chairs.',
 3:'Pull-out pantry drawers occupy the former washer bay beside the peninsula.',
 4:'Your 160 × 70 cm desk faces the charcoal wall. Opposite it, a 134 cm counter covers the washer and two sorting bins. Desk to folding counter ≈ 1.48 m. Roll the chair in for loading.',
 7:'The bed keeps its modeled 163 × 207 cm footprint. A 73 cm chest and round mirror replace the long wardrobe. The walk-in now holds the hanging clothes.',
 8:'A 1.04 m hanging rail at the back and shorter side shelves keep the entrance clear.',
 2:'The existing worktop, peninsula and cooking layout stay. Pantry drawers take the place of the washer.'}[focus]:{2:'Worktop ≈ '+Math.round(kit.width*100)+' cm along the back wall. Counter height 91 cm. Window return 65 × 121 cm. Raised counter 104 cm deep.',0:'TV wall from hall to window · 1.72 m + 2.40 m cabinet + 1.94 m = 6.06 m. Sony BRAVIA XR-77A80K · 172.2 × 99.8 × 5.4 cm without stand. The AC position is estimated.',4:'Earlier plan 3.80 × 3.00 m. Wardrobe 3.60 × 0.60 m, 2.35 m high. Right return 0.50 m. About '+sq(model.areas[4]-2.46)+' outside the wardrobe.',7:'Earlier plan 3.80 × 3.00 m plus the walk-in. Wardrobe 2.75 m overall, 2.35 m high. Four doors across 2.00 m, with a 50 cm angled mirror on the left. The end projects about 30 cm beyond the doors.',8:'Separate walk-in storage. Shelf depths and wall spans are estimated.'}[focus];
 $('mirrorControl').hidden=focus!==7||model===proposed;
 $('mirrorControl').textContent=mirrorOpen?'Close mirror door':'Open mirror door';
 if(note){const e=document.createElement('div');e.textContent=note;e.style.cssText='margin-top:6px;color:#466664';$('roomInfo').append(e)}
 Array.from($('areas').rows).forEach((row,i)=>row.classList.toggle('focused',i===focus));

 const q=model.rooms[focus],p=q?new T.Vector3(q[1],mode==='full'?1.30:mode==='plan'?0:[4,7].includes(focus)?1.18:.74,-q[2]):new T.Vector3((Math.max(4.68,model.rooms[4][1]+model.rooms[4][3]/2+.20)-model.rooms[0][3]-.20)/2,.45,-(model.rooms[8][2]+model.rooms[8][4]/2+model.rooms[2][2]-1.52)/2);
 const detail=mirrorOpen&&focus===7&&mode==='cut'&&$('fixed').checked;
 if(kShow()){
   const [xx,zz,yy]=[[(kit.startX+kit.windowX+.45)/2,1.43,1.11],[(kit.startX+kit.windowX)/2,.43,1.24],[kit.startX+.51,1.40,1.21],[kit.windowX-.26,2.12,1.32],[kit.windowX-.3,1.52,1.28]][kView];p.set(xx,yy,-kit.backY-zz)
 }
 if(detail)p.set(2.96,1.20,-2.96);
 const top=mode==='plan';camera.position.copy(p).add(kShow()?new T.Vector3(...[[14,18,-26],[.001,3,-30],[30,4,-2],[-30,6,11],[-30,.02,.001]][kView]):top?new T.Vector3(0,30,.00001):detail?new T.Vector3(-17,11,-23):focus===7?new T.Vector3(-6,18,-23):focus===4?new T.Vector3(10,30,-15):focus===8?new T.Vector3(8,32,17):new T.Vector3(-18,30,8));controls.target.copy(p);controls.enableRotate=!top;camera.zoom=1;camera.updateProjectionMatrix();controls.update();camera.updateMatrixWorld(true);
 let w=stage.clientWidth,h=stage.clientHeight;
 const corners=[];let sx=q?q[3]/2+.22:p.x+model.rooms[0][3]+.20,sy=q?q[4]/2+.22:model.rooms[8][2]+model.rooms[8][4]/2+.24+p.z;
 if(kShow()){[sx,sy]=[[kit.width/2+.69,1.64],[kit.width/2+.08,.65],[.64,1.56],[1.85,1.18],[1.29,1.72]][kView]}
 if(detail){sx=1.01;sy=.55}
 for(let i of [-1,1])for(let j of [-1,1])for(let z of [0,top?0:mode==='full'||kShow()||[4,7].includes(focus)?(kShow()&&[3,4].includes(kView)?2.76:2.6):1.48])corners.push(new T.Vector3(p.x+i*sx,z,p.z+j*sy).project(camera));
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

