const {chromium}=require('playwright-core'),path=require('path'),fs=require('fs');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{const p=await b.newPage({viewport:{width:1000,height:760}});p.on('pageerror',e=>console.log(e.stack.slice(0,260)));p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(-200))});
await p.goto('file://'+path.resolve('testsite/Apartment.html')+'#walk');await p.waitForSelector('#walkSound',{timeout:9000});
await p.evaluate(()=>document.querySelector('#walkUI').style.visibility='hidden');
await p.evaluate(()=>walkTest.doors.find(d=>d.label.includes("Room 2")).toggle());await p.waitForTimeout(1100);
const poses={pair:[.39,.61,-2.73,-.16],wide:[.54,.78,-3.14,-.14],pass:[-.32,.43,2.42,-.18],bed:[.49,2.30,.87,-.235],second:[.61,.33,-2.36,-.23],front:[-2.77,-2.59,2.38,-.34],close:[.60,2.51,1.23,-.41]};
for(const [k,v] of Object.entries(poses)){
if(!new RegExp(process.argv[2]||'.').test(k))continue;
await p.evaluate(([v,k])=>{walkTest.pose(...v);if(k==='screen'){const tv=walkTest.interactives.find(i=>i.id==='tv');tv.toggle();tv.toggle()}},[v,k]);
console.log(k,await p.evaluate(()=>walkTest.state.open));await p.waitForTimeout(255);
await p.screenshot({path:'crystal/'+k+'.jpg',quality:96});
}
}finally{await b.close()}})()
