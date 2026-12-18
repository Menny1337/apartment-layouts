from params import *
import json,math
from math import sin,cos,pi
H=2.60
W='f4f1e9';WH='fbfaf6'; ash='c0b9ae'; oak='ba8c62'; dark='302f30';metal='8a9093'; steel='b4babc'; coal='28292c'; black='171e24'; sage='668477';cream='efe7d8';glass='b8ddeb'; linen='d6cbb9';grey='797977';stone='b3ada4';teal='427469'
parts=[];walls=[];openings=[];floors=[];furn=[];# Second film
rooms=[]
def group(name,layer='Built-ins'):
 global g
 g=[name,layer,[]];parts.append(g)
def box(x,y,z,w,d,h,c,r=0,shape='b',a=0):
 if min(w,d,h)<=.0001:return
 g[2].append([x,y,z,w,d,h,c,r,shape,a])
def rect(x,y,u,v,z,h,c,r=0):box((x+u)/2,(y+v)/2,z,u-x,v-y,h,c,r)
def cyl(x,y,z,w,d,h,c):box(x,y,z,w,d,h,c,0,'c')
def ball(x,y,z,w,d,h,c):box(x,y,z,w,d,h,c,0,'e')
def floor(x,y,u,v,t='Main'):
 floors.append([x,y,u,v,t])
 group(t+' floor '+str(len(floors)),'Floors')
 rect(x,y,u,v,-.12,.115,'928d85')
 # tile grid
 for i in range(math.floor(x/.6),math.ceil(u/.6)):
  for j in range(math.floor(y/.6),math.ceil(v/.6)):
   col=['aca79f','aaa59d','aea9a1','aba79f'][(i*3+j*j+j*i)%4] if t!='Bath' else 'e2dbcb'
   rect(max(i*.6+.0016,x),max(j*.6+.0016,y),min((i+1)*.6-.0016,u),min((j+1)*.6-.0016,v),-.005,.005,col)
# The wall faces bound the rooms. Door reveals have their own floor sections.
roomrects={}
def area(n,*rects):
 roomrects[n]=rects
 for bounds in rects:floor(*bounds,n)
area('Living room',(-LW,.02,0,L-1.60),(-LW+.09,L-1.60,-.09,L))
area('Entry',(-2.28,K,0,.02))
area('Kitchen',(KX,KY,KE,K-.31),(-1.47,K-.31,KE,K-.21),(KX,K-.21,KE,K))
area('Laundry',(KE,KCUT,KR,K))
area('Room 2',(.12,Y,R,Y+DW+.69),(.235,Y+DW+.69,R,Y+DW+1.34),(.12,Y+DW+1.34,R,-.12))
area('Hall',(.12,0,1,2.60))
area('Bath',(1.10,0,4.48,1.71),(2.35,1.71,4.48,2.60))
area('Bedroom',(.12,2.72,3.92,5.72))
area('Closet',(.12,5.83,C,B))
area('WC',(1.12,1.83,2.23,2.60))
def wall(n,ax,k,l,u,t,holes=[],outer=False):
 # axis along x or y
 def blk(a,b,z,h,c,depth=t,offset=0,r=0):
  if ax=='x':box((a+b)/2,k+offset,z,b-a,depth,h,c,r)
  else:box(k+offset,(a+b)/2,z,depth,b-a,h,c,r)
 def strip(a,b):
  if b-a<.001:return
  group(n+' '+str(len(walls)+1),'Walls')
  walls.append([ax,k,a,b,t,outer]);blk(a,b,0,H,W)
  blk(a,b,.002,.073,'99958e',t+.013)
 last=l
 for typ,a,b,s,top,count in holes:
  strip(last,a)
  openings.append([typ,ax,k,a,b,t,s,top,count])
  group(typ+' / '+n,'Windows' if typ=='Window' else 'Doors')
  if s:blk(a,b,0,s,W)
  blk(a,b,top,H-top,W)
  if typ=='Window':
   blk(a,b,s-.02,.045,WH,t+.045)
   blk(a,b,s,.055,WH,.095);blk(a,b,top-.045,.045,WH,.095)
   for j in range(count+1):
    p=a+.021+(b-a-.042)*j/count
    blk(p-.021,p+.021,s,top-s,WH,.08)
   blk(a+.025,b-.025,s+.045,top-s-.085,glass,.012)
   if top-s>1.6:blk(a,b,s+.87,.036,WH,.065)
  else:
   if ax=='x':floor(a,k-t/2,b,k+t/2,'Threshold')
   else:floor(k-t/2,a,k+t/2,b,'Threshold')
   group(typ+' casing '+n,'Doors')
   if typ!='Passage':
    blk(a-.035,a,.001,top,WH,t+.04);blk(b,b+.035,.001,top,WH,t+.04);blk(a-.035,b+.035,top,.045,WH,t+.04)
   if typ=='Entry':
    blk(a,b,0,top,WH,.05);blk(a+.04,b-.04,.055,top-.095,W,.012,.03)
    blk(b-.14,b-.085,.93,.19,metal,.04,.05)
    blk(b-.22,b-.1,1.02,.025,coal,.032,.082)
   if typ=='Bath':
    blk(a,b,top+.07,.32,'a3b3b4',t+.007)
  last=b
 strip(last,u)
