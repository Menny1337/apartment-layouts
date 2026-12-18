// Test-only tap on the compressor output, upstream of device volume.
window.testAudio={contexts:0,started:0,errors:[],levels:[],events:[]};
addEventListener('error',e=>testAudio.errors.push(String(e.message).slice(0,160)));
addEventListener('unhandledrejection',e=>testAudio.errors.push(String(e.reason).slice(0,160)));
const wire=AudioNode.prototype.connect;
AudioNode.prototype.connect=function(d,...a){
 if(d===this.context.destination){
 const c=this.context;
 testAudio.contexts++;
 const analyser=c.createAnalyser();analyser.fftSize=4096;wire.call(this,analyser);
 const wave=new Float32Array(analyser.fftSize);
 c.addEventListener('statechange',()=>testAudio.events.push(c.state));
 setInterval(()=>{
 analyser.getFloatTimeDomainData(wave);
 const rms=Math.sqrt(wave.reduce((s,x)=>s+x*x,0)/wave.length);
 testAudio.state=c.state;testAudio.time=c.currentTime;testAudio.levels.push(+rms.toFixed(6));
 if(testAudio.levels.length>12)testAudio.levels.shift();
 },100);
 }
 return wire.call(this,d,...a)
};
window.testStats=()=>({ ...testAudio, session:navigator.audioSession?.type, layout:document.getElementById('walkLayout')?.value, on:document.getElementById('walkSound')?.getAttribute('aria-pressed'),status:document.getElementById('walkSound')?.innerText, music:document.getElementById('walkMusic')?.getAttribute('aria-pressed')});

addEventListener('load',()=>{
 const label=document.createElement('div');label.style.cssText='position:fixed;top:42%;left:12px;right:12px;z-index:99999;pointer-events:none;background:#112b;white-space:pre-wrap;color:white;font:12px monospace';document.body.append(label);
 setInterval(()=>{
  const r=window.testStats();
  label.textContent=JSON.stringify([location.hash,window.ready,r.state,r.session,r.time,r.levels?.slice(-3),r.on,r.music,r.errors?.slice(0,2),r.events.slice(-4)]);
 },220)
})
