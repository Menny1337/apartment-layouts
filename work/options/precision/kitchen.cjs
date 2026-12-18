const {chromium}=require('playwright-core'),path=require('path');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{const p=await b.newPage({viewport:{width:1440,height:900}});
await p.goto('file://'+path.resolve('testsite/Apartment.html')+'?layout=original&light=day&view=-.65,-4.24,2.91,-.247#walk');
await p.waitForSelector('#walkSave');const dl=p.waitForEvent('download');await p.click('#walkSave');await(await dl).saveAs('precision/kitchen.png')
}finally{await b.close()}})()
