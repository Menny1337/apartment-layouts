const {chromium}=require('playwright-core'),path=require('path'),fs=require('fs');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{const p=await b.newPage({viewport:{width:1000,height:760}});p.on('pageerror',e=>console.log(e.stack.slice(0,260)));p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(-200))});
await p.goto('file://'+path.resolve('testsite/Apartment.html')+'#walk');await p.waitForSelector('#walkSound',{timeout:9000});
await p.evaluate(()=>document.querySelector('#walkUI').style.visibility='hidden');
const assert=require('node:assert/strict');
for(const id of ['original','proposal','studio']){
if(id!=='original'){await p.evaluate(id=>{for(let key of ['walkExit',id,'walk'])document.getElementById(key).click()},id);await p.waitForTimeout(540)}
const positions=[[-2.30,.72],[-1.55,-1.92],[-.74,-2.93],[.68,1.16],[.51,.48],[1.36,2.10],[1.02,-.84],[.94,3.44],[.7,5.14],[1.39,5.01],[-1.01,6.35],[-1.55,-1.92],[-.74,-2.93],[-.74,-2.93],[.51,.48],[3.72,5.03],[-2.30,.72]];
const sws=await p.evaluate(()=>walkTest.switches);
console.log(id,sws.length);
await p.evaluate(()=>{for(let d of walkTest.doors)if(!d.target)d.toggle()});await p.waitForTimeout(930);
for(const {zone:z,label,p:q} of sws){
const [x,y]=positions[z<0?(label.includes('entry')?1:3):z];const a=await p.evaluate(([x,y,q])=>{let v=walkTest.nav.nearest(x,y,1);if(!v)return null;const dx=q[0]-v[0],dy=-q[2]-v[1];walkTest.pose(...v,Math.atan2(dx,dy),Math.atan2(q[1]-1.58,Math.hypot(dx,dy)));return v},[x,y,q]);
if(!a){console.log('NO POSE',z);continue}
const zones=()=>p.evaluate(()=>walkTest.zones);
const before=await zones();await p.mouse.move(498,378);await p.mouse.move(500,380);await p.mouse.click(500,380);const after=await zones();const diff=before.map((v,i)=>v!==after[i]?i:null).filter(i=>i!==null);
const pass=diff.join()===(z<0?'':String(z));console.log(pass?'ok':'FAIL',z,label,q,a,diff);
if(!pass||id!=='original'&&[9,15,16].includes(z)||id==='original'&&[0,13,14,5,10,9,15,3,7].includes(z))await p.screenshot({path:'switches/'+id+z+'.jpg',quality:90});
if(diff.length)await p.mouse.click(500,380);
}
}
}finally{await b.close()}})()
