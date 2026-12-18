const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const url=process.argv[2]||require('node:url').pathToFileURL(__dirname+'/testsite/Apartment.html').href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  for(const [idx,layout] of ['original','office','studio'].entries())for(const [width,height] of [[1480,820],[390,844]]){
   const p=await b.newPage({viewport:{width,height},hasTouch:width<500});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:t=>window.shared=t}}));
   await p.goto(url+'?layout='+layout+'&seat=sofa&light=night&tv=1#walk');
   await p.waitForSelector('#walkRoom');assert.equal(await p.inputValue('#walkRoom'),'-4');
   assert.equal(await p.inputValue('#walkLayout'),String(idx));
   const share=async()=>{await p.click('#walkShare');return new URL(await p.evaluate(()=>window.shared)).searchParams};
   assert.equal((await share()).get('tv'),'1');
   await p.screenshot({path:__dirname+'/testsite/live-sofa-'+layout+'-'+width+'.jpg',quality:94});
   if(width<500)await p.touchscreen.tap(width/2,height/2);
   else await p.mouse.click(width/2,height/2);
   assert.equal((await share()).get('tv'),'2');
   await p.keyboard.down('w');await p.waitForTimeout(350);await p.keyboard.up('w');
   assert.equal(await p.inputValue('#walkRoom'),'0');assert.equal((await share()).get('seat'),null);
   assert.deepEqual(errors,[]);console.log(layout,'Sofa link, TV controls and standing up OK at',width);await p.close()
  }
 }finally{await b.close()}
})()
