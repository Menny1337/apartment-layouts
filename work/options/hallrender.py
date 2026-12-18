import sys,os
folder=sys.argv[1]
src=open('studio.py' if folder=='B' else 'shots2.py').read().split('ob=scene.camera;positions={')[0]
src=src.replace('exec(s.replace(\'geo.json\'',"""s=s.replace(" if min(w,d,h)<=.0001:return",''' if typ=='disc':
  ob=box(x,y,z+(h-w)/2,h,d,w,c,t,.0001,0,'c',name)
  ob.rotation_euler.y=pi/2
  return ob
 if min(w,d,h)<=.0001:return''').replace('segments=36','segments=96').replace("  if c=='b8ddeb'",'''  if name=='Entry objects' and z>=1.107 and c in ('513425','5c6552'): continue
  if name.endswith('finish'):t='wall'
  if c=='b8ddeb' ''')
exec(s.replace('geo.json'""")
exec(src)
light((-1.19,-1.95,2.53),(-1.14,-1.95,0),66,1.38,(1,.82,.62))
for y1 in [-2.529,-1.827,-1.013]:
 light((-.572,y1,2.498),(0,y1,1.35),10,.08,(1,.72,.46))
light((-.23,-2.205,.159),(-.23,-2.205,0),6,.021,(1,.56,.27),1.19)
light((-.3,-1.064,.122),(-.3,-1.064,0),4,.021,(1,.56,.27),.85)
light((.34,1.30,2.085),(.32,1.30,.1),36,.036,(1,.80,.56),2.18)
light((1.95,.90,2.37),(1.85,1,0),36,.65)
light((.55,1.86,1.90),(.125,1.85,1.21),5,.22,(1,.77,.52),1.00)
light((.61,5.9,2.52),(.61,6.91,.7),29,.57)
random.seed(37)
for j in range(6):
 start=Vector((-.165,-2.662,1.09))
 off=Vector((rng(-.095,.08),rng(-.22,.25),rng(.24,.54)))
 pts=[start+Vector((off.x*t**1.65,off.y*t**1.65,off.z*t)) for t in [i/16 for i in range(17)]]
 path(pts,.0019,'4a3326')
 for i,pt in enumerate(pts[4:]):
  ang=j+2.41*i
  end=pt+Vector((cos(ang)*.035,sin(ang)*.035,rng(.01,.054)))
  leaf=box(*end,.091,.021,.004,random.choice(['48573a','606845','77774c','475139']),'base',.001,ang,'e')
  leaf.rotation_euler.y=-.63
for lamp in scene.objects:
 if lamp.type=='LIGHT':lamp.visible_glossy=False
ob=scene.camera
positions={
'Reverse':((-1.73,6.81,1.39),(-1.98,1.31,1.39),16,-.056),
'Entry':((-2.13,-2.42,1.375),(-.02,-1.60,1.375),16.4,-.082),
'Front':((-2.04,-.12,1.32),(0,-1.98,1.32),18,-.051),
'Hall':((.84,.13,1.245),(.30,2.38,1.245),18,-.057),
'Art':((1.084,1.068,1.20),(.12,1.82,1.2),17,-.035),
'Passage':((.73,3.06,1.26),(.335,-.52,1.26),16,-.064),
}
size=int(sys.argv[2]);scene.cycles.samples=int(sys.argv[3]);scene.render.resolution_x=size;scene.render.resolution_y=round(size*.665)
scene.render.use_persistent_data=True
for shot in sys.argv[4:]:
 pos,tar,lens,off=positions[shot]
 ob.location=pos;ob.rotation_euler=(Vector(tar)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
 cam.lens=lens;cam.shift_y=off;scene.render.filepath=os.path.abspath(folder+'/'+shot+str(size)+'.jpg')
 bpy.ops.render.render(write_still=True)
