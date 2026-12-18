const pw=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const shots=JSON.parse(fs.readFileSync('niche/pairs.json','utf8'));
 for(const name of ['webkit','chromium']){
  const b=await pw[name].launch(name==='chromium'?{channel:'chrome',args:['--enable-unsafe-swiftshader']}:{});
  try{
   const p=await b.newPage(name==='webkit'?{...pw.devices['iPhone 15 Pro'],deviceScaleFactor:2}:{viewport:{width:1220,height:805}});
   await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:t=>window.shared=t}}));const errors=[];
   p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error'&&!e.text().includes('404'))errors.push(e.text().slice(0,160))});
   for(const i of [0,1,5]){
    const [view,light,...v]=shots[i];
    const res=await p.goto('https://menny1337.github.io/apartment-layouts/?v=89d2f57&layout=original&heater=on&light='+light+'&view='+v.join(',')+'#walk',{timeout:60000});
    assert(res.ok());await p.waitForSelector('#walkSound');
    assert(await p.evaluate(()=>Array.from(document.scripts).some(s=>s.textContent.includes('bath_heater'))));
    assert.equal(await p.inputValue('#walkRoom'),'6');
    assert.equal(await p.getAttribute('#walk'+({day:'Day',gold:'Gold',night:'Night'})[light],'aria-pressed'),'true');
    await p.waitForTimeout(390);
    await p.screenshot({path:'niche/'+name+view+'.jpg',quality:86});
    await p.click('#walkShare');assert.match(await p.evaluate(()=>window.shared),/heater=on/);assert(!await p.evaluate(()=>!!window.walkTest));console.log(name,view,errors);assert.deepEqual(errors,[])
   }
  }finally{await b.close()}
 }
})()
