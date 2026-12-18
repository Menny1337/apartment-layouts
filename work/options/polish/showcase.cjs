const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('path'),fs=require('fs');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const url=process.argv[2]||'file://'+path.resolve('testsite/Apartment.html');
 const folder=process.argv[3]||'polish/release';
 fs.mkdirSync(folder,{recursive:true});
 try{
  const p=await browser.newPage({viewport:{width:1440,height:900}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error'&&!e.text().includes('404'))errors.push(e.text().slice(0,100))});
  await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:t=>window.shared=t}}));
  for(const [name,light,...view] of [['Hi-fi','day',-1.54,5.8,1.53,-.548],['Vinyl','day',-.94,5.61,1.51,-.969],['Oven','day',-.59,-4.84,-1.55,-.525],['Sinks','day',-1.23,-5.32,-3.14,-.805],['Workstation','day',-2.28,5.48,-1.194,-.378],['Keyboard','day',-2.63,5.76,-1.52,-.962]]){
   const link=url+(url.includes('?')?'&':'?')+'layout=original&light='+light+'&view='+view.join(',')+'#walk';
   await p.goto(link);await p.waitForSelector('#walkShare');
   await p.click('#walkShare');
   const cam=await p.evaluate(()=>window.shared);const got=new URL(cam).searchParams.get('view').split(',').map(Number);
   console.log(name,'camera',got,'match',got.every((x,i)=>Math.abs(x-view[i])<.0001));
   if(['Vinyl','Oven','Workstation'].includes(name)){
    await p.mouse.click(720,450);await p.waitForTimeout(name==='Vinyl'?1800:990)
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
