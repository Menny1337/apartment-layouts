import json,math,random,copy
from math import sin,cos,pi
D=json.load(open('base.json'));random.seed(15)
P=D['parts'];F=D['furn']
def at(name):return next(b for n,l,b in P if n==name)
def remove(*names):
 P[:]=[a for a in P if a[0] not in names];F[:]=[a for a in F if a[0] not in names]
def group(n,layer='Built-ins'):
 global b
 b=[];P.append([n,layer,b])
def item(n,x,y,w,d,c,k='rect',fixed=False):
 group(n,'Built-ins' if fixed else 'Furniture');F.append([n,x,y,w,d,c,k,fixed])
def B(x,y,z,w,d,h,c,r=0,a=0,t='b'):
 b.append([x,y,z,w,d,h,c,r,t,a])
def C(x,y,z,w,d,h,c,a=0): B(x,y,z,w,d,h,c,0,a,'c')
def E(x,y,z,w,d,h,c,a=0): B(x,y,z,w,d,h,c,0,a,'e')
def move(n,x,y,turn=0):
 fp=next(f for f in F if f[0]==n)
 for box in at(n):
  u,v=box[0]-fp[1],box[1]-fp[2];box[0]=x+u*cos(turn)-v*sin(turn);box[1]=y+u*sin(turn)+v*cos(turn);box[9]+=turn
 fp[1:3]=x,y
 if abs(sin(turn))>.9:fp[3:5]=fp[4],fp[3]
remove('Room 2 wardrobe','Wardrobe return','Bedroom wardrobe','Angled bay','Angled mirror','Bedroom end panel','Bay fittings',
'Spare chair','Desk chair','Ironing board','Bedroom shelf','Nightstand','Entry console','Woven rug','Sectional sofa','Ottoman','Coffee table','Media console','Record cabinet')
D['mirror']=[];D['refs']={k:v for k,v in D['refs'].items() if k in ['livingWindowWH','calculatedWindowToKitchen']}
D['rooms'][0][0]='Living & dining';D['rooms'][4][0]='Office';D['rooms'][7][0]='Main bedroom';D['rooms'][8][0]='Walk-in'

wal='794931';darkwood='513425';grain='986641';ink='242424';iron='373739';brass='cb9955';glow='ffce84';bone='e4d9c3';latte='b7a58d';moss='5c6552';clay='a85837';linen='cdc1b0';fog='a39d92';shade='484944';plaster='bcb3a5';stone='cab69a'
random.seed(3)
def books(x,y,z,count=7,axis=0,scale=1):
 for j in range(count):
  w=.029*scale;h=random.uniform(.132,.211)*scale;color=random.choice([iron,latte,bone,clay,moss,ink])
  if axis:B(x,y+j*w,z,.14*scale,w-.001,h,color,.002);B(x+.071*scale,y+j*w,z+h*.76,.002,w*.65,.006,brass)
  else:B(x+j*w,y,z,w-.001,.14*scale,h,color,.002);B(x+j*w,y-.071*scale,z+h*.76,w*.65,.002,.006,brass)
def vase(x,y,z,h,c=clay):
 E(x,y,z,h*.74,h*.74,h*.83,c);C(x,y,z+h*.67,h*.24,h*.24,h*.33,c)
 C(x,y,z+h*.998,h*.17,h*.17,.002,ink)
def plant(x,y,z,h=.34):
 r=h*.41
 C(x,y,z,r,r,h*.37,'93836e');C(x,y,z+h*.37,r*.89,r*.89,.006,darkwood)
 for j in range(12):
  a=2.4*j
  E(x+cos(a)*h*.18,y+sin(a)*h*.18,z+h*.35,h*.39,h*.14,h*random.uniform(.19,.62),['536346','36442a','697350'][j%3],a)
