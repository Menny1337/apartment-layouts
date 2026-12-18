from pathlib import Path
p=Path("sound-walk.js")
s=p.read_text().replace('feet.length=0;', 'outside=null;feet.length=0;')
s=s.replace('  for(const e of emitters.values())place(e)','  windowAmbience();\n  for(const e of emitters.values())place(e)')
s=s[:s.index(' function playFootstep')]+""" // Two offset foot contacts. Test the actual point of contact against each
 // layout's rugs, so the sound also changes when a single foot crosses an edge.
 function playFootstep(speed){
  if(!unlockCtx())return;
  const side=foot++%2,dx=(side?1:-1)*.096;
  const x=wx+dx*Math.cos(heading),y=wy-dx*Math.sin(heading);
  const soft=model.furn.some(([name,u,v,w,d,c,kind])=>
   (kind==='rug'||/\\b(rug|mat|carpet)\\b/i.test(name))&&Math.abs(x-u)<w*.5&&Math.abs(y-v)<d*.5);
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

 // Distant street wash behind the living room glass. The soft upper layer
 // is absorbed by the fabric and slats. No timers or per-frame audio sources.
 let outside=null;
 function windowAmbience(){
  const proximity=T.MathUtils.smoothstep(wy,2.6,6.55)*(wx<0?1:0);
  if(!outside){
   if(!proximity)return;
   const bus=spatial('street',-1.89,7.36,0);
   outside={low:makeNoiseLoop('bandpass',360,.78,.057,140,bus),
     air:makeNoiseLoop('bandpass',1680,.61,.088,570,bus),last:-1};
   for(const loop of [outside.low,outside.air])loop.attack=loop.release=.4
  }
  const {x:curtain,y:slats}=windowLight.value;
  const level=proximity*(.22+.78*slats)*(.64+.36*curtain);
  if(Math.abs(level-outside.last)<.002&&!!level===!!outside.last)return;
  outside.last=level;
  setLoopTarget(outside.low,.023*level);
  setLoopTarget(outside.air,.013*level*level)
 }

"""+s[s.index(' // ---- Ambient Loops'):]
s=s[:s.index('  if(on){',s.index(' function setVinyl'))]+"""  if(on&&unlockCtx()){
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

"""+s[s.index(' function playGasIgnite'):]
s=s.replace('vinylOn?.016:0','vinylOn?.007:0')
s=s.replace('    if(j%2===0)tone','    if(Math.random()<.68)noiseBurst(.011,"bandpass",1300+Math.random()*3200,.8,.011+.026*Math.random(),delay+beat*Math.random());\n    if(j%2===0)tone')
s=s.replace("if(vinylOn)musicBus.connect(emitters.get('turntable')?.filter||sfxBus);","""if(vinylOn){
   musicBus.channelCount=2;musicBus.channelCountMode='explicit';
   const split=ctx.createChannelSplitter(2);
   musicBus.connect(split);
   for(const [i,y] of [6.46,5.26].entries()){
    const feed=ctx.createGain();feed.gain.value=.66;
    split.connect(feed,i);feed.connect(spatial('speaker'+i,-.43,y,0))
   }
  }""").replace('nextBar=0;schedule();','nextBar=vinylOn?now()+.94:0;schedule();')
p.write_text(s)
