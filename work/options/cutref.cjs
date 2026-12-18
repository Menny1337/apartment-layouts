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
 await p.selectOption('#room','2');
 for (let k of [0,3,4]){
 await p.click('[data-k="'+k+'"]');await snap('cut'+k);
 }
 await click('walk');await snap('normal');
 for (let [name,...pos] of [['eye',.62,-3.96,1.59,-.105],['wide',-.51,-4.39,1.36,-.14]]){
 await p.evaluate(pos=>walkTest.pose(...pos),pos);await snap(name);console.log(name,await state())}
 }finally{await b.close()}
})()
