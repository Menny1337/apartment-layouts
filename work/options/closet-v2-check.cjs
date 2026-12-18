const {chromium}=require("playwright-core"),assert=require("node:assert/strict"),path=require("path"),fs=require("fs");
fs.mkdirSync("closet_v2",{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:1100,height:720},offline:true});p.setDefaultTimeout(5000);
 let errors=[];
 p.on('pageerror',e=>{console.log('PAGEERROR:',e);errors.push(e)});
 p.on('console',e=>{if(e.type()==="error"){console.log('ERR:',e.text());errors.push(e.text())}});
 const click=id=>p.click('#'+id);
 await p.goto('file://'+path.resolve('testsite/Apartment.html'));await p.waitForFunction(()=>window.ready);
 await p.selectOption('#room','8');
 await p.screenshot({path:'closet_v2/cutaway-closet.jpg',quality:90});
 await click('walk');
 for(const choice of ['0','1','2']){
  if(choice!=='0')await p.selectOption('#walkLayout',choice);
  const insideOpen=await p.evaluate(()=>walkTest.nav.ok(0.82,6.20));
  assert(insideOpen,'Walk aisle blocked inside closet for layout '+choice);
  const poses=[
   ['door',0.86,5.05,0.03,-0.16],
   ['inside',0.84,5.96,-0.16,-0.18],
   ['low',0.86,5.42,-0.11,-0.48],
   ['shoes',0.95,6.35,-1.50,-0.82],
   ['upper',0.84,5.88,-0.10,0.45]
  ];
  for(const [name,...pose] of poses){
   await p.evaluate(args=>walkTest.pose(...args),pose);
   for(const l of ['Day','Night']){
    await click('walk'+l);
    await p.screenshot({path:`closet_v2/c${choice}-${name}-${l}.jpg`,quality:92});
   }
  }
 }
 assert.equal(errors.length,0,'Errors: '+errors.join('; '));
 console.log('closet-v2-check passed');
 }finally{await b.close()}
})();
