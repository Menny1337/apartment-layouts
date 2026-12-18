const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('path'),fs=require('fs');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const url=process.argv[2]||'file://'+path.resolve('testsite/Apartment.html');
 const folder=process.argv[3]||'soft/release';
 fs.mkdirSync(folder,{recursive:true});
 try{
  const p=await browser.newPage({viewport:{width:1440,height:900}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error'&&!e.text().includes('404'))errors.push(e.text().slice(0,100))});
  await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:t=>window.shared=t}}));
  for(const [name,light,...view] of [['Sectional','day',-1.04,1.66,-.72,-.256],['Sunset','gold',-.97,3.535,-1.5,-.424],['Console','day',-1.106,2.373,1.099,-.674],['Bedding','day',1.284,3.697,1.008,-.487],['Pillows','day',1.456,4.852,1.407,-.781],['Sconces','night',2.124,3.36,.239,-.55]]){
   const link=url+(url.includes('?')?'&':'?')+'layout=original&light='+light+'&view='+view.join(',')+'#walk';
   await p.goto(link);await p.waitForSelector('#walkShare');
   await p.click('#walkShare');
   const cam=await p.evaluate(()=>window.shared);const got=new URL(cam).searchParams.get('view').split(',').map(Number);
   console.log(name,'camera',got,'match',got.every((x,i)=>Math.abs(x-view[i])<.0001));
   if(!process.argv[2]){
    const event=p.waitForEvent('download');await p.click('#walkSave');
    await (await event).saveAs(folder+'/'+name+'.png')
   }
   assert.equal(await p.evaluate(()=>!!window.walkTest),false)
  }
  console.log('errors',errors);assert(!errors.length)
 }finally{await browser.close()}
})()
