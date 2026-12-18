from pathlib import Path
p=Path('sound-walk.js')
s=Path('fidelity/sound-walk.js').read_text()
def part(a,b,repl):
 global s
 s=s[:s.index(a)]+repl+s[s.index(b,s.index(a)):]
part('   master.connect','   // Shared',"""   const limiter=ctx.createDynamicsCompressor();
   limiter.threshold.value=-14;limiter.ratio.value=5;limiter.knee.value=8;
   master.connect(limiter);limiter.connect(ctx.destination);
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
""")
s=s.replace('   return true\n  }catch','   listen();return true\n  }catch')
part(' function tone','  const t0=',""" const feet=[],emitters=new Map(),taps=new Map(),vents=new Map();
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
  if(!soundOn||!unlockCtx())return fn();
  const v=new T.Box3().setFromObject(item.meshes[0]).getCenter(new T.Vector3());
  const room=/bath|shower/.test(item.id)?6:item.id==='flush_wc'?9:item.id==='ac_bed'?7:/room2|fan/.test(item.id)?4:0;
  channel=spatial(item.id,v.x,-v.z,room);
  try{return fn()}finally{channel=null}
 }
 function listen(){
  if(!ctx||!activeWalk)return;
  if(previousRoom!==walkRoom){
   previousRoom=walkRoom;
   reverbIn.gain.setTargetAtTime([6,9].includes(walkRoom)?.38:[4,7,8].includes(walkRoom)?.11:.215,now(),.14)
  }
  for(const e of emitters.values())place(e)
 }
 function tone(freq,dur,type='sine',gain=.10,delay=0,toMusic=false,endFreq=0,useReverb=false){
  if(!soundOn||!unlockCtx())return;
""")
s=s.replace('g.connect(toMusic?musicBus:sfxBus);','g.connect(toMusic?musicBus:channel||sfxBus);').replace('  if(useReverb&&reverbIn)g.connect(reverbIn);','').replace('g.connect(sfxBus);','g.connect(channel||sfxBus);')
part('  const p=.88',' function stepDist',"""  const p=.89+Math.random()*.21;
  const soft=walkRoom===7||walkRoom===8||(walkRoom===0&&wx<-.97&&wy>2.1&&wy<4.95);
  channel=feet[foot++%2];
  tone((soft?104:143)*p,.122,'sine',soft?.023:.049,0,false,57*p);
  noiseBurst(.077,'bandpass',soft?480:1150,1.1,soft?.078:.147,0,350);
  noiseBurst(.132,'bandpass',(soft?730:1780)*p,.75,.057,.059,510);
  if(!soft)tone(312*p,.052,'sine',.014,.068,false,164*p);
  channel=null
 }

""")
s=s.replace('lfoDepth=0){','lfoDepth=0,bus=null){').replace('g.connect(channel||sfxBus);\n  src.start();','g.connect(bus||channel||sfxBus);\n  src.playbackRate.value=.87+.25*Math.random();src.start(0,Math.random());')
part('  if(waterCount>',' function setFan',"""  syncSources('faucet_',taps,waterCount,bus=>[
   [makeNoiseLoop('bandpass',1290,1.1,4.3,190,bus),.122],
   [makeNoiseLoop('lowpass',515,1.4,2.1,88,bus),.095],
   [makeNoiseLoop('highpass',3400,.8,7.7,430,bus),.035]])
 }
 function syncSources(prefix,bank,count,create){
  for(const it of walkInteractives)if(it.id.startsWith(prefix)){
   const on=count&&it.state;
   if(on&&!bank.has(it.id)&&ctx&&emitters.has(it.id))bank.set(it.id,create(emitters.get(it.id).filter));
   for(const [loop,g] of bank.get(it.id)||[])setLoopTarget(loop,on?g:0)
  }
  if(!count)for(const loops of bank.values())for(const [loop] of loops)setLoopTarget(loop,0)
 }

""")
part('  if(acCount>',' function setVinyl',"""  syncSources('ac_',vents,acCount,bus=>[[makeNoiseLoop('lowpass',610,.9,.14,82,bus),.071]])
 }

""")
part(' // ---- Cozy',' function refreshAll',Path('score.txt').read_text())
s=s.replace('  syncMusic()\n }\n\n function resetLoops','  syncMusic();listen()\n }\n\n function resetLoops')
s=s.replace('  clearInterval(musicTimer);musicTimer=0;musicMode=\'none\';','  syncMusic();')
s=s.replace('  unlock,enter,exit,','  at,listen,unlock,enter,exit,')
p.write_text(s)
for file,a,b in [('walk.js',' const id=locate(wx,wy);',' const id=locate(wx,wy);'),('interactives-walk.js',' item.toggle();',' walkAudio.at(item,()=>item.toggle());')]:
 p=Path(file)
 s=p.read_text().replace(a,b)
 if file=='walk.js' and 'walkAudio.listen();' not in s:s=s.replace(' for(const o of walkScene.children){',' walkAudio.listen();\n for(const o of walkScene.children){',1)
 p.write_text(s)

