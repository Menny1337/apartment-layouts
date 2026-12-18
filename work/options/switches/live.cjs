const {webkit,chromium}=require('playwright-core'),assert=require('node:assert/strict');
const local=require('node:url').pathToFileURL(__dirname+'/../testsite/Apartment.html').href;
const base=process.argv[2]&&process.argv[2]!=='--chrome'?'https://menny1337.github.io/apartment-layouts/?v='+encodeURIComponent(process.argv[2])+'&':local+'?';
const windowSwitch=['-0.79,4.99,1.571,-0.315','Living room window light'];
(async()=>{
 const b=process.argv.includes('--chrome')
   ?await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
   :await webkit.launch();
 try{
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  for(const [view,label,layout='original'] of [
   ['-0.52,-2.98,1.596,-0.591','Kitchen pendants'],
   ['0.53,0.49,1.566,-0.667','Vanity light'],
   windowSwitch,[...windowSwitch,'studio']
  ]){
   await p.goto(base+'layout='+layout+'&light=day&view='+view+'#walk');
   await p.waitForSelector('#walkSave');
   for(const state of ['Off','On']){
    await p.touchscreen.tap(195,422);
    await p.waitForFunction(expected=>document.querySelector('#walkToast').textContent===expected,label+' · '+state,{timeout:3000});
   }
   console.log(layout,label,'off/on OK');
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})()