def art(x,y,z,w,h,side='x',opt=0):
 def block(u,v,s,t,th,col,l=0,oval=False):
  u=(u-.5)*w;v=z+v*h
  if opt==0: u=-u
  if side=='x':args=(x+l,y+u,v,th,s*w,t*h)
  elif side=='-x':args=(x-l,y-u,v,th,s*w,t*h)
  else:args=(x+u,y+l,v,s*w,th,t*h)
  (E if oval else B)(*args,col)
 block(.5,0,1,1,.034,ink)
 block(.5,.017,.97,.966,.006,bone,.018)
 block(.5,.065,.865,.87,.004,['d6bfa0','898171','d2c7af'][opt],.022)
 # Ink, ochre and clay in relief on a linen ground
 if opt==1:
  block(.394,.302,.475,.565,.005,'3e4038',.026,True)
  block(.653,.196,.486,.215,.005,'d2ae81',.028,True)
  block(.647,.541,.206,.264,.005,'c27148',.033,True)
  block(.45,.17,.063,.6,.003,'e5dac3',.041)
  for i in range(6):block(.538+.029*i,.285,.005,.226,.001,ink,.042)
  return
 block(.55,.17,.25,.65,.003,[clay,'383935',wal][opt],.026)
 block(.326,.25,.34,.47,.005,['424037',bone,moss][opt],.029,True)
 block(.64,.12,.37,.28,.005,ink,.032,True)
 block(.702,.65,.181,.19,.004,['d9a259',clay,'a56542'][opt],.035,True)
 for i in range(8):block(.29+.025*i,.15,.005,.23,.001,latte,.038)
def strip(x,y,z,w,d,h,c):B(x,y,z,w,d,h,c,.002)
def rug(x,y,w,d,name):
 item(name,x,y,w,d,'9b9181','rug')
 B(x,y,.001,w,d,.012,'9b9181',.006)
 for j in [-1,1]:
  for i in (0,.022):
   B(x,y+j*(d/2-.06-i),.013,w-.12,.006,.002,'6a6259')
   B(x+j*(w/2-.06-i),y,.013,.006,d-.12,.002,'6a6259')
def pendant(x,y,z,d):
 C(x,y,2.57,.105,.105,.03,ink);C(x,y,z+d*.65,.009,.009,2.58-z-d*.65,ink)
 C(x,y,z+d*.83,.047,.047,.099,brass);E(x,y,z,d,d,d,glow)
# Dining area
D['alt']=[]
def dining(six):
 global b
 a=len(P);q=len(F)
 x,y=-2.32,1.35
 w=1.88 if six else 1.34
 item('Dining table',x,y,w,.86,wal,'table')
 # rounded rectangular top
 B(x,y,.71,w,.86,.044,wal,.021)
 for i in (-1,1):

  u=x+i*(w*.26)
  C(u,y,.005,.306,.50,.024,brass);C(u,y,.029,.276,.467,.686,darkwood)
  for j in range(34):
   a1=j*2*pi/34
   C(u+.137*cos(a1),y+.232*sin(a1),.034,.014,.014,.67,wal)
 if six:
  for i in [-1,1]:B(x+i*.27,y,.754,.002,.856,.0015,darkwood)
 else:B(x,y,.754,.002,.85,.0015,darkwood)
 vase(x-.05,y,.755,.24,ink);vase(x+.09,y+.012,.755,.146,latte)
 for i in (-1,1):
  for j,dis in enumerate(([-.61,0,.61] if six else [-.342,.342])):
   u,v=x+dis,y+i*.628
   item('Dining chair '+str(1+j+(3 if i>0 else 0)),u,v,.468,.49,shade,'chair')
   for k in [-1,1]:
    for l in [-1,1]:
     C(u+k*.171,v+l*.17,.002,.026,.026,.427,ink);C(u+k*.171,v+l*.17,.004,.029,.029,.038,brass)
   B(u,v,.413,.456,.44,.073,'767566',.035)
   for k in [-1,1]:C(u+k*.18,v+i*.186,.44,.025,.025,.32,wal)
   B(u,v+i*.203,.619,.465,.076,.176,wal,.036)
   B(u,v+i*.165,.631,.43,.047,.151,'767566',.021)
   B(u,y+i*.27,.754,.32,.265,.004,'998770',.002)
   C(u,y+i*.27,.758,.228,.228,.014,bone);C(u,y+i*.27,.771,.181,.181,.008,'d3cdbf')
   for k in [-1,1]: B(u+.135*k,y+i*.27,.758,.012,.159,.005,brass,.002)
 if six:
  D['alt']=[P[a:],F[q:]];del P[a:];del F[q:]
dining(True);dining(False)
group('Dining light','Ceilings')
B(-2.32,1.35,2.57,.64,.073,.03,ink,.009)
for i in [-1,1]:C(-2.32+i*.287,1.35,1.643,.006,.006,.93,ink)
B(-2.32,1.35,1.62,1.12,.04,.047,brass,.013)
for j in [-2,-1,0,1,2]:
 d=.147 if j%2==0 else .11
 E(-2.32+j*.22,1.35,1.615-d*.85,d,d,d,glow)
