import cv2 as cv,numpy as np,base64,json
def warp(n,pts,w,h):
 p=cv.imread(n)
 return cv.warpPerspective(p,cv.getPerspectiveTransform(np.float32(pts),np.float32([(0,0),(w,0),(w,h),(0,h)])),(w,h),flags=cv.INTER_CUBIC)
def tone(a,c,sd,grad=True):
 v=cv.cvtColor(a,cv.COLOR_BGR2GRAY).astype('float32')
 if grad:v-=cv.GaussianBlur(v,(0,0),min(v.shape)/4)
 v=(v-v.mean())/v.std()*sd
 return np.clip(v[:,:,None]+np.array(c[::-1]),0,255).astype(np.uint8)
def repeat(a):
 t=np.concatenate([a,a[:,::-1]],axis=1)
 return np.concatenate([t,t[::-1]],axis=0)
def put(k,a):
 cv.imwrite(k+'.jpg',a,[cv.IMWRITE_JPEG_QUALITY,94])
tile=warp('frames/0104.jpg',[(125,848),(294,844),(309,957),(96,968)],256,256)
put('floor',repeat(tone(tile,[99,96,94],4.2)))
rug=warp('frames/0088.jpg',[(137,720),(356,704),(306,878),(127,903)],320,240)
put('rug',repeat(tone(rug,[155,151,145],46,False)))
sofa=warp('sources/83.jpg',[(677,1410),(841,1346),(849,1552),(732,1609)],192,192)
base=tone(cv.GaussianBlur(sofa,(23,23),5),[91,90,95],3)
fibre=np.random.default_rng(2).normal(0,7,(192,192,1))
put('sofa',repeat(np.clip(base+fibre,0,255).astype(np.uint8)))
worktop=warp('sources/quartz.jpg',[(300,36),(1045,36),(1045,755),(300,755)],384,384)
put('stone',repeat(tone(worktop,[137,130,121],6)))
out=warp('frames/0024.jpg',[(10,32),(464,22),(436,565),(57,553)],540,610)
put('view',cv.GaussianBlur(repeat(out),(5,5),1.25))
json.dump({k:'data:image/jpeg;base64,'+base64.b64encode(open(k+'.jpg','rb').read()).decode() for k in ['floor','stone','rug','sofa']},open('swatches.json','w'))

