from movie import *
from concurrent.futures import ThreadPoolExecutor
from collections import deque
from threading import local
localdata=local()
cv.setNumThreads(1)
ff=['../ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24','-i','-','-vf','scale=1920:1080:flags=lanczos:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-threads','5','-preset','veryfast','-crf','16','-g','48','tour/silent.mp4']
ffpipe=sp.Popen(ff,stdin=sp.PIPE)
def draw(n,i,l):
 if getattr(localdata,'name','')!=n:
  localdata.shot=Shot(n);localdata.name=n
 s=localdata.shot;assert s.size==1440,n
 frame=s.frame((i+6)/(l+11))
 s.caption(frame,i/fps,l/fps)
 if n=='Living' and i<16:frame=cv.convertScaleAbs(frame,alpha=.08+.92*smooth(i/16))
 if n=='Reverse' and i>l-38:frame=cv.convertScaleAbs(frame,alpha=smooth((l-i-1)/37))
 return frame
def write(p):
 global count
 ffpipe.stdin.write(memoryview(p));count+=1
count=0;start=time.time()
old=[]
with ThreadPoolExecutor(4) as pool:
 for j,(n,l) in enumerate(clips):
  print(j,n,l,'at',count,round(time.time()-start,1),flush=True)
  q=deque();new=[]
  def consume():
   i,job=q.popleft();p=job.result()
   if i<6 and j:
    mix=smooth((i+6.5)/12);p=cv.addWeighted(old[i+6],1-mix,p,mix,0)
   if i>=l-6 and j<len(clips)-1:new.append(p)
   else:write(p)
  for i in range(-6 if j else 0,l+(6 if j<len(clips)-1 else 0)):
   q.append((i,pool.submit(draw,n,i,l)))
   if len(q)>9:consume()
  while q:consume()
  old=new
ffpipe.stdin.close()
assert ffpipe.wait()==0
assert count==sum(l for _,l in clips)
print('Complete',count,time.time()-start)

