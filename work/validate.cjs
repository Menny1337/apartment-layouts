const {chromium}=require('playwright-core');
(async()=>{
let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
let page=await b.newPage({viewport:{width:1510,height:985},acceptDownloads:true});
page.on('pageerror',e=>console.log('Error',e.message));
await page.goto('file://'+require('path').resolve('../outputs/Apartment.html'));await page.waitForFunction(()=>window.ready,null,{timeout:10000});
await page.click('#move');await page.mouse.move(739,350);await page.mouse.down();await page.mouse.move(825,515,{steps:5});await page.mouse.up();console.log(await page.innerText('#sel'));await page.click('#turn',{timeout:2500});
let download=page.waitForEvent('download');await page.click('#save');await (await download).saveAs('test.glb');await page.click('#undo');
await page.click('#reset');await page.click('#plan');await page.selectOption('#room','9');await page.screenshot({path:'wc.png'});
await page.click('#home');await page.click('#cut');await page.addStyleTag({content:'aside,.tools,.controls{display:none} body{background:#f3f3ef}'});await page.setViewportSize({width:1960,height:1410});await page.waitForTimeout(600);await page.screenshot({path:'../outputs/Cutaway.png',clip:{x:70,y:72,width:1820,height:1266}});
}finally{await b.close()}})()
