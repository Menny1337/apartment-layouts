from pathlib import Path
def src(f):return Path('rev3',f).read_text()
def save(f,s):Path(f).write_text(s)
s=src('model.py')
s=s[:s.index('ks=len(parts)')]+Path('kitchen.py').read_text()+'\n'+s[s.index('# Private wing'):]
s=s.replace("area('Kitchen',(-2.28,K-3.04,2.12,K-.31),(-1.47,K-.31,2.12,K-.21),(-2.28,K-.21,2.12,K))","area('Kitchen',(KX,KY,KE,K-.31),(-1.47,K-.31,KE,K-.21),(KX,K-.21,KE,K))")
s=s.replace("area('Laundry',(2.12,K-2.15,3.34,K))","area('Laundry',(KE,KCUT,KR,K))")
s=s.replace('K-3.14,-2.48,2.32','K-3.14,-2.48,KE+.20')
s=s[:s.index("wall('Kitchen side'")]+"""wall('Kitchen side','y',KE+.10,KY,KCUT-.20,.2,[win(KY+.028,KCUT-.224,.91,2.56,2)],True)
wall('Utility return','x',KCUT-.10,KE,KR+.2,.20,[win(KE+.05,KR-.02,.34,2.57,2)],True)
wall('Laundry light','y',KR+.1,KCUT,K,.20,[win(KCUT+.03,K-.34,.32,2.57,3)],True)
"""+s[s.index("wall('Kitchen divider'"):]
s=s.replace('max(R+.2,3.54)','max(R+.2,KR+.2)').replace('data=dict(mirror=',"""data=dict(kitchen=dict(groups=zones,windowX=KE,backY=KY,startX=KX,peninsula=PEN,width=KW,units=bays,depth=KC,oven=OVW,fridge=FRW,top=KH,measured=dict(peninsulaHeight=PH,counterHeight=KH,upperHeight=UH,cornerPair=[.4,.4],sinkUppers=[.70,.80,.38],dishwasher=DISH,oven=OVW,microwaveDepth=ND,microwaveClearHeight=Niche,ovenUpperHeight=OC,fridgeUpperHeight=FC)),mirror=""")
save('model.py',s)

s=src('site.html').replace('Study 03','Study 05').replace('03 &nbsp;','05 &nbsp;').replace('</style>','''#kview{margin:10px 0}#kview button{font-size:12px;padding:8px 4px}#kview .row{margin-top:5px}#kview[hidden]{display:none}</style>''').replace('<div class="check"><input id="loose"','''<div id="kview" hidden><label>Kitchen views</label><div class="row"><button data-k="0">Overview</button><button data-k="1">Sink &amp; hob</button></div><div class="row"><button data-k="2">Oven &amp; fridge</button><button data-k="3">Peninsula</button></div></div><div class="check"><input id="loose"''')
save('site.html',s)
s=src('viewer.js').replace('let mirrorOpen=false;',"""const kit=model.kitchen,kZones=kit.groups,kNames=Object.values(kZones).flat(),kZone=name=>Object.keys(kZones).find(key=>kZones[key].includes(name));
let kView=0;
const kShow=()=>focus===2&&mode==='cut';
let mirrorOpen=false;""")
s=s.replace('  if(!exporting&&mirrorOpen',"""  if(kShow()&&!exporting){
    const z=kZone(name);
    let show=[['bases','uppers','window','corner','tower','island','washer','cart'],['bases','uppers','window','corner'],['bases','uppers','corner','tower'],['island','washer','cart']][kView];
    if(kView===0&&name==='Three oak shelves')continue; if(!show.includes(z)&&!((layer==='Floors'&&(name.startsWith('Kitchen ')||name.startsWith('Laundry ')))||(kView!==3&&name.startsWith('Kitchen back '))||(kView===0&&name.startsWith('Window / Kitchen side'))||(kView!==1&&kView!==3&&name.startsWith('Kitchen divider '))||(kView===3&&name.startsWith('Window / Laundry light'))))continue;
  }
  if(!exporting&&mirrorOpen""")
s=s.replace("if(!full){","""if(!full&&!(kShow()&&(!exporting))){
    if(mode==='plan'&&['uppers'].includes(kZone(name)))continue;
    if(mode==='plan'&&['Kitchen splashback','Window blind','Three pendants','Three oak shelves','Corner wall pair'].includes(name))continue;
    if(mode==='cut'&&['Kitchen splashback','Window blind'].includes(name))continue;""")
