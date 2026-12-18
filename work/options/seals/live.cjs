const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:{width:1100,height:1240}});
await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>window.shared=t}}));
p.on('pageerror',e=>console.error(e.message));
for(const [name,view] of Object.entries({'Bedroom-Frame':'0.50,1.80,0.07,0.04','Bathroom-Frame':'0.22,1.01,1.57,0.05','WC-Frame':'0.22,2.20,1.57,0.05','Closet-Frame':'0.73,4.70,0.03,0.06'})){
await p.goto('https://menny1337.github.io/apartment-layouts/?v='+process.argv[2]+'&layout=original&light=day&view='+view+'#walk');
await p.waitForSelector('#walkSave');await p.click('#walkShare');console.log(name,await p.evaluate(()=>window.shared));
const dl=p.waitForEvent('download');await p.click('#walkSave');await(await dl).saveAs('../../outputs/Walk-views/Original-'+name+'.png')
}
}finally{await b.close()}})()
