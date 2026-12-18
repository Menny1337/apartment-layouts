from solve import *
p0=np.array([1.95,.02,1.55,-.31,.47,-.03,840,.0,.80,.125,.05,.55])
def residual(x,v=False):
 px,py,pz,a,b,c,f,k,h,s,dx,u=x
 R=cv.Rodrigues(np.array([0.,0.,c]))[0]@cv.Rodrigues(np.array([b,0.,0.]))[0]@cv.Rodrigues(np.array([0.,a,0.]))[0]
 def proj(x,y,z):
  A,B,C=R@np.array([y-py,pz-z,px-x]);uv=np.array([A,B])/C
  return uv*(1+k*(uv@uv))*f+[600,450]
 q=list((x-p0)/[1,1,.25,.5,.3,.15,24,.03,.15,.08,.07,.16])
 for p,pix,e in [((.7,0,h),(206,472),3),((.7,1.6,h),(1013,301),3),((0,0,h),(212,332),4),((0,1.6,h),(811,231),16),((.65,s,.01),(379,773),7),((.65,1.6-s,.01),(914,597),8),((-.065,1.6+dx,.0),(865,455),5),((.535,1.6+dx,0),(1003,548),19),((-.065,.4+dx,0),(309,598),24),((-.065,1.+dx,0),(710,493),30)]:
  if v:print(pix,proj(*p).round(1))
  q.extend((proj(*p)-pix)/e)
 if v:
  for p in [(0,0,0),(.65,s,0),(.65,1.6-s,0),(.35,.8,h+.5)]:print(p,proj(*p))
  for X,Y in [(710,493),(311,600),(865,455),(1003,548),(1000,780),(90,790),(800,605),(333,767),(407,573)]:
   aa,bb,cc=R.T@np.array([(X-600)/f,(Y-450)/f,1])
   print(X,Y,round(px-cc*pz/bb,3),round(py+aa*pz/bb,3))
 return q
res=least_squares(residual,p0,loss='soft_l1',f_scale=3);print(res.x);residual(res.x,True)
