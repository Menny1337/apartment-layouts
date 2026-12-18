const pw=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs');
const url=process.argv[2]||'http://127.0.0.1:49198/Apartment.html';
(async()=>{
 for(const kind of ['webkit','chromium']){
  const b=await pw[kind].launch(kind==='chromium'?{channel:'chrome',args:['--enable-unsafe-swiftshader','--autoplay-policy=user-gesture-required']}:{});
  try{
   const p=await b.newPage({...pw.devices['iPhone 15 Pro'],defaultBrowserType:kind,viewport:{width:390,height:711},deviceScaleFactor:3});
   const err=[];p.on('pageerror',e=>err.push(e.message.slice(0,180)));
   await p.addInitScript({content:fs.readFileSync('iphone-pass/meter.js','utf8').split("addEventListener('load'")[0]});
   await p.goto(url+(url.includes('?')?'&':'?')+'layout=original&light=day&view=-1.95,2.33,1.5708,0.403#walk',{timeout:60000});
   await p.waitForSelector('#walkSound');
   await p.tap('#walkSound');await p.waitForSelector('#walkSound[aria-pressed=true]');await p.waitForTimeout(750);await p.tap('#walkMusic');await p.waitForSelector('#walkMusic[aria-pressed=false]',{timeout:2400});
   const meter=async delay=>{
    await p.waitForTimeout(delay);const s=await p.evaluate(()=>testStats());return Math.max(0,...s.levels.slice(-4))
   };
   const before=await meter(1800);
   await p.touchscreen.tap(195,355);
   const active=await meter(1900);
   await p.screenshot({path:'furniture-pass/after/'+kind+'-air.jpg',quality:92});
   await p.touchscreen.tap(195,355);const idle=await meter(2450);
   console.log(kind,{before,active,idle,err});assert(active>.0005&&active>before*3&&idle<active*.1);assert.deepEqual(err,[])
  }finally{await b.close()}
 }
})()
