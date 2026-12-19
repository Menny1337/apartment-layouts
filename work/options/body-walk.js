// First-person rigged avatar for Walk mode.
// Base geometry and skeleton derived from the Microsoft Rocketbox Avatar Library
// (Male_Adult_16), Copyright (c) 2020 Microsoft, MIT License:
// https://github.com/microsoft/Microsoft-Rocketbox
// Textures are customized to match the user's likeness and casual outfit.
// AvatarHead renders on layer 2 (reflection-only) so mirrors, TV glass, night panes
// and floor sheen show the full person while walkCam never clips.
// AvatarBody and contact shadows render on layer 0 (visible in mirrors & look-down).
let walkBody=null;
let avatarGlbBuffer=null;

// Shape the Rocketbox head in bind space, in millimetres. Keep the original
// UVs, skin weights and split normals at the hair, ear and eyelid seams.
function sculptWalkHead(geo){
 const ramp=(lo,hi,t)=>T.MathUtils.smoothstep(t,lo,hi);
 const bell=t=>Math.exp(-t*t);
 function shape(x,y,z){
  const w=Math.abs(x),side=Math.tanh(x/9);
  const front=ramp(35,95,z),face=ramp(1515,1580,y);
  const ear=ramp(75,89,w)*bell((y-1665)/55);
  const crown=ramp(1740,1810,y);
  const jaw=front*bell((y-1585)/39);
  const brow=front*bell((y-1700)/12);
  const eye=front*bell((y-1683)/17)*bell((w-34)/26);
  const nose=ramp(112,144,z)*bell((y-1649)/30)*bell(x/23);
  const corner=front*bell((w-29)/15)*bell((y-1611)/15);

  // Jaw, cheeks and chin.
  let dx=-.155*x*face+.18*x*jaw*bell(x/41);
  // Ease the uniform squeeze through the temples and cheekbones.
  dx+=.035*x*bell((y-1674)/78)*ramp(36,65,w)*(1-ramp(72,88,w));
  dx+=.071*x*bell((y-1606)/51)*ramp(9,54,z);
  let dy=front*(-4.2*bell((y-1592)/61)-1.5*jaw*bell((w-26)/15));
  dx+=.098*x*front*bell((y-1579)/20)*bell((w-22)/22);
  let dz=4*jaw-1.5*front*bell((w-48)/19)*bell((y-1630)/32);
  dz+=front*bell((y-1661)/18)*bell((w-36)/22)*2.2;

  // Keep the earlobes close to the jaw while flaring the upper ear.
  const lobe=ramp(64,77,w)*bell((z-23)/26)*bell((y-1642)/28);
  dx+=side*(ear*(8-.6*ramp(1660,1682,y))+lobe*3);
  dy+=ear*(12-side*1.3)+lobe*1.5;

  // Open the lids slightly. Keep the slight difference in brow height.
  dx+=side*eye*(7.6+.29*(w-34));
  dy+=eye*((y-1685)*.14+1.42*bell((y-1689)/5)-.75-.5*side);
  dy+=brow*(.2+3.6*ramp(14,44,w)+1.1*bell((w-18)/18)-1.8*bell((w-46)/15));
  dy+=brow*((1-side)*.65*bell((w-43)/11)-(1+side)*.725);
  dz-=brow+1.4*eye;

  // A relaxed closed smile with a slight lift at the corners.
  // Spread the closure across the vermilion so its slope never folds the lip.
  const lips=front*bell(x/29)*bell((y-1615)/7);
  dx+=side*corner*2.1;
  dy+=corner*(5.6+x*.018)-lips*1.35*Math.tanh((y-1615.6)/2.6);

  // Carry the slight smile into the cheeks and lower lids.
  dy+=front*bell(x/22)*bell((y-1605)/9)*2.2;
  dy+=front*bell((w-40)/23)*bell((y-1650)/25)*1.45;

  // Shape the nostril wings independently of the bridge and round the tip.
  dx+=.14*x*nose+front*bell((y-1636)/55)*bell(x/40)*1.7;
  dx+=side*front*(2.6*bell((w-15)/9)*bell((y-1639)/12)
                 +1.7*bell((w-19)/7)*bell((y-1635)/10));
  dy-=nose*5.7+1.2*front*bell(x/9)*bell((y-1634)/7);
  dz+=nose*(2.5-3.25*bell(x/8));

  // Taper the nape into the neck below the occipital ridge.
  dz+=5.5*bell((y-1627)/37)*(1-ramp(-35,17,z));
  dx-=.037*x*bell((y-1645)/47)*(1-ramp(-20,10,z));

  // Short faded sides and a swept, slightly asymmetric wave over the forehead.
  dx+=crown*(-.03*x+2);
  dx+=side*ramp(42,76,w)*ramp(1672,1738,y)*bell((y-1749)/57)*(1+10*ramp(-12,44,z));
  dy+=crown*(-17+.08*x)+front*bell((y-1754)/23)*7;
  dz-=crown*front*3;
  return new T.Vector3(x+dx,y+dy,z+dz);
 }
 const {position,normal,uv}=geo.attributes;
 const jacobian=new T.Matrix4(),normalMatrix=new T.Matrix3(),n=new T.Vector3();
 for(let i=0;i<position.count;i++){
  const x=position.getX(i)*1000,y=position.getY(i)*1000,z=position.getZ(i)*1000;
  if(y<1515)continue;
  const v=shape(x,y,z);
  // Centre the irises and converge the gaze slightly for a nearby mirror.
  const u0=134/512,v0=478/512;
  const du=uv.getX(i)-u0,dv=uv.getY(i)-v0;
  const eyeball=y>1650&&Math.hypot(du,dv)<.085;
  // Align the painted mouth crease (atlas row 210) with the closed
  // lip seam (206.6), fading into the surrounding skin before the beard.
  const col=uv.getX(i)*512-256,row=uv.getY(i)*512;
  if(Math.abs(col)<38&&Math.abs(row-207)<22){
   const weight=bell((row-207)/9)*(1-ramp(18,31,Math.abs(col)));
   uv.setY(i,(row+3.1*weight)/512);
  }
  if(eyeball){
   uv.setXY(i,u0+du*.99+Math.sign(x)*2.55/512,v0+dv*.96-.04/512);
  }
  // Transform authored normals with the local slope of the deformation.
  jacobian.makeBasis(shape(x+.1,y,z).sub(v),shape(x,y+.1,z).sub(v),shape(x,y,z+.1).sub(v));
  n.fromBufferAttribute(normal,i).applyNormalMatrix(normalMatrix.getNormalMatrix(jacobian));
  normal.setXYZ(i,n.x,n.y,n.z);
  // Apply the rigid setback after the normal transform. The cornea must
  // remain behind the lids even during the middle of a blink.
  if(eyeball)v.z-=1.65;
  position.setXYZ(i,v.x/1000,v.y/1000,v.z/1000);
 }
 geo.computeBoundingBox();
 geo.computeBoundingSphere();
}

