import numpy as np,json,struct,trimesh
from shapely.geometry import box
from shapely.ops import unary_union
D=json.load(open('geo.json'));E=json.load(open('base.json'))
for t in ['floors','openings','walls','areas','total','boundaries']:assert D[t]==E[t],t
region=unary_union([box(*b[:4]) for b in D['floors']])
for six in [False,True]:
 furn=[q for q in D['furn'] if not six or not q[0].startswith('Dining')]+(D['alt'][1] if six else [])
 geo={}
 for n,x,y,w,d,c,k,f in furn:
  p=box(x-w/2,y-d/2,x+w/2,y+d/2)
  if k in ('rug','tv'):continue
  assert p.difference(region).area<.00001,n
  for name,other in geo.items():
   if n.startswith("Dining chair") and name=="Dining table":continue
   if other.intersection(p).area>.00001 and ('Dining' in name or 'Dining' in n or n in ['Office drawers','Computer desk','Washing machine','Linen chest','Office chair','Window chair','Reading table','Utility cupboard','Sorting hampers','Pantry drawers','Linen sofa','Travertine table']):raise AssertionError((n,name))
  geo[n]=p
 print("Passage m",-geo['Dining table'].bounds[2],"Desk to counter",geo['Computer desk'].bounds[1]+2.363,"Chair gap",geo['Office chair'].bounds[1]+2.363)
 fn='../../Redesign/Walnut-'+('six' if six else 'four')+'.glb'
 scene=trimesh.load(fn)
 names=scene.graph.nodes
 assert not any('wardrobe' in name.lower() for name in names)
 def dims(key):
  meshes=[]
  for node in scene.graph.transforms.children[key]:
   m,g=scene.graph[node];meshes.append(scene.geometry[g].copy().apply_transform(m))
  v=np.concatenate([q.vertices for q in meshes]);return np.ptp(v,axis=0),v.min(axis=0),v.max(axis=0)
 for key in ['Dining table','Washing machine','Computer desk','Linen chest','Utility cupboard','Office chair','Pantry drawers','75 inch TV','Double bed']:
  print(key,dims(key)[0].round(4))
 assert sum(k.startswith('Dining chair ') for k in names)==(6 if six else 4)
 def boxes(n):
  for node in scene.graph.transforms.children[n]:
   m,g=scene.graph[node];yield scene.geometry[g].copy().apply_transform(m).bounds
 for c in [n for n in names if n.startswith("Dining chair ")]:
  for low,hi in boxes(c):
   for a,b in boxes('Dining table'):
    assert (np.minimum(hi,b)-np.maximum(low,a)).min()<=.0001
 print('Chair and table clear in 3D')
 for key,w,d in [('Dining table',1.88 if six else 1.34,.86),('Computer desk',1.6,.70),('Washing machine',.686,.675)]:
  assert np.allclose(dims(key)[0][[0,2]],[w,d],atol=.036)
 assert np.isclose(dims('Washing machine')[1][2],2.380,atol=.025)
print('Checks passed')
