from pathlib import Path
def read(f):return Path('rev2',f).read_text()
def save(f,s):Path(f).write_text(s)
s=read('model.py')
s=s.replace('-.09,.30,2.57,4','-.09,.30,2.40,4')
s=s.replace("shift(['Sectional sofa','Ottoman','Entry console','Woven rug','Coffee table'],dx)","shift(['Sectional sofa','Ottoman','Woven rug','Coffee table'],dx,.36)\nshift(['Entry console'],dx)").replace("'TV AC'],0,-.16","'TV AC'],0,.235")
s=s.replace("item('Kitchen counter',-.09,-6.045,4.34,.63","item('Kitchen counter',-.085,-6.0375,4.39,.645")
s=s[:s.index('def wardrobe(')]+"""def wardrobe(n,x1,x2,y1,y2,count,corner=0):
 item(n,(x1+x2)/2,(y1+y2)/2,x2-x1,y2-y1,cream,'wardrobe',True)
 rect(x1,y1,x2,y2,0,.09,ash)
 if corner:rect(x1,y1,x1+corner,y2,.09,RH-.09,W)
 x1+=corner
 step=(x2-x1)/count
 for j in range(count):
  x=x1+(j+.5)*step
  box(x,(y1+y2)/2,.09,step-.004,y2-y1,RH-.09,W,.002)
  box(x+(-1)**j*(step/2-.036),y2+.014,1.025,.012,.022,.245,coal if corner else metal)
wardrobe('Room 2 wardrobe',RX,RX+RWard,Y,Y+DW,6,DW)
item('Wardrobe return',RX+DW/2,Y+DW+RRet/2,DW,RRet,cream,'cabinet',True)
rect(RX,Y+DW,RX+DW,Y+DW+RRet,0,.09,ash)
box(RX+DW/2,Y+DW+RRet/2,.09,DW,RRet,RH-.09,W,.004)
box(RX+DW+.015,Y+DW+.05,1.025,.023,.014,.245,coal)
"""+s[s.index("chair('Spare chair'"):]
s=s[:s.index("wardrobe('Bedroom wardrobe'")]+Path('bed.py').read_text()+'\n'+s[s.index("item('Double bed'"):]
s=s.replace('data=dict(parts=parts',"""data=dict(mirror=mirror,refs=dict(livingWindowWH=[3.6,2.1],calculatedWindowToKitchen=AXIS,room2WardrobeWDH=[RWard,DW,RH],rightReturn=RRet,bedroomWardrobeWDH=[BW,BD,RH],mirrorWidth=MW,estimatedMirrorAngleDegrees=round(math.degrees(MA),2),bedroomStorageM2=round(BStorage,5)),parts=parts""")
save('model.py',s)
s=read('viewer.js').replace("let obj=type==='c'?", """if(type==='taper'){
 let p=new T.Shape();p.moveTo(-w/2,-d/2);p.lineTo(w/2,-d/2);p.lineTo(w/2,rad-d/2);p.lineTo(-w/2,d/2);p.closePath();
 return geometry[key]=new T.ExtrudeGeometry(p,{depth:h,bevelEnabled:false}).translate(0,0,-h/2).rotateX(-Math.PI/2);
 }
 let obj=type==='c'?""")
s=s.replace("focus===4?1.18","[4,7].includes(focus)?1.18").replace("||focus===4?2.6","||[4,7].includes(focus)?2.6").replace("focus===4?new T.Vector3(10,30,-15)","focus===7?new T.Vector3(6,23,-19):focus===4?new T.Vector3(10,30,-15)")
s=s.replace("interiorAreaM2:model.total","references:model.refs,interiorAreaM2:model.total").replace("+' m high';","""+' m high';
 const note={0:'Window 3.60 × 2.10 m. The span to the kitchen wall is calculated at 13.50 m.',4:'Wardrobe 3.60 × 0.60 m, 2.35 m high. Right return 0.50 m. About '+sq(model.areas[4]-2.46)+' outside the wardrobe.',7:'Wardrobe 2.75 m overall, 2.35 m high. Four doors across 2.00 m, with a 50 cm angled mirror at the left. Angle estimated.',8:'Separate walk-in storage. Shelf depths and wall spans are estimated.'}[focus];
 if(note){const e=document.createElement('div');e.textContent=note;e.style.cssText='margin-top:6px;color:#466664';$('roomInfo').append(e)}""")
