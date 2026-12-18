// Cool interactive Walk-mode appliances & fixtures:
// Sony BRAVIA XR-77A80K, Room 2 Ceiling Fan, Bathroom & Kitchen Faucets with animated water/ripples,
// Hinged Glass Shower Door, Hinged Toilet Lids (Bath & Separate WC), Wall ACs, and Vinyl Turntable.
const walkInteractives=[];
let interTime=0;

function clearWalkInteractives(){heaterLevel.value=0;screenPower.value=0;walkInteractives.length=0;interTime=0;walkAudio.resetLoops()}

function makeTvCanvas(mode,ownFn){
 const c=document.createElement('canvas');c.width=1280;c.height=720;
 const g=c.getContext('2d'),W=640,H=360;g.scale(2,2);
 if(mode===1){
  // A seeded skyline with rows of individual windows and warped reflections.
  let seed=74;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const skyline=g.createLinearGradient(0,0,0,243);
  for(const [p,color] of [[0,'#1f3051'],[.31,'#535884'],[.64,'#b87e86'],[.89,'#fc9960'],[1,'#ffd389']])skyline.addColorStop(p,color);
  g.fillStyle=skyline;g.fillRect(0,0,W,H);
  const halo=g.createRadialGradient(414,171,9,414,171,147);
  halo.addColorStop(0,'#ffffb3');halo.addColorStop(.16,'#ffd285ce');halo.addColorStop(.49,'#ffab645b');halo.addColorStop(1,'#ffac6900');
  g.fillStyle=halo;g.fillRect(0,0,W,H);
  g.fillStyle='#fffee1';g.beginPath();g.arc(414,171,16,0,Math.PI*2);g.fill();
  for(let j=0;j<83;j++){
   g.fillStyle='rgba(255,201,171,'+(.03+rnd()*.07)+')';
   g.beginPath();g.ellipse(rnd()*W,32+151*rnd(),6+63*rnd(),.24+1.6*rnd(),-.035,0,Math.PI*2);g.fill()
  }
  for(let layer=0;layer<4;layer++){
   let x=-10;
   while(x<W){
    const w=5+rnd()**2*(19+layer*6),low=1-Math.exp(-(((x-396)/96)**2));
    const h=10+Math.pow(rnd(),2)*(38+layer*27)*low+layer*5;
    const y=234-h;
    const tint=['#bb7976','#765469','#473951','#1a2336'][layer];
    g.fillStyle=tint;g.fillRect(x,y,w,h+7);
    if(rnd()<.5)g.fillRect(x+2,y-4,w*.5,6);
    if(h>84)g.fillRect(x+w*.31,y-14,.72,17);
    g.fillStyle='rgba(10,14,33,.28)';g.fillRect(x,y,.30*w,h+5);
    if(layer>=1){
     for(let r=4;r<h-2;r+=3.6)for(let u=1.6;u<w-1;u+=3.6){
      const t=rnd();
      g.fillStyle=t>.93?'#ffd99a':t>.72?'#ffbc708c':t>.5?'#a9c1df38':'#12162679';
      g.fillRect(x+u,y+r,1.54,1.42)
     }
    }
    x+=w+rnd()*3.4
   }
  }
  const harbor=g.createLinearGradient(0,239,0,H);
  harbor.addColorStop(0,'#59495d');harbor.addColorStop(1,'#10172e');
  g.fillStyle=harbor;g.fillRect(0,240,W,120);
  const skyCopy=document.createElement('canvas');skyCopy.width=c.width;skyCopy.height=480;skyCopy.getContext('2d').drawImage(c,0,0);
  for(let y=240;y<H;y++){
   const wave=1+(y-240)*.079;
   g.globalAlpha=.34;
   g.drawImage(skyCopy,0,(238-(y-240)*.89)*2,W*2,2,wave*(rnd()-.5),y,W,1);
   g.globalAlpha=.65;
   for(let i=0;i<32;i++){
    const x=rnd()*W;
    g.fillStyle=rnd()<.5?'#14182f99':'#ba98ae3a';g.fillRect(x,y,rnd()*wave*2,.62)
   }
   g.globalAlpha=1;
   if(rnd()<.77){
    g.fillStyle='rgba(255,189,106,'+(.15+rnd()*.67)+')';
    g.fillRect(407+(rnd()-.62)*(23+wave*4),y,4+rnd()*23,.84)
   }
  }
  g.fillStyle='#0c1022';g.fillRect(0,236,W,5);
  for(let i=0;i<120;i++){g.fillStyle=i%3?'#f9b052':'#fffbcf';g.fillRect(W*rnd(),236+rnd()*3,1+rnd()*2,.83)}

  // Cinema letterbox & playback HUD
  g.fillStyle='#08090d';g.fillRect(0,0,W,26);g.fillRect(0,H-36,W,36);
  g.fillStyle='rgba(255,255,255,.22)';g.fillRect(28,H-16,W-56,4);
  g.fillStyle='#e56338';g.fillRect(28,H-16,(W-56)*.38,4);
  g.fillStyle='#fff';g.font='600 13px system-ui,sans-serif';g.fillText('PLAYING · GOLDEN HOUR',28,H-22)
 }else{
  // Ambient Gallery Art & Live Clock
  const bg=g.createLinearGradient(0,0,W,H);
  bg.addColorStop(0,'#f2ede2');bg.addColorStop(1,'#e2d8c7');
  g.fillStyle=bg;g.fillRect(0,0,W,H);
  g.fillStyle='#c46542';g.beginPath();g.arc(210,180,96,0,Math.PI*2);g.fill();
  g.fillStyle='#304d48';g.beginPath();g.arc(255,210,72,Math.PI*.9,Math.PI*2.1);g.fill();
  g.strokeStyle='#232629';g.lineWidth=3;g.strokeRect(42,38,295,284);
  g.fillStyle='#636661';g.font='500 16px system-ui,sans-serif';g.fillText('AMBIENT FRAME · LIVING ROOM',388,212);
  g.fillStyle='#8c7a62';g.fillRect(388,232,140,2)
 }
 const tex=ownFn(new T.CanvasTexture(c));
 if(mode===2){
  const draw=()=>{
   const bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#f2ede2');bg.addColorStop(1,'#e2d8c7');g.fillStyle=bg;g.fillRect(373,104,245,91);
   g.fillStyle='#24282b';g.font='300 68px system-ui,sans-serif';g.fillText(clockText(),388,176);
   tex.needsUpdate=true
  };
  clockFaces.set('tv',draw);draw()
 }
 tex.colorSpace=T.SRGBColorSpace;
 return tex
}