def win(a,b,s,top,count):return ('Window',a,b,s,top,count)
def door(name,a,b,h=2.03):return(name,a,b,0,h,0)
wall('Living glazing','x',L+.1,-LW-.2,.12,.20,[win(-LW+.09,-.09,.30,2.40,4)],True)
wall('Closet back','x',B+.1,-.03,C+.20,.2,[],True)
wall('Closet side','y',.045,L+.20,B,.15,[],True)
wall('Sofa side','y',-LW-.10,.02,L,.2,[],True)
wall('Living left pier','y',-LW+.045,L-1.6,L,.09)
wall('Living right pier','y',-.045,L-1.6,L,.09)
wall('Console return','x',-.08,-LW-.20,-2.48,.2,[],True)
wall('Front','y',-2.38,K-3.04,.02,.2,[door('Entry',K+.28,K+1.18,1.90)],True)
wall('Kitchen back','x',K-3.14,-2.48,KE+.20,.2,[],True)
wall('Kitchen side','y',KE+.10,KY,KCUT-.20,.2,[win(KY+.028,KCUT-.224,.91,2.56,2)],True)
wall('Utility return','x',KCUT-.10,KE,KR+.2,.20,[win(KE+.05,KR-.02,.34,2.57,2)],True)
wall('Laundry light','y',KR+.1,KCUT,K,.20,[win(KCUT+.03,K-.34,.32,2.57,3)],True)
wall('Kitchen divider','x',K-.26,-2.28,-1.47,.10)
wall('Room 2 back','x',Y-.06,.12,max(R+.2,KR+.2),.12,[],True)
wall('Room 2 window','y',R+.10,Y,-.12,.20,[win(winmid-.46,winmid+.46,1.05,2.01,2)],True)
wall('Room 2 projection','y',.1775,Y+DW+.69,Y+DW+1.34,.115)
wall('TV spine','y',.06,K,L,.12,[door('Passage',0,.90,2.10)])
wall('Room 2 entry','x',-.06,.12,max(R+.20,4.68),.12,[door('Room 2',.21,.91)])
wall('Bathroom entry','y',1.05,0,1.71,.10,[door('Bath',.69,1.33)])
wall('WC partition','x',1.77,1,2.23,.12)
wall('WC return','y',2.29,1.71,2.60,.12)
wall('WC entry','y',1.06,1.83,2.60,.12,[door('Separate WC',1.895,2.535,2.0)])
wall('Bathroom glazing','y',4.58,0,2.60,.20,[win(.06,2.54,.85,2.57,4)],True)
wall('Bedroom entry','x',2.66,.12,4.68,.12,[door('Bedroom',.20,.93)])
wall('Bedroom side','y',4.02,2.72,5.72,.2,[win(3.57,4.65,1.21,2.04,2)],True)
wall('Headboard','x',5.82,C,4.12,.20,[win(2.07,3.19,1.21,2.04,2)],True)
wall('Closet','x',5.775,.12,C,.11,[door('Closet',*cldoor)])
wall('Closet return','y',C+.1,5.92,B,.20,[],True)
group('WC leaf','Door leaves');box(1.045,2.215,0,.032,.64,1.99,WH);box(1.013,2.03,.975,.068,.125,.027,metal)
group('Room 2 leaf','Door leaves');box(.225,-.432,0,.033,.696,2.015,W);box(.249,-.686,.972,.067,.13,.032,metal)
group('Bathroom leaf','Door leaves');box(1.39,1.31,0,.634,.033,2.015,W);box(1.62,1.28,.972,.12,.06,.032,metal)
group('Bedroom leaf','Door leaves');box(.224,3.06,0,.033,.722,2.015,W);box(.26,3.32,.972,.069,.13,.032,metal)
group('Private hall soffit','Ceilings');rect(.12,0,1,2.60,2.10,.50,W)
# Furniture footprints in plan
def item(n,x,y,w,d,c,kind='rect',fixed=False):
 group(n,'Built-ins' if fixed else 'Furniture');furn.append([n,x,y,w,d,c,kind,fixed])
