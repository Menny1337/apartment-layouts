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
 const shot=async n=>p.screenshot({path:'corner/'+n+'.jpg',quality:95});
 await p.selectOption('#walkRoom','-2');await shot('desk');
 await p.click('#deskLights button:nth-child(2)');await click('walkNight');await shot('both');
 await p.click('#deskLights button:first-child');await shot('deskonly');
 await p.click('#deskLights button:nth-child(2)');await shot('off');
 await p.click('#deskLights button:first-child');await p.setViewportSize({width:390,height:844});await p.selectOption('#walkRoom','-2');await shot('phone');await p.setViewportSize({width:950,height:710});
 await click('walkDay');if(process.argv.includes('inspect')){
 await p.evaluate(()=>walkTest.pose(-1.83,1.36,-2.27,-.048));await shot('ref');
 await p.evaluate(()=>walkTest.pose(-2.51,1.35,-2.7,-.52));await shot('detail');
 }
 console.log('errors',errors.length)
 }finally{await b.close()}
})()