s=s.replace(' return root\n}',""" if(kShow()&&!exporting){
   const wall=(x,y,z,w,h,d)=>{let m=new T.Mesh(shape(w,h,d,0,'b'),mat('f5f1e8'));m.position.set(x,y,-z);m.receiveShadow=true;root.add(m)};
   if(kView===0||kView===2)wall(kit.startX-.05,1.3,kit.backY+1.37,.1,2.60,2.74);
   if(kView===3)wall((kit.windowX+1.22)/2,1.3,kit.backY+3.10,kit.windowX+1.22,2.60,.12);
 }
 return root
}""")
s=s.replace("const note={0:","""$('kview').hidden=focus!==2;
 document.querySelectorAll('[data-k]').forEach(b=>b.classList.toggle('active',kShow()&&+b.dataset.k===kView));
 const note={2:'Choose a cabinet view to inspect the kitchen on its own. Dimensions are estimates.',0:""")
s=s.replace(' if(detail)p.set',""" if(kShow()){
   const [xx,zz,yy]=[[(kit.startX+kit.windowX+.45)/2,1.43,1.11],[(kit.startX+kit.windowX)/2,.43,1.24],[kit.startX+.51,1.40,1.21],[kit.windowX-.26,2.36,1.23]][kView];p.set(xx,yy,-kit.backY-zz)
 }
 if(detail)p.set""")
s=s.replace('camera.position.copy(p).add(top?',"""camera.position.copy(p).add(kShow()?new T.Vector3(...[[12,19,-24],[.001,3,-30],[30,3,.001],[-30,6,11]][kView]):top?""")
s=s.replace(' if(detail){sx=',""" if(kShow()){[sx,sy]=[[kit.width/2+.69,1.64],[kit.width/2+.08,.65],[.64,1.56],[1.69,.78]][kView]}
 if(detail){sx=""").replace("mode==='full'||[4,7].includes(focus)","mode==='full'||kShow()||[4,7].includes(focus)")
s=s.replace("for(let k of ['cut','full','plan'])", """document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{kView=+b.dataset.k;$('fixed').checked=true;setMode('cut')});
for(let k of ['cut','full','plan'])""")
s=s.replace("let p=v.clone().project(camera);e.style.display=$('labelsOn').checked?", "let p=v.clone().project(camera);e.style.display=$('labelsOn').checked&&!kShow()?").replace('references:model.refs','kitchenCabinets:{widthsFromWindowM:kit.units,measuredMetres:kit.measured,worktopHeightM:kit.top,fridgeWidthM:kit.fridge},references:model.refs')
save('viewer.js',s)

s=src('draw.py').replace('STUDY 03','STUDY 05').replace('OF 4','OF 6').replace('4 OF 5','4 OF 5')
s=s.replace('2.69,K-1.50','KE+.61,K-1.29').replace('2.69,K-1.42','KE+.61,K-1.29').replace('-2.28,2.12,K-3.04','KX,KE,K-3.04').replace('2.12,3.34,K-2.15,K-2.15','KE,KR,KCUT,KCUT').replace('4.07,K-2.15,K,3.34,3.34','KR+.62,KCUT,K,KR,KR')
s=s[:s.index("  if n=='Kitchen counter':")]+"""  if n=='Kitchen counter':
   for a in SNX: center(a,KY+.33,.365,.395,white,ed,l,.16,.65);circ(a,KY+.33,.04,.04,white,ed,l)
   for a in cuts[1:-1]:seg(a,KT-.082,a,KT,mid,.21,l)
   center(HBX,KY+.33,.70,.49,light,mid,l)
   for j,k in [(-.235,-.098),(-.235,.12),(.235,-.098),(.235,.12),(0,.028)]:circ(HBX+j,KY+.33+k,.135,.135,mid,white,l)
   label(DSX,KY+UD,'DW',6.6,mid,'B',None)
   for a,b in [(u1,u2),(u2,u3),(u3,u4)]:
    seg(a,KY+UD,b,KY+UD,grey,.1,'A-UPPER');seg(a,KY,a,KY+UD,grey,.1,'A-UPPER')
  if n=='Oven stack':label(x,y,'OV',6.6,mid,'B',None)
  if n=='Laundry peninsula':seg(PEN,K-.515,KE,K-.515,mid,.15,l)
"""+s[s.index("  if kind=='basin'"):]
s=s.replace("('A-WALL',7)","('A-UPPER',9),('A-WALL',7)").replace("'FR    Refrigerator','WM   Washing machine','WC   Separate toilet'","'FR    Refrigerator      OV    Oven','WM   Washer             DW   Dishwasher','WC   Separate toilet'")
s=s.replace("  if n=='Oven stack':label(x,y,'OV',6.6,mid,'B',None)",'''  if n=='Oven stack':
   label(x,y,'OV',6.6,mid,'B',None)
   for a,b,w in [(KY+UD,(KY+UD+OV0)/2,UD),((KY+UD+OV0)/2,OV0,UD),(OV0,FR0,KC-.02),(FR0,FR1,KC-.02)]:
    ms.add_lwpolyline([dpt(KX,a),dpt(KX+w,a),dpt(KX+w,b),dpt(KX,b)],close=True,dxfattribs={'layer':'A-UPPER'})''')
