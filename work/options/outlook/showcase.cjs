const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('path'),fs=require('fs');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const url=process.argv[2]||'file://'+path.resolve('testsite/Apartment.html');
 const folder=process.argv[3]||'outlook/release';
 fs.mkdirSync(folder,{recursive:true});
 try{
  const p=await browser.newPage({viewport:{width:1440,height:900}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error'&&!e.text().includes('404'))errors.push(e.text().slice(0,100))});
  await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:t=>window.shared=t}}));
  for(const [name,light,...view] of [['Kitchen','day',1.24,-4.12,1.57,-.02],['Courtyard','day',2.37,-4.725,1.1672,-.154],['Lounge','gold',-1.32,1.72,-.71,-.31],['Desk','day',-2,2.24,-2.5,-.32],['Vanity','day',2.07,1.41,2.65,-.444],['Bedroom','day',1.36,4.32,-1.585,-.289],['Window','gold',2.91,-4.25,1.57,-.13],['Table','day',-1.58,2.96,-1.36,-.846],['Bath','day',1.525,.96,1.54,-.2],['Room-2','day',.67,-1.04,1.79823,-.21],['Made-bed','day',1.29,3.715,1.022,-.477],['WC','day',1.27,2.24,1.57,-.756],['Kitchen-wide','day',.32,-4.08,1.577,-.065]]){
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
