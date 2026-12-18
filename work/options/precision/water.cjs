const {chromium}=require('playwright-core'),path=require('path');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{const p=await b.newPage({viewport:{width:1000,height:760}});
await p.goto('file://'+path.resolve('testsite/Apartment.html')+'?layout=original&light=day&view=-1.036,-5.057,-2.968,-.435#walk');
await p.waitForSelector('#walkSave');await p.mouse.click(406,389);await p.mouse.click(549,381);await p.waitForTimeout(350);const dl=p.waitForEvent('download');await p.click('#walkSave');await(await dl).saveAs('precision/water.png')
}finally{await b.close()}})()
