from PIL import Image, ImageDraw
import sys
a,b,d,w,n=map(int,sys.argv[1:])
h=round(w*16/9); ids=list(range(a,b,d))
out=Image.new('RGB',(w*n,(h+18)*((len(ids)+n-1)//n)))
dr=ImageDraw.Draw(out)
for j,i in enumerate(ids):
 x=j%n*w;y=j//n*(h+18)
 im=Image.open('frames/%04d.jpg'%i);out.paste(im.resize((w,h)),(x,y));dr.text((x+3,y+h),f'{i}   {i/3:.1f}s')
out.save('calibration/views.jpg',quality=91)
