const {chromium}=require('playwright-core'),path=require('path');
(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
const p=await b.newPage({viewport:{width:1125,height:1445},deviceScaleFactor:2});
await p.goto('file://'+path.resolve('testsite/Apartment.html')+'?layout=original&light=day&heater=on&view=3.04,1.30,-.955,.198#walk');
await p.waitForSelector('#walkSound');await p.evaluate(()=>document.getElementById('walkUI').style.visibility='hidden');await p.waitForTimeout(850);
await p.screenshot({path:'../../outputs/Walk-views/Original-Bathroom-corner.png'});
}finally{await b.close()}
})();
