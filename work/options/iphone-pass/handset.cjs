const pw=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs');
const url=process.argv[2]||'http://127.0.0.1:49198/Apartment.html';
(async()=>{
 for(const kind of ['webkit','chromium']){
  const browser=await pw[kind].launch(kind==='chromium'?{channel:'chrome',args:['--enable-unsafe-swiftshader','--autoplay-policy=user-gesture-required']}:{});
  try{
   const p=await browser.newPage({...pw.devices["iPhone 15 Pro"],defaultBrowserType:kind,viewport:{width:390,height:711},hasTouch:true,isMobile:true,deviceScaleFactor:3});
   let errors=[];
   p.on('pageerror',e=>errors.push(e.message.slice(0,170)));
   p.on('console',e=>{if(e.type()==='error'&&!e.text().includes('404'))errors.push(e.text().slice(0,150))});
   await p.addInitScript({content:fs.readFileSync('iphone-pass/meter.js','utf8').split("addEventListener('load'")[0]});
   await p.goto(url+(url.includes('?')?'&':'?')+'layout=studio&light=gold#walk',{timeout:60000});await p.waitForSelector('#walkSound');
   const tap=id=>p.tap('#'+id,{timeout:9000});
   const stats=async(label,delay=1300)=>{
    await p.waitForTimeout(delay);const st=await p.evaluate(()=>testStats());console.log(kind,label,st.state,st.session,st.on,st.music,st.contexts,Math.max(0,...st.levels.slice(-5)),st.errors);return st
   };
   const init=await stats('start',200);assert.equal(init.contexts,0);assert.equal(init.on,'false');
   await tap('walkSound');const first=await stats('tap');assert.equal(first.on,'true');assert(first.levels.some(v=>v>.001));
   await p.screenshot({path:'iphone-pass/'+kind+'-phone.png'});
   await tap('walkMusic');const stop=await stats('music stopped',1400);assert.equal(stop.music,'false');assert.equal(stop.on,'true');
   await tap('walkMusic');const again=await stats('restart');assert(again.levels.some(v=>v>.001));
   await tap('walkSound');const muted=await stats('muted');assert.equal(muted.on,'false');assert(muted.levels.slice(-3).every(x=>x<.0003));
   await tap('walkSound');await stats('unmuted',600);
   await tap('walkNight');await p.selectOption('#walkRoom','7');await tap('mapToggle');
   assert(await p.isVisible('#walkMap'));
   await tap('mapToggle');await tap('walkClean');await tap('walkClean');
   for(const [width,height] of [[320,600],[375,638],[430,844],[844,390],[667,310],[1024,768]]){
    await p.setViewportSize({width,height});await p.waitForTimeout(250);
    const overlaps=await p.evaluate(()=>{
     const a=['.wPick','#walkExit','#walkLight','#walkMapPanel','#walkPad','#walkShots'].map(q=>[q,document.querySelector(q).getBoundingClientRect()]);
     const bad=[];a.forEach(([id,r],i)=>{
      if(r.x<0||r.y<0||r.right>innerWidth+1||r.bottom>innerHeight+1)bad.push(id+' clipped');
      for(const [j,t] of a.slice(i+1))if(r.left<t.right&&r.right>t.left&&r.top<t.bottom&&r.bottom>t.top)bad.push(id+' x '+j)
     });return bad
    });
    console.log(kind,width,overlaps);
    if(overlaps.length)errors.push([width,overlaps]);
   }
   await tap('walkExit');const end=await stats('exit',1000);assert(end.levels.slice(-3).every(x=>x<.0003));assert.equal(end.contexts,1);
   console.log(kind,errors);assert.equal(errors.length,0)
  }finally{await browser.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1})
