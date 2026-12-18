s=open('original/model.py').read()
def edit(a,b,t):
 global s
 i=s.index(a);j=s.index(b,i+1);s=s[:i]+t+'\n'+s[j:]
s='from params import *\n'+s
edit('floor(-3.67','def wall',"""# The wall faces bound the rooms. Door reveals have their own floor sections.
roomrects={}
def area(n,*rects):
 roomrects[n]=rects
 for bounds in rects:floor(*bounds,n)
area('Living room',(-LW,.02,0,L-1.60),(-LW+.09,L-1.60,-.09,L))
area('Entry',(-2.28,K,0,.02))
area('Kitchen',(-2.28,K-3.04,2.12,K-.31),(-1.47,K-.31,2.12,K-.21),(-2.28,K-.21,2.12,K))
area('Laundry',(2.12,K-2.15,3.34,K))
area('Room 2',(.12,Y,R,Y+DW+.69),(.235,Y+DW+.69,R,Y+DW+1.34),(.12,Y+DW+1.34,R,-.12))
area('Hall',(.12,0,1,2.33))
area('Bath',(1.10,0,4.48,1.44),(2.35,1.44,4.48,2.33))
area('Bedroom',(.12,2.45,3.75,5.65))
area('Closet',(.12,5.76,C,B))
area('WC',(1.12,1.56,2.23,2.33))""")
edit("wall('Living glazing'","wall('Bathroom entry'", """wall('Living glazing','x',L+.1,-LW-.2,.12,.20,[win(-LW+.09,-.09,.30,2.57,4)],True)
wall('Closet back','x',B+.1,-.03,C+.20,.2,[],True)
wall('Closet side','y',.045,L+.20,B,.15,[],True)
wall('Sofa side','y',-LW-.10,.02,L,.2,[],True)
wall('Living left pier','y',-LW+.045,L-1.6,L,.09)
wall('Living right pier','y',-.045,L-1.6,L,.09)
wall('Console return','x',-.08,-LW-.20,-2.48,.2,[],True)
wall('Front','y',-2.38,K-3.04,.02,.2,[door('Entry',K+.28,K+1.18,1.90)],True)
wall('Kitchen back','x',K-3.14,-2.48,2.32,.2,[],True)
wall('Kitchen side','y',2.22,K-3.04,K-2.35,.2,[win(K-2.99,K-2.40,.91,2.56,2)],True)
wall('Utility return','x',K-2.25,2.12,3.54,.20,[win(2.17,3.32,.34,2.57,2)],True)
wall('Laundry light','y',3.44,K-2.15,K,.20,[win(K-2.12,K-.34,.32,2.57,3)],True)
wall('Kitchen divider','x',K-.26,-2.28,-1.47,.10)
wall('Room 2 back','x',Y-.06,.12,max(R+.2,3.54),.12,[],True)
wall('Room 2 window','y',R+.10,Y,-.12,.20,[win(winmid-.46,winmid+.46,1.05,2.01,2)],True)
wall('Room 2 projection','y',.1775,Y+DW+.69,Y+DW+1.34,.115)
wall('TV spine','y',.06,K,L,.12,[door('Passage',0,.90,2.10)])
wall('Room 2 entry','x',-.06,.12,max(R+.20,4.68),.12,[door('Room 2',.21,.91)])""")
s=s.replace("1.50,1,2.35","1.50,1,2.23")
edit("wall('Headboard'","group('WC leaf'", """wall('Headboard','x',5.75,C,3.95,.20,[win(1.90,3.02,1.21,2.04,2)],True)
wall('Closet','x',5.705,.12,C,.11,[door('Closet',*cldoor)])
wall('Closet return','y',C+.1,5.85,B,.20,[],True)""")
s=s.replace("ac('Room 2',3.45,-1.96,'y')","ac('Room 2',R-.11,winmid,'y')")
s=s.replace("group('Window returns')\nfor x in [-3.61,-.055]:\n box(x,5.74,0,.10,1.60,H,W)","group('Window returns')")
s=s.replace("for x in [-3.45,-.26]:","for x in [-LW+.26,-.26]:").replace("6.39+.024","L-.15+.024")
s=s.replace("# Kitchen\nitem", """def shift(names,sx=0,sy=0):
 for n,l,bs in parts:
  if n in names:
   for b in bs:b[0]+=sx;b[1]+=sy
 for f in furn:
  if f[0] in names:f[1]+=sx;f[2]+=sy
shift(['Sectional sofa','Ottoman','Entry console','Woven rug','Coffee table'],dx)
shift(['Computer desk'],dx+.035,L-6.54-.06)
shift(['Record cabinet','Office chair'],0,L-6.54-.075)
shift(['Media console','75 inch TV','TV AC'],0,-.16)
ks=len(parts)
# Kitchen
item""")
s=s.replace("# Private wing","shift([n for n,l,b in parts[ks:]],0,dy)\n# Private wing")
edit("wardrobe('Room 2 wardrobe'","wardrobe('Bedroom wardrobe'", """wardrobe('Room 2 wardrobe',.13,R-.035,Y+.01,Y+DW,6,1)
item('Wardrobe return',.13+DW/2,Y+DW+.253,DW,.50,cream,'cabinet',True)
rect(.13,Y+DW,.13+DW,Y+DW+.50,0,.09,ash)
box(.13+DW/2,Y+DW+.253,.09,DW,.50,2.34,W,.005)
box(.15+DW,Y+DW+.069,1.06,.024,.015,.22,coal)
chair('Spare chair',R-.46,-.924)
chair('Desk chair',R-.66,-.36)
item('Ironing board',R-1.69,-.36,1.19,.37,linen,'table')
legs(R-1.69,-.36,1.12,.34,.83,steel);box(R-1.69,-.36,.83,1.19,.37,.06,linen,.028)
group('Room 2 curtain')
for y in [winmid-.46,winmid+.46]:
 for j in range(5):cyl(R-.13+.022*(-1)**j,y+.031*(j-2),.13,.05,.05,1.96,'f1e8d8')
box(R-.12,winmid,2.09,.027,1.23,.025,coal)
group('Room 2 fan','Ceilings')
cx,cy=.12+.5*RW,-.12-.5*RD
cyl(cx,cy,2.37,.052,.052,.23,coal);cyl(cx,cy,2.29,.254,.254,.1,coal);cyl(cx,cy,2.255,.22,.22,.04,WH)
for j in range(3):
 a=2*pi*j/3;box(cx+.342*cos(a),cy+.342*sin(a),2.325,.505,.122,.029,black,.013,'b',a)""")
