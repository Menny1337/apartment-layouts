const pw=require('playwright-core'),assert=require('node:assert/strict'),path=require('path');
const url=process.argv[2]||'file://'+path.resolve('testsite/Apartment.html');
(async()=>{
 const b=await pw.chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:914,height:656},hasTouch:true});
 const errors=[];p.on('pageerror',e=>errors.push(e.message.slice(0,180)));p.on('console',e=>{if(e.type()==='error'&&!e.text().includes('404'))errors.push(e.text().slice(0,160))});
 await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:t=>window.shared=t}}));
 await p.goto(url+(url.includes('?')?'&':'?')+'layout=original&view=-1.62,4.18,-.092,-.092#walk');
 await p.waitForSelector('#walkSound');await p.tap('#walkSound');
 const shot=async name=>{await p.waitForTimeout(150);await p.screenshot({path:'panorama/after/'+name+'.jpg',quality:94})};
 for(const layout of [0,1,2]){
  if(layout)await p.selectOption('#walkLayout',String(layout));
  await p.selectOption('#walkRoom','-3');await shot('start'+layout);
  const values=()=>p.evaluate(()=>[...document.querySelectorAll('#frontWindow input')].map(n=>Number(n.value)));
  const set=async(a,b)=>p.evaluate(([a,b])=>document.querySelectorAll('#frontWindow input').forEach((el,i)=>{el.value=i?b:a;el.dispatchEvent(new Event('input'))}),[a,b]);
  if(!(await p.isVisible('#windowSettings')))await p.tap('#windowToggle');
  await set(100,82);await shot('panel'+layout);await p.tap('#windowToggle');
  for(const [i,x] of [layout?258:226,421,600,494].entries()){
   await p.touchscreen.tap(x,330);await p.waitForTimeout(1950);
   console.log(layout,i,x,await values(),await p.getAttribute('#stage>canvas','title'));
   await shot('tap'+layout+'-'+i)
  }
  await p.tap('#windowToggle');await set(62,47);
  await p.tap('#walkShare');console.log(layout,'shared',await p.evaluate(()=>window.shared));
  await p.tap('#windowToggle')
 }
 console.log(errors)
 }finally{await b.close()}
})()