save('viewer.js',s)
s=read('site.html').replace('Study 02','Study 03').replace('02 &nbsp;', '03 &nbsp;').replace('Scale checked against the 60 cm tiles, front door, desk, coffee table and TV.', 'The 13.50 m window-to-kitchen span is calculated. Room boundaries and the mirror angle are estimated.')
save('site.html',s)
s=read('draw.py').replace('STUDY 02','STUDY 03').replace('OF 3','OF 4')
s=s.replace("def furniture():","""def polygon(points,c,ed):
 path=pdf.beginPath()
 for i,(x,y) in enumerate(points):
  (path.lineTo if i else path.moveTo)(x*mm,(420-y)*mm)
 path.close()
 pdf.setStrokeColor(pen(ed));pdf.setLineWidth(.21*mm);pdf.setFillColor(pen(c));pdf.drawPath(path,stroke=1,fill=1)
def furniture():""")
s=s.replace("  if kind=='rug':","""  if kind=='angled':
   pts=data['mirror']
   polygon([pt(*v) for v in pts],fill,ed)
   ms.add_lwpolyline([dpt(*v) for v in pts],close=True,dxfattribs={'layer':l})
   seg(*pts[2],*pts[3],'327c8c',.67,l)
   continue
  if kind=='rug':""")
s=s.replace("for j in range(1,round(w/.5)):seg(x-w/2+j*w/round(w/.5),y-h/2,x-w/2+j*w/round(w/.5),y+h/2,grey,.14,l)","for j in range(1,7 if n=='Room 2 wardrobe' else 4):seg(x+w/2-j*.5,y-h/2,x+w/2-j*.5,y+h/2,grey,.14,l)")
s=s.replace("  label(-1.91,K+.60","  dim('y',-4.64,K-3.04,L,-2.28,-LW+.09,accent)\n  label(-1.91,K+.60")
s=s.replace("('TV diagonal','75 in')","('TV diagonal','75 in'),('Living window  /  W × H','3.60 × 2.10')").replace("side(155,","side(160,").replace("para(216,165,","para(216,170,")
s=s.replace("'Measure from the living room window','to the kitchen wall along the floor.'","'The calculated 13.50 m span runs from','the living window reveal to the kitchen','back wall. Verify the split at the entry.'").replace("'Check the wardrobe return, the wall','projection, shelf depths and closet','opening. Check the WC and recess.'","'Check Room 2 from the wardrobe to','the door wall. Verify the mirror angle,','walk-in shelves and WC recess.'")
s=s.replace('Room 2 & bedroom closet','Room 2 & walk-in closet').replace('02    Bedroom closet','02    Walk-in closet by the bed')
s=s.replace("for j in range(1,6):line(a+ww*k*j/6,b,a+ww*k*j/6,b+dd*k,grey,.16)","for j in range(1,7):line(a+(ww-j*.50)*k,b,a+(ww-j*.50)*k,b+dd*k,grey,.16)")
s=s.replace('D(x0+DW*k+.01*k','D(x0+DW*k+.02*k').replace("  D(a,b-7,a+.70*k,b-7)","  D(a,b-7,a+.70*k,b-7)\n  D(x0+.32*k,bottom-(DW+RRet)*k,x0+.32*k,bottom-DW*k)")
s=s.replace(",'Wardrobe',9",",'3.60 m wardrobe',9")
s=s.replace("'The wardrobe continues around the','corner. A shallow wall projection sits','between that return and the door.','','Check the projection and the window','offset before sizing a desk or bed.'","'The wardrobe measures 3.60 × 0.60 m','and stands 2.35 m high. The right end','projects another 0.50 m toward the','entry wall when facing the doors.','','The model allows 2 cm at each end.','The room depth, window and wall','projection are estimated.'")
s=s.replace("'Left and rear shelves form an L.'","'Separate from the fitted wardrobe','on sheet 4. All spans are estimates.'")
s=s.replace('pdf.save()',Path('four.py').read_text()+'\npdf.save()')
save('draw.py',s)
s=Path('model.py').read_text().replace('-.00001','-.00001').replace("item('Corner base',-1.965,-5.505,.63,.44","item('Corner base',-1.965,-5.500,.63,.43").replace('-1.96,-5.505,.86,.64,.44','-1.96,-5.4975,.86,.64,.435')
s=s.replace('bedroomStorageM2=','projectingEndDepth=Tip,bedroomStorageM2=')
save('model.py',s)
s=Path('viewer.js').read_text()
s=s.replace('let mode=', 'let mirrorOpen=false;let mode=').replace("  const xf=transforms", """  if(name==='Angled mirror'){ox=model.mirror[2][0];oy=model.mirror[2][1]}
  const xf=transforms""").replace("g.rotation.y=xf[2];g.userData","g.rotation.y=xf[2]+(name==='Angled mirror'&&mirrorOpen?-Math.PI/2:0);g.userData")
