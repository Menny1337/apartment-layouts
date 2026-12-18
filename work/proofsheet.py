from shots import views
from PIL import Image, ImageDraw
import os,sys
res=sys.argv[1] if len(sys.argv)>1 else '512'
out=Image.new('RGB',(1234,6*254),'#172627');dr=ImageDraw.Draw(out)
for i,n in enumerate(views):
 p='tour/'+n+res+'.jpg'
 if os.path.exists(p):
  a=Image.open(p); a.thumbnail((417,234));x=(i%3)*420;y=(i//3)*254;out.paste(a,(x,y));dr.text((x+8,y+234),n,fill='white')
out.save('tour/strip.jpg',quality=92)
