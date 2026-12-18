const {chromium}=require('playwright-core');
const assert=require("node:assert/strict");
(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
const page=await b.newPage({viewport:{width:1440,height:900},offline:true});
let errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(12000);
await page.goto('file://'+require('path').resolve('../outputs/Apartment.html'));await page.waitForFunction(()=>window.ready);
await page.click('#gallery');
for(let i=0;i<6;i++){
const size=await page.locator('#photo').evaluate(async el=>{await el.decode();return el.naturalWidth});
assert.equal(size,1440);
console.log(await page.innerText('#shotName'),await page.innerText('#shotNumber'));
if(i===1)await page.screenshot({path:'gallery.png'});
await page.click('#nextShot')
}
await page.keyboard.press('ArrowLeft');assert.equal(await page.innerText('#shotName'),'Bedroom');
await page.keyboard.press('Escape');await page.waitForSelector('#photos',{state:'hidden'});
await page.setViewportSize({width:390,height:844});
await page.selectOption('#room','2');await page.click('#gallery');await page.locator('#photo').evaluate(el=>el.decode());await page.screenshot({path:'mobile.png'});
assert.match(await page.innerText('#shotName'),/Sink/);await page.click('#closePhoto');
assert.equal(errors.length,0,errors.join('; '));console.log('Offline gallery OK')
}finally{await b.close()}})()