group('Dining triptych')
for i in [-1,0,1]:art(-3.756,1.35+i*.61,1.073,.53,.785,'x',i+1)
# Lounge seating
rug(-2.045,4.21,2.30,3.00,'Lounge wool rug')
item('Linen sofa',-3.19,4.16,1.00,2.70,linen,'sofa')
B(-3.21,4.16,.04,.84,2.49,.15,darkwood,.04)
B(-3.19,4.16,.127,1,2.70,.202,linen,.084)
B(-3.574,4.16,.236,.223,2.59,.462,linen,.088)
for i in [-1,1]:
 B(-3.18,4.16+i*1.227,.24,.985,.242,.38,linen,.097)
 B(-3.097,4.16+i*.552,.30,.797,1.09,.17,'d3c7b6',.078)
 B(-3.427,4.16+i*.55,.44,.227,1.088,.412,linen,.091)
for i,(dy,c) in enumerate([(-.88,moss),(-.53,clay),(.77,'656154'),(.41,'bd9369')]):
 B(-3.157+.05*(i%2),4.16+dy,.457,.185,.415,.39 if i%2==0 else .27,c,.09,(-1)**i*.23)
item('Travertine table',-1.973,4.16,.69,1.13,stone,'table')
C(-1.973,4.16,.039,.459,.749,.30,darkwood);C(-1.973,4.16,.013,.405,.676,.03,brass)
C(-1.973,4.16,.331,.69,1.13,.061,stone)
for j in range(2):B(-1.973,4.37,.392+j*.027,.26,.203,.027,[bone,ink][j],.004,j*.15)
vase(-1.98,3.96,.392,.161,wal)
item('Window chair',-2.70,6.155,.825,.821,moss,'chair')
C(-2.70,6.155,.015,.52,.52,.155,darkwood)
C(-2.70,6.155,.16,.793,.785,.28,moss)
for j in range(16):
 a=j*pi/15+.695;E(-2.70+.322*cos(a),6.155+.32*sin(a),.187,.23,.208,.39+.213*sin(pi*j/15),moss,a)
E(-2.70,6.155,.33,.708,.69,.145,'6e735c')
item('Reading table',-1.935,6.27,.32,.32,wal,'table')
C(-1.935,6.27,0,.224,.224,.034,iron);C(-1.935,6.27,.034,.043,.043,.425,brass)
C(-1.935,6.27,.45,.32,.32,.031,wal)
vase(-1.935,6.27,.481,.128,bone)
item('Window tree',-.665,6.346,.49,.47,moss)
C(-.665,6.346,.01,.389,.389,.383,'847564');C(-.665,6.346,.393,.375,.375,.016,darkwood)
C(-.665,6.346,.397,.036,.036,1.23,wal)
for j in range(22):
 a=j*2.4
 E(-.665+cos(a)*.202,6.346+sin(a)*.202,.98+j*.038,.445,.156,.204,['546044','485438','656c45'][j%3],a)
group('Living wall')
B(-3.765,4.16,.081,.027,2.881,2.519,'938778')
art(-3.729,4.16,1.04,1.225,1.046,'x',1)
for i in [-1,1]:
 B(-3.706,4.16+i*1.015,1.236,.05,.05,.532,brass,.01)
 B(-3.676,4.16+i*1.015,1.29,.018,.025,.432,glow,.008)
# Low walnut storage under retained television
move('75 inch TV',-.148,4.16)
group('Media wall')
B(-.025,4.16,.079,.048,2.82,2.52,'53514c')
for j in range(15):
 B(-.064,5.035+j*.036,.085,.027,.022,2.515,wal,.004)
B(-.07,3.04,.103,.022,.014,2.49,brass)
item('Media credenza',-.233,4.16,.416,2.69,wal,'cabinet',True)
B(-.223,4.16,.173,.37,2.685,.316,darkwood,.01)
for j in range(5):B(-.423,4.16+(j-2)*.537,.18,.029,.532,.301,wal,.006)
B(-.242,4.16,.489,.405,2.694,.019,stone,.005)
vase(-.238,3.045,.508,.256,ink);vase(-.277,2.926,.508,.139,bone);plant(-.232,5.31,.508,.34)

# Office and laundry: rotated washer directly behind original position
D['rooms'][4][0]='Office & laundry';D['rooms'][3][0]='Pantry'
move('Washing machine',2.633,-2.7465,pi)
for g in D['kitchen']['groups'].values():
 if 'Washing machine' in g:g.remove('Washing machine')
