from pathlib import Path
import math,numpy as np
exec(Path('../options/modelsets.py').read_text().split('def correct')[0])
d=read('backup/original')
random.seed(74)
L=.90+1.72+2.40+1.94
left=L-1.53;right=L-1.84
def span(name,a,e):
 for j in parts(name):
  j[1]=(a+e)/2;j[4]=e-a
def align(name,y):
 for j in parts(name):j[1]=y
for n in ['Living glazing 1','Living glazing 2','Window / Living glazing']:align(n,L+.1)
for i in [0,1]:d['walls'][i][1]=L+.1
d['openings'][0][2]=L+.1
for n,i,a,e in [('Closet side 4',3,L+.20,7.43),('Sofa side 5',4,.02,L),('Living left pier 6',5,left,L),('Living right pier 7',6,right,L),('TV spine 24',23,.90,L)]:
 span(n,a,e);d['walls'][i][2:4]=[a,e]
# Split the two window returns at their own offsets.
d['floors'][:2]=[[-3.78,.02,0,right,'Living room'],[-3.69,left,-.09,L,'Living room']]
d['floors'].append([-3.78,right,-.09,left,'Living room'])
d['boundaries']['Living room']=[[0,right],[0,.02],[-3.78,.02],[-3.78,left],[-3.69,left],[-3.69,L],[-.09,L],[-.09,right],[0,right]]
d['rooms'][0][2]=(L+.02)/2;d['rooms'][0][4]=L-.02
newarea=round(3.78*(L-.02)-.09*(2*L-left-right),6)
d['total']=round(d['total']+newarea-d['areas'][0],6);d['areas'][0]=newarea
d['refs'].update(dict(calculatedWindowToKitchen=round(L+6.28,3),hallToTVcabinet=1.72,TVcabinetWidth=2.40,cabinetToWindow=1.94,screenDiagonalInches=75,screenAspect='16:9',tvLowerEdgeEstimate=.73,acCenterFromPassageEstimate=1.43,raisedCounterDepth=1.04,sourcePhotos='IMG_7212 to IMG_7223',tilePitch=.60))
d['planSource']='Photo revision. TV wall from passage to window 1.72 + 2.40 + 1.94 m. Other rooms retain the earlier plan estimates.'
d['kitchen']['measured']['peninsulaDepth']=1.04
d['parts']=[q for q in d['parts'] if q[1]!='Floors']
tilecol=['968879','96897a','978b7b','918576']
for i,(a,y0,u,v,t) in enumerate(d['floors']):
 group(t+' floor '+str(i+1),'Floors')
 B((a+u)/2,(y0+v)/2,-.12,u-a,v-y0,.118,'83786d' if t!='Bath' else 'afa797')
 # IMG_7216 gives a joint ~62 cm beyond the passage. Keep a continuous tile grid.
 for p in range(math.floor(a/.6),math.ceil(u/.6)):
  for q in range(math.floor((y0-.38)/.6),math.ceil((v-.38)/.6)):
   l=max(a,p*.60+.0012);r=min(u,(p+1)*.60-.0012);lo=max(y0,q*.60+.3812);hi=min(v,(q+1)*.60+.3788)
   if min(hi-lo,r-l)>.0001:B((l+r)/2,(lo+hi)/2,-.002,r-l,hi-lo,.002,tilecol[(p*3+q*q+q*p)%4] if t!='Bath' else 'e2dbcb',.00032)
for n,l,b in d['parts']:
 if l=='Walls':
  for k in b:
   if k[6]=='99958e':k[6]='786e63'
# Material upstand at the living room glass
group('Tiled window base')
for i in range(6):B(-.39-.6*i,L-.005,0,.5975,.011,.23,tilecol[i%4])
def pot(x,y,z,s,cols=('30472e','426039','4c6134','627746')):
 C(x,y,z,.136*s,.136*s,.115*s,'c9b79f')
 C(x,y,z+.105*s,.144*s,.144*s,.016*s,'d7c9b9')
 C(x,y,z+.120*s,.128*s,.128*s,.004*s,'40312a')
 for j in range(17):
  ang=j*2.4;dr=.068*(.45+.55*random.random())*s
  E(x+dr*cos(ang),y+dr*sin(ang),z+(.12+.008*j)*s,.123*s,.071*s,.043*s,random.choice(cols),ang)
