from pathlib import Path
import json,base64,sys,subprocess,shutil
preview='--preview' in sys.argv
out=Path('testsite') if preview else Path('../../Redesign')
out.mkdir(exist_ok=True)
def txt(n):return Path(n).read_text()
s=txt('viewer.js')
s=s[:s.index("import proposed")]+"""import existing from './original.json';
import office from './office.json';
import studio from './studio.json';
"""+txt('studio-media.js')+'\n'+txt('options.js')+s[s.index('const $='):]
s=s.replace("let transforms=layouts[0]","let transforms=layouts[2]")
s=s.replace("const newBed=proposed","for(const proposed of [office,studio]){\nconst newBed=proposed").replace("function shape(w,","}\nfunction shape(w,")

s=s.replace("let cut=false;", """if(name==='Bathroom washer'&&expose&&focus===6&&!exporting&&y>.71)continue;
   let cut=false;""")
s=s.replace("if(['Headboard wall'", "if(name.startsWith('Walnut fins')||['Studio mirror','Studio oak panel','Studio shelf','Headboard wall'")
s=s.replace("if(['Utility cupboard']", "if(mode==='plan'&&name==='Wall worktable'&&z>1.18)continue;\n    if(['Utility cupboard']")
a=s.index(" const note=model===proposed?")
c=s.index(" $('mirrorControl').textContent",a)
s=s[:a]+""" $('washer').hidden=focus!==6;
 $('washer').textContent=expose?'Close washer cabinet':'Show bathroom washer';
 const note=focus===6?'The washer stays in the bathroom. The model assumes it fits inside the dark cabinet beside the vanity.':choice?{
 1:'A 128 cm shoe cabinet and a 98 cm cushioned bench sit opposite the door. The bench leaves about 1.89 m across the entry.',
 5:'A 56 cm runner and two slim prints keep the floor clear of furniture. The light follows the 2.10 m ceiling.',
 0:(choice===2?'Your computer desk stays beside the window. ':'The armchair takes the desk’s place by the window. ')+(extended?'A 54 cm leaf brings the table to 188 cm.':'A 134 cm table seats four.'),
 3:'Pull-out pantry drawers replace the dryer beside the peninsula.',
 4:choice===1?'The 160 × 70 cm computer desk faces the charcoal wall. The dryer sits under the folding counter opposite.':working?'The mat is stored and the 89 × 65 cm worktop is down. The stool rolls out of the way when you finish.':'The worktop folds against the wall beside the mirror. The mat measures 193 × 72 cm. The dryer stays under the counter.',
 7:'A 73 cm chest and round mirror replace the long wardrobe. Hanging clothes move to the walk-in.',
 8:'A 1.04 m hanging rail at the back and shorter side shelves keep the entrance clear.',
 2:'The peninsula and cooking layout stay. The old dryer space becomes a pull-out pantry.'}[focus]:{3:'Dryer in the cabinet beside the peninsula.',"""+s[s.index("{2:'Worktop ≈",a)+1:s.index(" $('mirrorControl').hidden",a)]+""" $('mirrorControl').hidden=focus!==7||choice!==0;
"""+s[c:]
s=s.replace('The stool rolls out of the way when you finish.','The stool tucks below the folded table when you finish.')
s=s.replace("focus===7?new T.Vector3(-6,18,-23)", "focus===6&&expose?new T.Vector3(-9,13,-25):focus===7?new T.Vector3(-6,18,-23)")
s=s.replace("focus===4?new T.Vector3(10,30,-15)", "focus===4&&choice===2?new T.Vector3(-8,31,16):focus===4?new T.Vector3(10,30,-15)")
s=s.replace("scheme:model===existing?'Existing plan':'Walnut and graphite'", "scheme:model.scheme||'Existing plan',studioMode:choice===2?(working?'Hobby':'Exercise'):null")
s=s.replace("Laundry relocation requires a site check.","Appliance dimensions and dryer location require a site check.")
s=s.replace("a.download=model===existing?'Original-copy.glb':extended?'Walnut-six.glb':'Walnut-four.glb';","a.download=!choice?'Original-copy.glb':(choice===1?'Walnut':working?'Studio-hobby':'Studio-exercise')+(extended?'-six':'-four')+'.glb';")
s=s.replace("$('reset').onclick=()=>{mirrorOpen=false;","$('reset').onclick=()=>{expose=false;mirrorOpen=false;")
s=s[:s.index('function switchLayout(')]+txt('switch.js')
s=s.replace("if(type==='wire'){", "if(type==='disc')return geometry[key]=new T.CylinderGeometry(h/2,h/2,w,72).rotateZ(Math.PI/2);if(type==='wire'){")
s=s.replace("if(!full&&!(kShow()&&(!exporting))){", '''const entryDetail=choice&&mode==='cut'&&focus===1&&(['Entry slats','Entry finish','Entry objects','Entry mirror','TV spine 23'].includes(name));
   const hallDetail=choice&&mode==='cut'&&focus===5&&(name==='Hall prints'||name==='Hall finish'&&x<.5);
   if(!full&&!entryDetail&&!hallDetail&&!(kShow()&&(!exporting))){
    if(['Entry mirror','Hall prints'].includes(name))continue;
    if(['Entry finish','Hall finish','Entry objects','Entry slats'].includes(name))h=Math.min(h,1.04-z);''')
