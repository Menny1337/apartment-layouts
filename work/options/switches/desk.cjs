const {chromium}=require('playwright-core'),path=require('path'),fs=require('fs');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{const p=await b.newPage({viewport:{width:1000,height:760}});p.on('pageerror',e=>console.log(e.stack.slice(0,260)));p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(-200))});
await p.goto('file://'+path.resolve('testsite/Apartment.html')+'#walk');await p.waitForSelector('#walkSound',{timeout:9000});
await p.evaluate(()=>document.querySelector('#walkUI').style.visibility='hidden');
const assert=require('node:assert/strict');
for(const [x,y,h] of [[-3.614,.625,.844],[-3.261,.384,1.38],[-2.421,.043,1.283],[-2.449,.043,1.283]]){
await p.evaluate(([x,y,h])=>{let [u,v]=walkTest.nav.nearest(-2.85,1.42,1);walkTest.pose(u,v,Math.atan2(x-u,y-v),Math.atan2(h-1.58,Math.hypot(x-u,y-v)))},[x,y,h]);
await p.mouse.click(500,380);console.log(x,await p.evaluate(()=>[document.querySelector('#walkToast').textContent,walkTest.zones[0],walkTest.zones[16],...Array.from(document.querySelectorAll('#deskLights button'),b=>b.getAttribute('aria-pressed'))]));
await p.screenshot({path:'switches/desk'+x+'.jpg',quality:86})
}
}finally{await b.close()}})()