def vine(x,y,z,length,reps):
 for m in range(reps):
  lg=length*(1-.15*m)
  C(x,y+m*.021,z-lg,.003,.003,lg,'445c39')
  for i in range(int(lg*23)):
   a=2.40*i+m;u=.032*random.random()
   E(x+u*cos(a),y+m*.021+.04*sin(a),z-i*.043-.036,.058,.043,.068,random.choice(['334f2b','465d32','5b743e','638048']),a)
remove('75 inch TV','Media console','TV AC','Record cabinet','Computer desk','Window returns','Entry storage')
Y=2.62;cy=Y+1.20
W=75*.0254*16/math.sqrt(337);H=W*9/16
item('75 inch TV',-.146,cy,.07,W+.018,'171e24','tv',True)
B(-.056,cy,1.035,.107,.402,.352,'212326',.008)
B(-.145,cy,.73,.070,W+.018,H+.021,'141719',.006)
B(-.181,cy,.742,.002,W,H,'243449')
B(-.181,cy,.732,.003,.082,.004,'414649')
B(-.183,cy-.04,.734,.002,.003,.002,'ce5743')
item('Media console',-.210,cy,.42,2.40,'fbfaf6','cabinet',True)
for j in range(2):
 yy=Y+.60+1.20*j
 B(-.199,yy,.125,.396,1.198,.374,'dedad3',.003)
 B(-.21,yy+(.0005 if j else -.0005),.498,.42,1.199,.014,'a69786',.002)
for j in range(4):
 yy=Y+.30+.60*j
 B(-.408,yy,.128,.021,.596,.366,'f8f7f3',.003)
B(-.422,cy+.23,.475,.009,.015,.023,'262626')
pot(-.226,Y+.157,.512,1.02)
for y in [Y+.492,Y+2.21]:
 C(-.21,y,.512,.067,.067,.078,'eae2d0')
 C(-.21,y,.590,.056,.056,.0015,'c7b899')
C(-.326,cy-.293,.512,.122,.122,.023,'f6f3eb')
B(-.139,cy-.05,.512,.087,.096,.019,'232326',.006)
group('TV AC')
ay=.90+1.43
B(-.099,ay,2.137,.194,1.036,.343,'eeeae2',.026)
B(-.207,ay,2.232,.066,1.047,.256,'fbfaf6',.018)
B(-.205,ay,2.167,.028,.94,.070,'464846',.006)
for i in range(3):B(-.22,ay,2.176+i*.019,.024,.924,.011,'b7b8b5',.004)
B(-.222,ay,2.157,.038,.925,.012,'fbfaf6',.004)
B(-.241,ay+.404,2.273,.002,.066,.008,'656c69')
B(-.012,ay-.555,2.22,.023,.085,.082,'d8d3cb',.007)
group('Trailing plant by AC')
vine(-.058,ay-.559,2.15,1.21,3)
# Black three-door record console. Four uprights, metal mesh fronts, walnut top.
ry=5.86
item('Record cabinet',-.285,ry,.38,1.44,'262526','cabinet')
for x in [-.111,-.46]:
 for j in range(4):
  B(x,ry-.708+j*.472,.003,.021,.021,.517,'262526',.003)
for z in [.089,.293,.494]:B(-.285,ry,z,.37,1.426,.019,'232325',.003)
for i in range(3):
 y=ry+(i-1)*.472
 B(-.464,y,.102,.012,.453,.38,'302f2c',.001)
 for j in range(16):B(-.472,y,.113+j*.023,.004,.444,.004,'171716')
 for j in range(14):B(-.473,y-.205+j*.031,.004+.1,.004,.004,.379,'1c1d1f')
 B(-.484,y+.207,.273,.018,.012,.046,'131415',.003)
