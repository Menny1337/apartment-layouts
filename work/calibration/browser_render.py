"""Produce only the embedded Original gallery views, in a separate directory."""
from pathlib import Path
code=Path('rendernew.py').read_text().replace("measured.json","../options/original.json")
code=code.replace("os.path.abspath(shot+","os.path.abspath('browser/'+shot+")
code=code.replace("s=open('detail.py').read()", """s=open('detail.py').read().replace(',(KR+.14,(KCUT+K-.31)/2,K-.37-KCUT,.34)','')""")
code=code.replace('exec(s)',"""s=s.replace('  nd=n.new', '''  if sw=='floor':
   coord=n.new('ShaderNodeNewGeometry').outputs['Position']
   img.projection='BOX';img.projection_blend=0;img.extension='MIRROR'
  nd=n.new''')
s=s.replace('  l(nd.outputs[0],img.inputs[0])', '''  if sw=='floor':
   nd.inputs['Scale'].default_value=(1/.60,1/.60,1/.60)
   nd.inputs['Location'].default_value=(0,-.38/.60,0)
  l(nd.outputs[0],img.inputs[0])''')
s=s.replace('int((x+y)*100)%4', "['968879','96897a','978b7b','918576'].index(c)").replace('r=.0007','r=.00004')
s=s.replace("box(0,0,2.60,10,16,.09,'f9f8f3','wall')","for a,b,u,v,_ in data['floors']:box((a+u)/2,(b+v)/2,2.60,u-a,v-b,.09,'f9f8f3','wall',0)")
exec(s)""",1)
exec(code)

