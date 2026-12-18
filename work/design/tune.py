from pathlib import Path
def sub(n,a,b):
 p=Path(n);s=p.read_text();assert a in s,a;p.write_text(s.replace(a,b))
sub('design.py','B(x,y,.71,w-.20,.86,.044,wal,.017)','B(x,y,.71,w,.86,.044,wal,.021)')
sub('design.py','  B(x+i*(w/2-.05),y,.71,.10,.66,.044,wal,.012)\n  for j in [-1,1]:C(x+i*(w/2-.1),y+j*.33,.71,.2,.20,.044,wal)','')
sub('design.py',"for q in at('Washing machine'):", """b=at('Washing machine')
del b[7:]
for q in b:
 if q[6]=='fbfaf6':q[6]='414142'
 if q[6]=='dbdddc':q[6]='242424'
B(2.774,-2.416,.755,.16,.018,.049,'16191c',.004)
B(2.526,-2.416,.773,.13,.021,.009,brass,.003)
E(2.644,-2.411,.745,.065,.04,.065,'737577')
for q in at('Washing machine'):""")
sub('design.py',"group('Office print')","""b=at('Computer desk')
C(1.949,-.473,.833,.157,.157,.018,brass)
C(1.949,-.473,.85,.017,.017,.31,ink)
E(1.949,-.473,1.12,.191,.191,.106,brass)
E(1.949,-.473,1.116,.146,.146,.03,glow)
group('Office print')""")
sub('design.py',"group('Headboard wall')","""group('Linen blind')
for i in range(6):B(2.63,5.743,1.242+.132*i,1.074,.051,.148,'b7aa94',.015)
B(2.63,5.707,2.021,1.161,.086,.054,wal,.008)
for y in [3.503,4.735]:
 for j in range(6):C(3.803+.035*(-1)**j,y+.03*(j-2.5),.073,.066,.062,2.024,'a69581')
B(3.803,4.122,2.088,.037,1.488,.031,ink)
group('Headboard wall')""")
sub('design.py',"if side=='x':args=", """if opt==0: u=-u
  if side=='x':args=""")
sub('design.py'," block(.55,.17,", """ if opt==1:
  block(.394,.302,.475,.565,.005,'3e4038',.026,True)
  block(.653,.196,.486,.215,.005,'d2ae81',.028,True)
  block(.647,.541,.206,.264,.005,'c27148',.033,True)
  block(.45,.17,.063,.6,.003,'e5dac3',.041)
  for i in range(6):block(.538+.029*i,.285,.005,.226,.001,ink,.042)
  return
 block(.55,.17,""")
sub('design.py',"group('Linen blind')","""group('Linen blind')""")
sub('interior.py',"if c in ('794931','513425','986641'):t='wood'","if c in ('794931','513425','986641'):t='wood';c={'794931':'674534','513425':'442f25','986641':'85634d'}[c]")
sub('interior.py',"if c=='cab69a':t='wall'","if c=='cab69a':t='wall'\n  if name=='Linen blind':t='cloth'")
sub('interior.py',"((.48,-2.591,1.389),(2.524,-.60,1.389),17", "((.78,-2.41,1.389),(2.51,-.60,1.389),16")
sub('interior.py',"(.74,6.68,2.45", """(1.95,-.47,1.082,1.94,-.519,.86,4,.14,.12),
 (1.83,-1.57,2.54,2.19,-2.71,.93,31,.76,.57),
 (1.83,-1.57,2.54,2.35,-.25,.96,32,.76,.57),
 (.74,6.68,2.45""")
sub('interior.py',"(-.425,3.14,1.37),(-2.56,1.27,1.37),19","(-.35,3.18,1.41),(-2.56,1.27,1.41),20")
sub('interior.py',"((-.55,2.25,1.36),(-2.83,4.63,1.36),18","((-.68,2.01,1.37),(-2.68,4.74,1.37),19")
sub('interior.py',"((-.1" + "0" + "2,0", "((-.102,0") if False else None

