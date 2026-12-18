const pw=require('playwright-core'),assert=require('node:assert/strict'),path=require('path');
const url=process.argv[2]||'file://'+path.resolve('testsite/Apartment.html');
(async()=>{
 const b=await pw.webkit.launch();
 try{
 const p=await b.newPage({...pw.devices['iPhone 15 Pro'],viewport:{width:390,height:711},hasTouch:true,isMobile:true,deviceScaleFactor:2});
 const errors=[];p.on('pageerror',e=>errors.push(e.message.slice(0,180)));p.on('console',e=>{if(e.type()==='error'&&!e.text().includes('404'))errors.push(e.text().slice(0,160))});
 await p.goto(url+(url.includes('?')?'&':'?')+'layout=original&view=-1.62,4.18,-.092,-.092&window=73,55#walk');
 await p.waitForSelector('#windowToggle');await p.tap('#windowToggle');const vals=()=>p.evaluate(()=>[...document.querySelectorAll('#windowSettings input')].map(i=>+i.value));
 assert.deepEqual(await vals(),[73,55]);
 for(const [width,height] of [[390,711],[320,568],[667,320],[844,390],[1024,768],[390,745]]){
  await p.setViewportSize({width,height});
  await p.waitForTimeout(350);
  const ok=await p.evaluate(()=>['#windowToggle','#windowRange0','#windowRange1','#windowSettings button','#windowSettings div:last-child button'].map(s=>{const el=document.querySelector(s),r=el.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===el||el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}));
  console.log(width,ok);
  await p.screenshot({path:'panorama/after/m'+width+'-'+height+'.jpg',quality:96})
 }
 for(let i=0;i<2;i++){
 const btn=p.locator('#windowSettings button').nth(i);
 await btn.tap();await p.waitForTimeout(2590);console.log(i,'close',await vals());
 await btn.tap();await p.waitForTimeout(2590);console.log(i,'open',await vals());
 }
 await p.tap('#windowToggle');await p.screenshot({path:'panorama/after/mobile.jpg',quality:95});
 await p.selectOption('#walkRoom','2');assert(!(await p.isVisible('#windowToggle')));
 await p.selectOption('#walkRoom','-3');assert(await p.isVisible('#windowToggle'));
 console.log('errors',errors)
 }finally{await b.close()}
})()
