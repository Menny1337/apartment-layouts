s='from params import *\n'+open('original/draw.py').read()
def edit(a,b,t):
 global s
 i=s.index(a);j=s.index(b,i+1);s=s[:i]+t+'\n'+s[j:]
s=s.replace("('A-CHECK',1)","('A-AREAS',5),('A-BOUNDARY',9)").replace("ink='173838'","""doc.layers.get('A-BOUNDARY').off()
for n,coords in data['boundaries'].items():
 ms.add_lwpolyline([(round(x*1000,3),round(y*1000,3)) for x,y in coords[:-1]],close=True,dxfattribs={'layer':'A-BOUNDARY'})
def fmt(a):return f'{a+.000000001:.2f}'
ms.add_text(f"Estimated inside floor area    {data['total']:.1f} m²    incl. {fmt(data['reveals'])} m² internal thresholds",height=132,dxfattribs={'layer':'A-AREAS'}).set_placement((0,-7550),align=TextEntityAlignment.MIDDLE_CENTER)
ink='173838'""")
s=s.replace("for b in [-6.15,-5.925]", "for b in [y-.105,y+.120]").replace("(-2.28,-3.04,.9","(-2.28,K+.28,.9").replace("-2.59","(K+.73)")
s=s.replace("(-1.72,1.23)","(-1.71,.95)").replace("(-.40,-4.50)","(-.40,K-1.18)").replace("(2.69,-4.82)","(2.69,K-1.50)").replace("(1.96,-1.52)","(.12+RW/2,-.12-.51*RD)").replace("(.99,6.30)","(.12+.5*CW,5.76+CD*.43)").replace("(.92,3.75)","(.945,3.75)").replace("(1.39,1.91)","(1.39,1.94)")
s=s.replace("  if page==2 and i!=5:label", """  if page==1:
   area=fmt(data['areas'][i])+' m²'
   if i not in (5,9,8): label(a,b-.245,area,7.6,mid,'A')
   ms.add_text(area,height=87,dxfattribs={'layer':'A-AREAS'}).set_placement(dpt(a,b-.18),align=TextEntityAlignment.MIDDLE_CENTER)
  if page==2 and i!=5:label""")
edit("  for axis,k,a,b,start,end in","   dim(axis,k,a", """  for axis,k,a,b,start,end in [('x',L+.47,-LW,0,L,L),('x',B+.57,.12,C,B,B),('y',-LW-.55,.02,L,-LW,-LW),('y',-3.52,K,.02,-2.28,-2.28),('y',-3.52,K-3.04,K,-2.28,-2.28),('x',K-3.67,-2.28,2.12,K-3.04,K-3.04),('x',K-3.67,2.12,3.34,K-2.15,K-2.15),('y',5.14,2.45,5.65,3.75,3.75),('y',5.14,0,2.33,4.48,4.48),('y',5.14,Y,-.12,R,R),('x',K-.48,.12,R,Y,Y),('y',C+.53,5.76,B,C,C),('x', -1.68,-2.28,0,-1.85,-1.85),('y',4.07,K-2.15,K,3.34,3.34)]:""")
s=s.replace("label(-1.91,-2.72","label(-1.91,K+.60").replace("(.8,5.46,'0.76')","(sum(cldoor)/2,5.46,f'{cldoor[1]-cldoor[0]:.2f}')").replace("(.57,2.18","(.57,2.69")
edit("  side(54,'Room sizes')","  side(207,'Drawing key')","""  side(54,'Floor areas')
  text(216,66,'Space',8,'B',mid);text(263,66,'Spans (m)',8,'B',mid,'right');text(283,66,'m²',8,'B',mid,'right')
  for i,(n,x,y,w,d) in enumerate(data['rooms']):
   pos=74+i*7.6
   text(216,pos,n,8.8);text(263,pos,f'{w:.2f} × {d:.2f}',8.45,'A',mid,'right')
   text(283,pos,fmt(data['areas'][i]),8.8,'B',ink,'right');line(216,pos+2.45,283,pos+2.45,faint,.19)
  row(150,'Interior thresholds',fmt(data['reveals']))
  rect(214.6,155.5,69.7,11.2,'e5efeb',r=1.4)
  text(216,163,'Estimated interior',10,'B');text(283,163,f"{data['total']:.1f} m²",12,'B',ink,'right')
  para(216,174,['Areas include fitted storage and exclude','walls. The bathroom wraps around the','separate WC. Spans are maximums.','The total uses unrounded floor areas.'],8.65,mid,4.75)""")
s=s.replace('STUDY 01','STUDY 02').replace("('Room 2','01:56')","('Room 2','02:02')").replace("('Bedroom and closet','03:10')","('Bedroom and closet','03:10 / 03:33')")
s=s.replace("['Measure each wall, both diagonals,','and the closet depth. Check the WC','width and the bathroom recess.']","['Check the wardrobe return, the wall','projection, shelf depths and closet','opening. Check the WC and recess.']")
open('draw.py','w').write(s)

s=s.replace(' OF 2',' OF 3').replace("pdf.save()",open('details.py').read()+'\npdf.save()')
open('draw.py','w').write(s)
