// All walk-only resources live separately from the plan and the export scene.
// X and Y below are apartment metres. North on the map is negative Three.js Z.
const walkCam=new T.PerspectiveCamera(67,1,.025,36);
import {Reflector} from 'three/addons/objects/Reflector.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
// Keep mirrors on a camera-only layer to avoid a recursive chain of mirror passes.
walkCam.layers.enable(1);
// Reflector renders the full camera frustum. Distribute a fixed texture
// budget along the long edge of the viewport, especially on tall phones.
function sizeWalkMirror(mirror){
 const aspect=clamp(walkCam.aspect,.43,2.25);
 const pixels=mirror.userData.mirrorPixels;
 const height=Math.round(Math.sqrt(pixels/aspect));
 mirror.getRenderTarget().setSize(Math.round(height*aspect),height);
}
function addMirror(view,mesh){
 const name=mesh.parent.name;
 const config={
  'Entry mirror':[.974,.974,-Math.PI/2,.0026,true],
  'Vanity':[1.306,.827,Math.PI,.029,false],
  'Studio mirror':[1.62,1.978,0,.012,false],
  'Bronze round mirror':[.745,.745,Math.PI,.0235,true],
  'Angled mirror':[.495,2.30,Math.PI,.007,false]
 }[name];
 if(!config)return;
 const [w,h,angle,off,round]=config;
 const phone=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
 const geom=own(round?new T.CircleGeometry(w*.5,80):new T.PlaneGeometry(w,h));
 const mirror=own(new Reflector(geom,{color:0xb7bbbf,textureWidth:1,textureHeight:1,multisample:phone?0:Math.min(2,r.capabilities.maxSamples)}));
 mirror.getRenderTarget().texture.type=T.UnsignedByteType;
 mirror.userData.mirrorPixels=phone?960*640:1408*1024;
 sizeWalkMirror(mirror);
 mirror.layers.set(1);
 mirror.position.setFromMatrixPosition(mesh.matrixWorld);
 mirror.quaternion.setFromRotationMatrix(mesh.matrixWorld);
 mirror.rotateY(angle);mirror.translateZ(off);
 view.add(mirror)
}

