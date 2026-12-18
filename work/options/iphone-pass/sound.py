from pathlib import Path
def orig(n):return Path("iphone-pass/start",n).read_text()
s=orig("sound-walk.js")
s=s[:s.index(" function unlockCtx()")]+Path("iphone-pass/engine.part").read_text()+s[s.index(" function now()"):]
s=s.replace("ctx=new AC();","""ctx=new AC();
   ctx.addEventListener('statechange',stateChanged);""")
s=s.replace('  }catch{return false}',"""  }catch{
   ctx?.close().catch(()=>{});ctx=master=sfxBus=reverbIn=noiseBuf=null;feet.length=0;
   return false
  }""",1)
s=s.replace('if(!soundOn||!activeWalk||document.hidden||!unlockCtx())return;', 'if(!unlockCtx())return;')
s=s.replace('  if(!unlockCtx())return fn();','  if(!unlockCtx())return fn();')
s=s.replace("const want=(!activeWalk||!soundOn||document.hidden)?", "const want=!unlockCtx()?")
s=s.replace("  if(!activeWalk||!soundOn||document.hidden||ctx.state!=='running')return;", "  if(!wanted()||ctx?.state!=='running')return;")
s=s.replace("  if(!ctx||!activeWalk)return;", "  if(!unlockCtx())return;")
s=s.replace("if(!loop||!ctx)return;", "if(!loop||!ctx)return;")
s=s.replace("if(on&&!bank.has(it.id)&&ctx&&emitters.has(it.id))", "if(on&&!bank.has(it.id)&&unlockCtx()&&emitters.has(it.id))")
s=s.replace("  if(!unlockCtx())return fn();\n  const v=", "  if(!unlockCtx())return fn();\n  channel=sourceFor(item);\n  try{return fn()}finally{channel=null}\n }\n function sourceFor(item){\n  const v=")
s=s.replace("  channel=spatial(item.id,v.x,-v.z,room);\n  try{return fn()}finally{channel=null}", "  return spatial(item.id,v.x,-v.z,room);")
s=s.replace('  if(!unlockCtx()||!noiseBuf)return null;', '  if(!unlockCtx()||!noiseBuf)return null;')
s=s.replace('  if(showerOn&&!showerBodyLoop){','  if(showerOn&&!showerBodyLoop&&unlockCtx()){')
s=s.replace('  if(microOn&&!microLoop&&unlockCtx()){','  if(microOn&&!microLoop&&unlockCtx()){')
s=s.replace('  if(vinylOn&&!vinylCrackle)vinylCrackle=makeNoiseLoop(\'highpass\',2800,1.6);','''  if(vinylOn&&!vinylCrackle)vinylCrackle=makeNoiseLoop('highpass',2800,1.6);''')
s=s.replace('soundOn&&activeWalk&&!document.hidden','wanted()')
s=s.replace('  if(master&&ctx)master.gain.setTargetAtTime((wanted())?.90:0,now(),.08);',"""  if(master&&ctx)master.gain.setTargetAtTime(wanted()?(touch?1.18:.90):0,now(),.035);
  // Interactions can happen before sound is enabled. Restore emitters in
  // their actual positions when returning to an already-running appliance.
  if(unlockCtx()){
   for(const item of walkInteractives){
    if(!item.state||!item.meshes?.[0])continue;
    channel=sourceFor(item);
    try{
     if(item.id==='fan')setFan(fanSpeed);
     if(item.id==='hob')setGas(gasOn);
     if(item.id==='microwave')setMicrowave(microOn);
     if(item.id==='shower_rain')setShower(showerOn);
     if(item.id==='turntable'&&vinylOn&&!vinylCrackle)vinylCrackle=makeNoiseLoop('highpass',2800,1.6)
    }finally{channel=null}
   }
  }""")
s=s.replace('musicBus.gain.value=.66;', 'musicBus.gain.value=touch?.86:.66;')
s=s.replace('  if(!unlockCtx())return fn();','  if(!unlockCtx())return fn();')
s=s.replace("  if(!soundOn||!unlockCtx())return;", "  if(!unlockCtx())return;")
s=s.replace('soft?.078:.147','soft?.089:.164').replace('  if(!soft)tone(312*p,.052,\'sine\',.014,.068,false,164*p);',"""  if(!soft)tone(312*p,.066,'sine',.023,.068,false,164*p);
  if(touch)tone(397*p,.068,'sine',soft?.009:.019,.035,false,216*p);""")
s=s[:s.index(' function enter(){')]+"""
 function enter(directLink=false){
  activeWalk=true;
  if(!directLink&&soundOn&&!touch)start();
  else if(armed&&soundOn)start();
  else paint()
 }
 function exit(){
  activeWalk=false;resetLoops();pause()
 }
 function toggleSound(){
  if(!wanted()||!live||ctx?.state!=='running'){start(true);return}
  soundOn=false;pause()
 }
 function toggleMusic(){
  if(!wanted()||!live||ctx?.state!=='running'){musicOn=true;start(true);return}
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
"""+s[s.index(' return {\n  at,listen,unlock'):]
s=s.replace('info:()=>({soundOn,','info:()=>({armed,live,problem,soundOn,')
Path('sound-walk.js').write_text(s)
s=orig('walk.js').replace('function enterWalk(){','function enterWalk(directLink=false){').replace('walkBuild();walkAudio.enter();','walkBuild();walkAudio.enter(directLink===true);').replace(' enterWalk();\n const point=', ' enterWalk(true);\n const point=')
Path('walk.js').write_text(s)
s=orig('walk.html').replace(' <div id="walkShots">',' <div id="walkAudioNote" role="status" aria-live="polite"></div>\n <div id="walkShots">')
Path('walk.html').write_text(s)
s=orig('walk.css')+"""
#walkLight #walkSound[data-audio=pending]{background:#314a40;color:#fff;padding-inline:11px}
#walkLight #walkSound[data-audio=pending] span{display:inline}
#walkLight #walkSound[data-audio=muted] svg{opacity:.65}
#walkLight #walkSound[data-audio=muted]{position:relative}
#walkLight #walkSound[data-audio=muted]:after{content:'';position:absolute;width:21px;height:1.6px;transform:rotate(45deg);left:9px;background:currentColor;box-shadow:0 1px #fff}
#walkAudioNote:not(:empty){position:absolute;bottom:calc(var(--gap) + 58px);right:var(--gap);background:#263e34ed;color:#fff;padding:10px 13px;border-radius:10px;font-weight:500;font-size:13px}
@media(max-width:535px),(max-height:450px) and (max-width:580px){
 #walkMapPanel{top:calc(var(--gap) + 101px)}
 #walkLight button{min-height:36px;padding:7px 9px}
 #walkLight button svg{height:17px;width:17px}
 #walkLight #walkSound[data-audio=pending]{min-width:111px}
 #walkLight #walkSound[data-audio=pending] span{font-size:12px}
 #deskLights:not([hidden]){top:calc(var(--gap) + 100px)}
}
@media(max-width:350px){#walkLight button{padding-inline:7px}}
"""
Path('walk.css').write_text(s)

