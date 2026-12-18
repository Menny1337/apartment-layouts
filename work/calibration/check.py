from floorfit import *
for i in [12,13,15,16]:
 a=cv.imread('m%d.jpg'%i,0);l=cv.createLineSegmentDetector().detect(a)[0]
 print(i)
 for q in l.reshape(-1,4):
  x,y,u,v=q
  if min(y,v)<(530 if i!=16 else 720) or np.hypot(x-u,y-v)<(49 if i in [12,13] else 93):continue
  if i in [12,13] and min(x,u)>555:continue
  print(*np.rint(q).astype(int),end='; ')
 print()
