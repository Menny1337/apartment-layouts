const {chromium}=require('playwright-core');
(async()=>{
let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
let page=await b.newPage({viewport:{width:1510,height:985},acceptDownloads:true});
page.on('pageerror',e=>console.log('Error',e.message));page.on('console',e=>{if(e.type()==='error')console.log(e.text())});
await page.goto('file://'+require('path').resolve('../outputs/Apartment.html'));await page.waitForFunction(()=>window.ready,null,{timeout:10000});
await page.screenshot({path:'cut.png'});
let download=page.waitForEvent('download',{timeout:20000});await page.click('#save');await (await download).saveAs('../outputs/Apartment.glb');
await page.click('#plan');await page.click('#labelsOn');await page.screenshot({path:'top.png'});await page.click('#full');await page.click('#labelsOn');await page.screenshot({path:'full.png'});
await page.click('#measure');await page.mouse.click(850,400);await page.mouse.click(930,420);console.log(await page.innerText('#sel'));
await page.click('#move');await page.click('#cut');await page.selectOption('#room','0');await page.screenshot({path:'living.png'})
}finally{await b.close()}})()
