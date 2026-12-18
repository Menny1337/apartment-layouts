const pw=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
 for(const engine of ['chromium','webkit']){
 const b=await pw[engine].launch(engine==='chromium'?{channel:'chrome',args:['--enable-unsafe-swiftshader']}:{});const mobile=engine==='webkit';
 try{
 const p=await b.newPage(mobile?{...pw.devices['iPhone 15 Pro'],viewport:{width:390,height:711},hasTouch:true,isMobile:true}:{viewport:{width:1200,height:630}});p.setDefaultTimeout(27000);
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',e=>{if(e.type()==='error')errs.push(e.text().slice(0,160))});
 await p.goto('http://127.0.0.1:49198/Apartment.html?layout=studio&light=gold#walk');
 await p.waitForSelector('#walkLight');
 if(!mobile){
  const jpeg=await p.evaluate(()=>document.querySelector('#stage>canvas').toDataURL('image/jpeg',.93).split(',')[1]);
  fs.writeFileSync('iphone-pass/preview.jpg',Buffer.from(jpeg,'base64'));
 }else await p.tap('#walkSound');
 const before=await p.evaluate(()=>{const c=document.querySelector('#stage>canvas');return [c.width,c.height]});
 const event=p.waitForEvent('download');
 await (mobile?p.tap('#walkSave'):p.click('#walkSave'));
 const download=await event;
 const name='iphone-pass/'+engine+'-photo.png';await download.saveAs(name);
 const im=fs.readFileSync(name),dims=[im.readUInt32BE(16),im.readUInt32BE(20)];
 const after=await p.evaluate(()=>{const c=document.querySelector('#stage>canvas');return [c.width,c.height]});
 console.log(engine,'screen',before,'saved',dims,'restored',after,errs);
 assert.deepEqual(before,after);assert(dims[1]>before[1]);assert(!errs.length)
 }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1})
