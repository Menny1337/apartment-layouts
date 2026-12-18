from pathlib import Path
def fix(n,*pairs):
 p=Path(n)
 s=Path("prehall/"+n).read_text()
 for a,b in pairs:
  assert a in s,a
  s=s.replace(a,b)
 p.write_text(s)
fix('web.py',
(" 0:(choice", """ 1:'A 128 cm shoe cabinet and a 98 cm cushioned bench sit opposite the door. The bench leaves about 1.89 m across the entry.',
 5:'A 56 cm runner and two slim prints keep the floor clear of furniture. The light follows the 2.10 m ceiling.',
 0:(choice"""),
("Path('appsrc.js').write_text(s)", """s=s.replace("if(type==='wire'){", "if(type==='disc')return geometry[key]=new T.CylinderGeometry(h/2,h/2,w,72).rotateZ(Math.PI/2);if(type==='wire'){")
s=s.replace("if(!full&&!(kShow()&&(!exporting))){", '''const entryDetail=choice&&mode==='cut'&&focus===1&&(['Entry slats','Entry finish','Entry objects','Entry mirror','TV spine 23'].includes(name));
   const hallDetail=choice&&mode==='cut'&&focus===5&&(['Hall finish','Hall prints'].includes(name)||name==='TV spine 24'&&y<2.61);
   if(!full&&!entryDetail&&!hallDetail&&!(kShow()&&(!exporting))){
    if(['Entry mirror','Hall prints'].includes(name))continue;
    if(['Entry finish','Hall finish','Entry objects','Entry slats'].includes(name))h=Math.min(h,1.04-z);''')
s=s.replace("for(let [x,y,z,w,d,h,col,rad,type,a] of boxes){",'''for(let [x,y,z,w,d,h,col,rad,type,a] of boxes){
   if(choice&&!full&&mode==='cut'&&focus===5&&name==='TV spine 24'&&z===0){
    const wall=new T.Mesh(shape(.12,1.06,1.70,0,'b'),mat(col));
    wall.position.set(.06,1.57,-1.75);wall.receiveShadow=true;wall.castShadow=true;g.add(wall)
   }''')
s=s.replace("focus===6&&expose?","choice&&focus===1?new T.Vector3(-24,19,8):choice&&focus===5?new T.Vector3(22,27,15):focus===6&&expose?")
s=s.replace("[4,7].includes(focus)","([4,7].includes(focus)||choice&&[1,5].includes(focus))")
Path('appsrc.js').write_text(s)"""),
("g=txt('gallery.html')","""h=h.replace('<button id="home">','<button id="hallViews" title="View the entry and bedroom hall">Hallway</button><button id="home">')
g=txt('gallery.html')"""),
("sets=[]","""for views in gallery[1:]:
 views.extend([
 ('Entry','Entry hall','A floating walnut shoe cabinet, a brass mirror and somewhere to sit while you put on shoes. Three pegs hold coats and bags.'),
 ('Hall','Bedroom hall','Two slim prints echo the living room palette. A narrow light runs along the low ceiling, leaving the passage open.'),
 ('Passage','From the bedroom','A 56 cm woven runner leaves about 16 cm of tile visible on each side. The second room is straight ahead.')])
sets=[]"""))
fix('gallery.js',("1:six?4:3,", "1:shots.length-3,5:shots.length-2,"))
fix('switch.js',(" $('seats').hidden=!idx;", " $('hallViews').hidden=!idx;$('seats').hidden=!idx;"),
("const hash=location.hash.slice(1);","""$('hallViews').onclick=()=>{
 focus=5;$('room').value='5';$('loose').checked=$('fixed').checked=true;
 setMode('cut');$('gallery').click()
};
const hash=location.hash.slice(1);
if(hash==='entry'||hash==='hall'){focus=hash==='entry'?1:5;$('room').value=String(focus)}"""))
fix('test.cjs',('gallery(10)','gallery(13)'),('gallery(9)','gallery(12)'),
("await click('exercise');await snap('fitness')","""await click('hallViews');assert.equal(await p.innerText('#shotName'),'Bedroom hall');
await click('nextShot');assert.equal(await p.innerText('#shotName'),'From the bedroom');
await click('closePhoto');await snap('halltest');
await p.selectOption('#room','1');await snap('entrytest');await click('gallery');assert.equal(await p.innerText('#shotName'),'Entry hall');await click('closePhoto');
await click('exercise');await snap('fitness')"""),
("await click('original');","await click('original');assert(await p.locator('#hallViews').isHidden());"),
("await snap('mobile');","await snap('mobile');await click('hallViews');await snap('mhall');await click('closePhoto');"))

