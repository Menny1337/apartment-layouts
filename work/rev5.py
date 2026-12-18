from pathlib import Path
def src(f):return Path('rev4',f).read_text()
def save(f,s):Path(f).write_text(s)
s=src('params.py').replace('KH=.90','KH=.91')
s+="""
# IMG_7206. Widths are cabinet modules, including door reveals.
PH=1.11
UH=.78
U0=KH+.60
U1=U0+UH
UD=round(OV0-KY-.80,4)
u1=KX+UD
u2=u1+.38
u3=u2+.80
u4=u3+.70
TH=2.34
OC=.49
FC=.38
Niche=.50
ND=.60
OT=TH-OC
FT=TH-FC
NTop=OT-.018
NBottom=NTop-Niche
OvenTop=NBottom-.018
OvenBottom=OvenTop-.60
assert .30 < UD < .42
assert abs((OV0-KY-UD)/2-.40)<1e-6
"""
save('params.py',s)
s=src('kitchen.py')
s=s[:s.index('U0=1.50')]+s[s.index("group('Sink upper cabinets')"):]
s=s.replace('1.966','1.98').replace('2.045','2.06').replace('u1,u2,KY+UD,U0,U1,.20','u1,u2,KY+UD,U0,U1,.25')
s=s.replace('DSX,KY+.048,1.414,.61','(u3+u4)/2,KY+.048,1.414,.676').replace('x=DSX+.237','x=(u3+u4)/2+.237')
s=s.replace('DISH-.008','DISH').replace('DISH-.009','DISH-.003')
s=s.replace("group('Utensil rail')","""for i in range(3):cyl(u3+.46+.075*i,KY+.22,U0+.506,.062,.062,.145,steel)
group('Utensil rail')""")
s=s.replace('box(x,KY+.059,1.256','box(x,KY+.059,1.256').replace("zone('uppers')","""box(u3+.1,KY+.061,1.257,.139,.021,.168,'da8b42',.009)
zone('uppers')""")
s=s[:s.index('rect(KX,OV0,xf-.024')]+"""rect(KX,OV0,xf-.024,FR0,.103,OvenTop-.103,rim)
for a,b in [(.103,.408),(.408,OvenBottom)]:sidefront(OV0,FR0,xf,a,b,.45)
box(xf-.009,oy,OvenBottom,.032,OVW,.60,'15181b',.005)
box(xf+.011,oy,OvenBottom+.044,.012,OVW-.08,.358,'31383b',.004)
for z in [.127,.214]:box(xf+.018,oy,OvenBottom+z,.003,.488,.005,'686864')
box(xf+.018,oy,OvenTop-.152,.04,OVW-.024,.027,steel,.005)
box(xf+.006,oy,OvenTop-.122,.008,OVW-.012,.118,steel,.004)
box(xf+.012,oy,OvenTop-.108,.008,OVW-.071,.087,black,.005)
for o in [-.181,.181]:box(xf+.017,oy+o,OvenTop-.096,.037,.059,.059,darksteel,.016)
box(xf+.012,oy,OvenTop-.085,.021,.115,.045,'0d1011')
group('Microwave niche')
for y in [OV0+.009,FR0-.009]:box(xf-ND/2,y,OvenTop,ND,.018,OT-OvenTop,WH)
rect(xf-ND,OV0,xf,FR0,OvenTop,.018,WH)
rect(xf-ND,OV0,xf,FR0,NTop,.018,WH)
rect(KX,OV0,xf-ND,FR0,NBottom,Niche,rim)
rect(KX+.1,OV0+.052,xf-.05,FR0-.052,NBottom,.287,'232324',.008)
box(xf-.044,oy-.04,NBottom+.037,.015,.362,.21,'11171b',.005)
for z in [.043,.116]:box(xf-.041,oy+.188,NBottom+z,.02,.045,.045,metal,.01)
group('Over-oven cabinet')
rect(KX,OV0,xf-.02,FR0,OT,OC,rim)
sidefront(OV0,FR0,xf,OT,TH,.452,OT+.095)
"""+s[s.index("base('Refrigerator'"):]
s=s.replace('rect(KX,FR0,xf-.02,FR1,1.905,.435,rim)',"group('Over-fridge cabinet')\nrect(KX,FR0,xf-.02,FR1,FT,FC,rim)").replace('xf,1.905,2.34,.69,1.995','xf,FT,TH,.69,FT+.09')
s=s.replace('KT-.025,.90','KT-.025,KH').replace('KT-.025,1.005','KT-.025,KH+.105').replace('KY+.169,.90','KY+.169,KH').replace('KY+.169,1.109','KY+.169,KH+.209').replace('KY+.169,.956','KY+.169,KH+.056')
s=s.replace("rect(PEN+.045,K-1.03,KE,K,.103,KH-.143,face)","rect(PEN+.045,K-1.03,KE,K,.103,PH-.143,face)").replace('PEN+.02,.103,KH-.04','PEN+.02,.103,PH-.04').replace('slab(PEN,K-1.17,KE,K)','rect(PEN,K-1.17,KE,K,PH-.04,.04,quartz,.002)')
s=s.replace("zone('island')","""zone('island')""").replace("group('Three pendants')","""# Shelf supports above the raised counter
group('Three pendants')""")
# Match the height of the lowest shelf to the riser below it.
s=s.replace('[1.265,1.54,1.838]','[1.47,1.724,1.986]').replace('K-.109,1.57,','K-.109,1.753,').replace('K-.109,1.867,','K-.109,2.015,').replace('K-.1,1.295','K-.1,1.499')
save('kitchen.py',s)
s=src('kbuild.py').replace('Study 04','Study 05').replace("'04 &nbsp;'","'05 &nbsp;'").replace('STUDY 04','STUDY 05').replace("replace('OF 4','OF 5')","replace('OF 4','OF 6')")
s=s.replace('fridge=FRW,top=KH','fridge=FRW,top=KH,measured=dict(peninsulaHeight=PH,counterHeight=KH,upperHeight=UH,cornerPair=[.4,.4],sinkUppers=[.70,.80,.38],dishwasher=DISH,oven=OVW,microwaveDepth=ND,microwaveClearHeight=Niche,ovenUpperHeight=OC,fridgeUpperHeight=FC)').replace('worktopHeightM:kit.top','measuredMetres:kit.measured,worktopHeightM:kit.top')
s=s.replace('[(cuts[4],cuts[5]),(cuts[5],cuts[7]),(cuts[7],KX+.34)]','[(u1,u2),(u2,u3),(u3,u4)]').replace('KY+.34','KY+UD').replace('OV0)/2,.34','OV0)/2,UD').replace('/2,OV0,.34','/2,OV0,UD')
s=s.replace("The near wall and suspended fittings are hidden for visibility.","The peninsula is 111 cm high, 20 cm above the main counter. Suspended fittings and the near wall are hidden in this view.").replace("From the window end in cm  ·  '+kit.units.map(v=>Math.round(v*1000)/10).join(' / ')", "Upper cabinets 78 cm high. From left to right, 70 cm open shelves, an 80 cm cupboard and a 38 cm door. Dishwasher 60 cm wide.'")
s=s.replace("Two drawers, oven, microwave recess and upper cabinet beside the four-door fridge.","Two 40 cm corner doors. Oven 60 cm wide. Microwave recess ≈ 50 cm high × 60 cm deep. Doors above the oven and fridge are 49 and 38 cm high.").replace("Double base cabinet with projecting worktop, three oak shelves and three pendant lights.","Peninsula top 111 cm above the floor. The cabinet depth, overhang and shelf positions are estimated.")
s=s.replace("Window return 65 × 121 cm. Cabinet widths include estimates.","Counter height 91 cm. Window return 65 × 121 cm.")
save('kbuild.py',s)
s=src('kprint.py').replace("193,'90'","193,'91'").replace("193-2.27*50,x0+KW*50+7,193-1.5*50,'77'","193-U1*50,x0+KW*50+7,193-U0*50,'78'")
s=s.replace('chain(bays,201',"""for aa,bb,ww in [(u4,u3,'70'),(u3,u2,'80'),(u2,u1,'38')]:
 measure(x0+(KE-aa)*50,71,x0+(KE-bb)*50,71,ww)
for xx in [u4,u3,u2,u1]:
 line(x0+(KE-xx)*50,72.5,x0+(KE-xx)*50,193-U1*50-.3,mid,.15)
chain(bays,201""")
s=s.replace("chain([MD,OV0-KT","""for i in range(2):
 xx=20+UD*50+i*20
 measure(xx,250,xx+20,250,'40')
chain([MD,OV0-KT""")
s=s.replace('STUDY 04','STUDY 05').replace('5 OF 5','5 OF 6').replace("IMG_7198–7203.HEIC     /     IMG_7204.MOV","IMG_7198–7203.HEIC     /     IMG_7204.MOV     /     IMG_7206.MOV")
s=s.replace("'Heights and unmeasured widths are estimates. The elevation','shows the fridge opening including clearance. Confirm all spans','on site before ordering cabinetry.'","'The 91 cm worktop, 78 cm uppers, 60 cm dishwasher and 60 cm','oven are measured. See sheet 6 for the peninsula, appliance','openings and a guide to which dimensions are estimated.'")
s=s.replace("   if axis==0:", """   if axis==2:
    pos=K-y
    length=d
    depth=-x+w/2
    if name=='Kitchen splashback':continue
   elif axis==0:""")
save('kprint.py',s+Path('ksix.py').read_text())

