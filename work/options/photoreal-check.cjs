const {chromium}=require("playwright-core"),assert=require("node:assert/strict"),path=require("path"),fs=require("fs");
fs.mkdirSync("photoreal",{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:1100,height:720},offline:true});p.setDefaultTimeout(5000);
 let errors=[];
 p.on('pageerror',e=>{console.log('PAGEERROR:',e);errors.push(e)});
 p.on('console',e=>{if(e.type()==="error"||e.type()==="warning"){console.log('CONSOLE:',e.text().slice(0,1500));if(e.type()==="error")errors.push(e.text())}});
 const click=id=>p.click('#'+id);
 await p.goto('file://'+path.resolve('testsite/Apartment.html'));await p.waitForFunction(()=>window.ready);
 // Check Cutaway mode renders cleanly too
 await p.screenshot({path:'photoreal/cutaway-0.jpg',quality:88});
 await click('walk');
 const poses=[
  ['records',-1.35,5.15,Math.atan2(1.10,0.80),-0.38],
  ['media',-2.10,3.40,Math.atan2(1.85,0.35),-0.28],
  ['desk',-1.85,5.85,Math.atan2(-1.40,0.07),-0.34],
  ['coffee',-0.85,-4.95,Math.atan2(-1.10,-0.70),-0.32],
  ['oven',-0.45,-4.65,Math.atan2(-1.30,-0.20),-0.12],
  ['entry',-0.55,-2.95,Math.atan2(-1.20,-0.33),-0.28],
  ['corner',-2.00,1.94,Math.atan2(-1.12,-1.64),-0.15],
  ['closet',0.85,4.925,0.052,-0.125]
 ];
 for(const [name,...pose] of poses){
  await p.evaluate(args=>walkTest.pose(...args),pose);
  for(const l of ['Day','Night']){
   await click('walk'+l);
   await p.screenshot({path:'photoreal/orig-'+name+'-'+l+'.jpg',quality:92});
  }
 }
 await p.selectOption('#walkLayout','2');
 await p.evaluate(()=>walkTest.pose(-1.1,1.2,-0.22,-0.18));
 for(const l of ['Day','Night']){
  await click('walk'+l);
  await p.screenshot({path:'photoreal/studio-living-'+l+'.jpg',quality:92});
 }
 assert.equal(errors.length,0,'Unexpected errors: '+errors.join('; '));
 console.log('photoreal-check passed');
 }finally{await b.close()}
})();
