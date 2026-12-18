const {chromium}=require('playwright-core'),path=require('path'),fs=require('fs');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const p=await browser.newPage({viewport:{width:1400,height:900}});
 const shots=[['Corner','day',3.18,1.265,-.983,.292],['Heater','day',2.74,1.152,-.84,.59],['Louvers','day',3.118,1.676,-.989,.646],['Tile','day',2.946,1.221,-.644,.036],['Doorway','day',2.56,.718,-.936,.462],['Evening','night',3.131,1.30,-1.02,.366]];
 fs.writeFileSync('niche/pairs.json',JSON.stringify(shots));
 try{
 for(const [side,file] of ['niche/source/Apartment.html','testsite/Apartment.html'].entries()){
  for(const [i,[name,light,...v]] of shots.entries()){
   await p.goto("file://"+path.resolve(file)+'?layout=original&heater=on&light='+light+'&view='+v.join(',')+'#walk');
   await p.waitForSelector('#walkSound');await p.waitForTimeout(530);
   const img=await p.evaluate(()=>document.querySelector('#stage>canvas').toDataURL('image/jpeg',.94).split(',')[1]);
   console.log(side,name,img.length);
   fs.writeFileSync('niche/pair-'+side+'-'+i+'.jpg',Buffer.from(img,'base64'))
  }
 }
 }finally{await browser.close()}
})()