edit("item('Closet shelves'","# bathroom","""item('Closet shelves',.12+CW/2,B-SD/2,CW-.012,SD,W,'shelves',True)
for z in [.42,.82,1.085,1.385,1.69,2.00,2.30]:
 rect(.126,B-SD,C-.006,B-.006,z,.019,WH)
 for j,c in enumerate([teal,linen,grey]):
  ww=(CW-SD)/2
  box(.12+SD+(j-0.5)*ww if j>0 else .12+SD/2,B-SD/2,z+.019,(ww if j else SD)*.87,min(SD-.04,.32),.115,c,.025)
item('Closet side',.12+SD/2,(5.76+B-SD)/2,SD,CD-SD,W,'shelves',True)
for z in [.12,.265,.42,.82,1.085,1.385,1.69,2.00,2.30]:
 rect(.126,5.767,.12+SD,B-SD,z,.019,WH)
 for j,c in enumerate([grey,linen,teal]):
  step=(CD-SD)/3
  box(.12+SD/2,5.76+step*(j+.5),z+.019,SD-.038,step*.86,.085 if z<.4 else .136,c,.022)
group('Closet supports')
for x in [.18,C-.08]:box(x,B-.018,.25,.021,.024,2.12,metal)
for y in [5.84,B-SD-.09]:box(.137,y,.10,.022,.022,2.30,metal)
group('Closet light','Ceilings');box(.12+CW*.63,5.76+CD*.48,2.574,.44,.68,.026,WH)""")
s=s[:s.index("rooms=[['Living room'")]+open('area.py').read()
open('model.py','w').write(s)

s=s.replace("R-.66,-.36","R-.66,-.418").replace("R-.46,-.924","R-.46,-1.015").replace("R-1.69,-.36","R-1.69,-.39")
s=s.replace("-5.51,.63,.46","-5.505,.63,.44").replace("-5.51,.09,.63,.46","-5.505,.09,.63,.44").replace("-5.51,.86,.64,.46","-5.505,.86,.64,.44")
open('model.py','w').write(s)
s=s.replace("chair('Spare chair',R-.46,-1.015)","""chair('Spare chair',R-.46,-1.015)
for p in g[2]:
 px,py=p[0]-(R-.46),p[1]+1.015
 p[0]=R-.46+py;p[1]=-1.015-px;p[9]-=pi/2""")
s=s.replace("win(-LW+.09,-.09","win(-LW+.09,-.09")
s=s.replace("wardrobe('Room 2 wardrobe',.13,R-.035,Y+.01,Y+DW,6,1)","wardrobe('Room 2 wardrobe',.13,R-.035,Y+.01,Y+DW,6,1)")
open('model.py','w').write(s)
