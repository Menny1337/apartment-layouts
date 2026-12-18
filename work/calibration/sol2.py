import numpy as np,cv2 as cv
from scipy.optimize import least_squares
# Coordinates: distance into living room, along TV wall from passage, height.
p0=np.array([2.85,1.55,1.22,-.045,-.12,0.,833,0., 1.68,1.25,1.24,.94,-.19,0.,485,0.,1.61,2.13,1.2,.975,-.115,0.,837,0.,
1.70,.52,.4,.407, 2.9,.64,.103,1.675,.952, 1.4,1.05,.36,2.49,.235, 5.75,4.18,.08,4.2,1.42,.49,.57, .65,.53])
std=np.array(([1,1,.44,.3,.25,.08,24,.025]+[1,1,.44,.35,.24,.12,29,.032]+[1,1,.45,.36,.26,.1,25,.02])+[
.018,.12,.04,.045, .35,.14,.055,.011,.013, .35,.14,.055,.08,.046, .65,.62,.04,.65,.22,.09,.09, .22,.2])
def calc(x,verbose=False):
 out=list((x-p0)/std)
 r,h,ht,d,t,z,s,w,H,ac,aw,ah,top,ad,L,pl,off,y0,rl,rd,rh,g,gd=x[24:]
 for j in range(3):
  px,py,pz,yaw,tilt,roll,f,k=x[j*8:j*8+8]
  R=cv.Rodrigues(np.array([0.,0.,roll]))[0]@cv.Rodrigues(np.array([tilt,0.,0.]))[0]@cv.Rodrigues(np.array([0.,yaw,0.]))[0]
  def proj(x1,y1,z1):
   a,b,c=R@np.array([py-y1,pz-z1,px-x1]);uv=np.array([a,b])/c
   return uv*(1+k*(uv@uv))*f+[600,450]
  def match(q,xy,e=3):
   p=proj(*q)
   if verbose:print(j,xy,'~',p.round(1),'error',(p-xy).round(1))
   out.extend((p-xy)/e)
  def line(q1,q2,xy,e=3):
   a=proj(*q1);b=proj(*q2);v=(b-a)/np.linalg.norm(b-a);diff=(a-xy)@np.array([-v[1],v[0]])
   if verbose:print('line',xy,diff.round(2))
   out.append(diff/e)
  tv=[(s,t+w/2,z+H),(s,t-w/2,z+H),(s,t-w/2,z),(s,t+w/2,z)]
  if j==0:
   match((0,0,0),(1020,766),4);match((0,0,2.10),(1055,167),6)
   line((0,0,2.6),(0,3,2.6),(5,22),4);line((0,0,2.6),(0,3,2.6),(500,6),4)
   match(tv[1],(422,287));match(tv[2],(435,578))
   line(tv[0],tv[1],(0,291));line(tv[2],tv[3],(0,572))
   match((.006,r,h),(541,617));match((d,r,h),(525,662));match((d,r,h-ht),(525,779))
   match((d,r+1.20,h),(155,660),5)
   line((d,r,h),(d,r+2.4,h),(0,659))
   line((d,r,h-ht),(d,r+2.4,h-ht),(0,770),4)
   match((ad,ac+aw/2,top),(441,25),5);match((ad,ac-aw/2,top),(790,14),5)
   match((ad-.05,ac+aw/2,top-ah),(454,144),7);match((ad-.05,ac-aw/2,top-ah),(782,138),7)
   match((.012,g,0),(842,763),3);match((.012,g+.60,0),(674,759),3)
   match((gd,g,0),(884,861),4);match((gd,g+.60,0),(679,856),4)
  else:
   if j==1:
    for a,b in zip(tv,[(617,355),(1023,321),(986,705),(626,532)]):match(a,b,4)
    match((d,r+2.40,h),(559,555));match((d,r+2.40,h-ht),(562,618),5);match((d,r+1.2,h),(691,652),6)
    line((.4,L,0),(3.5,L,0),(386,563),3);line((.4,L,0),(3.5,L,0),(318,577),3)
    line((gd+1.2,3,0),(gd+1.2,5,0),(302,794),4)
    line((1,g+3,0),(2,g+3,0),(307,792),5)
    line((1,g+3.6,0),(2,g+3.6,0),(391,678),6)
    match((off,L,2.60),(495,258),6);match((off,pl,2.6),(596,199),4)
    match((rd,y0,rh),(550,547),4);match((rd,y0+rl,rh),(481,506),4);match((rd,y0,0),(555,626),5)
   else:
    match(tv[0],(637,289));match(tv[3],(651,601))
    line(tv[0],tv[1],(1195,247),4);line(tv[2],tv[3],(1195,872),5)
    match((d,r+2.40,h),(533,646),4);match((d,r+2.4,h-ht),(537,756),4);match((d,r+1.20,h),(767,816),5)
    match((gd+.6,L,0),(226,653),4)
    match((gd,L,0),(349,630),5)
    line((.3,L,.24),(1.9,L,.24),(175,606),7)
    line((.3,L,.24),(1.9,L,.24),(394,568),7)
    match((off,L,2.6),(426,111),6);match((off,pl,2.6),(606,5),6)
    match((rd,y0,rh),(518,625),5);match((rd,y0+rl,rh),(396,542),5);match((rd,y0,0),(525,770),6)
    match((rd,y0+rl,0),(401,640),6)
    line((off,pl,0),(off,pl,2.6),(618,513),6)
 return np.array(out)
if __name__=='__main__':
 res=least_squares(calc,p0,loss='soft_l1',f_scale=2,max_nfev=350);np.set_printoptions(suppress=True,precision=4)
 print(res.x, res.cost)
 calc(res.x,True)
 np.save('sol.npy',res.x)