const walkPanel=$('walkUI'),walkMap=$('walkMap'),stick=$('walkPad'),roomPicker=$('walkRoom');
const mapLayer=document.createElement('canvas');mapLayer.width=306;mapLayer.height=468;
const held=new Set(),clamp=T.MathUtils.clamp;
let walkScene,nav,walkRoom=-1,wx=0,wy=0,heading=0,pitch=0,walkTick=0,walkTime=0,stickX=0,stickY=0,look,thumb;
const walkOwned=[];
function own(o){walkOwned.push(o);return o}
function freeWalk(){
 clockFaces.delete('tv');clockFaces.delete('bedside');
 stopGarden();stopBodyIdle();
 for(const res of walkOwned)res.dispose();
 walkOwned.length=0;walkDoors.length=0;walkSwitches.length=0;clearWalkInteractives();clearWalkBody();walkScene=null;nav=null
}
const places=[
 [-1.04,1.04,-1.46,4.82,-.14],[-1.94,-2.52,-.14,-1.39,-.17],
 [-.95,-3.78,.34,-5.8,-.21],[2.37,-4.725,3.74,-4.14,-.154],
 [.67,-1.04,2.96,-1.57,-.21],[.61,.32,.50,3.4,-.16],
 [1.49,.87,3.76,1.29,-.21],[.75,3.46,2.65,4.99,-.21],
 [.83,6.07,.59,7.09,-.16],[1.20,2.229,2.17,2.24,-.635]
];
const floorIDs=[0,0,1,2,2,2,3,4,4,4,5,6,6,7,8,9];
function locate(x,y){
 if(x>=-3.78&&x<-.09&&y>=5.12&&y<5.43)return 0;
 for(let i=0;i<floorIDs.length;i++){
  const [l,b,r,t]=model.floors[i];if(x>=l&&x<=r&&y>=b&&y<=t)return floorIDs[i];
 }
 return -1;
}
// A 2 cm grid with rounded obstacle corners for a 32 cm diameter camera body.
// Generated from the displayed meshes, so edits, storage and extra seats all count.
function navigation(boxes){
 const W=480,H=740,S=50,open=new Uint8Array(W*H),ox=4.4,oy=6.8;
 const ix=x=>Math.round((x+ox)*S),iy=y=>Math.round((y+oy)*S);
 const layers=mapLayer.getContext('2d');layers.setTransform(30,0,0,-30,142,247);
 layers.clearRect(-5,-8,11,17);layers.fillStyle='#ede9dc';
 for(const [a,b,c,d] of model.floors){
  for(let j=iy(b);j<=iy(d);j++)open.fill(1,j*W+ix(a),j*W+ix(c)+1);
  layers.fillRect(a-.012,b-.012,c-a+.024,d-b+.024)
 }
 for(const [a,b,c,d,lo,hi,struct,rad=.16] of boxes){
  if(hi<.105||lo>1.69)continue;

  const L=Math.max(0,ix(a-rad)),R=Math.min(W-1,ix(c+rad)),D=Math.max(0,iy(b-rad)),U=Math.min(H-1,iy(d+rad));
  for(let j=D;j<=U;j++){
   let py=j/S-oy,dy=Math.max(b-py,0,py-d),span=Math.sqrt(Math.max(0,rad*rad-dy*dy));
   if(dy<rad&&L<=R)open.fill(0,j*W+Math.max(0,ix(a-span)),j*W+Math.min(W,ix(c+span)+1))
  }
  layers.fillStyle=struct?'#343d35':'#b7b3a3';layers.fillRect(a,b,c-a,d-b);
 }
 function ok(x,y){return open[iy(y)*W+ix(x)]===1}
 function nearest(x,y,radius=1.6,room=-1){
  if(ok(x,y)&&(room<0||locate(x,y)===room))return [x,y];
  let best=radius*radius,p=null,delta=Math.ceil(radius*S);
  for(let j=iy(y)-delta;j<=iy(y)+delta;j++)for(let i=ix(x)-delta;i<=ix(x)+delta;i++){
   if(open[j*W+i]!==1)continue;
   const a=i/S-ox,b=j/S-oy,dist=(x-a)**2+(y-b)**2;
   if(dist<best&&(room<0||locate(a,b)===room)){best=dist;p=[a,b]}
  }
  return p
 }
 // Ease around the foot corners and projecting sill. Only sidestep
 // through consecutive free cells that resolve a blocked forward step.
 function slide(x,y,forward,across,vertical=false){
  const here=vertical?x:y;
  if(model!==existing||!forward||Math.abs(forward)<.5*Math.abs(across))return here;
  if(vertical?(x<3.45||x>3.86||y<3.42||y>4.88):(x<1.43||x>3.82||y<3.22||y>3.65))return here;
  const dir=Math.sign(forward),clear=(d,v)=>vertical?ok(v,y+d):ok(x+d,v);
  for(const side of [1,-1]){
   if(across*side<-.45*Math.abs(forward))continue;
   for(let i=1;i<=6;i++){
    const next=here+side*i/S;
    if(!clear(0,next))break;
    if(clear(dir*.022,next))return here+side*Math.min(.018,Math.abs(forward))
   }
  }
  return here
 }
 return {ok,nearest,open,W,H,ix,iy,slide}
}
function mapPaint(){
 if(walkMap.hidden)return;
 const g=walkMap.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,306,468);g.drawImage(mapLayer,0,0);
 paintDoorsMap(g);
 g.translate(142+wx*30,247-wy*30);g.rotate(heading);
 const cone=g.createLinearGradient(0,0,0,-57);cone.addColorStop(0,'#ce6321fa');cone.addColorStop(1,'#d989370b');
 g.fillStyle=cone;g.beginPath();g.moveTo(0,0);g.arc(0,0,62,-2.34,-.805);g.fill();
 g.fillStyle='#be581d';g.lineWidth=3;g.strokeStyle='#fff';g.beginPath();g.moveTo(0,-16);g.lineTo(10,10);g.lineTo(0,7);g.lineTo(-10,10);g.closePath();g.fill();g.stroke()
}
// Batch static world-space geometry by tile and finish. Preserve the video sample UVs.
// A mipmapped occupancy volume shades corners and contacts without a shadow pass per frame.
function interior(source){
 dressWalk(source);
 refineFurniture(source);
 tailoredDetails(source);
 detailWashrooms(source);
 bathroomReturn(source);
 closeups(source);
 kitchenOpening(source);
 const view=new T.Scene(),boxes=[],bins=new Map(),doorGroups=new Map(),fanBlades=[],showerDoorMeshes=[],acBoxes=fitSplits(source);
 let tvScreenBox=null;
 view.background=new T.Color(0xf4f5f0);
 const contactField=floorContact();
 const V=20,X=184,Y=60,Z=288,voxels=new Uint8Array(X*Y*Z);
 // Stop the ceiling at each wall so it cannot project past the glazing.
 for(const [x,y,u,v] of model.floors){
  const lid=new T.Mesh(shape(u-x,.08,v-y,0,'b'),mat('f5f3ef'));
  lid.position.set((x+u)/2,2.64,-(y+v)/2);source.add(lid)
 }
 source.updateMatrixWorld(true);cornerTargets(source);collectWalkSwitches(source);
 // Use the actual frame footprint. Overhanging fabric and the broad
 // bounding box of a rotated mirror shouldn't close the aisle.
 const bed=source.getObjectByName('Double bed');
 function footprint(matrix,halfWidth,halfDepth,lo,hi,radius){
  const center=new T.Vector3().setFromMatrixPosition(matrix);
  const axis=new T.Vector3(1,0,0).transformDirection(matrix);
  // Rasterize thin slices in the part's local frame so rotations and moves
  // in the layout editor carry over into Walk.
  const slices=Math.abs(axis.x*axis.z)<.0001?1:Math.ceil(halfWidth*100);
  const step=halfWidth/slices;
  const dx=Math.abs(axis.x)*step+Math.abs(axis.z)*halfDepth;
  const dz=Math.abs(axis.z)*step+Math.abs(axis.x)*halfDepth;
  for(let i=0;i<slices;i++){
   const t=(2*i+1)*step-halfWidth,x=center.x+t*axis.x,y=-center.z-t*axis.z;
   boxes.push([x-dx,y-dz,x+dx,y+dz,lo,hi,false,radius])
  }
 }
 if(bed)footprint(bed.matrixWorld,.815,1.035,.055,.64,.074);
 const aabb=new T.Box3(),size=new T.Vector3(),center=new T.Vector3();
 source.traverse(o=>{
  if(o.userData.clockHead)liveHands(view,o);
  if(!o.isMesh||o.userData.staticPocket)return;
  if(o.parent.userData.layer==='Door leaves'){
   const dn=o.parent.name;
   if(!doorGroups.has(dn))doorGroups.set(dn,[]);
   doorGroups.get(dn).push(o);
   return
  }
  if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
  aabb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);aabb.getCenter(center);aabb.getSize(size);
  if(o.parent.name==='Room 2 fan'&&Math.max(size.x,size.z)>.30){fanBlades.push(o);return}
  if(o.parent.name==='Glass shower'&&size.x>.5&&size.x<.8&&size.z<.05){showerDoorMeshes.push(o);return}
  let {min:a,max:b}=aabb;
  const layer=o.parent.userData.layer,struct=['Walls','Doors','Windows','Door leaves'].includes(layer);
  if(layer!=='Floors'&&o.parent!==source&&a.y<.92)contactField.stamp(o);
  if(layer!=='Floors'&&o.parent!==source&&!o.userData.trim&&o.parent!==bed){
   // The shelves behind the mirror taper to the same diagonal edge.
   // Stamp each cross section instead of filling their empty front corner.
   if(o.parent.name==='Angled bay'&&o.geometry.type==='ExtrudeGeometry'){
    const {min,max}=o.geometry.boundingBox;
    const shape=o.geometry.parameters.shapes.getPoints();
    const rear=Math.min(...shape.map(p=>p.y));
    const depthAt=x=>Math.max(...shape.filter(p=>Math.abs(p.x-x)<.001).map(p=>p.y))-rear;
    const left=depthAt(min.x),right=depthAt(max.x);
    const count=Math.ceil((max.x-min.x)*50),step=(max.x-min.x)/count;
    for(let i=0;i<count;i++){
     const depth=left+(right-left)*(i+.5)/count;
     const slice=o.matrixWorld.clone().multiply(new T.Matrix4().makeTranslation(min.x+(i+.5)*step,0,-rear-depth/2));
     footprint(slice,step*.5,depth*.5,a.y,b.y,.105)
    }
   }else if(o.parent.name==='Angled mirror'){
    const dim=o.geometry.boundingBox.getSize(new T.Vector3());
    footprint(o.matrixWorld,dim.x/2,dim.z/2,a.y,b.y,.11)
   }else{
    const fitted=['Bay fittings','Bedroom end panel','Angled bay'].includes(o.parent.name);
    boxes.push([a.x,-b.z,b.x,-a.z,a.y,b.y,struct,fitted?.11:.16])
   }
  }
  if(!o.userData.fine&&!o.material.transparent&&Math.max(size.x,size.y,size.z)>.09){
   // Inset only the light blocker. The hard bounding box of tilted,
   // rounded upholstery otherwise casts a black rectangle onto the wall.
   if(o.userData.fabricKind===11){
    const inset=Math.min(.052,.21*Math.min(size.x,size.y,size.z));
    a.addScalar(inset);b.addScalar(-inset)
   }
   const cell=(v,off,max)=>clamp(Math.floor((v+off)*V),0,max-1);
   const x1=cell(a.x,4.3,X),x2=cell(b.x,4.3,X),y1=cell(a.y,.2,Y),y2=cell(b.y,.2,Y),z1=cell(a.z,7.8,Z),z2=cell(b.z,7.8,Z);
   for(let z=z1;z<=z2;z++)for(let y=y1;y<=y2;y++)voxels.fill(255,(z*Y+y)*X+x1,(z*Y+y)*X+x2+1)
  }
  if(o.material.name==='243449'&&o.parent.name==='Sony BRAVIA XR-77A80K'&&size.z>1.5){tvScreenBox=aabb.clone();addScreen(view,o,size,center)}
  if(['abc1c7','91aeba'].includes(o.material.name))addMirror(view,o);
  const m=o.material,key=(m.map?.uuid||'plain')+(m.transparent?'glass':'')+'_'+Math.floor(center.x/3)+'_'+Math.floor(center.z/3);
  if(!bins.has(key))bins.set(key,[]);
  bins.get(key).push(o)
 });
 nav=navigation(boxes);
 const occupancy=own(new T.Data3DTexture(voxels,X,Y,Z));occupancy.format=T.RedFormat;occupancy.unpackAlignment=1;
 occupancy.magFilter=T.LinearFilter;occupancy.minFilter=T.LinearMipmapLinearFilter;occupancy.generateMipmaps=true;occupancy.needsUpdate=true;
 const sun=makeSun();
 const deskLight=sun.uniforms.deskLight={value:new T.Vector4(0,0,0,0)};
 sun.uniforms.contactField={value:contactField.finish()};
 const finishes=new Map();
 function finish(m,dynamic=false,variant=''){
  const key=(m.map?m.map.uuid:m.transparent?'glass':'plain')+(m.normalMap?'_n'+m.normalMap.uuid:'')+(dynamic?'_dyn':'')+variant;
  if(finishes.has(key))return finishes.get(key);
  const defs=dynamic?{DYNAMIC:1}:{};
  if(variant)defs[variant]=1;
  if(!dynamic&&(variant==='AVATAR_HAIR'||variant==='AVATAR_WISP'))defs.RIGID=1;
  if(m.map===images.limestone||m.map===images.floor){defs.SAMPLED=1;defs.PORCELAIN=1}
  else if(m.map){defs.SAMPLED=1}
  else if(m.transparent){defs.GLAZING=1}
  if(m.normalMap)defs.NORMALMAP=1;
  const surf=own(new T.ShaderMaterial({
   uniforms:{...sun.uniforms,volume:{value:occupancy},videoSample:{value:m.map||null},normalSample:{value:m.normalMap||null},repeatUV:{value:m.map?.repeat||new T.Vector2(1,1)},offsetUV:{value:m.map?.offset||new T.Vector2()}},
   defines:defs,
   transparent:m.transparent,depthWrite:!m.transparent,
   vertexShader:`
    uniform float zoneOn[17];
    attribute vec3 tint;
    attribute vec3 finishInfo;
    varying vec3 P,N,C,F;
    varying vec2 UV;
    #ifdef DYNAMIC
     #include <skinning_pars_vertex>
     #include <morphtarget_pars_vertex>
    #endif
    void main(){
     C=tint;F=finishInfo;UV=uv;
     #ifdef DYNAMIC
      vec3 objectNormal=normal;
      vec3 transformed=position;
      #include <morphnormal_vertex>
      #include <morphtarget_vertex>
      #include <skinbase_vertex>
      #include <skinnormal_vertex>
      #include <skinning_vertex>
      vec4 wp=modelMatrix*vec4(transformed,1.);
      P=wp.xyz;N=normalize(mat3(modelMatrix)*objectNormal);
      gl_Position=projectionMatrix*viewMatrix*wp;
     #elif defined(RIGID)
      vec4 wp=modelMatrix*vec4(position,1.);
      P=wp.xyz;N=normalize(mat3(modelMatrix)*normal);
      gl_Position=projectionMatrix*viewMatrix*wp;
     #else
      P=position;N=normal;
      // Rock the white paddle about its centre without rebuilding the static scene.
      if(F.z<-.5){
       float tilt=.087*(2.*zoneOn[int(-F.z-1.)]-1.);
       P.xz+=uv*tilt;
       N.y-=tilt*length(N.xz);
       N=normalize(N);
       F.z=0.;
      }
      gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
     #endif
    }`,
   fragmentShader:`
    precision highp sampler3D;
    uniform sampler3D volume;
    #ifdef SAMPLED
     uniform sampler2D videoSample;
     uniform vec2 repeatUV,offsetUV;
    #endif
    #ifdef NORMALMAP
     uniform sampler2D normalSample;
    #endif
    varying vec3 P,N,C,F;
    varying vec2 UV;
    float soft(vec3 p,float level){
     return textureLod(volume,(p+vec3(4.3,.2,7.8))/vec3(9.2,3.,14.4),level).r;
    }
    /* LIGHTING */
`
  }));
  finishes.set(key,surf);return surf
 }
 for(const list of bins.values()){
  let count=0,faces=0;
  for(const {geometry:g} of list){count+=g.attributes.position.count;faces+=g.index?.count||g.attributes.position.count}
  const pos=new Float32Array(count*3),norm=new Float32Array(count*3),uv=new Float32Array(count*2),color=new Float32Array(count*3),props=new Float32Array(count*3),idx=new Uint32Array(faces);
  const tmp=new T.Vector3();let base=0,offset=0;
  for(const {geometry:g,matrixWorld:matrix,material:m,parent,userData} of list){
   const a=g.attributes,n=a.position.count;
   const grain=userData.wood||parent.name==='WC cabinet'||['794931','513425','986641','ba8c62','905836'].includes(m.name);
   const cloth=userData.cloth||/sofa|ottoman|curtain|upholster|linen|window returns|double bed|rug/i.test(parent.name);
   const emit=['ffce84','ffedcb','fff6e5'].includes(m.name)||(parent.name==='Closet light'&&m.name==='fbfaf6')||(parent.name==='Room 2 fan'&&m.name==='fbfaf6');
   let zone=userData.lightZone!==undefined?userData.lightZone:-1;
   if(zone<0&&emit){
    if(parent.name==='Living discs'){
     tmp.fromBufferAttribute(a.position,0).applyMatrix4(matrix);
     zone=tmp.z>0?1:tmp.z< -4?10:0
    }else if(parent.name==='Closet light'||/Closet/i.test(parent.name))zone=8;
    else if(parent.name==='Three pendants')zone=13;
    else if(parent.name==='Room 2 fan')zone=6;
    else if(parent.name==='Vanity')zone=14;
    else zone=({'Entry storage':11,'Entry lighting':1,'Floating shoe cabinet':11,'Entry bench':11,'Hall lighting':3,
     'Bedside globe -1':9,'Bedside globe 1':15,'Headboard wall':7,'Living wall':0,'Dining light':16,
     'Folding counter':6,'Office wall':6})[parent.name]??-1;
   }
   const lightProp=userData.emitter||(zone>=0?10+zone:emit?1:(m.emissive.r+m.emissive.g+m.emissive.b)>.05?.35:0);
   for(let i=0;i<n;i++){
    const k=3*(base+i);
    tmp.fromBufferAttribute(a.position,i).applyMatrix4(matrix).toArray(pos,k);
    tmp.fromBufferAttribute(a.normal,i).transformDirection(matrix).toArray(norm,k);
    m.color.toArray(color,k);
    if(userData.fabricShade){const f=userData.fabricShade[i];color[k]*=f;color[k+1]*=f;color[k+2]*=f}
    props[k]=1-m.roughness+m.metalness;props[k+1]=lightProp;props[k+2]=userData.fabricKind||(/rug/i.test(parent.name)?5:grain?1:cloth?2:0)
   }
   const sw=userData.switchInfo;
   if(sw&&sw.zone>=0){
    const axis=sw.face[1]==='x'?0:1,sign=(sw.face[0]==='+'?1:-1)*(axis?-1:1);
    for(let i=base;i<base+n;i++){
     props[3*i+2]=-1-sw.zone;
     uv[2*i+axis]=sign*(pos[3*i+1]-matrix.elements[13])
    }
   }else if(a.uv)uv.set(a.uv.array,base*2);
   if(g.index){for(let i of g.index.array)idx[offset++]=base+i}
   else for(let i=0;i<n;i++)idx[offset++]=base+i;
   base+=n
  }
  const geo=own(new T.BufferGeometry());
  for(const [k,arr] of Object.entries({position:pos,normal:norm,tint:color,finishInfo:props,uv}))geo.setAttribute(k,new T.BufferAttribute(arr,k==='uv'?2:3));
  geo.setIndex(new T.BufferAttribute(idx,1));view.add(new T.Mesh(geo,finish(list[0].material)))
 }
 const shell=new T.Scene();
 shell.children=view.children.filter(o=>o.isMesh&&!o.isReflector&&!o.material.transparent);
 if(tvScreenBox){
  const sofa=source.getObjectByName(choice===0?'Sectional sofa':'Linen sofa');
  if(sofa){
   view.userData.sofa=sofa.localToWorld(new T.Vector3(-.08,1.10,0));
   view.userData.screen=tvScreenBox.getCenter(new T.Vector3())
  }
 }
 view.userData.sunAngle=()=>sun.bake(shell);
 view.userData.sunAngle();buildWalkDoors(view,doorGroups,finish,own);buildWalkInteractives(view,{deskLight,fanBlades,showerDoorMeshes,tvScreenBox,acBoxes,stereo:source.getObjectByName('Record cabinet')},finish,own);addOutside(view);tileReflections(view,source);buildWalkBody(view,finish,own);
 view.userData.draw=createWalkLens();return view
}
// Idle animation runs only while the living window intersects the camera.
// During input, the regular Walk render loop supplies the same wind updates.
const stillGarden=matchMedia('(prefers-reduced-motion: reduce)');
const gardenFrustum=new T.Frustum(),gardenMatrix=new T.Matrix4();
const openingBox=new T.Box3(new T.Vector3(-3.69,.3,-7.1),new T.Vector3(-.09,2.4,-6.94));
let gardenFrame=0,windStamp=0;
function stopGarden(){
 cancelAnimationFrame(gardenFrame);gardenFrame=0
}
function moveGarden(time){
 const seconds=time*.001;
 const gust=walkAudio.gardenGust()??(.42+.27*Math.sin(seconds*1.36)+.19*Math.sin(seconds*2.79));
 const v=gardenWind.value;
 v.y=T.MathUtils.damp(v.y,gust,6,Math.min(.25,(time-windStamp)*.001));
 v.x=seconds;windStamp=time
}
function idleGarden(time){
 gardenFrame=0;
 if(!walking||!walkScene||document.hidden||stillGarden.matches)return;
 if(!walkTick&&time-windStamp>=1000/24-1){
  moveGarden(time);
  walkScene.userData.draw(walkScene)
 }
 gardenFrame=requestAnimationFrame(idleGarden)
}
function updateGarden(){
 if(stillGarden.matches||document.hidden||!walking||wx>=0||wy< -3.24||windowLight.value.y<.025||windowLight.value.x<.025){
  stopGarden();return
 }
 walkCam.updateMatrixWorld();
 gardenMatrix.multiplyMatrices(walkCam.projectionMatrix,walkCam.matrixWorldInverse);
 gardenFrustum.setFromProjectionMatrix(gardenMatrix);
 if(!gardenFrustum.intersectsBox(openingBox)){stopGarden();return}
 moveGarden(performance.now());
 if(!gardenFrame)gardenFrame=requestAnimationFrame(idleGarden)
}
function gardenVisibility(){if(walking&&walkScene){updateGarden();updateBodyIdle()}}
let bodyIdleFrame=0,bodyIdleStamp=0;
function stopBodyIdle(){cancelAnimationFrame(bodyIdleFrame);bodyIdleFrame=0}
function idleBody(time){
 bodyIdleFrame=0;
 if(!walking||!walkScene||document.hidden||stillGarden.matches)return;
 if(!walkTick&&time-bodyIdleStamp>=1000/24-1){
  bodyIdleStamp=time;
  syncWalkBody();
  walkScene.userData.draw(walkScene)
 }
 bodyIdleFrame=requestAnimationFrame(idleBody)
}
function updateBodyIdle(){
 if(stillGarden.matches||document.hidden||!walking||!walkScene){stopBodyIdle();return}
 const mirrorVisible=walkScene.children.some(o=>o.isReflector&&o.visible&&!o.userData.floor&&!o.userData.afterDark);
 if(!seated&&!mirrorVisible&&pitch>=-.65){stopBodyIdle();return}
 if(!bodyIdleFrame){bodyIdleStamp=performance.now();bodyIdleFrame=requestAnimationFrame(idleBody)}
}
document.addEventListener('visibilitychange',gardenVisibility);
stillGarden.addEventListener('change',gardenVisibility);
let seated=false;
function sofaView(channel=0){
 const seat=walkScene.userData.sofa;
 if(!seat)return;
 seated=true;cornerSwitches.hidden=true;
 wx=seat.x;wy=-seat.z;
 if(channel===1||channel===2){
  const tv=walkInteractives.find(i=>i.id==='tv');
  if(tv)for(let i=0;i<2&&tv.state!==channel;i++)tv.toggle()
 }
 const aim=walkScene.userData.screen.clone().sub(seat);
 // Preserve the approved wide view. Aim directly at the TV on narrow
 // screens or when the sofa has been moved in the layout editor.
 const straight=walkCam.aspect>=1.3&&Math.abs(aim.z)<.4&&aim.x>2.9;
 heading=straight?Math.PI/2:Math.atan2(aim.x,-aim.z);
 pitch=straight?.01:Math.atan2(aim.y,Math.hypot(aim.x,aim.z));
 syncWalkBody(true);
 walkDraw()
}
function walkDraw(){
 if(!walkScene)return;
 // Widen just enough to keep the two wall speakers visible in portrait.
 const fov=seated?Math.max(standingFov,Math.min(102,360/Math.PI*Math.atan(.495/walkCam.aspect))):standingFov;
 if(walkCam.fov!==fov){walkCam.fov=fov;walkCam.updateProjectionMatrix()}
 walkCam.position.set(wx,seated?walkScene.userData.sofa.y:1.58,-wy);walkCam.rotation.set(pitch,-heading,0,'YXZ');
 syncWalkBody();
 walkScene.userData.court.visible=wy<.3;
 walkScene.userData.street.visible=wx<.13||wy<.98;
 walkScene.background.setHex(daylight.value?0xe9eff4:0x1d2c45);
 if(!cornerSwitches.hidden){
  const facing=new T.Vector3(-3.1,1.25,-.38).project(walkCam);
  if(facing.z<0||facing.z>1||Math.abs(facing.x)>1.15||Math.abs(facing.y)>1.15||wy>3.2){
   cornerSwitches.hidden=true;roomPicker.value=String(walkRoom)
  }
 }
 const id=locate(wx,wy);
 if(id>=0&&id!==walkRoom){walkRoom=id;roomPicker.value=String(id)}
 if(seated)roomPicker.value='-4';
 updateWindowUI();
 walkAudio.listen();updateGarden();
 for(const o of walkScene.children){
  if(o.isReflector)o.visible=o.userData.floor?pitch<.58:o.userData.afterDark?daylight.value===0&&o.position.distanceToSquared(walkCam.position)<48:o.position.distanceToSquared(walkCam.position)<20
 }
 updateBodyIdle();
 walkScene.userData.draw(walkScene);mapPaint()
}
let standingFov=walkCam.fov;
function walkResize(){
 const a=stage.clientWidth/stage.clientHeight;
 walkCam.aspect=a;
 for(const o of walkScene?.children||[])if(o.userData.mirrorPixels)sizeWalkMirror(o);
 standingFov=clamp(360/Math.PI*Math.atan(1.13/a),56,82);walkCam.updateProjectionMatrix();walkDraw()
}
function jump(id){
 seated=false;
 cornerSwitches.hidden=true;
 const [x,y,tx,ty,tilt]=(choice===0&&id===2)?[.32,-4.08,3.55,-4.10,-.065]:(choice===0&&id===1)?[-1.135,-1.20,-1.984,-3.44,-.15]:places[id];
 const point=nav.nearest(x,y,3.2,id);
 if(point){
  [wx,wy]=point;pitch=tilt;heading=Math.atan2(tx-wx,ty-wy)
 }
 walkRoom=-1;syncWalkBody(true);walkDraw()
}
function walkBuild(keep=false){
 const keepSeat=keep&&seated;
 const channel=keepSeat?walkInteractives.find(i=>i.id==='tv')?.state:0;
 seated=false;
 freeWalk();walkScene=interior(create(true,true));
 roomPicker.replaceChildren(...model.rooms.map((q,i)=>new Option(q[0],i)),new Option('Reset viewpoint','-1'));
 roomPicker.add(new Option('Living room window','-3'),1);
 if(walkScene.userData.sofa)roomPicker.add(new Option('Sofa · TV view','-4'),1);
 if(choice===0)roomPicker.add(new Option('Desk corner','-2'),1);
 $('walkLayout').value=String(choice);
 if(keepSeat&&walkScene.userData.sofa){walkRoom=-1;sofaView(channel);return}
 const p=keep&&nav.nearest(wx,wy,1.6,locate(wx,wy));
 walkRoom=-1;
 if(p){[wx,wy]=p;walkDraw()}else jump(focus<0?0:focus);
}
let mapConfigured=false;
function enterWalk(directLink=false){
 if(walking)return;
 clean();walking=true;controls.enabled=false;
 walkPanel.hidden=false;document.body.classList.add('walking');
 if(!mapConfigured){
  mapConfigured=true;
  if((navigator.maxTouchPoints>0||innerWidth<590)&&!walkMap.hidden)$('mapToggle').click()
 }
 r.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(2200000/(stage.clientWidth*stage.clientHeight))));
 resize();walkBuild();walkAudio.enter(directLink===true);
 canvas.tabIndex=0;canvas.focus({preventScroll:true})
}
function stopMove(){
 held.clear();look=thumb=null;stickX=stickY=0;
 stick.lastElementChild.style.transform='';
 cancelAnimationFrame(walkTick);walkTick=walkTime=0;syncWalkBody(true)
}
function exitWalk(){
 if(!walking)return;
 if(location.hash==='#walk'){try{history.replaceState(null,'',location.href.split('#')[0])}catch{location.hash=''}}
 if(walkPanel.classList.contains('cleanWalk'))$('walkClean').click();
 showWindowSettings(false);walkAudio.exit();stopMove();lampTap=null;canvas.style.removeProperty('cursor');canvas.removeAttribute('title');walking=false;freeWalk();walkPanel.hidden=true;document.body.classList.remove('walking');controls.enabled=true;
 r.setPixelRatio(Math.min(2,devicePixelRatio));canvas.removeAttribute('tabindex');resize();$('walk').focus({preventScroll:true})
}
function walkOk(nx,ny){return nav.ok(nx,ny)&&doorsOk(nx,ny)}
function tick(t){
 walkTick=0;
 if(!walking)return;
 const dt=walkTime?clamp((t-walkTime)*.001,0,.076):.016;walkTime=t;
 const doorsMoving=stepDoors(dt);
 const interMoving=stepInteractives(dt);
 const down=k=>Number(held.has(k));
 heading+=dt*1.66*(down('ArrowRight')-down('ArrowLeft'));
 pitch=clamp(pitch+dt*1.14*(down('KeyR')-down('KeyF')),-1.41,1.37);
 const f=down('KeyW')+down('ArrowUp')-down('KeyS')-down('ArrowDown')+stickY;
 const side=down('KeyD')-down('KeyA')+stickX;
 if(seated&&(f||side)){
  const p=nav.nearest(wx,wy,2,0);
  if(!p){jump(0);return}
  seated=false;[wx,wy]=p;walkRoom=-1
 }
 const step=dt*(held.has('ShiftLeft')||held.has('ShiftRight')?2.55:1.32)/Math.max(1,Math.hypot(f,side));
 const dx=step*(f*Math.sin(heading)+side*Math.cos(heading)),dy=step*(f*Math.cos(heading)-side*Math.sin(heading));
 const ox=wx,oy=wy,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.016));
 for(let i=0;i<n;i++){
  if(walkOk(wx+dx/n,wy))wx+=dx/n;
  else{
   const slideY=nav.slide(wx,wy,dx/n,dy/n);
   if(slideY!==wy&&walkOk(wx,slideY)){wy=slideY;continue}
  }
  if(walkOk(wx,wy+dy/n))wy+=dy/n
  else{
   const slideX=nav.slide(wx,wy,dy/n,dx/n,true);
   if(slideX!==wx&&walkOk(slideX,wy))wx=slideX
  }
 }
 const moved=Math.hypot(wx-ox,wy-oy),fwdDot=(wx-ox)*Math.sin(heading)+(wy-oy)*Math.cos(heading);
 const sideDot=(wx-ox)*Math.cos(heading)-(wy-oy)*Math.sin(heading);
 walkAudio.stepDist(moved,dt);
 const bodyMoving=stepWalkBody(dt,moved,fwdDot,sideDot);
 walkDraw();
 if(doorsMoving||interMoving||bodyMoving||held.size>Number(held.has('ShiftLeft'))+Number(held.has('ShiftRight'))||stickX||stickY)walkTick=requestAnimationFrame(tick);else walkTime=0
}
function updateWalk(){if(!walkTick)walkTick=requestAnimationFrame(tick)}
const keys=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyR','KeyF','ShiftLeft','ShiftRight']);
window.addEventListener('keydown',e=>{
 if(!walking||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();exitWalk();return}
 if((e.target.tagName==='SELECT'||e.target.type==='range')&&e.code.startsWith('Arrow'))return;
 if(e.code==='KeyH'&&!e.repeat)$('walkClean').click();
 if(e.code==='KeyM'&&!e.repeat)$('mapToggle').click();
 if(!keys.has(e.code))return;
 walkAudio.unlock();e.preventDefault();e.stopImmediatePropagation();held.add(e.code);updateWalk()
},true);
window.addEventListener('keyup',e=>held.delete(e.code));
window.addEventListener('blur',stopMove);
document.addEventListener('visibilitychange',stopMove);
canvas.addEventListener('pointerdown',e=>{
 if(!walking||look||e.button!==0)return;
 walkAudio.unlock();beginCornerTap(e);
 e.preventDefault();e.stopImmediatePropagation();canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
 look={id:e.pointerId,x:e.clientX,y:e.clientY}
},true);
canvas.addEventListener('pointermove',e=>{
 if(!walking||look?.id!==e.pointerId)return;
 const gain=2.24/Math.min(1040,Math.max(435,canvas.clientWidth));
 heading+=(e.clientX-look.x)*gain;pitch=clamp(pitch-(e.clientY-look.y)*gain,-1.41,1.37);
 look.x=e.clientX;look.y=e.clientY;updateWalk()
});
function steer(e){
 if(e.pointerId!==thumb)return;
 const b=stick.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2;
 const len=Math.hypot(x,y),radius=b.width*.33,scale=Math.max(len,radius);
 stickX=len<3?0:x/scale;stickY=len<3?0:-y/scale;
 stick.lastElementChild.style.transform='translate('+stickX*radius+'px,'+(-stickY*radius)+'px)';updateWalk()
}
stick.onpointerdown=e=>{if(thumb!=null)return;walkAudio.unlock();e.preventDefault();stick.setPointerCapture(e.pointerId);thumb=e.pointerId;steer(e)};
stick.onpointermove=steer;
for(const name of ['lostpointercapture','pointerup','pointercancel']){
 canvas.addEventListener(name,e=>{if(look?.id===e.pointerId)look=null});
 stick.addEventListener(name,e=>{if(thumb===e.pointerId){thumb=null;stickX=stickY=0;stick.lastElementChild.style.transform=''}})
}
walkMap.onclick=e=>{
 const b=walkMap.getBoundingClientRect(),x=((e.clientX-b.left)*306/b.width-142)/30,y=(247-(e.clientY-b.top)*468/b.height)/30;
 const p=nav.nearest(x,y,.52,locate(x,y));
 if(p){seated=false;walkRoom=-1;[wx,wy]=p;walkDraw()}
};
$('mapToggle').onclick=()=>{
 walkMap.hidden=!walkMap.hidden;$('mapToggle').setAttribute('aria-expanded',String(!walkMap.hidden));
 $('mapToggle').lastElementChild.textContent=walkMap.hidden?'+':'−';mapPaint()
};
roomPicker.onchange=()=>{
 stopMove();
 const id=Number(roomPicker.value);
 if(id===-4)sofaView();
 else if(id===-3){seated=false;jumpToWindow()}
 else if(id===-2){seated=false;jumpToDesk()}
 else jump(id<0?Math.max(0,walkRoom):id);
 canvas.focus({preventScroll:true})
};
$('walkLayout').onchange=()=>{
 stopMove();switchLayout(+$('walkLayout').value);controls.enabled=false;walkBuild(true);canvas.focus({preventScroll:true})
};
$('walkExit').onclick=exitWalk;
$('walkClean').onclick=()=>{
 const hide=walkPanel.classList.toggle('cleanWalk');
 $('walkClean').setAttribute('aria-pressed',String(hide));
 $('walkClean').setAttribute('aria-label',hide?'Show controls':'Hide controls');
 $('walkClean').title=hide?'Show controls (H)':'Hide controls (H)';
 canvas.focus({preventScroll:true})
};
let toastTimer;
$('walkShare').onclick=async()=>{
 const url=location.protocol==='file:'?new URL('https://menny1337.github.io/apartment-layouts/'):new URL(location.pathname,location.origin);
 url.searchParams.set('layout',['original','office','studio'][choice]);
 if(choice&&extended)url.searchParams.set('seats','6');
 if(choice===2&&working)url.searchParams.set('setup','hobby');
 url.searchParams.set('light',golden.value?'gold':daylight.value?'day':'night');
 if(seated){
  url.searchParams.set('seat','sofa');
  const tv=walkInteractives.find(i=>i.id==='tv');
  if(tv?.state)url.searchParams.set('tv',String(tv.state))
 }
 url.searchParams.set('view',[wx,wy,heading%(2*Math.PI),pitch].map(x=>x.toFixed(4)).join(','));
 url.searchParams.set('window',[windowLight.value.x,windowLight.value.y].map(f=>Math.round(f*100)).join(','));
 if(walkInteractives.some(it=>it.id==='bath_heater'&&it.state))url.searchParams.set('heater','on');
 if(!walkAudio.info().musicOn)url.searchParams.set('music','off');url.hash='walk';
 try{
  await navigator.clipboard.writeText(url.href);
  $('walkToast').textContent='View link copied';
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('walkToast').textContent='',2200)
 }catch{window.prompt('Copy this view link',url.href)}
 canvas.focus({preventScroll:true})
};
let capturing=false;
function walkMessage(text){
 $('walkToast').textContent=text;
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('walkToast').textContent='',2400)
}
$('walkSave').onclick=()=>{
 if(capturing||!walkScene)return;
 const w=stage.clientWidth,h=stage.clientHeight,ratio=r.getPixelRatio();
 if(!w||!h)return;
 const mobile=navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches;
 // Limit peak render-target memory on phones. The browser snapshots the
 // pixels during toBlob(), so we can restore the interactive size immediately.
 const longest=mobile?1920:2880,area=mobile?2073600:4540000;
 const quality=Math.max(ratio,Math.min(longest/Math.max(w,h),Math.sqrt(area/(w*h)),r.capabilities.maxTextureSize/Math.max(w,h)));
 const name='Apartment-'+$('walkLayout').selectedOptions[0].text+'-'+roomPicker.selectedOptions[0].text+'-'+(golden.value?'Golden hour':daylight.value?'Daylight':'Evening')+'.png';
 capturing=true;
 try{
  r.setDrawingBufferSize(w,h,quality);walkDraw();
  const dims=canvas.width+' × '+canvas.height;
  canvas.toBlob(blob=>{
   capturing=false;
   if(!blob){walkMessage('Couldn’t save this view');return}
   const link=document.createElement('a');
   link.href=URL.createObjectURL(blob);link.download=name;
   document.body.append(link);link.click();link.remove();
   setTimeout(()=>URL.revokeObjectURL(link.href),30000);
   walkMessage('PNG · '+dims)
  },'image/png')
 }catch{capturing=false;walkMessage('Couldn’t save this view')}
 finally{
  r.setDrawingBufferSize(w,h,ratio);
  if(walking)walkDraw();
  canvas.focus({preventScroll:true})
 }
};