s=s.replace("}else if(layer==='Built-ins'&&", """}else if(mode==='plan'&&['Bedroom end panel','Angled bay'].includes(name)&&z>1.18)continue;
    else if(layer==='Built-ins'&&""")
s=s.replace("if(note){const e=", """$('mirrorControl').hidden=focus!==7;
 $('mirrorControl').textContent=mirrorOpen?'Close mirror door':'Open mirror door';
 if(note){const e=""")
s=s.replace("new T.Vector3(6,23,-19)","new T.Vector3(-6,18,-23)").replace("$('labelsOn').onchange=render;", """$('labelsOn').onchange=render;
$('mirrorControl').onclick=()=>{clean();$('fixed').checked=true;mirrorOpen=!mirrorOpen;rebuild();fit()};""").replace("$('reset').onclick=()=>{","$('reset').onclick=()=>{mirrorOpen=false;$('mirrorControl').textContent='Open mirror door';")
s=s.replace("at the left. Angle estimated.","on the left. The end projects about 30 cm beyond the doors.")
save('viewer.js',s)
s=Path('site.html').read_text().replace('<div id="roomInfo"></div>','<div id="roomInfo"></div><button hidden style="margin-top:8px;width:100%" id="mirrorControl">Open mirror door</button>')
save('site.html',s)
s=Path('draw.py').read_text().replace("if page==2 and i==6:","if page==2 and i==3:a,b=2.69,K-1.42\n  if page==2 and i==6:").replace('return (99+x*20','return (101+x*20')
s=s.replace('IMG_7187.MOV     /     03:20     /     03:46','IMG_7187.MOV     /     IMG_7189–7197.HEIC')
save('draw.py',s)
s=Path('viewer.js').read_text()
s=s.replace("}else if(mode==='plan'&&['Bedroom end panel'", "}else if(mode==='cut'&&['Bedroom end panel','Angled bay','Bay fittings','Angled mirror'].includes(name)){}\n    else if(mode==='plan'&&['Bedroom end panel'")
s=s.replace(" const top=mode==='plan';camera", """ const detail=mirrorOpen&&focus===7&&mode==='cut'&&$('fixed').checked;
 if(detail)p.set(2.96,1.20,-2.96);
 const top=mode==='plan';camera""").replace("focus===7?new T.Vector3(-6,18,-23)","detail?new T.Vector3(-17,11,-23):focus===7?new T.Vector3(-6,18,-23)").replace(' for(let i of [-1,1])for(let j of [-1,1])for(let z of [0,top',' if(detail){sx=1.01;sy=.55}\n for(let i of [-1,1])for(let j of [-1,1])for(let z of [0,top')
s=s.replace("textContent='Open mirror door';for(let key in transforms)delete transforms[key];clean();rebuild()","textContent='Open mirror door';for(let key in transforms)delete transforms[key];clean();rebuild();fit()")
s=s.replace("$(k).onchange=()=>{clean();rebuild()}","$(k).onchange=()=>{clean();rebuild();if(focus===7&&mirrorOpen)fit()}")
save('viewer.js',s)
s=Path('draw.py').read_text().replace("text((v+end)/2,b+BD*k/2+1,'Four doors',9,'B',mid,'center')","").replace("label(a,b,n,8.3 if i in [3,8,6] else 9.4)","label(a,b,n,8.3 if i in [3,8,6] else 9.4)")
save('draw.py',s)
s=Path('viewer.js').read_text().replace("  if(name==='Closet light'", """  if(!exporting&&mirrorOpen&&focus===7&&mode==='cut'&&$('fixed').checked&&['75 inch TV','Media console','Record cabinet','TV AC','Closet shelves','Closet side','Closet supports'].includes(name))continue;
  if(name==='Closet light'""")
save('viewer.js',s)