s=s.replace("for(let [x,y,z,w,d,h,col,rad,type,a] of boxes){",'''for(let [x,y,z,w,d,h,col,rad,type,a] of boxes){
   if(choice&&!full&&mode==='cut'&&focus===5&&name==='TV spine 24'&&z===0){
    const wall=new T.Mesh(shape(.12,1.06,1.70,0,'b'),mat(col));
    wall.position.set(.06,1.57,-1.75);wall.receiveShadow=true;wall.castShadow=true;g.add(wall)
   }''')
s=s.replace("focus===6&&expose?","choice&&focus===1?new T.Vector3(-24,19,8):choice&&focus===5?new T.Vector3(26,24,11):focus===6&&expose?")
s=s.replace("[4,7].includes(focus)","([4,7].includes(focus)||choice&&[1,5].includes(focus))")
s=s.replace("let level=mode==='plan'?1.18:1.04;",'''let level=mode==='plan'?1.18:1.04;
    if(choice&&focus===5&&mode==='cut'&&x>.95&&x<1.17&&y>0&&y<2.60){
     level=.31;
     if(name==='Hall finish')h=Math.min(h,level-z)
    }''')
s=s.replace("let controls=new OrbitControls", "let walking=false;let controls=new OrbitControls")
s=s.replace("if(!root)return;r.render", "if(!root||walking)return;r.render")
s=s.replace("r.setSize(w,h);camera.left", "r.setSize(w,h);if(walking){walkResize();return}camera.left")
s=s.replace("drag=null;controls.enabled=true", "drag=null;controls.enabled=!walking")
s=s.replace("if(!tool||e.button!==0)", "if(walking||!tool||e.button!==0)")
s=s.replace("if(document.querySelector('dialog[open]'))return;", "if(walking||document.querySelector('dialog[open]'))return;")
outdoor='data:image/jpeg;base64,'+base64.b64encode(Path('../calibration/view.jpg').read_bytes()).decode()
pulp='data:image/jpeg;base64,'+base64.b64encode(Path('pulp-art.jpg').read_bytes()).decode()
s=s.replace("const images={},readyMaps", "swatches.vista="+json.dumps(outdoor)+";swatches.pulpArt="+json.dumps(pulp)+";\nconst images={},readyMaps")
s=s.replace('let footprints=',txt('corner.js')+'\n'+txt('details.js')+'\n'+txt('closet-details.js')+'\n'+txt('bath-details.js')+'\n'+txt('fixtures-details.js')+'\nlet footprints=')
s+='\n'+txt('contact-walk.js')+'\n'+txt('walk-lens.js')+'\n'+txt('tailoring.js')+'\n'+txt('fidelity.js')+'\n'+txt('air-walk.js')+'\n'+txt('furnishings.js')+'\n'+txt('closeup-walk.js')+'\n'+txt('sanitary-walk.js')+'\n'+txt('niche-walk.js')+'\n'+txt('outlook-walk.js')+'\n'+txt('panorama-walk.js').replace('LEAF_ATLAS',base64.b64encode(Path('canopy.jpg').read_bytes()).decode())+'\n'+txt('walk-light.js')+'\n'+txt('sound-walk.js')+'\n'+txt('walk.js').replace('/* LIGHTING */',txt('walk-light.glsl'))
s+='\n'+txt('doors-walk.js')+'\n'+txt('interactives-walk.js')+'\n'+txt('corner-walk.js')+'\n'+txt('body-walk.js').replace('AVATAR_GLB_DATA',base64.b64encode(Path('avatar.glb').read_bytes()).decode())
if '--inspect' in sys.argv:s+='\nwindow.walkTest={sofaView,pose:(x,y,h,p)=>{seated=false;wx=x;wy=y;heading=h;pitch=p;walkDraw()},stepForward:(d)=>{const nx=wx+d*Math.sin(heading),ny=wy+d*Math.cos(heading);if(walkOk(nx,ny)){wx=nx;wy=ny;walkDraw();return true}return false},get state(){return {wx,wy,heading,pitch,walkRoom,walking,choice,open:walkOk(wx,wy),draws:r.info.render.calls,triangles:r.info.render.triangles}},get audio(){return walkAudio.info()},get zones(){return [...zoneOn.value]},get switches(){return walkSwitches.map(w=>({zone:w.zone,label:w.label,on:zoneOn.value[w.zone],p:[+w.p.x.toFixed(3),+w.p.y.toFixed(3),+w.p.z.toFixed(3)]}))},get interactives(){return walkInteractives.map(it=>({id:it.id,label:it.label,state:it.state,toggle:()=>toggleInteractive(it)}))},get doors(){return walkDoors.map(d=>({id:d.id,label:d.label,open:d.open,target:d.target,toggle:()=>toggleDoor(d)}))},get body(){return walkBody?.info()||null},get bodyRoot(){return walkBody?.root||null},get nav(){return nav},jump,locate};'
if "--inspect" in sys.argv:s+="\nwindow.walkTest.avatarRay=new T.Raycaster();"
Path('appsrc.js').write_text(s)
subprocess.run(['node','-e',"require('esbuild').buildSync({entryPoints:['appsrc.js'],bundle:true,minify:true,outfile:'app.js'})"],check=True)

