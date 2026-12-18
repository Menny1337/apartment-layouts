import numpy as np,cv2 as cv,OpenEXR,ctypes as C,sys,os,time,json,subprocess as sp,math
from PIL import Image,ImageFont,ImageDraw
from shots import views
cv.setNumThreads(3)
clips=json.load(open('tour/clips.json'));fps=24
W,H=1440,810
labels={
'Living':('Walnut & graphite','APARTMENT REDESIGN     /     01'),
'Lounge':('Living room','LINEN     /     STONE     /     OLIVE'),
'Dining':('Dining for four','134 × 86 CM'),
'Six':('Dining for six','188 × 86 CM     /     54 CM LEAF'),
'Office':('Home office','160 × 70 CM DESK'),
'Laundry':('Laundry area','PROPOSED MOVE     /     VERIFY SERVICES'),
'Bedroom':('Main bedroom','PADDED HEADBOARD     /     WALNUT'),
'Dresser':('Dressing area','73 CM CHEST     /     WALK-IN STORAGE'),
'Reverse':('A room to gather','INTERIOR PROPOSAL     /     01')}
def smooth(t):
 t=min(1,max(0,t));return t*t*(3-2*t)
def label(n):
 info=labels.get(n)
 if not info:return
 title,small=info
 big=n in ['Reverse','Living'];size=87 if big else 68;S=2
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

  self.bgr=cv.imread(n+'1440.jpg'); self.size=self.bgr.shape[1]
 def frame(self,t):
  t=.36*smooth(t)+.64*t
  za,zb,ax,bx,ay,by={
   'Living':(1,1.108,0,.033,.027,-.006),
   'Lounge':(1.09,1,-.032,0,.032,-.014),
   'Dining':(1.084,1.018,-.029,0,.016,.021),
   'Six':(1.018,1.105,0,.024,.021,.041),
   'Office':(1.098,1,.04,0,-.022,.024),
   'Laundry':(1.03,1.13,-.01,.041,.026,-.024),
   'Bedroom':(1.008,1.094,0,-.034,.029,-.008),
   'Dresser':(1.06,1.15,.02,.061,.014,-.014),
   'Reverse':(1.131,1,-.026,0,.018,0)
  }[self.name]
  k=za+t*(zb-za);x=ax+t*(bx-ax);y=ay+t*(by-ay)
  mat=np.array([[k,0,W/2-k*(720+1440*x)],[0,k,H/2-k*(self.bgr.shape[0]*.5+1440*y)]])
  return cv.warpAffine(self.bgr,mat,(W,H),flags=cv.INTER_LINEAR)
 def caption(self,pic,t,sec):
  if not self.title:return
  start=2.66 if self.name=='Reverse' else .35
  end=sec-.48 if self.name in ['Living','Reverse'] else min(4.6,sec-.42)
  a=smooth((t-start)/.60)*smooth((end-t)/.52)
  if a<.001:return
  y=H-226+int(14*(1-smooth((t-start)/.73)));x=70
  color,alpha=self.title
  lower=pic[-342:]
  cv.multiply(lower,1-a*shade,dst=lower,dtype=cv.CV_8U)
  area=pic[y:y+180,x:x+915]
  area[:]=area*(1-alpha*a)+color*a
shade=np.broadcast_to((.68*(np.linspace(0,1,342)[:,None]**1.17)*np.clip(1.24-np.linspace(0,1,W)[None,:],.05,1))[:,:,None],(342,W,3)).astype('float32').copy()
