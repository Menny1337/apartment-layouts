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
 for(const [name,...pos] of [['window',.15,-4.1,Math.PI/2,-.05],['floor',-1.05,-4.3,-.1,-.52],['records',-1.43,4.05,.26,-.65],['pane',1.5,-4.1,Math.PI/2,-.09]]){
 await p.evaluate(pos=>walkTest.pose(...pos),pos);await snap(name);console.log(name,await state())
 }
 assert.equal(errors.length,0);
 }finally{await b.close()}
})()
