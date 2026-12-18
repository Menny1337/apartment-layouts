const { chromium }=require('playwright-core');
(async()=>{let b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});let p=await b.newPage();console.log(await p.evaluate(()=>!!document.createElement('canvas').getContext('webgl2')));await b.close()})()