function getAvatarBuffer(){
 if(avatarGlbBuffer)return avatarGlbBuffer;
 const raw=atob('AVATAR_GLB_DATA');
 const bytes=new Uint8Array(raw.length);
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
 avatarGlbBuffer=bytes.buffer;
 return avatarGlbBuffer;
}

function buildWalkBody(view,finishFn,ownFn){
 for(const o of view.children){
  if(o.isReflector&&o.camera)o.camera.layers.enable(2);
 }

 const angleWrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const avatarRoot=new T.Group();
 avatarRoot.name='WalkBody';
 const bodyPivot=new T.Group();
 // Offset body slightly back from walkCam so eyes align closely with camera position
 // and WC default downward view stays cleanly clear of chest intrusion.
 bodyPivot.position.set(0,0,.095);
 avatarRoot.add(bodyPivot);

 // Subtle interior dark lining inside the crew-neck opening (layer 0)
 // so straight look-down never reveals a hollow torso.
 const collarSealGeo=ownFn(new T.CircleGeometry(.095,20));
 collarSealGeo.rotateX(-Math.PI/2);
 const collarSealMat=ownFn(new T.MeshBasicMaterial({color:0x16181c}));
 const collarSeal=new T.Mesh(collarSealGeo,collarSealMat);
 collarSeal.position.set(0,1.355,.018);
 collarSeal.layers.set(0);
 bodyPivot.add(collarSeal);

 // Subtle radial ground contact shadow ovals under each foot (layer 0).
 const shadowGeo=ownFn(new T.PlaneGeometry(.24,.34));
 shadowGeo.rotateX(-Math.PI/2);
 const shadowMat=ownFn(new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{opacity:{value:.36}},
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   uniform float opacity;
   varying vec2 vUv;
   void main(){
    vec2 d=(vUv-.5)*vec2(2.05,1.95);
    float r2=dot(d,d);
    if(r2>=1.)discard;
    float a=pow(1.-r2,1.8)*opacity;
    gl_FragColor=vec4(.04,.038,.036,a);
   }`
 }));
 const leftShadow=new T.Mesh(shadowGeo,shadowMat);
 const rightShadow=new T.Mesh(shadowGeo,shadowMat);
 leftShadow.renderOrder=rightShadow.renderOrder=-1;
 leftShadow.layers.set(0);rightShadow.layers.set(0);
 leftShadow.position.set(-.10,.0018,-.03);
 rightShadow.position.set(.10,.0018,-.03);
 bodyPivot.add(leftShadow,rightShadow);

 view.add(avatarRoot);

 // Animation state
 let bodyHeading=heading,seatHeading=heading,wasSeated=false;
 let walkPhase=0,walkAmp=0,gaitDir=1,strafeBlend=0,seatBlend=0,lastX=wx,lastY=wy;
 let idleTime=0,lastClock=performance.now()*.001,blinkAmt=0,breathVal=0,forcedBlink=null;
 let initialized=false,ready=false,disposed=false;
 let modelRoot=null,headMesh=null,bodyMesh=null;
 const bones={};
 const lastPose={lThighX:0,rThighX:0,lCalfFlex:0,rCalfFlex:0,rArmX:0,headYaw:0};
 const axX=new T.Vector3(1,0,0),axY=new T.Vector3(0,1,0),axZ=new T.Vector3(0,0,1);
 const qDelta=new T.Quaternion(),tmpV=new T.Vector3();
 const normName=s=>s.replace(/[\s_]+/g,'').toLowerCase();
 avatarRoot.userData.setBlink=v=>{forcedBlink=v==null?null:clamp(v,0,1);sync()};

 function applyBoneDelta(key,axis,angle){
  const b=bones[key];if(!b)return;
  qDelta.setFromAxisAngle(axis,angle);
  b.obj.quaternion.copy(b.parentRestInvQ).multiply(qDelta).multiply(b.restRootQ);
 }

 function applyBoneQuat(key,q){
  const b=bones[key];if(!b)return;
  b.obj.quaternion.copy(b.parentRestInvQ).multiply(q).multiply(b.restRootQ);
 }

 function prepareGeometry(geo,gloss,kind,tint=null){
  const n=geo.attributes.position.count;
  if(!tint)tint=new Float32Array(n*3).fill(1);
  const info=new Float32Array(n*3);
  for(let i=0;i<n;i++){
   const k=i*3;
   info[k]=gloss;info[k+1]=0;info[k+2]=kind;
  }
  geo.setAttribute('tint',new T.BufferAttribute(tint,3));
  geo.setAttribute('finishInfo',new T.BufferAttribute(info,3));
  ownFn(geo);
 }

 // One continuous surface under the wisps. Each section runs from the
 // centre of the quiff to the short fade on both temples, in bind-space mm.
 function addHair(head,mesh){
  const sections=[
   // centre height, depth, width, temple height, temple depth, sweep
   [1749,103,56,1733,45,0],
   [1766,119,62,1758,32,0],
   [1789,124,74,1752,36,-5],
   [1803,111,81,1750,38,-5],
   [1809,80,83,1750,26,-4],
   [1810,44,82,1747,14,-4],
   [1796, 9,78,1746,-3,-3],
   [1781,-24,71,1742,-18,0],
   [1756,-52,51,1730,-28,0],
   [1720,-56,43,1702,-30,0]
  ];
  const {sin,cos,pow,PI}=Math;
  // Interpolate successive sections with a Catmull-Rom spline.
  function curve(u,t,offset){
   const step=t*(sections.length-1),i=Math.min(Math.floor(step),sections.length-2);
   const f=step-i;
   function value(k){
    const a=sections[Math.max(i-1,0)][k],b=sections[i][k];
    const c=sections[i+1][k],d=sections[Math.min(i+2,sections.length-1)][k];
    return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)));
   }
   const s=sin(PI*u*.5),edge=s*s*(.51+.49*s*s);
   const wave=sin(20*u+12*t)+.53*cos(37*u+6*t);
   const rise=sin(PI*t);
   const h=value(0),depth=value(1);
   const x=s*value(2)+value(5)+2*rise-21*s*pow(s,12)+rise*(1-edge)*wave*.56;
   // Roll the leading edge into the temples and break up the straight root line.
   const forelock=Math.exp(-((t-.12)**2)/.025);
   const contour=forelock*(1.4*wave-4*s*s-1.6*s);
   const y=h+contour+(value(3)-h)*edge+rise*(wave*1.18-12*s-2*s*s);
   const z=depth+1.2*wave*Math.exp(-((t-.105)**2)/.009)+(value(4)-depth)*(1-cos(PI*u*.5))
           -Math.exp(-((t-.10)**2)/.02)*6*s*s;
   const a=PI*(t*1.26+.015);
   return [x+s*edge*offset,y+offset*sin(a),z+offset*cos(a)];
  }

  const pos=[],colors=[],indices=[],coords=[];
  function vertex(p,shade){
   pos.push(p[0]*.001,p[1]*.001,p[2]*.001);
   colors.push(shade,shade*.92,shade*.85);
  }
  function quad(j,stride){
   indices.push(j-stride-1,j-stride,j-1,j-1,j-stride,j);
  }
  const across=120,along=48;
  for(let k=0;k<=along;k++){
   for(let i=0;i<=across;i++){
    const u=2*i/across-1,t=k/along;
    const highlight=sin(PI*t*1.95+.42*sin(26*u+7*t));
    const temple=T.MathUtils.smoothstep(Math.abs(u),.39,.81);
    const shade=.72+.16*temple+.31*highlight*highlight;
    vertex(curve(u,t,0),shade);
    coords.push(u,t);
    if(i&&k)quad(pos.length/3-1,across+1);
   }
  }
  // Layer curved hairs over the solid shape. A fixed seed keeps every
  // strand in the same place across layout switches and reflections.
  let seed=147;
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  for(let i=0;i<885;i++){
   const u0=random()*1.8-.90,phase=18*u0+random()*2;
   const fine=i<505;
   const start=random()*(fine ? .045 : .12);
   const end=fine ? .18+random()*.29 : .47+random()*.39;
   const height=fine?2.8+random()*4:1+random()*2.5+(random()<.07?4:0);
   const width=.07+.12*random();
   const silver=random()<.094+.24*u0*u0;
   const tone=silver ? .062+random()*.060 : .005+.048*random();
   const segments=fine?10:15;
   for(let k=0;k<=segments;k++){
    const w=k/segments,t=start+w*(end-start);
    const bend=sin(w*PI);
    const u=u0+bend*(.041*sin(phase+6*w)-(fine ? .220 : .31)*(1-u0*u0));
    const d=height*bend+.72*sin(phase+10*w)-.55;
    const p=curve(u,t,d);
    const half=width*(silver ? 1.35 : 1)*(.07+.93*bend);
    const tint=tone*(.50+.50*bend);
    vertex([p[0]-half,p[1]-u*half,p[2]],tint);
    vertex([p[0]+half,p[1]+u*half,p[2]],tint);
    coords.push(u-half*.01,t+2,u+half*.01,t+2);
    if(k)quad(pos.length/3-1,2);
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(coords,2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  prepareGeometry(geo,.13,0,new Float32Array(colors));
  // Draw the opaque base first, followed by fine translucent strands on
  // the same indexed mesh. Both use the existing head atlas.
  const map=mesh.material.uniforms.videoSample.value;
  const hair=new T.Mesh(geo,finishFn({map,transparent:true},true,'AVATAR_HAIR'));
  hair.material.side=T.DoubleSide;
  hair.material.depthWrite=true;
  hair.material.forceSinglePass=true;
  hair.renderOrder=-1;
  hair.name='Swept hair';
  hair.layers.set(2);
  const inverseBind=mesh.skeleton.boneInverses[mesh.skeleton.bones.indexOf(head)];
  hair.applyMatrix4(inverseBind.clone().multiply(mesh.bindMatrix));
  head.add(hair);
 }

 // Load embedded GLB (cached buffer, zero network requests).
 const loader=new GLTFLoader();
 loader.parse(getAvatarBuffer().slice(0),'',gltf=>{
  if(disposed||walkScene!==view){
   gltf.scene.traverse(o=>{
    if(o.isMesh){
     o.geometry?.dispose();
     const m=o.material;
     if(m){m.map?.dispose();m.normalMap?.dispose();m.dispose()}
    }
   });
   return;
  }
  modelRoot=gltf.scene;
  // Blender exports -Y forward as +Z in glTF; rotate 180 deg so avatar natively faces -Z.
  modelRoot.rotation.y=Math.PI;
  bodyPivot.add(modelRoot);
  bodyPivot.updateMatrixWorld(true);

  modelRoot.traverse(o=>{
   if(!o.isMesh)return;
   const srcMat=o.material;
   const isHead=/head/i.test(o.name)||/head/i.test(srcMat?.name||'');
   if(srcMat?.map){
    srcMat.map.colorSpace=T.SRGBColorSpace;
    srcMat.map.anisotropy=4;
    ownFn(srcMat.map);
   }
   if(srcMat?.normalMap){
    srcMat.normalMap.colorSpace=T.NoColorSpace;
    srcMat.normalMap.anisotropy=4;
    ownFn(srcMat.normalMap);
   }
   if(srcMat)ownFn(srcMat);
   if(isHead)sculptWalkHead(o.geometry);
   prepareGeometry(o.geometry,isHead?.16:.10,0);
   o.material=finishFn(srcMat,true,isHead?'AVATAR_FACE':'');
   o.layers.set(isHead?2:0);
   o.frustumCulled=false;
   if(isHead)headMesh=o;else bodyMesh=o;
  });

  // Record rest orientations in bodyPivot space so animations rotate cleanly on anatomical axes.
  const pivotInv=new T.Quaternion();
  bodyPivot.getWorldQuaternion(pivotInv).invert();
  const wanted={
   pelvis:'Bip01 Pelvis',spine:'Bip01 Spine',
   spine1:'Bip01 Spine1',spine2:'Bip01 Spine2',
   neck:'Bip01 Neck',head:'Bip01 Head',
   lClav:'Bip01 L Clavicle',rClav:'Bip01 R Clavicle',
   lArm:'Bip01 L UpperArm',rArm:'Bip01 R UpperArm',
   lFore:'Bip01 L Forearm',rFore:'Bip01 R Forearm',
   lThigh:'Bip01 L Thigh',rThigh:'Bip01 R Thigh',
   lCalf:'Bip01 L Calf',rCalf:'Bip01 R Calf',
   lFoot:'Bip01 L Foot',rFoot:'Bip01 R Foot',
   lBlinkTop:'Bip01 LEyeBlinkTop',rBlinkTop:'Bip01 REyeBlinkTop',
   lBlinkBot:'Bip01 LEyeBlinkBottom',rBlinkBot:'Bip01 REyeBlinkBottom'
  };
  const found={};
  modelRoot.traverse(o=>{if(o.isBone)found[normName(o.name)]=o});
  for(const [k,name] of Object.entries(wanted)){
   const obj=found[normName(name)];if(!obj)continue;
   const restRootQ=new T.Quaternion();obj.getWorldQuaternion(restRootQ);
   restRootQ.premultiply(pivotInv);
   const parentRootQ=new T.Quaternion();obj.parent.getWorldQuaternion(parentRootQ);
   parentRootQ.premultiply(pivotInv);
   bones[k]={obj,restRootQ,parentRestInvQ:parentRootQ.clone().invert(),restPos:obj.position.clone()};
  }

  if(bones.head&&headMesh)addHair(bones.head.obj,headMesh);
  ready=true;
  sync(true);
  if(walking&&walkScene===view)walkDraw();
 });

 const qYaw=new T.Quaternion(),qPitch=new T.Quaternion(),qRoll=new T.Quaternion(),qCombo=new T.Quaternion(),qTmp=new T.Quaternion();

 function legAngles(phi,amp,sagScale,latSign){
  const c1=Math.cos(phi),s1=Math.sin(phi),c2=Math.cos(2*phi);
  const thighX=amp*sagScale*(.04+.34*c1-.04*s1+.03*c2);
  const swingKnee=Math.pow(Math.max(0,Math.cos(phi-4.15)),1.6)*.68;
  const loadKnee=Math.pow(Math.max(0,Math.cos(phi-.69)),2)*.14;
  const kneeFlex=amp*(.03+loadKnee+swingKnee);
  const targetFootWorld=amp*sagScale*(.18*c1+.06*s1-.06);
  const footX=clamp(targetFootWorld-(thighX-kneeFlex),-.36,.44)*Math.min(1,amp*1.4);
  const latAmp=amp*Math.abs(strafeBlend);
  const thighZ=latSign*latAmp*(.04+.16*Math.max(0,s1));
  return {thighX,thighZ,kneeFlex,footX};
 }

 function sync(snap=false){
  const nowSec=performance.now()*.001;
  const reduced=typeof stillGarden!=='undefined'&&stillGarden.matches;
  const dtClock=clamp(nowSec-lastClock,0,.1);
  lastClock=nowSec;
  if(!reduced)idleTime+=dtClock;

  const isSeated=typeof seated!=='undefined'&&!!seated;
  const jumpDist=Math.hypot(wx-lastX,wy-lastY);
  if(isSeated&&!wasSeated){seatHeading=heading;walkAmp=0;walkPhase=0}
  wasSeated=isSeated;

  if(snap||!initialized||jumpDist>.35){
   bodyHeading=isSeated?seatHeading:heading;
   seatBlend=isSeated?1:0;
   walkAmp=0;walkPhase=0;gaitDir=1;strafeBlend=0;initialized=true;
  }else if(isSeated){
   bodyHeading=seatHeading;
   walkAmp=0;
  }else{
   const diff=angleWrap(heading-bodyHeading);
   if(Math.abs(diff)>.38)bodyHeading=angleWrap(heading-Math.sign(diff)*.38);
  }
  lastX=wx;lastY=wy;

  avatarRoot.position.set(wx,0,-wy);
  avatarRoot.rotation.y=-bodyHeading;

  if(!ready)return;

  const sb=seatBlend;
  const a=walkAmp*(1-sb);
  const c1=Math.cos(walkPhase),s1=Math.sin(walkPhase),c2=Math.cos(2*walkPhase);
  const sagScale=1-.65*Math.abs(strafeBlend);

  // Subtle living idle motion (breathing + calm blink, disabled under prefers-reduced-motion).
  breathVal=reduced?0:Math.sin(idleTime*1.45);
  const breathY=reduced?0:.0025*breathVal;
  const idleSwayYaw=reduced?0:.007*Math.sin(idleTime*.71)*(1-a);
  const idleSwayPitch=reduced?0:.005*Math.sin(idleTime*.53)*(1-a);
  const blinkPhase=idleTime%4.3;
  blinkAmt=forcedBlink!==null?forcedBlink:reduced?0:blinkPhase<.15?Math.pow(Math.sin(Math.PI*blinkPhase/.15),1.4):0;

  // Pelvis position: blend standing stride bob with seated sofa height & clear camera setback.
  const bobY=a*(-.020*c2-.014);
  bodyPivot.position.x=-.016*a*sagScale*s1;
  bodyPivot.position.y=T.MathUtils.lerp(bobY,-.34,sb)+breathY;
  bodyPivot.position.z=T.MathUtils.lerp(.095,.09,sb);

  // Pelvis yaw, roll, and relaxed backward tilt when seated.
  const pelvisYaw=-.075*a*sagScale*c1;
  const pelvisRoll=-.032*a*sagScale*s1;
  const pelvisPitch=.10*sb;
  qYaw.setFromAxisAngle(axY,pelvisYaw);
  qPitch.setFromAxisAngle(axX,pelvisPitch);
  qRoll.setFromAxisAngle(axZ,pelvisRoll);
  qTmp.multiplyQuaternions(qPitch,qRoll);
  qCombo.multiplyQuaternions(qYaw,qTmp);
  applyBoneQuat('pelvis',qCombo);

  // Spine counter-twist, counter-roll, walk lean, seated backrest recline, and breathing lift.
  const spineYawTotal=.145*a*sagScale*c1;
  const spineRollTotal=.028*a*sagScale*s1;
  const spinePitchTotal=-.045*a*sagScale*gaitDir+.08*sb-.016*breathVal;
  for(const [k,w] of [['spine1',.45],['spine2',.55]]){
   qYaw.setFromAxisAngle(axY,spineYawTotal*w);
   qPitch.setFromAxisAngle(axX,spinePitchTotal*w);
   qRoll.setFromAxisAngle(axZ,spineRollTotal*w);
   qTmp.multiplyQuaternions(qPitch,qRoll);
   qCombo.multiplyQuaternions(qYaw,qTmp);
   applyBoneQuat(k,qCombo);
  }

  // Head & neck gaze tracking + walk stabilization + subtle idle micro-sway.
  // Clavicles are parented under Bip01 Neck in Rocketbox Biped, so never pitch neck;
  // counter-rotate clavicles by -neckYaw to keep shoulders anchored during glances.
  const headYaw=-angleWrap(heading-bodyHeading);
  const headPitch=clamp(pitch*.60,-.50,.42);
  const neckYaw=clamp(headYaw*.20,-.08,.08);
  const torsoYaw=pelvisYaw+spineYawTotal;
  const torsoPitch=pelvisPitch+spinePitchTotal;
  const torsoRoll=pelvisRoll+spineRollTotal;
  applyBoneDelta('neck',axY,neckYaw);
  const clavSwing=.02*a*sagScale*c1;
  applyBoneDelta('lClav',axY,-neckYaw+clavSwing);
  applyBoneDelta('rClav',axY,-neckYaw+clavSwing);
  qYaw.setFromAxisAngle(axY,headYaw-neckYaw-torsoYaw*.85+idleSwayYaw);
  qPitch.setFromAxisAngle(axX,headPitch-torsoPitch*.85+idleSwayPitch);
  qRoll.setFromAxisAngle(axZ,-torsoRoll*.85);
  qTmp.multiplyQuaternions(qPitch,qRoll);
  qCombo.multiplyQuaternions(qYaw,qTmp);
  applyBoneQuat('head',qCombo);

  // In the rig’s local X axis the upper and lower lids travel in opposite directions.
  if(bones.lBlinkTop)bones.lBlinkTop.obj.position.x=bones.lBlinkTop.restPos.x-1.26*blinkAmt;
  if(bones.rBlinkTop)bones.rBlinkTop.obj.position.x=bones.rBlinkTop.restPos.x-1.26*blinkAmt;
  if(bones.lBlinkBot)bones.lBlinkBot.obj.position.x=bones.lBlinkBot.restPos.x+.32*blinkAmt;
  if(bones.rBlinkBot)bones.rBlinkBot.obj.position.x=bones.rBlinkBot.restPos.x+.32*blinkAmt;

  // Arms swing opposite legs when walking, or rest naturally on thighs when seated.
  const armSwing=.34*a*sagScale*c1;
  const lArmX=T.MathUtils.lerp(-armSwing,.34,sb);
  const rArmX=T.MathUtils.lerp(armSwing,.34,sb);
  const lArmZ=T.MathUtils.lerp(-.03*a,-.06,sb);
  const rArmZ=T.MathUtils.lerp(.03*a,.06,sb);
  qPitch.setFromAxisAngle(axX,lArmX);
  qRoll.setFromAxisAngle(axZ,lArmZ);
  qCombo.multiplyQuaternions(qPitch,qRoll);
  applyBoneQuat('lArm',qCombo);
  qPitch.setFromAxisAngle(axX,rArmX);
  qRoll.setFromAxisAngle(axZ,rArmZ);
  qCombo.multiplyQuaternions(qPitch,qRoll);
  applyBoneQuat('rArm',qCombo);
  const foreLag=Math.cos(walkPhase-.28);
  const lForeX=T.MathUtils.lerp(a*sagScale*(.10+.24*Math.max(0,-foreLag)),.46,sb);
  const rForeX=T.MathUtils.lerp(a*sagScale*(.10+.24*Math.max(0,foreLag)),.46,sb);
  qPitch.setFromAxisAngle(axX,lForeX);
  qYaw.setFromAxisAngle(axY,-.24*sb);
  qCombo.multiplyQuaternions(qPitch,qYaw);
  applyBoneQuat('lFore',qCombo);
  qPitch.setFromAxisAngle(axX,rForeX);
  qYaw.setFromAxisAngle(axY,.24*sb);
  qCombo.multiplyQuaternions(qPitch,qYaw);
  applyBoneQuat('rFore',qCombo);

  // Legs: blend walking gait with relaxed seated sofa posture (knees clear of cushion edge).
  const lLeg=legAngles(walkPhase,a,sagScale,-1);
  const rLeg=legAngles(walkPhase+Math.PI,a,sagScale,1);
  const lThighX=T.MathUtils.lerp(lLeg.thighX,1.48,sb);
  const rThighX=T.MathUtils.lerp(rLeg.thighX,1.48,sb);
  const lThighZ=T.MathUtils.lerp(lLeg.thighZ,-.08,sb);
  const rThighZ=T.MathUtils.lerp(rLeg.thighZ,.08,sb);
  const lKneeFlex=T.MathUtils.lerp(lLeg.kneeFlex,1.34,sb);
  const rKneeFlex=T.MathUtils.lerp(rLeg.kneeFlex,1.34,sb);
  const lFootX=T.MathUtils.lerp(lLeg.footX,-.14,sb);
  const rFootX=T.MathUtils.lerp(rLeg.footX,-.14,sb);
  qPitch.setFromAxisAngle(axX,lThighX);
  qRoll.setFromAxisAngle(axZ,lThighZ);
  qCombo.multiplyQuaternions(qPitch,qRoll);
  applyBoneQuat('lThigh',qCombo);
  qPitch.setFromAxisAngle(axX,rThighX);
  qRoll.setFromAxisAngle(axZ,rThighZ);
  qCombo.multiplyQuaternions(qPitch,qRoll);
  applyBoneQuat('rThigh',qCombo);
  applyBoneDelta('lCalf',axX,-lKneeFlex);
  applyBoneDelta('rCalf',axX,-rKneeFlex);
  applyBoneDelta('lFoot',axX,lFootX);
  applyBoneDelta('rFoot',axX,rFootX);

  lastPose.lThighX=lThighX;
  lastPose.rThighX=rThighX;
  lastPose.lCalfFlex=lKneeFlex;
  lastPose.rCalfFlex=rKneeFlex;
  lastPose.rArmX=rArmX;
  lastPose.headYaw=headYaw;

  // Track ground contact shadows directly beneath the animated left/right foot bones at floor height.
  if(bones.lFoot&&bones.rFoot){
   bodyPivot.updateMatrixWorld(true);
   const shadowLocalY=.0018-bodyPivot.position.y;
   bones.lFoot.obj.getWorldPosition(tmpV);
   bodyPivot.worldToLocal(tmpV);
   const ls=clamp(1-(tmpV.y+bodyPivot.position.y-.105)*2.2,.55,1);
   leftShadow.position.set(tmpV.x,shadowLocalY,tmpV.z-.055);
   leftShadow.scale.set(ls,1,ls);
   bones.rFoot.obj.getWorldPosition(tmpV);
   bodyPivot.worldToLocal(tmpV);
   const rs=clamp(1-(tmpV.y+bodyPivot.position.y-.105)*2.2,.55,1);
   rightShadow.position.set(tmpV.x,shadowLocalY,tmpV.z-.055);
   rightShadow.scale.set(rs,1,rs);
  }
 }

 function step(dt,movedDist,fwdDot,sideDot=0){
  const isSeated=typeof seated!=='undefined'&&!!seated;
  const targetSeat=isSeated?1:0;
  seatBlend=T.MathUtils.damp(seatBlend,targetSeat,12,dt);
  if(Math.abs(seatBlend-targetSeat)<.005)seatBlend=targetSeat;
  if(!isSeated&&dt>0&&movedDist>.0001){
   const speed=movedDist/dt;
   const strideLen=.536+.103*Math.min(2.55,speed);
   const back=fwdDot<-.35*movedDist;
   const phaseSign=back?-1:1;
   walkPhase+=phaseSign*Math.PI*movedDist/strideLen;
   const targetAmp=clamp(speed/1.32,0,1.32);
   walkAmp=T.MathUtils.damp(walkAmp,targetAmp,11,dt);
   gaitDir=T.MathUtils.damp(gaitDir,back?-1:1,10,dt);
   strafeBlend=T.MathUtils.damp(strafeBlend,clamp(sideDot/Math.max(movedDist,1e-4),-1,1),10,dt);
   const diff=angleWrap(heading-bodyHeading);
   bodyHeading=angleWrap(bodyHeading+diff*(1-Math.exp(-8*dt)));
  }else{
   walkAmp=T.MathUtils.damp(walkAmp,0,10,dt);
   strafeBlend=T.MathUtils.damp(strafeBlend,0,10,dt);
   gaitDir=T.MathUtils.damp(gaitDir,1,10,dt);
   if(walkAmp<.006)walkAmp=0;
  }
  return walkAmp>.006||Math.abs(seatBlend-targetSeat)>.005;
 }

 function info(){
  let meshCount=0,reflectorsWithLayer2=0,reflectorCount=0;
  avatarRoot.traverse(o=>{if(o.isMesh)meshCount++});
  for(const o of view.children){
   if(o.isReflector){
    reflectorCount++;
    if(o.camera&&o.camera.layers.isEnabled(2))reflectorsWithLayer2++;
   }
  }
  return {
   ready,
   boneCount:Object.keys(bones).length,
   seated:typeof seated!=='undefined'&&!!seated,
   seatBlend:+seatBlend.toFixed(3),
   blink:+blinkAmt.toFixed(3),
   breath:+breathVal.toFixed(3),
   wx:+wx.toFixed(3),wy:+wy.toFixed(3),
   heading:+heading.toFixed(3),bodyHeading:+bodyHeading.toFixed(3),
   walkAmp:+walkAmp.toFixed(3),walkPhase:+walkPhase.toFixed(3),
   lThighX:+lastPose.lThighX.toFixed(3),rThighX:+lastPose.rThighX.toFixed(3),
   lCalfFlex:+lastPose.lCalfFlex.toFixed(3),rCalfFlex:+lastPose.rCalfFlex.toFixed(3),
   rArmX:+lastPose.rArmX.toFixed(3),headYaw:+lastPose.headYaw.toFixed(3),
   meshCount,headLayer:headMesh?headMesh.layers.mask:0,
   bodyLayer:bodyMesh?bodyMesh.layers.mask:0,
   camHasLayer2:walkCam.layers.isEnabled(2),
   reflectorCount,reflectorsWithLayer2
  };
 }

 function dispose(){disposed=true}

 walkBody={root:avatarRoot,sync,step,info,dispose};
 sync(true);
}

function clearWalkBody(){if(walkBody){walkBody.dispose();walkBody=null}}
function syncWalkBody(snap=false){if(walkBody)walkBody.sync(snap)}
function stepWalkBody(dt,movedDist,fwdDot,sideDot=0){return walkBody?walkBody.step(dt,movedDist,fwdDot,sideDot):false}
