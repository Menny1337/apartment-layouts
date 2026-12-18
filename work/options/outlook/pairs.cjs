const {chromium}=require('playwright-core'),path=require('path'),fs=require('fs');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const p=await browser.newPage({viewport:{width:1400,height:900}});
 const shots=[['Kitchen','day',1.24,-4.12,1.57,-.02],['Courtyard','day',2.37,-4.725,1.1672,-.154],['Lounge','gold',-1.32,1.72,-.71,-.31],['Desk','day',-2,2.24,-2.5,-.32],['Vanity','day',2.07,1.41,2.65,-.444],['Bedroom','day',1.36,4.32,-1.585,-.289]];
 fs.writeFileSync('outlook/pairs.json',JSON.stringify(shots));
 try{
 for(const [side,file] of ['outlook/source/Apartment.html','testsite/Apartment.html'].entries()){
  for(const [i,[name,light,...v]] of shots.entries()){
   await p.goto("file://"+path.resolve(file)+'?layout=original&light='+light+'&view='+v.join(',')+'#walk');
   await p.waitForSelector('#walkSound');await p.waitForTimeout(200);
   const img=await p.evaluate(()=>document.querySelector('#stage>canvas').toDataURL('image/jpeg',.94).split(',')[1]);
   console.log(side,name,img.length);
   fs.writeFileSync('outlook/pair-'+side+'-'+i+'.jpg',Buffer.from(img,'base64'))
  }
 }
 }finally{await browser.close()}
})()
