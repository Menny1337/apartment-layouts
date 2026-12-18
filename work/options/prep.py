from pathlib import Path
s=Path('shots2.py').read_text().replace("if 'Six' in sys.argv:", "if 'Six' in sys.argv:")
s=s.replace("exec(s.replace('geo.json',os.getenv('SCHEME','office')+'.json'))", """if 'Make' in sys.argv:
 s=s.replace("for name,layer,boxes in data['parts']:","for name,layer,boxes in [a for a in data['parts'] if a[0] not in ('Wall worktable','Exercise mat','Studio stool')]+data['workmode'][0]:")
exec(s.replace('geo.json','studio.json'))""")
s=s.replace("617475','535945","617475','915939").replace("c=='897c6c'", "c in ('897c6c','50564e')").replace("if name=='Linen blind'", "if c in ('566355','63705f'):t='cloth'\n  if name=='Linen blind'")
s=s.replace('4.16+dy,.453','4.04+dy*.89,.453').replace("(-.88,'5c6552'),(-.53,'a85837'),(.77,'656154'),(.41,'bd9369')","(-.88,'c3ad8f'),(-.53,'ae6644'),(.77,'a99783'),(.41,'d5bf95')")
s=s.replace('light((-3.62,4.16+i*1.015,1.512),(-3.81,4.16+i*1.015,1.51),4.5,.24,(1,.59,.28),.49)','pass')
s=s.replace('1.95,-.47,1.082,1.94,-.519,.86,4,.14,.12','-3.47,5.60,1.06,-3.47,5.60,.88,3,.14,.12')
s=s.replace('(2.59,-.391,1.586,2.57,-.168,.91,10,1.61,.06)','(3.25,-.365,1.654,3.26,-.25,.92,10,.84,.06)')
s=s.replace("ob=scene.camera;positions={","""ob=scene.camera;positions={
'Desk':((-1.145,4.999,1.385),(-3.21,6.174,1.385),21,-.076),
'Fitness':((2.181,-2.294,1.36),(2.05,-.201,1.36),14.3,-.100),
'Make':((2.181,-2.294,1.36),(2.05,-.201,1.36),14.3,-.100),
'Studio':((3.68,-.887,1.441),(1.726,-2.008,1.441),15,-.081),
'Corner':((.45,-.628,1.377),(2.31,-2.435,1.377),16,-.098),
'Activity':((.681,-2.424,1.418),(2.674,-.64,1.418),16,-.109),
""")
Path('studio.py').write_text(s)