B(-.284,ry,.51,.386,1.44,.024,'905836',.003)
for side in [-1,1]:
 y=ry+.60*side
 B(-.287,y,.534,.259,.184,.29,'1c1b1b',.024)
 B(-.419,y,.544,.019,.174,.268,'222123',.009)
 E(-.429,y,.56,.004,.023,.023,'888077')
B(-.29,ry+.24,.537,.317,.414,.081,'171819',.007)
B(-.45,ry+.25,.554,.009,.315,.043,'303235')
B(-.294,ry-.24,.536,.329,.436,.06,'222427',.006)
C(-.29,ry-.241,.598,.302,.302,.012,'101012')
C(-.29,ry-.241,.61,.106,.106,.002,'a86846')
B(-.382,ry-.424,.614,.221,.013,.012,'737577',.004)
# Two graphic compositions inspired by the colours of the framed prints
for y,w,h in [(ry+.19,.46,.88),(ry-.258,.441,.484)]:
 B(-.111,y,.534,.025,w,h,'191a1b',.005)
 B(-.125,y,.542,.004,w-.014,h-.015,'9e3431' if h>.50 else '265263')
 if h>.5:
  E(-.129,y+.04,.713,.005,.293,.628,'d29868')
  E(-.132,y+.05,1.03,.005,.331,.367,'302430')
  for i in range(5):B(-.137,y-.194+.028*i,.68,.005,.009,.716,'691d2d')
 else:
  E(-.129,y,.583,.005,.374,.416,'c84619')
  E(-.132,y,.609,.005,.301,.29,'f19f21')
  for i in range(4):B(-.136,y+.048*i,.632,.006,.013,.091+.067*i,'242129')
# Desk, height and steel foot placement estimated against the floor grid.
dy=L-1.03
item('Computer desk',-3.282,dy,.70,1.60,'232427','desk')
B(-3.282,dy,.767,.70,1.60,.027,'212125',.004)
for k in [-1,1]:
 y=dy+k*.669
 B(-3.282,y,.009,.615,.067,.033,'191a1d',.006)
 B(-3.282,y,.04,.091,.066,.362,'161719',.003)
 B(-3.282,y,.401,.085,.062,.368,'1e1f21',.004)
B(-3.287,dy,.698,.102,1.31,.06,'16171b')
B(-3.456,dy,.794,.194,.253,.014,'454748',.004)
B(-3.493,dy,.809,.038,.092,.236,'2e3235',.004)
B(-3.444,dy,.914,.035,.624,.358,'18191c',.006)
B(-3.425,dy,.925,.004,.606,.337,'11171b')
B(-3.137,dy,.795,.276,1.12,.003,'343338',.003)
B(-3.061,dy-.128,.798,.129,.452,.013,'18191a',.003)
for j in range(5):
 for i in range(19):B(-3.102+j*.022,dy-.33+i*.022,.811,.019,.019,.003,'39393b',.001)
E(-3.113,dy+.217,.798,.114,.065,.033,'25262a')
B(-3.355,dy-.54,.796,.212,.165,.117,'232323',.006)
B(-3.351,dy-.54,.914,.236,.325,.016,'424446',.003)
B(-3.469,dy-.54,.928,.013,.322,.214,'17191b',.005)
B(-3.461,dy-.54,.934,.003,.307,.201,'11171b')
B(-3.201,dy+.581,.795,.249,.333,.021,'5a5b5b',.005)
move('Office chair',-2.045,L-.968)
group('Window returns')
for a,c in [(-2.912,-1.82),(-1.317,-.94)]:
 for j in range(round((c-a)/.031)):
  C(a+j*.031,L-.121+.028*sin(j*2.62),.304,.049,.052,2.253,'e0dcd5')
