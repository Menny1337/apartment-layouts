const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('path'),fs=require('fs');
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const p=await b.newPage({viewport:{width:1280,height:840},offline:true});
  p.setDefaultTimeout(20000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',e=>{
   if(e.type()==='error'||e.text().includes('GL_INVALID')||e.text().includes('THREE.'))
    errors.push(e.text().slice(0,260));
  });

  await p.goto(require('node:url').pathToFileURL(path.resolve('testsite/Apartment.html')).href+'#walk');
  await p.waitForSelector('#walkDay',{timeout:10000});
  await p.waitForFunction(()=>window.walkTest?.body?.ready===true,{timeout:15000});
  await p.waitForTimeout(200);
  await p.evaluate(()=>document.querySelector('#walkUI').style.visibility='hidden');

  async function waitFrames(n=3){
   await p.evaluate(n=>new Promise(res=>{
    let i=0;const step=()=>{if(++i>=n)res();else requestAnimationFrame(step)};
    requestAnimationFrame(step);
   }),n);
  }

  async function switchLayout(id,light='Day'){
   await p.evaluate(([id,light])=>{
    for(const k of ['walkExit',id,'walk'])document.getElementById(k).click();
   },[id,light]);
   await p.waitForFunction(()=>window.walkTest?.body?.ready===true,{timeout:15000});
   await p.evaluate(light=>document.getElementById('walk'+light).click(),light);
   await p.evaluate(()=>document.querySelector('#walkUI').style.visibility='hidden');
   await waitFrames(3);
  }

  async function checkLayerState(label){
   const info=await p.evaluate(()=>walkTest.body);
   assert(info,label+': walkTest.body missing');
   assert.equal(info.camHasLayer2,false,label+': walkCam must NOT render layer 2');
   assert(info.reflectorCount>0,label+': expected reflectors');
   assert.equal(info.reflectorsWithLayer2,info.reflectorCount,label+': all reflectors must enable layer 2');
   assert.equal(info.headLayer,4,label+': head must be strictly on layer 2 (mask=4)');
   assert(info.boneCount>=22,label+': expected >=22 bound bones (18 body + 4 eyelid), got '+info.boneCount);
   const hair=await p.evaluate(()=>{
    const root=walkTest.bodyRoot,hair=root.getObjectByName('Swept hair');
    const head=root.getObjectByName('AvatarHead');
    if(!hair||!head)return false;
    const {position,normal,uv}=hair.geometry.attributes;
    return hair.layers.mask===head.layers.mask && hair.parent.isBone &&
     head.skeleton.bones.includes(hair.parent) &&
     [position,normal,uv].every(a=>a.count===position.count&&a.array.every(Number.isFinite)) &&
     hair.geometry.index.array.every(i=>i<position.count);
   });
   assert(hair,label+': expected finite hair geometry bound to the reflection-only head');
   return info;
  }

  async function diffWithHidden(pose,label,outFile,snap=true){
   const res=await p.evaluate(([pose,snap])=>{
    const w=walkTest;
    const near=w.nav.nearest(pose[0],pose[1],1.2);
    const x=near?near[0]:pose[0],y=near?near[1]:pose[1];
    const grab=()=>{
     const src=document.querySelector('#stage>canvas');
     const c=document.createElement('canvas');c.width=320;c.height=210;
     const g=c.getContext('2d');g.drawImage(src,0,0,c.width,c.height);
     return g.getImageData(0,0,c.width,c.height).data;
    };
    w.bodyRoot.visible=true;
    w.pose(x,y,pose[2],pose[3]);
    const a=grab();
    w.bodyRoot.visible=false;
    w.pose(x,y,pose[2],pose[3]);
    const b=grab();
    w.bodyRoot.visible=true;
    w.pose(x,y,pose[2],pose[3]);
    let changed=0,total=a.length/4,sum=0;
    for(let i=0;i<a.length;i+=4){
     const d=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);
     if(d>18)changed++;
     sum+=d;
    }
    return {x:+x.toFixed(3),y:+y.toFixed(3),open:w.state.open,changedPct:+(100*changed/total).toFixed(2),meanDiff:+(sum/(3*total)).toFixed(2)};
   },[pose,snap]);
   await waitFrames(3);
   await p.screenshot({path:'testsite/'+outFile,timeout:15000});
   console.log(label,res);
   assert(res.changedPct>0.35,`${label}: expected visible body reflection diff, got ${res.changedPct}%`);
   return res;
  }

  // --- Original layout ---
  const infoO=await checkLayerState('original');
  console.log('original body info:',infoO);

  // 1. Vanity mirror (Daylight)
  await diffWithHidden([2.57,0.90,Math.PI,-0.04],'vanity-day','body-vanity-day.png');
  // 1b. Vanity mirror (Evening)
  await p.evaluate(()=>document.getElementById('walkNight').click());
  await diffWithHidden([2.57,0.90,Math.PI,-0.04],'vanity-night','body-vanity-night.png');
  // 1c. Vanity mirror glancing right (natural neck turn, torso stays forward)
  await p.evaluate(()=>document.getElementById('walkDay').click());
  await p.evaluate(()=>{
   const w=walkTest;
   const near=w.nav.nearest(2.57,0.90,1.2);
   w.pose(near[0],near[1],Math.PI,-0.04);
   w.pose(near[0],near[1],Math.PI+0.30,-0.04);
  });
  await waitFrames(3);
  const glanceInfo=await p.evaluate(()=>walkTest.body);
  console.log('vanity-glance info:',glanceInfo);
  assert(Math.abs(glanceInfo.heading-glanceInfo.bodyHeading)>0.2,'expected neck turn lag when glancing');
  await p.screenshot({path:'testsite/body-vanity-glance.png'});

  // 1d. Vanity mirror closer portrait shot
  await diffWithHidden([2.57,0.68,Math.PI,-0.02],'vanity-closeup','body-vanity-closeup.png');

  // 1e. Vanity mirror 3/4 face angle (stand slightly right and turn head toward mirror)
  await p.evaluate(()=>{
   const w=walkTest;
   const near=w.nav.nearest(2.86,0.72,0.5);
   if(near){w.pose(near[0],near[1],Math.PI-0.36,-0.02);w.pose(near[0],near[1],Math.PI-0.36,-0.02)}
  });
  await waitFrames(3);
  await p.screenshot({path:'testsite/body-vanity-34.png'});
  await p.screenshot({path:'testsite/body-vanity-34-crop.png',clip:{x:690,y:285,width:290,height:320}});

  // 1f. Tighter portrait crop of the vanity closeup + closed-eye blink verification
  await p.evaluate(()=>{
   const w=walkTest;
   const near=w.nav.nearest(2.57,0.72,0.5);
   if(near)w.pose(near[0],near[1],Math.PI,0.01);
  });
  await waitFrames(3);
  await p.screenshot({path:'testsite/body-vanity-portrait.png',clip:{x:490,y:240,width:300,height:360}});
  await p.evaluate(()=>walkTest.bodyRoot.userData.setBlink(1));
  await p.evaluate(()=>{const w=walkTest;const near=w.nav.nearest(2.57,0.72,0.5);if(near)w.pose(near[0],near[1],Math.PI,0.01)});
  await waitFrames(2);
  const blinkInfo=await p.evaluate(()=>walkTest.body);
  console.log('vanity-blink info:',{blink:blinkInfo.blink,boneCount:blinkInfo.boneCount});
  assert.equal(blinkInfo.blink,1,'expected forced blink=1');
  await p.screenshot({path:'testsite/body-vanity-blink.png',clip:{x:490,y:240,width:300,height:360}});
  await p.evaluate(()=>walkTest.bodyRoot.userData.setBlink(null));

  // Use the vanity's actual reflected camera. A blink value of 1 alone
  // cannot catch an iris protruding through a reshaped eyelid.
  async function visibleIrises(blink){
   return p.evaluate(blink=>{
    const w=walkTest,root=w.bodyRoot;
    root.userData.setBlink(blink);
    w.pose(2.56,.72,Math.PI,.065);
    const mirror=root.parent.children.find(o=>o.userData.mirrorPixels&&
     Math.abs(o.position.x-2.57)<.1&&Math.abs(o.position.z)<.1);
    const head=root.getObjectByName('AvatarHead');
    const uv=head.geometry.getAttribute('uv');
    const ray=w.avatarRay;
    ray.layers.set(2);
    // Menny's eyes sit in separate top-left/top-right UV islands (glTF top-down v < 0.165).
    const index=head.geometry.index,position=head.geometry.attributes.position;
    const isEyeUV=(u,v)=>v<.166&&(u<.148||u>.852);
    const pupils=[null,null];
    for(let i=0;i<index.count;i+=3){
     const a=index.getX(i);
     const ua=uv.getX(a),va=uv.getY(a);
     if(!isEyeUV(ua,va))continue;
     const b=index.getX(i+1),c=index.getX(i+2);
     const u=(ua+uv.getX(b)+uv.getX(c))/3;
     const v=(va+uv.getY(b)+uv.getY(c))/3;
     const side=position.getX(a)>0?1:0;
     const cu=side?0.9262:0.0741,cv=side?0.0764:0.0755;
     const d=Math.hypot(u-cu,v-cv);
     if(d>.025||(pupils[side]&&d>=pupils[side].d))continue;
     const point=k=>head.getVertexPosition(k,head.position.clone());
     pupils[side]={d,v:point(a).add(point(b)).add(point(c)).multiplyScalar(1/3)};
    }
    if(!pupils.every(Boolean))throw Error('Missing iris in the head atlas');
    return pupils.map(({v})=>{
     const origin=mirror.camera.position;
     ray.set(origin,head.localToWorld(v).sub(origin).normalize());
     const [hit]=ray.intersectObject(head,false);
     if(!hit)throw Error('Mirror sightline missed the head');
     return isEyeUV(hit.uv.x,hit.uv.y);
    });
   },blink);
  }
  assert.deepEqual(await visibleIrises(0),[true,true],'both pupils must be visible');
  assert.deepEqual(await visibleIrises(1),[false,false],'closed lids must cover both pupils');
  await p.evaluate(()=>walkTest.bodyRoot.userData.setBlink(null));

  // 2. Angled mirror (full body, Original bedroom — stand along its reflection normal)
  const angCandidates=[[2.85,3.95],[2.65,4.15],[2.95,4.35],[2.45,3.60],[2.35,4.30]];
  const angPos=await p.evaluate(cands=>{
   const w=walkTest;
   for(const [x,y] of cands){
    const n=w.nav.nearest(x,y,0.4);
    if(n&&Math.hypot(n[0]-3.36,n[1]-3.225)<1.6)return n;
   }
   return w.nav.nearest(2.8,4.0,1.2);
  },angCandidates);
  const angH=Math.atan2(3.36-angPos[0],3.225-angPos[1]);
  await diffWithHidden([angPos[0],angPos[1],angH,-0.22],'angled-mirror','body-angled.png');

  // 2b. First-person look-down
  await diffWithHidden([-1.04,1.04,0,-1.35],'look-down','body-lookdown.png');

  // 2c. WC default view should stay clear of body intrusion
  const wcRes=await p.evaluate(()=>{
   const w=walkTest;
   const near=w.nav.nearest(1.27,2.24,1.0);
   const grab=()=>{
    const src=document.querySelector('#stage>canvas');
    const c=document.createElement('canvas');c.width=320;c.height=210;
    const g=c.getContext('2d');g.drawImage(src,0,0,c.width,c.height);
    return g.getImageData(0,0,c.width,c.height).data;
   };
   w.bodyRoot.visible=true;w.pose(near[0],near[1],1.57,-0.756);const a=grab();
   w.bodyRoot.visible=false;w.pose(near[0],near[1],1.57,-0.756);const b=grab();
   w.bodyRoot.visible=true;w.pose(near[0],near[1],1.57,-0.756);
   let changed=0;
   for(let i=0;i<a.length;i+=4){
    if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>18)changed++;
   }
   return {changedPct:+(100*changed/(a.length/4)).toFixed(3)};
  });
  await waitFrames(3);
  await p.screenshot({path:'testsite/body-wc-default.png'});
  console.log('wc-default body diff:',wcRes);
  assert(wcRes.changedPct<0.05,'expected clear wc-default view, got '+wcRes.changedPct+'%');

  // --- Office layout ---
  await switchLayout('proposal','Day');
  console.log('office body info:',await checkLayerState('office'));
  // 3. Entry mirror (round)
  await diffWithHidden([-1.05,-2.205,Math.PI/2,-0.04],'entry-mirror','body-entry.png');
  // 4. Bronze round mirror
  await diffWithHidden([1.36,3.82,Math.PI,-0.06],'bronze-mirror','body-bronze.png');

  // --- Studio layout ---
  await switchLayout('studio','Day');
  console.log('studio body info:',await checkLayerState('studio'));
  // 5. Studio mirror (full body standing)
  await diffWithHidden([1.90,-1.85,0,-0.25],'studio-mirror','body-studio.png');
  // 5a. Studio mirror closer lower-body/jeans/sneakers crop
  await p.evaluate(()=>{
   const w=walkTest;
   const near=w.nav.nearest(1.90,-1.35,0.6);
   if(near)w.pose(near[0],near[1],0,-0.46);
  });
  await waitFrames(3);
  await p.screenshot({path:'testsite/body-studio-feet.png',clip:{x:460,y:120,width:360,height:540}});
  // 5b. Studio mirror (walking animation: two opposite stride phases + return to idle)
  await p.evaluate(()=>{
   const w=walkTest;
   const near=w.nav.nearest(1.90,-2.15,1.0);
   w.pose(near[0],near[1],0,-0.24);
  });
  await waitFrames(2);
  await p.keyboard.down('w');
  await p.waitForFunction(()=>{
   const b=window.walkTest.body;
   return b.walkAmp>0.5&&Math.abs(Math.cos(b.walkPhase))>0.65;
  },{timeout:4000});
  const stride1=await p.evaluate(()=>walkTest.body);
  const sign1=Math.sign(Math.cos(stride1.walkPhase));
  console.log('studio-stride-1 info:',stride1);
  await p.screenshot({path:'testsite/body-studio-stride-1.png'});
  await p.waitForFunction(s1=>{
   const b=window.walkTest.body;
   return Math.sign(Math.cos(b.walkPhase))===-s1&&Math.abs(Math.cos(b.walkPhase))>0.65;
  },sign1,{timeout:4000});
  const stride2=await p.evaluate(()=>walkTest.body);
  console.log('studio-stride-2 info:',stride2);
  await p.screenshot({path:'testsite/body-studio-stride-2.png'});
  await p.keyboard.up('w');
  assert(stride1.walkAmp>0.25,'expected active stride-1 amplitude while holding W, got '+stride1.walkAmp);
  assert(Math.abs(stride1.lThighX)+Math.abs(stride1.rThighX)>0.15,'expected leg swing articulation in stride-1');
  assert(Math.abs(stride1.lThighX-stride2.lThighX)>0.25,'expected opposite leg swing between stride-1 and stride-2');
  assert(stride1.lCalfFlex+stride1.rCalfFlex>0.08,'expected knee flexion in stride-1');
  assert(Math.abs(stride1.rArmX)>0.05,'expected arm counter-swing in stride-1');
  assert(Math.abs(stride2.walkPhase-stride1.walkPhase)>0.6,'expected stride phase progression between stride-1 and stride-2');
  await p.waitForTimeout(750);
  const idleAfter=await p.evaluate(()=>walkTest.body);
  console.log('studio-idle-after info:',idleAfter);
  assert(idleAfter.walkAmp<0.02,'expected smooth return to rest stance after stopping, got '+idleAfter.walkAmp);

  // 5c. Studio mirror (3/4 side-angle mid-stride profile)
  await p.evaluate(()=>{
   const w=walkTest;
   const near=w.nav.nearest(1.35,-2.05,1.0);
   if(near)w.pose(near[0],near[1],0.45,-0.22);
  });
  await waitFrames(2);
  await p.keyboard.down('w');
  await p.waitForFunction(()=>{
   const b=window.walkTest.body;
   return b.walkAmp>0.6&&Math.abs(Math.cos(b.walkPhase))>0.75;
  },{timeout:4000});
  const strideSide=await p.evaluate(()=>walkTest.body);
  console.log('studio-stride-side info:',strideSide);
  await p.screenshot({path:'testsite/body-studio-stride-side.png'});
  await p.keyboard.up('w');
  await p.waitForTimeout(600);

  // 5d. Studio mirror (strafe right stepping)
  await p.evaluate(()=>{
   const w=walkTest;
   const near=w.nav.nearest(1.75,-1.85,1.0);
   if(near)w.pose(near[0],near[1],0,-0.24);
  });
  await waitFrames(2);
  await p.keyboard.down('d');
  await p.waitForFunction(()=>{
   const b=window.walkTest.body;
   return b.walkAmp>0.4&&Math.abs(Math.sin(b.walkPhase))>0.6;
  },{timeout:4000});
  const strafeInfo=await p.evaluate(()=>walkTest.body);
  console.log('studio-strafe info:',strafeInfo);
  await p.screenshot({path:'testsite/body-studio-strafe.png'});
  await p.keyboard.up('d');
  await p.waitForTimeout(500);
  assert(strafeInfo.walkAmp>0.25,'expected active strafe amplitude while holding D, got '+strafeInfo.walkAmp);

  // 5e. Seated sofa pose (Studio Sofa · TV view): clear default view + visible seated legs looking down
  await p.evaluate(()=>walkTest.sofaView(1));
  await waitFrames(3);
  const sofaRes=await p.evaluate(()=>{
   const w=walkTest;
   const grab=()=>{
    const src=document.querySelector('#stage>canvas');
    const c=document.createElement('canvas');c.width=320;c.height=210;
    const g=c.getContext('2d');g.drawImage(src,0,0,c.width,c.height);
    return g.getImageData(0,0,c.width,c.height).data;
   };
   w.bodyRoot.visible=true;w.sofaView(1);const a=grab();
   w.bodyRoot.visible=false;w.sofaView(1);const b=grab();
   w.bodyRoot.visible=true;w.sofaView(1);
   let changed=0;
   for(let i=0;i<a.length;i+=4){
    if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>18)changed++;
   }
   return {body:w.body,changedPct:+(100*changed/(a.length/4)).toFixed(3)};
  });
  console.log('sofa-default:',sofaRes.changedPct+'%',{seated:sofaRes.body.seated,seatBlend:sofaRes.body.seatBlend,lThighX:sofaRes.body.lThighX,lCalfFlex:sofaRes.body.lCalfFlex});
  assert.equal(sofaRes.body.seated,true,'expected seated=true in sofaView');
  assert.equal(sofaRes.body.seatBlend,1,'expected seatBlend=1 in sofaView');
  assert(sofaRes.changedPct<0.05,'expected clear sofa TV default view, got '+sofaRes.changedPct+'%');
  await waitFrames(2);
  await p.screenshot({path:'testsite/body-sofa-default.png'});

  const sofaDown=await p.evaluate(()=>{
   const w=walkTest;
   const grab=()=>{
    const src=document.querySelector('#stage>canvas');
    const c=document.createElement('canvas');c.width=320;c.height=210;
    const g=c.getContext('2d');g.drawImage(src,0,0,c.width,c.height);
    return g.getImageData(0,0,c.width,c.height).data;
   };
   const wx=w.state.wx,wy=w.state.wy,h=w.state.heading;
   // Rotate look down while keeping seated=true via sofaView then keyboard/direct pitch?
   w.bodyRoot.visible=true;
   // Use direct mouse drag down to tilt pitch while staying seated
   return {wx,wy,h};
  });
  await p.mouse.move(640,300);
  await p.mouse.down();
  await p.mouse.move(640,680,{steps:6});
  await p.mouse.up();
  await waitFrames(3);
  const sofaDownDiff=await p.evaluate(()=>{
   const w=walkTest;
   const grab=()=>{
    const src=document.querySelector('#stage>canvas');
    const c=document.createElement('canvas');c.width=320;c.height=210;
    const g=c.getContext('2d');g.drawImage(src,0,0,c.width,c.height);
    return g.getImageData(0,0,c.width,c.height).data;
   };
   const beforePitch=w.state.pitch;
   w.bodyRoot.visible=true;document.getElementById('walkDay').click();const a=grab();
   w.bodyRoot.visible=false;document.getElementById('walkDay').click();const b=grab();
   w.bodyRoot.visible=true;document.getElementById('walkDay').click();
   let changed=0;
   for(let i=0;i<a.length;i+=4){
    if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>18)changed++;
   }
   return {pitch:+beforePitch.toFixed(3),seated:w.body.seated,changedPct:+(100*changed/(a.length/4)).toFixed(2)};
  });
  console.log('sofa-lookdown:',sofaDownDiff);
  assert.equal(sofaDownDiff.seated,true,'expected to remain seated while looking down');
  assert(sofaDownDiff.changedPct>4,'expected visible seated legs/lap looking down, got '+sofaDownDiff.changedPct+'%');
  await p.screenshot({path:'testsite/body-sofa-lookdown.png'});

  // Stand up with W and verify smooth exit from seated pose
  await p.keyboard.down('w');await p.waitForTimeout(300);await p.keyboard.up('w');
  await p.waitForTimeout(500);
  const stoodUp=await p.evaluate(()=>walkTest.body);
  console.log('sofa-stood-up:',{seated:stoodUp.seated,seatBlend:stoodUp.seatBlend});
  assert.equal(stoodUp.seated,false,'expected seated=false after pressing W');
  assert(stoodUp.seatBlend<0.1,'expected seatBlend to return near 0 after standing up');

  // Verify raycast/interactive switch near vanity mirror still works (Original)
  await switchLayout('original','Day');
  const doorBefore=await p.evaluate(()=>walkTest.doors.map(d=>d.open));
  await p.evaluate(()=>{const d=walkTest.doors.find(d=>d.label.includes('Bathroom'));if(d)d.toggle()});
  await p.waitForTimeout(200);
  const doorAfter=await p.evaluate(()=>walkTest.doors.map(d=>d.open));
  console.log('door toggle ok:',doorBefore,'->',doorAfter);
  // A portrait phone needs a tall mirror texture even after rotation.
  for(const [width,height] of [[390,844],[844,390],[1280,840]]){
   await p.setViewportSize({width,height});
   await waitFrames(3);
   const ratios=await p.evaluate(()=>walkTest.bodyRoot.parent.children
    .filter(o=>o.userData.mirrorPixels).map(o=>{
     const target=o.getRenderTarget();
     return target.width/target.height;
    }));
   assert(ratios.length&&ratios.every(r=>Math.abs(r-width/height)<.01),
    'mirror targets should follow the viewport aspect ratio');
  }

  console.log('Errors:',errors);
  assert.deepEqual(errors,[]);
  console.log('ALL BODY CHECKS PASSED');
 }finally{await b.close()}
})()
