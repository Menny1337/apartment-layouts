const pw=require('playwright-core'),assert=require('node:assert/strict'),path=require('path');
(async()=>{for(const kind of ['webkit','chromium']){
const b=await pw[kind].launch(kind==='chromium'?{channel:'chrome',args:['--enable-unsafe-swiftshader']}:{});
try{
const p=await b.newPage({...pw.devices['iPhone 15 Pro'],viewport:{width:390,height:711},deviceScaleFactor:2,hasTouch:true,isMobile:true});
const errors=[];await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:t=>window.shared=t}}));p.on('pageerror',e=>errors.push(e.message));
await p.goto('file://'+path.resolve('testsite/Apartment.html')+'?layout=original&view=3.18,1.265,-.983,.292&light=day&heater=on#walk');
await p.waitForSelector('#walkSound');await p.tap('#walkSound');await p.waitForTimeout(650);
const state=()=>p.evaluate(()=>walkTest.interactives.find(i=>i.id==='bath_heater')?.state);
console.log(kind,await state());assert.equal(+await state(),1);
await p.screenshot({path:'niche/phone-'+kind+'.jpg'});
await p.tap('#walkShare');await p.waitForTimeout(150);
console.log(await p.evaluate(()=>window.shared));assert.match(await p.evaluate(()=>window.shared),/heater=on/);
for(const [tx,ty,z,expected] of [[2.268,1.635,1.408,0],[2.018,1.619,2.196,1]]){
 const x=2.74,y=1.152;
 await p.evaluate(v=>walkTest.pose(...v),[x,y,Math.atan2(tx-x,ty-y),Math.atan2(z-1.58,Math.hypot(tx-x,ty-y))]);await p.waitForTimeout(300);
 await p.touchscreen.tap(195,355);await p.waitForTimeout(720);console.log(kind,tx,await state());assert.equal(+await state(),expected);
 if(!expected){await p.tap('#walkShare');await p.waitForTimeout(140);assert.doesNotMatch(await p.evaluate(()=>window.shared),/heater=on/)}
}
for(const l of ['1','2','0']){await p.selectOption('#walkLayout',l);await p.waitForTimeout(210);console.log(kind,l,await state());assert(!await state())}
assert.deepEqual(errors,[]);console.log(kind,'OK')
}finally{await b.close()}
}})()
