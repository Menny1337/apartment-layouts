const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
const page=await b.newPage({viewport:{width:1700,height:1120}});
page.on('pageerror',e=>console.log(e.message));
await page.goto('file://'+require('path').resolve('../outputs/Apartment.html')+'#kitchen');await page.waitForFunction(()=>window.ready,null,{timeout:10000});
await page.waitForSelector('[data-k="0"].active',{timeout:2000});
await page.addStyleTag({content:'aside,.tools,.controls{display:none} body{background:#f3f3ef}'});await page.waitForTimeout(500);await page.screenshot({path:'../outputs/Kitchen.png'});
}finally{await b.close()}})()
