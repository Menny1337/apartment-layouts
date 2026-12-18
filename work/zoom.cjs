const {chromium}=require('playwright-core');
(async()=>{
let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
let page=await b.newPage({viewport:{width:1440,height:920}});
page.on('pageerror',e=>console.log('Error',e.message));
await page.goto('file://'+require('path').resolve('../outputs/Apartment.html'));await page.waitForFunction(()=>window.ready,null,{timeout:10000});
await page.click('summary');console.log(await page.innerText('#schedule'));
await page.click('[data-i="4"]');await page.screenshot({path:'room2.png'});
await page.click('[data-i="7"]');await page.screenshot({path:'bedroom.png'});
await page.click('#mirrorControl');await page.screenshot({path:'opened.png'});await page.click('#mirrorControl');
await page.click('[data-i="8"]');await page.screenshot({path:'closet.png'});
await page.click('#full');await page.screenshot({path:'closetfull.png'});
await page.click('#home');await page.click('#plan');await page.click('#labelsOn');await page.screenshot({path:'sizes.png'});
}finally{await b.close()}})()
