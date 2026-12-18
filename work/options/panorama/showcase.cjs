const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('path'),fs=require('fs');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const url=process.argv[2]||'file://'+path.resolve('testsite/Apartment.html');
 const folder=process.argv[3]||'panorama/release';
 fs.mkdirSync(folder,{recursive:true});
 try{
  const p=await browser.newPage({viewport:{width:1440,height:900}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error'&&!e.text().includes('404'))errors.push(e.text().slice(0,100))});
  await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:t=>window.shared=t}}));
  for(const [name,light,...view] of [['Window','day',-1.62,4.18,-.0935,-.092],['Grille','day',-1.55,5.55,-.04,-.09],['Street','day',-1.56,6.39,.115,-.605],['Lounge','gold',-1.32,1.72,-.71,-.31],['Curtains','day',-1.62,4.18,-.0935,-.092],['Evening','night',-1.55,5.55,-.04,-.09],['Shutters','day',-1.62,4.18,-.0935,-.092],['Open','day',-1.62,4.18,-.0935,-.092],['Golden-Hour','gold',-1.45,1.45,-.23,-.143]]){
   const link=url+(url.includes('?')?'&':'?')+'layout=original&light='+light+'&view='+view.join(',')+'&window='+({Curtains:'24,82',Shutters:'100,0',Open:'100,100'}[name]||'100,82')+'#walk';
   await p.goto(link);await p.waitForSelector('#walkShare');
   await p.click('#walkShare');
   const cam=await p.evaluate(()=>window.shared);const got=new URL(cam).searchParams.get('view').split(',').map(Number);
   assert.equal(new URL(cam).searchParams.get('window'),new URL(link).searchParams.get('window'));console.log(name,'camera',got,'match',got.every((x,i)=>Math.abs(x-view[i])<.0001));
   if(name==='Air-conditioner'){
    await p.mouse.click(720,450);await p.waitForTimeout(1560)
   }
   if(!process.argv[2]){
    const event=p.waitForEvent('download');await p.click('#walkSave');
    await (await event).saveAs(folder+'/'+name+'.png')
   }
   assert.equal(await p.evaluate(()=>!!window.walkTest),false)
  }
  console.log('errors',errors);assert(!errors.length)
 }finally{await browser.close()}
})()
