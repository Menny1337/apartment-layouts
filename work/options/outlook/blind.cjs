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
 const shot=async name=>{await p.waitForTimeout(270);await p.screenshot({path:'outlook/after/'+name+'.jpg',quality:94})};
 for(const layout of [0,1,2]){
  if(layout)await p.selectOption('#walkLayout',String(layout));
  const id='kitchen_blind';
  for(const [i,[x,y,tx,ty,h]] of [[1.14,-4.18,3.455,-4.02,2.14],[1.14,-4.18,3.451,-4.02,2.454],[2.96,-4.33,3.419,-5.03,1.74],[2.96,-4.33,3.419,-5.03,1.74]].entries()){
   const pose=[x,y,Math.atan2(tx-x,ty-y),Math.atan2(h-1.58,Math.hypot(tx-x,ty-y))];
   await p.evaluate(v=>walkTest.pose(...v),pose);await p.waitForTimeout(190);
   const open=await p.evaluate(()=>walkTest.state.open);
   await p.touchscreen.tap(457,328);await p.waitForTimeout(1050);
   const result=await state(id);
   console.log({layout,i,open,result});
   if(result!==1-i%2||layout===0)await shot('blind-'+layout+'-'+i)
  }
 }
 console.log('errors',errors)
 }finally{await b.close()}
})()
