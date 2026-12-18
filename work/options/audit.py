from pathlib import Path
import numpy as np, trimesh,json
from shapely.geometry import box
from shapely.ops import unary_union
r=Path('../../Redesign')
base=json.load(open('base.json'))
for n in ['studio','original','office']:
 data=json.load(open(n+'.json'))
 for k in ['walls','floors','areas','openings','total']:assert data[k]==base[k],k
 names=[a[0] for a in data['parts']]
 assert 'Tumble dryer' in names and 'Bathroom washer' in names
 if n=='original':continue
 for alt in [0,1]:
  fs=[a for a in data['furn'] if not (alt and n=='studio' and a[0] in ['Wall worktable','Studio stool','Exercise mat'])]
  if alt and n=='studio':fs+=data['workmode'][1]
  region=unary_union([box(*f[:4]) for f in data['floors']])
  loc={}
  for name,x,y,w,h,c,t,_ in fs:
   p=box(x-w/2,y-h/2,x+w/2,y+h/2)
   assert p.difference(region).area<1.e-6,name
   if t in ('rug','tv'):continue
   for key,q in loc.items():
    if key=="Wall worktable" and name=="Studio stool" and not alt: continue
    if key.startswith('Dining table') and name.startswith('Dining chair'):continue
    assert p.intersection(q).area<.00001,(name,key,p.intersection(q).area)
   loc[name]=p
 print(n,'shell & footprints OK')
files=list(r.glob('*.glb'));assert len(files)==6
for f in files:
 s=trimesh.load(f)
 def boxes(name):
  for k in s.graph.transforms.children[name]:
   m,mesh=s.graph[k];yield s.geometry[mesh].copy().apply_transform(m).bounds
 def bounds(name):
  parts=np.vstack(list(boxes(name)));return parts.min(0),parts.max(0)
 keys=s.graph.nodes
 assert not any('wardrobe' in k.lower() for k in keys)
 assert bounds('Bathroom washer')[0][0]>3.7
 assert bounds('Tumble dryer')[0][-1]>2.28
 assert len([k for k in keys if k.startswith('Dining chair ')])==(6 if 'six' in f.stem else 4)
 if 'Studio' in f.stem:
  assert bounds('Computer desk')[1][-1] < -5.35
  assert ('Exercise mat' in keys)==('exercise' in f.stem)
  if 'exercise' in f.stem:
   gap=bounds('Wall worktable')[0][1]-bounds('Studio stool')[1][1]
   print('Stool gap',round(gap,3));assert gap>.30
  assert 'Studio mirror' in keys and 'Storage bench' in keys
  assert (bounds('Wall worktable')[1][-1]-bounds('Wall worktable')[0][-1]>.5)==('hobby' in f.stem)
 for n,dim in [('Dining table',.029),('Travertine table',.021)]:
  legs=[b-a for a,b in boxes(n) if (b-a)[1]>.31 and a[1]<.1]
  assert len(legs)==4 and all(np.allclose(v[[0,2]],dim,atol=.0004) for v in legs)
 for c in [k for k in keys if k.startswith('Dining chair ')]:
  for low,hi in boxes(c):
   for a,b in boxes('Dining table'):
    assert (np.minimum(hi,b)-np.maximum(low,a)).min()<=.0001
 for name in ['Entry bench','Entry mirror','Entry slats','Hall runner rug','Hall prints','Floating shoe cabinet','Hall lighting']:
  assert name in keys,name
 assert abs(bounds('Hall prints')[1][0]-.1426)<.0001
 assert abs(bounds('Entry bench')[0][0]+.387)<.0001
 assert abs(bounds('Hall lighting')[0][1]-2.090)<.0001
 assert abs(bounds('Hall runner rug')[1][0]-.84)<.0001
 print('Validated',f.stem)

