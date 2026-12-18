const {chromium}=require("playwright-core"),assert=require("node:assert/strict"),path=require("path");
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:1100,height:720},offline:true});p.setDefaultTimeout(5000);
 let errors=[];
 p.on('pageerror',e=>{console.log(e);errors.push(e)});
 p.on('console',e=>{if(e.type()==="error"||e.type()==="warning")console.log(e.text().slice(0,1500))});
 const snap=n=>p.screenshot({path:'walk-'+n+'.jpg',quality:87}),state=()=>p.evaluate(()=>walkTest.state);
 const click=id=>p.click('#'+id);
 await p.goto('file://'+path.resolve('testsite/Apartment.html'));await p.waitForFunction(()=>window.ready);
 await click('walk');
 const power=()=>p.locator('#deskLights button').evaluateAll(bs=>bs.map(b=>b.getAttribute('aria-pressed')==='true'));
 await p.selectOption('#walkRoom','-2');
 await p.waitForTimeout(80);
 const pt=async(x,y)=>{
 await p.mouse.move(x,y);let title=await p.getAttribute('#stage canvas','title');
 await p.mouse.click(x,y);console.log([x,y],title,await power())
 };
 await pt(355,366);
 await pt(363,366);
 await pt(594,171);
 await pt(589,345);
 await p.mouse.move(355,366);await p.mouse.down();await p.mouse.move(438,366,{steps:4});await p.mouse.up();
 console.log('drag',await power());
 await p.selectOption('#walkLayout','1');assert.equal(await p.locator('#walkRoom option[value="-2"]').count(),0);
 await p.selectOption('#walkLayout','2');assert.equal(await p.locator('#walkRoom option[value="-2"]').count(),0);
 await p.selectOption('#walkLayout','0');await p.selectOption('#walkRoom','-2');
 await click('walkNight');await p.click('#deskLights button:nth-child(2)');await p.screenshot({path:'corner/checked.jpg',quality:92});
 await p.keyboard.press("Escape");await click('plan');await click('full');await click('cut');
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})()
