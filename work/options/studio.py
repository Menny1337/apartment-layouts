import os
import sys
s=open('render.py').read().split('positions={')[0]
s=s.replace("  box(x,y,z,w,d,h,c,t,r or", """  if c in ('794931','513425','986641'):t='wood';c={'794931':'674534','513425':'442f25','986641':'85634d'}[c]
  if c=='cb9955':t='metal'
  if c=='ffce84':t='emit'
  if c in ('cdc1b0','93806a','767566','6e735c') or name in ['Linen sofa','Window chair'] and t!='wood':t='cloth'
  if 'rug' in name.lower():t='cloth'
  if c=='cab69a':t='wall'
  if c in ('566355','63705f'):t='cloth'
  if name=='Linen blind':t='cloth'
  if c in ('897c6c','50564e'):t='wall'
  if name=='Window tree' and z>.96:continue
  if name=='Bronze round mirror':continue
  if name=='Linen sofa' and a!=0:continue
  if 'print' in name or 'triptych' in name: t='wall'
  box(x,y,z,w,d,h,c,t,r or""")
s=s.replace("if os.path.exists('detail.py'):exec(open('detail.py').read())","").replace('(-1.8,2.9,.31,.31),','').replace('(1.95,4.24,.26,.26)','(1.95,4.24,.13,.13)').replace('(.86,.915,1,1)','(.85,.89,1,1)').replace('=1.9\ncache','=1.19\ncache').replace('=4.\n','=7.\n').replace('138,1,','70,1,').replace('95,1,','52,1,').replace('145,.88','95,.88').replace("50,1.5","28,1.5")
if 'Six' in sys.argv:
 s=s.replace("for name,layer,boxes in data['parts']:","for name,layer,boxes in [a for a in data['parts'] if not a[0].startswith(('Dining table','Dining chair'))]+data['alt'][0]:")
if 'Make' in sys.argv:
 s=s.replace("for name,layer,boxes in data['parts']:","for name,layer,boxes in [a for a in data['parts'] if a[0] not in ('Wall worktable','Exercise mat','Studio stool')]+data['workmode'][0]:")
exec(s.replace('geo.json','studio.json'))
s=open('detail.py').read()
s=s[:s.index('for x,ys in')]+s[s.index('def drape'):s.index('for x in (1.86')]
exec(s.replace('617475','915939').replace('d5d1cd','a79a84').replace('1.32','1.49'))
for lamp in bpy.data.objects:
 if lamp.type=='LIGHT' and lamp.data.type=='AREA':lamp.visible_glossy=False
for i,(dy,c) in enumerate([(-.88,'c3ad8f'),(-.53,'ae6644'),(.77,'a99783'),(.41,'d5bf95')]):
 obj=box(-3.157+.05*(i%2),4.04+dy*.89,.453,.185,.415,.39 if i%2==0 else .27,c,'cloth',.09,(-1)**i*.23)
 obj.rotation_euler.y=-.31;obj.rotation_euler.x=(-1)**i*.24
for i in (-1,1):
 obj=box(2.575+.336*i,5.23,.55,.611,.225,.345,'a1937d','cloth',.1,rng(-.06,.06))
 obj.rotation_euler.x=.28
 light((2.575+1.071*i,5.42,.882),(2.575+1.071*i,5.49,.31),5.1,.17,(1,.59,.28))
 pass
for ii in (0,1):
 q=box(1.36,2.808+ii*.025,1.019+.012*ii,.771-.024*ii,.771-.024*ii,.03,['cb9955','f8f9fa'][ii],['metal','mirror'][ii],typ='c')
 q.location.z=1.405;q.rotation_euler.x=pi*.5
