from pathlib import Path
import json,math
for scheme in ['original','office','studio']:
 d=json.loads(Path('precision/old/'+scheme+'.json').read_text())
 parts={n:g for n,l,g in d['parts']}
 # Paired basins share a narrow steel web in the photo, inside the 90cm base.
 centers=[-.974,-1.36]
 for i,c in enumerate(centers,1):
  g=parts['Stainless sink '+str(i)]
  shift=c-g[0][0]
  for r in g:r[0]+=shift
 counter=parts['Kitchen counter']
 for r,(a,b) in zip(counter[-3:],[(-2.28,centers[1]-.183),(centers[1]+.183,centers[0]-.183),(centers[0]+.183,2.29)]):
  r[0]=(a+b)/2;r[3]=b-a
 # The stand-free 1722 x 998 x 54 mm envelope excludes the wall bracket.
 tv=next(r for r in d['furn'] if r[0]=='75 inch TV')
 c=tv[2];base=.73 if scheme=='original' else .685
 face=-.151 if scheme=='original' else -.177
 tv[0]='Sony BRAVIA XR-77A80K';tv[1]=face+.027;tv[3:5]=[.054,1.722]
 d['refs'].update(screenDiagonalInches=77,tvModel='Sony BRAVIA XR-77A80K',tvBodyWHD=[1.722,.998,.054],tvLowerEdgeEstimate=base)
 group=next(t for t in d['parts'] if t[0]=='75 inch TV');group[0]=tv[0];group[2]=[]
 def box(front,along,z,depth,width,h,col,r=0):
  group[2].append([face+front+depth/2,c+along,base+z,depth,width,h,col,r,'b',0])
 box(.001,0,0,.009,1.722,.998,'151619',.0014)
 box(0,0,.022,.001,1.6996,.956,'243449')
 box(.01,0,.056,.012,1.641,.592,'242528',.004)
 box(.022,0,.102,.032,1.262,.498,'1d1f20',.006)
 box(.001,0,.001,.006,1.718,.012,'27282a',.001)
 box(.0002,0,.002,.001,.066,.006,'111215')
 box(0,-.023,.004,.0003,.002,.0016,'b65f40')
 # twin mounting rails with 300 mm centres
 wall=0 if scheme=='original' else -.05
 box(.054,0,.292,wall-face-.064,.366,.147,'232427',.004)
 box(wall-face-.01,0,.201,.01,.424,.329,'28292a',.002)
 for side in [-1,1]:box(.054,side*.15,.176,.016,.028,.375,'121314',.002)
 Path(scheme+'.json').write_text(json.dumps(d,separators=(',',':')))
