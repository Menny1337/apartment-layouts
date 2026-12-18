import json,re,subprocess as sp
clips=json.load(open('tour/clips.json'));n=0;chapters=[]
names=dict(Living='Living and dining',Lounge='Reading corner',Dining='Four seats',Six='Six seats',Office='Office',Laundry='Laundry',Bedroom='Main bedroom',Dresser='Dressing area',Reverse='Overview')
for k,d in clips:
 if k in names:chapters.append((round(n*1000/24),names[k]))
 n+=d
chapters.append((round(n*1000/24),''))
with open('tour/chapters','w') as f:
 print(';FFMETADATA1\ntitle=Walnut and graphite\ncomment=Interior proposal. Laundry relocation subject to service checks. English voice generated with Kokoro.',file=f)
 for (a,k),(b,_) in zip(chapters,chapters[1:]):
  print(f'[CHAPTER]\nTIMEBASE=1/1000\nSTART={a}\nEND={b}\ntitle={k}',file=f)
entries=[s.split('\n') for s in open('tour/captions.srt').read().strip().split('\n\n')]
def balance(s):
 if len(s)<=41:return s
 a=[i for i,c in enumerate(s) if c==' ' and i<=42 and len(s)-i<=43]
 x=min(a,key=lambda i:abs(i-len(s)*.5)-9*(s[i-1]==',')+8*(s[:i].split()[-1] in ('the','a','it’s','of','on','an')))
 return s[:x]+'\n'+s[x+1:]
with open('tour/en.srt','w') as f:
 for k,t,*lines in entries:
  s=' '.join(lines)
  print(k,t,balance(s),'',sep='\n',file=f)
sp.run('../ffmpeg -v error -y -i tour/silent.mp4 -i tour/mix.wav -i tour/en.srt -i tour/chapters -map 0:v -map 1:a -map 2:s -map_metadata 3 -map_chapters 3 -c:v copy -c:a aac -af volume=-1.6dB -ar 48000 -b:a 192k -c:s mov_text -metadata:s:s:0 language=eng -metadata:s:a:0 language=eng -disposition:s:0 0 -movflags +faststart ../../Redesign/Design-tour.mp4'.split(),check=True)

