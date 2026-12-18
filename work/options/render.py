import bpy,bmesh,math,json,sys,os,random,time
from mathutils import Vector,Matrix
from math import sin,cos,pi
from params import *
random.seed(32)
rng=random.uniform
data=json.load(open('geo.json'))
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.max_bounces=8
scene.cycles.diffuse_bounces=5
scene.cycles.glossy_bounces=4
scene.cycles.use_denoising=True
scene.cycles.use_adaptive_sampling=True
scene.cycles.adaptive_threshold=.038
scene.cycles.sample_clamp_indirect=7
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='JPEG';scene.render.image_settings.quality=96
scene.render.threads_mode='FIXED';scene.render.threads=10
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
world=bpy.data.worlds.new("Winter sky");world.use_nodes=True
scene.world=world
world.node_tree.nodes["Background"].inputs[0].default_value=(.86,.915,1,1)
world.node_tree.nodes["Background"].inputs[1].default_value=1.9
cache={}
def rgb(c):return tuple((int(c[i:i+2],16)/255.)**2.2 for i in [0,2,4])+(1.,)
def mat(c,t):
 if (c,t) in cache:return cache[c,t]
 m=bpy.data.materials.new(t+' '+c);cache[c,t]=m;m.use_nodes=True
 nt=m.node_tree;n=nt.nodes;l=nt.links.new
 b=n.get("Principled BSDF");p=b.inputs
 p['Base Color'].default_value=rgb(c)
 p['Roughness'].default_value={'floor':.27,'stone':.25,'ceramic':.18,'enamel':.255,'metal':.275,'brushed':.34,'tv':.095,'mirror':.018,'blackglass':.15,'wood':.39,'cloth':.83,'wall':.78,'rug':.93}.get(t,.46)
 if t in ('metal','brushed','mirror'):p['Metallic'].default_value=.985
 if t in ('tv','blackglass'):p['Metallic'].default_value=.38
 if t in ('cloth','rug'):p['Sheen Weight'].default_value=.28
 if t=='emit':p['Emission Color'].default_value=rgb(c);p['Emission Strength'].default_value=4.
 if t in ['floor','stone','cloth','rug','wood','wall','brushed']:
  scale,amp,freq={'floor':(3,.21,280),'stone':(96,.19,250),'wood':(4,.31,180),'cloth':(52,.24,510),'rug':(15,.18,605),'wall':(35,.027,290),'brushed':(6,.08,320)}[t]
  tex=n.new('ShaderNodeNewGeometry').outputs['Position']
  if t in ('wood','brushed'):
   sc=n.new('ShaderNodeVectorMath');sc.operation='MULTIPLY';sc.inputs[1].default_value=(22,1,3) if t=='wood' else (2,3,60);l(tex,sc.inputs[0]);tex=sc.outputs[0]
  def noise(scale):
   q=n.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=scale;q.inputs['Detail'].default_value=5;q.inputs['Roughness'].default_value=.68;l(tex,q.inputs['Vector']);return q.outputs['Fac']
  ra=n.new('ShaderNodeValToRGB')
  for elem,pos,fac in zip(ra.color_ramp.elements,[.31,.69],[1-amp,1+amp]):
   elem.position=pos;elem.color=tuple(v*fac for v in rgb(c)[:3])+(1,)
  l(noise(scale),ra.inputs[0]);l(ra.outputs[0],p['Base Color'])
  bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.29 if t in ['cloth','rug'] else .1;bump.inputs['Distance'].default_value=.002 if t in ['cloth','rug'] else .00035
  l(noise(freq),bump.inputs['Height']);l(bump.outputs[0],p['Normal'])
 sw={'floor':'floor','stone':'stone','rug':'rug','vista':'view'}.get(t)
 if t=='cloth' and c in ('797977','949393','888783','656566'):sw='sofa'
 if t=='floor' and c=='d7d1c6':sw=None
 if sw:
  img=n.new('ShaderNodeTexImage');img.image=bpy.data.images.load(os.path.abspath(sw+'.jpg'),check_existing=True)
  coord=n.new('ShaderNodeTexCoord').outputs['Generated']
  if sw=='view':
   sep=n.new('ShaderNodeSeparateXYZ');com=n.new('ShaderNodeCombineXYZ');l(coord,sep.inputs[0]);l(sep.outputs[0],com.inputs[0]);l(sep.outputs[2],com.inputs[1]);coord=com.outputs[0]
  else:
   img.projection='BOX';img.projection_blend=.17
   if sw in ['stone','sofa']:coord=n.new('ShaderNodeNewGeometry').outputs['Position']
  nd=n.new('ShaderNodeMapping');l(coord,nd.inputs[0])
  nd.inputs['Scale'].default_value={'view':(.93,.48,1),'floor':(.5,.5,.5),'stone':(1.45,)*3,'rug':(.55,.54,1),'sofa':(3.25,)*3}[sw]
  nd.inputs['Location'].default_value={'view':(.04,.52,0),'rug':(.022,.053,0),'floor':(rng(0,.4),rng(0,.4),0)}.get(sw,(0,0,0))
  l(nd.outputs[0],img.inputs[0])
  if sw=='view':
   emit=n.new('ShaderNodeEmission');l(img.outputs[0],emit.inputs[0]);emit.inputs[1].default_value=6;l(emit.outputs[0],n.get('Material Output').inputs['Surface']);m.cycles.emission_sampling='NONE'
  else:l(img.outputs[0],p['Base Color'])
 return m
