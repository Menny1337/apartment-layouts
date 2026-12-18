const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('path'),fs=require('fs');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const url=process.argv[2]||'file://'+path.resolve('testsite/Apartment.html');
 const folder=process.argv[3]||'furniture-pass/release';
 fs.mkdirSync(folder,{recursive:true});
 try{
  const p=await browser.newPage({viewport:{width:1440,height:900}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error'&&!e.text().includes('404'))errors.push(e.text().slice(0,100))});
  await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:t=>window.shared=t}}));
  for(const [name,light,...view] of [
   ['Lounge','gold',-1.32,1.72,-.71,-.31],['TV-wall','gold',-2.48,2.38,1.26,-.035],
   ['Air-conditioner','day',-1.95,2.33,1.5708,.403],['Bedroom','day',1.29,3.715,1.022,-.477],
   ['Kitchen','day',-.5,-4.56,-3.14,-.36],['Room-2','day',2.2,-1.95,.82,-.54]
  ]){
   const link=url+(url.includes('?')?'&':'?')+'layout=original&light='+light+'&view='+view.join(',')+'#walk';
   await p.goto(link);await p.waitForSelector('#walkShare');
   await p.click('#walkShare');
   const cam=await p.evaluate(()=>window.shared);const got=new URL(cam).searchParams.get('view').split(',').map(Number);
   console.log(name,'camera',got,'match',got.every((x,i)=>Math.abs(x-view[i])<.0001));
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
