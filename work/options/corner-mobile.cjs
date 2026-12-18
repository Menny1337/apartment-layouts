const {chromium}=require("playwright-core"),assert=require("node:assert/strict"),path=require("path");
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},offline:true});p.setDefaultTimeout(5000);
 let errors=[];
 p.on('pageerror',e=>{console.log(e);errors.push(e)});
 p.on('console',e=>{if(e.type()==="error"||e.type()==="warning")console.log(e.text().slice(0,1500))});
 const snap=n=>p.screenshot({path:'walk-'+n+'.jpg',quality:87}),state=()=>p.evaluate(()=>walkTest.state);
 const click=id=>p.click('#'+id);
 await p.goto('file://'+path.resolve('testsite/Apartment.html'));await p.waitForFunction(()=>window.ready);
 await click('walk');
 await p.selectOption('#walkRoom','-2');await p.waitForTimeout(200);await p.screenshot({path:'corner/mobile-checked.jpg',quality:90});
 }finally{await b.close()}
})()
