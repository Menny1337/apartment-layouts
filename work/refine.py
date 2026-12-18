import numpy as np
from scipy.spatial.transform import Rotation as R
from scipy.optimize import least_squares
np.set_printoptions(precision=3,suppress=True)
def fit(grid,wall,ff=800,hh=1.60,pg=-15,step=.60):
 def cam(q):
  f,h,rx,ry,rz,dx,dy=q
  K=np.array([[f,0,288],[0,f,512],[0,0,1]])
  M=R.from_euler('xyz',[rx,ry,rz],degrees=True).as_matrix()@np.array([[1,0,0],[0,0,1],[0,-1,0]])@np.linalg.inv(K)
  return M,np.array([dx,dy,h])
 def err(q):
  M,T=cam(q); a=np.linalg.inv(M)@(np.array([[x*step,y*step,0] for x,y,u,v in grid])-T).T
  b,t=wall
  v=M@[*b,1];A=T-v*T[2]/v[2]
  v=M@[*t,1];Z=T+v*((A[1]-T[1])/v[1])
  return np.r_[(Z[2]-2.60)/.018,((a[:2]/a[2]).T-np.array(grid)[:,2:]).flatten(),(q[0]-ff)/10,(q[1]-hh)/.035]
 q=least_squares(err,[ff,hh,pg,0,0,0,-3.3]).x;print(q,np.around(err(q),1))
 M,T=cam(q)
 def p(x,y,z=0,ax=2):
  v=M@[x,y,1];return T+v*(z-T[ax])/v[ax]
 return p
g=fit([(0,1,272,640),(1,1,399,643),(-1,0,108,694),(0,0,254,698),(1,0,404,703),(-1,-1,52,775),(0,-1,227,781),(1,-1,410,788),(1,-2,420,910)],[(403,443),(436,190)])
for x,y in [(532,648),(403,443),(115,543),(181,543),(209,502),(53,557),(487,530),(308,614),(335,510)]:
 print(x,y,g(x,y))
print('ceiling',g(436,190,g(403,443)[1],1))
g=fit([(0,1,220,662),(1,1,357,662),(0,0,204,732),(1,0,367,732),(0,-1,178,835),(1,-1,382,835),(0,-2,145,993),(1,-2,405,993)],[(371,440),(375,180)])
for x,y in [(498,662),(371,440),(42,557),(116,557),(140,508),(434,536),(258,631),(280,511)]:
 print(x,y,g(x,y))
print('ceiling',g(375,180,g(371,440)[1],1))
g=fit([(-1,1,131,680),(0,1,240,675),(1,1,349,670),(-1,0,119,723),(0,0,241,718),(1,0,365,711),(-1,-1,105,779),(0,-1,243,772),(0,-2,246,848)],[(420,652),(426,190)],pg=-9)
for x,y in [(34,665),(420,652),(108,550),(259,539),(336,537),(192,508),(211,756)]:
 print(x,y,g(x,y))
print('ceiling',g(426,190,g(420,652)[1],1))