def legs(x,y,w,d,h,c=coal,sz=.035):
 for i in (-1,1):
  for j in (-1,1):box(x+i*(w/2-.04),y+j*(d/2-.04),0,sz,sz,h,c)
def plant(x,y,z,size):
 cyl(x,y,z,.16*size,.16*size,.17*size,cream)
 for i in range(9):
  a=i*2.4
  ball(x+cos(a)*.08*size,y+sin(a)*.08*size,z+.14*size,.109*size,.085*size,(.10+.10*(i%4)/3)*size,['44634a','718665','597453'][i%3])
def ac(n,x,y,axis):
 group(n+' AC')
 if axis=='x':
  box(x,y,2.2,.90,.21,.31,WH,.03);box(x,y,2.23,.83,.215,.032,grey)
 else:
  box(x,y,2.2,.21,.9,.31,WH,.03);box(x,y,2.23,.215,.83,.032,grey)
ac('TV',-.11,3.06,'y');ac('Room 2',R-.11,winmid,'y');ac('Bedroom',3.81,4.15,'y')
item('Woven rug',-2.12,2.52,2.12,2.90,linen,'rug')
box(-2.12,2.52,.003,2.12,2.9,.012,'cec7ba')
item('Sectional sofa',-3.13,3.21,1.04,2.86,grey,'sofa')
box(-3.13,3.21,.08,1.04,2.86,.19,'656566',.055)
box(-3.52,3.21,.19,.27,2.82,.63,grey,.06)
for i in (-1,1):box(-3.12,3.21+i*1.34,.16,1.02,.18,.48,grey,.05)
for i in (-1,0,1):
 box(-3.025,3.21+i*.833,.265,.844,.819,.19,'949393',.063)
 box(-3.365,3.21+i*.833,.45,.22,.816,.44,'888783',.08)
for i,c in [(-1,'c2b5a1'),(1,'454645')]:box(-3.17,3.21+i*1.04,.44,.21,.39,.37,c,.08,'b',i*.25)
item('Ottoman',-2.29,4.08,.62,1.02,grey)
box(-2.29,4.08,.06,.62,1.02,.385,'949393',.065)
item('Coffee table',-2.23,2.76,.45,.90,oak,'table')
legs(-2.23,2.76,.45,.9,.425,coal,.022)
box(-2.23,2.76,.425,.45,.9,.028,'b38865',.009);box(-2.23,2.76,.126,.41,.86,.022,coal);cyl(-2.2,2.53,.453,.175,.175,.025,cream)
item('Computer desk',-3.24,5.65,.70,1.60,coal,'desk')
box(-3.24,5.65,.795,.70,1.60,.036,coal,.009)
for y in [5.07,6.23]:
 box(-3.24,y,.02,.60,.08,.043,black,.014);box(-3.24,y,.052,.094,.075,.75,black)
