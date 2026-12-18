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

 await p.click('#walkMusic');
 const average=async()=>{await p.waitForTimeout(1300);return p.evaluate(async()=>{
  let l=0,r=0;for(let i=0;i<15;i++){let [x,y]=capture();l+=x;r+=y;await new Promise(res=>setTimeout(res,65))}
  return [l/15,r/15]
 })};
 await pose(-1.4,6.48,0,-.12);
 const street=await average();
 for(let i=0;i<2;i++) await p.evaluate(i=>{let e=document.getElementById('windowRange'+i);e.value='0';e.dispatchEvent(new Event('input'))},i);
 const closed=await average();
 console.log({street,closed});
 await toggle('turntable');await pose(-1.4,5.87,0,0);
 const right=await average();await pose(-1.4,5.87,3.141,0);
 const left=await average();await pose(2.03,4.25,.1,0);
 const far=await average();
 console.log({right,left,far,errors});
 assert(right[1]>right[0]*1.45&&left[0]>left[1]*1.45&&sum(far)<sum(left)*.5&&sum(closed)<sum(street)*.6);
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
