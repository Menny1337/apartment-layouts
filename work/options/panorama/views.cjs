const {chromium}=require('playwright-core'),path=require('path');
(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
const dir=process.argv[2]||'after',filter=new RegExp(process.argv[3]||'.');
const p=await b.newPage({viewport:{width:+process.env.W||1050,height:+process.env.H||710}});p.on('pageerror',e=>console.log(e.stack.slice(0,500)));p.on('console',e=>{if(e.type()==="error")console.log(e.text().slice(-550))});
await p.goto('file://'+path.resolve('testsite/Apartment.html')+'?window='+(process.env.COVER||'100,82')+'#walk');
await p.waitForSelector('#walkSound',{timeout:12000});
await p.evaluate(x=>{document.getElementById('walkUI').style.visibility='hidden';if(x)document.getElementById('walk'+x).click()},process.env.LIGHT||'Day');
const shot=async(name)=>{await p.waitForTimeout(250);await p.screenshot({path:'panorama/'+dir+'/'+name+'.jpg',quality:94})};
for(const [name,...v] of [
 ['main',-1.62,4.18,-.06,-.097],['near',-1.55,5.55,-.04,-.09],['street',-1.56,6.39,.115,-.605],['right',-1.48,6.265,.77,-.246],['left',-1.37,5.67,-.82,-.084],['long',-1.45,1.45,-.23,-.143],['desk',-1.23,5.13,-.923,-.109],['hall',-1.04,1.04,-.11,-.14],['sofa',-1.32,1.72,-.71,-.31],['corner',-1.59,6.53,.024,.15]]){
 if(!filter.test(name))continue;
 await p.evaluate(v=>walkTest.pose(...v),v);console.log(name,await p.evaluate(()=>walkTest.state.open));await shot(name)
}
}finally{await b.close()}
})()