function buildWalkInteractives(view,ctx,finishFn,ownFn){
 walkInteractives.length=0;
 interTime=0;
 kitchenShade(view);livingWindow(view,finishFn);
 const pt=(x,y,z)=>new T.Vector3(x,z,-y);

 // ------------------------------------------------------------------
 // 1. Sony BRAVIA XR-77A80K (works across Original, Office, Studio)
 // ------------------------------------------------------------------
 if(ctx.tvScreenBox){
  const sb=ctx.tvScreenBox;
  const center=sb.getCenter(new T.Vector3()),size=sb.getSize(new T.Vector3());
  const tex1=makeTvCanvas(1,ownFn),tex2=makeTvCanvas(2,ownFn);
  const screenMat=ownFn(new T.MeshBasicMaterial({map:tex1,toneMapped:false}));
  const screenGeo=ownFn(new T.PlaneGeometry(size.z-.01,size.y-.01));
  const screenMesh=new T.Mesh(screenGeo,screenMat);
  screenMesh.position.set(sb.min.x-.002,center.y,center.z);
  screenMesh.rotation.y=-Math.PI/2;
  screenMesh.visible=false;
  const hitMat=ownFn(new T.MeshBasicMaterial({transparent:true,opacity:.001,depthWrite:false}));
  const hitGeo=ownFn(new T.PlaneGeometry(size.z,size.y));
  const hitMesh=new T.Mesh(hitGeo,hitMat);
  hitMesh.position.set(sb.min.x-.004,center.y,center.z);
  hitMesh.rotation.y=-Math.PI/2;
  view.add(screenMesh,hitMesh);
  const tvItem={
   id:'tv',label:'Sony BRAVIA XR-77A80K',state:0,maxDist:5.2,meshes:[hitMesh],
   getTitle:()=>tvItem.state===0?'Turn on 77" BRAVIA':tvItem.state===1?'Switch TV channel (Ambient)':'Turn off 77" BRAVIA',
   toggle(){
    tvItem.state=(tvItem.state+1)%3;screenPower.value=tvItem.state;
    if(tvItem.state===0){screenMesh.visible=false}
    else{screenMat.map=tvItem.state===1?tex1:tex2;screenMat.needsUpdate=true;screenMesh.visible=true}
    walkAudio.playTv(tvItem.state)
   },
   step(){return false}
  };
  hitMesh.userData.interactive=tvItem;
  walkInteractives.push(tvItem)
 }

 // ------------------------------------------------------------------
 // 2. Room 2 Ceiling Fan (3-speed inertia spin)
 // ------------------------------------------------------------------
 if(ctx.fanBlades&&ctx.fanBlades.length){
  const bladeMesh=bakeDynamicDoor(ctx.fanBlades,2.02,-1.62,finishFn,ownFn);
  const hitGeo=ownFn(new T.CylinderGeometry(.55,.55,.14,20));
  const hitMat=ownFn(new T.MeshBasicMaterial({transparent:true,opacity:.001,depthWrite:false}));
  const hitDisc=new T.Mesh(hitGeo,hitMat);
  hitDisc.position.set(0,2.30,0);
  const fanGroup=new T.Group();
  fanGroup.position.set(2.02,0,1.62);
  fanGroup.add(bladeMesh,hitDisc);
  view.add(fanGroup);
  let curVel=0;
  const fanItem={
   id:'fan',label:'Room 2 ceiling fan',state:0,maxDist:4.6,meshes:[bladeMesh,hitDisc],
   getTitle:()=>fanItem.state===0?'Turn on ceiling fan':fanItem.state===1?'Ceiling fan: High speed':'Turn off ceiling fan',
   toggle(){
    fanItem.state=(fanItem.state+1)%3;
    walkAudio.playSwitch(fanItem.state>0);
    walkAudio.setFan(fanItem.state)
   },
   step(dt){
    const targetVel=fanItem.state===0?0:fanItem.state===1?3.4:7.6;
    if(Math.abs(targetVel-curVel)<.02&&targetVel===0){curVel=0;return false}
    curVel+=(targetVel-curVel)*Math.min(1,dt*3.2);
    fanGroup.rotation.y=(fanGroup.rotation.y+curVel*dt)%(Math.PI*2);
    fanGroup.updateMatrixWorld(true);
    return Math.abs(curVel)>.02||targetVel>0
   }
  };
  bladeMesh.userData.interactive=hitDisc.userData.interactive=fanItem;
  walkInteractives.push(fanItem)
 }

 // ------------------------------------------------------------------
 // 3. Bathroom & Kitchen Running Water Faucets (animated stream & ripples)
 // ------------------------------------------------------------------
 const spouts=[1,2].map(i=>model.parts.find(p=>p[0]==='Stainless sink '+i)[2][10]);
 const faucets=[
  {id:'faucet_bath',label:'Bathroom faucet',sx:2.57,sy:.255,topZ:1.032,botZ:.774,hit:[2.57,.16,1.00]},
  ...spouts.map(([sx,y],i)=>({id:'faucet_kitchen_'+(i+1),label:i?'Kitchen right faucet':'Kitchen left faucet',
    sx,sy:y+.162,topZ:1.134,botZ:.762,hit:[sx,y+.075,1.08]}))
 ];
 for(const fc of faucets){
  const len=fc.topZ-fc.botZ;
  const streamGeo=ownFn(new T.CylinderGeometry(.007,.010,len,12));
  const streamMat=ownFn(new T.MeshBasicMaterial({color:0xc9ebfa,transparent:true,opacity:.62,depthWrite:false}));
  const stream=new T.Mesh(streamGeo,streamMat);
  stream.position.copy(pt(fc.sx,fc.sy,fc.botZ+len*.5));
  stream.visible=false;
  const ripples=[];
  for(let ri=0;ri<2;ri++){
   const rg=ownFn(new T.RingGeometry(.016,.024,24));rg.rotateX(-Math.PI/2);
   const rm=ownFn(new T.MeshBasicMaterial({color:0xe2f5fd,transparent:true,opacity:.55,side:T.DoubleSide,depthWrite:false}));
   const rmesh=new T.Mesh(rg,rm);
   rmesh.position.copy(pt(fc.sx,fc.sy,fc.botZ+.004));
   rmesh.visible=false;
   view.add(rmesh);ripples.push({mesh:rmesh,mat:rm,phase:ri*.5})
  }
  const hGeo=ownFn(new T.CylinderGeometry(.11,.11,.28,12));
  const hMat=ownFn(new T.MeshBasicMaterial({transparent:true,opacity:.001,depthWrite:false}));
  const hMesh=new T.Mesh(hGeo,hMat);
  hMesh.position.copy(pt(fc.hit[0],fc.hit[1],fc.hit[2]));
  view.add(stream,hMesh);
  const fItem={
   id:fc.id,label:fc.label,state:0,maxDist:3.2,meshes:[hMesh],
   getTitle:()=>fItem.state?'Turn off '+fc.label:'Turn on '+fc.label,
   toggle(){
    fItem.state=fItem.state?0:1;
    stream.visible=!!fItem.state;
    for(const rp of ripples)rp.mesh.visible=!!fItem.state;
    walkAudio.playTap(fItem.state);
    const activeW=walkInteractives.filter(x=>x.id.startsWith('faucet_')&&x.state).length;
    walkAudio.setWater(activeW)
   },
   step(){
    if(!fItem.state)return false;
    const pulse=1+.18*Math.sin(interTime*24);
    stream.scale.set(pulse,1,pulse);
    for(const rp of ripples){
     const ph=(interTime*1.45+rp.phase)%1;
     const sc=1+ph*2.6;
     rp.mesh.scale.set(sc,1,sc);
     rp.mat.opacity=(1-ph)*.60
    }
    return true
   }
  };
  hMesh.userData.interactive=fItem;
  walkInteractives.push(fItem)
 }

 // ------------------------------------------------------------------
 // 4. Bathroom Hinged Glass Shower Door
 // ------------------------------------------------------------------
 if(ctx.showerDoorMeshes&&ctx.showerDoorMeshes.length){
  const glassMesh=bakeDynamicDoor(ctx.showerDoorMeshes,3.36,1.69,finishFn,ownFn);
  const knobMat=new T.MeshStandardMaterial({color:0xc5c9cf,roughness:.24,metalness:.85});
  const knobGeo=new T.CylinderGeometry(.020,.020,.064,18);
  knobGeo.rotateX(Math.PI/2);
  const knobMesh=bakeDynamicDoor([{geometry:knobGeo,matrixWorld:new T.Matrix4().makeTranslation(3.92,1.02,-1.69),material:knobMat}],3.36,1.69,finishFn,ownFn);
  knobGeo.dispose();knobMat.dispose();
  const sGroup=new T.Group();
  sGroup.position.set(3.36,0,-1.69);
  sGroup.add(glassMesh,knobMesh);doorTrims(sGroup,finishFn,ownFn);
  view.add(sGroup);
  let openVal=0;
  const showerItem={
   id:'shower_door',label:'Shower glass door',state:0,maxDist:3.6,meshes:[glassMesh,knobMesh],
   getTitle:()=>showerItem.state?'Close shower door':'Open shower door',
   toggle(){showerItem.state=showerItem.state?0:1;walkAudio.playShowerDoor(showerItem.state===1)},
   step(dt){
    const diff=showerItem.state-openVal;
    if(Math.abs(diff)<1e-4){openVal=showerItem.state;return false}
    openVal+=Math.min(Math.abs(diff),dt*2.8)*Math.sign(diff);
    const e=openVal*openVal*(3-2*openVal);
    // Swings South out into bathroom floor (-Math.PI*0.44 keeps clear of toilet & vanity)
    sGroup.rotation.y=-e*Math.PI*.44;
    sGroup.updateMatrixWorld(true);
    return true
   }
  };
  glassMesh.userData.interactive=knobMesh.userData.interactive=showerItem;
  walkInteractives.push(showerItem)
 }

 // ------------------------------------------------------------------
 // 5. Hinged Porcelain Toilet Lids (Separate WC + Bathroom WC)
 // ------------------------------------------------------------------
 for(const unit of basinsWC)softClose(view,unit,finishFn,ownFn);


 // ------------------------------------------------------------------
 // 6. Wall Air Conditioners (Living TV AC, Bedroom AC, Room 2 AC)
 // ------------------------------------------------------------------
 splitControls(view,ctx.acBoxes,finishFn,ownFn);


 // ------------------------------------------------------------------
 // 7. Record Cabinet Turntable (Original and Studio)
 // ------------------------------------------------------------------
 if(ctx.stereo)turntable(view,finishFn);

 // 8. Kitchen 5-Burner Gas Hob (all 3 layouts)
 // ------------------------------------------------------------------
 {
  const burners=[[0.025,-6.048,.056],[0.025,-5.830,.044],[0.495,-6.048,.042],[0.495,-5.830,.056],[0.260,-5.922,.076]];
  const flameMeshes=[];
  for(const [bx,by,br] of burners){
   const fg=ownFn(new T.TorusGeometry(br,.0075,10,24));fg.rotateX(Math.PI/2);
   const fm=ownFn(new T.MeshBasicMaterial({color:0x3ca2ff,transparent:true,opacity:.92,depthWrite:false}));
   const f=new T.Mesh(fg,fm);f.position.copy(pt(bx,by,.956));f.visible=false;
   const ig=ownFn(new T.CylinderGeometry(br*.72,br*.92,.014,18,1,true));
   const im=ownFn(new T.MeshBasicMaterial({color:0xff9a3c,transparent:true,opacity:.55,side:T.DoubleSide,depthWrite:false}));
   const inf=new T.Mesh(ig,im);inf.position.copy(pt(bx,by,.960));inf.visible=false;
   view.add(f,inf);
   flameMeshes.push({ring:f,cone:inf,rm:fm,cm:im,phase:bx*5+by*3})
  }
  const hGeo=ownFn(new T.BoxGeometry(.72,.10,.50));
  const hMat=ownFn(new T.MeshBasicMaterial({transparent:true,opacity:.001,depthWrite:false}));
  const hMesh=new T.Mesh(hGeo,hMat);hMesh.position.copy(pt(.26,-5.95,.96));
  view.add(hMesh);
  const hobItem={
   id:'hob',label:'gas cooktop',state:0,maxDist:3.4,meshes:[hMesh],
   getTitle:()=>hobItem.state?'Turn off gas cooktop':'Ignite gas cooktop',
   toggle(){
    hobItem.state=hobItem.state?0:1;
    for(const fl of flameMeshes){fl.ring.visible=fl.cone.visible=!!hobItem.state}
    walkAudio.playGasIgnite(hobItem.state===1);
    walkAudio.setGas(hobItem.state===1)
   },
   step(){
    if(!hobItem.state)return false;
    for(const fl of flameMeshes){
     const p=.88+.22*Math.sin(interTime*26+fl.phase);
     fl.cone.scale.set(1,p,1);
     fl.rm.opacity=.82+.16*Math.sin(interTime*31+fl.phase);
     fl.cm.opacity=.40+.24*Math.cos(interTime*22+fl.phase)
    }
    return true
   }
  };
  hMesh.userData.interactive=hobItem;
  walkInteractives.push(hobItem)
 }

 // ------------------------------------------------------------------
 // 9. Kitchen Oven (amber glow + indicator LED)
 // ------------------------------------------------------------------
 {
  const ovenLight=cookerDoor(view,false);
  const oLed=new T.Mesh(ownFn(new T.BoxGeometry(.006,.014,.014)),ownFn(new T.MeshBasicMaterial({color:0xff7a22})));
  oLed.position.copy(pt(-1.640,-4.815,1.258));oLed.visible=false;
  const hit=new T.Mesh(ownFn(new T.BoxGeometry(.08,.56,.58)),ownFn(new T.MeshBasicMaterial({transparent:true,opacity:.001,depthWrite:false})));
  hit.position.copy(pt(-1.64,-4.815,.98));
  view.add(oLed,hit);
  const ovenItem={
   id:'oven',label:'oven',state:0,maxDist:3.4,meshes:[hit],
   getTitle:()=>ovenItem.state?'Turn off oven':'Turn on oven',
   toggle(){
    ovenItem.state=ovenItem.state?0:1;
    oLed.visible=!!ovenItem.state;
    walkAudio.setOven(ovenItem.state);
    walkAudio.playApplianceBeep(ovenItem.state===1)
   },
   step(dt){return ovenLight(ovenItem.state,dt)}
  };
  hit.userData.interactive=ovenItem;
  walkInteractives.push(ovenItem)
 }

 // ------------------------------------------------------------------
 // 10. Kitchen Microwave (6-second warm glow + hum + DING!)
 // ------------------------------------------------------------------
 {
  const microwaveLight=cookerDoor(view,true);
  const hit=new T.Mesh(ownFn(new T.BoxGeometry(.08,.26,.48)),ownFn(new T.MeshBasicMaterial({transparent:true,opacity:.001,depthWrite:false})));
  hit.position.copy(pt(-1.695,-4.815,1.474));
  view.add(hit);
  let mTimer=0;
  const microItem={
   id:'microwave',label:'microwave',state:0,maxDist:3.4,meshes:[hit],
   getTitle:()=>microItem.state?'Stop microwave':'Start microwave (6s)',
   toggle(){
    microItem.state=microItem.state?0:1;
    mTimer=microItem.state?6.0:0;

    walkAudio.playApplianceBeep(microItem.state===1);
    walkAudio.setMicrowave(microItem.state===1)
   },
   step(dt){
    if(!microItem.state)return microwaveLight(false,dt);
    mTimer-=dt;
    microwaveLight(true,dt);
    if(mTimer<=0){
     microItem.state=0;
     walkAudio.setMicrowave(false);
     walkAudio.at(microItem,()=>walkAudio.playMicrowaveDing());
     return true
    }
    return true
   }
  };
  hit.userData.interactive=microItem;
  walkInteractives.push(microItem)
 }

 // ------------------------------------------------------------------
 // 11. Bathroom Overhead Rainfall Shower
 // ------------------------------------------------------------------
 {
  const jets=showerJets(),splashes=[],segments=5;
  const dMat=ownFn(new T.MeshBasicMaterial({color:0xd8f3ff,transparent:true,opacity:.44,depthWrite:false}));
  const rain=ownFn(new T.InstancedMesh(ownFn(new T.CylinderGeometry(.0016,.0011,1,5)),dMat,jets.length*segments));
  rain.instanceMatrix.setUsage(T.DynamicDrawUsage);
  rain.frustumCulled=false;rain.visible=false;view.add(rain);
  const transform=new T.Matrix4();
  const fall=t=>2.13-2.098*t*(.45+.55*t);
  for(let ri=0;ri<3;ri++){
   const rg=ownFn(new T.RingGeometry(.03,.046,24));rg.rotateX(-Math.PI/2);
   const rm=ownFn(new T.MeshBasicMaterial({color:0xeaf8ff,transparent:true,opacity:.5,side:T.DoubleSide,depthWrite:false}));
   const s=new T.Mesh(rg,rm);
   s.position.copy(pt(3.94,2.24,.032));s.visible=false;view.add(s);
   splashes.push({m:s,mat:rm,phase:ri*.33})
  }
  const hValve=new T.Mesh(ownFn(new T.CylinderGeometry(.14,.14,.28,12)),ownFn(new T.MeshBasicMaterial({transparent:true,opacity:.001,depthWrite:false})));
  hValve.position.copy(pt(3.84,2.52,1.10));
  const hHead=new T.Mesh(ownFn(new T.CylinderGeometry(.18,.18,.16,12)),ownFn(new T.MeshBasicMaterial({transparent:true,opacity:.001,depthWrite:false})));
  hHead.position.copy(pt(3.94,2.24,2.10));
  view.add(hValve,hHead);
  const rainItem={
   id:'shower_rain',label:'rainfall shower',state:0,maxDist:3.6,meshes:[hValve,hHead],
   getTitle:()=>rainItem.state?'Turn off shower':'Turn on rainfall shower',
   toggle(){
    rainItem.state=rainItem.state?0:1;
    rain.visible=!!rainItem.state;
    for(const s of splashes)s.m.visible=!!rainItem.state;
    walkAudio.playTap(rainItem.state===1);
    walkAudio.setShower(rainItem.state===1)
   },
   step(){
    if(!rainItem.state)return false;
    // Each jet starts on a nozzle. Stretch and separate drops as they fall.
    for(let i=0;i<jets.length;i++){
     const {x,z}=jets[i],phase=(interTime*(7.1+.49*Math.sin(i*73))+i*.618034)%1;
     for(let n=0;n<segments;n++){
      const t=(n+phase)/(segments-1);
      const top=fall(Math.min(1,Math.max(0,t-.25))),bottom=fall(Math.min(1,t-.054*t*t));
      const scale=1+.2*Math.cos(i*17+n*5+phase);
      transform.makeScale(scale,Math.max(.00001,top-bottom),scale);
      transform.setPosition(x,(top+bottom)*.5,z);
      rain.setMatrixAt(i*segments+n,transform)
     }
    }
    rain.instanceMatrix.needsUpdate=true;
    for(const s of splashes){
     const ph=(interTime*1.7+s.phase)%1;
     const sc=1+ph*4.2;
     s.m.scale.set(sc,1,sc);
     s.mat.opacity=(1-ph)*.52
    }
    return true
   }
  };
  hValve.userData.interactive=hHead.userData.interactive=rainItem;
  walkInteractives.push(rainItem)
 }

 // ------------------------------------------------------------------
 // 12. Bathroom & Separate WC Toilet Flush Plates (swirl wave + flush SFX)
 // ------------------------------------------------------------------
 for(const fl of [
  {id:'flush_bath',label:'bathroom flush plate',px:2.84,py:2.356,pz:.985,bx:2.84,by:2.209,bz:.24},
  {id:'flush_wc',label:'WC flush plate',px:2.072,py:2.245,pz:.980,bx:1.869,by:2.245,bz:.24}
 ]){
  const waveG=ownFn(new T.RingGeometry(.035,.043,36));waveG.rotateX(-Math.PI/2);
  const waveM=ownFn(new T.MeshBasicMaterial({color:0xbce9f7,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));
  const wave=new T.Mesh(waveG,waveM);
  wave.position.copy(pt(fl.bx,fl.by,fl.bz));wave.visible=false;
  const hit=new T.Mesh(ownFn(new T.BoxGeometry(.26,.18,.26)),ownFn(new T.MeshBasicMaterial({transparent:true,opacity:.001,depthWrite:false})));
  hit.position.copy(pt(fl.px,fl.py,fl.pz));
  view.add(wave,hit);
  let timer=0;
  const flItem={
   id:fl.id,label:fl.label,state:0,maxDist:2.8,meshes:[hit],
   getTitle:()=>flItem.state?'Flushing...':'Flush toilet',
   toggle(){
    if(flItem.state)return;
    flItem.state=1;timer=3.2;wave.visible=true;
    walkAudio.playFlush()
   },
   step(dt){
    if(!flItem.state)return false;
    timer-=dt;
    const ph=(3.2-timer)/3.2;
    const sc=.84+.34*Math.sin(ph*Math.PI*7);
    wave.scale.set(sc,1,sc);wave.position.y=.24+.008*Math.sin(ph*Math.PI);
    waveM.opacity=Math.sin(ph*Math.PI)*.78;
    if(timer<=0){flItem.state=0;wave.visible=false;return false}
    return true
   }
  };
  hit.userData.interactive=flItem;
  walkInteractives.push(flItem)
 }

 // ------------------------------------------------------------------
 // 13. Computer Desk Workstation Monitor (all 3 layouts)
 // ------------------------------------------------------------------
 {
  const pcTex=workstation();
  const monCfg=choice===0
   ?{pos:[-3.419,1.0935,-5.930],rotY:Math.PI/2,w:.60,h:.33}
   :choice===1
   ?{pos:[2.565,1.040,.371],rotY:0,w:.64,h:.35}
   :{pos:[-3.453,1.040,-5.920],rotY:Math.PI/2,w:.64,h:.35};
  const scrMat=ownFn(new T.MeshBasicMaterial({map:pcTex,toneMapped:false}));
  const scr=new T.Mesh(ownFn(new T.PlaneGeometry(monCfg.w,monCfg.h)),scrMat);
  scr.position.set(...monCfg.pos);scr.rotation.y=monCfg.rotY;scr.visible=false;
  const hit=new T.Mesh(ownFn(new T.PlaneGeometry(monCfg.w+.04,monCfg.h+.04)),ownFn(new T.MeshBasicMaterial({transparent:true,opacity:.001,depthWrite:false})));
  hit.position.set(monCfg.pos[0]+(monCfg.rotY?0.004:0),monCfg.pos[1],monCfg.pos[2]+(monCfg.rotY?0:0.004));
  hit.rotation.y=monCfg.rotY;
  view.add(scr,hit);
  const laptop=choice===0?new T.Mesh(ownFn(new T.PlaneGeometry(.306,.20)),ownFn(new T.MeshBasicMaterial({map:laptopScene(),toneMapped:false}))):null;
  if(laptop){
   laptop.position.set(-3.458,1.034,-5.39);laptop.rotation.y=Math.PI/2;laptop.visible=false;view.add(laptop)
  }
  ctx.deskLight.value.set(...monCfg.pos,0);
  const pcItem={
   id:'computer',label:'workstation monitor',state:0,maxDist:3.6,meshes:[hit],
   getTitle:()=>pcItem.state?'Sleep monitor':'Wake workstation monitor',
   toggle(){
    pcItem.state=pcItem.state?0:1;
    scr.visible=!!pcItem.state;
    if(laptop)laptop.visible=scr.visible;
    ctx.deskLight.value.w=pcItem.state;
    walkAudio.playComputer(pcItem.state===1)
   },
   step(){return false}
  };
  hit.userData.interactive=pcItem;
  walkInteractives.push(pcItem)
 }

 // ------------------------------------------------------------------
 // 14 & 15. Bathroom Wall Heater & Kitchen Espresso Machine (Original only)
 // ------------------------------------------------------------------
 if(choice===0){
  heaterControl(view,ownFn);

  // Espresso Machine brew pour + steam wisps at (-1.94, -5.74, 0.931)
  const cupG=new T.CylinderGeometry(.024,.019,.042,16);
  const cupM=new T.MeshStandardMaterial({color:0xf2efe8,roughness:.35});
  const cup=bakeDynamicDoor([{geometry:cupG,matrixWorld:new T.Matrix4(),material:cupM}],0,0,finishFn,ownFn);
  cupG.dispose();cupM.dispose();
  cup.position.copy(pt(-1.94,-5.74,.952));
  const pourG=ownFn(new T.CylinderGeometry(.003,.0025,.10,8));
  const pourM=ownFn(new T.MeshBasicMaterial({color:0x4b2814}));
  const pour=new T.Mesh(pourG,pourM);pour.position.copy(pt(-1.94,-5.74,1.022));pour.visible=false;
  const steams=[];
  for(let si=0;si<3;si++){
   const sg=ownFn(new T.CylinderGeometry(.004,.009,.06,8));
   const sm=ownFn(new T.MeshBasicMaterial({color:0xf4f7fa,transparent:true,opacity:0,depthWrite:false}));
   const st=new T.Mesh(sg,sm);st.position.copy(pt(-1.94,-5.74,1.02));st.visible=false;
   view.add(st);steams.push({m:st,mat:sm,phase:si*.33})
  }
  const eHit=new T.Mesh(ownFn(new T.BoxGeometry(.26,.30,.22)),ownFn(new T.MeshBasicMaterial({transparent:true,opacity:.001,depthWrite:false})));
  eHit.position.copy(pt(-2.00,-5.74,1.04));
  view.add(cup,pour,eHit);
  let brewT=0;
  const espItem={
   id:'espresso',label:'espresso machine',state:0,maxDist:3.2,meshes:[eHit,cup],
   getTitle:()=>espItem.state?'Brewing espresso...':'Brew fresh espresso',
   toggle(){
    if(espItem.state)return;
    espItem.state=1;brewT=4.8;pour.visible=true;
    for(const s of steams)s.m.visible=true;
    walkAudio.playEspresso()
   },
   step(dt){
    if(!espItem.state)return false;
    brewT-=dt;
    pour.visible=brewT>.9;
    for(const s of steams){
     const ph=(interTime*.95+s.phase)%1;
     s.m.position.y=.98+ph*.20;
     s.m.position.x=-1.94+Math.sin(interTime*5+s.phase*6)*.012;
     s.mat.opacity=Math.sin(ph*Math.PI)*.42
    }
    if(brewT<=0){
     espItem.state=0;pour.visible=false;
     for(const s of steams)s.m.visible=false;
     return false
    }
    return true
   }
  };
  eHit.userData.interactive=cup.userData.interactive=espItem;
  walkInteractives.push(espItem)
 }
}

function stepInteractives(dt){
 interTime+=dt;
 let any=false;
 for(const item of walkInteractives){
  if(item.step(dt))any=true
 }
 return any
}

function toggleInteractive(item){
 if(!item||!walking)return;
 walkAudio.at(item,()=>item.toggle());
 canvas.title=item.getTitle();
 updateWalk()
}

const interRay=new T.Raycaster();
function interactiveHit(e){
 if(!walking||!walkScene||!walkInteractives.length)return null;
 const rect=canvas.getBoundingClientRect();
 if(!rect.width||!rect.height)return null;
 const ndc=new T.Vector2(((e.clientX-rect.left)/rect.width)*2-1,1-((e.clientY-rect.top)/rect.height)*2);
 interRay.setFromCamera(ndc,walkCam);
 interRay.near=.02;interRay.far=5.5;
 const targets=[];
 for(const it of walkInteractives)for(const m of it.meshes)targets.push(m);
 const hits=interRay.intersectObjects(targets,false);
 if(!hits.length)return null;
 const best=hits[0];
 const it=best.object.userData.interactive;
 if(!it||best.distance>(it.maxDist||4.0))return null;
 const blockers=interRay.intersectObjects(walkScene.children,false);
 for(const b of blockers){
  if(b.distance>=best.distance-.04)break;
  if(targets.includes(b.object))continue;
  if(!b.object.isReflector&&!b.object.material?.transparent)return null
 }
 return it
}
