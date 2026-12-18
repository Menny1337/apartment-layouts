const {chromium}=require('playwright-core'),assert=require("node:assert/strict"),path=require('path');
(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
 const p=await b.newPage({viewport:{width:1300,height:900},offline:true,acceptDownloads:true});
 p.setDefaultTimeout(8000);const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 const click=id=>p.click('#'+id),shot=name=>p.screenshot({path:name+'.jpg',quality:90});
 const final=process.argv.includes("final");
 const dir=final?'../../outputs':'../options/testsite';
 await p.goto("file://"+path.resolve(dir+'/Apartment.html'));await p.waitForFunction(()=>window.ready);
 const val=()=>p.locator('#total').textContent();
 console.log(await val());assert((await val()).includes('85.13'));
 await click("tvView");assert.equal(await p.innerText("#shotName"),"TV wall");await click("closePhoto");
 await click('walk');await shot('wl');
 await p.selectOption('#walkRoom','1');await shot('ent');
 await p.selectOption('#walkRoom','2');await shot('k');
 await p.selectOption('#walkRoom','0');await p.keyboard.press('Escape');
 await p.locator('details summary').first().evaluate(e=>{if(!e.parentElement.open)e.click()});
 await shot('areas');
 assert((await p.textContent('#areas')).includes('25.93'));
 await click('gallery');
 for(let i=0;i<11;i++){
 const w=await p.locator('#photo').evaluate(async el=>{await el.decode();return el.naturalWidth});
 console.log(w,await p.innerText('#shotName')); if(final)assert.equal(w,1440);await click('nextShot')
 }
 await click('closePhoto');
 await click('studio');assert((await val()).includes('86.13'));
 assert((await p.textContent('#areas')).includes('26.93'));
 await click('proposal');await click('original');assert((await val()).includes('85.13'));
 await p.selectOption('#room','0');await shot('livingcut');
 await click('home');await click('cut');
 let dd=p.waitForEvent('download');await click('save');await(await dd).saveAs('Apartment.glb');
 await p.addStyleTag({content:'aside,.tools,.controls,#selectedName{display:none}body{background:#f3f1eb}'});
 await p.setViewportSize({width:1980,height:1400});await p.waitForTimeout(400);
 const pic=async n=>p.screenshot({path:n+'.png',clip:{x:80,y:58,width:1820,height:1284}});
 await pic('Cutaway');
 await p.locator('#room').selectOption('2',{force:true});await p.waitForTimeout(350);await pic('Kitchen');
 console.log('PASS',errors);assert(!errors.length)
}finally{await b.close()}})()