s=s.replace('pdf.save()',Path('kprint.py').read_text()+'\npdf.save()')
save('draw.py',s)

s=Path('viewer.js').read_text().replace('kView===0&&name===\'Three oak shelves\'','kView===0&&[\'Three oak shelves\',\'Three pendants\'].includes(name)')
s=s.replace("if(!show.includes(z)&&", """if(kView===2&&['Five burner hob','Graphite dishwasher','Three hob drawers','Utensil rail'].includes(name))continue;
    if(!show.includes(z)&&""")
s=s.replace("[30,3,.001]","[30,4,-2]").replace('[12,19,-24]','[14,18,-26]')
s=s.replace("const note={2:'Choose a cabinet view to inspect the kitchen on its own. Dimensions are estimates.'","""const note={2:'Worktop ≈ '+Math.round(kit.width*100)+' cm along the back wall. Counter height 91 cm. Window return 65 × 121 cm.'""")
s=s.replace("document.querySelectorAll('[data-k]').forEach(b=>b.classList.toggle", """$('kcaption').textContent=kShow()?['The peninsula is 111 cm high, 20 cm above the main counter. Suspended fittings and the near wall are hidden in this view.', 'Upper cabinets 78 cm high. From left to right, 70 cm open shelves, an 80 cm cupboard and a 38 cm door. Dishwasher 60 cm wide.', 'Two 40 cm corner doors. Oven 60 cm wide. Microwave recess ≈ 50 cm high × 60 cm deep. Doors above the oven and fridge are 49 and 38 cm high.', 'Peninsula top 111 cm above the floor. The cabinet depth, overhang and shelf positions are estimated.'][kView]:'';
 document.querySelectorAll('[data-k]').forEach(b=>b.classList.toggle""")
s=s.replace("new ResizeObserver(resize)", """if(location.hash==='#kitchen'){focus=2;$('room').value='2'}
new ResizeObserver(resize)""")
s=s.replace("e.style.display=$('labelsOn').checked&&!kShow()?", "e.style.display=$('labelsOn').checked&&(!kShow()||kView===0&&e===labels[2][0])?")
save('viewer.js',s)
s=Path('site.html').read_text().replace('Peninsula</button></div></div>', 'Peninsula</button></div><small id="kcaption" style="display:block;margin:8px 0"></small></div>')
save('site.html',s)
s=Path('draw.py').read_text().replace("seg(a,KY+UD,b,KY+UD,grey,.1,'A-UPPER');seg(a,KY,a,KY+UD,grey,.1,'A-UPPER')","ms.add_lwpolyline([dpt(a,KY),dpt(b,KY),dpt(b,KY+UD),dpt(a,KY+UD)],close=True,dxfattribs={'layer':'A-UPPER'})").replace("doc.layers.get('A-BOUNDARY').off()","doc.layers.get('A-BOUNDARY').off();doc.layers.get('A-UPPER').off()")
save('draw.py',s)
s=Path('viewer.js').read_text()
s=s.replace("['island','washer','cart']][kView]","['island','washer','cart'],['bases','window','island','washer']][kView]")
s=s.replace("if(kView===0&&['Three oak shelves'","""if(kView===4&&z==='bases'&&!['Kitchen counter','Kitchen splashback'].includes(name))continue;
    if(kView===0&&['Three oak shelves'""")
s=s.replace("kView===0&&name.startsWith('Window / Kitchen side')","[0,4].includes(kView)&&name.startsWith('Window / Kitchen side')").replace("kView===3&&name.startsWith('Window / Laundry light')","[3,4].includes(kView)&&name.startsWith('Window / Laundry light')").replace("kView!==1&&kView!==3&&name.startsWith('Kitchen divider ')","[0,2].includes(kView)&&name.startsWith('Kitchen divider ')")
s=s.replace('if(kView===3)wall','if(kView===3||kView===4)wall').replace('2.36,1.23]][kView]','2.36,1.23],[kit.windowX-.3,1.52,1.28]][kView]').replace('[-30,6,11]][kView]','[-30,6,11],[-30,1.3,.001]][kView]').replace('[1.69,.78]][kView]','[1.69,.78],[1.29,1.72]][kView]')
s=s.replace("positions are estimated.'][kView]","positions are estimated.','Peninsula 111 cm · Window return 91 cm. The 20 cm step is measured from a common floor level.'][kView]")
s=s.replace('if(location.hash===\'#kitchen\')', "if(location.hash==='#heights')kView=4; if(['#kitchen','#heights'].includes(location.hash))")
save('viewer.js',s)
s=Path('site.html').read_text().replace('<small id="kcaption"', '<div class="row"><button data-k="4">Compare counter heights</button></div><small id="kcaption"')
save('site.html',s)
s=Path('draw.py').read_text().replace(" shapes=[]",""" shapes=[]
 if axis==2:
  rp(width-MD,0,MD,.103,'807d76')
  rp(width-MD,.103,MD,KH-.143,'f5f5f3')
  rp(width-MD,KH-.04,MD,.04,'958d83')""")