B(-1.89,L-.113,2.555,.0+3.595,.042,.026,'edeae5')
group('Living discs','Ceilings')
for y,dia in [(2.9,.50),(L-.9,.36)]:C(-1.89,y,2.56,dia,dia,.039,'fff6e5')

# Raised quartz top above the dryer return. Retain the 117 cm long edge as an estimate.
p=parts('Laundry peninsula')[-1];p[0]=1.61+.52;p[3]=1.04
# Plan footprint remains the base, to distinguish the overlap with the lower unit.
# Closed cabinet doors below the counter with inset split and cream pulls
for k in parts('Tumble dryer'):
 if k[2]==0 and k[5]==.863:k[2]=.064;k[5]=.80
b=parts('Tumble dryer')
B(2.633,-3.909,.0,.679,.047,.065,'e4ded3')
# Estimate the gap at the right from the cabinet width and IMG_7217.
move('Tumble dryer',2.918,-3.5935)
b=parts('Tumble dryer')
E(2.921,-3.925,.752,.072,.021,.072,'b5b8b4')
E(2.921,-3.931,.758,.061,.012,.061,'fafaf7')
B(3.075,-3.92,.761,.127,.004,.037,'31383b',.002)
B(2.712,-3.919,.806,.084,.002,.013,'626566')
for k in range(10):B(2.755,-3.92,.747+k*.004,.049+.011*(k%3),.002,.0015,'969897')
for k in range(3):B(3.026+.048*k,-3.922,.74,.034,.006,.009,'787b7f')
B(2.918,-3.902,.068,.594,.018,.054,'e7e8e4',.003)
# Photo 22 shows a slim shadow gap between the appliance and the bridge cabinet
for k in parts('Refrigerator'):
 k[2]*=1.022;k[5]*=1.022
# Staggered storage in IMG_7223. Open bays alternate with white doors.
item('Entry storage',-1.873,-3.257,.755,.379,'edeae4','cabinet',True)
for j in range(5):
 x=-1.76 if j%2==0 else -2.007
 z=.21+j*.365;w=.505;h=.365;depth=[.37,.363,.21,.21,.21][j];y=-3.447+depth/2
 B(x,-3.438,z,w,.017,h,'e2dfda',.001)
 for s in [-1,1]:
  B(x+s*(w/2-.009),y,z,.018,depth,h,'f4f2ed',.002)
  B(x,y,z+(.0 if s<0 else h-.018),w,depth,.018,'fbfaf6',.002)
 if j in (0,1,3):B(x,y+depth/2-.007,z+.002,w-.003,.017,h-.004,'f6f5f0',.002)
 if j==2:
  B(x,y,z+.222,w-.036,depth,.013,'faf8f3')
  for i in range(6):
   C(x-.09+.055*i,y,z+.018,.044,.044,.091+.02*(i%3),['484842','b59a71','846b40'][i%3])
  B(x,y,z+.236,.18,.10,.061,'242424',.022)
 if j==4:
  C(x,y,z+.321,.092,.092,.025,'ffedcb')
  for i in range(6):B(x+.019*i,y,z+.018,.017,.125,.162+.019*(i%3),['ac633b','c3a47f','687475'][i%3])
  vine(x-.102,y+.134,z+.029,.315,2)
pot(-1.645,-3.335,1.305,.49)
B(-2.106,-3.418,1.061,.268,.05,.21,'70a796',.006)
for i in range(4):B(-2.092,-3.397+i*.007,1.171,.196,.004,.128-i*.012,'f1eae1')
for y in [-2.183,-2.674]:
 B(-2.342,y,1.307,.003,.116,.104,'3b3531')
 B(-2.338,y,1.316,.003,.104,.089,'80746a')
d['furn'][-1][1:5]=[-1.878,-3.262,.76,.37]
d['kitchen']['groups']['entry']=['Entry storage']
d['refs']['finalTileRow']=.58
print(d['total'],newarea,'window',L,'tv',W,H)
write('measured')

