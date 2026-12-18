import json,re,subprocess as sp
clips=json.load(open('tour/clips.json'));n=0;chapters=[]
names=dict(Arrival='Welcome',Lounge='Living room and workspace',Kitchen='Kitchen',Tower='Appliances',Island='Peninsula and laundry',Hall='Hallway',Office='Second bedroom',Bath='Main bathroom',WC='Guest toilet',Bed='Main bedroom',Closet='Walk-in closet',Last='Interior area')
for k,d in clips:
 if k in names:chapters.append((round(n*1000/24),names[k]))
 n+=d
chapters.append((round(n*1000/24),''))
with open('tour/chapters','w') as f:
 print(';FFMETADATA1\ntitle=Apartment tour\ncomment=Virtual tour of the reconstructed apartment. Areas are estimates. English voice generated with Kokoro.',file=f)
 for (a,k),(b,_) in zip(chapters,chapters[1:]):
  print(f'[CHAPTER]\nTIMEBASE=1/1000\nSTART={a}\nEND={b}\ntitle={k}',file=f)
entries=[s.split('\n') for s in open('tour/captions.srt').read().strip().split('\n\n')]
for j,delta in [(17, '00:00:52,407'),(36,'00:01:50,404')]:
 entries[j-1][1]=entries[j-1][1][:17]+delta
 entries[j][1]=delta+entries[j][1][12:]
def balance(s):
 if len(s)<=41:return s
 a=[i for i,c in enumerate(s) if c==' ' and i<=42 and len(s)-i<=43]
 x=min(a,key=lambda i:abs(i-len(s)*.5)-9*(s[i-1]==',')+8*(s[:i].split()[-1] in ('the','a','it’s','of','on','an')))
 return s[:x]+'\n'+s[x+1:]
with open('tour/en.srt','w') as f:
 for k,t,*lines in entries:
  s=' '.join(lines)
  s={17:'And the fridge is right by the entrance,',18:'handy when you’re bringing groceries in.',36:'And tucked beside the head of the bed,',37:'there’s a separate walk-in closet with shelving on two sides.'}.get(int(k),s)
  s=s.replace('three point six','3.6').replace('thirteen and a half','13.5').replace('eighty-six','86').replace('twenty centimeters','20 centimeters')
  print(k,t,balance(s),'',sep='\n',file=f)
sp.run('./ffmpeg -v error -y -i tour/silent.mp4 -i tour/mix.wav -i tour/en.srt -i tour/chapters -map 0:v -map 1:a -map 2:s -map_metadata 3 -map_chapters 3 -c:v copy -c:a aac -af volume=-1.6dB -ar 48000 -b:a 192k -c:s mov_text -metadata:s:s:0 language=eng -metadata:s:a:0 language=eng -disposition:s:0 0 -movflags +faststart ../outputs/Apartment-tour.mp4'.split(),check=True)

