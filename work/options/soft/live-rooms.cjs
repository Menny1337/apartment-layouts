const pw=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const shots=JSON.parse(fs.readFileSync('soft/pairs.json','utf8'));
 for(const name of ['webkit','chromium']){
  const b=await pw[name].launch(name==='chromium'?{channel:'chrome',args:['--enable-unsafe-swiftshader']}:{});
  try{
   const p=await b.newPage(name==='webkit'?{...pw.devices['iPhone 15 Pro'],deviceScaleFactor:2}:{viewport:{width:1220,height:805}});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error'&&!e.text().includes('404'))errors.push(e.text().slice(0,160))});
   for(const i of [1,3,5]){
    const [view,light,...v]=shots[i];
    const res=await p.goto('https://menny1337.github.io/apartment-layouts/?v=2a59c76&layout=original&light='+light+'&view='+v.join(',')+'#walk',{timeout:60000});
    assert(res.ok());await p.waitForSelector('#walkSound');
    assert(await p.evaluate(()=>Array.from(document.scripts).some(s=>s.textContent.includes('FORMA'))));
    assert.equal(await p.inputValue('#walkRoom'),i===1?'0':'7');
    assert.equal(await p.getAttribute('#walk'+({day:'Day',gold:'Gold',night:'Night'})[light],'aria-pressed'),'true');
    await p.waitForTimeout(390);
    await p.screenshot({path:'soft/'+name+view+'.jpg',quality:86});
    console.log(name,view,errors);assert.deepEqual(errors,[])
   }
  }finally{await b.close()}
 }
})()
