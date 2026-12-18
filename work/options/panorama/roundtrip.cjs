const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:1280,height:820}});
  await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:t=>window.shared=t}}));
  await p.goto('https://menny1337.github.io/apartment-layouts/?v=0bbddfb&layout=original&light=day&view=-1.62,4.18,-.0935,-.092&window=100,82#walk');
  await p.click('#windowToggle');
  for(let i=0;i<2;i++){
   const input=p.locator('#windowRange'+i);const r=await input.boundingBox();
   await p.mouse.click(r.x+r.width*(i?.72:.43),r.y+r.height/2);
  }
  await p.waitForTimeout(240);
  const read=()=>p.evaluate(()=>[...document.querySelectorAll('#windowSettings input')].map(n=>Number(n.value)));
  const values=await read();
  await p.click('#walkShare');const link=await p.evaluate(()=>window.shared);console.log(link,values);
  assert(values.every(v=>v>30&&v<80));assert.equal(new URL(link).searchParams.get('window'),values.join(','));
  await p.goto(link);await p.waitForSelector('#windowToggle');await p.click('#windowToggle');
  console.log('Restored',await read());assert.deepEqual(await read(),values);
 }finally{await browser.close()}
})()
