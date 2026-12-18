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
 const shot=async name=>{await p.waitForTimeout(270);await p.screenshot({path:'bath-pass/after/'+name+'.jpg',quality:94})};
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
  };
  for(const [id,x,y,cx,cy,ox,oy,fx,fy] of [['wc',1.22,2.235,1.82,2.245,2.018,2.245,2.07,2.245],['bath',2.82,.89,2.84,2.16,2.84,2.353,2.84,2.35]]){
   await touch('lid_'+id,x,y,cx,cy,.48,860);
   await touch('flush_'+id,x,y,fx,fy,.985,210);
   await touch('lid_'+id,x,y,ox,oy,.68,1000)
  }
  for(let i=0;i<2;i++)await touch('faucet_bath',2.55,1.32,2.57,.16,1);
  await touch('shower_door',3.7,.99,3.91,1.69,1.02,740);
  for(let i=0;i<2;i++)await touch('shower_rain',3.83,1.2,3.94,2.24,2.12);
  await touch('shower_door',3.7,.99,3.47,1.14,1.02,740)
 }
 console.log('errors',errors)
 }finally{await b.close()}
})()
