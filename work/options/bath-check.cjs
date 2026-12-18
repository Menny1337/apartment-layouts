const {chromium}=require("playwright-core"),assert=require("node:assert/strict"),path=require("path"),fs=require("fs");
fs.mkdirSync("bath_check",{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:1100,height:720},offline:true});p.setDefaultTimeout(5000);
 let errors=[];
 p.on('pageerror',e=>{console.log('PAGEERROR:',e);errors.push(e)});
 p.on('console',e=>{if(e.type()==="error"){console.log('ERR:',e.text());errors.push(e.text())}});
 const click=id=>p.click('#'+id);
 await p.goto('file://'+path.resolve('testsite/Apartment.html'));await p.waitForFunction(()=>window.ready);
 await p.selectOption('#room','6');
 await p.screenshot({path:'bath_check/bath-cutaway.jpg',quality:90});
 await click('walk');
 await p.waitForFunction(()=>document.body.classList.contains('walking'));
 const bathOpen=await p.evaluate(()=>walkTest.nav.ok(2.65,0.95));
 assert(bathOpen,'Bathroom floor not walkable');
 const poses=[
  ['ceiling',-1.72,2.55,Math.atan2(0.55,-4.2),0.14],
  ['bath-door',3.15,0.95,Math.atan2(-2.0,0.05),0.04],
  ['bath-shower',2.65,1.15,Math.atan2(1.20,1.10),-0.06],
  ['bath-wc',2.85,0.95,Math.atan2(0.05,1.35),-0.14]
 ];
 for(const [name,...pose] of poses){
  await p.evaluate(args=>walkTest.pose(...args),pose);
  for(const l of ['Day','Night']){
   await click('walk'+l);
   await p.screenshot({path:`bath_check/${name}-${l}.jpg`,quality:92});
  }
 }
 assert.equal(errors.length,0,'Errors: '+errors.join('; '));
 console.log('bath-check passed');
 }finally{await b.close()}
})();
