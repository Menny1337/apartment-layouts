from pathlib import Path
p=Path('rendernew.py')
s=p.read_text().replace('2.784+.027','1.789+.027').replace("(-1.465,5.40,1.35),(-3.50,5.995,1.35),22,-.126","(-1.515,5.315,1.415),(-3.512,5.995,1.415),21.5,-.186").replace("(-2.687,3.295,1.32),(0,3.61,1.32),18.7,-.039","(-2.752,3.45,1.27),(0,3.715,1.27),17.2,-.019").replace("'TV':((","'Dryer':((2.339,-4.91,1.32),(2.622,-3.24,1.32),14,-.18),\n 'TV':((")
s=s.replace('for lamp in scene.objects:',"""for i in range(5):
 xx=-.06+.018*i
 path([(xx,1.789,2.176),(xx,1.794,2.124),(xx,1.791,2.07)],.0028,'454334')
# The camera catches both the cooking corner and the open end of the counter
for i in range(4):
 x=-1.741+i*.04
 box(x,-3.282,1.684,.038,.076,.246-i*.017,'af966e','base',.004)
for i in range(3):
 path([(-3.56,5.382,.25),(-3.57,5.361,.17),(-3.53,5.59,.036),(-3.52,5.635,.025),(-3.48,5.99,.025+i*.004)],.003,'232326')
for lamp in scene.objects:""")
p.write_text(s)
