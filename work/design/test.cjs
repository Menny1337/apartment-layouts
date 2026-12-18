const {chromium}=require("playwright-core"),assert=require("assert"),path=require('path');
(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
const p=await b.newPage({viewport:{width:1460,height:950},acceptDownloads:true,offline:true});let errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});p.setDefaultTimeout(14000);
await p.goto("file://"+path.resolve("../../Redesign/Redesign.html"));await p.waitForFunction(()=>window.ready);
async function snap(name){await p.screenshot({path:name+".png"})}
async function save(name){let d=p.waitForEvent('download');await p.click('#save');await(await d).saveAs('../../Redesign/'+name+'.glb')}
await snap('full');await save('Walnut-four');
await p.click('#original');await p.selectOption('#room','4');console.log(await p.innerText('#roomInfo'));await p.click('#proposal');
await snap('Office');await p.click('#six');await save('Walnut-six');await snap('seating');await p.click('#plan');await snap('sixPlan');await p.click('#four');await snap('fourPlan');
await p.click('#gallery');for(let i=0;i<9;i++){
console.log(await p.innerText('#shotName'),await p.locator('#photo').evaluate(async e=>{await e.decode();return e.naturalWidth}));
await p.click('#nextShot')
}
await p.click('#closePhoto');await p.selectOption('#room','4');await snap('OfficePlan');
await p.selectOption('#room','7');await snap('BedPlan');await p.click('#cut');await snap('Bed');
await p.click('#home');await p.click('#labelsOn');await snap('overview');await p.click('#labelsOn');
await p.addStyleTag({content:'aside,.tools,.controls{display:none} body{background:#f3f1eb}'});await p.setViewportSize({width:1980,height:1400});await p.waitForTimeout(500);
await p.screenshot({path:'../../Redesign/Cutaway.png',clip:{x:80,y:58,width:1820,height:1284}});
assert.equal(errors.length,0);console.log('PASS');
}finally{await b.close()}})()