box(-3.44,5.64,.835,.042,.69,.4,black,.015);box(-3.416,5.64,.86,.008,.655,.36,'354350');box(-3.4,5.64,.83,.16,.25,.015,metal)
box(-3.1,5.64,.833,.17,.43,.016,'555557',.007)
box(-3.22,6.17,.835,.23,.34,.025,black);box(-3.335,6.17,.84,.017,.34,.22,black)
def chair(n,x,y):
 item(n,x,y,.54,.55,coal,'chair')
 cyl(x,y,.055,.058,.058,.40,coal)
 for i in range(5):
  a=i*pi*.4;box(x+.145*cos(a),y+.145*sin(a),.05,.29,.032,.027,coal,0,'b',a);cyl(x+.27*cos(a),y+.27*sin(a),0,.044,.044,.055,black)
 box(x,y,.415,.52,.52,.115,'414043',.05);box(x,y+.222,.48,.50,.08,.48,coal,.04)
 for i in [-1,1]:
  box(x+i*.248,y,.48,.03,.04,.17,coal);box(x+i*.248,y,.64,.06,.24,.028,coal,.01)
chair('Office chair',-1.96,5.77)
item('Media console',-.215,3.87,.41,2.40,W,'cabinet',True)
for j in range(4):box(-.215,2.97+j*.60,.17,.41,.596,.37,WH,.007)
box(-.215,3.87,.54,.42,2.40,.025,stone)
plant(-.22,2.95,.565,.91)
item('75 inch TV',-.081,3.87,.064,1.6604,black,'tv',True)
box(-.081,3.87,.685,.064,1.6604,.934,black,.009)
box(-.114,3.87,.70,.003,1.631,.904,'243449')
item('Record cabinet',-.32,5.77,.4,1.36,coal,'cabinet')
legs(-.32,5.77,.40,1.36,.13);box(-.32,5.77,.13,.4,1.36,.41,coal,.012);box(-.32,5.77,.54,.41,1.36,.026,oak)
for y in [5.31,6.28]:
 box(-.32,y,.566,.25,.2,.31,black,.012);box(-.15,y,.566,.035,.47,.65,'91654b' if y<6 else '45647d')
item('Entry console',-2.95,.35,1.20,.56,oak,'table')
legs(-2.95,.35,1.20,.56,.75,coal,.025);box(-2.95,.35,.75,1.20,.56,.034,oak)
plant(-3.34,.33,.784,1.05)
group('Window returns')
for x in [-LW+.26,-.26]:
 for j in range(8):cyl(x+j*.038-.14,L-.15+.024*(-1)**j,.29,.058,.066,2.30,'d6d2ca')

def shift(names,sx=0,sy=0):
 for n,l,bs in parts:
  if n in names:
   for b in bs:b[0]+=sx;b[1]+=sy
 for f in furn:
  if f[0] in names:f[1]+=sx;f[2]+=sy
shift(['Sectional sofa','Ottoman','Woven rug','Coffee table'],dx,.36)
shift(['Entry console'],dx)
shift(['Computer desk'],dx+.035,L-6.54-.06)
shift(['Record cabinet','Office chair'],0,L-6.54-.075)
shift(['Media console','75 inch TV','TV AC'],0,.235)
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
  box(x,y,1.87,.16,.16,.20,coal,0,'wire',a)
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


# Private wing
def wardrobe(n,x1,x2,y1,y2,count,corner=0):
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
chair('Spare chair',R-.46,-1.015)
for p in g[2]:
 px,py=p[0]-(R-.46),p[1]+1.015
 p[0]=R-.46+py;p[1]=-1.015-px;p[9]-=pi/2
chair('Desk chair',R-.66,-.418)
item('Ironing board',R-1.69,-.39,1.19,.37,linen,'table')
legs(R-1.69,-.39,1.12,.34,.83,steel);box(R-1.69,-.39,.83,1.19,.37,.06,linen,.028)
group('Room 2 curtain')
for y in [winmid-.46,winmid+.46]:
 for j in range(5):cyl(R-.13+.022*(-1)**j,y+.031*(j-2),.13,.05,.05,1.96,'f1e8d8')
