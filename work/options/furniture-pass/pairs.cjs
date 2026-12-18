const {chromium}=require('playwright-core'),path=require('path'),fs=require('fs');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const p=await browser.newPage({viewport:{width:1400,height:900}});
 const shots=[['Living room','gold',-1.32,1.72,-.71,-.31],['AC','day',-1.28,1.91,1.198,.547],['Bedroom','day',1.29,3.715,1.022,-.477],['Room 2','day',2.2,-1.95,.82,-.54],['Kitchen','day',-.5,-4.56,-3.14,-.36],['TV wall','gold',-2.48,2.38,1.26,-.035]];
 fs.writeFileSync('furniture-pass/pairs.json',JSON.stringify(shots));
 try{
 for(const [side,file] of ['furniture-pass/source/Apartment.html','testsite/Apartment.html'].entries()){
  for(const [i,[name,light,...v]] of shots.entries()){
   await p.goto("file://"+path.resolve(file)+'?layout=original&light='+light+'&view='+v.join(',')+'#walk');
   await p.waitForSelector('#walkSound');await p.waitForTimeout(200);
   const img=await p.evaluate(()=>document.querySelector('#stage>canvas').toDataURL('image/jpeg',.94).split(',')[1]);
   console.log(side,name,img.length);
   fs.writeFileSync('furniture-pass/pair-'+side+'-'+i+'.jpg',Buffer.from(img,'base64'))
  }
 }
 }finally{await browser.close()}
})()
