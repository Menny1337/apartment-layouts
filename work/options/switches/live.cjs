const {webkit}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{const b=await webkit.launch({});try{
const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.error(e.message));
for(const [view,label] of [['-0.52,-2.98,1.596,-0.591','Kitchen pendants'],['0.53,0.49,1.566,-0.667','Vanity light'],['-0.79,6.42,1.484,-0.452','Living room window light']]){
await p.goto('https://menny1337.github.io/apartment-layouts/?v='+process.argv[2]+'&layout=original&light=day&view='+view+'#walk');
await p.waitForSelector('#walkSave');await p.touchscreen.tap(195,422);
const msg=await p.locator('#walkToast').textContent();console.log(view,msg);assert.equal(msg,label+' · Off');
await p.touchscreen.tap(195,422);assert.equal(await p.locator('#walkToast').textContent(),label+' · On')
}
}finally{await b.close()}})()
