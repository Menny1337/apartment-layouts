const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:{width:1440,height:900}});
await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>window.shared=t}}));
p.on('pageerror',e=>console.error(e.message));
for(const [name,view] of Object.entries({'Bedroom':'1.284,3.697,1.008,-0.487','Bedding':'2.5,3.34,0,-0.33','Pillows':'1.48,4.36,1.04,-0.7','Bedside':'3.65,4.61,-1.23,-0.57','Evening':'2.5,3.34,0,-0.33'})){
await p.goto('file://'+require('path').resolve('testsite/Apartment.html')+'?layout=original&light='+(name==='Evening'?'night':'day')+'&view='+view+'#walk');
await p.waitForSelector('#walkSave');await p.click('#walkShare');console.log(name,await p.evaluate(()=>window.shared));
const dl=p.waitForEvent('download');await p.click('#walkSave');await(await dl).saveAs('../../outputs/Walk-views/Original-'+name+'.png')
}
}finally{await b.close()}})()
