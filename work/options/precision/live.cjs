const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:{width:1440,height:900}});
await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>window.shared=t}}));
p.on('pageerror',e=>console.error(e.message));
for(const [name,view] of Object.entries({Sinks:'-1.036,-5.057,-2.968,-0.435',Oven:'-1.036,-4.652,-1.86,-0.36','TV-side':'-0.34,1.988,0.124,-0.32','TV-wall':'-2.48,2.38,1.26,-0.035'})){
await p.goto('https://menny1337.github.io/apartment-layouts/?v=831c7f1&layout=original&light=day&view='+view+'#walk');
await p.waitForSelector('#walkSave');await p.click('#walkShare');console.log(name,await p.evaluate(()=>window.shared));
const dl=p.waitForEvent('download');await p.click('#walkSave');await(await dl).saveAs('../../outputs/Walk-views/Original-'+name+'.png')
}
}finally{await b.close()}})()
