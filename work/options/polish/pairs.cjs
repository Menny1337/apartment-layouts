const {chromium}=require('playwright-core'),path=require('path'),fs=require('fs');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const p=await browser.newPage({viewport:{width:1400,height:900}});
 const shots=[['Hi-fi','day',-1.54,5.8,1.53,-.548],['Vinyl','day',-.94,5.61,1.51,-.969],['Oven','day',-.59,-4.84,-1.55,-.525],['Sinks','day',-1.23,-5.32,-3.14,-.805],['Workstation','day',-2.28,5.48,-1.194,-.378],['Keyboard','day',-2.63,5.76,-1.52,-.962]];
 fs.writeFileSync('polish/pairs.json',JSON.stringify(shots));
 try{
 for(const [side,file] of ['polish/source/Apartment.html','testsite/Apartment.html'].entries()){
  for(const [i,[name,light,...v]] of shots.entries()){
   await p.goto("file://"+path.resolve(file)+'?layout=original&light='+light+'&view='+v.join(',')+'#walk');
   await p.waitForSelector('#walkSound');await p.waitForTimeout(200);
   if(['Vinyl','Oven','Workstation'].includes(name)){
    await p.mouse.click(700,450);await p.waitForTimeout(name==='Vinyl'?1800:990)
   }
   const img=await p.evaluate(()=>document.querySelector('#stage>canvas').toDataURL('image/jpeg',.94).split(',')[1]);
   console.log(side,name,img.length);
   fs.writeFileSync('polish/pair-'+side+'-'+i+'.jpg',Buffer.from(img,'base64'))
  }
 }
 }finally{await browser.close()}
})()