from PIL import Image
import io
def uri(data):return 'data:image/jpeg;base64,'+base64.b64encode(data).decode()
def shot(f,k):
 return Path('sync',f,k+'.jpg')
panel=txt('panel.html')
for i,(f,k) in enumerate([('O','Living'),('A','Lounge'),('B','Desk')]):
 im=Image.open(shot(f,k));im.thumbnail((224,150))
 data=io.BytesIO();im.save(data,format='JPEG',quality=92)
 panel=panel.replace('PHOTO'+str(i),uri(data.getvalue()))
h=txt('base.html').split('<script>/*SCRIPT*/')[0].replace('Apartment • Study 06','Apartment · Compare layouts')
h=h.replace('</title>', '</title>'+txt('walk-meta.html'))
h=h[:h.index('<header>')]+panel+h[h.index('<details'):]
h=h.replace('</style><main>',txt('panel.css')+'</style><main>').replace("Interior views","Design gallery")
h=h[:h.index('<div id="note">')]+'<div id="note"></div>\n'+h[h.index('<div class="end">'):]
h=h.replace('<div class="tools">','<div id="selectedName"></div><div class="tools">').replace('<div id="kview"','<button hidden id="washer">Show bathroom washer</button><div id="kview"')
h=h.replace('<button id="home">','<button id="tvView">Sofa view</button><button id="hallViews" title="View the entry and bedroom hall">Hallway</button><button id="home">')
h=h.replace('</style><main>',txt('walk.css')+'</style><main>').replace('<div class="tools">','<div class="tools"><button id="walk" title="Walk through the apartment in first person"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><circle cx="14" cy="4" r="2"/><path d="m5 12 2-3 5-1 4 4 4 1m-8-5-2 7 5 3 1 4m-6-7-2 5-4 2"/></svg>Walk</button>')
h=h.replace('</section></main>',txt('walk.html')+'</section></main>')
g=txt('gallery.html').replace('</style>','''#photos footer{display:flex;align-items:center;justify-content:space-between;gap:8px}
#walkPhoto{background:#263e34;color:white;padding:9px 15px;border-radius:8px;font-weight:600}
#walkPhoto:hover{background:#405e50}
#photos .info>div:first-child{flex:1 1 240px}
@media(max-height:540px) and (orientation:landscape){#photos{display:none}#photos[open]{display:grid;width:95vw;grid-template-columns:60% 40%;grid-template-rows:1fr auto}#photo{grid-row:1/3;max-height:91dvh;align-self:center}#photos .info{padding-top:43px}#photos footer{flex-wrap:wrap}}
</style>''')
g=g[:g.index('<footer>')]+"""<footer id="galleryFoot"><span id="sceneLight"></span><button id="walkPhoto">Walk from here</button></footer></dialog>
"""
gallery=[
[('Living','Living room','The computer desk sits beside the window.'),('Kitchen','Kitchen','The existing counter and overhead storage.'),('Island','Peninsula','The dryer is in the nook beyond the peninsula.'),('Tower','Appliance wall','The refrigerator and oven stack.'),('Study','Second bedroom','The existing long wardrobe and return.'),('Bedroom','Main bedroom','The bedroom measures 3.80 × 3.00 m, excluding the walk-in closet.')],
[('Living','Living & dining','Linen seating, a reading corner and a slim-legged table.'),('Lounge','Reading corner','The oval coffee table stands on 21 mm legs. The small walnut side table has three slender legs.'),('Reverse','Looking toward the kitchen','The 77-inch TV stays on the media wall. Both ends of the dining table stay clear.'),('Dining','Everyday dining','Four chairs at a 134 × 86 cm table with 29 mm dark legs and brass tips.'),('Six','Dinner for six','The 54 cm leaf brings the top to 188 cm, with three chairs along each side.'),('Bedroom','Main bedroom','Walnut panels and a padded headboard stop below the window.'),('Dresser','Dressing area','A dresser replaces the long wardrobe. The walk-in takes the hanging clothes.'),('Office','Computer room','The desk moves into room two beneath a lit shelf.'),('Dryer','Dryer & storage','The dryer sits beneath the folding counter. The washing machine stays in the bathroom.')],
[('Living','Living & dining','An olive sofa, a slim stone coffee table and a clear path to the window desk.'),('Desk','Window desk','Your 160 × 70 cm computer desk stays along the wall next to the living room window.'),('Lounge','Living room','Walnut slats frame the two prints above a shorter sofa, leaving space for the desk.'),('Dining','Dining for four','A 28 mm walnut top, 29 mm legs and a linear light above the table.'),('Six','Dining for six','One 54 cm leaf extends the table to 188 × 86 cm. No chairs block the ends.'),('Bedroom','Main bedroom','Pale bedding contrasts with the olive wall and walnut headboard.'),('Dresser','Dressing area','A compact chest and round mirror leave the end of the bed clear.'),('Activity','Exercise setup','A 193 × 72 cm mat and a full-length mirror. The worktop folds flat against the wall.'),('Make','Hobby setup','With the mat put away, the 89 × 65 cm worktop folds down beside the mirror.'),('Studio','Storage & dryer','A storage bench, a tall utility cupboard, two bins and a folding counter over the dryer. The washer stays in the bathroom.')]]
gallery[0]=[
 ('Living','Living room','The 3.60 m window faces a 6.94 m living room. The 60 cm tile grid ends in an approximately 58 cm row.'),
 ('TV','TV wall','Hall to window  ·  172 cm + 240 cm cabinet + 194 cm. Sony BRAVIA XR-77A80K · 172.2 × 99.8 × 5.4 cm without stand. The AC centre is estimated at 143 cm from the hall.'),
 ('Records','Window end','There is 194 cm from the white cabinet to the window. The three-door record console fits in this space.'),
 ('Desk','Window desk','The 160 × 70 cm desk stands on two metal feet. The desktop height of about 79 cm is estimated from the tile grid.'),
 ('Entry','Front door','The alternating open shelves and closed storage boxes follow IMG_7223. Their dimensions are estimates.'),
 gallery[0][1],gallery[0][3],
 ('Island','Raised counter','The raised top is 104 cm deep and 111 cm high. Two panes span the end wall, estimated at 1.83 m wide.'),
 ('Dryer','Dryer nook','The dryer sits behind the white doors by the raised counter. The washer is in the bathroom.'),
 gallery[0][4],gallery[0][5],('Bedside','Window side','The narrow passage between the bed and the mirrored wardrobe leads to the nightstand.')]
