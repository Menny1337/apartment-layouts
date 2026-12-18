src=open('render.py').read().split("positions={")[0]
src=src.replace("if c=='b8ddeb'","if name=='WC leaf':continue\n  if c=='b8ddeb'").replace(" or name=='Window returns'", " or name=='Window returns'")
exec(src)
from shots import views
for xyz,target,power,size in [((4.39,1.25,1.68),(2.3,1.1,1),122,1.35),((2.83,.77,2.51),(2.62,.21,.65),38,.7),((1.59,2.12,2.52),(1.85,2.26,0),24,.52),((.71,6.6,2.535),(.62,6.35,.4),22,.4),((.54,1.45,2.066),(.59,1.53,0),19,.38),((-1,-1.53,2.53),(-1.1,-1.11,.14),46,.87)]:
 light(xyz,target,power,size)
 box(xyz[0],xyz[1],xyz[2]+.011,size*.54,size*.54,.017,'fff7ec','emit',typ='c') if xyz[2]>2 and xyz[1]<6 else None
for j in range(26):
 box(4.641,1.30,.89+.064*j,.047,2.45,.037,'eceae6','wall')
for x,y,w,d in [(3.36,2.14,.017,.91),(3.68,1.69,.64,.017)]:
 box(x,y,2.004,w,d,.024,'999a99','metal')
 for i in [-1,1]:box(x+i*(w-.017)/2,y+i*(d-.017)/2,.02,.019,.019,2.,'999a99','metal')
for j in range(7):
 box(3.86,2.57,.29+j*.29,1.2,.012,.003,'a7a197')
for i,c in enumerate(['baa476','345247','f1ebe1']):box(3.0+.066*i,.244,.885,.062,.062,.151-i*.026,c,'ceramic',typ='c')
for lamp in bpy.data.objects:
 if lamp.type=="LIGHT" and lamp.data.type=="AREA":lamp.visible_glossy=False
size=int(sys.argv[1]);scene.cycles.samples=int(sys.argv[2]);scene.cycles.max_bounces=6
scene.render.resolution_x=size;scene.render.resolution_y=round(size*.625)
scene.render.use_persistent_data=True;scene.cycles.use_animated_seed=False
scene.view_layers[0].use_pass_z=True
scene.use_nodes=True; nt=scene.node_tree;nt.nodes.clear()
rl=nt.nodes.new('CompositorNodeRLayers')
comp=nt.nodes.new('CompositorNodeComposite');nt.links.new(rl.outputs['Image'],comp.inputs['Image'])
out=nt.nodes.new('CompositorNodeOutputFile');out.base_path=os.path.abspath('tour')
out.format.file_format='OPEN_EXR';out.format.color_depth='32';out.format.color_mode='RGB';out.format.exr_codec='ZIP'
nt.links.new(rl.outputs['Depth'],out.inputs[0])
for shot in sys.argv[3:] or views:
 pos,tar,lens,off=views[shot]
 ob.location=pos;ob.rotation_euler=(Vector((*tar,pos[2]))-Vector(pos)).to_track_quat('-Z','Y').to_euler()
 cam.lens=lens;cam.shift_y=off
 scene.render.filepath=os.path.abspath('tour/'+shot+str(size)+'.jpg')
 out.file_slots[0].path=shot+str(size)+'-'
 bpy.ops.render.render(write_still=True)
