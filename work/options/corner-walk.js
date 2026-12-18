// Track mounting points after furniture transforms, before the static walk batch.
const cornerSource=[new T.Vector3(),new T.Vector3()];
const cornerEnabled=new T.Vector2(),cornerPicks=[];
const cornerSwitches=document.createElement('div');
cornerSwitches.id='deskLights';cornerSwitches.hidden=true;
cornerSwitches.innerHTML='<button aria-pressed="true" type="button">Wall light</button><button aria-pressed="false" type="button">Desk lamp</button>';
walkPanel.appendChild(cornerSwitches);
function cornerTargets(source){
 cornerPicks.length=0;cornerEnabled.set(0,0);
 if(choice===0){
  source.traverse(obj=>{
   if(obj.userData.lampButton)cornerPicks.push({p:obj.getWorldPosition(new T.Vector3()),which:1,plate:true});
   const type=obj.userData.emitter;
   if(!type)return;
   const which=type%2;
   const p=obj.getWorldPosition(new T.Vector3());
   if(type<4){
    cornerSource[which].copy(p);cornerEnabled.setComponent(which,1);
    p.y+=which?.066:.047;
   }else{p.y+=.015;p.z+=.002}
   cornerPicks.push({p,which,plate:type>3})
  })
 }
 for(let i=0;i<2;i++)cornerSwitches.children[i].hidden=!cornerEnabled.getComponent(i);
 cornerSwitches.hidden=true;canvas.style.removeProperty('cursor');canvas.removeAttribute('title')
}
function toggleCorner(i){
 if(!walking||choice!==0||!cornerEnabled.getComponent(i))return;
 const power=i?taskPower:spotPower;
 power.value=1-power.value;
 if(!i)zoneOn.value[16]=power.value;
 walkAudio.playSwitch(power.value>.5);
 walkMessage((i?'Desk lamp':'Wall spotlight')+(power.value?' · On':' · Off'));
 cornerSwitches.children[i].setAttribute('aria-pressed',String(!!power.value));
 walkDraw()
}
for(let i=0;i<2;i++)cornerSwitches.children[i].onclick=()=>toggleCorner(i);
function cornerHit(e){
 if(!walking||choice!==0||!walkScene||!cornerPicks.length)return -1;
 const rect=canvas.getBoundingClientRect();
 let best=1,pick=-1;
 for(const {p,which,plate} of cornerPicks){
  if(!cornerEnabled.getComponent(which))continue;
  const dist=p.distanceTo(walkCam.position);
  if(dist>3.8)continue;
  const q=p.clone().project(walkCam);
  if(q.z<=0||q.z>1||Math.abs(q.x)>1||Math.abs(q.y)>1)continue;
  const dx=(q.x*.5+.5)*rect.width+rect.left-e.clientX,dy=(.5-q.y*.5)*rect.height+rect.top-e.clientY;
  const scale=rect.height/(2*Math.tan(walkCam.fov*Math.PI/360)*dist);
  const radius=Math.max(e.pointerType==='touch'?23:12,scale*(plate?.048:.101));
  const error=(dx*dx+dy*dy)/(radius*radius);
  if(error>=best)continue;
  const line=new T.Raycaster(walkCam.position,p.clone().sub(walkCam.position).normalize(),.01,Math.max(.01,dist-.14));
  if(line.intersectObjects(walkScene.children,false).some(h=>!h.object.material.transparent))continue;
  pick=which;best=error
 }
 return pick
}
const walkSwitches=[];
function collectWalkSwitches(source){
 walkSwitches.length=0;
 source.traverse(obj=>{
  const info=obj.userData.switchInfo;
  if(!info)return;
  const axis=info.face[1]==='x'?'x':'z';
  const sign=(info.face[0]==='+'?1:-1)*(axis==='x'?1:-1);
  walkSwitches.push({p:obj.getWorldPosition(new T.Vector3()),axis,sign,zone:info.zone,label:info.label})
 })
}
function switchHit(e){
 if(!walking||!walkScene||!walkSwitches.length)return null;
 const rect=canvas.getBoundingClientRect();
 let best=1,pick=null;
 for(const sw of walkSwitches){
  if((walkCam.position[sw.axis]-sw.p[sw.axis])*sw.sign<=0)continue;
  const dist=sw.p.distanceTo(walkCam.position);
  if(dist>3.6)continue;
  const q=sw.p.clone().project(walkCam);
  if(q.z<=0||q.z>1||Math.abs(q.x)>1||Math.abs(q.y)>1)continue;
  const dx=(q.x*.5+.5)*rect.width+rect.left-e.clientX,dy=(.5-q.y*.5)*rect.height+rect.top-e.clientY;
  const scale=rect.height/(2*Math.tan(walkCam.fov*Math.PI/360)*dist);
  const radius=Math.max(e.pointerType==='touch'?20:11,scale*.038);
  const error=(dx*dx+dy*dy)/(radius*radius);
  if(error>=best)continue;
  const line=new T.Raycaster(walkCam.position,sw.p.clone().sub(walkCam.position).normalize(),.01,Math.max(.01,dist-.04));
  if(line.intersectObjects(walkScene.children,false).some(h=>!h.object.material.transparent))continue;
  if(walkDoors.some(d=>line.intersectObjects(d.meshes,false).length))continue;
  pick=sw;best=error
 }
 return pick
}
function toggleSwitch(sw){
 if(!sw||!walking)return;
 if(sw.zone<0){canvas.title=sw.label;walkMessage(sw.label);return}
 if(sw.zone===16&&choice===0){toggleCorner(0);return}
 zoneOn.value[sw.zone]=zoneOn.value[sw.zone]>.5?0:1;
 walkAudio.playSwitch(zoneOn.value[sw.zone]>.5);
 walkMessage(sw.label+(zoneOn.value[sw.zone]?' · On':' · Off'));
 canvas.title=(zoneOn.value[sw.zone]>.5?'Turn off ':'Turn on ')+sw.label;
 walkDraw()
}
let lampTap;
function beginCornerTap(e){
 if(!walking||e.button!==0)return;
 lampTap={id:e.pointerId,x:e.clientX,y:e.clientY,target:cornerHit(e),sw:switchHit(e),inter:interactiveHit(e),door:doorHit(e)}
}
canvas.addEventListener('pointermove',e=>{
 if(!walking)return;
 if(lampTap&&Math.hypot(e.clientX-lampTap.x,e.clientY-lampTap.y)>6)lampTap=null;
 if(e.buttons||e.pointerType==='touch')return;
 const i=cornerHit(e);
 if(i>=0){canvas.style.cursor='pointer';canvas.title=i?'Toggle desk lamp':'Toggle wall light';return}
 const sw=switchHit(e);
 if(sw){canvas.style.cursor=sw.zone<0?'default':'pointer';canvas.title=sw.zone<0?sw.label:(zoneOn.value[sw.zone]>.5?'Turn off ':'Turn on ')+sw.label;return}
 const it=interactiveHit(e);
 if(it){canvas.style.cursor='pointer';canvas.title=it.getTitle();return}
 const d=doorHit(e);
 if(d){canvas.style.cursor='pointer';canvas.title=(d.target?'Close ':'Open ')+d.label;return}
 canvas.style.removeProperty('cursor');canvas.removeAttribute('title')
});
canvas.addEventListener('pointerup',e=>{
 if(lampTap&&lampTap.id===e.pointerId){
  if(lampTap.sw&&lampTap.sw===switchHit(e))toggleSwitch(lampTap.sw);
  else if(lampTap.target>=0&&lampTap.target===cornerHit(e))toggleCorner(lampTap.target);
  else if(lampTap.inter&&lampTap.inter===interactiveHit(e))toggleInteractive(lampTap.inter);
  else if(lampTap.door&&lampTap.door===doorHit(e))toggleDoor(lampTap.door)
 }
 lampTap=null
});
canvas.addEventListener('pointercancel',()=>{lampTap=null});
function jumpToDesk(){
 if(choice!==0)return;
 const portrait=walkCam.aspect<.86;
 const at=nav.nearest(portrait?-2.14:-1.997,portrait?2.244:1.935,1.6,0);
 if(!at)return;
 [wx,wy]=at;heading=Math.atan2((portrait?-3.06:-3.125)-wx,.30-wy);pitch=portrait?-.106:-.15;
 walkRoom=-1;walkDraw();roomPicker.value='-2';
 cornerSwitches.hidden=cornerEnabled.lengthSq()===0
}