for views in gallery[:2]:
 views.insert(1,('Sofa','From the sofa','Tap the TV in Walk to change the picture. Move to stand up.'))
gallery[2].insert(1,('Sofa','From the sofa','The 77-inch screen and both speakers share a center height of 122 cm. Tap the TV in Walk to change the picture. Move to stand up.'))
for views in gallery[1:]:
 views.extend([
 ('Entry','Entry hall','A floating walnut shoe cabinet, a brass mirror and somewhere to sit while you put on shoes. Three pegs hold coats and bags.'),
 ('Hall','Bedroom hall','Two slim prints echo the living room palette. A narrow light runs along the low ceiling, leaving the passage open.'),
 ('Passage','From the bedroom','A 56 cm woven runner leaves about 16 cm of tile visible on each side. The second room is straight ahead.')])
gallery[0].extend([
 ('Hall','Bedroom hall','The hall has a lower ceiling at 2.10 m.'),
 ('Passage','From the bedroom','The hall connects the bedrooms and both bathrooms.'),
 ('Corner','Wall heater','Tap the heater or pull cord in Walk to switch it on or off.')])
for views in gallery[1:]:
 views.extend([('TV','Media wall','The 77-inch screen sits above the walnut credenza.'),
 ('Kitchen','Kitchen','The hob and dishwasher stay on the long run of cabinets.'),
 ('Tower','Appliance wall','The oven stack sits beside the refrigerator.'),
 ('Island','Pantry nook','A pull-out pantry takes the former dryer space by the raised counter.')])
