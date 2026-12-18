# Photo-based kitchen. Distinct part groups for cabinet fronts and appliances.
ks=len(parts)
face='f5f5f3'; rim='c1c1bf'; sil='999a9c'; quartz='958d83'; toe='807d76'; darksteel='4e4d4d'
zones={}
def zone(n):
 global start
 zones[n]=[v[0] for v in parts[start:]]
 start=len(parts)
start=ks
def base(name,x,y,u,v,kind='counter'):
 item(name,(x+u)/2,(y+v)/2,u-x,v-y,face,kind,True)
def pull(x,y,z,length,normal='y',sign=1,vertical=False):
 if normal=='y':
  box(x,y+sign*.037,z-.008,.016 if vertical else length,.016,length if vertical else .016,'737577',.005)
  for j in (-1,1):box(x+(0 if vertical else j*length*.38),y+sign*.018,z+(j*length*.38 if vertical else 0)-.007,.015,.038,.014,sil)
 else:
  box(x+sign*.037,y,z-.008,.016,.016 if vertical else length,length if vertical else .016,'737577',.005)
  for j in (-1,1):box(x+sign*.018,y+(0 if vertical else j*length*.38),z+(j*length*.38 if vertical else 0)-.007,.038,.015,.014,sil)
def front(x1,x2,y,z1,z2,length=.25,pz=None):
 box((x1+x2)/2,y-.01,z1+.002,abs(x1-x2)-.005,.02,z2-z1-.004,face,.002)
 if length:pull((x1+x2)/2,y,z2-.085 if pz==None else pz,length)
def sidefront(y1,y2,x,z1,z2,length=.25,pz=None,sign=1):
 box(x-sign*.01,(y1+y2)/2,z1+.002,.02,y2-y1-.005,z2-z1-.004,face,.002)
 if length:pull(x,(y1+y2)/2,z2-.085 if pz==None else pz,length,'x',sign)
def slab(a,b,c,d):rect(a,b,c,d,KH-.04,.04,quartz,.002)
def basebox(a,b,c,d):
 rect(a+.014,b+.013,c-.014,d-.042,0,.103,toe)
 rect(a,b,c,d-.044,.103,KH-.143,rim)
# Long worktop. Leave actual cutouts for the pair of sinks.
base('Kitchen counter',KX,KY,KE,KT)
basebox(KX,KY,cuts[7],KT);basebox(cuts[4],KY,KE,KT)
rect(cuts[7],KY,cuts[5],KT-.064,0,.103,toe)
rect(cuts[7],KY,cuts[5],KT-.041,.103,.021,face)
for x in [cuts[7]+.01,cuts[5]-.01]:box(x,KY+MD/2-.02,.103,.02,MD-.043,KH-.143,face)
by=KY+.33;bw=min(.366,SINK/2-.038);bd=.395
xa,xb=sorted(SNX)
slab(KX,KY,KE,by-bd/2);slab(KX,by+bd/2,KE,KT)
for a,b in [(KX,xa-bw/2),(xa+bw/2,xb-bw/2),(xb+bw/2,KE)]:slab(a,by-bd/2,b,by+bd/2)
for j,name in [(1,'Wide base door'),(2,'Narrow base door'),(5,'Sink door A'),(6,'Sink door B')]:
 group(name)
 front(cuts[j],cuts[j+1],KT-.02,.103,KH-.04,.33 if j==1 else .24)
