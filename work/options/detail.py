scene.view_settings.exposure=-1.32
for x,y,z,w,h in [(-1.89,L+.29,.13,4.22,2.48)]:
 ob=box(x,y,z,w,.007,h,'ffffff','vista',0)
 ob.visible_shadow=ob.visible_diffuse=False
for x in [-3.22,-.56]:
 for j in range(34):
  q=box(x,L+.135,.34+.059*j,.867,.057,.053 if j<16 else .024,'edece8','wall')
  q.rotation_euler.x=.55
for x,y,w,z in [(4.065,4.11,1.08,1.21),(4.065,winmid,.92,1.05),(KR+.14,(KCUT+K-.31)/2,K-.37-KCUT,.34)]:
 for j in range(14 if x>4 and z>1.2 else 16 if x>4 else 34):
  box(x,y,z+j*.062,.036,w,.043,'dfdeda','wall').rotation_euler.y=-.26
sun=bpy.data.lights.new('Sun','SUN');sun.energy=6.5;sun.angle=.045;sun.color=(1,.92,.77)
sobj=bpy.data.objects.new('Sun',sun);scene.collection.objects.link(sobj);sobj.rotation_euler=Vector((-.19,-1,-.39)).to_track_quat('-Z','Y').to_euler()
def fabric(name,nu,nv,fn,c,thick):
 vs=[fn(i/nu,j/nv) for j in range(nv+1) for i in range(nu+1)]
 fs=[(k,k+1,k+nu+2,k+nu+1) for j in range(nv) for i in range(nu) for k in [j*(nu+1)+i]]
 me=mesh(name,vs,fs)
 for f in me.polygons:f.use_smooth=True
 ob=make(name,me,(0,0,0),c,'cloth')
 ob.modifiers.new('Body','SOLIDIFY').thickness=thick
 return ob
for x in [-3.41,-.37]:
 def pleat(u,v):
  f=u*36+.4*sin(v*3+u*9)
  return x+(u-.5)*(.43+.105*(1-v)),L-.166+.041*sin(f)+.012*sin(f*2),.275+v*2.285+.012*sin(15*u)*(1-v)
 fabric('Curtain',120,26,pleat,'d5d1cd',.003)
box(-1.89,L-.15,2.554,3.66,.03,.024,'eeeae6')
for x,ys in [(-3.63,[2.26,4.88]),(-2.83,[2.26,4.88]),(-2.62,[4.01,4.86]),(-2.18,[4.01,4.86])]:
 for y in ys:box(x,y,0,.052,.052,.086 if x< -2.7 else .063,'212226','metal',typ='c')
for i,(y,c) in enumerate([(2.57,'daa935'),(2.98,'ded8ca'),(4.45,'353743'),(4.12,'b8b1aa')]):
 ob=box(-3.18+.048*(i%2),y,.443,.19,.433,.392,c,'cloth',.094,(-1)**i*.32)
 ob.rotation_euler.y=-.35;ob.rotation_euler.x=(-1)**i*.24
for i in range(2):
 box(-2.345,3.286,.454+i*.022,.205,.271,.021,['927151','29413f'][i],'base',.003,.11*i)
def drape(u,v):
 a=(u-.5)*2.21;b=v*1.77-.265
 x=2.575+min(.833,abs(a))*(1 if a>0 else -1);y=3.635+max(-.015,b)
 k=max(0,abs(a)-.833);m=max(0,-b-.015)
 x+=.041*(1-math.exp(-k*30))*(1 if a>0 else -1)+k*.033*sin(42*v)
 y-=.038*(1-math.exp(-m*36))+m*.046*sin(47*u)
 z=.598-math.hypot(k,m)+.01*sin(19*u+5*v)*sin(28*v)+.009*sin(31*u+8*v)+.004*sin(87*u+12*v)*cos(31*v)+.06*math.exp(-((v-.955)/.047)**2)
 return x,y,z
fabric('Duvet',164,118,drape,'e4ded2',.034)
def cover(u,v):
 x,y,z=drape(u,.285+.247*v+.012*sin(u*6))
 return x+(u-.5)*.045,y,z+.025+.008*sin(v*14+8*u)
fabric('Throw',148,40,cover,'617475',.012)
for x in [2.17,2.98]:
 ob=box(x,5.375,.529,.723,.46,.195,'faf9f6','cloth',.096,rng(-.05,.05));ob.rotation_euler.x=.14
for x in (1.86,3.29):
 for y in (3.72,5.60):box(x,y,0,.084,.084,.069,'343334',typ='c')
# thin leaf clusters
for x,y,z,sz in [(-.22,2.95,.693,1.),(HBX+.822,KY+.093,1.435,.48),(PEN+.117,K-.109,1.815,.45),(KE-.107,K-.109,2.08,.52)]:
 for j in range(29):
  a=j*2.401;d=rng(.045,.21)*sz;h=sz*.19-d*.93+rng(-.045,.045)*sz
  def leaf(u,v):
   r=d*(.46+.7*v);w=.046*sz*(2*u-1)*sin(pi*v)**.8
   return x+r*cos(a)-w*sin(a),y+r*sin(a)+w*cos(a),z+h*(.4+.6*v)+.042*sz*sin(v*pi)+.4*abs(w)
  path([(x,y,z),(x+.46*d*cos(a),y+.46*d*sin(a),z+.4*h)],.0014,'47542a')
  fabric('Leaf',5,9,leaf,random.choice(['46582a','4b6635','52672d','385433']),.0005)
