const pw=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
 for(const [kind,width,height] of [['webkit',390,754],['chromium',412,812]]){
 const browser=await pw[kind].launch(kind==='chromium'?{channel:'chrome',args:['--enable-unsafe-swiftshader']}:{});
 try{
 const p=await browser.newPage({...pw.devices['iPhone 15 Pro'],defaultBrowserType:kind,viewport:{width,height},deviceScaleFactor:2});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript({content:fs.readFileSync('iphone-pass/meter.js','utf8').split("addEventListener('load'")[0]});
 await p.goto('https://menny1337.github.io/apartment-layouts/?v=abe0df0&layout=original&light=gold&view=-1.32,1.72,-0.71,-0.31#walk');
 const tap=id=>p.tap('#'+id,{timeout:6000});
 await p.waitForSelector('#walkSound');await tap('walkSound');await p.waitForSelector('#walkSound[aria-pressed=true]');
 for(const l of [2,1,0]){
  await p.selectOption('#walkLayout',String(l));await p.selectOption('#walkRoom',l===1?'4':'7');
  await tap('walkNight');await tap('walkDay');await p.waitForTimeout(600);
  const st=await p.evaluate(()=>testStats());assert.equal(st.contexts,1);assert.equal(st.on,'true');console.log(kind,l,st.state,st.contexts)
 }
 await tap('walkExit');await p.waitForTimeout(1250);
 const pause=await p.evaluate(()=>testStats());assert.equal(pause.state,'suspended');
 await tap('walk');await p.waitForTimeout(1600);
 const st=await p.evaluate(()=>testStats());console.log(kind,'reentry',st.on,st.state,st.contexts,st.levels.slice(-3),errors);assert(st.levels.slice(-5).some(v=>v>.0005));assert(!errors.length);
 await tap('walkExit')
 } finally{await browser.close()}
 }
})()
