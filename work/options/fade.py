from pathlib import Path
p=Path('walk-light.glsl')
s=p.read_text()
if 'float openPlan=' in s:quit()
Path('before_light/first.glsl').write_text(s)
i=s.index('        bool lounge=')
j=s.index('          vec3 windowCenter=',i)
s=s[:i]+'''        // Overlapping influence volumes keep changes in illumination
        // continuous across the entry, doorways and shared floor.
        float east=smoothstep(-.21,.33,x);
        float west=1.-east;
        float northWing=1.-smoothstep(3.125,3.235,z);
        float openPlan=west*(1.-smoothstep(3.35,5.4,z));
        float worktop=mix(smoothstep(1.33,3.68,z),1.-northWing,east);
        float sleeping=1.-smoothstep(-2.89,-2.44,z);
        float spare=smoothstep(-.18,.30,z);
        float hallWeight=east*(1.-sleeping)*(1.-spare);
        float privateRooms=east*northWing;
        float bedWeight=privateRooms*sleeping;
        float studyWeight=privateRooms*spare;
        if(openPlan>0.){
'''+s[j:]
a=s.index('        if(kitchen||entry)')
b=s.index('        vec3 fill=',a)
k=s.index('        if(bed){',a)
q=s.index('        }else if(study){',k)
r=s.index('        }else if(!kitchen',q)
def apply(region,t):
 import re
 def mul(m):
  return m[1]+m[2]+'+='+t+'*('+m[3]+');'
 return re.sub(r'(^ *)(cool|warm|shine|bounce|accent)\+?=([^;]*);',mul,region,flags=re.M)
lounge=s[:a].replace('            if(z>-.5){','            if(z> -1.25){').replace('accent+=local(lineSource(vec3(-.57','accent+=smoothstep(-1.25,.14,z)*local(lineSource(vec3(-.57')
lounge=lounge.replace('        }\n','        }\n')
lounge=lounge.rstrip()[:-1]+'''  cool*=openPlan;warm*=openPlan;accent*=openPlan;shine*=openPlan;bounce*=openPlan;
        }
'''
kitchen=s[a:k].replace('if(kitchen||entry)','if(worktop>0.)').replace('          if(kitchen){\n','').replace('          }\n        }','        }')
kitchen=apply(kitchen,'worktop')
bed=s[k:q].replace('if(bed){','if(bedWeight>0.){').replace('if(z< -5.77){','float closet=1.-smoothstep(-6.07,-5.53,z);\n          if(closet>0.){').replace('warm+=area(vec3(.78','warm+=closet*bedWeight*area(vec3(.78').replace('          }else{','          }\n          float w=bedWeight*(1.-closet);\n          if(w>0.){')
m=bed.index('          if(w>0.)')
bed=bed[:m]+apply(bed[m:],'w')
study=apply(s[q:r].replace('}else if(study){','}\n        if(studyWeight>0.){'),'studyWeight')
s=lounge+kitchen+bed+study+'''        }
        if(hallWeight>0.){
          float wash=smoothstep(.86,1.24,x);
          float wc=(1.-smoothstep(2.24,2.34,x))*(1.-smoothstep(-1.83,-1.71,z));
          float corridor=hallWeight*(1.-wash);
          float bath=hallWeight*wash*(1.-wc);
          if(corridor>0.){
            warm+=corridor*area(lineSource(vec3(alt?.34:.58,2.07,-1.3),vec3(0.,0.,.94)),n,.63,.79,.81);
            cool+=corridor*area(vec3(-.92,1.38,-1.4)-P,n,1.46,.9,1.6);
          }
          if(wash*wc>0.)warm+=hallWeight*wash*wc*area(vec3(1.68,2.48,-2.24)-P,n,.75,2.05,.88);
          if(bath>0.){
            bounce+=bath*.57;
            cool+=bath*area(vec3(4.34,1.74,-1.31)-P,n,1.28,5.,1.6);
            warm+=bath*area(vec3(2.76,2.41,-1.17)-P,n,.76,1.63,.88);
          }
        }
''' + s[b:]
s=s.replace('if(lounge||entry){','if(openPlan>0.){').replace('lightShape+=sky*panel','lightShape+=openPlan*sky*panel')
s=s.replace('mix(.48,.27,daylight)','mix(.61,.36,daylight)').replace('vec3(.132,.103,.082)','vec3(.129,.101,.08)')
s=s.replace('        rgb=film(rgb);','''        #ifdef PORCELAIN
          // A subdued specular lobe follows the broad kitchen glazing.
          if(worktop>0.&&n.y>.95){
            float lobe=sheen(vec3(3.54,1.61,4.16),R,13.);
            rgb+=ambient*worktop*sky*lobe*mix(.011,.092,daylight);
          }
          rgb*=vec3(1.09,1.076,1.065);
        #endif
        rgb=film(rgb);''')
p.write_text(s)
