const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('path');
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:914,height:656},hasTouch:true});
 const errors=[];p.on('pageerror',e=>errors.push(e.message.slice(0,180)));p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,160))});
 await p.goto("file://"+path.resolve('testsite/Apartment.html')+'#walk');
 await p.waitForSelector('#walkSound');
 await p.tap('#walkSound');
 const state=id=>p.evaluate(id=>walkTest.interactives.find(x=>x.id===id)?.state,id);
 const shot=async name=>{await p.waitForTimeout(270);await p.screenshot({path:'polish/after/'+name+'.jpg',quality:94})};
 for(const layout of [0,1,2]){
  if(layout)await p.selectOption('#walkLayout',String(layout));
  const touch=async(id,x,y,tx,ty,z,wait=520)=>{
   const v=[x,y,Math.atan2(tx-x,ty-y),Math.atan2(z-1.58,Math.hypot(tx-x,ty-y))];
   await p.evaluate(v=>walkTest.pose(...v),v);await p.waitForTimeout(145);
   const open=await p.evaluate(()=>walkTest.state.open);
   const was=await state(id);
   await p.touchscreen.tap(457,328);await p.waitForTimeout(wait);
   const val=await state(id);
   console.log(layout,id,open,was,val);
   if(!open||was===val||(!layout&&val))await shot(layout+'-'+id+'-'+val);
   assert.ok(open&&was!==val);
  };

  if(!layout){
   await touch('turntable',-.94,5.61,-.294,5.659,.627,1300);
   await touch('turntable',-.94,5.61,-.294,5.659,.627);
   await touch('computer',-2.28,5.48,-3.419,5.93,1.093)
  }
  await touch('oven',-.59,-4.84,-1.64,-4.815,.937);
  await touch('microwave',-.59,-4.84,-1.69,-4.855,1.474);
  if(!layout){await p.waitForFunction(()=>!walkTest.interactives.find(i=>i.id==='microwave').state,null,{timeout:20000});console.log('microwave shut down')}
  else await touch('microwave',-.59,-4.84,-1.69,-4.855,1.474);
  await touch('oven',-.59,-4.84,-1.64,-4.815,.937)
 }
 console.log(errors);assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
