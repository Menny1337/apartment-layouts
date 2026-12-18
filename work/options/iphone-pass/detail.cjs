const {chromium}=require('playwright-core'),path=require('path');
(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
const p=await b.newPage({viewport:{width:1050,height:710}});p.on('pageerror',e=>console.log(e.message));p.on('console',e=>{if(e.type()==="error")console.log(e.text().slice(0,230))});
await p.goto('file://'+path.resolve('testsite/Apartment.html')+'#walk');
await p.waitForSelector('#walkSound');
await p.evaluate(()=>document.getElementById('walkUI').style.visibility='hidden');
for(const [name,...v] of [
 ['screen',-2.73,3.72,1.55,-.13],['plant',-1.55,2.69,1.99,-.31],
 ['record',-1.65,4.95,.94,-.51],['chair',-1.18,4.78,-.89,-.53],
 ['floor',-.86,-3.93,-.12,-.73],['steel',.86,-4.94,-1.23,-.38],
 ['wash',-.83,-4.16,1.48,-.19],['desk',-2.12,1.97,-2.65,-.18]]){
 await p.evaluate(v=>walkTest.pose(...v),v);
 await p.screenshot({path:'iphone-pass/'+name+'.jpg',quality:90});
 if(name==='screen'){
  await p.evaluate(()=>walkTest.interactives.find(x=>x.id==='tv').toggle());
  await p.evaluate(()=>document.getElementById('walkNight').click());
  await p.screenshot({path:'iphone-pass/tv.jpg',quality:90});
  for(let i=0;i<2;i++)await p.evaluate(()=>walkTest.interactives.find(x=>x.id==='tv').toggle())
 }
}
}finally{await b.close()}
})()
