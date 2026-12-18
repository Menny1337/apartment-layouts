const {chromium}=require("playwright-core"),assert=require("node:assert/strict"),path=require("path");
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try {
  const p=await browser.newPage({viewport:{width:1220,height:805},offline:true});
  p.setDefaultTimeout(11000);
  let errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,280))});
  const click=id=>p.click('#'+id);
  for(const [file,initial] of [['Apartment','0'],['Redesign','2']]){
   await p.goto('file://'+path.resolve('testsite/'+file+'.html'));
   await p.waitForFunction(()=>window.ready);
   assert(await p.evaluate(()=>!window.walkTest));
   assert.equal(await p.getAttribute('body','data-layout'),initial);
   await click('original');
   assert.match(await p.innerText('#total'),/85.13/);
   await click('gallery');
   for(let i=0;i<11;i++){
    let w=await p.locator('#photo').evaluate(async el=>{await el.decode();return el.naturalWidth});
    assert.equal(w,1440);
    if(await p.innerText('#shotName')==='Raised counter')assert.match(await p.innerText('dialog[open]'),/1\.83 m/);
    await click('nextShot')
   }
   await click('closePhoto');
   await click('walk');
   await p.selectOption('#walkRoom','2');
   if(file==='Apartment')await p.screenshot({path:'window-verified.jpg',quality:92});
   for (let val of ['1','2','0']){
    await p.selectOption('#walkLayout',val);
    for(const room of ['0','1','2']){
     await p.selectOption('#walkRoom',room);
     assert.equal(await p.inputValue('#walkRoom'),room);
    }
   }
   await p.keyboard.press('Escape');
   await click('plan');await click('full');await click('cut');
   assert.deepEqual(errors,[]);console.log(file,'passed');
  }
 }finally{await browser.close()}
})()
