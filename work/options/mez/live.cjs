const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:{width:1440,height:900}});
await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>window.shared=t}}));
p.on('pageerror',e=>console.error(e.message));
for(const [name,view] of Object.entries({'Bedroom-Mezuzah':'0.60,2.51,1.23,-0.41','Hall-Mezuzah':'-0.32,0.43,2.42,-0.18','Room-2-Mezuzah':'0.61,0.33,-2.36,-0.23'})){
await p.goto('https://menny1337.github.io/apartment-layouts/?v='+process.argv[2]+'&layout=original&light=day&view='+view+'#walk');
await p.waitForSelector('#walkSave');await p.click('#walkShare');console.log(name,await p.evaluate(()=>window.shared));
const dl=p.waitForEvent('download');await p.click('#walkSave');await(await dl).saveAs('../../outputs/Walk-views/Original-'+name+'.png')
}
}finally{await b.close()}})()
