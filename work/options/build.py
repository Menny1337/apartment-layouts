from pathlib import Path
import json,subprocess,base64,shutil,sys
out=Path('../../Redesign')
s=Path('base.js').read_text()
s=s.replace("import model from './geo.json';","""import proposed from './geo.json';
import existing from './base.json';
let model=proposed,extended=false;
const layouts=[{},{}];
const dinner=n=>n.startsWith('Dining table')||n.startsWith('Dining chair');
const standard=[proposed.parts.filter(t=>dinner(t[0])),proposed.furn.filter(t=>dinner(t[0]))];""")
s=s.replace('const kit=model','let kit=model').replace('const footprints=','let footprints=').replace('const materials={},geometry={},transforms={};','const materials={},geometry={};let transforms=layouts[0];')
s=s.replace("for(const [name,layer,boxes] of model.parts){","for(const [name,layer,boxes] of existing.parts){")
s=s.replace(' const m=materials[col]',""" if(col==='794931')opt.color=0x674534;
 if(col==='cb9955'){opt.metalness=.62;opt.roughness=.28}
 if(col==='ffce84'){opt.emissive=0xffca77;opt.emissiveIntensity=.74}
 const m=materials[col]""")
s=s.replace("if(z>=level)continue;", "if(z>=level)continue;")
s=s.replace("let level=mode==='plan'?1.18:1.04;","""let level=mode==='plan'?1.18:1.04;
    if(['Headboard wall','Bedroom plaster','Linen blind','Office wall','Media wall','Living wall','Dressing wall','Dining triptych','Office print','Bronze round mirror'].includes(name)){
     if(z>=level)continue;h=Math.min(h,level-z)
    }
    if(mode==='plan'&&['Folding counter','Closet shelves','Closet side'].includes(name)&&z>1.2)continue;
    if(['Utility cupboard'].includes(name)&&mode==='cut')h=Math.min(h,1.28-z);
    """)
s=s.replace(" const note={2:", """ const note=model===proposed?{
 0:extended?'A 54 cm leaf extends the table to 188 × 86 cm. Three seats on each side leave the hall end open.':'The 134 × 86 cm walnut table seats four. Switch to six to see the leaf and two extra chairs.',
 3:'Pull-out pantry drawers occupy the former washer bay beside the peninsula.',
 4:'Your 160 × 70 cm desk faces the charcoal wall. Opposite it, a 134 cm counter covers the washer and two sorting bins. Desk to folding counter ≈ 1.48 m. Roll the chair in for loading.',
 7:'The bed keeps its modeled 163 × 207 cm footprint. A 73 cm chest and round mirror replace the long wardrobe. The walk-in now holds the hanging clothes.',
 8:'A 1.04 m hanging rail at the back and shorter side shelves keep the entrance clear.',
 2:'The existing worktop, peninsula and cooking layout stay. Pantry drawers take the place of the washer.'}[focus]:{2:""")
