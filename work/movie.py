import numpy as np,cv2 as cv,OpenEXR,ctypes as C,sys,os,time,json,subprocess as sp,math
from PIL import Image,ImageFont,ImageDraw
from shots import views
cv.setNumThreads(3)
clips=json.load(open('tour/clips.json'));fps=24
W,H=1440,810
proj=C.CDLL('./tour/project.dylib').project
proj.argtypes=[C.c_void_p,C.c_int,C.c_int]+[C.c_float]*9+[C.c_int,C.c_int,C.c_void_p]
proj.restype=None
# Camera travel and shift, with an overscan margin
motion={
'Arrival':(.59,.012,.018,1.16,1.28,.044,-.006,0,0),
'Lounge':(.48,.011,.025,1.08,1.16,.018,-.028,0,.008),
'Window':(.24,-.015,0,1.16,1.27,.047,-.069,-.023,.026),
'Reverse':(.38,.011,.015,1.08,1.23,-.021,.022,.008,-.023),
'Kitchen':(.16,.007,0,1.08,1.18,-.018,.046,.027,-.016),
'Hob':(.14,.025,.03,1.30,1.18,-.10,.04,.078,.046),
'Tower':(.16,.01,0,1.16,1.14,-.055,.052,-.028,.024),
'Island':(.18,0,-.02,1.21,1.10,.07,-.022,.032,-.023),
'Hall':(.27,.002,0,1.10,1.24,-.015,0,0,-.018),
'Office':(.22,.02,0,1.14,1.19,-.05,.062,.008,-.011),
'Study':(.11,.012,0,1.13,1.16,-.051,.061,-.026,-.011),
'Bath':(.145,-.01,.01,1.19,1.10,.068,-.028,.044,.005),
'WC':(.093,0,0,1.15,1.23,-.027,-.051,.015,0),
'Bed':(.185,.01,-.01,1.16,1.06,-.055,.011,.027,-.008),
'Bedroom':(.123,-.012,.014,1.09,1.27,.032,-.093,.016,-.031),
'Closet':(.162,0,.016,1.10,1.29,-.01,-.06,-.011,.008),
'Last':(.37,-.01,.019,1.24,1.09,-.042,.012,.006,.018)}
labels={
'Arrival':('Apartment tour','TWO BEDROOMS     /     APPROX. 86 M²'),
'Lounge':('Living room','26.9 M²     /     2.60 M CEILING'),
'Window':('Workspace','3.60 M WINDOW'),
'Kitchen':('Kitchen','13.8 M²     /     91 CM WORKTOP'),
'Island':('Peninsula & laundry','1.11 M COUNTER HEIGHT'),
'Office':('Second bedroom','11.3 M²     /     HOME OFFICE'),
'Bath':('Main bathroom','7.7 M²     /     WALK-IN SHOWER'),
'WC':('Guest toilet','SEPARATE WC'),
'Bed':('Main bedroom','11.4 M²     /     TWO WINDOWS'),
'Closet':('Walk-in closet','1.7 M²     /     BUILT-IN SHELVING'),
'Last':('Approx. 86 m²','ESTIMATED INTERIOR AREA     /     3D TOUR')}
def smooth(t):
 t=min(1,max(0,t));return t*t*(3-2*t)
def label(n):
 info=labels.get(n)
 if not info:return
 title,small=info
 big=n in ['Last','Arrival'];size=87 if big else 68;S=2
 im=Image.new('RGBA',(S*915,S*180));dr=ImageDraw.Draw(im)
 serif=ImageFont.truetype('/System/Library/Fonts/Supplemental/Baskerville.ttc',S*size)
 sans=ImageFont.truetype('/System/Library/Fonts/Avenir Next.ttc',S*16,index=2)
 dr.text((0,202),title,font=serif,fill='white',anchor='ls')
 dr.line((2,277,91,277),fill='#eac895',width=5)
 x=122
 for l in small:
  dr.text((x,289),l,font=sans,fill='#fffcf4',anchor='ls')
  x+=dr.textlength(l,font=sans)+3.7
 pic=np.array(im.resize((915,180),Image.Resampling.LANCZOS))
 alpha=pic[:,:,3:]/255.
 rgb=pic[:,:,:3][:,:,::-1]
 return (rgb*alpha).astype('float32'),alpha.astype('float32')
class Shot:
 def __init__(self,n):
  self.name=n;self.title=label(n)
  size=1536 if os.path.exists('tour/'+n+'1536.jpg') else 512
  self.size=size
  p='tour/'+n+str(size)
  self.bgr=cv.imread(p+'.jpg');h,w=self.bgr.shape[:2]
  self.z=1/np.clip(np.frombuffer(OpenEXR.InputFile(p+'-0001.exr').channel('R'),np.float32).reshape(h,w),.28,15)
  self.z=cv.GaussianBlur(cv.medianBlur(self.z,3),(5,5),1.1)
  self.grid=np.empty((H,W,2),np.float32)
  self.f=views[n][2]/36*w;self.cy=h/2+views[n][3]*w-.5
 def frame(self,t):
  w=self.size;h=self.bgr.shape[0];n=self.name
  t=.44*smooth(t)+.56*t
  if n=='Last':t=1-t
  z,x,y,za,zb,ax,bx,ay,by=motion[n]
  factor={'Island':.09,'Arrival':.32,'Window':.32,'Bedroom':.32,'Bed':.34,'Bath':.32,'Office':.31,'Reverse':.34,'Last':.38}.get(n,.44);z*=factor;x*=factor;y*=factor
  zm=za+(zb-za)*t; f2=self.f*W/w*zm
  nx=(.5-(ax+(bx-ax)*t)*zm)*W-.5
  ny=(.5*H+(views[n][3]-(ay+(by-ay)*t))*W*zm)-.5
  proj(self.z.ctypes.data,w,h,self.f,w*.5-.5,self.cy,t*x,t*y,t*z,f2,nx,ny,W,H,self.grid.ctypes.data)
  cv.GaussianBlur(self.grid,(5,5),1.,dst=self.grid)
  pic=cv.remap(self.bgr,self.grid,None,cv.INTER_LINEAR,borderMode=cv.BORDER_REPLICATE)
  return pic
 def caption(self,pic,t,sec):
  if not self.title:return
  start=2.66 if self.name=='Last' else .35
  end=sec-.48 if self.name in ['Arrival','Last'] else min(4.6,sec-.42)
  a=smooth((t-start)/.60)*smooth((end-t)/.52)
  if a<.001:return
  y=H-226+int(14*(1-smooth((t-start)/.73)));x=70
  color,alpha=self.title
  lower=pic[-342:]
  cv.multiply(lower,1-a*shade,dst=lower,dtype=cv.CV_8U)
  area=pic[y:y+180,x:x+915]
  area[:]=area*(1-alpha*a)+color*a
shade=np.broadcast_to((.68*(np.linspace(0,1,342)[:,None]**1.17)*np.clip(1.24-np.linspace(0,1,W)[None,:],.05,1))[:,:,None],(342,W,3)).astype('float32').copy()
if __name__=='__main__' and sys.argv[1]=='test':
 for n in sys.argv[2:] or views:
  t=time.time();s=Shot(n)
  for i in (0,1):
   pic=s.frame(i)
   if i==0:s.caption(pic,2 if n!='Last' else 5,7)
   cv.imwrite('tour/'+n+'proof'+str(i)+'.jpg',pic)
   print(n,i,s.size,round(time.time()-t,3),np.min(s.grid,axis=(0,1)),np.max(s.grid,axis=(0,1)))

