exec(open('modelsets.py').read().split('def correct')[0])
def disc(x,y,z,depth,diam,col):
 B(x,y,z-diam/2,depth,diam,diam,col,0,0,'disc')
for k in ['studio','office']:
 d=read(k)
 remove('Entry finish','Floating shoe cabinet','Entry mirror','Entry objects','Entry slats','Entry bench','Entry lighting','Hall prints','Hall finish','Hall lighting','Hall runner rug')
 studio=k=='studio'
 paint='696f5f' if studio else '897c6c'
 fabric='cdc1b0' if studio else '767566'
 group('Entry finish')
 B(-.002,-1.621,.076,.004,3.234,2.523,paint)
 y=-2.205
 item('Floating shoe cabinet',-.157,y,.314,1.28,wal,'cabinet',True)
 B(-.137,y,.168,.266,1.264,.647,darkwood,.005)
 for dy in [-.315,.315]:
  for z in [.173,.494]:
   B(-.281,y+dy,z,.022,.624,.314,wal,.003)
   B(-.301,y+dy,z+.273,.018,.152,.009,brass,.003)
 B(-.159,y,.815,.31,1.28,.026,'d9cbb6',.004)
 B(-.232,y,.161,.015,1.168,.007,glow)
 group('Entry mirror')
 disc(-.015,y,1.545,.018,.997,darkwood)
 disc(-.026,y,1.545,.012,.998,brass)
 disc(-.033,y,1.545,.003,.974,'abc1c7')
 group('Entry objects')
 C(-.182,-2.025,.841,.185,.185,.012,ink)
 E(-.182,-2.025,.852,.219,.219,.024,brass)
 E(-.182,-2.025,.865,.197,.197,.014,darkwood)
 E(-.165,-2.662,.841,.196,.196,.238,bone)
 C(-.165,-2.662,1.027,.077,.077,.081,bone)
 C(-.165,-2.662,1.107,.059,.059,.002,darkwood)
 for i in range(3):
  a=i*2.094;xx=-.165+.022*cos(a);yy=-2.662+.022*sin(a)
  C(xx,yy,1.107,.004,.004,.216+.066*i,darkwood)
  for t in range(5):
   u=a+t*2.41
   E(xx+.044*cos(u),yy+.044*sin(u),1.185+.032*t+.066*i,.096,.032,.022,moss,u)
 u=-1.064
 group('Entry slats')
 B(-.012,u,.087,.015,.98,2.51,darkwood)
 for i in range(28):B(-.029,u-.4725+.035*i,.093,.021,.023,2.499,wal,.003)
 for dy in [-.298,0,.298]:
  B(-.071,u+dy,1.57,.066,.016,.016,brass,.004)
  disc(-.109,u+dy,1.578,.014,.052,brass)
 item('Entry bench',-.214,u,.346,.98,wal,'cabinet',True)
 for z in [.132,.376]:B(-.214,u,z,.346,.98,.032,wal,.004)
 for dy in [-.476,.476]:B(-.214,u+dy,.164,.346,.028,.212,wal,.002)
 B(-.056,u,.164,.028,.924,.212,darkwood)
 B(-.214,u,.409,.344,.966,.066,fabric,.031)
 B(-.306,u,.126,.014,.907,.006,glow)
 group('Entry lighting','Ceilings')
 B(-.572,-1.71,2.58,.049,2.28,.02,ink)
 for yy in [-2.529,-1.827,-1.013]:
  C(-.572,yy,2.508,.081,.081,.075,ink)
  C(-.572,yy,2.506,.068,.068,.004,glow)
 group('Hall finish')
 B(.121,1.75,.076,.002,1.699,2.023,paint)
 B(.128,1.082,1.056,.012,.089,.089,'eeeade',.005)
 B(.136,1.082,1.072,.005,.055,.057,'fbfaf6')
 for lo,hi in [(.024,.65),(1.37,1.85),(2.576,2.6)]:
  B(.999,(lo+hi)/2,.076,.002,hi-lo,2.023,'c8beab')
 # A linked pair of prints, each less than 18 mm proud of the wall
 group('Hall prints')
 for i,Y in enumerate([1.544,2.128]):
  B(.13,Y,.782,.016,.528,.875,darkwood,.002)
  B(.1382,Y,.792,.001,.508,.855,brass)
  B(.139,Y,.796,.0008,.5,.847,bone)
  B(.1397,Y,.854,.0005,.398,.733,'c9b599' if not i else 'dad0b8')
  accent='ac5434' if studio else 'ad744e'
  if not i:
   disc(.1403,Y-.059,1.423,.00055,.172,accent)
   disc(.1409,Y,1.157,.0005,.358,'817960')
   B(.1414,Y,.871,.00045,.358,.287,'817960')
   disc(.1419,Y+.057,1.046,.0004,.244,'303b34')
   B(.1424,Y+.057,.871,.0004,.244,.176,'303b34')
  else:
   disc(.1403,Y+.04,1.385,.0005,.278,'464e42')
   B(.1408,Y+.04,.884,.0004,.278,.502,'464e42')
   disc(.1413,Y-.048,1.095,.00045,.262,accent)
   B(.1418,Y-.048,.871,.0004,.262,.225,accent)
   for j in range(5):B(.1424,Y+.108+.012*j,.874,.0004,.004,.445,bone)
 group('Hall lighting','Ceilings')
 B(.34,1.3,2.092,.041,2.23,.008,ink)
 B(.34,1.3,2.09,.023,2.196,.003,glow)
 item('Hall runner rug',.56,1.3,.56,2.06,'93806a','rug')
 B(.56,1.30,.003,.56,2.06,.005,'93806a',.002)
 for side in [-1,1]:
  for dx in [.225,.244]:B(.56+side*dx,1.30,.008,.006,2.06,.0008,bone)
  for dist,sz,col in [(.84,.014,bone),(.91,.054,shade),(.963,.009,bone),(.997,.006,shade)]:
   B(.56,1.3+side*dist,.009,.56,sz,.0008,col)
 write(k)
