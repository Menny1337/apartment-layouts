const {chromium}=require('playwright-core'),path=require('path'),fs=require('fs');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{const p=await b.newPage({viewport:{width:1000,height:760}});p.on('pageerror',e=>console.log(e.stack.slice(0,260)));p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(-200))});
await p.goto('file://'+path.resolve('testsite/Apartment.html')+'#walk');await p.waitForSelector('#walkSound',{timeout:9000});
await p.evaluate(()=>document.querySelector('#walkUI').style.visibility='hidden');
const poses={sink:[-1.036,-5.057,-2.968,-.435],cook:[-.874,-4.837,-1.58,-.19],near:[-1.036,-4.652,-1.86,-.36],tv:[-2.48,2.38,1.26,-.035],edge:[-.47,1.83,.14,-.265],side:[-.34,1.988,.124,-.32],screen:[-1.874,3.87,1.57,-.234],hands:[3.92,4.68,-.39,-.97]};
for(const [k,v] of Object.entries(poses)){
if(!new RegExp(process.argv[2]||'.').test(k))continue;
await p.evaluate(([v,k])=>{walkTest.pose(...v);if(k==='screen'){const tv=walkTest.interactives.find(i=>i.id==='tv');tv.toggle();tv.toggle()}},[v,k]);
console.log(k,await p.evaluate(()=>walkTest.state.open));await p.waitForTimeout(255);
await p.screenshot({path:'precision/'+k+'.jpg',quality:96});
}
}finally{await b.close()}})()
