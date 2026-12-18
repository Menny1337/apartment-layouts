const {chromium}=require("playwright-core"),assert=require("node:assert/strict"),path=require("path");
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 const final=process.argv.includes('final');
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,offline:true});p.setDefaultTimeout(6500);
 let errors=[];
 p.on('pageerror',e=>{console.log(e);errors.push(e)});
 p.on('console',e=>{if(e.type()==='error'){errors.push(e);console.log(e.text().slice(0,1500))}});
 const state=()=>p.evaluate(()=>window.walkTest?.state),click=id=>p.click('#'+id);
 await p.goto("file://"+path.resolve((final?'../../Redesign':'testsite')+'/Redesign.html')+'#walk');await p.waitForFunction(()=>window.ready);
 await p.waitForSelector('#walkExit');
 const session=await p.context().newCDPSession(p);
 const touch=(type,...pts)=>session.send("Input.dispatchTouchEvent",{type,touchPoints:pts.map(([x,y],id)=>({x,y,id:id+1}))});
 const pad=await p.locator('#walkPad').boundingBox();
 let x=Math.round(pad.x+pad.width*.5),y=Math.round(pad.y+pad.height*.15);
 const before=await state();
 await touch("touchStart",[x,y]);
 await touch("touchStart",[x,y],[240,400]);
 for(let i=1;i<6;i++)await touch("touchMove",[x,y],[240+i*21,400+i*7]);
 await p.waitForTimeout(420);
 await touch("touchEnd");await p.waitForTimeout(180);
 if(!final){
  const after=await state();
  console.log('touch',before,after);assert(after.wy>before.wy+.06);assert(after.heading>before.heading+.2);assert(after.pitch<before.pitch);
  await p.waitForTimeout(100);assert.equal((await state()).wy,after.wy)
 }
 await p.tap('#mapToggle');assert(await p.isHidden('#walkMap'));
 await p.tap('#mapToggle');const m=await p.locator('#walkMap').boundingBox();
 await p.touchscreen.tap(m.x+(142+.60*30)*m.width/306,m.y+(247-.90*30)*m.height/468);
 assert.equal(await p.inputValue('#walkRoom'),'5');
 await p.selectOption('#walkRoom','5');await p.keyboard.down('w');await p.waitForTimeout(2150);await p.keyboard.up('w');await p.waitForTimeout(170);
 console.log('Reached',await p.inputValue('#walkRoom'), await state());
 assert.equal(await p.inputValue('#walkRoom'),'7');
 await p.selectOption('#walkRoom','9');await p.keyboard.down('w');await p.waitForTimeout(560);await p.keyboard.up('w');
 assert.equal(await p.inputValue('#walkRoom'),'9');
 if(!final){assert((await state()).wx<1.51);assert((await state()).open)}
 await p.tap('#walkExit');
 await p.selectOption('#room','2');await click('walk');assert.equal(await p.inputValue('#walkRoom'),'2');
 await p.setViewportSize({width:1100,height:720});
 for(const layout of ['1','0','2']){
  await p.selectOption('#walkLayout',layout);assert.equal(await p.inputValue('#walkRoom'),'2')
 }
 await p.keyboard.press('Escape');assert(await p.isHidden('#walkUI'));assert.equal(await p.inputValue('#room'),'2');
 await click('six');await click('make');await click('walk');assert.equal(await p.inputValue('#walkRoom'),'4');
 await p.selectOption('#walkRoom','0');await p.waitForTimeout(130);
 await p.screenshot({path:'walk-six.jpg'});
 await click('walkExit');await click('home');await click('plan');await click('move');await click('walk');await p.keyboard.press("Escape");await click('cut');await click("gallery");await click("closePhoto");
 assert.equal(errors.length,0);console.log("PASS")
 }finally{await b.close()}
})();
