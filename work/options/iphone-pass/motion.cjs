const pw=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
 for(const engine of ['webkit','chromium']){
  const b=await pw[engine].launch(engine==='webkit'?{}:{channel:'chrome',args:['--enable-unsafe-swiftshader']});
  try{
   const p=await b.newPage({...pw.devices['iPhone 15 Pro'],hasTouch:true,isMobile:true,viewport:{width:390,height:711}});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,180))});
   await p.goto('http://127.0.0.1:49198/Apartment.html?layout=original#walk');
   await p.waitForSelector('#walkSound');
   await p.tap('#walkSound');
   await p.evaluate(()=>{
    window.framesMs=[];let last=performance.now();
    function ft(t){if(t>=last)framesMs.push(t-last);last=t;if(framesMs.length<420)requestAnimationFrame(ft)}
    requestAnimationFrame(ft)
   });
   const initial=await p.evaluate(()=>walkTest.state);
   await p.keyboard.down('ArrowRight');await p.waitForTimeout(2500);await p.keyboard.up('ArrowRight');
   const last=await p.evaluate(()=>({n:framesMs.length,median:framesMs.sort((a,b)=>a-b)[Math.floor(framesMs.length/2)],slow:framesMs.filter(x=>x>60).length,heading:walkTest.state.heading,live:walkTest.audio.live}));
   console.log(engine,initial.heading,last,errors);
   assert(Math.abs(last.heading-initial.heading)>.35&&last.live);
   await p.selectOption('#walkRoom','7');await p.tap('#walkNight');
   await p.selectOption('#walkLayout','2');await p.selectOption('#walkRoom','0');await p.tap('#walkGold');
   const audio=await p.evaluate(()=>walkTest.audio);console.log('state',engine,audio.ctxState,audio.live,audio.musicMode,'errors',errors.length);
   assert.deepEqual(errors,[])
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1})