group('Three hob drawers')
for a,b in zip([.103,.405,.705],[.405,.705,KH-.04]):front(cuts[3],cuts[4],KT-.02,a,b,HB*.68,(a+b)/2 if a>.7 else b-.084)
group('Graphite dishwasher')
box(DSX,KT-.316,.01,DISH,.587,KH-.055,darksteel,.008)
box(DSX,KT-.023,.04,DISH-.003,.022,.075,coal)
box(DSX,KT-.021,.72,DISH-.003,.022,.135,'393939')
box(DSX,KT-.009,.782,.148,.015,.045,'151516',.005)
box(DSX+.164,KT-.008,.779,.122,.013,.042,black,.003)
for i in range(4):box(DSX+.127+i*.023,KT,.781,.008,.004,.004,steel)
for j,x in enumerate(SNX):
 group('Stainless sink '+str(j+1))
 rect(x-bw/2,by-bd/2,x+bw/2,by+bd/2,KH-.16,.01,metal)
 for i in (-1,1):
  box(x+i*(bw/2-.003),by,KH-.16,.006,bd,.161,sil)
  box(x,by+i*(bd/2-.003),KH-.16,bw,.006,.161,sil)
  box(x+i*bw/2,by,KH,.014,bd+.012,.006,steel,.003)
  box(x,by+i*bd/2,KH,bw,.014,.006,steel,.003)
 cyl(x,by,KH-.15,.052,.052,.003,coal)
 cyl(x,KY+.091,KH,.038,.038,.258,'878c90')
 box(x,KY+.171,KH+.238,.029,.183,.03,metal,.012)
 cyl(x,KY+.25,KH+.213,.029,.029,.041,sil)
 box(x-.044,KY+.09,KH+.077,.092,.016,.014,metal,.005)
group('Five burner hob')
box(HBX,by,KH,.70,.49,.022,steel,.012)
for off,yy,rad in [(-.235,-.098,.057),(-.235,.12,.045),(.235,-.098,.043),(.235,.12,.057),(0,.028,.078)]:
 x=HBX+off
 cyl(x,by+yy,KH+.022,2*rad,2*rad,.019,'282828')
 for j in range(4):
  ang=j*pi/2
  box(x+.073*cos(ang),by+yy+.073*sin(ang),KH+.027,.066,.014,.032,coal,.003,'b',ang)
for i in range(5):cyl(HBX+(i-2)*.059,by+.206,KH+.02,.033,.033,.035,coal)
# ceramic wall and staggered subway tile joints
group('Kitchen splashback')
for j in range(6):
 a=KX
 while a<KE-.001:
  b=min(KE,a+(.1 if (j%2 and a==KX) else .20))
  rect(a+.001,KY,b-.001,KY+.013,KH+.10*j,.098,'efece6',.004)
  a=b
 for i in range(6):
  a=KY+.20*i
  rect(KX,a+.001,KX+.013,min(a+.199,OV0),KH+.10*j,.098,'efece6',.004)
for x in [HBX+.52,SNX[1]-.26,KE-.52]:
 box(x,KY+.022,1.095,.083,.019,.076,WH,.005);box(x,KY+.034,1.11,.05,.009,.046,sil,.006)
zone('bases')
# Wall cabinets run only along the sink end, then turn the corner.
group('Sink upper cabinets')
rect(KX,KY,u3,KY+UD-.021,U0,U1-U0,rim)
front(u1,u2,KY+UD,U0,U1,.25,U0+.083)
front(u2,u3,KY+UD,U0,1.98,(u3-u2)*.78,U0+.081)
front(u2,u3,KY+UD,1.98,U1,(u3-u2)*.78,2.06)
group('Open crockery shelves')
rect(u3,KY,u4,KY+.015,U0,U1-U0,'dddcd6')
for x in [u3+.009,u4-.009]:box(x,KY+UD/2,U0,.018,UD,U1-U0,WH)
for z in [U0,U0+.233,U0+.488,U1-.018]:rect(u3,KY,u4,KY+UD,z,.018,WH)
for j in range(4):
 x=u3+.08+.13*j
 cyl(x,KY+.245,U0+.018,.088,.088,.118,[teal,WH,coal,steel][j])
 cyl(x,KY+.245,U0+.135,.071,.071,.003,grey)