s=s.replace("$('mirrorControl').hidden=focus!==7;", "$('mirrorControl').hidden=focus!==7||model===proposed;")
s=s.replace("a.download='Apartment.glb'","a.download=model===existing?'Original-copy.glb':extended?'Walnut-six.glb':'Walnut-four.glb'")
s=s.replace("source:'Video-derived planning model. Verify before construction.'","scheme:model===existing?'Existing plan':'Walnut and graphite',seats:model===existing?null:extended?6:4,source:'Planning study. Dimensions approximate. Laundry relocation requires a site check.'")
s=s.replace("const note=", "const note=")
s=s.replace("if(location.hash==='#heights')", """
function switchLayout(before,seats){
 clean();mirrorOpen=false;
 if(!before && extended!==seats){
   extended=seats;
   const p=seats?proposed.alt:standard;
   proposed.parts=proposed.parts.filter(t=>!dinner(t[0])).concat(p[0]);
   proposed.furn=proposed.furn.filter(t=>!dinner(t[0])).concat(p[1]);
   Object.keys(layouts[0]).filter(dinner).forEach(n=>delete layouts[0][n]);
 }
 model=before?existing:proposed;transforms=layouts[+before];
 kit=model.kitchen;kZones=kit.groups;kNames=Object.values(kZones).flat();
 footprints=Object.fromEntries(model.furn.map(f=>[f[0],f]));
 model.rooms.forEach((v,i)=>{
  const name=v[0];$('room').options[i+1].text=name+'   ·   '+sq(model.areas[i]);
  labels[i][0].firstChild.nodeValue=name;document.querySelector('[data-i="'+i+'"]').textContent=name;
 });
 $('original').classList.toggle('active',before);$('proposal').classList.toggle('active',!before);
 $('seats').hidden=before;$('four').classList.toggle('active',!extended);$('six').classList.toggle('active',extended);
 $('leaf').textContent=extended?'188 × 86 cm':'134 × 86 cm';$('gallery').hidden=before;
 $('note').innerHTML=before?'<b>Existing apartment</b>Comparison copy. The original files are untouched.':'<b>Before installation</b>Check the room sizes and washer connections on site. The new laundry position assumes services can cross the shared wall.';
 rebuild();fit()
}
$('proposal').onclick=()=>switchLayout(false,extended);
$('original').onclick=()=>switchLayout(true,extended);
for(const n of ['four','six'])$(n).onclick=()=>{focus=0;$('room').value='0';$('loose').checked=true;switchLayout(false,n==='six')};
if(location.hash==='#heights')""")
s=s.replace("mapsDone.then(()=>{render();window.ready=true}","mapsDone.then(()=>{switchLayout(false,false);render();window.ready=true}")
s=s.replace("let shadow","let shadow")
s=s.replace('function shape(w,h,d,rad,type){', '''const newBed=proposed.parts.find(t=>t[0]==='Double bed')[2];
for(let i=newBed.length-1;i>=0;i--)if(newBed[i][2]===.623)newBed.splice(i,1);
newBed.push([2.575,4.09,.618,1.68,.434,.022,'535945',.01,'b',0]);
for(const x of [1.744,3.406])newBed.push([x,4.09,.352,.024,.434,.284,'535945',.01,'b',0]);
for(const x of [-3.22,-.56])for(let j=0;j<34;j++)proposed.parts.find(t=>t[0]==='Window / Living glazing')[2].push([x,7.355,.34+.059*j,.867,.057,j<16?.053:.024,'edece8',0,'b',0]);
function shape(w,h,d,rad,type){''')
Path('viewer.js').write_text(s)
subprocess.run(['../node_modules/.bin/esbuild','viewer.js','--bundle','--minify','--outfile=app.js'],check=True)
h=Path('base.html').read_text().split('<script>/*SCRIPT*/')[0].replace('Apartment • Study 06','Walnut &amp; graphite · Interior proposal')
h=h[:h.index('<header>')]+"""<header><div class="tag">Interior proposal &nbsp; / &nbsp; 01</div><h1>Walnut &amp; graphite</h1><p>A new layout for the existing apartment</p></header>
<div><label>Compare layouts</label><div class="row"><button id="original">Original</button><button id="proposal" class="active">Redesign</button></div></div>
<div id="seats"><label>Dining <span id="leaf" style="float:right;letter-spacing:.3px"></span></label><div class="row"><button id="four">Four seats</button><button id="six">Six seats</button></div></div>
"""+h[h.index('<details'):]
h=h.replace('</style><main>',"""body{background:#e9e6df;color:#302920}aside{background:#fbfaf6;gap:15px;width:306px}aside>*{flex-shrink:0}h1{font-size:30px;letter-spacing:-1.3px}label,.tag{color:#84512a}
button.active,button.primary{background:#42382e;border-color:#42382e}button:not(.primary):not(.active):hover{background:#ede3d6}
#note,details{background:#f1ece3;color:#544639}.lab{color:#302920}#roomInfo{line-height:1.48}
@media(max-width:750px){aside{width:100%;gap:12px}.tools{max-width:99%}}
</style><main>""")
h=h.replace("Interior views","Design gallery")
h=h[:h.index('<div id="note">')]+'<div id="note"></div>\n'+h[h.index('<div class="end">'):]
g=Path('gallery.html').read_text()
g=g[:g.index('<footer>')]+"""<footer>Rendered design study. Furniture edits in the 3D view leave these images unchanged. Dimensions are approximate.</footer>"""+g[g.index('</dialog>'):]
g=g.replace("{2:1,3:3,4:4,7:5,8:5}","{0:id('six').classList.contains('active')?4:0,1:3,2:3,3:8,4:7,7:5,8:5}")
shots=[
('Living','Living & dining','The dining area sits nearest the kitchen. The 75-inch TV stays on the opposite wall from the sofa.'),
('Lounge','Reading corner','A moss-green armchair and side table take the place of the computer desk by the window.'),
('Reverse','Looking toward the kitchen','The low media cabinet and oval coffee table leave a clear route between the sofa and the hall.'),
('Dining','Everyday dining','The 134 × 86 cm table seats four beneath a brass and opal pendant.'),
('Six','Dinner for six','A 54 cm extension makes room for two more chairs, keeping the ends free.'),
('Bedroom','Main bedroom','A low walnut and upholstered headboard fits below the window. The walk-in gets a hanging rail.'),
('Dresser','Dressing area','A slim chest, round mirror and framed print replace the large wardrobe and angled bay.'),
('Office','Home office','The existing desk and computer move here. A lit shelf and low drawer unit keep the work surface clear.'),
('Laundry','Laundry & utility storage','The washer sits across the wall from its original location. The new counter, hampers and 80 cm utility cupboard share one wall.')]
pack=[]
for key,title,caption in shots:
 p=Path(key+('544' if '--preview' in sys.argv and key!='Reverse' else '600' if '--preview' in sys.argv else '1440')+'.jpg')
 if '--preview' not in sys.argv:
  (out/'Interiors').mkdir(exist_ok=True)
  shutil.copyfile(p,out/'Interiors'/(key+'.jpg'))
 pack.append([title,caption,'data:image/jpeg;base64,'+base64.b64encode(p.read_bytes()).decode()])
g=g.replace("/*DATA*/",json.dumps(pack))
h+='<script>'+Path('app.js').read_text().replace('</script','<\\/script')+'</script>'+g+'\n<!-- '+Path('../node_modules/three/LICENSE').read_text()+' -->\n</html>'
(out/'Redesign.html').write_text(h)

