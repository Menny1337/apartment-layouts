from pathlib import Path
def edit(file,*pairs):
 p=Path(file);s=p.read_text()
 for a,b in pairs:
  assert a in s,a
  s=s.replace(a,b)
 p.write_text(s)
edit('fidelity.js',
 ('m.rotation.x=.13;', 'm.position.y-=.014;m.rotation.x=.11;'),
 ('   const roll=', '   const foldZ=z+(throwOver?.28:0);\n   const roll='),
 ('sin(4*z)+2*z','sin(4*foldZ)+2*foldZ'), ('39*raw-5*z','39*raw-5*foldZ'),
 ('20*z+2*sin(4*raw)','20*foldZ+2*sin(4*raw)'),('57*z+raw*9','57*foldZ+raw*9'),('32*z+raw*5','32*foldZ+raw*5'),('54*z+raw*4','54*foldZ+raw*4'),
 ('(throwOver?0:ripple)','ripple'),('throwOver?.018:0','throwOver?.027:0'),('throwOver?.021+','throwOver?.026+'), ('sin(7*raw+z*3)','sin(7*raw+foldZ*3)'),
 ('sag=Math.hypot(fall(a),fall(b))','sag=Math.hypot(fall(a),fall(b))*.92'),
 ('  m.geometry=patch(106,throwOver?36:92,surface);','  m.geometry=patch(106,throwOver?36:92,surface);'),
 ('const curtains=','''// Thin reverse faces close the overhangs when viewed from below.
 for(const m of source.getObjectByName('Double bed')?.children.slice()||[]){
  if(m.geometry.attributes.position.count<3800||!m.userData.fine)continue;
  const inner=add(m,own(m.geometry.clone()));
  const index=inner.geometry.index.array;
  for(let k=0;k<index.length;k+=3)[index[k+1],index[k+2]]=[index[k+2],index[k+1]];
  inner.geometry.computeVertexNormals()
 }
 const curtains='''))
edit('walk-light.glsl',('if(F.z>3.5){','if(F.z>3.5&&F.z<4.5){'),
 ('        rgb=film(rgb);', '''        if(F.z>4.5){
          vec2 twill=vec2(x+z*.12,z-x*.12);
          float grain=hash(floor(vec3(twill*vec2(120.,300.),3.)));
          float thread=sin(twill.x*682.+.27*sin(twill.y*1229.));
          float fine=1.-smoothstep(.003,.009,length(fwidth(twill)));
          rgb*=1.+fine*(.13*(grain-.5)+.045*thread)+.022*sin(twill.x*98.)*sin(twill.y*161.);
        }
        rgb=film(rgb);'''))
edit('walk.js',('userData.fabricKind||(grain?1:cloth?2:0)',"userData.fabricKind||(/rug/i.test(parent.name)?5:grain?1:cloth?2:0)"),
 (' walkPanel.classList.remove("cleanWalk");',""" if(walkPanel.classList.contains('cleanWalk'))$('walkClean').click();
 """),
 ('stick.onpointerdown=e=>{if(thumb!=null)return;', 'stick.onpointerdown=e=>{if(thumb!=null)return;walkAudio.unlock();'),
 (" $('walkClean').title=hide?", " $('walkClean').setAttribute('aria-label',hide?'Show controls':'Hide controls');\n $('walkClean').title=hide?"),
 (" if(location.hash==='#walk'&&!document.querySelector('dialog[open]'))enterWalk()", """ if(location.hash!=='#walk'||document.querySelector('dialog[open]')||walking)return;
 const query=new URLSearchParams(location.search);
 const layout=['original','office','studio'].indexOf(query.get('layout'));
 if(layout>=0&&choice!==layout)switchLayout(layout);
 const light=query.get('light');
 if(light==='gold'||light==='night'||light==='day')setLighting(light==='gold'?'gold':light==='day');
 enterWalk();
 const point=(query.get('view')||'').split(',').map(Number);
 if(point.length===4&&point.every(Number.isFinite)){
  const [x,y,h,t]=point;
  if(Math.abs(x)<5&&Math.abs(y)<8&&Math.abs(t)<1.415&&Math.abs(h)<6.29&&walkOk(x,y)){
   wx=x;wy=y;heading=h;pitch=t;walkDraw()
  }
 }"""))
edit('walk.html',('<div id="walkShots">','''<div id="walkShots"><button id="walkShare" title="Copy link to this view" aria-label="Copy link to this view"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M9.5 14.5l5-5M8 10l-3 3a4.3 4.3 0 0 0 6 6l3-3M10 8l3-3a4.3 4.3 0 0 1 6 6l-3 3"/></svg></button><output id="walkToast" aria-live="polite"></output>'''))
edit('walk.js',("$('walkSave').onclick=", """let toastTimer;
$('walkShare').onclick=async()=>{
 const url=location.protocol==='file:'?new URL('https://menny1337.github.io/apartment-layouts/'):new URL(location.pathname,location.origin);
 url.searchParams.set('layout',['original','office','studio'][choice]);
 url.searchParams.set('light',golden.value?'gold':daylight.value?'day':'night');
 url.searchParams.set('view',[wx,wy,heading%(2*Math.PI),pitch].map(x=>x.toFixed(4)).join(','));
 url.hash='walk';
 try{
  await navigator.clipboard.writeText(url.href);
  $('walkToast').textContent='View link copied';
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('walkToast').textContent='',2200)
 }catch{window.prompt('Copy this view link',url.href)}
 canvas.focus({preventScroll:true})
};
$('walkSave').onclick="""))
with open('walk.css','a') as f:f.write("""
#walkUI.cleanWalk #walkShare,#walkUI.cleanWalk #walkToast{display:none}
#walkToast:not(:empty){position:absolute;right:0;bottom:calc(100% + 9px);border-radius:10px;padding:10px 15px;white-space:nowrap;color:white;background:#263e34ed;font:500 13px system-ui}
@media(min-width:841px) and (max-width:960px){#walkHelp{font-size:11px;padding:9px}#walkHelp i{margin:0 2px}#walkHelp kbd{min-width:16px}}
@media(max-width:360px){#walkLight button{padding:7px 5px}}
""")
edit('doors-walk.js', 'PLACEHOLDER' if False else ("walkAudio.playDoor(d.target===1,d.type==='slide');", "walkAudio.at(d,()=>walkAudio.playDoor(d.target===1,d.type==='slide'));"))
edit('sound-walk.js',
 ('if(!soundOn||!unlockCtx())return fn();','if(!unlockCtx())return fn();'),
 ("const room=/bath|shower/", "const room=item.block?5:/bath|shower/"),
 ('let waterLoop=null,fanLoop=null,acLoop=null,','let fanLoop=null,'),
 ('const feet=[],emitters=', 'const feet=[],emitters='),
 ('  if(!ctx||!activeWalk)return;','  if(!ctx||!activeWalk)return;'),
 ('  if(!unlockCtx()||!noiseBuf)return null;', '  if(!unlockCtx()||!noiseBuf)return null;'),
 ('  if(previousRoom!==walkRoom){',"""  if(previousRoom!==walkRoom){"""))

