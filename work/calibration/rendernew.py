import sys,os
from pathlib import Path
s=Path('../render.py').read_text().replace('geo.json','measured.json')
s=s.replace('=1.9\ncache','=1.38\ncache').replace("'floor':.27","'floor':.37").replace("'tv':.095","'tv':.065")
s=s.replace("'floor':(.5,.5,.5)","'floor':(.925,.925,.925)").replace('rng(0,.4),rng(0,.4)','rng(0,.071),rng(0,.071)')
s=s.replace("  else:l(img.outputs[0],p['Base Color'])","""  elif sw=='floor':
   mul=n.new('ShaderNodeMixRGB');mul.blend_type='MULTIPLY';mul.inputs[0].default_value=1
   fct={'74716f':.97,'76736f':1.,'787573':1.034,'777472':.96}.get(c,1)
   mul.inputs[2].default_value=(fct*.576,fct*.627,fct*.701,1)
   l(img.outputs[0],mul.inputs[1]);l(mul.outputs[0],p['Base Color'])
   bump.inputs['Strength'].default_value=.125;bump.inputs['Distance'].default_value=.00072
   l(img.outputs[0],bump.inputs['Height'])
  else:l(img.outputs[0],p['Base Color'])""")
s=s.replace('  box(x,y,z,w,d,h,c,t,r or',"""  if name=='Media console' and c=='a69786':t='stone'
  if name=='Record cabinet' and c=='905836':t='wood'
  if name=='Living discs': t='emit'
  if name=='Tiled window base': t='floor'
  if name=='Office chair':t='cloth' if z>.35 else 'base'
  if name=='Media console' and typ=='e':continue
  if name=='Trailing plant by AC' and typ=='e':continue
  if name=='Computer desk' and c in ['17191b','16171b']:t='blackglass'
  box(x,y,z,w,d,h,c,t,r or""")
s=s.replace("if os.path.exists('detail.py'):exec(open('detail.py').read())","").replace("(-1.8,2.9,.31,.31),","")
s=s.replace("size=int(sys.argv[1])","###size=int(sys.argv[1])").split('###')[0]
exec(s)
s=open('detail.py').read().replace("for x in [-3.41,-.37]:","for x,xw in [(-2.366,1.092),(-1.128,.377)]:").replace("f=u*36","f=u*90*xw").replace("(.43+.105*(1-v))","(xw+.035*(1-v))").replace("(-.22,2.95,.693,1.)","(-.226,2.777,.634,.82)").replace('energy=6.5','energy=3.2').replace('sun.angle=.045','sun.angle=.14').replace('=6;l(emit','=4;l(emit')
exec(s)
for j in range(100):
 t=rng(.0,1.); x=-.056-.031*sin(t*22);y=1.789+.027*sin(t*35);z=2.14-1.21*t
 u=rng(.046,.104)*(1-.3*t);a=j*2.349
 end=(x+u*cos(a)*.43,y+u*sin(a),z-.06)
 path([(x,y,z),end],.0014,'484d25')
 leafobj=box(*end,.076,.051,.016,random.choice(['2b402a','546439','455937','385231']),'base',0,a,'e')
 leafobj.rotation_euler.y=rng(-1.25,1.15);leafobj.rotation_euler.x=rng(-1.18,1.17)
for x in [-3.655,-.125]:
 path([(x,L-.16,2.53),(x,L-.18,.815),(x+.035,L-.18,.755),(x+.042,L-.18,2.53)],.002,'e7dfcf')
for x in [i*.127-3.63 for i in range(29)]:
 path([(x,L+.22,.35),(x,L+.22,2.4)],.004,'adaeac','metal')
for x in [-3.53,-3.29]:
 path([(x,5.66,.767),(x,5.708,.275),(-3.613,5.38,.175),(-3.616,5.36,.064)],.004,'1d1e20')
path([(-.116,3.87,.76),(-.123,3.91,.565),(-.165,3.87,.52),(-.247,3.811,.519),(-.31,3.55,.519)],.0025,'272928')
path([(-.34+.078*cos(.12*i),3.74+.071*sin(.12*i)+.00047*i,.52+.00005*i) for i in range(100)],.0025,'e4e3db')
light((-.98,3.26,2.50),(-.02,3.53,1.22),34,1.36,(1,.9,.79))
light((-1.84,6.028,2.51),(-1.85,6.03,.2),26,1.1,(1,.89,.8))
light((-1.22,-2.39,2.44),(-2.12,-3.427,1.12),32,.8,(1,.79,.61))
for i in range(5):
 xx=-.06+.018*i
 path([(xx,1.789,2.176),(xx,1.794,2.124),(xx,1.791,2.07)],.0028,'454334')
# The camera catches both the cooking corner and the open end of the counter
for i in range(4):
 x=-1.741+i*.04
 box(x,-3.282,1.684,.038,.076,.246-i*.017,'af966e','base',.004)
for i in range(3):
 path([(-3.56,5.382,.25),(-3.57,5.361,.17),(-3.53,5.59,.036),(-3.52,5.635,.025),(-3.48,5.99,.025+i*.004)],.003,'232326')
for lamp in scene.objects:
 if lamp.type=='LIGHT':lamp.visible_glossy=False
ob=scene.camera
positions.update({
 'Dryer':((2.79,-4.975,1.27),(2.73,-3.24,1.27),15,-.234),
 'TV':((-2.752,3.45,1.27),(0,3.715,1.27),17.2,-.019),
 'Living':((-1.66,.307,1.39),(-1.87,4.45,1.39),18,-.066),
 'Records':((-1.563,2.481,1.445),(-.49,4.481,1.445),16.9,-.105),
 'Desk':((-1.515,5.315,1.415),(-3.512,5.995,1.415),19.5,-.205),
 'Entry':((-1.13,-1.16,1.31),(-1.979,-3.43,1.31),20,-.054),
 'Island':((-.686,-4.84,1.455),(2.143,-4.23,1.455),19,-.064),
 'Tower':((.50,-4.57,1.38),(-1.78,-4.684,1.38),19,-.053)
})
size=int(sys.argv[1]);scene.cycles.samples=int(sys.argv[2]);scene.render.resolution_x=size;scene.render.resolution_y=round(size*.66667)
scene.render.use_persistent_data=True
for shot in sys.argv[3:]:
 for obj in scene.objects:
  if obj.name.startswith('Tumble dryer') and obj.location.y < -3.932:
   obj.hide_render=shot=='Dryer'

 pos,tar,lens,off=positions[shot]
 ob.location=pos;ob.rotation_euler=(Vector(tar)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
 cam.lens=lens;cam.shift_y=off;scene.render.filepath=os.path.abspath(shot+str(size)+'.jpg')
 bpy.ops.render.render(write_still=True)

