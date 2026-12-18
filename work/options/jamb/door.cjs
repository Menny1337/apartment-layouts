const {chromium}=require('playwright-core'),path=require('path'),fs=require('fs');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{const p=await b.newPage({viewport:{width:820,height:880}});p.on('pageerror',e=>console.log(e.stack.slice(0,260)));p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(-200))});
await p.goto('file://'+path.resolve('testsite/Apartment.html')+'#walk');await p.waitForSelector('#walkSound',{timeout:9000});
await p.evaluate(()=>document.querySelector('#walkUI').style.visibility='hidden');
const assert=require('node:assert/strict');
for(const id of ['original','proposal','studio']){
if(id!=='original'){await p.evaluate(id=>{for(let key of ['walkExit',id,'walk'])document.getElementById(key).click()},id);await p.waitForTimeout(540)}
await p.evaluate(()=>{walkTest.pose(.80,.76,-2.47,.08);for(const d of walkTest.doors)if(d.target)d.toggle()});
await p.waitForTimeout(1500);
console.log(id,await p.evaluate(()=>walkTest.doors.map(d=>[d.label,d.open])));
await p.screenshot({path:'jamb/'+id+'-shut.jpg',quality:95});
await p.evaluate(()=>{for(const d of walkTest.doors)if(!d.target)d.toggle()});
await p.waitForTimeout(1500);
assert(await p.evaluate(()=>walkTest.doors.every(d=>d.open>.97)));
await p.screenshot({path:"jamb/"+id+"-open.jpg",quality:95});
}
}finally{await b.close()}})()
