import ezdxf,fitz,json,struct,trimesh
from shapely.geometry import Polygon,box
from shapely.ops import unary_union
data=json.load(open('geo.json'))
d=ezdxf.readfile('../outputs/Apartment.dxf')
s=d.modelspace(); print('DXF problems', len(d.audit().errors))
ps=[Polygon(list(q.get_points('xy'))) for q in s.query('LWPOLYLINE[layer=="A-BOUNDARY"]')]
print("DXF areas",len(ps),[round(p.area*1e-6,4) for p in ps],unary_union(ps).area/1e6)
assert abs(unary_union(ps).area/1e6-data['total'])<1e-6
assert sum(p.area for p in ps)==unary_union(ps).area
p=fitz.open('../outputs/Floor-plan.pdf');assert len(p)==6
assert all(f'{a+1e-8:.2f}' in p[0].get_text() for a in data['areas'])
with open('../outputs/Apartment.glb','rb') as f:
 f.seek(12);ln=struct.unpack('<I',f.read(4))[0];f.read(4);doc=json.loads(f.read(ln))
 print('GLB area details',doc['nodes'][-1].get('extras'))
 assert any(item.get('extras',{}).get('interiorAreaM2')==data['total'] for item in doc['nodes'])
scene=trimesh.load('../outputs/Apartment.glb');print('GLB bounds',scene.bounds)
assert abs(scene.bounds[1,1]-2.60)<1e-5
floors=unary_union([box(x,y,z,w) for x,y,z,w,t in data['floors']])
for n,x,y,w,h,*_ in data['furn']:
 fp=box(x-w/2,y-h/2,x+w/2,y+h/2)
 assert fp.difference(floors).area<.00001,n
print("Floor coverage OK")

import numpy as np
from params import *
def meshes(n):
 pieces=[]
 for key in scene.graph.transforms.children[n]:
  matrix,mesh=scene.graph[key]
  pieces.append(scene.geometry[mesh].copy().apply_transform(matrix))
 return pieces
def measure(n):
 pieces=meshes(n)
 vs=np.vstack([q.vertices for q in pieces if q.extents[1]>.5 or q.bounds[0,1]<.01])
 size=np.ptp(vs,axis=0)
 print(n, size)
 return size
for n,dims in [('Room 2 wardrobe',[3.60,2.35,.60]),('Wardrobe return',[.60,2.35,.50]),('Bedroom wardrobe',[2.,2.35,BD]),('Bedroom end panel',[Panel,2.35,Tip])]:
 assert np.allclose(measure(n),dims,atol=.0001)
glass=next(q for q in meshes('Angled mirror') if q.extents[1]>2.1 and q.extents[1]<2.34 and q.extents[0]>.2)
assert np.allclose(sorted(glass.bounding_box_oriented.primitive.extents),[.012,.5,RH-.042],atol=.00001)
print('Mirror door',glass.bounding_box_oriented.primitive.extents)
window=meshes('Window / Living glazing')
assert np.isclose(max(q.extents[0] for q in window),3.6)
assert np.isclose(max(q.extents[1] for q in window),2.1)
reveal=next(q for q in window if np.isclose(q.extents[2],.20) and np.isclose(q.extents[1],.30))
back=max(meshes('Kitchen back 11'),key=lambda q:q.extents[1])
assert np.isclose(back.bounds[0,2]-reveal.bounds[1,2],AXIS,atol=1e-5)
print('Inside window to back wall',back.bounds[0,2]-reveal.bounds[1,2])

assert abs(sum(bays)-KW)<1e-6
def extents(n):
 m=meshes(n);vs=np.vstack([q.vertices for q in m])
 return np.ptp(vs,axis=0)
assert np.allclose(extents('Kitchen counter'),[KW,KH,MD],atol=.001)
ret=extents('Kitchen return')
assert np.isclose(ret[2]+MD,1.21)
assert np.isclose(ret[0]-(.037+.008-.02),WD,atol=.001)
assert sum(1 for q in meshes('Three hob drawers') if q.extents[1]>.1)==3
assert sum(1 for q in meshes('Open crockery shelves') if q.extents[1]<.025 and q.extents[0]>.45)==4
assert sum(1 for q in meshes('Refrigerator') if np.isclose(q.extents[0],.089))==4
assert abs(extents('Graphite dishwasher')[0]-DISH)<.012
print('Kitchen worktop / return / drawer, shelf, fridge and dishwasher checks passed')
print('Kitchen wall to sink divider',KE-cuts[6])
assert not d.audit().errors

print('Checking latest GLB against tape readings')
for n,idx,tgt in [('Laundry peninsula',1,1.11),('Kitchen counter',1,.91),('Kitchen return',1,.91),('Corner base',1,.91),('Over-oven cabinet',1,.49),('Over-fridge cabinet',1,.38),('Open crockery shelves',0,.70),('Open crockery shelves',1,.78),('Corner wall pair',2,.80),('Corner wall pair',1,.78),('Oven stack',2,.60),('Graphite dishwasher',0,.60)]:
 v=extents(n)[idx]
 assert np.isclose(v,tgt,atol=.0002),(n,v)
 print(n,round(v,3))
niche=meshes('Microwave niche')
boards=sorted([q for q in niche if np.isclose(q.extents[1],.018) and np.isclose(q.extents[0],.6)],key=lambda q:q.bounds[0,1])
assert len(boards)==2 and np.isclose(boards[1].bounds[0,1]-boards[0].bounds[1,1],.50)
for w in [.375,.795]:
 assert any(np.isclose(q.extents[0],w) for q in meshes('Sink upper cabinets'))
assert len([q for q in meshes('Corner wall pair') if np.isclose(q.extents[2],.395)])==2
assert 'IMG_7206.MOV' in p[-1].get_text()
print('Cabinet and niche tests passed')
assert len(doc['images'])>=4
im_names=[m.get('name','').split(' · ')[0] for m in doc['materials'] if 'baseColorTexture' in m.get('pbrMetallicRoughness',{})]
assert set(('floor','sofa','stone','rug'))<=set(im_names)
assert all('bufferView' in img for img in doc['images'])
print('embedded textures',sorted(set(im_names)))
from shapely.geometry import LineString
from shapely.affinity import rotate
line=LineString([(MX+Run,MY+Tip),(MX,MY+BD)])
bed=box(1.76,3.635,3.39,5.705)
print("Minimum mirror to bed",min(rotate(line,-angle,origin=line.coords[0]).distance(bed) for angle in range(66)))

