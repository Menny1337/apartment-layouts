from scipy.optimize import least_squares
import numpy as np, cv2
def fit(nodes,ff):
 def err(q):
  rx,ry,rz,x,y,z,f,ang,panel=q
  xx=.5*np.cos(ang)
  zz=.5*np.sin(ang)
  coords=np.array([[-panel-xx,-1.175,-zz],[-panel-xx,1.175,-zz],[-xx,-1.175,-zz],[-xx,1.175,-zz],[0,-1.175,0],[0,1.175,0],[.50,-1.175,0],[.5,1.175,0]])
  a,b=cv2.projectPoints(coords,q[:3],q[3:6],np.array([[f,0,262.5],[0,f,350],[0,0,1.0]]),None)
  r=(a[:,0,:]-nodes).flatten()
  return np.r_[r[np.isfinite(r)]/3,(f-ff)/25,(panel-.35)/.018,(xx+panel-.75)/.03]
 res=least_squares(err,[0,-.2,0,.36,0,1.8,ff,.76,.35])
 print(res.x.round(3),'angle',np.degrees(res.x[7]),'projection/diff',np.cos(res.x[7])*.5,np.sin(res.x[7])*.5,res.fun.round(2))
na=[np.nan,np.nan]
fit([[170,115],[215,595],[260,94],[276,612],[363,126],[349,563],[504,94],[470,592]],285)
fit([na,[155,581],na,[264,577],na,[354,493],na,[478,493]],285)

