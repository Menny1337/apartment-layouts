const {chromium}=require('playwright-core');
(async()=>{
let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
let page=await b.newPage({viewport:{width:1590,height:920}});
page.on('pageerror',e=>console.log('Error',e.message));
await page.goto('file://'+require('path').resolve('../outputs/Apartment.html'));await page.waitForFunction(()=>window.ready,null,{timeout:10000});
await page.selectOption('#room','2');
for(let i of [0,1,2,3,4]){await page.click('[data-k="'+i+'"]');await page.screenshot({path:'k'+i+'.png'})}
await page.click('#plan');await page.screenshot({path:'kp.png'})
}finally{await b.close()}})()
