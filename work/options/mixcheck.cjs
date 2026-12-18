const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('path');
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:1150,height:780},offline:true});p.setDefaultTimeout(9000);
 let errors=[];p.on('pageerror',e=>errors.push(e.message));
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,200))});
 await p.addInitScript(()=>{
  const real=AudioNode.prototype.connect;
  AudioNode.prototype.connect=function(dest,...args){
   if(dest===this.context.destination&&!window.capture){
    const c=this.context,split=c.createChannelSplitter(2);real.call(this,split);
    const a=[0,1].map(i=>{const m=c.createAnalyser();m.fftSize=4096;split.connect(m,i);return m});
    window.capture=()=>a.map(m=>{const data=new Float32Array(4096);m.getFloatTimeDomainData(data);return Math.sqrt(data.reduce((s,x)=>s+x*x,0)/4096)})
   }
   return real.call(this,dest,...args)
  }
 });
 await p.goto('file://'+path.resolve('testsite/Apartment.html'));await p.waitForFunction(()=>window.ready);
 await p.click('#walk');await p.keyboard.press('ArrowLeft');
 const meter=async(label,delay=650)=>{
  await p.waitForTimeout(delay);
  const v=await p.evaluate(()=>capture());console.log(label,v);return v
 };
 const sum=v=>v[0]+v[1];
 const toggle=id=>p.evaluate(id=>walkTest.interactives.find(it=>it.id===id).toggle(),id);
 const pose=(...v)=>p.evaluate(v=>walkTest.pose(...v),v);
 console.log('Audio',await p.evaluate(()=>walkTest.audio));assert(sum(await meter('piano'))>.0001);
 await p.click('#walkMusic');await pose(-1,-4.78,1.57,-.1);await toggle('faucet_kitchen_1');
 const a=await meter('right');
 await pose(-1,-4.78,-1.57,-.1);const c=await meter('left');
 await pose(2.5,4,0,-.1);const d=await meter('other room');
 assert(a[1]>a[0]*1.45&&c[0]>c[1]*1.45);assert(sum(d)<sum(a)*.35);
 await toggle('faucet_kitchen_1');
 await pose(-1,5.2,0,-.1);await toggle('turntable');assert(sum(await meter('vinyl'))>.0001);
 await p.click('#walkSound');assert(sum(await meter('mute',950))<.0001);await p.click('#walkSound');await toggle('turntable');
 for(const id of await p.evaluate(()=>walkTest.interactives.map(it=>it.id)))await toggle(id);
 await p.evaluate(()=>walkTest.doors.forEach(d=>d.toggle()));
 console.log('all',await p.evaluate(()=>walkTest.audio));await meter('combined');
 await p.click('#walkExit');assert(sum(await meter('exit',950))<.0001);
 console.log(errors);assert.equal(errors.length,0)
 }finally{await b.close()}
})()
