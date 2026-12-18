const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(__dirname+'/testsite/Apartment.html').href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const p=await b.newPage({viewport:{width:1280,height:760}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:t=>window.shared=t}}));
  await p.goto(url);await p.waitForFunction(()=>window.ready);
  await p.click('#studio');await p.click('#tvView');await p.click('#walkPhoto');
  const state=()=>p.evaluate(()=>({...walkTest.state,tv:walkTest.interactives.find(i=>i.id==='tv').state}));
  const seat=await state();
  assert.equal(seat.choice,2);assert.equal(seat.tv,1);assert(Math.abs(seat.heading-Math.PI/2)<.001);
  await p.mouse.click(640,380);assert.equal((await state()).tv,2);
  await p.click('#walkShare');const link=new URL(await p.evaluate(()=>window.shared));
  assert.equal(link.searchParams.get('seat'),'sofa');assert.equal(link.searchParams.get('tv'),'2');
  await p.keyboard.down('w');await p.waitForTimeout(300);await p.keyboard.up('w');
  assert((await state()).open);assert.equal(await p.inputValue('#walkRoom'),'0');
  await p.setViewportSize({width:390,height:844});
  await p.goto(url+link.search+link.hash);await p.waitForSelector('#walkRoom');
  assert.equal((await state()).tv,2);assert.equal(await p.inputValue('#walkRoom'),'-4');
  await p.screenshot({path:'testsite/mobile-seat.jpg'});
  await p.selectOption('#walkRoom','-3');assert((await state()).open);
  await p.selectOption('#walkRoom','-4');assert.equal((await state()).wx,seat.wx);
  for(const [idx,name] of ['original','office','studio'].entries()){
   await p.selectOption('#walkLayout',String(idx));
   assert.equal(await p.inputValue('#walkRoom'),'-4');
   assert.equal((await state()).tv,2);
   await p.click('#walkShare');
   const shared=new URL(await p.evaluate(()=>window.shared));
   assert.equal(shared.searchParams.get('layout'),name);
   assert.equal(shared.searchParams.get('seat'),'sofa');
   if(!idx){
    await p.selectOption('#walkRoom','-2');
    assert.equal(await p.inputValue('#walkRoom'),'-2');
    await p.selectOption('#walkRoom','-4');
   }
  }
  assert.deepEqual(errors,[]);console.log('Sofa gallery, TV, sharing, movement and layout switch passed');
 }finally{await b.close()}
})()
