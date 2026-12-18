const {chromium}=require('playwright-core'),path=require('path'),fs=require('fs');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const p=await browser.newPage({viewport:{width:1400,height:900}});
 const shots=[['Bathroom','day',1.525,.96,1.54,-.2],['Vanity','day',2.07,1.41,2.65,-.444],['Shower','day',2.721,.983,.78,.06],['WC','day',1.27,2.24,1.57,-.756],['Cabinet','day',1.27,2.24,1.57,.185],['Bedroom','day',1.29,3.715,1.022,-.477]];
 fs.writeFileSync('bath-pass/pairs.json',JSON.stringify(shots));
 try{
 for(const [side,file] of ['bath-pass/source/Apartment.html','testsite/Apartment.html'].entries()){
  for(const [i,[name,light,...v]] of shots.entries()){
   await p.goto("file://"+path.resolve(file)+'?layout=original&light='+light+'&view='+v.join(',')+'#walk');
   await p.waitForSelector('#walkSound');await p.waitForTimeout(200);
   const img=await p.evaluate(()=>document.querySelector('#stage>canvas').toDataURL('image/jpeg',.94).split(',')[1]);
   console.log(side,name,img.length);
   fs.writeFileSync('bath-pass/pair-'+side+'-'+i+'.jpg',Buffer.from(img,'base64'))
  }
 }
 }finally{await browser.close()}
})()
