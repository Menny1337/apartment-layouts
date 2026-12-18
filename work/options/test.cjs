const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('path');
(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
const final=process.argv.includes('final');
const dir=final?'../../Redesign':'testsite';
const p=await b.newPage({viewport:{width:1460,height:1000},offline:true,acceptDownloads:true});
let errors=[];p.on('pageerror',e=>{console.log('ERROR',e.message);errors.push(e.message)});p.setDefaultTimeout(9500);
await p.goto("file://"+path.resolve(dir+'/Redesign.html'));await p.waitForFunction(()=>window.ready);
const snap=n=>p.screenshot({path:n+".png"});
const click=id=>p.click('#'+id);
async function save(n){let dd=p.waitForEvent('download');await click('save');await(await dd).saveAs(dir+'/'+n+'.glb')}
async function gallery(count){
 await click('gallery');
 for (let i=0;i<count;i++){
 let size=await p.locator('#photo').evaluate(async e=>{await e.decode();return e.naturalWidth});
 if(final)assert(size>=1280);
 console.log(await p.innerText('#shotName'),await p.innerText('#shotNumber'));
 await click('nextShot')
 }
 await p.keyboard.press('Escape')
}
await snap('open');if(final)await save('Studio-exercise-four');
await click('hallViews');assert.equal(await p.innerText('#shotName'),'Bedroom hall');
await click('nextShot');assert.equal(await p.innerText('#shotName'),'From the bedroom');
await click('closePhoto');await snap('halltest');
await p.selectOption('#room','1');await snap('entrytest');await click('gallery');assert.equal(await p.innerText('#shotName'),'Entry hall');await click('closePhoto');
await click('exercise');await snap('fitness');await gallery(13);
await click('make');await snap('craft');
if(final)await save('Studio-hobby-four');
await click('gallery');assert.equal(await p.innerText('#shotName'),'Hobby setup');await click('closePhoto');
await click('six');await click('plan');await snap('six');if(final)await save('Studio-hobby-six');
await click('exercise');await snap('mat');if(final)await save('Studio-exercise-six');
await click('cut');await p.selectOption('#room','6');await click('washer');await snap('washer');
await click('proposal');await click('six');await snap('office6');await gallery(12);if(final)await save('Walnut-six');
await click('four');if(final)await save('Walnut-four');
await click('original');assert(await p.locator('#hallViews').isHidden());await p.selectOption('#room','7');await click('mirrorControl');await snap('mirror');await gallery(6);
await click('studio');assert(await p.locator('#mirrorControl').isHidden());
await click('home');await p.setViewportSize({width:393,height:852});await snap('mobile');await click('hallViews');await snap('mhall');await click('closePhoto');
await click('make');await click('gallery');await snap('mobilegallery');await click('closePhoto');
await p.setViewportSize({width:1500,height:960});
await click('measure');await p.mouse.click(844,472);await p.mouse.click(1039,482);console.log(await p.innerText('#sel'));
await click('exercise');await click('cut');await click('home');
if(final){
 await p.addStyleTag({content:'aside,.tools,.controls,#selectedName{display:none} body{background:#f3f1eb}'});await p.setViewportSize({width:1980,height:1400});await p.waitForTimeout(400);
 const shot=async n=>p.screenshot({path:dir+'/'+n+'.png',clip:{x:80,y:58,width:1820,height:1284}});
 await shot('Studio-cutaway');await p.locator('#proposal').evaluate(e=>e.click());await shot('Cutaway')
}
assert.equal(errors.length,0);console.log('PASS')
}finally{await b.close()}})()