# reuse the old bay for pantry storage
item('Pantry drawers',2.633,-3.594,.686,.707,wal,'cabinet',True)
B(2.633,-3.58,.08,.682,.67,.79,iron)
for i in range(3):
 B(2.633,-3.93,.086+i*.261,.678,.028,.256,'f5f5f3',.005)
 B(2.633,-3.955,.294+i*.261,.218,.022,.012,iron)
B(2.633,-3.593,.87,.688,.707,.026,stone)
D['kitchen']['groups']['washer'].append('Pantry drawers')
b=at('Washing machine')
del b[7:]
for q in b:
 if q[6]=='fbfaf6':q[6]='414142'
 if q[6]=='dbdddc':q[6]='242424'
B(2.774,-2.416,.755,.16,.018,.049,'16191c',.004)
B(2.526,-2.416,.773,.13,.021,.009,brass,.003)
E(2.644,-2.411,.745,.065,.04,.065,'737577')
for q in at('Washing machine'):
 if q[2]==.87:q[2]=.873;q[5]=.023
# separate tall utility cabinet and slim hamper with a continuous folding surface 
item('Utility cupboard',1.26,-2.814,.80,.58,wal,'cabinet',True)
B(1.26,-2.82,.039,.794,.545,2.141,darkwood)
for i in [-1,1]:
 B(1.26+i*.2,-2.533,.077,.395,.025,2.10,wal,.005)
 B(1.26+i*.045,-2.502,.875,.011,.03,.337,brass,.005)
item('Sorting hampers',1.975,-2.74,.598,.722,shade,'cabinet',True)
B(1.975,-2.747,.055,.593,.676,.835,ink)
for i in [-1,1]:
 B(1.975+i*.149,-2.397,.08,.294,.025,.794,shade,.006)
 B(1.975+i*.149,-2.375,.807,.107,.02,.012,brass,.003)
group('Folding counter')
B(2.338,-2.738,.9,1.34,.75,.042,stone,.008)
B(2.993,-2.741,.032,.028,.731,.87,wal)
B(2.338,-3.095,.941,1.34,.035,.445,plaster)
B(2.338,-2.934,1.545,1.335,.353,.594,darkwood)
for j in range(3):
 B(1.894+j*.444,-2.745,1.55,.438,.024,.58,shade,.006)
B(2.338,-2.789,1.534,1.30,.017,.011,glow)
for i in range(3):B(1.991,-2.77,.945+i*.058,.425,.328,.056,[latte,bone,'787d68'][i],.026)
for i in range(2):
 C(2.65+i*.117,-2.97,.942,.091,.091,.194,'eee1c7')
 C(2.65+i*.117,-2.97,1.135,.065,.065,.02,wal)
plant(2.864,-2.73,.943,.248)
group('Office wall')
B(2.451,-.137,.08,2.79,.03,2.52,'545754')
for i in range(15):B(1.12+i*.037,-.168,.087,.022,.037,2.513,wal,.005)
B(2.589,-.29,1.62,1.785,.267,.042,wal,.008)
B(2.589,-.38,1.605,1.669,.015,.015,glow)
books(1.87,-.29,1.662,9,scale=1.2);plant(3.33,-.29,1.662,.354);vase(3.043,-.279,1.662,.176,latte)
# desk from living room rotated to face north 
move('Computer desk',2.575,-.537,-pi/2)
move('Office chair',2.57,-1.258,pi)
for q in at('Computer desk'):
 if q[6]=='354350':q[6]='213337'
item('Office drawers',1.426,-.477,.465,.557,wal,'cabinet')
B(1.426,-.477,.04,.46,.55,.69,darkwood)
for i in range(3):B(1.426,-.761,.052+.224*i,.456,.028,.217,wal,.005)
vase(1.43,-.45,.73,.235,stone)
rug(2.39,-1.258,1.97,1.56,'Desk rug')
b=at('Computer desk')
C(1.949,-.473,.833,.157,.157,.018,brass)
C(1.949,-.473,.85,.017,.017,.31,ink)
E(1.949,-.473,1.12,.191,.191,.106,brass)
E(1.949,-.473,1.116,.146,.146,.03,glow)
E(2.885,-.704,.833,.068,.11,.034,iron)
B(2.218,-.632,.834,.165,.204,.016,wal,.005,-.14)
B(2.218,-.632,.837,.162,.201,.013,bone,.005,-.14)
B(2.218,-.632,.85,.165,.204,.004,'70604c',.001,-.14)
group('Office print')
art(.267,-1.502,1.125,.497,.701,'x',2)
# Quiet bedroom, headboard stays below 1.21 m sill.
rug(2.481,4.38,2.412,2.014,'Bedroom wool rug')
for q in at('Double bed'):
 if q[6]=='ba8c62':q[6]=wal
 if q[6]=='d4c6ae':q[6]=bone
 if q[6]=='b9aa96':q[6]=moss
