const pw=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{for(const kind of ['webkit','chromium']){
const b=await pw[kind].launch(kind==='chromium'?{channel:'chrome',args:['--enable-unsafe-swiftshader']}:{});
try{
const p=await b.newPage({...pw.devices['iPhone 15 Pro'],viewport:{width:390,height:711},deviceScaleFactor:2,hasTouch:true,isMobile:true});
const errors=[];await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:t=>window.shared=t}}));p.on('pageerror',e=>errors.push(e.message));
await p.goto('https://menny1337.github.io/apartment-layouts/?v=89d2f57&layout=original&heater=on&light=day&view=3.18,1.265,-0.983,0.292#walk');
await p.waitForSelector('#walkSound');await p.waitForTimeout(560);
for(const [x,y,isOn] of [[0,0,true],[101,527,false],[81,244,true]]){
 if(x){await p.touchscreen.tap(x,y);await p.waitForTimeout(850)}
 await p.evaluate(()=>window.shared=null);await p.tap('#walkShare');await p.waitForTimeout(200);
 const link=await p.evaluate(()=>window.shared);console.log(kind,x,y,link);assert.equal(new URL(link).searchParams.has('heater'),isOn);
}
assert.deepEqual(errors,[]);console.log(kind,'OK')
}finally{await b.close()}
}})()
