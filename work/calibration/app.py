from pathlib import Path
import json,base64,shutil
def edit(n,*edits):
 s=Path('backup',n).read_text()
 for x,y in edits:
  assert x in s,x[:30]
  s=s.replace(x,y)
 Path('../options',n).write_text(s)
shutil.copyfile('measured.json','../options/original.json')
d=json.load(open('backup/swatches.json'))
d['limestone']='data:image/jpeg;base64,'+base64.b64encode(Path('tile.jpg').read_bytes()).decode()
json.dump(d,open('../options/swatches.json','w'))
edit('viewer.js',("add(x,7.355","add(x,7.095"),
 ("const key=tile>=0?","const ref=['968879','96897a','978b7b','918576'].indexOf(col);const key=ref>=0?'limestone':tile>=0?"),
 ("opt.roughness={floor:","if(key==='limestone')opt.color=[0xc3cbd7,0xc6cedc,0xcad1e0,0xc0c9d4][ref];opt.roughness={limestone:.37,floor:"),
 ("key+' · video sample '+col","key+(key==='limestone'?' · IMG_7214 ':' · video sample ')+col"),
 ("if(col==='794931')","if(col==='a69786'){opt.map=images.stone;opt.color=0xfffcf8}if(col==='794931')"),
 ("if(name==='Closet light'","if(!full&&name==='Trailing plant by AC')continue; if(name==='Closet light'"),
 ("'TV AC','Closet shelves'","'TV AC','Trailing plant by AC','Closet shelves'"),
 ("Window 3.60 × 2.10 m. The span to the kitchen wall is calculated at 13.50 m.","TV wall from hall to window · 1.72 m + 2.40 m cabinet + 1.94 m = 6.06 m. The 75-inch display measures 166.0 × 93.4 cm. The AC position is estimated."),
 ("Window return 65 × 121 cm.","Window return 65 × 121 cm. Raised counter 104 cm deep."),
 ("'Peninsula 111 cm · Window return 91 cm. The 20 cm step is measured from a common floor level. Door widths and clearances are approximate.'" if False else "'Peninsula 111 cm · Window return 91 cm. The 20 cm step is measured from a common floor level.'","choice?'Peninsula 111 cm · Window return 91 cm. The 20 cm step is measured from a common floor level.':'Raised top 104 cm deep and 111 cm high. The lower counter is 91 cm high.'"))
edit('walk.js',("for(let i=0;i<floorIDs.length;i++){","if(choice===0&&x>=-3.78&&x<-.09&&y>=5.12&&y<5.43)return 0;\n for(let i=0;i<floorIDs.length;i++){"),
 ("const wc=source.getObjectByName","const wc=source.getObjectByName"),
 ("if(!o.isMesh)return;", "if(!o.isMesh)return;"))
edit('switch.js',("model.rooms.forEach((v,i)=>{","""$('total').textContent='≈ '+model.total.toFixed(2)+' m²';
 model.rooms.forEach((v,i)=>{
  const cells=$('areas').rows[i].cells;
  cells[1].textContent=v[3].toFixed(2)+' × '+v[4].toFixed(2);
  cells[2].textContent=model.areas[i].toFixed(2);
  labels[i][0].querySelector('b').textContent='≈ '+sq(model.areas[i]);
  labels[i][0].querySelector('i').textContent=v[3].toFixed(2)+' × '+v[4].toFixed(2);
  if(i===0)labels[i][1].z=-v[2];"""),
 ("<b>Existing apartment</b>The washer is in the bathroom and the dryer is by the kitchen. The cabinet locations are approximate.","<b>Measured TV wall</b>1.72 m from the hall, 2.40 m of cabinetry, then 1.94 m to the window. The final tile row is about 58 cm deep. The earlier designs retain the longer room."),
 ("hash==='original'?0:hash==='office'?1:2","hash==='original'?0:hash==='office'?1:document.body.hasAttribute('data-existing')?0:2"))
edit('gallery.js',("{2:1,3:2,4:4,7:5,8:5}","{0:0,1:4,2:5,3:8,4:9,7:10,8:10}"))
edit('web.py',("if f=='O':return Path('../../outputs/Interiors',k+'.jpg')","""if f=='O':
  for res in ([1440,600,570] if preview else [1440]):
   p=Path('../calibration',k+str(res)+'.jpg')
   if p.exists():return p
  if preview:return Path('../../outputs/Interiors',k+'.jpg')
  raise FileNotFoundError(k)"""),
 ("for views in gallery[1:]:","""gallery[0]=[
 ('Living','Living room','The 3.60 m window faces a 6.94 m living room. The 60 cm tile grid ends in an approximately 58 cm row.'),
 ('TV','TV wall','The 240 cm cabinet starts 172 cm from the hall. The 75-inch screen is 166.0 × 93.4 cm. The AC position comes from the photographs.'),
 ('Records','Window end','There is 194 cm from the white cabinet to the window. The three-door record console fits in this space.'),
 ('Desk','Window desk','The 160 × 70 cm desk stands on two metal feet. The desktop height of about 79 cm is estimated from the tile grid.'),
 ('Entry','Front door','The alternating open shelves and closed storage boxes follow IMG_7223. Their dimensions are estimates.'),
 gallery[0][1],gallery[0][3],
 ('Island','Raised counter','The raised top is 104 cm deep and 111 cm high. It projects over part of the lower dryer cabinet.'),
 ('Dryer','Dryer nook','The cabinet fronts are hidden in this view to show the dryer. The washing machine is in the bathroom.'),
 gallery[0][4],gallery[0][5]]
for views in gallery[1:]:"""),
 ("(out/'Redesign.html').write_text(h)","""(out/'Redesign.html').write_text(h)
existingPage=h.replace('<main>', '<script>document.body.setAttribute("data-existing","")</script><main>') if False else h.replace('<main>', '<main data-start="existing">').replace('<script>'+txt('app.js')[:12],'<script>document.body.setAttribute("data-existing","");'+txt('app.js')[:12])
assert 'document.body.setAttribute("data-existing","");' in existingPage
dest=out if preview else Path('../../outputs')
(dest/'Apartment.html').write_text(existingPage)
if not preview:
 for k,_,_ in gallery[0]:shutil.copyfile(shot('O',k),dest/'Interiors'/(k+'.jpg'))"""))

