const pw=require('playwright-core'),assert=require('node:assert/strict');
const url='https://menny1337.github.io/apartment-layouts/?v=45e8fdc&layout=original&light=day&view=';
(async()=>{
const b=await pw.webkit.launch();
try{
 const p=await b.newPage({...pw.devices['iPhone 15 Pro'],viewport:{width:390,height:711},deviceScaleFactor:2});
 const err=[];p.on('pageerror',e=>err.push(e.message));
 for(const [i,v] of [[1.24,-4.12,1.57,-.02],[2.37,-4.725,1.1672,-.154],[1.14,-4.18,1.63,.235]].entries()){
  await p.goto(url+v.join(',')+'#walk');
  await p.waitForSelector('#walkSound');
  await p.waitForTimeout(440);
  const room=await p.inputValue('#walkRoom');
  console.log('view',i,room);
  assert.equal(room,i===1?'3':'2');
  if(i===2){
   await p.touchscreen.tap(195,355);await p.waitForTimeout(1300);
   const title=await p.getAttribute('#stage>canvas','title');
   console.log('shade',title);
   assert.match(title,/Lower/)
  }
  await p.screenshot({path:'outlook/public-'+i+'.jpg',quality:95})
 }
 assert(!err.length);console.log('errors',err)
}finally{await b.close()}
})()
