from pathlib import Path
import json,sys
m=json.loads(Path(sys.argv[1]+'.json').read_text())
for n,l,ps,*_ in m['parts']:
 if n in sys.argv[2:]:
  print(n, l,len(ps))
  for i,p in enumerate(ps):
   if i>=18: print('...');break
   print(i,*(round(x,4) if type(x)==float else x for x in p))
