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
 const phase=process.argv[2]||'after';
 for(const choice of phase==='before'?['0']:['0','1','2']){
 if(choice!=='0')await p.selectOption('#walkLayout',choice);
 const poses=[['door',.85,4.925,.052,-.125],['inside',.81,6.164,-.14,-.32],['upper',.821,5.939,.001,.59],['living',-1.84,5.051,.19,-.1]];
 for(const [name,...pose] of poses){
 await p.evaluate(args=>walkTest.pose(...args),pose);
 assert((await state()).open,name+' in '+choice);
 for (const l of ['Day','Night']){
 await click('walk'+l);
 await p.screenshot({path:'closet/'+phase+'-'+choice+'-'+name+l+'.jpg',quality:92});
 }
 }
 }
 assert.equal(errors.length,0); console.log(phase,'passed')
 }finally{await b.close()}
})()