box(R-.12,winmid,2.09,.027,1.23,.025,coal)
group('Room 2 fan','Ceilings')
cx,cy=.12+.5*RW,-.12-.5*RD
cyl(cx,cy,2.37,.052,.052,.23,coal);cyl(cx,cy,2.29,.254,.254,.1,coal);cyl(cx,cy,2.255,.22,.22,.04,WH)
for j in range(3):
 a=2*pi*j/3;box(cx+.342*cos(a),cy+.342*sin(a),2.325,.505,.122,.029,black,.013,'b',a)
wardrobe('Bedroom wardrobe',BX,MX,MY,MY+BD,4)
mirror=[[MX,MY],[MX+Run,MY],[MX+Run,MY+Tip],[MX,MY+BD]]
item('Angled bay',MX+Run/2,MY+Tip/2,Run,Tip,cream,'angled',True)
for z,h in [(0,.067),(.465,.021),(1.875,.020),(RH-.020,.020)]:
 box(MX+Run/2,MY+(BD-.018)/2,z,Run,BD-.018,h,W,Tip-.018,'taper')
rect(MX,MY,MX+Run,MY+.015,0,RH,'d9d0c0')
rect(MX,MY+.015,MX+.016,MY+BD-.018,0,RH,'d9d0c0')
item('Bedroom end panel',MX+Run+Panel/2,MY+Tip/2,Panel,Tip,W,'cabinet',True)
for z,h in [(0,.067),(.465,.021),(1.875,.020),(RH-.020,.020)]:
 rect(MX+Run,MY,MX+Run+Panel,MY+Tip-.018,z,h,W)
rect(MX+Run,MY,MX+Run+Panel,MY+.015,0,RH,'d9d0c0')
rect(MX+Run+Panel-.017,MY,MX+Run+Panel,MY+Tip,0,RH,W)
rect(MX+Run,MY+Tip-.018,MX+Run+Panel,MY+Tip,0,RH,W)
group('Bay fittings')
box(MX+.375,MY+.307,1.735,.88,.032,.032,'72777b',.012,'b',MA)
for z in [.17,1.10,2.12]:
 box(MX+Run+.009,MY+Tip-.046,z,.044,.064,.056,metal,.004)
group('Angled mirror')
def leaf(z,h,c):
 box(MX+Run/2+.006*sin(MA),MY+(BD+Tip)/2-.006*cos(MA),z,MW,.012,h,c,0,'b',MA)
leaf(.025,RH-.042,'91aeba')
leaf(0,.025,metal)
leaf(RH-.017,.017,metal)
for j in [-1,1]:
 box(MX+Run/2+j*.246*cos(MA)+.003*sin(MA),MY+(BD+Tip)/2+j*.246*sin(MA)-.003*cos(MA),.025,.008,.015,RH-.042,'505b5f',.001,'b',MA)

item('Double bed',2.405,4.60,1.63,2.07,linen,'bed')
box(2.405,4.60,.055,1.63,2.07,.22,oak,.025);box(2.405,4.60,.275,1.62,2.06,.25,WH,.08)
box(2.405,4.30,.504,1.645,1.46,.12,'d4c6ae',.055)
for i in range(8):
 box(2.405,3.72+i*.167,.623,1.53,.012,.003,'b9aa96')
for x in [2,2.81]:box(x,5.305,.53,.67,.422,.145,WH,.068)
item('Nightstand',3.49,5.36,.41,.42,W)
box(3.49,5.36,.05,.41,.42,.45,WH,.014);cyl(3.47,5.32,.5,.10,.10,.072,coal)
item('Bedroom shelf',.265,4.3,.29,.84,W,'cabinet',True)
box(.265,4.3,.60,.29,.84,.255,W,.01);box(.15,4.34,1.19,.042,.41,.52,'b76648');cyl(.263,4.4,.855,.095,.095,.10,coal)
shift(['Double bed','Nightstand'],.17,.07)
shift(['Bedroom shelf'],0,.17)
item('Closet shelves',.12+CW/2,B-SD/2,CW-.012,SD,W,'shelves',True)
for z in [.42,.82,1.085,1.385,1.69,2.00,2.30]:
 rect(.126,B-SD,C-.006,B-.006,z,.019,WH)
 for j,c in enumerate([teal,linen,grey]):
  ww=(CW-SD)/2
  box(.12+SD+(j-0.5)*ww if j>0 else .12+SD/2,B-SD/2,z+.019,(ww if j else SD)*.87,min(SD-.04,.32),.115,c,.025)
