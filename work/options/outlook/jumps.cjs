const {chromium}=require('playwright-core'),path=require('path');
(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:872,height:640}});p.on('pageerror',e=>console.log(e.message));
 await p.goto('file://'+path.resolve('testsite/Apartment.html')+'#walk');await p.waitForSelector('#walkSound');
 for(let j=0;j<3;j++){
  if(j)await p.selectOption('#walkLayout',''+j);
  for(let id=0;id<10;id++){
   await p.selectOption('#walkRoom',''+id);
   await p.waitForTimeout(130);
   const {wx,wy,heading,pitch,open,walkRoom,draws,triangles}=await p.evaluate(()=>walkTest.state);
   console.log(j,id,open,walkRoom,wx,wy,heading,pitch,draws,triangles);
   if([2,3,4,9].includes(id)||!open)await p.screenshot({path:'outlook/after/j-'+j+'-'+id+'.jpg',quality:92})
  }
 }
}finally{await b.close()}
})()
