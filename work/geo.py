import numpy as np, cv2, pycolmap as p, sys,os
from scipy.spatial.transform import Rotation as R
from scipy.optimize import least_squares
def load(k, ref=0, orient=0, f=None):
 r=p.Reconstruction('models/'+str(k));ims={int(i.name[:4]):i for i in r.images.values()}
 if not f:f=r.cameras[1].focal_length
 K=np.array([[f,0,288],[0,f,512],[0,0,1]])
 cam={i:im.cam_from_world().rotation.matrix().T@np.linalg.inv(K) for i,im in ims.items()}
 C={i:im.projection_center() for i,im in ims.items()}
 if ref==0 and 0 not in ims:ref=min(ims)
 # basis of right, forward, up
 B=cam[ref]@K@np.array([[1,0,0],[0,0,-1],[0,1,0]])@R.from_euler('z',-orient,degrees=True).as_matrix()
 # use observations
 Ls=[];ws=[]
 for i in sorted(ims)[::1]:
  if not os.path.exists(f'lines/{i}.npy'):
   l=cv2.createLineSegmentDetector(0).detect(cv2.imread('frames/%04d.jpg'%i,0))[0]
   np.save(f'lines/{i}',l.reshape(-1,4))
  a=np.load(f'lines/{i}.npy')
  w=np.linalg.norm(a[:,:2]-a[:,2:],axis=1);a=a[w>40];w=w[w>40]
  b,c=[np.c_[xy,np.ones(len(w))]@cam[i].T for xy in [a[:,:2],a[:,2:]]]
  l=np.cross(b,c);Ls.extend(l/np.linalg.norm(l,axis=1)[:,None]);ws.extend(w)
 L=np.array(Ls)@B;ws=np.array(ws)**.7
 def err(x):
  q=L@R.from_rotvec(x).as_matrix()
  return q[np.arange(len(L)),np.argmin(abs(q),axis=1)]*ws/30
 x=np.zeros(3)
 for s in [.075,.025,.01,.004]:
  x=least_squares(err,x,loss='cauchy',f_scale=s).x
 B=B@R.from_rotvec(x).as_matrix()
 M={i:B.T@q for i,q in cam.items()}
 T={i:B.T@q for i,q in C.items()}
 return r,ims,T,M
def ray(i,x,y):return M[i]@[x,y,1]
def proj(i,x,y,z=0,axis=2):
 v=ray(i,x,y);return T[i]+v*(z-T[i][axis])/v[axis]
def lookup(i,x,y,radius=10):
 im=ims[i]; pts=[q for q in im.points2D if q.has_point3D() and np.linalg.norm(q.xy-[x,y])<radius]
 if not pts:return None
 return np.median([T[i]+M[i]@np.r_[q.xy,1]*((im.cam_from_world()*r.points3D[q.point3D_id].xyz)[2])*scale for q in pts],axis=0)
def init(k,ref=0,orient=0,f=None):
 global r,ims,T,M,scale
 r,ims,T,M=load(k,ref,orient,f);scale=1
def setscale(sc,origin):
 global T,scale
 T={i:(v-origin)*sc for i,v in T.items()};scale*=sc
def info(a):
 for i in a:
  x,y,z=ray(i,288,512);print(i,*T[i].round(3),round(np.degrees(np.arctan2(x,y)),1),round(np.degrees(np.arcsin(z)),1))
np.set_printoptions(precision=3,suppress=True)
if __name__=='__main__':
 init(*map(int,sys.argv[1:]));info(sorted(ims)[::max(len(ims)//26,1)])
