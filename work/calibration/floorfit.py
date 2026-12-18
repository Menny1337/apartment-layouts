from solve import *
def invert(cam,pts,axis=2,val=0):
 px,py,pz,yaw,tilt,roll,f,k=cam
 R=cv.Rodrigues(np.array([0.,0.,roll]))[0]@cv.Rodrigues(np.array([tilt,0.,0.]))[0]@cv.Rodrigues(np.array([0.,yaw,0.]))[0]
 for u,v in pts:
  a=(u-600)/f;b=(v-450)/f;scale=1+k*(a*a+b*b)
  dx,dy,dz=(R.T@np.array([a/scale,b/scale,1]))[[2,0,1]]
  c=np.array([px,py,pz]);d=np.array([dx,dy,dz]);p=c+d*(val-c[axis])/d[axis]
  print((u,v),p.round(3))
if __name__=='__main__':
 s=np.load("sol.npy")
 invert(s[8:16],[(447,757),(608,712),(485,880),(301,793),(306,717),(330,606),(380,566),(459,554),(411,650),(390,590),(478,575)])
 invert(s[16:24],[(227,653),(349,632),(232,685),(292,845),(394,647),(300,640)])

