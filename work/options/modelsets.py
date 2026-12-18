from math import sin,cos,pi
import copy,random,json
def read(n):return json.load(open(n+'.json'))
def write(n):json.dump(d,open(n+'.json','w'))
def parts(n):return next(x[2] for x in d['parts'] if x[0]==n)
def foot(n):return next(x for x in d['furn'] if x[0]==n)
def remove(*names):
 for key in ['parts','furn']:d[key]=[t for t in d[key] if t[0] not in names]
def group(n,l='Built-ins'):
 global b
 b=[];d['parts'].append([n,l,b])
def item(n,x,y,w,h,c,k='rect',fix=False):
 group(n,'Built-ins' if fix else 'Furniture')
 d['furn'].append([n,x,y,w,h,c,k,fix])
def B(x,y,z,w,h,t,c,r=0,a=0,s='b'): b.append([x,y,z,w,h,t,c,r,s,a])
def C(x,y,z,w,h,t,c):B(x,y,z,w,h,t,c,0,0,'c')
def E(x,y,z,w,h,t,c,a=0):B(x,y,z,w,h,t,c,0,a,'e')
def move(n,x,y,a=0):
 row=foot(n)
 for j in parts(n):
  u,v=j[0]-row[1],j[1]-row[2];j[0]=x+u*cos(a)-v*sin(a);j[1]=y+u*sin(a)+v*cos(a);j[9]+=a
 row[1:3]=x,y
 if abs(sin(a))>.9:row[3:5]=row[4],row[3]
wal='794931';darkwood='513425';ink='242424';iron='373739';brass='cb9955';glow='ffce84';bone='e4d9c3';latte='b7a58d';moss='5c6552';clay='a85837';linen='cdc1b0';fog='a39d92';shade='484944';plaster='bcb3a5';stone='cab69a'
def correct(existing):
 global b
 for t in d['parts']+d['furn']:
  if t[0]=='Washing machine':
   t[0]='Tumble dryer'
   if len(t)==8:t[6]='dryer'
  if t[0].startswith('Laundry floor'):t[0]=t[0].replace('Laundry','Utility')
 if existing:
  d['rooms'][3][0]='Dryer nook'
  L=d['kitchen']['groups']['washer'];L[L.index('Washing machine')]='Tumble dryer'
  b=parts('Tumble dryer')
  for a in b[4:6]:a[1]+=.021
 else:
  d['rooms'][4][0]='Office & dryer'
  d['refs']['dryerLocation']='Second room, kitchen-side wall'
 # Existing dark cabinet beside the vanity. Door and exact appliance position assumed.
 remove('Bathroom storage')
 item('Bathroom washer',4.126,.383,.664,.709,'494442','washer',True)
 for i in [-1,1]:B(4.126+i*.323,.38,0,.018,.683,.935,'514e48',.002)
 B(4.126,.38,.932,.663,.7,.029,'514e48',.003)
 B(4.126,.36,.005,.595,.589,.843,'edecec',.018)
 B(4.126,.663,.714,.579,.02,.111,'c7c6c4',.009)
 E(4.126,.661,.156,.452,.058,.452,'737577')
 E(4.126,.677,.188,.388,.052,.388,'272c2e')
 E(4.136,.682,.73,.071,.026,.071,'737577')
 B(4.272,.675,.746,.135,.01,.047,ink,.003)
 B(4.126,.721,.01,.626,.017,.91,'59534e',.003)
 B(4.375,.737,.65,.014,.02,.135,'8a9093',.003)
 d['refs']['washerLocation']='Bathroom, cabinet by the window (approximate)'
 d['rooms'][6][0]='Bath & washer'
def legs(x,y,z,w,h,diam):
 for i in [-1,1]:
  for j in [-1,1]:
   u=x+i*w;v=y+j*h
   C(u,v,.012,diam,diam,z-.012,ink)
   C(u,v,.005,diam+.002,diam+.002,.044,brass)
   C(u,v,z-.043,diam+.003,diam+.003,.042,ink)
def slim():
 global b
 for ps in [d['parts'],d['alt'][0]]:
  b=next(p[2] for p in ps if p[0]=='Dining table')
  top=b[0]; w=top[3];x,y=top[:2]
  b[:]=[t for t in b if t[2]>.7]
  top[2]=.726;top[5]=.028;top[7]=.011
  legs(x,y,.727,w/2-.059,.357,.029)
  for i in [-1,1]:
   B(x,y+i*.321,.688,w-.145,.017,.039,ink,.004)
   B(x+i*(w/2-.059),y,.692,.02,.721,.034,ink,.003)
 b=parts('Travertine table')
 del b[:2]
 b[0][2]=.366;b[0][5]=.026
 legs(-1.973,4.16,.367,.187,.327,.021)
 b=parts('Reading table');del b[:2]
 for i in range(3):
  a=i*2*pi/3
  C(-1.935+.112*cos(a),6.27+.112*sin(a),0,.016,.016,.455,ink)