for views in gallery:
 views.extend([('Bathroom','Bath & washer','The washing machine sits in the tall cabinet beside the vanity. Its position is estimated.'),
 ('WC','Separate toilet','The compact WC opens off the bedroom hall.'),
 ('Closet','Walk-in closet','The 1.68 m² walk-in opens directly off the bedroom.'),
 ('Window','Living room window','Adjust the shutters and curtains in Walk.'),
 ('Evening','Evening light','The living room after sunset.')])
sets=[]
for f,shots in zip(['O','A','B'],gallery):
 poses=json.loads(txt('sync/'+f+'.json'));pack=[]
 for k,title,cap in shots:
  p=shot(f,k);pack.append([title,cap,uri(p.read_bytes()),k,*poses[k]])
  if f!='O' and not preview and '--html-only' not in sys.argv:
   dest=out/('Interiors' if f=='A' else 'Studio')
   dest.mkdir(exist_ok=True)
   shutil.copyfile(p,dest/(('Laundry' if k=='Dryer' else k)+'.jpg'))
 sets.append(pack)
g+='<script>\n(()=>{const allShots='+json.dumps(sets)+';\n'+txt('gallery.js')+'\n})();</script>'
h+='<script>'+txt('app.js').replace('</script','<\\/script')+'</script>'+g+'\n<!-- '+txt('../node_modules/three/LICENSE')+' -->\n</html>'
(out/'Redesign.html').write_text(h)
existingPage=h.replace('</main>', '</main><script>document.body.setAttribute("data-existing","");</script>',1)
assert 'document.body.setAttribute("data-existing","");' in existingPage
dest=out if preview else Path('../../outputs')
dest.mkdir(exist_ok=True)
if not preview:(dest/'Interiors').mkdir(exist_ok=True)
(dest/'Apartment.html').write_text(existingPage)
if not preview and '--html-only' not in sys.argv:
 for k,_,_ in gallery[0]:shutil.copyfile(shot('O',k),dest/'Interiors'/(k+'.jpg'))

