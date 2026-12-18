from pathlib import Path
import json,trimesh,math,sys
import numpy as np
from shapely.geometry import Polygon,box
import fitz
from shapely.ops import unary_union
import ezdxf
s=trimesh.load('Apartment.glb')
def bounds(n):
 a=[]
 for k in s.graph.transforms.children[n]:
  t,g=s.graph[k];a.append(s.geometry[g].copy().apply_transform(t).bounds)
 return np.array(a)
def fit(a,b):
 assert np.allclose(a,b,atol=.00012),(a,b)
d=json.load(open('measured.json'))
floors=unary_union([box(*t[:4])for t in d['floors'] if t[-1]!='Threshold'])
area=sum(Polygon(v).area for v in d['boundaries'].values())
fit(Polygon(d['boundaries']['Living room']).area,25.9299)
fit(area,d['total'])
fit(floors.area+d['reveals'],area)
for n in ['Media console','TV AC','75 inch TV','Computer desk','Laundry peninsula','Window / Living glazing']:
 a=bounds(n)
 print(n,a[:,0,:].min(0).round(3),a[:,1,:].max(0).round(3))
a=bounds('Media console');fit([-a[:,1,2].max()-.90,6.96+a[:,0,2].min(),np.ptp(a[:,:,2])],[1.72,1.94,2.40])
a=bounds('75 inch TV');dim=a[2,1,:]-a[2,0,:];fit(np.linalg.norm(dim[1:])/.0254,75)
a=bounds('TV AC');fit(-a[-2,:,2].mean()-.9,1.43)
a=bounds('Laundry peninsula');fit(a[0,1,0]-a[0,0,0],1.04)
a=bounds('Window / Living glazing');fit(a[-1,0,2]+.2,-6.96)
a=bounds('Living room floor 2')
last=a[:-1][abs(a[:-1,0,2]+6.96)<.0001]
print('Final row',len(last),last[0]);fit(last[:,1,2]-last[:,0,2],.5788)
for i,x in enumerate(d['furn']):
 n,cx,cy,w,h,c,k,fixed=x
 p=box(cx-w/2,cy-h/2,cx+w/2,cy+h/2)
 if p.difference(floors).area>1e-6:print('outside',n,p.difference(floors).area)
 if k in ('rug','tv'):continue
 for m,X,Y,W,H,c2,k2,f in d['furn'][:i]:
  if k2 not in ('rug','tv') and (a:=p.intersection(box(X-W/2,Y-H/2,X+W/2,Y+H/2)).area)>1e-5:print(n,m,a)
f=fitz.open('Floor-plan.pdf')
txt=''.join(x.get_text() for x in f)
for n in ['13.24','25.93','6.94','104 cm','606','172','194']:assert n in txt,n
assert '13.50' not in txt
doc=ezdxf.readfile('Apartment.dxf');assert not doc.audit().errors
print('Checks complete, inside floor area',d['total'])