for i in range(5):cyl(u3+.18,KY+.181,U0+.251+.017*i,.215,.215,.016,linen if i%2 else WH)
for i in range(2):cyl(u4-.12-i*.097,KY+.22,U0+.251,.083,.083,.119,WH if i else sage)
for j in range(3):
 box(u3+.265,KY+.174,U0+.506+.062*j,.214,.155,.058,'c0cecd',.01)
 box(u3+.265,KY+.174,U0+.559+.062*j,.217,.158,.009,'628da0')
for i in range(3):cyl(u3+.46+.075*i,KY+.22,U0+.506,.062,.062,.145,steel)
group('Utensil rail')
box((u3+u4)/2,KY+.048,1.414,.676,.016,.016,metal)
for i in range(5):
 x=(u3+u4)/2+.237-i*.072
 box(x,KY+.059,1.256,.019,.018,.157,[teal,black,'c99b43','bd5355',coal][i],.005)
 ball(x,KY+.058,1.16,.051,.024,.108,coal)
box(u3+.1,KY+.061,1.257,.139,.021,.168,'da8b42',.009)
zone('uppers')

# Right-hand return and appliance wall
base('Corner base',KX,KT,KX+KC,OV0)
rect(KX,KT,KX+KC-.08,OV0,0,.103,toe)
rect(KX,KT,KX+KC-.041,OV0,.103,KH-.143,rim)
sidefront(KT,OV0,KX+KC-.02,.103,KH-.04,.235)
slab(KX,KT,KX+KC,OV0)
group('Corner wall pair')
rect(KX,KY+UD,KX+UD-.02,OV0,U0,U1-U0,rim)
um=(KY+UD+OV0)/2
for j,(a,b) in enumerate([(KY+UD,um),(um,OV0)]):
 sidefront(a,b,KX+UD,U0,U1,0)
 pull(KX+UD,um+(.05 if j else -.05),U0+.18,.256,'x',1,True)
zone('corner')
base('Oven stack',KX,OV0,KX+KC,FR0,'cabinet')
xf=KX+KC-.02;oy=(OV0+FR0)/2
rect(KX,OV0,xf-.055,FR0,0,.103,toe)
rect(KX,OV0,xf-.024,FR0,.103,OvenTop-.103,rim)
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
base('Refrigerator',KX,FR0,KX+.79,FR1,'cabinet')
fy=(FR0+FR1)/2
rect(KX+.02,fy-FRW/2,KX+.699,fy+FRW/2,.02,1.835,'4d4d4e',.007)
for j in [-1,1]:
 for a,b in [(.038,.777),(.79,1.861)]:
  box(KX+.74,fy+j*(FRW/4+.002),a,.089,FRW/2-.009,b-a,'b1acaa',.009)
  box(KX+.783,fy+j*.021,a+.006,.014,.018,b-a-.012,'706e6e',.004)
