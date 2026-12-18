page=7
text(14,15,'APARTMENT     /     EXISTING CONDITIONS',9,'B',accent)
text(283,15,'A–07     /     12 DEC 2026',9,'B',mid,'right')
text(14,31,'Living room  /  TV wall',26,'S')
text(283,30,'1:25 ON A3     /     CM',9,'B',accent,'right')
line(14,38,283,38,ink,.45)
caption(51,'01    Front elevation','Window on the left, hallway on the right')
X=27;Y=198
def Xc(y):return X+40*(L-y)
def Zc(z):return Y-40*z
def wallitem(name,color,outline=mid):
 for x,y,z,w,d,h,c,r,t,a in sorted(next(f[2] for f in data['parts'] if f[0]==name),reverse=True):
  if name=='Media console' and z>.51:continue
  if name=='Record cabinet' and (z>.535 or min(d,h)<.009):continue
  if name=='TV AC' and x>-.024:continue
  if min(d,h)<.003:continue
  col=color
  if name=='75 inch TV' and c=='243449':col='3c5355'
  if name=='Record cabinet':col='ad7953' if z==.51 else '364345'
  if name=='Media console' and z>.49:col='b5a99b'
  rect(Xc(y+d/2),Zc(z+h),d*40,h*40,col,outline,.12)
rect(X,Zc(2.60),6.06*40,104,'f8f7f4',mid,.21)
rect(X,Zc(.073),6.06*40,.073*40,'aaa098')
for j in range(11):line(X+(.58+j*.60)*40,Y-2.9,X+(.58+j*.6)*40,Y,white,.16)
line(Xc(5.12),Zc(2.6),Xc(5.12),Y,'c9c3ba',.25)
wallitem('Record cabinet','465757','536462')
for yi in [5.26,6.46]:rect(Xc(yi+.092),Zc(.824),.184*40,.29*40,'253332')
wallitem('TV AC',white);wallitem('Media console',white);wallitem('75 inch TV','202d2d',ink)
text(Xc(3.82),Zc(1.194)+1,'75 in    /    16:9',11,'B',white,'center')
for y in [.9,2.62,5.02,L]:
 line(Xc(y),77,Xc(y),Zc(2.6)-2,grey,.17)
for a,b,val in [(L,5.02,'194'),(5.02,2.62,'240'),(2.62,.9,'172')]:
 measure(Xc(a),77,Xc(b),77,val)
measure(X,65,Xc(.9),65,'606')
measure(X-6,Zc(2.60),X-6,Y,'260')
line(X,Y,Xc(.9),Y,ink,.4)
for y in [5.02,2.62]:
 line(Xc(y),Zc(.51),Xc(y),Y+3,accent,.17)
line(Xc(5.02),Y+3,Xc(2.62),Y+3,accent,.28)
text(X,Y+10,'Window wall',9,'B',ink)
text(Xc(3.82),Y+10,'Four 60 cm cabinet fronts',9,'B',accent,'center')
text(Xc(.9),Y+10,'Hall opening',9,'B',ink,'right')
line(14,220,283,220,faint,.32)
caption(234,'02    Measurements and photo estimates','')
for i,(tx,rows) in enumerate([('Measured or supplied',[
 ('Hall opening to cabinet','172 cm'),('Cabinet length','240 cm'),('Cabinet to window wall','194 cm'),('Total wall run','606 cm'),('Tile module / final row','60 / ≈58 cm'),('Screen diagonal','75 in')]),
 ('Calculated or inferred',[
 ('Active picture at 16:9','166.0 × 93.4 cm'),('TV centre above the floor','≈120 cm'),('Lower edge of casing','≈73 cm'),('Cabinet top above floor','≈51 cm'),('AC centre from hall edge','≈143 cm'),('AC casing width','≈105 cm')])]):
 xp=14+i*141
 text(xp,249,tx,11,'B',accent)
 for j,(key,val) in enumerate(rows):
  pos=261+10*j;text(xp,pos,key,9.5,'A',mid);text(xp+128,pos,val,9.5,'B',ink,'right');line(xp,pos+3,xp+128,pos+3,faint,.18)
text(14,333,'How the room length was revised',13,'B',ink)
para(14,344,['The three wall measurements total 6.06 m. Including the modelled 90 cm passage and the existing 2 cm offset gives 6.94 m for the living room.',
 'The window-to-kitchen span is now estimated at 13.24 m. The kitchen and entry lengths have not been measured again.',
 'The tile joints continue on a 60 cm grid. The last row is about 58 cm deep at the window. The drawing omits cables, plants and loose accessories.'],9,mid,6)
rect(14,369,269,16,'f1f4ef',r=1)
text(19,379,'Confirm bracket locations, wall returns and cabinet clearances on site before installation.',10,'B',ink)
line(14,396,283,396,faint,.32);text(14,404,'IMG_7212–7216.HEIC    /    RESIDENT MEASUREMENTS',8,'B',mid);text(283,404,'STUDY 07     /     7 OF 7',8,'B',mid,'right')
pdf.showPage()