group('Bedroom plaster')
for x,w in [(1.645,.83),(3.548,.70)]:B(x,5.698,1.147,w,.03,1.453,'897c6c')
B(2.63,5.698,2.067,1.14,.03,.533,'897c6c')
group('Linen blind')
for i in range(6):B(2.63,5.743,1.242+.132*i,1.074,.051,.148,'b7aa94',.015)
B(2.63,5.707,2.021,1.161,.086,.054,wal,.008)
for y in [3.503,4.735]:
 for j in range(6):C(3.803+.035*(-1)**j,y+.03*(j-2.5),.073,.066,.062,2.024,'a69581')
B(3.803,4.122,2.088,.037,1.488,.031,ink)
group('Headboard wall')
B(2.542,5.673,.078,2.679,.079,1.063,darkwood,.012)
B(2.542,5.667,1.143,2.671,.013,.012,glow)
for i in range(5):B(2.575+(i-2)*.349,5.618,.423,.344,.067,.648,'93806a',.032)
for i in [-1,1]:
 x=2.575+1.071*i
 for j in range(12):B(x+(j-5.5)*.032,5.602,.093,.022,.029,1.034,wal,.004)
 item('Bedside '+('left' if i<0 else 'right'),x,5.417,.399,.38,wal,'cabinet',True)
 B(x,5.417,.262,.399,.38,.225,wal,.015);B(x,5.223,.283,.378,.018,.179,darkwood,.005)
 B(x,5.215,.38,.092,.021,.013,brass,.005)
 if i>0:vase(x,5.392,.487,.153,clay)
 else:
  for j in range(2):B(x,5.377,.487+.025*j,.218,.166,.024,[ink,latte][j],.002,.09*j)
 group('Bedside globe '+str(i),'Ceilings');pendant(x,5.415,.923,.187)
# replace wardrobe with a shallow chest outside the foot of the bed, plus wall mirror and art 
group('Dressing wall')
B(2.437,2.739,.078,2.927,.036,2.52,'655850')
art(2.824,2.783,.939,1.043,1.196,'y',2)
item('Linen chest',1.36,2.952,.732,.409,wal,'cabinet')
B(1.36,2.952,.042,.68,.31,.163,ink)
B(1.36,2.952,.145,.73,.365,.651,darkwood,.011)
for i in range(3):
 B(1.36,3.139,.161+i*.21,.722,.023,.204,wal,.006)
 B(1.36,3.159,.314+i*.21,.136,.019,.013,brass,.004)
B(1.36,2.952,.795,.732,.396,.022,stone,.005)
plant(1.163,2.954,.818,.263);vase(1.58,2.92,.818,.198,ink)
group('Bronze round mirror')
E(1.36,2.8,1.019,.771,.05,.771,brass);E(1.36,2.821,1.032,.745,.045,.745,'abc1c7')
# hanging rail at back, existing side shelving shortened to 1 m
s=at('Closet shelves');s[:]=[]
b=s
for z in [.116,1.977,2.299]:B(.645,7.117,z,1.036,.588,.024,wal)
B(.645,7.139,1.835,1.036,.03,.03,brass,.012)
for j in range(11):
 x=.199+j*.089;hh=random.uniform(.73,1.29)
 B(x,7.14,1.795-hh,.077,.461,hh,[moss,wal,linen,ink,fog][j%5],.032)
 B(x,7.14,1.765,.02,.025,.082,brass,.009)
for f in F:
 if f[0]=='Closet shelves':f[2]=7.117;f[4]=.588
 if f[0]=='Closet side':f[2]=6.322;f[4]=.984
for q in at('Closet side'):
 q[1]=5.83+(q[1]-5.83)*.81;q[4]*=.81
 if q[6]=='fbfaf6':q[6]=wal
for q in at('Double bed'): 
 if q[2]==.055:q[2]=.024;q[5]=.251
# each place setting belongs to table, not to pulled-out chairs
for parts in [P,D['alt'][0]]:
 table=next(t[2] for t in parts if t[0]=='Dining table')
 for n,l,bb in parts:
  if n.startswith('Dining chair'):
   table.extend(q for q in bb if q[2]>=.754);bb[:]=[q for q in bb if q[2]<.754]
D['scheme']='Walnut and graphite | Design proposal'
json.dump(D,open('geo.json','w'))

