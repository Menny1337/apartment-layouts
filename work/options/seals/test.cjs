const {chromium}=require('playwright-core'),path=require('path'),fs=require('fs');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{const p=await b.newPage({viewport:{width:540,height:660}});p.on('pageerror',e=>console.log(e.stack.slice(0,260)));p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(-200))});
await p.goto(require('node:url').pathToFileURL(path.resolve('testsite/Apartment.html')).href+'#walk');await p.waitForSelector('#walkSound',{timeout:9000});
await p.evaluate(()=>document.querySelector('#walkUI').style.visibility='hidden');
const assert=require('node:assert/strict');
async function shots(state){
 for(const [name,pose] of Object.entries({bed:[.5,1.8,.07,.04],bath:[.22,1.01,1.57,.05],wc:[.22,2.2,1.57,.05],closet:[.73,4.7,.03,.06],inside:[2.29,.98,-1.57,.09],corner:[.35,1.95,.81,.07]})){
  await p.evaluate(pose=>walkTest.pose(...pose),pose);
  await p.waitForTimeout(160);
  await p.screenshot({path:'seals/'+name+state+'.jpg',quality:92})
 }
}
for(const id of ['original','proposal','studio']){
if(id!=='original'){await p.evaluate(id=>{for(let key of ['walkExit',id,'walk'])document.getElementById(key).click()},id);await p.waitForTimeout(540)}
await p.evaluate(()=>{walkTest.pose(.80,.76,-2.47,.08);for(const d of walkTest.doors)if(d.target)d.toggle()});
await p.waitForTimeout(1500);
console.log(id,await p.evaluate(()=>walkTest.doors.map(d=>[d.label,d.open])));
assert(await p.evaluate(()=>walkTest.doors.every(d=>d.open<.03)));if(id==='original')await shots('closed');
await p.evaluate(()=>{for(const d of walkTest.doors)if(!d.target)d.toggle()});
await p.waitForTimeout(1500);
assert(await p.evaluate(()=>walkTest.doors.every(d=>d.open>.97)));
if(id==='original')await shots('open');
}
}finally{await b.close()}})()
