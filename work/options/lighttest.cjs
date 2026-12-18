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
 const screenshot=async name=>p.screenshot({path:'lighting/'+name+'.jpg',quality:91});
 for (const k of ['0','2','1']){
 if(k!=='0')await p.selectOption('#walkLayout',k);
 const rooms=k==='0'?[0,2,7,1,4,6,5,9,8]:k==='2'?[0,7,4,1,5]:[0,4];
 for(const i of rooms){
 await p.selectOption('#walkRoom',String(i));
 for(const light of ['Day','Night']){
 await click('walk'+light);await screenshot(k+'-'+i+'-'+light);
 }
 }
 }
 await click('walkDay');await p.selectOption('#walkLayout','0');
 await p.evaluate(()=>walkTest.pose(-2.345,3.16,1.27,-.17));await screenshot('tv');
 await p.setViewportSize({width:390,height:844});await p.selectOption('#walkRoom','2');await screenshot('phone');
 console.log('done',errors.length);assert.equal(errors.length,0);
 }finally{await b.close()}
})()