item('Closet side',.12+SD/2,(5.83+B-SD)/2,SD,CD-SD,W,'shelves',True)
for z in [.12,.265,.42,.82,1.085,1.385,1.69,2.00,2.30]:
 rect(.126,5.837,.12+SD,B-SD,z,.019,WH)
 for j,c in enumerate([grey,linen,teal]):
  step=(CD-SD)/3
  box(.12+SD/2,5.83+step*(j+.5),z+.019,SD-.038,step*.86,.085 if z<.4 else .136,c,.022)
group('Closet supports')
for x in [.18,C-.08]:box(x,B-.018,.25,.021,.024,2.12,metal)
for y in [5.91,B-SD-.09]:box(.137,y,.10,.022,.022,2.30,metal)
group('Closet light','Ceilings');box(.12+CW*.63,5.83+CD*.48,2.574,.44,.68,.026,WH)
# bathroom
item('Vanity',2.57,.267,1.25,.52,grey,'basin',True)
box(2.57,.267,.23,1.25,.52,.60,'5a5651',.012);box(2.57,.27,.83,1.29,.54,.055,WH,.012)
box(2.57,.325,.884,.75,.29,.008,'d0d3d0',.004);cyl(2.57,.11,.885,.045,.045,.18,metal);box(2.57,.183,1.035,.033,.16,.033,steel)
box(2.57,.034,1.09,1.32,.055,.84,'abc1c7',.013);box(2.57,.07,1.99,.84,.09,.05,WH)
item('Bathroom storage',4.16,.36,.57,.69,grey,'cabinet',True)
box(4.16,.36,.04,.57,.69,.92,'655e58',.01)
item('WC',2.84,1.94,.40,.64,WH,'wc',True)
box(2.84,2.215,0,.90,.22,1.17,'b7b1a8');ball(2.84,1.898,.09,.395,.59,.347,WH)
cyl(2.84,1.915,.427,.39,.555,.045,WH);cyl(2.84,1.90,.47,.265,.365,.004,'a9b3b0')
box(2.84,2.097,.848,.2,.02,.135,steel)
item('Glass shower',3.919,1.869,1.11,.91,glass,'shower',True)
rect(3.36,1.41,4.48,2.33,.003,.023,'d4d0c8');box(3.36,1.87,.025,.014,.91,1.98,glass);box(3.68,1.42,.025,.64,.014,1.98,glass)
box(3.94,2.275,.92,.035,.035,1.26,steel);box(3.94,2.1,2.13,.036,.37,.038,steel);cyl(3.94,1.92,2.095,.255,.255,.035,steel)
group('Bathroom tile')
for x,y,w,d in [(3.42,2.587,2.13,.024),(2.79,.012,3.38,.024),(2.36,2.155,.02,.89),(1.725,1.695,1.25,.03)]:box(x,y,0,w,d,2.04,'bcb7ae')
group('Bathroom transom vent');box(2.37,1.99,2.16,.045,.47,.36,steel)
for j in range(4):box(2.40,1.99,2.17+j*.09,.055,.46,.023,grey)
# Second film
item('Separate WC bowl',1.876,1.975,.56,.37,WH,'wc2',True)
box(2.159,1.945,0,.14,.77,1.14,'a6a29e')
ball(1.864,1.975,.10,.52,.36,.34,WH)
cyl(1.855,1.975,.422,.495,.368,.046,WH);cyl(1.842,1.975,.465,.349,.247,.008,'a3b0af')
box(2.08,1.975,.887,.025,.26,.15,metal)
group('WC cabinet')
for y in [1.81,2.12]:box(2.065,y,1.46,.32,.307,.67,'dfc69d',.009)
for y in [1.936,1.994]:box(1.902,y,1.53,.023,.013,.10,black)
for y in [1.77,1.96,2.14]:plant(2.15,y,1.14,.56)
group('WC tile')
for y in [1.57,2.32]:box(1.676,y,0,1.11,.02,1.45,'aaa7a4')
group('WC grille')
box(2.216,1.99,2.16,.035,.47,.36,metal)
for j in range(4):box(2.195,1.99,2.17+j*.09,.045,.46,.023,WH)
shift(['WC','Glass shower','Bathroom transom vent','Separate WC bowl','WC cabinet','WC tile','WC grille'],0,.27)
from shapely.geometry import box as poly
from shapely.ops import unary_union
def shape(x,y,u,v):
 assert u>x and v>y,(x,y,u,v)
 return poly(*[round(c,5) for c in (x,y,u,v)])
