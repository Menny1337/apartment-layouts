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
 const shot=async name=>{await p.waitForTimeout(270);await p.screenshot({path:'furniture-pass/after/'+name+'.jpg',quality:94})};
 for(const layout of [0,1,2]){
  if(layout)await p.selectOption('#walkLayout',String(layout));
  for(const [id,...v] of [['ac_living',-1.43,layout===0?2.33:3.295,1.571,.51],['ac_room2',2.36,-1.84,1.57,.49],['ac_bed',1.47,4.15,1.57,.315],['fan',1.43,-1.13,2.265,.77],['faucet_kitchen_1',-.965,-4.69,3.14159,-.39],['faucet_kitchen_2',-1.415,-4.69,3.14159,-.39]]){
   await p.evaluate(v=>walkTest.pose(...v),v);await p.waitForTimeout(105);
   let info=await p.evaluate(()=>walkTest.state);
   await p.touchscreen.tap(457,328);await p.waitForTimeout(150);
   const on=await state(id);
   if(layout===0)await shot(id+'-on');
   if(id==='fan'&&on)await p.touchscreen.tap(457,328);
   if(on)await p.touchscreen.tap(457,328);
   const off=await state(id);
   if(!info.open)console.log('alternative',await p.evaluate(()=>{const {nav}=walkTest;for(let x=1.18;x<2.9;x+=.1)for(let y=-1.9;y<-.67;y+=.1){const d=Math.hypot(2.02-x,-1.62-y);if(nav.ok(x,y)&&d>.72&&d<.97)return [x,y,Math.atan2(2.02-x,-1.62-y),Math.atan2(.72,d)]}}));
   console.log(layout,id,'accessible',info.open,'on/off',on,off);
   if(on!==1||off!==0)await shot('fail-'+layout+'-'+id)
  }
 }
 console.log('errors',errors)
 }finally{await b.close()}
})()
