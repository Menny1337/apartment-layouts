const {chromium}=require('playwright-core'),path=require('path'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{for(const layout of ['original','proposal','studio']){
const p=await b.newPage({viewport:{width:800,height:620}});p.on('pageerror',e=>console.error(e.message));
await p.addInitScript(()=>{
const Real=Date;window.Date=class extends Real{constructor(...args){super(...(args.length?args:[2026,11,16,23,59,59,window.cross?1000:100]))}};
const fn=CanvasRenderingContext2D.prototype.fillText;window.readings=[];
CanvasRenderingContext2D.prototype.fillText=function(t,...a){if(/^\d\d:\d\d$/.test(t))readings.push(t);return fn.call(this,t,...a)}
});
await p.goto('file://'+path.resolve('testsite/Apartment.html')+'?layout='+layout+'#walk');await p.waitForSelector('#walkSave');
console.log(layout,await p.evaluate(()=>{const tv=walkTest.interactives.find(i=>i.id==='tv');tv.toggle();tv.toggle();window.cross=true;return readings.splice(0)}));
await p.waitForFunction(()=>readings.length>=3,null,{timeout:6000});
const after=await p.evaluate(()=>readings);console.log(after);assert(after.every(t=>t==='00:00'));await p.close()
}}finally{await b.close()}})()