def strip(ax,k,a,b,t):
 return shape(a,k-t/2,b,k+t/2) if ax=='x' else shape(k-t/2,a,k+t/2,b)
def union(ps):
 result=unary_union(ps)
 assert abs(sum(p.area for p in ps)-result.area)<.00001,(sum(p.area for p in ps),result.area)
 return result
outlines={n:union([shape(*bb) for bb in rects]).simplify(.000001) for n,rects in roomrects.items()}
thresholds={n:strip(*o[:5]) for n,*o in openings if n not in ['Window','Entry']}
internal=union([*outlines.values(),*thresholds.values()])
allfloor=union([shape(*bb) for *bb,t in floors])
assert abs(internal.area+.18-allfloor.area)<.00001
struct=union([strip(*w[:5]) for w in walls]+[strip(*w[1:6]) for w in openings if w[0]=='Window'])
assert allfloor.intersection(struct).area<1e-6
assert internal.geom_type=='Polygon'
assert not len(unary_union([allfloor,struct]).interiors)
rooms=[];areas=[]
for n,p in outlines.items():
 x,y,u,v=p.bounds
 rooms.append([n,(x+u)/2,(y+v)/2,round(u-x,4),round(v-y,4)])
 areas.append(round(p.area,6))
 print(n,rooms[-1][3:],areas[-1])
print('interior openings',round(sum(v.area for v in thresholds.values()),4),'Total',round(internal.area,4))
data=dict(planSource='Historic drawing, dimensions 380 x 300 cm for both room rectangles. Check current finishes.',kitchen=dict(groups=zones,windowX=KE,backY=KY,startX=KX,peninsula=PEN,width=KW,units=bays,depth=KC,oven=OVW,fridge=FRW,top=KH,measured=dict(peninsulaHeight=PH,counterHeight=KH,upperHeight=UH,cornerPair=[.4,.4],sinkUppers=[.70,.80,.38],dishwasher=DISH,oven=OVW,microwaveDepth=ND,microwaveClearHeight=Niche,ovenUpperHeight=OC,fridgeUpperHeight=FC)),mirror=mirror,refs=dict(livingWindowWH=[3.6,2.1],calculatedWindowToKitchen=AXIS,room2WardrobeWDH=[RWard,DW,RH],rightReturn=RRet,bedroomWardrobeWDH=[BW,BD,RH],mirrorWidth=MW,estimatedMirrorAngleDegrees=round(math.degrees(MA),2),projectingEndDepth=Tip,bedroomStorageM2=round(BStorage,5)),parts=parts,rooms=rooms,walls=walls,openings=openings,floors=floors,furn=furn,height=H,
 areas=areas,total=round(internal.area,6),reveals=round(sum(p.area for p in thresholds.values()),6),boundaries={n:list(p.exterior.coords) for n,p in {**outlines,**{'Opening '+k:v for k,v in thresholds.items()}}.items()})
json.dump(data,open('geo.json','w'),separators=(',',':'))
print(len(parts),sum(len(p[2]) for p in parts))