group('Over-fridge cabinet')
rect(KX,FR0,xf-.02,FR1,FT,FC,rim)
sidefront(FR0,FR1,xf,FT,TH,.69,FT+.09)
zone('tower')
item('Entry storage',-1.935,K-.105,.64,.21,W,'cabinet',True)
for z in [.24,.72,1.22,1.96]:box(-1.935,K-.105,z,.64,.21,.265,W,.007)
plant(-2.06,K-.123,1.50,.83)
zone('entry')
# Left window return
base('Kitchen return',KE-WD,KT,KE,KT+WR)
rect(KE-WD+.08,KT,KE,KT+WR,0,.103,toe)
rect(KE-WD+.042,KT,KE,KT+WR,.103,KH-.143,face)
sidefront(KT,KT+WR,KE-WD+.02,.103,KH-.04,.32,None,-1)
slab(KE-WD,KT,KE,KT+WR)
group('Window blind')
for i in range(16):box(KE-.023,KY+.605,1.293+i*.079,.015,1.154,.052,'eeeae2')
box(KE-.023,KY+.605,1.262,.018,1.159,.025,metal)
box(KE-.023,KY+.605,2.50,.071,1.158,.06,WH,.018)
group('Kettle and grill')
box(KE-.178,KT-.025,KH,.25,.29,.105,coal,.018)
box(KE-.178,KT-.025,KH+.105,.25,.29,.032,steel,.011)
cyl(KE-.794,KY+.169,KH,.166,.166,.209,'89989a')
cyl(KE-.794,KY+.169,KH+.209,.164,.164,.026,coal)
box(KE-.894,KY+.169,KH+.056,.026,.027,.162,coal,.009)
box(HBX+.93,KY+.028,1.45,.453,.036,.042,steel)
plant(HBX+.822,KY+.093,1.374,.39)
for i in range(8):ball(HBX+.822+.027*cos(i*2),KY+.104,1.355-i*.031,.052,.048,.063,'587641')
zone('window')
# Peninsula faces the fridge. Two equal doors under the overhanging top.
base('Laundry peninsula',PEN,K-1.17,KE,K)
rect(PEN+.08,K-1.004,KE,K,0,.103,toe)
rect(PEN+.045,K-1.03,KE,K,.103,PH-.143,face)
for j in range(2):sidefront(K-1.03+j*.515,K-.515+j*.515,PEN+.02,.103,PH-.04,.306,None,-1)
rect(PEN,K-1.17,KE,K,PH-.04,.04,quartz,.002)
group('Three oak shelves')
for z in [1.47,1.724,1.986]:
 rect(PEN+.018,K-.194,KE-.006,K,z,.029,oak)
plant(PEN+.117,K-.109,1.753,.375)
plant(KE-.107,K-.109,2.015,.47)
for i in range(5):
 x=PEN+.095+.122*i
 box(x,K-.1,1.499,.087,.085,.105+i*.013,[grey,linen,coal,WH,steel][i],.006)
# Shelf supports above the raised counter
group('Three pendants')
box(PEN+.335,K-.624,2.564,.05,.896,.036,coal)
for i in range(3):
 x=PEN+.335;y=K-.235-.39*i
 cyl(x,y,2.058,.009,.009,.508,black)
 cyl(x,y,2.005,.055,.055,.072,coal);ball(x,y,1.921,.063,.063,.093,'ffedcb')
 for j in range(12):
  a=j*pi/6
  for level,rad in enumerate([.055,.073,.083,.074,.046]):
   box(x+rad*cos(a),y+rad*sin(a),1.873+level*.039,.006,.006,.042,coal)
 cyl(x,y,1.868,.109,.109,.006,coal)
zone('island')
base('Washing machine',KE,K-.707,KE+.686,K,'washer')
rect(KE,K-.675,KE+.686,K,.87,.026,WH)
for x in [KE+.01,KE+.676]:box(x,K-.336,.005,.02,.672,.865,WH)
box(KE+.343,K-.339,.012,.609,.625,.84,WH,.009)
ball(KE+.343,K-.658,.171,.431,.092,.431,'858788')
ball(KE+.343,K-.679,.208,.349,.061,.349,'363c40')
box(KE+.343,K-.665,.73,.545,.027,.101,'dbdddc')
for j in [-1,1]:
 box(KE+.343+j*.166,K-.699,0,.326,.016,.863,WH,.002)
 box(KE+.343+j*.033,K-.72,.622,.014,.029,.172,cream)
zone('washer')
base('Basket trolley',.012,K-.438,.533,K,'cabinet')
rect(.012,K-.438,.533,K,.77,.02,WH)
for x in [.025,.52]:
 for y in [K-.425,K-.013]:box(x,y,.012,.016,.016,.76,WH)
for z in [.09,.31,.53]:
 rect(.029,K-.412,.51,K-.019,z,.018,WH)
 for j in range(5):box(.27,K-.414,z+j*.033,.486,.007,.005,steel)
 for i in range(12):box(.037+i*.042,K-.414,z,.005,.006,.133,steel)
box(.713,K-.181,0,.31,.35,.586,'454746',.02)
zone('cart')

