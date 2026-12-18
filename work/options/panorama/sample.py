# Video UV samples for the foliage cards. No street, full frames or people.
import cv2,numpy as np
import sys
v=cv2.VideoCapture(sys.argv[1])
tiles=[]
for t,c in [(6,[(126,168),(130,262),(133,341),(232,115),(236,256),(236,339),(338,125),(340,232),(340,320),(441,227),(441,320),(555,135)]),(12,[(70,41),(77,301),(173,38),(273,42)])]:
 v.set(cv2.CAP_PROP_POS_MSEC,1000*t);ok,f=v.read();assert ok
 for cx,cy in c:
  x,y=round(cx*2.5),round(cy*2.5);tiles.append(f[y-80:y+80,x-80:x+80])
cv2.imwrite('canopy.jpg',np.vstack([np.hstack(tiles[i:i+4]) for i in range(0,16,4)]),[cv2.IMWRITE_JPEG_QUALITY,92])
