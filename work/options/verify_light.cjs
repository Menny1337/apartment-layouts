const {chromium}=require("playwright-core"),assert=require("node:assert/strict"),path=require("path");
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:1280,height:830},offline:true});
 p.setDefaultTimeout(9000);
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',e=>{if(e.type()==='error'||e.text().includes('GL_INVALID'))errors.push(e.text().slice(0,250))});
 const click=id=>p.click('#'+id);
 const state=async light=>assert.equal(await p.getAttribute('#walk'+light,'aria-pressed'),'true');
 const panel=async()=>{
 const result=await p.evaluate(()=>{
 const bounds=['walkLight','walkExit','walkMapPanel','walkRoom'].map(id=>document.getElementById(id).getBoundingClientRect());
 const [a,b,c,d]=bounds;
 // On narrower screens the map is placed below the light controls.
 return a.top>=d.bottom&&(a.right<c.left||a.bottom<c.top)&&b.right<=innerWidth&&a.left>=0&&a.right<=innerWidth&&c.bottom<=innerHeight
 });assert(result);
 };
 await p.goto(require('node:url').pathToFileURL(path.resolve('testsite/Apartment.html')).href);await p.waitForFunction(()=>window.ready);
 await click('walk');await state('Day');await panel();
 for(const choice of ['0','1','2']){
 if(choice!=='0'){await p.selectOption('#walkLayout',choice);await state('Night')}
 for(const room of ['0','2','3','1','4','5','6','7','8','9']){
 await p.selectOption('#walkRoom',room);
 assert.equal(await p.inputValue('#walkRoom'),room);
 for(const light of ['Day','Gold','Night']){
 await click('walk'+light);await state(light);
 if((room==='0'||room==='2'||room==='7')&&choice!=='1'){
 await p.screenshot({path:'lighting/check-'+choice+'-'+room+'-'+light+'.jpg',quality:92})
 }
 }
 }
 console.log('Passed',choice,'10 rooms, all three lighting modes');
 }
 await p.keyboard.press('Escape');
 for(const [width,height] of [[390,844],[320,620],[810,385]]){
 await p.setViewportSize({width,height});
 await click('walk');await state('Night');await panel();
 await click('walkDay');await state('Day');await click('walkNight');
 await click('walkExit')
 }
 console.log('Mobile sizes OK');
 console.log(errors);assert.deepEqual(errors,[]);
 }finally{await b.close()}
})()
