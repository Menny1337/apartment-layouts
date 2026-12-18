from base64 import b64encode
import json
shots=[
 ('Living','Living room','The 3.60 m window, computer desk and TV wall.'),
 ('Kitchen','Kitchen · Sink and hob','The 91 cm worktop and the 60 cm dishwasher beneath the open shelves.'),
 ('Tower','Kitchen · Oven and fridge','The microwave recess and the two different cabinet heights above the appliances.'),
 ('Island','Kitchen · Peninsula','The 1.11 m peninsula stands 20 cm above the window counter.'),
 ('Study','Room 2','The 3.60 m fitted wardrobe has a 50 cm return at the right end.'),
 ('Bedroom','Bedroom','The 50 cm mirror angles toward the window. Its angle is estimated at 37°.')]
if all(Path(k+'1440.jpg').exists() for k,*_ in shots):
 dest=Path('../outputs/Interiors');dest.mkdir(exist_ok=True)
 entries=[]
 for k,name,caption in shots:
  payload=Path(k+'1440.jpg').read_bytes()
  (dest/(k+'.jpg')).write_bytes(payload)
  entries.append([name,caption,'data:image/jpeg;base64,'+b64encode(payload).decode()])
 markup=Path('gallery.html').read_text().replace('/*DATA*/',json.dumps(entries))
 page=Path('site.html').read_text().replace('<div class="tools">','<div class="tools"><button class="primary" id="gallery">Interior views</button>').replace('</html>',markup+'</html>')
 save('site.html',page)
