from pathlib import Path
p=Path('../movie.py').read_text()
s=p[:p.index('proj=C')] + """labels={
'Living':('Walnut & graphite','APARTMENT REDESIGN     /     01'),
'Lounge':('Living room','LINEN     /     STONE     /     OLIVE'),
'Dining':('Dining for four','134 × 86 CM'),
'Six':('Dining for six','188 × 86 CM     /     54 CM LEAF'),
'Office':('Home office','160 × 70 CM DESK'),
'Laundry':('Laundry area','PROPOSED MOVE     /     VERIFY SERVICES'),
'Bedroom':('Main bedroom','PADDED HEADBOARD     /     WALNUT'),
'Dresser':('Dressing area','73 CM CHEST     /     WALK-IN STORAGE'),
'Reverse':('A room to gather','INTERIOR PROPOSAL     /     01')}
""" +p[p.index('def smooth'):p.index('  size=1536')]+"""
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
"""+p[p.index(' def caption'):p.index("if __name__")]
Path('movie.py').write_text(s.replace("'Arrival'","'Living'").replace("'Last'","'Reverse'"))
s=Path('../encode.py').read_text().replace('1536','1440').replace("'Arrival'","'Living'").replace("'Last'","'Reverse'").replace("'./ffmpeg'","'../ffmpeg'")
Path('encode.py').write_text(s)
s=Path('../finish.py').read_text()
s=s[:s.index('names=dict')]+"""names=dict(Living='Living and dining',Lounge='Reading corner',Dining='Four seats',Six='Six seats',Office='Office',Laundry='Laundry',Bedroom='Main bedroom',Dresser='Dressing area',Reverse='Overview')
"""+s[s.index('for k,d in clips:'):]
s=s[:s.index('for j,delta')]+s[s.index('def balance'):]
s=s[:s.index('  s={17:')]+s[s.index('  print(k,t,'):]
s=s.replace("title=Apartment tour","title=Walnut and graphite").replace('Virtual tour of the reconstructed apartment. Areas are estimates.', 'Interior proposal. Laundry relocation subject to service checks.').replace("sp.run('./ffmpeg","sp.run('../ffmpeg").replace('../outputs/Apartment-tour.mp4','../../Redesign/Design-tour.mp4')
Path('finish.py').write_text(s)

