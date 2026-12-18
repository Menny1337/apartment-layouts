 // Park beyond the living-room window. Render only a short phrase at a
 // time, with independent pitch bends, breath and pauses between calls.
 let outside=null;
 const birds=[
  // onset, duration, start, bend and end frequencies, relative level
  [[0,.19,1820,2530,2210,.83],[.25,.135,2100,1840,1780,.62],[.43,.22,1640,2050,2490,1],[.73,.095,2850,2320,2070,.47],[.849,.084,2570,2110,1990,.32]],
  [[0,.089,3130,3860,2730,.53],[.148,.079,3060,3670,2670,.45],[.386,.157,2700,3390,2390,.57],[.586,.076,2660,3180,2300,.31]],
  [[0,.226,1430,1690,2090,.72],[.28,.134,1940,2290,1770,.86],[.46,.19,1730,2250,1460,.84],[.79,.12,1810,2090,1360,.52]],
  [[0,.12,2400,3090,2910,.71],[.16,.16,2700,2510,1780,.88],[.54,.065,2320,2970,2000,.53],[.62,.063,2290,2880,1940,.47],[.7,.073,2220,2790,1800,.38],[.79,.085,2120,2690,1670,.27]]
 ];
 function birdPhrase(notes){
  const rand=Math.random,rate=ctx.sampleRate,tempo=.88+.2*rand(),pitch=.91+.18*rand();
  const buffer=ctx.createBuffer(1,Math.ceil(1.14*rate),rate),samples=buffer.getChannelData(0);
  for(const [start,dur,a,b,c,level] of notes){
   const n=Math.floor(rate*tempo*dur),offset=Math.floor(rate*(tempo*start+.012*rand()));
   const tune=pitch*(.98+.04*rand()),vibrato=16+rand()*23;
   let phase=0,jitter=0;
   for(let i=0;i<n;i++){
    const u=i/n,v=1-u,t=i/rate;
    jitter=.962*jitter+2.4*(rand()-.5);
    const f=(a*v*v+2*b*u*v+c*u*u)*tune+jitter+vibrato*Math.sin(2*Math.PI*31*t)*u;
    phase+=2*Math.PI*f/rate;
    const envelope=Math.sin(Math.PI*u)**1.3*(1.25-.64*u);
    samples[i+offset]+=level*envelope*(Math.sin(phase)+.096*v*Math.sin(2*phase)+.018*(rand()-.5))
   }
  }
  return buffer
 }
 function nextCall(garden,delay){
  if(garden!==outside||!unlockCtx()||!garden.audible||!daylight.value)return;
  const n=(garden.lastBird+1+Math.floor(Math.random()*(birds.length-1)))%birds.length;
  garden.lastBird=n;
  const source=ctx.createBufferSource();
  source.buffer=birdPhrase(birds[n]);
  source.connect(garden.trees[n%2]);
  garden.call=source;
  source.onended=()=>{
   source.disconnect();
   if(garden.call!==source)return;
   garden.call=null;
   const reply=!garden.reply&&Math.random()<.24;
   garden.reply=reply;
   nextCall(garden,reply?.46+Math.random():(4.6+Math.random()*6.8)*(golden.value?1.6:1))
  };
  source.start(now()+delay)
 }
 function windowAmbience(){
  const proximity=wx<0?T.MathUtils.smoothstep(wy,2.6,6.55):0;
  if(!outside){
   if(!proximity)return;
   const y=model.openings[0][2]+.38;
   const trees=[-2.65,-1.19].map((x,i)=>{
    const gain=ctx.createGain();gain.gain.value=0;
    gain.connect(spatial('garden'+i,x,y,0));return gain
   });
   const leaves=makeNoiseLoop('bandpass',2820,.79,.073,380,spatial('leaves',-1.89,y,0));
   // Modulate the rustle itself to leave quiet gaps between breezes.
   const breeze=ctx.createOscillator(),depth=ctx.createGain();
   breeze.frequency.value=.119;depth.gain.value=.41;
   const movement=ctx.createGain();movement.gain.value=.58;
   breeze.connect(depth);depth.connect(movement.gain);breeze.start();
   leaves.filt.disconnect();leaves.filt.connect(movement);movement.connect(leaves.gain);
   leaves.attack=leaves.release=.32;
   outside={trees,leaves,last:-1,lastBird:Math.floor(Math.random()*birds.length)}
  }
  const {x:curtain,y:slats}=windowLight.value;
  const level=proximity*(.13+.87*slats)*(.56+.44*curtain);
  const g=outside;
  if(Math.abs(level-g.last)>.001||!!level!==!!g.last||g.light!==daylight.value){
   g.last=level;g.light=daylight.value;
   setLoopTarget(g.leaves,.009*level*(daylight.value?1:.48));
   for(const tree of g.trees)tree.gain.setTargetAtTime(.016*level*daylight.value,now(),.16)
  }
  const audible=proximity>.04&&daylight.value>0;
  if(!audible&&g.call){
   const end=g.call;g.call=null;end.stop(now()+.65)
  }
  g.audible=audible;
  if(audible&&!g.call)nextCall(g,1.15+Math.random()*.85)
 }
