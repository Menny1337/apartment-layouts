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
 let bodyHeading=heading;
 let walkPhase=0,walkAmp=0,gaitDir=1,strafeBlend=0,lastX=wx,lastY=wy;
 let initialized=false,ready=false,disposed=false;
 let modelRoot=null,headMesh=null,bodyMesh=null;
 const bones={};
 const lastPose={lThighX:0,rThighX:0,lCalfFlex:0,rCalfFlex:0,rArmX:0,headYaw:0};
 const axX=new T.Vector3(1,0,0),axY=new T.Vector3(0,1,0),axZ=new T.Vector3(0,0,1);
 const qDelta=new T.Quaternion(),tmpV=new T.Vector3();
 const normName=s=>s.replace(/[\s_]+/g,'').toLowerCase();

 function applyBoneDelta(key,axis,angle){
  const b=bones[key];if(!b)return;
  qDelta.setFromAxisAngle(axis,angle);
  b.obj.quaternion.copy(b.parentRestInvQ).multiply(qDelta).multiply(b.restRootQ);
 }

 function applyBoneQuat(key,q){
  const b=bones[key];if(!b)return;
  b.obj.quaternion.copy(b.parentRestInvQ).multiply(q).multiply(b.restRootQ);
 }

 function prepareGeometry(geo,gloss,kind){
  const n=geo.attributes.position.count;
  const tint=new Float32Array(n*3),info=new Float32Array(n*3);
  for(let i=0;i<n;i++){
   const k=i*3;
   tint[k]=tint[k+1]=tint[k+2]=1;
   info[k]=gloss;info[k+1]=0;info[k+2]=kind;
  }
  geo.setAttribute('tint',new T.BufferAttribute(tint,3));
  geo.setAttribute('finishInfo',new T.BufferAttribute(info,3));
  ownFn(geo);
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
   prepareGeometry(o.geometry,isHead?.16:.10,0);
   o.material=finishFn(srcMat,true);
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
   lFoot:'Bip01 L Foot',rFoot:'Bip01 R Foot'
  };
  const found={};
  modelRoot.traverse(o=>{if(o.isBone)found[normName(o.name)]=o});
  for(const [k,name] of Object.entries(wanted)){
   const obj=found[normName(name)];if(!obj)continue;
   const restRootQ=new T.Quaternion();obj.getWorldQuaternion(restRootQ);
   restRootQ.premultiply(pivotInv);
   const parentRootQ=new T.Quaternion();obj.parent.getWorldQuaternion(parentRootQ);
   parentRootQ.premultiply(pivotInv);
   bones[k]={obj,restRootQ,parentRestInvQ:parentRootQ.clone().invert()};
  }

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
  const jumpDist=Math.hypot(wx-lastX,wy-lastY);
  if(snap||!initialized||jumpDist>.35){
   bodyHeading=heading;walkAmp=0;walkPhase=0;gaitDir=1;strafeBlend=0;initialized=true;
  }else{
   const diff=angleWrap(heading-bodyHeading);
   if(Math.abs(diff)>.38)bodyHeading=angleWrap(heading-Math.sign(diff)*.38);
  }
  lastX=wx;lastY=wy;

  avatarRoot.position.set(wx,0,-wy);
  avatarRoot.rotation.y=-bodyHeading;

  if(!ready)return;

  const a=walkAmp;
  const c1=Math.cos(walkPhase),s1=Math.sin(walkPhase),c2=Math.cos(2*walkPhase);
  const sagScale=1-.65*Math.abs(strafeBlend);

  // Pelvis vertical stride bob (tallest at mid-stance, lowest at heel-strike double-support)
  // and subtle lateral weight shift toward the planted stance leg.
  const bobY=a*(-.020*c2-.014);
  bodyPivot.position.y=bobY;
  bodyPivot.position.x=-.016*a*sagScale*s1;

  // Pelvis yaw & roll (thighs are children of Bip01 Spine, so pelvis drives hip sway cleanly).
  const pelvisYaw=-.075*a*sagScale*c1;
  const pelvisRoll=-.032*a*sagScale*s1;
  qYaw.setFromAxisAngle(axY,pelvisYaw);
  qRoll.setFromAxisAngle(axZ,pelvisRoll);
  qCombo.multiplyQuaternions(qYaw,qRoll);
  applyBoneQuat('pelvis',qCombo);

  // Spine counter-twist, counter-roll, and subtle lean in direction of travel.
  const spineYawTotal=.145*a*sagScale*c1;
  const spineRollTotal=.028*a*sagScale*s1;
  const spinePitchTotal=-.045*a*sagScale*gaitDir;
  for(const [k,w] of [['spine1',.45],['spine2',.55]]){
   qYaw.setFromAxisAngle(axY,spineYawTotal*w);
   qPitch.setFromAxisAngle(axX,spinePitchTotal*w);
   qRoll.setFromAxisAngle(axZ,spineRollTotal*w);
   qTmp.multiplyQuaternions(qPitch,qRoll);
   qCombo.multiplyQuaternions(qYaw,qTmp);
   applyBoneQuat(k,qCombo);
  }

  // Head & neck gaze tracking + walk stabilization.
  // Clavicles are parented under Bip01 Neck in Rocketbox Biped, so never pitch neck;
  // counter-rotate clavicles by -neckYaw to keep shoulders anchored during glances.
  const headYaw=-angleWrap(heading-bodyHeading);
  const headPitch=clamp(pitch*.60,-.50,.42);
  const neckYaw=clamp(headYaw*.20,-.08,.08);
  const torsoYaw=pelvisYaw+spineYawTotal;
  const torsoPitch=spinePitchTotal;
  const torsoRoll=pelvisRoll+spineRollTotal;
  applyBoneDelta('neck',axY,neckYaw);
  const clavSwing=.02*a*sagScale*c1;
  applyBoneDelta('lClav',axY,-neckYaw+clavSwing);
  applyBoneDelta('rClav',axY,-neckYaw+clavSwing);
  qYaw.setFromAxisAngle(axY,headYaw-neckYaw-torsoYaw*.85);
  qPitch.setFromAxisAngle(axX,headPitch-torsoPitch*.85);
  qRoll.setFromAxisAngle(axZ,-torsoRoll*.85);
  qTmp.multiplyQuaternions(qPitch,qRoll);
  qCombo.multiplyQuaternions(qYaw,qTmp);
  applyBoneQuat('head',qCombo);

  // Arms swing opposite legs (+X rotates downward limbs forward toward -Z),
  // with slight outward Z clearance and phase-lagged elbow flexion.
  const armSwing=.34*a*sagScale*c1;
  qPitch.setFromAxisAngle(axX,-armSwing);
  qRoll.setFromAxisAngle(axZ,-.03*a);
  qCombo.multiplyQuaternions(qPitch,qRoll);
  applyBoneQuat('lArm',qCombo);
  qPitch.setFromAxisAngle(axX,armSwing);
  qRoll.setFromAxisAngle(axZ,.03*a);
  qCombo.multiplyQuaternions(qPitch,qRoll);
  applyBoneQuat('rArm',qCombo);
  const foreLag=Math.cos(walkPhase-.28);
  applyBoneDelta('lFore',axX,a*sagScale*(.10+.24*Math.max(0,-foreLag)));
  applyBoneDelta('rFore',axX,a*sagScale*(.10+.24*Math.max(0,foreLag)));

  // Legs: Left at walkPhase (latSign -1), Right at walkPhase + PI (latSign +1).
  const lLeg=legAngles(walkPhase,a,sagScale,-1);
  const rLeg=legAngles(walkPhase+Math.PI,a,sagScale,1);
  qPitch.setFromAxisAngle(axX,lLeg.thighX);
  qRoll.setFromAxisAngle(axZ,lLeg.thighZ);
  qCombo.multiplyQuaternions(qPitch,qRoll);
  applyBoneQuat('lThigh',qCombo);
  qPitch.setFromAxisAngle(axX,rLeg.thighX);
  qRoll.setFromAxisAngle(axZ,rLeg.thighZ);
  qCombo.multiplyQuaternions(qPitch,qRoll);
  applyBoneQuat('rThigh',qCombo);
  applyBoneDelta('lCalf',axX,-lLeg.kneeFlex);
  applyBoneDelta('rCalf',axX,-rLeg.kneeFlex);
  applyBoneDelta('lFoot',axX,lLeg.footX);
  applyBoneDelta('rFoot',axX,rLeg.footX);

  lastPose.lThighX=lLeg.thighX;
  lastPose.rThighX=rLeg.thighX;
  lastPose.lCalfFlex=lLeg.kneeFlex;
  lastPose.rCalfFlex=rLeg.kneeFlex;
  lastPose.rArmX=armSwing;
  lastPose.headYaw=headYaw;

  // Track ground contact shadows directly beneath the animated left/right foot bones at floor height.
  if(bones.lFoot&&bones.rFoot){
   bodyPivot.updateMatrixWorld(true);
   const shadowLocalY=.0018-bobY;
   bones.lFoot.obj.getWorldPosition(tmpV);
   bodyPivot.worldToLocal(tmpV);
   const ls=clamp(1-(tmpV.y+bobY-.105)*2.2,.55,1);
   leftShadow.position.set(tmpV.x,shadowLocalY,tmpV.z-.055);
   leftShadow.scale.set(ls,1,ls);
   bones.rFoot.obj.getWorldPosition(tmpV);
   bodyPivot.worldToLocal(tmpV);
   const rs=clamp(1-(tmpV.y+bobY-.105)*2.2,.55,1);
   rightShadow.position.set(tmpV.x,shadowLocalY,tmpV.z-.055);
   rightShadow.scale.set(rs,1,rs);
  }
 }

 function step(dt,movedDist,fwdDot,sideDot=0){
  if(dt>0&&movedDist>.0001){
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
  return walkAmp>.006;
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
