from pathlib import Path
import json
a=json.loads(Path('original.json').read_text())
shell={n:(n,l,g) for n,l,g in a['parts'] if l in {'Walls','Windows','Floors'} or n in {'TV AC','Window returns','Tiled window base','Laundry peninsula'}}
for name in ('studio','office'):
 d=json.loads(Path('sync/old/'+name+'.json').read_text())
 for k in ('walls','openings','floors','areas','total','boundaries','tileGrid','planSource'):d[k]=a[k]
 for q,r in zip(d['rooms'],a['rooms']):q[1:]=r[1:]
 for k in ('calculatedWindowToKitchen','raisedCounterDepth','tilePitch','finalTileRow','acCenterFromPassageEstimate'):d['refs'][k]=a['refs'][k]
 d['kitchen']['measured']=a['kitchen']['measured']
 d['parts']=[p for p in d['parts'] if p[1] not in ('Walls','Windows','Floors') and p[0] not in shell]+list(shell.values())
 offsets={'Window chair':-.14,'Reading table':-.14,'Window tree':-.19}
 if name=='studio':offsets.update({'Computer desk':-.24,'Office chair':-.24})
 for n,l,g in d['parts']:
  if n in offsets:
   for r in g:r[1]+=offsets[n]
 for item in d['furn']:item[2]+=offsets.get(item[0],0)
 assert len(set(p[0] for p in d['parts']))==len(d['parts'])
 Path(name+'.json').write_text(json.dumps(d,separators=(',',':')))
