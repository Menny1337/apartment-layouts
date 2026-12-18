const pw=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
 const b=await pw.webkit.launch();
 try{
 const p=await b.newPage({...pw.devices['iPhone 15 Pro'],viewport:{width:390,height:711},hasTouch:true,isMobile:true});
 let errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(20000);
 await p.addInitScript({content:fs.readFileSync('iphone-pass/meter.js','utf8').split("addEventListener('load'")[0]});
 await p.goto('https://menny1337.github.io/apartment-layouts/?v=e987e85&layout=original&light=day#walk');
 const tap=id=>p.tap('#'+id);
 async function level(label,active){
  await p.waitForTimeout(1320);
  const t=await p.evaluate(()=>testStats());
  const amp=Math.max(...t.levels.slice(-5));
  console.log(label,t.state,t.on,t.music,t.contexts,amp,t.errors);
  assert.equal(t.contexts,1);assert.equal(t.on,String(active));assert(!t.errors.length);
  if(active)assert(amp>.0001);else assert(amp<.0003)
 }
 await tap('walkSound');await level('on',true);
 await tap('walkExit');await level('away',false);
 await tap('walk');await level('back',true);
 await tap('walkSound');await level('mute',false);
 await tap('walkExit');await tap('walk');await level('still muted',false);
 for(const id of ['1','2','0']){
  await p.selectOption('#walkLayout',id);await level('muted layout '+id,false)
 }
 await tap('walkMusic');await level('music button',true);
 for(const id of ['1','2','0']){
  await p.selectOption('#walkLayout',id);
  await p.selectOption('#walkRoom',id==='0'?'8':'0');
  await level('layout '+id,true);
 }
 await tap('walkExit');await level('closed',false);
 console.log('Errors',errors);assert(!errors.length)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