save('draw.py',s)
s=Path('viewer.js').read_text().replace("if(kView===4&&z==='bases'&&!['Kitchen counter','Kitchen splashback'].includes(name))continue;", "if(kView===4&&z==='bases'&&name!=='Kitchen counter')continue;")
s=s.replace("if(name==='Angled mirror'){ox", "if(name==='Angled mirror'){ox")
s=s.replace('let cut=false;',"""if(kShow()&&kView===4&&!exporting&&name==='Kettle and grill'&&x<kit.windowX-.45)continue;
   let cut=false;""")
s=s.replace("if(type==='taper'){","""if(type==='wire'){
 let pts=[[.053,-.1],[.077,-.04],[.079,.023],[.065,.065],[.024,.1]].map(([x,y])=>new T.Vector3(x,y,0));
 return geometry[key]=new T.TubeGeometry(new T.CatmullRomCurve3(pts),12,.003,6,false)}
 if(type==='taper'){""")
s=s.replace('function render(){',"""const heightLabels=[['Peninsula',kit.peninsula,kit.backY+2.31,kit.measured.peninsulaHeight],['Window return',kit.windowX-.65,kit.backY+.85,kit.top]].map(([n,x,y,h])=>{
 let e=document.createElement('div');e.className='lab';e.innerHTML=n+'<br><b>'+Math.round(100*h)+' cm</b>';e.style.transform='translate(-50%,-115%)';$('labels').append(e);return [e,new T.Vector3(x,h,-y)]
});
function render(){""").replace(' for(let [e,v] of labels){',""" for(let [e,v] of heightLabels){
  const p=v.clone().project(camera);e.style.display=kShow()&&kView===4&&$('fixed').checked?'':'none';e.style.left=((1+p.x)*50)+'%';e.style.top=((1-p.y)*50)+'%'
 }
 for(let [e,v] of labels){""")
s=s.replace('[1.29,1.72]','[1.29,1.72]').replace('kShow()||[4,7].includes(focus)?2.6:1.48','kShow()||[4,7].includes(focus)?(kShow()&&kView===4?2.76:2.6):1.48')
save('viewer.js',s)
s=Path('model.py').read_text()
s=s[:s.index('  for level,rad in enumerate')]+"""  box(x,y,1.87,.16,.16,.20,coal,0,'wire',a)
"""+s[s.index(' cyl(x,y,1.868'):]
save('model.py',s)
s=Path('draw.py').read_text().replace("if axis==2:\n    pos=K-y","""if axis==2:
    if name=='Kettle and grill' and x<KE-.45:continue
    if kind=='wire':
     xoff=math.sin(ang)
     for h0,r0 in enumerate([.054,.065,.076,.080,.079,.077,.068,.053,.034]):
      shapes.append((-x,K-y-r0*xoff,1.87+h0*.022,.006,.024,col,name))
     continue
    pos=K-y""")
save('draw.py',s)
s=Path('viewer.js').read_text().replace("if(kView===4&&z==='bases'&&name!=='Kitchen counter')continue;","if(kView===4&&z==='bases')continue;")
s=s.replace("if(kView===0||kView===2)wall", """if(kView===4&&$('fixed').checked){
    const part=(y,h,col,depth)=>{let obj=new T.Mesh(shape(.65,h,depth,0,'b'),mat(col));obj.position.set(kit.windowX-.325,y,-kit.backY-depth/2);obj.receiveShadow=true;root.add(obj)};
    part(.0515,.103,'807d76',.60);part((kit.top-.04+.103)/2,kit.top-.143,'f5f5f3',.64);part(kit.top-.02,.04,'958d83',.66)
   }
   if(kView===0||kView===2)wall""")
s=s.replace('[-30,1.3,.001]','[-30,.02,.001]')
save('viewer.js',s)
