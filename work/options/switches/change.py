from pathlib import Path
def src(n):return Path('switches/old/'+n).read_text()
def save(n,s):Path(n).write_text(s)
def patch(s,a,b,val):
 i=s.index(a);j=s.index(b,i);return s[:i]+val+s[j:]
s=src('fixtures-details.js')
s=s.replace(" 'Room 2 back 19','Bathroom entry 28'"," 'Room 2 back 19','Bathroom entry 27','WC tile','Console return 8'")
s=s.replace("for(const [n,,b] of m.parts){","""if(!m.parts.some(p=>p[0]==='Living discs')){
  const discs=existing.parts.find(p=>p[0]==='Living discs');
  m.parts.push([discs[0],discs[1],discs[2].slice(0,2)]);
 }
 for(const [n,,b] of m.parts){
  if(n==='Hall finish')b.splice(1,2);""")
s=s.replace('const plateW=gangs===1?.084:gangs===2?.086:.118;', 'const plateW=.086;').replace("innerW=plateW-.028","innerW=plateW-.036").replace('rockH=plateH-.030','rockH=plateH-.034').replace("'dcd9d2',.001","'c0bdb5',.001").replace('plateW-.022,plateH-.022','plateW-.032,plateH-.030')
s=s.replace('// Alternate slight tilt angle per rocker for crisp specular catch','// Each rocker has its own hit target, including the unused hall paddle.').replace('(i%2?-.05:.05)','(.085)').replace('xAxis?-dir:dir','xAxis?-dir:-dir').replace("rockH,.0045,frameT+innerT,'fbfaf6'","rockH,.006,frameT+innerT,opts.red?'931b20':'fbfaf6'").replace('zone:zi,label:lb','zone:zi,label:lb,face')
s=patch(s,'  // Front door 3-gang','  // Corridor low',"""  // IMG_7259 01:40. Left controls the shelf niche. The lower red switch is inactive.
  wallSwitch(-2.280,-1.915,1.24,'+x',2,{zones:[11,1],labels:['Entry shelf light','Entry ceiling light']});
  wallSwitch(-2.280,-1.915,1.128,'+x',1,{red:true});
  wallOutlet(-2.280,-1.78,.42,'+x',1)
 }
 else if(name==='TV spine 23'){
  // From the kitchen approach, +y is screen left.
  wallSwitch(0,-2.98,1.24,'-x',2,{zones:[13,12],labels:['Kitchen pendants','Window-side kitchen strip']});
  wallSwitch(0,-2.98,1.124,'-x',1,{zones:[2],labels:['Sink-side kitchen strip']});
""")
s=patch(s,'  // Hallway 2-gang','  // Bedroom walk-in',"""  wallSwitch(isOrig?.12:.122,1.082,1.20,'+x',2,{zones:[3,-1],labels:['Hallway light','Unassigned rocker']});
  if(isOrig)wallSconce(.120,1.62,1.88,'+x',.38,.092,.095,3);
""")
s=s.replace("else if(name==='Living right pier 7'&&isOrig){","""else if(name==='Console return 8'&&!isOrig){
  wallSwitch(-2.435,.020,1.283,'+y',2,{zones:[0,11],labels:['Middle living room light','Entry accent lights']})
 }
 else if(name==='Living right pier 7'){
  // TV wall, about 13 cm past the 5.12 m pier edge, level with the upper half of the original screen.
  wallSwitch(0,4.99,1.335,'-x',1,{zones:[10],labels:['Living room window light']});""").replace('  wallOutlet(-0.090,5.42','  if(isOrig)wallOutlet(-0.090,5.42')
