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
 const views=[['cross',-1.72,2.4,Math.PI,-.43],['door',-1.16,-1.5,3.15,-.71],['counter',-.87,-3.94,2.58,-.27],['tile',-1.08,-4.52,-.13,-.61],['daybed',1.4,3.85,1.23,-.31],['hall',-1.13,.55,1.43,-.46],['front',-1.21,5.26,-3.05,-.26]];
 for(const [name,...pos] of views){
  await p.evaluate(pos=>walkTest.pose(...pos),pos);
  for (let ld of ['Day','Night']){
  await click('walk'+ld);await p.screenshot({path:'lighting/'+name+ld+'.jpg',quality:90})}
 }
 for(const ld of ['Day','Night']){
 await click('walk'+ld);await p.selectOption('#walkRoom','0');
 console.log(ld,await p.evaluate(async()=>{
 const t=performance.now();
 for(let i=0;i<22;i++){walkTest.pose(-1.13,1.3+.04*i,.1*i,-.24);await new Promise(requestAnimationFrame)}
 return (22000/(performance.now()-t)).toFixed(1)
 }));
 }
 console.log('done',errors.length)
 }finally{await b.close()}
})()
