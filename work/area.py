from shapely.geometry import box as poly
from shapely.ops import unary_union
def shape(x,y,u,v):
 assert u>x and v>y,(x,y,u,v)
 return poly(*[round(c,5) for c in (x,y,u,v)])
def strip(ax,k,a,b,t):
 return shape(a,k-t/2,b,k+t/2) if ax=='x' else shape(k-t/2,a,k+t/2,b)
def union(ps):
 result=unary_union(ps)
 assert abs(sum(p.area for p in ps)-result.area)<.00001,(sum(p.area for p in ps),result.area)
 return result
outlines={n:union([shape(*bb) for bb in rects]).simplify(.000001) for n,rects in roomrects.items()}
thresholds={n:strip(*o[:5]) for n,*o in openings if n not in ['Window','Entry']}
internal=union([*outlines.values(),*thresholds.values()])
allfloor=union([shape(*bb) for *bb,t in floors])
assert abs(internal.area+.18-allfloor.area)<.00001
struct=union([strip(*w[:5]) for w in walls]+[strip(*w[1:6]) for w in openings if w[0]=='Window'])
assert allfloor.intersection(struct).area<1e-6
assert internal.geom_type=='Polygon'
assert not len(unary_union([allfloor,struct]).interiors)
rooms=[];areas=[]
for n,p in outlines.items():
 x,y,u,v=p.bounds
 rooms.append([n,(x+u)/2,(y+v)/2,round(u-x,4),round(v-y,4)])
 areas.append(round(p.area,6))
 print(n,rooms[-1][3:],areas[-1])
print('interior openings',round(sum(v.area for v in thresholds.values()),4),'Total',round(internal.area,4))
data=dict(parts=parts,rooms=rooms,walls=walls,openings=openings,floors=floors,furn=furn,height=H,
 areas=areas,total=round(internal.area,6),reveals=round(sum(p.area for p in thresholds.values()),6),boundaries={n:list(p.exterior.coords) for n,p in {**outlines,**{'Opening '+k:v for k,v in thresholds.items()}}.items()})
json.dump(data,open('geo.json','w'),separators=(',',':'))
print(len(parts),sum(len(p[2]) for p in parts))
