const {chromium}=require('playwright-core'),path=require('path'),fs=require('fs');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{const p=await b.newPage({viewport:{width:1000,height:760}});p.on('pageerror',e=>console.log(e.stack.slice(0,260)));p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(-200))});
await p.goto('file://'+path.resolve('testsite/Apartment.html')+'#walk');await p.waitForSelector('#walkSound',{timeout:9000});
await p.evaluate(()=>document.querySelector('#walkUI').style.visibility='hidden');
console.log(await p.evaluate(()=>{const n=walkTest.nav;let out=[];for(let i=0;i<=15;i++){let x=3.5+.02*i;out.push([+x.toFixed(2),[3.48,3.5,3.52,3.54,3.56,3.58,3.6,3.7,4.3,4.9].map(y=>+n.ok(x,y)).join(''),n.slide(x,3.504,.012,0,true)])}return out}))
}finally{await b.close()}})()