s=patch(s,'  wallSwitch(1.56,-6.267'," else if(name==='Room 2 back", """  wallOutlet(1.77,-6.267,1.10,'+y',1)
 }
""")
s=patch(s," else if(name==='Bathroom entry 28')"," else if(name==='Room 2 entry 26')",""" else if(name==='Bathroom entry 27'){
  // Facing into the bath, left is the ceiling and right is the mirror.
  wallSwitch(isOrig?1:.998,.505,1.22,'-x',2,{zones:[14,4],labels:['Vanity light','Bathroom ceiling light']})
 }
 else if(name==='WC tile'){
  wallSwitch(1.335,2.594,1.23,'-y',1,{zones:[5],labels:['Separate WC light']})
 }
""")
s=s.replace("1.24,'-y',2,{zones:[6]","1.24,'-y',1,{zones:[6]").replace("wallSwitch(1.00,-0.120","wallSwitch(1.065,-0.120")
s=patch(s,'  // Bedroom doorway 2-gang'," else if(name==='Living discs')", """  wallSwitch(isOrig?1.078:1.86,isOrig?2.72:2.82,1.24,'+y',1,{zones:[7],labels:['Bedroom spotlights']});
  if(isOrig)wallOutlet(1.24,2.720,.42,'+y',1)
 }
 else if(name==='Headboard 39'||name==='Headboard 40'){
  // Each switch is just outside its own sconce. Outlets are mirrored.
  const second=name==='Headboard 40',zone=second?15:9;
  const x=second?3.56:1.66;
  wallSwitch(isOrig?x+(second?.135:-.135):second?3.78:1.35,isOrig?5.72:5.627,.81,'-y',1,
   {zones:[zone],labels:[second?'Right bedside light':'Left bedside light']});
  if(isOrig){
   wallOutlet(x,5.72,.81,'-y',1);
   wallSconce(x,5.72,1.05,'-y',.105,.105,.095,zone);
   if(second&&!full)wallOutlet(3.45,5.72,2.28,'-y',1)
  }
 }
""")
s=s.replace('ceilingStripe(1.35,-5.15,1.22,2);',"""ceilingStripe(1.35,-5.15,1.22,12);
  if(full&&!isOrig){
   box(2.57,.07,1.982,.81,.04,.012,'fff6e5').userData.lightZone=14;
   cyl(-1.935,-3.345,1.942,.052,.018,'ffedcb').userData.lightZone=11
  }""")
save('fixtures-details.js',s)
save('bath-details.js',src('bath-details.js').replace('vLed.userData.lightZone=4','vLed.userData.lightZone=14'))
s=src('corner.js').replace("pin.userData.emitter=4+i","""if(i===0)pin.userData.emitter=4;
    else pin.userData.switchInfo={zone:0,label:'Middle living room light',face:'+y'}""")
s=s.replace("  rod([1.334,.57,.797]", """  // Local push button at the base of the articulated lamp, separate from the wall plate.
  const button=box(1.334,.605,.844,.026,.021,.042,black,.005);
  button.userData.lampButton=true;
  box(1.334,.618,.844,.016,.006,.027,'565657',.003);
  rod([1.334,.57,.797]""")
save('corner.js',s)
s=src('corner-walk.js').replace("   const type=obj.userData.emitter;","""   if(obj.userData.lampButton)cornerPicks.push({p:obj.getWorldPosition(new T.Vector3()),which:1,plate:true});
   const type=obj.userData.emitter;""")
s=s.replace('walkSwitches.push({p:obj.getWorldPosition(new T.Vector3()),zone:info.zone,label:info.label})',"""const axis=info.face[1]==='x'?'x':'z';
  const sign=(info.face[0]==='+'?1:-1)*(axis==='x'?1:-1);
  walkSwitches.push({p:obj.getWorldPosition(new T.Vector3()),axis,sign,zone:info.zone,label:info.label})""")
s=s.replace('  const dist=sw.p','  if((walkCam.position[sw.axis]-sw.p[sw.axis])*sw.sign<=0)continue;\n  const dist=sw.p')
s=s.replace(' if(!sw||!walking)return;',""" if(!sw||!walking)return;
 if(sw.zone<0){canvas.title=sw.label;return}""").replace("if(sw){canvas.style.cursor='pointer';canvas.title=","if(sw){canvas.style.cursor=sw.zone<0?'default':'pointer';canvas.title=sw.zone<0?sw.label:")
s=s.replace(" if(i>=0){canvas.style.cursor", " if(i>=0&&!switchHit(e)){canvas.style.cursor")
s=s.replace(" if(lampTap.target>=0&&lampTap.target===cornerHit(e))toggleCorner(lampTap.target);\n  else if(lampTap.sw&&lampTap.sw===switchHit(e))toggleSwitch(lampTap.sw);"," if(lampTap.sw&&lampTap.sw===switchHit(e))toggleSwitch(lampTap.sw);\n  else if(lampTap.target>=0&&lampTap.target===cornerHit(e))toggleCorner(lampTap.target);")
# Avoid stealing the adjacent wall spotlight's click with the centre-light rocker.
s=s.replace('if(error>=best)continue;\n  const line=new T.Raycaster(walkCam.position,sw.p',"""if(error>=best)continue;
  if(sw.zone===0&&choice===0){
   const other=cornerPicks.find(k=>k.plate&&k.which===0);
   if(other){
    const near=other.p.clone().project(walkCam);
    if(Math.hypot((near.x*.5+.5)*rect.width+rect.left-e.clientX,(.5-near.y*.5)*rect.height+rect.top-e.clientY)<Math.hypot(dx,dy))continue
   }
  }
  const line=new T.Raycaster(walkCam.position,sw.p""")
save('corner-walk.js',s)
