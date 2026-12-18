const {chromium}=require('playwright-core'),path=require('path');
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const p=await b.newPage();await p.goto('file://'+path.resolve('testsite/Apartment.html')+'#walk');await p.waitForSelector('#walkSound');
 console.log(await p.evaluate(()=>{let a=[];for(let y=3.75;y<5.12;y+=.1){let s=[];for(let x=.25;x<=3.58;x+=.1)s.push(walkTest.nav.ok(x,-y)?'.':'#');a.push(y.toFixed(2)+' '+s.join(''))}return a}));
 await b.close()
})()
