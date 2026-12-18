from pathlib import Path
def read(n):return Path('rev5',n).read_text()
def save(n,s):Path(n).write_text(s)
def repl(s,pairs):
 for a,b in pairs:s=s.replace(a,b)
 return s
save('params.py',repl(read('params.py'),[('3.64,3.15','3.80,3.00'),('5.76+CD','5.83+CD'),('3.74-BW','3.91-BW'),('MY=2.45','MY=2.72')]))
s=read('model.py')
section=s[s.index("area('Hall'"):s.index('def wall')]
s=s.replace(section,repl(section,[('2.33','2.60'),('1.44','1.71'),('1.56','1.83'),('2.45,3.75,5.65','2.72,3.92,5.72'),('5.76','5.83')]))
section=s[s.index("wall('Bathroom entry'"):s.index('# Furniture footprints')]
s=s.replace(section,repl(section,[('2.33','2.60'),('1.44','1.71'),('1.56','1.83'),('1.50,1,','1.77,1,'),('1.625,2.265','1.895,2.535'),('2.27,.85','2.54,.85'),('2.39,.12','2.66,.12'),('3.85,2.45,5.65','4.02,2.72,5.72'),('3.40,4.48','3.57,4.65'),('5.75,C,3.95','5.82,C,4.12'),('1.90,3.02','2.07,3.19'),('5.705','5.775'),('5.85,B','5.92,B'),('1.945','2.215'),('1.76,.975','2.03,.975'),('.224,2.79','.224,3.06'),('.26,3.05','.26,3.32')]))
s=s.replace("ac('Bedroom',3.64,3.98","ac('Bedroom',3.81,4.15")
s=s.replace("item('Closet shelves',","shift(['Double bed','Nightstand'],.17,.07)\nshift(['Bedroom shelf'],0,.17)\nitem('Closet shelves',")
s=s.replace('5.76','5.83').replace('5.84,B-SD','5.91,B-SD')
s=s.replace("for x,y,w,d in [(3.42,2.317,2.13,.024),(2.79,.012,3.38,.024),(2.36,1.885,.02,.89),(1.725,1.425,1.25,.03)]","for x,y,w,d in [(3.42,2.587,2.13,.024),(2.79,.012,3.38,.024),(2.36,2.155,.02,.89),(1.725,1.695,1.25,.03)]")
s=s.replace('from shapely.geometry import box as poly',"""shift(['WC','Glass shower','Bathroom transom vent','Separate WC bowl','WC cabinet','WC tile','WC grille'],0,.27)
from shapely.geometry import box as poly""")
s=s.replace('data=dict(kitchen=',"data=dict(planSource='Historic drawing, dimensions 380 x 300 cm for both room rectangles. Check current finishes.',kitchen=")
save('model.py',s)
s=read('draw.py')
s=repl(s,[('STUDY 05','STUDY 06'),('2.16,1.945','2.16,2.215'),('x,2.23,.90','x,2.50,.90'),('(.20,2.45','(.20,2.72'),('1,2.265','1,2.535'),('1.39,1.94','1.39,2.21'),('(.945,3.75)','(.945,4.02)'),('2.45,5.65,3.75,3.75','2.72,5.72,3.92,3.92'),('0,2.33,4.48','0,2.60,4.48'),('(.57,2.69','(.57,2.96'),('(.79,1.87','(.79,2.14'),('5.76','5.83'),('/2,5.46','/2,5.53'),('The 90°','The 65°'),("'The model allows 2 cm at each end.','The room depth, window and wall','projection are estimated.'","'The old plan gives 3.80 × 3.00 m.','The model leaves 18 cm by the window','and 2 cm at the return. Check these gaps','and the shallow wall projection.'"),('The layout combines two walkthroughs, perspective checks and the supplied','The layout combines the earlier plan, recent videos, photos and supplied')])
s=s[:s.index("  side(160,'Model assumptions')")]+"""  side(160,'Earlier floor plan')
  para(216,170,['Both room rectangles use the earlier','3.80 × 3.00 m dimensions. The bedroom','closet recess is counted separately.','Room 2 loses about 0.075 m² to the','small wall projection.','','The current videos guide the kitchen,','laundry, bath and WC layouts. The hall','and bath span of 2.60 m is inferred.','Partition thicknesses, window positions','and door swings still need checking.'],dy=4.7)
"""+s[s.index("  side(234,'Checks"):]
save('draw.py',s)
s=read('viewer.js').replace('mirrorOpen?-Math.PI/2','mirrorOpen?-65*Math.PI/180').replace('references:model.refs','drawing:model.planSource,references:model.refs')
s=s.replace('Wardrobe 3.60 × 0.60 m','Earlier plan 3.80 × 3.00 m. Wardrobe 3.60 × 0.60 m').replace('Wardrobe 2.75 m overall','Earlier plan 3.80 × 3.00 m plus the walk-in. Wardrobe 2.75 m overall')
save('viewer.js',s)
s=read('site.html').replace('Study 05','Study 06').replace('05 &nbsp;','06 &nbsp;').replace('Room boundaries and the mirror angle are estimated.','Both 3.80 × 3.00 m rooms follow the earlier plan. Remaining spans and the mirror angle are approximate.')
save('site.html',s)
s=Path('viewer.js').read_text()
s=s[:s.index("function mat(col)")] + Path('surface.js').read_text()+s[s.index('function shape('):]
s=s.replace('resize();window.ready=true;', 'resize();mapsDone.then(()=>{render();window.ready=true});').replace('try{let base=create','try{await mapsDone;let base=create')
s=s.replace("e=>{if(e.key==='Escape')","e=>{if(document.querySelector('dialog[open]'))return;if(e.key==='Escape')")
save('viewer.js',s)
s=Path('model.py').read_text()
s=s[:s.index("for i in [-1,1]:",s.index("item('Woven rug'"))]+s[s.index("item('Sectional sofa'"):]
save('model.py',s)
if Path('gallery.py').exists():exec(Path('gallery.py').read_text())

