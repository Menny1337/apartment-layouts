from script import tour
import numpy as np, soundfile as sf, os,sys
from kokoro_onnx import Kokoro
k=Kokoro('../tour/voice.onnx','../tour/voices.bin')
v=np.load('../tour/voices.bin')
tone=.74*v['af_heart']+.26*v['af_bella']
for key,*lines in tour:
 for j,line in enumerate(lines):
  name='tour/'+key+str(j)+'.wav'
  if os.path.exists(name):continue
  sound,rate=k.create(line,voice=tone,lang="en-us",speed=1.025)
  print(key,j,len(sound)/rate,line,flush=True)
  sf.write(name,sound,rate)

