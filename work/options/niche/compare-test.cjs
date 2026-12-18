const {chromium,webkit}=require('playwright-core'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
 for(const [name,engine,width,height] of [['mobile',webkit,375,740],['desktop',chromium,1250,888]]){
 const b=await engine.launch();try{
 const p=await b.newPage({viewport:{width,height}});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('file://'+path.resolve('../../outputs/Bathroom-Corner-Comparison.html'));
 const views=p.locator('nav button');
 for(let i=0;i<6;i++){
  await views.nth(i).click();
  assert.match(await p.getAttribute('#go','href'),/layout=original/);
  assert(await p.evaluate(async()=>{for(const img of document.images){await img.decode();if(img.naturalWidth<1000)return false}return document.body.scrollWidth<=innerWidth}))
 }
 await views.nth(0).click();
 await p.focus('input');await p.keyboard.press('ArrowRight');assert.equal(await p.inputValue('input'),'43');
 await p.click('#reset');assert.equal(await p.inputValue('input'),'50');
 await p.screenshot({path:'niche/'+name+'.jpg'});assert(!errors.length);console.log(name,'6 pairs OK')
 }finally{await b.close()}
 }
})()
