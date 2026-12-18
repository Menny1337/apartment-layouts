const pw=require('playwright-core'),fs=require('fs'),assert=require('node:assert/strict');
(async()=>{
 const url='https://menny1337.github.io/apartment-layouts/?v=e45dde3&layout=original&light=day&view=-0.94,5.61,1.51,-0.969#walk';
 for(const name of ['webkit','chromium']){
  const b=await pw[name].launch(name==='chromium'?{channel:'chrome',args:['--enable-unsafe-swiftshader','--autoplay-policy=user-gesture-required']}:{});
  try{
   const p=await b.newPage({...pw.devices['iPhone 15 Pro'],viewport:{width:390,height:711},deviceScaleFactor:3});
   await p.addInitScript({content:fs.readFileSync('iphone-pass/meter.js','utf8').split("addEventListener('load'")[0]});
   const res=await p.goto(url,{timeout:60000});assert(res.ok());assert(await p.evaluate(()=>Array.from(document.scripts).some(s=>s.textContent.includes('Window Seat'))));
   await p.tap('#walkSound');await p.waitForTimeout(1100);
   await p.tap('#walkMusic');await p.waitForTimeout(1540);
   const check=async(tag)=>{const stats=await p.evaluate(()=>testStats());console.log(name,tag,stats.on,stats.music,Math.max(...stats.levels),stats.errors);assert.deepEqual(stats.errors,[]);return Math.max(...stats.levels.slice(-8))};
   const street=await check('background');await p.touchscreen.tap(195,355);await p.waitForTimeout(2850);
   const playing=await check('playing');
   await p.tap('#walkSound');await p.waitForTimeout(1410);const mute=await check('muted');
   assert(playing>street*1.5&&playing>.003&&mute<.0003)
  }finally{await b.close()}
 }
})()
