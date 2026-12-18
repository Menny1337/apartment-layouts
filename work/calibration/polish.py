from pathlib import Path
def change(name,*edits):
 p=Path('../options',name);s=p.read_text()
 for a,b in edits:
  assert a in s,a[:42]
  s=s.replace(a,b)
 p.write_text(s)
#change('walk.js',('const [x,y,tx,ty,tilt]=places[id];', 'const [x,y,tx,ty,tilt]=(choice===0&&id===1)?[-1.135,-1.20,-1.984,-3.44,-.15]:places[id];'))
change('web.py',('<button id="hallViews"', '<button hidden id="tvView">TV wall</button><button id="hallViews"'),
 ('The 240 cm cabinet starts 172 cm from the hall. The 75-inch screen is 166.0 × 93.4 cm. The AC position comes from the photographs.', 'Hall to window  ·  172 cm + 240 cm cabinet + 194 cm. The 75-inch screen is 166.0 × 93.4 cm. The AC centre is estimated at 143 cm from the hall.'),
 ("existingPage=h.replace('<main>', '<script>document.body.setAttribute(\"data-existing\",\"\")</script><main>') if False else h.replace('<main>', '<main data-start=\"existing\">').replace('<script>'+txt('app.js')[:12],'<script>document.body.setAttribute(\"data-existing\",\"\");'+txt('app.js')[:12])","""existingPage=h.replace('</main>', '</main><script>document.body.setAttribute("data-existing","");</script>',1)"""))
change('switch.js',("$('hallViews').hidden=!idx;", "$('tvView').hidden=!!idx;$('hallViews').hidden=!idx;"))
change('gallery.js',("id('prevShot').onclick=", "id('tvView').onclick=()=>{id('gallery').click();show(1)};\nid('prevShot').onclick="))

