const {chromium}=require('playwright-core'),path=require('path'),fs=require('fs');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{const p=await b.newPage({viewport:{width:1000,height:760}});p.on('pageerror',e=>console.log(e.stack.slice(0,260)));p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(-200))});
await p.goto('file://'+path.resolve('testsite/Apartment.html')+'#walk');await p.waitForSelector('#walkSound',{timeout:9000});
await p.evaluate(()=>document.querySelector('#walkUI').style.visibility='hidden');
const assert=require('node:assert/strict');
await p.evaluate(()=>document.querySelector('#walkNight').click());
const shots={living:[-1.78,.55,0,.18],kitchen:[-.24,-3.65,2.69,.31],bed:[2.5,3.26,0,-.21],bath:[1.87,1.05,2.04,.36],entry:[-1.28,-.02,-2.89,.24],wall:[-2.18,1.63,-2.58,-.11],hall:[.7,.16,-.29,0]};
const snap=async k=>{await p.waitForTimeout(110);await p.screenshot({path:'switches/'+k+'.jpg',quality:94})}
for(let [key,zones] of Object.entries({living:[10,0],kitchen:[2,12,13],bed:[9,15],bath:[14,4],entry:[1,11],wall:[16,0],hall:[3]})){
const show=async suffix=>{await p.evaluate(q=>walkTest.pose(...q),shots[key]);await snap(key+suffix)}
const click=async zone=>{
await p.evaluate(z=>{let {p:[x,h,s]}=walkTest.switches.find(sw=>sw.zone===z);let [u,v]=({10:[-1,6.35],0:[-2.3,.72],2:[-.74,-2.93],12:[-.74,-2.93],13:[-.74,-2.93],9:[1.39,5.01],15:[3.72,5.03],14:[.51,.48],4:[.51,.48],1:[-1.55,-1.92],11:[-1.55,-1.92],16:[-2.3,.72],3:[.68,1.16]})[z];walkTest.pose(u,v,Math.atan2(x-u,-s-v),Math.atan2(h-1.58,Math.hypot(x-u,s+v)))},zone)
await p.mouse.click(500,380)
};
await show('on');
for(const z of zones){await click(z);assert.equal(await p.evaluate(z=>walkTest.zones[z],z),0);await show(z)}
for(const z of zones)await click(z)
}
}finally{await b.close()}})()
