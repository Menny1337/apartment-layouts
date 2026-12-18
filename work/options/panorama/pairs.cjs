const {chromium}=require('playwright-core'),path=require('path'),fs=require('fs');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const p=await browser.newPage({viewport:{width:1400,height:900}});
 const shots=[['Window','day',-1.62,4.18,-.0935,-.092],['Grille','day',-1.55,5.55,-.04,-.09],['Street','day',-1.56,6.39,.115,-.605],['Lounge','gold',-1.32,1.72,-.71,-.31],['Curtains','day',-1.62,4.18,-.0935,-.092],['Evening','night',-1.55,5.55,-.04,-.09]];
 fs.writeFileSync('panorama/pairs.json',JSON.stringify(shots));
 try{
 for(const [side,file] of ['panorama/source/Apartment.html','testsite/Apartment.html'].entries()){
  for(const [i,[name,light,...v]] of shots.entries()){
   await p.goto("file://"+path.resolve(file)+'?layout=original&light='+light+'&view='+v.join(',')+(name==='Curtains'?'&window=24,82':'&window=100,82')+'#walk');
   await p.waitForSelector('#walkSound');await p.waitForTimeout(200);
   const img=await p.evaluate(()=>document.querySelector('#stage>canvas').toDataURL('image/jpeg',.94).split(',')[1]);
   console.log(side,name,img.length);
   fs.writeFileSync('panorama/pair-'+side+'-'+i+'.jpg',Buffer.from(img,'base64'))
  }
 }
 }finally{await browser.close()}
})()