d=read('base');correct(True);write('original')
d=read('walnut');correct(False);slim();d['scheme']='01  /  Office & reading nook';write('office')

# Window desk + hobby and movement studio
d=read('office')
d['scheme']='02  /  Window desk & studio'
d['rooms'][4][0]='Studio & dryer'
remove('Window chair','Reading table','Office wall','Desk rug','Office drawers','Office print','Computer desk','Office chair')
e=read('base')
for key in ['parts','furn']:
 d[key].extend(q for q in e[key] if q[0] in ('Computer desk','Office chair'))
move('Computer desk',-3.285,6.17)
move('Office chair',-2.359,6.128,-pi/2)
b=parts('Computer desk')
C(-3.474,5.605,.831,.124,.124,.013,brass)
C(-3.474,5.605,.844,.014,.014,.275,ink)
E(-3.474,5.605,1.07,.166,.166,.098,brass)
E(-3.474,5.605,1.069,.138,.138,.026,glow)
E(-3.104,6.523,.835,.117,.075,.031,iron)
for t in b:
 if t[6]=='354350':t[6]='263235'
B(-3.694,6.17,.848,.024,1.48,.028,ink)
# sofa shortened and moved to leave access to desk and curtains
for t in parts('Linen sofa'):
 t[1]=4.04+(t[1]-4.16)*.89;t[4]*=.89
 if t[6] in (linen,'d3c7b6'):t[6]='566355' if t[6]==linen else '63705f'
foot('Linen sofa')[2]=4.04;foot('Linen sofa')[4]=2.403;foot('Linen sofa')[5]='566355'
move('Travertine table',-1.973,4.04)
for t in parts('Lounge wool rug'):
 t[1]=4.017+(t[1]-4.21)*.884;t[4]*=.884
 if t[6]=='9b9181':t[6]='b8aa95'
foot('Lounge wool rug')[2]=4.017;foot('Lounge wool rug')[4]=2.652
remove('Living wall','Dining light','Dining triptych')
group('Living wall')
B(-3.763,4.045,.081,.029,2.609,2.518,'645c54')
for y in [2.975,5.10]:
 for i in range(-4,5):B(-3.727,y+i*.043,.083,.036,.028,2.514,wal,.005)
# paired reliefs in bronze frames
def printpair(y,flip):
 B(-3.711,y,1.012,.035,.756,1.087,darkwood)
 B(-3.692,y,1.028,.007,.722,1.056,latte)
 B(-3.684,y,1.052,.01,.687,1.008,'ddcfb7' if flip else '373d39')
 s=-1 if flip else 1
 E(-3.669,y+s*.055,1.138,.023,.435,.661,clay if flip else 'bca280')
 E(-3.653,y-s*.065,1.417,.015,.297,.495,'43463c' if flip else '77503d')
 E(-3.637,y+s*.105,1.745,.012,.166,.166,'d2a264')
 for i in range(7):B(-3.629,y+s*(.133-i*.027),1.171,.003,.006,.303,'d5bd91')
printpair(3.625,True);printpair(4.465,False)
group('Dining light','Ceilings')
B(-2.32,1.35,2.57,.85,.063,.03,ink,.008)
for sgn in [-1,1]:
 C(-2.32+sgn*.373,1.35,1.60,.006,.006,.98,ink)
B(-2.32,1.35,1.545,1.23,.069,.06,ink,.014)
B(-2.32,1.35,1.542,1.182,.066,.015,glow,.006)
B(-2.32,1.35,1.586,1.236,.071,.014,brass,.004)
group('Dining triptych')
B(-3.75,1.35,.078,.026,2.58,2.518,'b4a592')
B(-3.717,1.35,1.053,.032,1.443,.878,ink,.006)
B(-3.697,1.35,1.075,.006,1.398,.834,'e2d7bd')
E(-3.685,1.755,1.429,.011,.329,.324,'b36648')
for j in range(3):
 y=[1.26,1.625,1.066][j]
 E(-3.676+.013*j,y,[1.258,1.154,1.119][j],.015,[1.065,.74,.688][j],[.26,.246,.235][j],['857459','50574a','283630'][j])
for ps in [d['parts'],d['alt'][0]]:
 for n,l,bb in ps:
  if n.startswith('Dining chair'):
   for t in bb:
    if t[6]=='767566':t[6]='545945'
    if t[6]==wal:t[6]=darkwood
# Bed with tall walnut bedside panels, ribbed fronts, a charcoal accent and clay textiles.
for t in parts('Bedroom plaster'):t[6]='50564e'
for t in parts('Dressing wall'):
 if t[6]=='655850':t[6]='50564e'
for t in parts('Headboard wall'):
 if t[6]=='93806a':t[6]='a89982'
for t in parts('Double bed'):
 if t[6]=='5c6552':t[6]='995e42'
