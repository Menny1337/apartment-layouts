// Self-contained procedural Web Audio synthesizer for Walk-mode sound effects
// (switches, doors, Smart TV chimes, ceiling fan, running faucets, glass shower door,
// toilet lids, AC beeps/breeze, vinyl turntable & soft footsteps) + cozy walking background music.
const walkAudio=(()=>{
 let ctx=null,master=null,sfxBus=null,musicBus=null,reverbIn=null,noiseBuf=null;
 let soundOn=true,musicOn=new URLSearchParams(location.search).get('music')!=='off',activeWalk=false,startGestureUntil=0;
 let waterCount=0,fanSpeed=0,acCount=0,vinylOn=false,gasOn=false,microOn=false,showerOn=false,stepAccum=0;
 let fanLoop=null,vinylCrackle=null,gasLoop=null,microLoop=null,showerBodyLoop=null,showerSprayLoop=null;
 let musicTimer=0,musicMode='none',chordIdx=0,vinylStep=0;

 function ensureCtx(){
  if(ctx?.state==='closed'){
   ctx=master=sfxBus=musicBus=reverbIn=noiseBuf=null;
   fanLoop=vinylCrackle=gasLoop=microLoop=showerBodyLoop=showerSprayLoop=null;
   outside=ovenFan=null;feet.length=0;emitters.clear();taps.clear();vents.clear();previousRoom=-1;
   clearInterval(musicTimer);musicTimer=0;musicMode='none'
  }
  if(ctx)return true;
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)return false;
  try{
   ctx=new AC();
   ctx.addEventListener('statechange',stateChanged);
   master=ctx.createGain();
   master.gain.value=soundOn?.90:0;
   const limiter=ctx.createDynamicsCompressor();
   limiter.threshold.value=-14;limiter.ratio.value=5;limiter.knee.value=8;
   // Reserve headroom for simultaneous fittings. Move a little energy into
   // the range heard clearly through small built-in phone speakers.
   if(touch){
    const bass=ctx.createBiquadFilter(),presence=ctx.createBiquadFilter();
    bass.type='highpass';bass.frequency.value=67;bass.Q.value=.65;
    presence.type='peaking';presence.frequency.value=720;presence.gain.value=2.9;presence.Q.value=.68;
    master.connect(bass);bass.connect(presence);presence.connect(limiter)
   }else master.connect(limiter);
   limiter.connect(ctx.destination);
   sfxBus=ctx.createGain();sfxBus.gain.value=.81;sfxBus.connect(master);
   // Independent early wall arrivals and a short, diffuse stereo tail.
   const ir=ctx.createBuffer(2,Math.ceil(ctx.sampleRate*.78),ctx.sampleRate);
   for(let c=0;c<2;c++){
    const data=ir.getChannelData(c);
    let lp=0;
    for(let i=0;i<data.length;i++){
     const t=i/ctx.sampleRate;
     lp=.65*lp+.35*(Math.random()*2-1);
     if(t>.014)data[i]=lp*Math.exp(-9.4*t);
    }
    for(const d of [.009,.017,.027,.043,.061])data[Math.floor((d+Math.random()*.005)*ctx.sampleRate)]+=1.7*Math.exp(-16*d)
   }
   const chamber=ctx.createConvolver();chamber.buffer=ir;
   reverbIn=ctx.createGain();reverbIn.gain.value=.18;
   sfxBus.connect(reverbIn);reverbIn.connect(chamber);chamber.connect(master);
   for(let i=0;i<2;i++){
    const pan=ctx.createStereoPanner();pan.pan.value=i?.17:-.17;pan.connect(sfxBus);feet.push(pan)
   }
   // Shared 2-second pink-tilted noise buffer (reused across all SFX & ambient loops)
   const len=ctx.sampleRate*2;
   noiseBuf=ctx.createBuffer(1,len,ctx.sampleRate);
   const data=noiseBuf.getChannelData(0);
   let b0=0,b1=0,b2=0;
   for(let i=0;i<len;i++){
    const white=Math.random()*2-1;
    b0=.997*b0+white*.029;
    b1=.985*b1+white*.032;
    b2=.950*b2+white*.048;
    data[i]=(b0+b1+b2+white*.18)*.75
   }
   listen();return true
  }catch{
   ctx?.close().catch(()=>{});ctx=master=sfxBus=reverbIn=noiseBuf=null;outside=null;feet.length=0;
   return false
  }
 }

 // Audio is armed by a trusted gesture, never by following a URL. A blocked
 // or interrupted context must not be mistaken for the user's mute preference.
 const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
 let armed=false,live=false,priorSession=null,attempt=0,probe=0,problem=false;
 let lastTime=0,stallTimer=0;
 function session(enable){
  try{
   const a=navigator.audioSession;
   if(!a||!touch)return;
   if(enable){
    if(priorSession===null)priorSession=a.type;
    if(a.type!=='playback')a.type='playback'
   }else if(priorSession!==null){
    if(a.type==='playback')a.type=priorSession;
    priorSession=null
   }
  }catch{} // Browsers without Audio Session still support the Web Audio graph.
 }
 function wanted(){return activeWalk&&armed&&soundOn&&!document.hidden}
 function paint(){
  const audio=$('walkSound'),music=$('walkMusic');
  const playing=wanted()&&live&&ctx?.state==='running';
  const pending=!playing&&soundOn;
  const action=playing?'Mute sound':problem?'Retry sound':!soundOn?'Unmute sound':armed?'Resume sound':'Start sound';
  audio.setAttribute('aria-pressed',String(!!playing));
  audio.setAttribute('aria-label',action);audio.title=action;
  audio.dataset.audio=playing?'live':pending?'pending':'muted';
  audio.querySelector('span').textContent=pending?action:!soundOn?'Muted':'Sound on';
  music.setAttribute('aria-pressed',String(!!playing&&musicOn));
  music.title=playing&&musicOn?'Pause background music':'Play background music';
  music.setAttribute('aria-label',music.title);
  $('walkAudioNote').textContent=problem?'Audio paused. Tap Retry sound.':''
 }
 function unlockCtx(){return wanted()&&!!ctx&&ctx.state!=='closed'}
 function stopProbe(){
  clearTimeout(probe);clearInterval(stallTimer);attempt++;live=false
 }
 function verify(token,start,elapsed=0){
  if(token!==attempt||!wanted())return;
  if(ctx.state==='running'&&ctx.currentTime>start+.002){
   live=true;problem=false;paint();lastTime=ctx.currentTime;
   // A display lock can leave Safari reporting "running" on a frozen clock.
   clearInterval(stallTimer);
   stallTimer=setInterval(()=>{
    if(!wanted()||token!==attempt)return;
    if(ctx.currentTime===lastTime||ctx.state!=='running'){
     stopProbe();problem=true;paint()
    }
    lastTime=ctx.currentTime
   },1750);
   return
  }
  if(elapsed>=1800){problem=true;paint();return}
  probe=setTimeout(()=>verify(token,start,elapsed+100),100)
 }
 function stateChanged(){
  if(!wanted()||!ctx)return;
  if(ctx.state==='running'){
   if(!live){clearTimeout(probe);verify(attempt,ctx.currentTime)}
   return
  }
  live=false;paint()
 }
 function start(chime=false){
  if(!activeWalk||document.hidden)return;
  soundOn=true;armed=true;
  startGestureUntil=chime?performance.now()+900:0;
  session(true);
  if(!ensureCtx()){
   session(false);problem=true;paint();return
  }
  const wasStalled=problem&&ctx.state==='running';
  stopProbe();problem=false;
  const token=attempt;
  const fail=()=>{if(token===attempt&&wanted()){problem=true;live=false;paint()}};
  // Keep the resume call inside the actual click. Don't await a fetch,
  // render, animation frame or permissions query before starting the graph.
  try{
   if(wasStalled)ctx.suspend().catch(()=>{});
   if(ctx.state!=='running'||wasStalled)ctx.resume().catch(fail);
   const pulse=ctx.createBufferSource();
   pulse.buffer=ctx.createBuffer(1,64,ctx.sampleRate);pulse.connect(master);pulse.start();
   refreshAll();
   if(chime){
    tone(523.25,.32,'sine',.075);
    tone(783.99,.44,'sine',.050,.089)
   }
   paint();verify(token,ctx.currentTime)
  }catch{fail()}
 }
 function unlock(){
  if(!activeWalk||!soundOn||document.hidden)return false;
  if(!armed){
   if(touch)return false;
   start();return true
  }
  if(problem||ctx?.state==='interrupted'||ctx?.state==='suspended'||ctx?.state==='closed')start();
  return true
 }
 function pause(){
  stopProbe();problem=false;refreshAll();session(false);
  const token=attempt;
  if(ctx)setTimeout(()=>{
   if(token===attempt&&!wanted()&&ctx?.state==='running')ctx.suspend().catch(()=>{})
  },350);
  paint()
 }
 function resume(){
  if(!wanted()||live&&ctx?.state==='running')return;
  start()
 }

 function now(){return ctx?ctx.currentTime:0}

 const feet=[],emitters=new Map(),taps=new Map(),vents=new Map();
 let channel=null,foot=0,previousRoom=-1;
 const portals={4:'Room 2 door',6:'Bathroom door',7:'Bedroom door',8:'Walk-in closet',9:'Separate WC door'};
 function place(e){
  const dx=e.x-wx,dy=e.y-wy,d=Math.hypot(dx,dy),t=now();
  const room=walkRoom;
  const barriers=id=>id===8?[7,8]:portals[id]?[id]:[];
  const a=barriers(room),b=barriers(e.room);
  let occlusion=0;
  for(const i of [...a,...b])if(!a.includes(i)||!b.includes(i)){
   const door=walkDoors.find(o=>i===8?o.type==='slide':o.label===portals[i]);
   occlusion+=.42+.58*(1-(door?.open??1))
  }
  const pan=(dx*Math.cos(heading)-dy*Math.sin(heading))/Math.max(.62,d);
  const params=[.88*pan,Math.pow(.23,occlusion)/Math.sqrt(1+.48*Math.max(0,d-.76)**2),Math.max(480,17400*Math.exp(-.13*d-2.76*occlusion))];
  [e.pan.pan,e.level.gain,e.filter.frequency].forEach((param,i)=>{
   if(e.last[i]===undefined)param.value=params[i];
   else if(Math.abs(e.last[i]-params[i])>1e-5)param.setTargetAtTime(params[i],t,.055);
   e.last[i]=params[i]
  })
 }
 function spatial(id,x,y,room){
  if(!ctx)return null;
  let e=emitters.get(id);
  if(!e){
   const filter=ctx.createBiquadFilter(),level=ctx.createGain(),pan=ctx.createStereoPanner();
   filter.Q.value=-.7;filter.connect(level);level.connect(pan);pan.connect(sfxBus);
   e={filter,level,pan,last:[]};emitters.set(id,e)
  }
  if(x!==undefined){e.x=x;e.y=y;e.room=room??locate(x,y)}
  place(e);return e.filter
 }
 function at(item,fn){
  if(!unlockCtx())return fn();
  channel=sourceFor(item);
  try{return fn()}finally{channel=null}
 }
 function sourceFor(item){
  const v=new T.Box3().setFromObject(item.meshes[0]).getCenter(new T.Vector3());
  const room=item.block?5:/bath|shower/.test(item.id)?6:/_wc$/.test(item.id)?9:item.id==='ac_bed'?7:/room2|fan/.test(item.id)?4:item.id==='kitchen_blind'?3:/kitchen|espresso|microwave|oven|hob/.test(item.id)?2:0;
  return spatial(item.id,v.x,-v.z,room);
 }
 function listen(){
  if(!unlockCtx())return;
  if(previousRoom!==walkRoom){
   previousRoom=walkRoom;
   reverbIn.gain.setTargetAtTime([6,9].includes(walkRoom)?.38:[4,7,8].includes(walkRoom)?.11:.215,now(),.14)
  }
  windowAmbience();
  for(const e of emitters.values())place(e)
 }
 function tone(freq,dur,type='sine',gain=.10,delay=0,toMusic=false,endFreq=0,useReverb=false){
  if(!unlockCtx())return;
  const t0=now()+delay;
  const osc=ctx.createOscillator(),g=ctx.createGain();
  osc.type=type;
  osc.frequency.setValueAtTime(freq,t0);
  if(endFreq>0)osc.frequency.exponentialRampToValueAtTime(endFreq,t0+dur);
  g.gain.setValueAtTime(.0001,t0);
  g.gain.linearRampToValueAtTime(gain,t0+Math.min(.014,dur*.25));
  g.gain.exponentialRampToValueAtTime(.0001,t0+dur);
  osc.connect(g);
  g.connect(toMusic?musicBus:channel||sfxBus);

  osc.start(t0);osc.stop(t0+dur+.02)
 }

 function noiseBurst(dur,filterType,freq,q,gain=.12,delay=0,endFreq=0){
  if(!soundOn||!unlockCtx()||!noiseBuf)return;
  const t0=now()+delay;
  const src=ctx.createBufferSource();
  src.buffer=noiseBuf;src.loop=true;
  src.playbackRate.value=.92+Math.random()*.16;
  const filt=ctx.createBiquadFilter();
  filt.type=filterType;filt.frequency.setValueAtTime(freq,t0);filt.Q.value=q;
  if(endFreq>0)filt.frequency.exponentialRampToValueAtTime(endFreq,t0+dur);
  const g=ctx.createGain();
  g.gain.setValueAtTime(.0001,t0);
  g.gain.linearRampToValueAtTime(gain,t0+Math.min(.012,dur*.2));
  g.gain.exponentialRampToValueAtTime(.0001,t0+dur);
  src.connect(filt);filt.connect(g);g.connect(channel||sfxBus);
  src.start(t0,Math.random()*1.2);src.stop(t0+dur+.02)
 }

 // ---- One-shot SFX ----
 function playSwitch(on){
  noiseBurst(.020,'bandpass',on?2350:1750,3.2,.14);
  tone(on?210:250,.040,'triangle',.09,0,false,on?320:145)
 }

 function playDoor(open,isSlide){
  if(isSlide){
   noiseBurst(.26,'bandpass',open?460:640,1.6,.075,0,open?720:380);
   noiseBurst(.19,'bandpass',990,1.2,.033,.12,410);
   return
  }
  if(open){
   noiseBurst(.034,'bandpass',2150,1.35,.13);
   noiseBurst(.053,'bandpass',830,1,.089,.032,430);
   tone(740,.053,'sine',.016,.029,false,514)
  }
  noiseBurst(.39,'bandpass',open?320:420,1.1,.067,.02,open?520:210)
 }
 function doorContact(slide){
  // Trigger on frame contact. Reversing a door before it shuts cancels the hit.
  noiseBurst(.074,'bandpass',slide?650:430,1,.17,0,185);
  tone(slide?131:101,.166,'sine',slide?.049:.089,0,false,63);
  noiseBurst(.033,'bandpass',slide?1120:2160,1.8,.093,.018);
  if(!slide)noiseBurst(.055,'bandpass',915,1.25,.08,.045,532)
 }

 function playShowerDoor(open){
  noiseBurst(.020,'highpass',2400,2.0,.065);
  tone(2200,.045,'sine',.022);
  noiseBurst(.18,'bandpass',open?680:520,1.8,.040,.02);
  if(!open)tone(138,.075,'triangle',.095,.20,false,84)
 }

 function playWindow(index,open,short=false){
  if(index){
   noiseBurst(.31,'bandpass',670,1.25,.042,.01,960);
   if(!short){
    for(let i=0;i<6;i++)noiseBurst(.052,'bandpass',1300+80*i,1.8,.026,.09+i*.109);
    tone(open?183:144,.082,'triangle',.07,.88,false,87)
   }
  }else{
   noiseBurst(short?.25:.76,'bandpass',1240,.75,.055,.03,480);
   if(!short)for(let i=0;i<11;i++)noiseBurst(.047,'bandpass',2580-i*63,1.3,.018,.05+i*.082)
  }
 }
 function playShade(open){
  noiseBurst(.72,'bandpass',open?670:510,1.3,.048,.03,open?1030:410);
  for(let i=0;i<13;i++)noiseBurst(.025,'bandpass',1750+(i%3)*145,3,.026,.03+.055*i);
  tone(137,.067,'triangle',.048,.768,false,89)
 }

 function playToiletLid(open){
  noiseBurst(.025,'bandpass',open?920:640,2.0,.07);
  tone(open?250:175,.075,'triangle',.11,.02,false,open?310:110)
 }

 function playTv(mode){
  if(mode===1){
   [523.25,659.25,783.99,1174.66].forEach((f,i)=>tone(f,.55,'sine',.048,i*.06,false,0,true))
  }else if(mode===2){
   tone(587.33,.40,'sine',.042,0,false,0,true);
   tone(880.00,.48,'sine',.038,.07,false,0,true)
  }else{
   tone(783.99,.22,'sine',.040,0,false,0,true);
   tone(523.25,.35,'sine',.045,.07,false,0,true)
  }
 }

 function playAcBeep(on){
  if(on){
   tone(2460,.085,'sine',.055)
  }else{
   tone(2460,.065,'sine',.050,0);
   tone(1950,.095,'sine',.048,.075)
  }
 }

 function playTap(on){
  noiseBurst(.022,'bandpass',on?1950:1550,2.6,.09);
  tone(on?1150:920,.035,'triangle',.035)
 }

 // Two offset foot contacts. Test the actual point of contact against each
 // layout's rugs, so the sound also changes when a single foot crosses an edge.
 function playFootstep(speed){
  if(!unlockCtx())return;
  const side=foot++%2,dx=(side?1:-1)*.096;
  const x=wx+dx*Math.cos(heading),y=wy-dx*Math.sin(heading);
  const soft=model.furn.some(([name,u,v,w,d,c,kind])=>
   (kind==='rug'||/\b(rug|mat|carpet)\b/i.test(name))&&Math.abs(x-u)<w*.5&&Math.abs(y-v)<d*.5);
  const force=Math.min(1.32,.45+.4*speed)*(.91+.19*Math.random());
  const p=(side?.96:1.035)*(.94+Math.random()*.12);
  const roll=Math.max(.046,.112-.024*speed)+.014*Math.random();
  channel=feet[side];
  // Damped heel impact, compression of the sole, then a toe brush.
  tone(132*p,.145,'sine',(soft?.024:.048)*force,0,false,58*p);
  noiseBurst(.114,'bandpass',440*p,.83,(soft?.07:.137)*force,.002,187);
  if(!soft){
   noiseBurst(.047,'bandpass',2250*p,1.18,.097*force,0,930);
   tone(289*p,.064,'sine',.016*force,.006,false,230*p);
   noiseBurst(.067,'bandpass',1290*p,1.25,.091*force,roll,540);
  }
  noiseBurst(.129,'bandpass',(soft?760:2850)*p,.81,(soft?.086:.053)*force,roll+.012,soft?430:1060);
  channel=null
 }
 function stepDist(dist,dt){
  if(!(dist>0&&dt>0))return;
  const speed=dist/dt;
  stepAccum+=dist/(.536+.103*Math.min(2.55,speed));
  if(stepAccum>=1){stepAccum%=1;playFootstep(speed)}
 }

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
 function leafRustle(bus){
  const rate=16000,buffer=ctx.createBuffer(1,rate*13,rate),data=buffer.getChannelData(0);
  const rand=Math.random;
  for(let i=0;i<data.length;i++)data[i]=.034*(rand()-.5);
  for(let j=0;j<21;j++){
   const center=rand()*data.length,strength=.025+.061*rand();
   for(let k=0;k<19;k++){
    const offset=Math.floor(center+rate*(rand()+rand())*.48);
    const duration=Math.floor(rate*(.017+.21*rand()**2));
    const amp=strength*(.3+.7*rand());
    for(let i=0;i<duration;i++){
     const u=i/duration;
     data[(offset+i)%data.length]+=amp*6.75*u*(1-u)**2*(rand()-.5)
    }
   }
  }
  const src=ctx.createBufferSource(),filt=ctx.createBiquadFilter(),gain=ctx.createGain();
  src.buffer=buffer;src.loop=true;gain.gain.value=0;
  filt.type='bandpass';filt.frequency.value=2720;filt.Q.value=.78;
  src.connect(filt);filt.connect(gain);gain.connect(bus);// Keep a 20 Hz energy envelope of the actual leaf track. The visual
  // breeze follows this before distance, glass and curtains attenuate it.
  const energy=new Float32Array(260);
  for(let i=0;i<data.length;i++)energy[Math.floor(i/800)]+=data[i]*data[i]/800;
  const start=now(),offset=rand()*buffer.duration;
  src.start(start,offset);
  function gust(){
   const frame=(now()-start+offset)*20;
   const at=i=>energy[(Math.floor(frame)+i+energy.length)%energy.length];
   let sum=0;
   for(let i=-4;i<=4;i++)sum+=(5-Math.abs(i))*T.MathUtils.lerp(at(i),at(i+1),frame%1);
   return T.MathUtils.smoothstep(Math.sqrt(sum/25),.010,.045)
  }
  return {src,gain,attack:.32,release:.32,gust}
 }
 function windowAmbience(){
  const proximity=wx<0?T.MathUtils.smoothstep(wy,2.25,5.85):0;
  if(!outside){
   if(!proximity)return;
   const y=model.openings[0][2]+.38;
   const trees=[-2.65,-1.19].map((x,i)=>{
    const gain=ctx.createGain();gain.gain.value=0;
    gain.connect(spatial('garden'+i,x,y,0));return gain
   });
   // Overlap small clusters of leaf movement, leaving space between them.
   const leaves=leafRustle(spatial('leaves',-1.89,y,0));
   outside={trees,leaves,last:-1,lastBird:Math.floor(Math.random()*birds.length)}
  }
  const {x:curtain,y:slats}=windowLight.value;
  const level=proximity*(.13+.87*slats)*(.56+.44*curtain);
  const g=outside;
  if(Math.abs(level-g.last)>.001||!!level!==!!g.last||g.light!==daylight.value){
   g.last=level;g.light=daylight.value;
   setLoopTarget(g.leaves,.019*level*(daylight.value?1:.48));
   for(const tree of g.trees)tree.gain.setTargetAtTime(.016*level*daylight.value,now(),.16)
  }
  const audible=proximity>.04&&daylight.value>0;
  if(!audible&&g.call){
   const end=g.call;g.call=null;end.stop(now()+.65)
  }
  g.audible=audible;
  if(audible&&!g.call)nextCall(g,1.15+Math.random()*.85)
 }
 // ---- Ambient Loops ----
 function makeNoiseLoop(filterType,freq,q,lfoFreq=0,lfoDepth=0,bus=null){
  if(!unlockCtx()||!noiseBuf)return null;
  const src=ctx.createBufferSource();
  src.buffer=noiseBuf;src.loop=true;
  const filt=ctx.createBiquadFilter();
  filt.type=filterType;filt.frequency.value=freq;filt.Q.value=q;
  const g=ctx.createGain();g.gain.value=0;
  let lfo=null;
  if(lfoFreq>0){
   lfo=ctx.createOscillator();
   lfo.frequency.value=lfoFreq;
   const lg=ctx.createGain();lg.gain.value=lfoDepth;
   lfo.connect(lg);lg.connect(filt.frequency);
   lfo.start()
  }
  src.connect(filt);filt.connect(g);g.connect(bus||channel||sfxBus);
  src.playbackRate.value=.87+.25*Math.random();src.start(0,Math.random());
  return {src,filt,gain:g,lfo}
 }

 function setLoopTarget(loop,targetGain,freq=0){
  if(!loop||!ctx)return;
  const t=now();
  const level=wanted()?targetGain:0;
  loop.gain.gain.setTargetAtTime(level,t,level?(loop.attack??.14):(loop.release??.14));
  if(freq>0)loop.filt.frequency.setTargetAtTime(freq,t,.18)
 }

 function setWater(count){
  waterCount=Math.max(0,count);
  syncSources('faucet_',taps,waterCount,bus=>[
   [makeNoiseLoop('bandpass',1290,1.1,4.3,190,bus),.122],
   [makeNoiseLoop('lowpass',515,1.4,2.1,88,bus),.095],
   [makeNoiseLoop('highpass',3400,.8,7.7,430,bus),.035]])
 }
 function syncSources(prefix,bank,count,create){
  for(const it of walkInteractives)if(it.id.startsWith(prefix)){
   const on=count&&it.state;
   if(on&&!bank.has(it.id)&&unlockCtx()&&emitters.has(it.id))bank.set(it.id,create(emitters.get(it.id).filter));
   for(const [loop,g] of bank.get(it.id)||[])setLoopTarget(loop,on?g:0)
  }
  if(!count)for(const loops of bank.values())for(const [loop] of loops)setLoopTarget(loop,0)
 }

 function setFan(speedLevel){
  fanSpeed=speedLevel;
  if(fanSpeed>0&&!fanLoop)fanLoop=makeNoiseLoop('lowpass',220,1.4,3.4,45);
  if(fanLoop&&fanLoop.lfo&&ctx)fanLoop.lfo.frequency.setTargetAtTime(fanSpeed===2?6.8:3.4,now(),.2);
  setLoopTarget(fanLoop,fanSpeed===0?0:fanSpeed===1?.042:.082,fanSpeed===2?340:220)
 }

 function setAc(count){
  acCount=Math.max(0,count);
  // A slow blower swell follows the servo. The quieter air band survives
  // on small speakers and shares the indoor unit's directional attenuation.
  syncSources('ac_',vents,acCount,bus=>{
   const flow=makeNoiseLoop('lowpass',525,.75,.14,58,bus);
   const grille=makeNoiseLoop('bandpass',1440,.8,.22,84,bus);
   if(flow){flow.attack=.44;flow.release=.31}
   if(grille){grille.attack=.53;grille.release=.23}
   return [[flow,.071],[grille,.014]]
  })
 }

 function setVinyl(on){
  vinylOn=!!on;
  if(vinylOn&&!vinylCrackle)vinylCrackle=makeNoiseLoop('highpass',2800,1.6);
  if(on&&unlockCtx()){
   noiseBurst(.64,'bandpass',160,2,.065,.012,395);
   tone(85,.49,'sine',.014,.022,false,124)
  }
  setLoopTarget(vinylCrackle,vinylOn?.007:0);
  syncMusic();
  if(on&&musicBus){
   // Cue noise travels through the speakers and fades with the record
   // if playback is stopped before the stylus has reached the groove.
   const save=channel;channel=musicBus;
   tone(138,.128,'sine',.073,.785,false,61);
   noiseBurst(.043,'bandpass',1800,.89,.14,.793,509);
   noiseBurst(.017,'highpass',2540,.67,.052,.861);
   channel=save;
   nextBar=now()+.94
  }
 }

 function playGasIgnite(on){
  if(!on){playSwitch(false);return}
  for(const d of [0,.09,.18]){
   noiseBurst(.018,'bandpass',3200,4.5,.13,d);
   tone(4200,.015,'square',.018,d)
  }
  noiseBurst(.24,'lowpass',160,.9,.16,.24,560)
 }

 function setGas(on){
  gasOn=!!on;
  if(gasOn&&!gasLoop)gasLoop=makeNoiseLoop('bandpass',1350,1.4);
  setLoopTarget(gasLoop,gasOn?.028:0)
 }

 let ovenFan=null;
 function setOven(on){
  if(on&&!ovenFan&&unlockCtx()){
   ovenFan=makeNoiseLoop('bandpass',430,1,.67,18,spatial('oven',-1.64,-4.815,2));
   ovenFan.attack=.43;ovenFan.release=.57
  }
  setLoopTarget(ovenFan,on?.058:0)
 }
 function playApplianceBeep(on){
  tone(on?1850:1350,.08,'sine',.055)
 }

 function playMicrowaveDing(){
  noiseBurst(.021,'highpass',2350,1,.054);
  for(const [f,d,a] of [[1433,1.1,.044],[1440,.81,.021],[2984,.6,.016],[4330,.29,.008]])tone(f,d,'sine',a)
 }

 function setMicrowave(on){
  microOn=!!on;
  if(microOn&&!microLoop&&unlockCtx()){
   const osc=ctx.createOscillator(),tri=ctx.createOscillator();
   osc.type='sine';osc.frequency.value=100;
   tri.type='triangle';tri.frequency.value=200;
   const filt=ctx.createBiquadFilter();filt.type='lowpass';filt.frequency.value=320;
   const g=ctx.createGain();g.gain.value=0;
   osc.connect(filt);tri.connect(filt);filt.connect(g);g.connect(channel||sfxBus);
   osc.start();tri.start();
   microLoop={osc,tri,filt,gain:g}
  }
  setLoopTarget(microLoop,microOn?.022:0)
 }

 function setShower(on){
  showerOn=!!on;
  if(showerOn&&!showerBodyLoop&&unlockCtx()){
   showerBodyLoop=makeNoiseLoop('bandpass',760,.9,3.2,120);
   showerSprayLoop=makeNoiseLoop('highpass',2200,1.1,5.1,260)
  }
  setLoopTarget(showerBodyLoop,showerOn?.085:0);
  setLoopTarget(showerSprayLoop,showerOn?.052:0)
 }

 function playFlush(){
  noiseBurst(1.65,'bandpass',460,1.1,.16,0,1280);
  noiseBurst(1.40,'lowpass',240,1.0,.14,.85,110);
  tone(175,1.4,'sine',.06,.15,false,85);
  noiseBurst(1.45,'highpass',2600,1.2,.048,1.55,1400)
 }

 function playComputer(on){
  if(on){
   tone(392.00,.32,'sine',.042,0,false,0,true);
   tone(587.33,.36,'sine',.040,.06,false,0,true);
   tone(880.00,.48,'sine',.038,.12,false,0,true)
  }else{
   tone(587.33,.22,'sine',.038,0,false,0,true);
   tone(392.00,.30,'sine',.040,.07,false,0,true)
  }
 }

 function playEspresso(){
  playSwitch(true);
  tone(62,3.8,'sawtooth',.020,.15);
  noiseBurst(3.4,'bandpass',920,1.8,.055,.20,1350);
  noiseBurst(.65,'highpass',2800,1.4,.075,3.7,1800)
 }

 // Eight bars, with space between phrases. Schedule against the audio clock so
 // WebGL frame times don't affect the groove.
 const harmony=[
  [38,53,57,60,64,69,72],[43,53,57,59,64,67,71],
  [36,52,55,59,62,67,64],[41,52,55,57,60,64,67],
  [38,53,57,60,64,65,69],[40,52,55,59,62,67,71],
  [33,52,55,59,60,64,67],[45,55,58,61,64,67,64]
 ];
 let nextBar=0;
 function key(note,t,d,strength,pan){
  const f=440*2**((note-69)/12);
  const p=ctx.createStereoPanner();p.pan.value=pan;p.connect(musicBus);
  for(const [ratio,weight,decay] of [[1,1,1],[2.002,.25,.47],[3.012,.081,.19]]){
   const osc=ctx.createOscillator(),g=ctx.createGain(),end=t+d*decay;
   osc.frequency.value=f*ratio;
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(strength*weight,t+.012);
   g.gain.exponentialRampToValueAtTime(strength*weight*.31,t+.25*d*decay);
   g.gain.exponentialRampToValueAtTime(.00001,end);
   osc.connect(g);g.connect(p);osc.start(t);osc.stop(end+.01)
  }
 }
 function schedule(){
  if(!wanted()||ctx?.state!=='running')return;
  const vinyl=musicMode==='vinyl',beat=vinyl?.67:.98;
  if(nextBar>now()+.28)return;
  const t=Math.max(nextBar,now()+.043),i=vinyl?vinylStep++:chordIdx++,ch=harmony[(i+(vinyl?2:0))%8];
  nextBar=t+beat*4;
  key(ch[0],t,beat*3.9,.033,0);
  for(let j=1;j<=4;j++)key(ch[j],t+beat*(vinyl?.58+j*.021:j*.093),beat*(vinyl?2.4:4.6),.013+Math.random()*.004,(j-2.5)*.22);
  if(i%4!==3)key(ch[5],t+beat*1.58,beat*3,.014,.23);
  if(i%2===0)key(ch[6],t+beat*2.74,beat*2.6,.012,-.24);
  if(vinyl){
   key(ch[0]+7,t+beat*2.56,beat*1.48,.028,0);
   const save=channel;channel=musicBus;
   for(let j=0;j<4;j++){
    const delay=t-now()+beat*j;
    if(Math.random()<.68)noiseBurst(.011,"bandpass",1300+Math.random()*3200,.8,.011+.026*Math.random(),delay+beat*Math.random());
    if(j%2===0)tone(113,.21,'sine',.06,delay,false,49);
    else noiseBurst(.18,'bandpass',1810,1,.096,delay,680);
    noiseBurst(.088,'highpass',5700,.91,.028,delay+beat*.6)
   }
   channel=save
  }
 }
 let meters=[];
 function readLevels(levels,dt,playing){
  for(let i=0;i<2;i++){
   const meter=meters[i];
   let power=0;
   if(playing&&meter&&wanted()&&ctx.state==='running'){
    const {tap,data}=meter;tap.getFloatTimeDomainData(data);
    for(const value of data)power+=value*value;
    power=Math.max(0,Math.min(1,1+.10*Math.log10(Math.max(1e-12,power/data.length))))
   }
   const last=levels.getComponent(i);
   levels.setComponent(i,T.MathUtils.damp(last,power,power>last?32:5,dt))
  }
 }
 function syncMusic(){
  const want=!unlockCtx()?'none':vinylOn?'vinyl':musicOn?'walk':'none';
  if(want===musicMode&&(want==='none'||musicTimer))return;
  clearInterval(musicTimer);musicTimer=0;
  if(musicBus){
   const old=musicBus;old.gain.setTargetAtTime(0,now(),.043);
   setTimeout(()=>old.disconnect(),390);musicBus=null
  }
  meters=[];
  musicMode=want;
  if(want==='none'||!unlockCtx())return;
  musicBus=ctx.createGain();
  if(vinylOn){
   musicBus.channelCount=2;musicBus.channelCountMode='explicit';
   const split=ctx.createChannelSplitter(2);
   musicBus.connect(split);
   for(const [i,y] of [6.46,5.26].entries()){
    const feed=ctx.createGain();feed.gain.value=.66;
    const tap=ctx.createAnalyser();tap.fftSize=512;
    meters.push({tap,data:new Float32Array(tap.fftSize)});
    split.connect(feed,i);feed.connect(tap);tap.connect(spatial('speaker'+i,-.43,y,0))
   }
  }
  else {musicBus.gain.value=touch?1.04:.66;musicBus.connect(master);musicBus.connect(reverbIn)}
  nextBar=vinylOn?now()+.94:0;schedule();musicTimer=setInterval(schedule,115)
 }

 function refreshAll(){
  if(master&&ctx)master.gain.setTargetAtTime(wanted()?(touch?1.18:.90):0,now(),.035);
  // Interactions can happen before sound is enabled. Restore emitters in
  // their actual positions when returning to an already-running appliance.
  if(unlockCtx()){
   for(const item of walkInteractives){
    if(!item.state||!item.meshes?.[0])continue;
    channel=sourceFor(item);
    try{
     if(item.id==='fan')setFan(fanSpeed);
     if(item.id==='hob')setGas(gasOn);
     if(item.id==='oven')setOven(true);
     if(item.id==='microwave')setMicrowave(microOn);
     if(item.id==='shower_rain')setShower(showerOn);
     if(item.id==='turntable'&&vinylOn&&!vinylCrackle)vinylCrackle=makeNoiseLoop('highpass',2800,1.6)
    }finally{channel=null}
   }
  }
  setWater(waterCount);setFan(fanSpeed);setAc(acCount);
  setGas(gasOn);setMicrowave(microOn);setShower(showerOn);
  setLoopTarget(vinylCrackle,vinylOn?.007:0);
  syncMusic();listen()
 }

 function resetLoops(){
  waterCount=0;fanSpeed=0;acCount=0;vinylOn=false;gasOn=false;microOn=false;showerOn=false;stepAccum=0;
  setOven(false);setWater(0);setFan(0);setAc(0);setVinyl(false);setGas(false);setMicrowave(false);setShower(false)
 }


 function enter(directLink=false){
  activeWalk=true;
  if(soundOn&&(armed||!directLink&&!touch))start();
  else paint()
 }
 function exit(){
  activeWalk=false;resetLoops();pause()
 }
 // A fast second tap during Safari's audio clock probe is a deliberate
 // control change. Don't play the start chime again or undo a music pause.
 function needsUnlock(){
  if(!wanted()||!ctx||problem||ctx.state==='closed'||ctx.state==='interrupted')return true;
  return (!live||ctx.state!=='running')&&performance.now()>=startGestureUntil
 }
 function toggleSound(){
  if(needsUnlock()){start(true);return}
  soundOn=false;pause()
 }
 function toggleMusic(){
  if(needsUnlock()){musicOn=true;start(true);return}
  musicOn=!musicOn;playSwitch(musicOn);syncMusic();paint()
 }
 document.addEventListener('visibilitychange',()=>{if(activeWalk)document.hidden?pause():resume()});
 window.addEventListener('pagehide',()=>{if(activeWalk)pause()});
 window.addEventListener('pageshow',resume);
 window.addEventListener('focus',()=>{if(problem&&wanted())resume()});
 // Treat touchend as a recovery gesture after returning from an interruption.
 document.addEventListener('touchend',e=>{
  if(!armed||!wanted()||live||e.target.closest?.('#walkSound,#walkMusic,#walkExit'))return;
  resume()
 },{capture:true,passive:true});
 return {
  gardenGust:()=>outside&&unlockCtx()&&ctx.state==='running'?outside.leaves.gust():null,
  at,listen,unlock,enter,exit,resetLoops,stepDist,readLevels,
  playSwitch,playDoor,doorContact,playShowerDoor,playWindow,playShade,playToiletLid,playTv,playAcBeep,playTap,
  playGasIgnite,setGas,setOven,playApplianceBeep,playMicrowaveDing,setMicrowave,setShower,playFlush,playComputer,playEspresso,
  setWater,setFan,setAc,setVinyl,toggleSound,toggleMusic,
  info:()=>({armed,live,problem,soundOn,musicOn,activeWalk,musicMode,chordIdx,waterCount,fanSpeed,acCount,vinylOn,gasOn,microOn,showerOn,ctxState:ctx?ctx.state:'idle'})
 }
})();
