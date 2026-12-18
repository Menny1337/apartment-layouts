const {chromium}=require('playwright-core'),path=require('path'),fs=require('fs');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const p=await browser.newPage({viewport:{width:1400,height:900}});
 const shots=[['Sectional','day',-1.04,1.66,-.72,-.256],['Sunset','gold',-.97,3.535,-1.5,-.424],['Console','day',-1.106,2.373,1.099,-.674],['Bedding','day',1.284,3.697,1.008,-.487],['Pillows','day',1.456,4.852,1.407,-.781],['Sconces','night',2.124,3.36,.239,-.55]];
 fs.writeFileSync('soft/pairs.json',JSON.stringify(shots));
 try{
 for(const [side,file] of ['soft/source/Apartment.html','testsite/Apartment.html'].entries()){
  for(const [i,[name,light,...v]] of shots.entries()){
   await p.goto("file://"+path.resolve(file)+'?layout=original&light='+light+'&view='+v.join(',')+'#walk');
   await p.waitForSelector('#walkSound');await p.waitForTimeout(200);
   const img=await p.evaluate(()=>document.querySelector('#stage>canvas').toDataURL('image/jpeg',.94).split(',')[1]);
   console.log(side,name,img.length);
   fs.writeFileSync('soft/pair-'+side+'-'+i+'.jpg',Buffer.from(img,'base64'))
  }
 }
 }finally{await browser.close()}
})()