def mesh(name,vs,fs):
 m=bpy.data.meshes.new(name);m.from_pydata(vs,[],fs);m.update();return m
def make(name,me,loc,c,t,ang=0,bevel=0):
 ob=bpy.data.objects.new(name,me);scene.collection.objects.link(ob)
 ob.location=loc;ob.rotation_euler[2]=ang;me.materials.append(mat(c,t))
 if bevel>.0001:
  mod=ob.modifiers.new('soft edge','BEVEL');mod.width=bevel;mod.segments=4 if bevel>.01 else 2;mod.harden_normals=True
  ob.modifiers.new('normals','WEIGHTED_NORMAL')
 return ob
def box(x,y,z,w,d,h,c,t='base',r=.0015,a=0,typ='b',name='Part'):
 if min(w,d,h)<=.0001:return
 if typ in ['e','c']:
  bm=bmesh.new()
  if typ=='e':bmesh.ops.create_uvsphere(bm,u_segments=24,v_segments=14,radius=.5)
  else:bmesh.ops.create_cone(bm,cap_ends=True,cap_tris=False,segments=36,radius1=.5,radius2=.5,depth=1)
  bm.transform(Matrix.Diagonal((w,d,h,1)));me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free()
  for f in me.polygons:f.use_smooth=(typ=='e' or len(f.vertices)==4)
  r=0 if typ=='e' else min(r,.001)
 else:
  end=r-d/2 if typ=='taper' else d/2
  if typ=='taper':r=.001
  me=mesh(name,[(i,j,k) for k in (-h/2,h/2) for i,j in [(-w/2,-d/2),(w/2,-d/2),(w/2,end),(-w/2,d/2)]],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
 return make(name,me,(x,y,z+h/2),c,t,a,min(.48*min(w,d,h),r))
def path(pts,rad,c,t='base',cyclic=False):
 cu=bpy.data.curves.new('Detail','CURVE');cu.dimensions='3D';cu.bevel_depth=rad;cu.bevel_resolution=2
 spl=cu.splines.new('POLY');spl.points.add(len(pts)-1);spl.points.foreach_set('co',[q for p in pts for q in (*p,1.)]);spl.use_cyclic_u=cyclic
 return make('Detail',cu,(0,0,0),c,t)
def light(loc,target,power,size,col=(1,.94,.83),size2=None):
 l=bpy.data.lights.new('Light','AREA');l.energy=power;l.shape='RECTANGLE';l.size=size;l.size_y=size2 or size;l.color=col
 ob=bpy.data.objects.new('Light',l);scene.collection.objects.link(ob);ob.location=loc;ob.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
 return ob
framecol='f3f1ee'
for name,layer,boxes in data['parts']:
 for x,y,z,w,d,h,c,r,typ,a in boxes:
  if c=='b8ddeb' or name=='Window returns':continue
  if typ=='wire':
   path([(x+rad*cos(a),y+rad*sin(a),z+ht) for rad,ht in [(.053,0),(.076,.063),(.081,.11),(.073,.154),(.05,.185),(.024,.2)]],.0026,'17191a','metal');continue
  if name=='Double bed' and z>=.50:continue
  if name=='Woven rug' and z>.01:continue
  if name=='Sectional sofa' and a!=0:continue
  if name=='Kitchen splashback' and c=='efece6':r=.004
  t='base'
  if layer=='Floors' and z>-.01:
   t='floor';c=['74716f','76736f','787573','777472'][int((x+y)*100)%4] if c!='e2dbcb' else 'd7d1c6';r=.0007
  elif layer in ['Walls','Doors','Windows','Ceilings']:t='wall';c=framecol if c=='f4f1e9' else c
  elif c=='958d83':t='stone';c='96918b'
  elif c in ['737577','999a9c','8a9093','b4babc','878c90','706e6e','72777b']:t='metal';c='b1b4b4'
  elif c=='b1acaa' or name=='Graphite dishwasher' and c=='4e4d4d':t='brushed';c='b2b2b0' if name=='Refrigerator' else '737476'
  elif c in ['91aeba','abc1c7']:t='mirror';c='f8f9fa'
  elif c=='243449':t='tv';c='151920'
  elif c in ['31383b','11171b','15181b','232324']:t='blackglass';c='18191c'
  elif c in ['f4f1e9','f5f5f3','fbfaf6']:t='enamel'
  elif c in ['efece6','dddcd6']:t='ceramic'
  elif c in ['ba8c62','b38865']:t='wood'
  elif name in ['Sectional sofa','Ottoman']:t='cloth';r=max(.025,r)
  elif name=='Woven rug':t='rug'
  elif c=='ffedcb':t='emit'
  if name=='Three pendants' and typ=='e':t='emit'
  if name=='75 inch TV' and c=='171e24':t='tv'
  if name=='Room 2 curtain':t='cloth'
  if name=='Open crockery shelves' and typ=='c':t='ceramic'
  box(x,y,z,w,d,h,c,t,r or (.0003 if layer=='Walls' else .0014),a,typ,name)
box(0,0,2.60,10,16,.09,'f9f8f3','wall')
for x,y,lx,ly in [(-1.8,2.9,.31,.31),(-.18,-4.74,1.26,.13),(1.95,4.24,.26,.26)]:
 box(x,y,2.557,lx,ly,.043,'f5f3ef','emit',.018,typ='c' if lx==ly else 'b')
light((-1.825,L-.035,1.57),(-1.8,2,1.3),430,3.34,(.89,.94,1),1.9)
light((KE-.07,KY+.56,1.75),(-1,-5.1,1.07),170,1,(.89,.94,1),1.46)
light((KR-.07,K-1.1,1.52),(0,-4.,1.22),220,1.49,(.89,.94,1),1.94)
light((-.12,-4.78,2.53),(-.35,-5.71,.12),76,1.75,(1,.9,.79),.65)
light((-1.69,1.92,2.54),(-1.68,2,.12),65,2.0)
light((3.84,4.12,1.65),(1.6,4.1,1),138,1,(.92,.955,1),.78)
light((2.63,5.64,1.64),(2.54,2.99,1.11),95,1,(.92,.955,1),.78)
light((3.87,winmid,1.5),(.9,-1.2,.83),145,.88,(.89,.94,1),.95)
light((1.85,4.23,2.53),(2.2,4.1,0),50,1.5)
light((2,-1.61,2.54),(1.7,-1.6,0),50,1.5)
if os.path.exists('detail.py'):exec(open('detail.py').read())
cam=bpy.data.cameras.new('Camera');ob=bpy.data.objects.new('Camera',cam);scene.collection.objects.link(ob);scene.camera=ob
positions={'Tower':((.81,-4.58,1.39),(-2.03,-4.84,1.39),21,-.064),'Kitchen':((-.36,-3.42,1.48),(-.33,-6.19,1.48),17,-.087),'Living':((-1.23,.08,1.42),(-1.95,4.98,1.42),19,-.074),'Bedroom':((.64,5.49,1.51),(2.96,3.06,1.51),18,-.103),'Study':((3.47,-.28,1.49),(1.75,-2.85,1.49),16,-.075),'Island':((-.89,-5.59,1.41),(1.54,-4.12,1.41),19,-.056)}
size=int(sys.argv[1]);scene.cycles.samples=int(sys.argv[2])
scene.render.resolution_x=size;scene.render.resolution_y=int(size*.667)
for shot in sys.argv[3:]:
 pos,tar,lens,off=positions[shot]
 ob.location=pos;ob.rotation_euler=(Vector(tar)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
 cam.lens=lens;cam.shift_y=off
 scene.render.filepath=os.path.abspath(shot+str(size)+'.jpg')
 bpy.ops.render.render(write_still=True)

