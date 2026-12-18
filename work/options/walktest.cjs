const {chromium}=require("playwright-core"),assert=require("node:assert/strict"),path=require("path");
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:1100,height:720},offline:true});p.setDefaultTimeout(5000);
 let errors=[];
 p.on('pageerror',e=>{console.log(e);errors.push(e)});
 p.on('console',e=>{if(e.type()==="error"||e.type()==="warning")console.log(e.text().slice(0,1500))});
 const snap=n=>p.screenshot({path:'walk-'+n+'.jpg',quality:87}),state=()=>p.evaluate(()=>walkTest.state);
 const click=id=>p.click('#'+id);
 await p.goto("file://"+path.resolve('testsite/Redesign.html'));await p.waitForFunction(()=>window.ready);
 await snap('top');await click('walk');await snap('living');console.log(await state());
 async function connected(){
 console.log(await p.evaluate(()=>{
  const {nav,locate}=walkTest,{W,H,open,ix,iy}=nav;
  const reach=new Uint8Array(W*H),q=[iy(.4)*W+ix(.55)],counts=Array(10).fill(0);
  reach[q[0]]=1;
  for(let j=0;j<q.length;j++){
   const k=q[j],r=locate(k%W/50-4.4,Math.floor(k/W)/50-6.8);if(r>=0)counts[r]++;
   for(const i of [k-1,k+1,k-W,k+W])if(open[i]&&!reach[i]){reach[i]=1;q.push(i)}
  }
  const missed=[];
  for(let i=0;i<10;i++){
   walkTest.jump(i);const {wx,wy,walkRoom}=walkTest.state;
   if(!reach[iy(wy)*W+ix(wx)]||i!==walkRoom)missed.push([i,wx,wy,walkRoom]);
  }
  return {counts,missed}
 }))
 }
 await p.keyboard.down("w");await p.waitForTimeout(780);await p.keyboard.up("w");await p.waitForTimeout(100);console.log('move',await state());
 await p.mouse.move(498,350);await p.mouse.down();await p.mouse.move(844,412,{steps:3});await p.mouse.up();console.log("look",await state());
 for(const id of [1,5,7,4,2,6]){await p.selectOption('#walkRoom',String(id));await snap('room'+id)}
 await connected();
 for(const val of ['0','1']){await p.selectOption('#walkLayout',val);await connected();await p.selectOption('#walkRoom','0');await snap('living'+val)}
 await p.keyboard.press("Escape");await snap("exit");
 await p.setViewportSize({width:390,height:844});await snap('phone');await click("walk");await snap('mobile');
 console.log('done',errors.length);
 }finally{await b.close()}
})();
