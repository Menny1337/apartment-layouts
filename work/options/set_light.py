from pathlib import Path
def read(name):return Path('before_light',name).read_text()
def save(name,txt):Path(name).write_text(txt)
p=read('web.py').replace("s+='\\n'+txt('walk.js')","""outdoor='data:image/jpeg;base64,'+base64.b64encode(Path('../calibration/view.jpg').read_bytes()).decode()
s=s.replace("const images={},readyMaps", "swatches.vista="+json.dumps(outdoor)+";\\nconst images={},readyMaps")
s+='\\n'+txt('walk-light.js')+'\\n'+txt('walk.js').replace('/* LIGHTING */',txt('walk-light.glsl'))""")
save('web.py',p)
s=read('walk.js').replace(' const finishes=new Map();',' const sun=makeSun();\n const finishes=new Map();')
s=s.replace('uniforms:{volume:', 'uniforms:{...sun.uniforms,volume:').replace('m.map===images.limestone?', '(m.map===images.limestone||m.map===images.floor)?')
s=s.replace("  if(['abc1c7'", """  if(o.material.name==='243449'&&o.parent.name==='75 inch TV'&&size.z>1.5)addScreen(view,o,size,center);
  if(['abc1c7'""")
a=s.index('    float lamp(');b=s.index('    }`',a)
s=s[:a]+'    /* LIGHTING */\n'+s[b+5:]
s=s.replace(" return view\n}", " sun.bake(view);\n return view\n}")
s=s.replace('for(const {geometry:g,matrixWorld:matrix,material:m} of list)',"for(const {geometry:g,matrixWorld:matrix,material:m,parent} of list)")
s=s.replace("const grain=['794931','513425','986641'].includes(m.name),emit=['ffce84','ffedcb'].includes(m.name);","""const grain=['794931','513425','986641','ba8c62','905836'].includes(m.name);
   const cloth=/sofa|ottoman|curtain|upholster|linen|window returns|double bed|rug/i.test(parent.name);
   const emit=['ffce84','ffedcb','fff6e5'].includes(m.name)||parent.name==='Closet light';""")
s=s.replace('props[k+2]=grain?1:0','props[k+2]=grain?1:cloth?2:0')
save('walk.js',s)
p=read('walk.html').replace(' <div id="walkMapPanel">',''' <div id="walkLight" role="group" aria-label="Walk lighting">
  <button id="walkDay" aria-pressed="true" title="Daylight"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></svg>Daylight</button>
  <button id="walkNight" aria-pressed="false" title="Evening"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M21 14A9.3 9.3 0 0 1 10 3 9.3 9.3 0 1 0 21 14Z"/></svg>Evening</button>
 </div>
 <div id="walkMapPanel">''')
save('walk.html',p)
save('walk.css',read('walk.css')+"""
#walkLight{position:absolute;top:calc(var(--gap) + 54px);left:var(--gap);display:flex;gap:2px;padding:3px;border-radius:12px;background:#fcfbf5f2;backdrop-filter:blur(14px);box-shadow:0 3px 20px #15170c24;border:1px solid #fffd;pointer-events:auto}
#walkLight button{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:550;border:0;background:transparent;border-radius:8px;padding:8px 11px;color:#46463d}
#walkLight button:hover{background:#e0e4db}
#walkLight button[aria-pressed=true]{background:#30473e;color:#fff}
@media(max-width:540px){#walkLight{top:calc(var(--gap) + 49px)}#walkLight button{padding:7px 8px;gap:4px;font-size:11px}}
@media(max-width:355px),(max-height:450px){#walkLight button svg{display:none}}
""")