for i in [-1,1]:
 group('Walnut fins '+str(i))
 for j in range(13):B(2.575+i*1.071+(j-6)*.032,5.641,1.156,.024,.025,1.444,wal,.004)
 for t in parts('Bedside globe '+str(i)):
  if t[6]==glow:t[3:6]=[.121,.121,.224]
# Mirrored studio
group('Studio mirror')
B(1.896,-.145,.093,1.664,.043,2.02,ink,.012)
B(1.896,-.174,.11,1.625,.022,1.983,'abc1c7',.008)
for x in [1.074,2.718]:
 B(x,-.183,.098,.017,.021,2.01,brass,.006)
 B(x,-.158,.10,.013,.012,1.99,glow)
B(1.896,-.226,2.217,.89,.096,.036,ink,.008)
B(1.896,-.228,2.20,.841,.081,.021,glow,.005)
group('Studio oak panel')
B(3.271,-.144,.081,.998,.043,2.51,'575d53')
for i in range(21):B(2.806+.046*i,-.173,1.565,.021,.016,1.024,wal,.003)
B(3.254,-.262,1.69,.934,.212,.028,darkwood,.004)
B(3.254,-.338,1.674,.863,.014,.014,glow)
for i in range(8):B(3.037-.024*i,-.259,1.72,.021,.135,.195+.025*sin(i),[bone,clay,iron,latte][i%4])
C(3.548,-.252,1.717,.153,.153,.131,stone)
for i in range(11):
 a=2.4*i
 E(3.548+.055*cos(a),-.259+.055*sin(a),1.81,.126,.04,.163+.036*sin(3*i),['414f34','525f3f'][i%2],a)
# bench perpendicular to existing dryer bank, left of the mirror
item('Storage bench',.477,-1.664,.433,1.15,wal,'cabinet',True)
B(.469,-1.664,.049,.396,1.138,.367,darkwood,.018)
for i in [-1,1]:
 B(.681,-1.664+i*.284,.059,.024,.557,.35,wal,.007)
 B(.697,-1.664+i*.284,.326,.02,.097,.009,brass,.003)
B(.477,-1.664,.418,.426,1.143,.074,'92816a',.035)
for j in [-1,1]:
 y=-1.958+(j+1)*.114
 C(.477,y,.498,.037,.037,.039,iron)
 B(.477,y,.539,.183,.024,.024,'737577',.01)
 for i in [-1,1]:C(.477+.086*i,y,.485,.085,.085,.122,iron)
group('Studio shelf')
B(.381,-1.649,1.498,.284,1.116,.025,wal,.007)
B(.491,-1.649,1.484,.021,1.054,.012,glow)
for i in range(3):B(.374,-1.957,1.527+.048*i,.228,.31,.047,[moss,bone,iron][i],.022)
for i in range(2):C(.38,-1.58+.128*i,1.523,.102,.102,.194-.063*i,[iron,stone][i])
# use two states of a hinged work surface
def mode(opened):
 a=len(d['parts']);q=len(d['furn'])
 item('Wall worktable',3.262,-.18-(.327 if opened else .045),.914,.658 if opened else .09,wal,'table',True)
 B(3.262,-.19,.784,.914,.044,.712,darkwood,.008)
 if not opened:
  B(3.262,-.227,.772,.89,.039,.648,wal,.009)
  B(3.262,-.262,1.326,.19,.027,.013,brass,.006)
  item('Exercise mat',1.987,-1.224,1.93,.72,'626955','rug')
  B(1.987,-1.224,.002,1.93,.72,.011,'626955',.005)
  for i in [-1,1]:
   B(1.987+i*.908,-1.224,.013,.005,.64,.001,latte)
   B(1.987,-1.224+i*.32,.013,1.82,.005,.001,latte)
  for i in [-1,1]:B(1.987+i*.67,-1.224,.013,.08,.002,.001,latte)
  x,y=3.267,-.419
 else:
  B(3.262,-.516,.742,.89,.645,.033,wal,.007)
  for i in [-1,1]:C(3.262+i*.387,-.785,.005,.024,.024,.737,ink)
  B(3.285,-.521,.775,.335,.247,.019,bone,.003,-.143)
  for i in range(4):B(3.027+i*.023,-.5,.781,.009,.16,.01,[clay,moss,brass,iron][i],.003,-.06)
  C(3.55,-.318,.777,.128,.128,.132,'8e795f')
  for i in range(4):C(3.51+.02*i,-.328,.85,.009,.009,.171,wal)
  x,y=3.235,-1.12
 item('Studio stool',x,y,.347,.347,wal,'chair')
 C(x,y,.411,.347,.347,.047,wal)
 for j in range(3):C(x+.122*sin(j*2*pi/3),y+.122*cos(j*2*pi/3),0,.021,.021,.415,ink)
 if opened:
  d['workmode']=[d['parts'][a:],d['furn'][q:]];del d['parts'][a:];del d['furn'][q:]
mode(True);mode(False)
write('studio')