for x,y,z,tx,ty,tz,powr,w,d in [
 (-2.32,1.35,1.44,-2.32,1.35,.71,18,.97,.19),
 (-1.47,1.39,2.49,-3.68,1.39,1.5,26,.79,.49),
 (-.415,4.18,.162,-.42,4.18,0,7.2,.04,2.61),
 (-.11,5.01,1.31,.1,5.09,1.35,4,.14,1.65),
 (-1.62,4.33,2.52,-3.76,4.2,1.51,31,.71,1.02),
 (2.554,5.618,1.16,2.55,5.89,1.56,9,2.47,.04),
 (2.36,-2.795,1.503,2.355,-3.019,1.,8,1.27,.08),
 (3.25,-.365,1.654,3.26,-.25,.92,10,.84,.06),
 (-3.47,5.60,1.06,-3.47,5.60,.88,3,.14,.12),
 (1.83,-1.57,2.54,2.19,-2.71,.93,53,.76,.57),
 (1.83,-1.57,2.54,2.35,-.25,.96,52,.76,.57),
 (.74,6.68,2.45,.615,6.97,.74,12,.49,.34)]:
 lmp=light((x,y,z),(tx,ty,tz),powr,w,(1,.66,.39),d);lmp.visible_glossy=False
# statement indoor tree
for j in range(32):
 a=j*2.4;z=.87+j*.029;d=rng(.16,.43)*(1-.53*(j/32)**3)
 root=(-.665,6.346,z-.28);end=(-.665+d*cos(a),6.346+d*sin(a),z+.18)
 path([root,(root[0]+.74*d*cos(a),root[1]+.74*d*sin(a),z-.021),end],.005,'664736')
 for k in range(6):
  ang=a+2.4*k;r=k*.043
  def leaf(u,v):
   t=(2*u-1)*.038*sin(v*pi)**.7
   return end[0]+cos(ang)*.18*v-t*sin(ang)-r*cos(a),end[1]+sin(ang)*.18*v+t*cos(ang)-r*sin(a),end[2]+.049*sin(v*pi)+.5*abs(t)-r*1.18+.05*v
  fabric('Leaf',5,8,leaf,random.choice(['566337','48532e','383f25','707846']),.001)
ob=scene.camera;positions={
'Desk':((-1.145,4.999,1.385),(-3.21,6.174,1.385),21,-.076),
'Fitness':((2.181,-2.294,1.36),(2.05,-.201,1.36),14.3,-.100),
'Make':((.681,-2.424,1.418),(2.674,-.64,1.418),16,-.109),
'Studio':((3.68,-.887,1.441),(1.726,-2.008,1.441),15,-.081),
'Corner':((.45,-.628,1.377),(2.31,-2.435,1.377),16,-.098),
'Activity':((.681,-2.424,1.418),(2.674,-.64,1.418),16,-.109),

'Living':((-1.02,.207,1.455),(-2.07,5.,1.455),17,-.075),
'Lounge':((-.68,2.01,1.37),(-2.68,4.74,1.37),19,-.065),
'Dining':((-.35,3.18,1.41),(-2.56,1.27,1.41),20,-.078),
'Six':((-.35,3.18,1.41),(-2.56,1.27,1.41),20,-.078),
'Reverse':((-1.73,6.81,1.39),(-1.98,1.31,1.39),16,-.056),
'Bedroom':((.455,3.46,1.37),(2.55,5.09,1.37),16,-.064),
'Dresser':((.74,5.42,1.41),(2.55,2.79,1.41),16,-.075),
'Office':((.78,-2.41,1.389),(2.51,-.60,1.389),16,-.061),
'Laundry':((.59,-.45,1.42),(2.17,-2.82,1.42),17,-.071),
'Study':((3.618,-.856,1.40),(1.725,-2.59,1.40),16,-.071),
}
size=int(sys.argv[1]);scene.cycles.samples=int(sys.argv[2]);scene.render.resolution_x=size;scene.render.resolution_y=round(size*.665)
scene.render.use_persistent_data=True
for shot in sys.argv[3:]:
 pos,tar,lens,off=positions[shot]
 ob.location=pos;ob.rotation_euler=(Vector(tar)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
 cam.lens=lens;cam.shift_y=off;scene.render.filepath=os.path.abspath(os.environ.get('FOLDER','A')+'/'+shot+str(size)+'.jpg')
 bpy.ops.render.render(write_still=True)