$('walkSound').onclick=()=>{walkAudio.toggleSound();canvas.focus({preventScroll:true})};
$('walkMusic').onclick=()=>{walkAudio.toggleMusic();canvas.focus({preventScroll:true})};
$('walk').onclick=enterWalk;
function walkLink(){
 if(location.hash!=='#walk'||document.querySelector('dialog[open]')||walking)return;
 const query=new URLSearchParams(location.search);
 const layout=['original','office','studio'].indexOf(query.get('layout'));
 if(layout>=0&&choice!==layout)switchLayout(layout);
 if(choice&&extended!==(query.get('seats')==='6'))$(extended?'four':'six').click();
 if(choice===2&&working!==(query.get('setup')==='hobby'))$(working?'exercise':'make').click();
 const light=query.get('light');
 if(light==='gold'||light==='night'||light==='day')setLighting(light==='gold'?'gold':light==='day');
 const setting=query.get('window');
 if(setting&&/^\d{1,3},\d{1,3}$/.test(setting)){
  const [a,b]=setting.split(',').map(v=>clamp(Number(v)/100,0,1));windowLight.value.set(a,b)
 }
 enterWalk(true);
 if(query.get('heater')==='on'){
  const heat=walkInteractives.find(it=>it.id==='bath_heater');
  if(heat){heat.state=heaterLevel.value=1;walkDraw()}
 }
 if(query.get('seat')==='sofa'&&walkScene.userData.sofa)sofaView(Number(query.get('tv')));
 const point=(query.get('view')||'').split(',').map(Number);
 if(point.length===4&&point.every(Number.isFinite)){
  const [x,y,h,t]=point;
  if(Math.abs(x)<5&&Math.abs(y)<8&&Math.abs(t)<1.415&&Math.abs(h)<6.29&&(seated||walkOk(x,y))){
   if(!seated){wx=x;wy=y}heading=h;pitch=t;walkDraw()
  }
 }
}
mapsDone.then(walkLink);
window.addEventListener('hashchange',()=>mapsDone.then(walkLink));


// Use the same camera and settings for gallery views and their shared links.
document.addEventListener('startwalk',({detail:[key,x,y,h,t,light,room]})=>{
 if(choice&&['Dining','Six'].includes(key)&&extended!==(key==='Six'))$(key==='Six'?'six':'four').click();
 if(choice===2&&['Make','Activity'].includes(key)&&working!==(key==='Make'))$(key==='Make'?'make':'exercise').click();
 setLighting(light==='Gold'?'gold':light==='Day');
 enterWalk();
 if(key==='Sofa'&&walkScene.userData.sofa){sofaView(1);return}
 const point=nav.nearest(x,y,.65,room);
 if(point&&walkOk(...point)){[wx,wy]=point;heading=h;pitch=t;walkDraw()}else jump(room);
 if(key==='Corner'){
  const heat=walkInteractives.find(it=>it.id==='bath_heater');
  if(heat&&!heat.state)toggleInteractive(heat)
 }
});
