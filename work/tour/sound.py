from script import tour
import numpy as np, scipy.signal as sig,scipy.io.wavfile as wav
import json,math,textwrap
rate=24000;fps=24;spf=rate//fps;frames=0;pieces=[];clips=[];caps=[];chs=[]
def stamp(sec):
 n=int(round(sec*1000))
 return f'00:{n//60000:02d}:{(n//1000)%60:02d},{n%1000:03d}'
def silence(d):pieces.append(np.zeros(round(rate*d)))
def when():return sum(map(len,pieces))/rate
def caption(start,line,d):
 # break at clauses
 import re
 if len(line)>76:
  stops=[q.end() for q in re.finditer(r'\s(?=and |so |with |to |you |from |in |it.s |the |just |that |a |than |beside |right )',line)]
  pts=[v for v in stops if min(v,len(line)-v)>len(line)*.3]
  if not pts:pts=[q.end() for q in re.finditer(r'\s',line)]
  i=min(pts,key=lambda v:abs(v-len(line)*.5)-12*(line[v-2]==','))
  l1,l2=line[:i].strip(),line[i:].strip();dt=d*len(l1)/(len(l1)+len(l2))
  caption(start,l1,dt);caption(start+dt,l2,d-dt);return
 caps.append(str(len(caps)+1)+'\n'+stamp(start)+' --> '+stamp(start+d-.018)+'\n'+textwrap.fill(line,40)+'\n')
for k,(name,*lines) in enumerate(tour):
 begin=frames
 silence(1.04 if k==0 else .55)
 for j,line in enumerate(lines):
  sr,x=wav.read('tour/'+name+str(j)+'.wav');assert sr==rate
  x=x.astype(float)/32768
  x=sig.sosfilt(sig.butter(2,77,fs=rate,btype='highpass',output='sos'),x)
  x[:120]*=np.linspace(0,1,120);x[-360:]*=np.linspace(1,0,360)
  x=x/np.std(x)*.143
  x=.87*np.tanh(x/.87)
  caption(when(),line,len(x)/rate)
  pieces.append(x);silence(.30 if j<len(lines)-1 else (.45 if k<len(tour)-1 else 2.0))
 frames=math.ceil(when()*fps)
 pieces.append(np.zeros(frames*spf-round(when()*rate)))
 clips.append([name,frames-begin])
 print(name,round(begin/fps,2),round((frames-begin)/fps,2))
voice=np.concatenate(pieces).astype('float32')
N=len(voice);length=N/rate
json.dump(clips,open('tour/clips.json','w'));open('tour/captions.srt','w').write('\n'.join(caps))
print('total',length,frames)
# Original instrumental, a four-chord sequence for stereo electric piano, bass and muted plucks.
np.random.seed(18)
song=np.zeros((N,2),np.float32)
beat=length/(4*44)
chords=[[38,50,57,61,64,66,69],[33,52,57,59,61,64,68],[35,50,54,57,61,66,69],[31,50,54,57,59,62,66]]
def note(at,pitch,dur,vol,pan=0,kind=0):
 st=round(at*beat*rate);n=min(round(dur*beat*rate),N-st)
 if n<=0:return
 t=np.arange(n)/rate;w=2*np.pi*440*2**((pitch-69)/12)*t;rel=np.minimum(1,(n/rate-t)/min(.38,n/rate*.35));env=np.maximum(0,rel)**1.3
 if kind==0:
  y=(np.sin(w+.27*np.sin(2*w)*np.exp(-t*4))+.145*np.sin(w*2.001)+.06*np.sin(3*w)*np.exp(-t*5))*np.exp(-t*1.47)*(1-np.exp(-t*147))
 elif kind==1:
  y=(np.sin(w)+.45*np.sin(1.004*w)+.36*np.sin(.997*w))*(1-np.exp(-t*2.8))*np.exp(-t*.47)
 else:
  y=(np.sin(w)+.25*np.sin(2*w)*np.exp(-t*5))*np.exp(-t*1.9)*(1-np.exp(-t*55))
 song[st:st+n]+=((y*vol*env)[:,None]*[1-pan,1+pan]).astype('float32')
for m in range(44):
 co=chords[m%4 if m<43 else 0];b=m*4
 for j,pitch in enumerate(co[1:5]):
  note(b+.025*j,pitch,5.3,.27,(-1)**j*.24,1)
  note(b+.042*j,pitch,3.8,.38,(j-1.5)*.24)
 note(b,co[0],3.7,.97,.01,2)
 if m<43:
  for j,at in enumerate([1.5,2.5,3.25] if m%2==0 else [1,2,2.75]):
   note(b+at,co[[3,5,4,6,4,5][(j+m)%6]]+(12 if m%8 in (1,4,6) and j==1 else 0),2.2,.29 if j!=1 else .43,.33*(-1)**(j+m))
  if m>2:note(b+2.5,co[0]+12,1.3,.35,.1,2)
for delay,gain in [(.24,.115),(.407,.09),(.61,.07),(.815,.052)]:
 p=int(delay*rate);song[p:]+=gain*song[:-p,::-1]
song*=.025/np.std(song)
song[:rate]*=np.linspace(0,1,rate)[:,None];song[-rate*3:]*=np.linspace(1,0,rate*3)[:,None]**1.5
mix=song+voice[:,None]
wav.write('tour/mix.wav',rate,np.int16(np.clip(mix,-.97,.97)*32767))

