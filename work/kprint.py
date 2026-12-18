page=5
text(14,15,'APARTMENT     /     EXISTING CONDITIONS',9,'B',accent)
text(283,15,'A–05     /     12 DEC 2026',9,'B',mid,'right')
text(14,31,'Kitchen cabinetry',28,'S')
text(283,30,'ELEVATIONS     /     1:20 ON A3     /     CM',9,'B',accent,'right')
line(14,38,283,38,ink,.45)
def caption(y,title,detail):
 text(14,y,title,14,'B')
 text(283,y,detail,9,'B',mid,'right')
def projection(zones,axis,x0,bottom,width,dx):
 names=sum((data['kitchen']['groups'][z] for z in zones),[])
 def rp(a,b,w,h,col,stroke='908e85',t=.10):
  rect(x0+a*50,bottom-(b+h)*50,w*50,h*50,col,stroke,t)
 rect(x0,bottom-130,width*50,130,'f4f2ed')
 shapes=[]
 for name,layer,boxes in data['parts']:
  if name not in names:continue
  for x,y,z,w,d,h,col,r,kind,ang in boxes:
   if axis==2:
    pos=K-y
    length=d
    depth=-x+w/2
    if name=='Kitchen splashback':continue
   elif axis==0:
    if name=='Kitchen splashback' and (x<KX+.02 or y>KY+.035):continue
    pos=KE-x
    length=abs(w*math.cos(ang))+abs(d*math.sin(ang))
    depth=y+d/2
   else:
    if name=='Kitchen splashback' and x>KX+.02:continue
    if name in ['Wide base door','Narrow base door','Three hob drawers','Stainless sink 1','Stainless sink 2','Five burner hob','Graphite dishwasher']:continue
    pos=y-KY
    length=d
    depth=x+w/2
    if name=='Kitchen counter':depth=KX+.04
   if pos<-.01 or pos>width+.01:continue
   a=max(0,pos-length/2);b=min(width,pos+length/2)
   if b-a<.0009:continue
   shapes.append((depth,a,z,b-a,h,col,name))
 for dp,a,z,w,h,col,n in sorted(shapes,key=lambda e:e[0]):
  rp(a,z,w,h,col,'cecabf' if 'splashback' in n else '7e807d',.065 if 'splashback' in n else .107)
 line(x0-1,bottom,x0+width*50+1,bottom,ink,.39)
 line(x0,bottom-130,x0+width*50,bottom-130,mid,.19)
 def chain(lengths,y,labels):
  p=x0
  for v,l in zip(lengths,labels):
   q=p+v*50
   measure(p,y,q,y,('%g'%(round(v*100,1))))
   text((p+q)*.5,y+6.7,l,7.6,'B',mid,'center')
   p=q
 return chain
caption(51,'01    Window to oven wall','Fronts shown from the centre of the kitchen')
x0=148.5-25*KW
chain=projection(['bases','uppers','window','corner'],0,x0,193,KW,0)
for aa,bb,ww in [(u4,u3,'70'),(u3,u2,'80'),(u2,u1,'38')]:
 measure(x0+(KE-aa)*50,71,x0+(KE-bb)*50,71,ww)
for xx in [u4,u3,u2,u1]:
 line(x0+(KE-xx)*50,72.5,x0+(KE-xx)*50,193-U1*50-.3,mid,.15)
chain(bays,201,['Return','Base','Base','3 drawers','Dishwasher','Sink','Sink','Return'])
measure(x0-7,193-KH*50,x0-7,193,'91')
measure(x0+KW*50+7,193-U1*50,x0+KW*50+7,193-U0*50,'78')
text(148.5,217,f'Modelled full span   ≈   {KW*100:.0f} cm',9,'B',ink,'center')
line(14,223,283,223,faint,.3)
caption(235,'02    Oven and fridge','')
chain=projection(['bases','corner','tower'],1,20,372,FR1-KY,0)
for i in range(2):
 xx=20+UD*50+i*20
 measure(xx,250,xx+20,250,'40')
chain([MD,OV0-KT,OVW,FR1-FR0],380,['Corner','Base','Oven','Fridge bay'])
measure(13,372-2.34*50,13,372,'234')
def kr(y,n,v):
 text(173,y,n,9,'A',mid);text(283,y,v,9,'B',ink,'right');line(173,y+2.5,283,y+2.5,faint,.16)
text(173,235,'03    Worktop measurements',14,'B')
for i,(a,b) in enumerate([('Main counter depth','65.5–66 cm'),('Oven corner depth','64 cm'),('Window return width × length','65 × 121 cm')]):kr(248+9*i,a,b)
text(173,283,'How the measurements fit',11,'B',accent)
para(173,292,['The tape passes the sink divider near 348 cm and ends at 357 cm.',f'The model allows {100*SINK/2:.0f} cm from that divider to the corner and {KC*100:.0f} cm',f'for the return. This gives an estimated wall span of {KW*100:.0f} cm.'],9,mid,5.3)
text(173,321,'Cabinet layout',11,'B',accent)
para(173,330,['Open shelves sit above the dishwasher. Two horizontal fronts','cover the cabinet over the double sink. The paired corner doors','meet the oven tower, which has two drawers, a microwave niche','and an upper cabinet. The fridge has a separate overhead door.'],9,mid,5.2)
para(173,363,['The 91 cm worktop, 78 cm uppers, 60 cm dishwasher and 60 cm','oven are measured. See sheet 6 for the peninsula, appliance','openings and a guide to which dimensions are estimated.'],8.8,mid,5)
line(14,396,283,396,faint,.32);text(14,404,'IMG_7198–7203.HEIC     /     IMG_7204.MOV     /     IMG_7206.MOV',8,'B',mid);text(283,404,'STUDY 05     /     5 OF 6',8,'B',mid,'right')
pdf.showPage()
page=6
text(14,15,'APARTMENT     /     EXISTING CONDITIONS',9,'B',accent)
text(283,15,'A–06     /     12 DEC 2026',9,'B',mid,'right')
text(14,31,'Kitchen heights & openings',26,'S')
text(283,30,'1:20 ON A3     /     CM',9,'B',accent,'right')
line(14,38,283,38,ink,.45)
caption(51,'01    Peninsula and window return','Looking toward the laundry windows')
q=26;bot=193
projection(['island','window'],2,q,bot,3.04,0)
xx=q+1.17*50;xu=q+(K-KCUT)*50
measure(q-7,bot-PH*50,q-7,bot,'111')
measure(q+159,bot-KH*50,q+159,bot,'91')
measure((xx+xu)/2,bot-PH*50,(xx+xu)/2,bot-KH*50,'20')
for h in [KH,PH]:
 line(xx,bot-h*50,(xx+xu)/2-2,bot-h*50,accent,.18)
 line((xx+xu)/2+2,bot-h*50,xu,bot-h*50,accent,.18)
for a,b,l in [(q,xx,'Peninsula'),(xu,q+152,'Window return')]:
 text((a+b)/2,201,l,9,'B',mid,'center')
side(66,'Measured heights')
for i,(n,v) in enumerate([('Peninsula','111 cm'),('Main worktop','91 cm'),('Difference','20 cm'),('Wall cabinets','78 cm')]):row(77+i*10,n,v,i==2)
para(216,124,['The peninsula has two doors and a','counter that extends beyond the base.','Its height was measured separately','from the main worktop.','','The gap between the counters, the','overhang, the shelves and the lights','are shown at their estimated positions.'],8.8,mid,4.75)
line(14,211,283,211,faint,.3)
caption(224,'02    Oven tower and fridge','Measured cabinet dimensions')
q=44;bot=364
# Show a section of the same elevation centred on the two tall units.
pdf.saveState()
clip=pdf.beginPath();clip.rect((q-.2)*mm,(420-bot-.3)*mm,((FR1-OV0)*50+.4)*mm,131*mm);pdf.clipPath(clip,stroke=0,fill=0)
projection(['tower'],1,q-50*(OV0-KY),bot,FR1-KY,0)
pdf.restoreState()
right=q+(FR1-OV0)*50
for x,lo,hi,t in [(q-8,OT,TH,'49'),(q-8,NBottom,NTop,'≈ 50'),(right+8,FT,TH,'38')]:
 measure(x,bot-hi*50,x,bot-lo*50,t)
 for h in [hi,lo]:line(x,bot-h*50,q if x<q else right,bot-h*50,mid,.15)
measure(q,371,q+OVW*50,371,'60')
text(q+15,378,'Oven width',8,'B',mid,'center')
text((q+30+right)/2,378,'Fridge bay',8,'B',mid,'center')
text(148,242,'Measurements from the walkthrough',11,'B')
for i,(ts,desc,val) in enumerate([
 ('00:06–00:25','Upper height and paired door widths','78 high · 40 each'),
 ('00:28–00:49','Narrow door, wide unit and open shelves','38 · 79–80 · 70'),
 ('01:01–01:10','Main worktop and peninsula heights','91 · 111'),
 ('01:16–01:26','Dishwasher and oven widths','60 each'),
 ('01:29–01:44','Microwave recess depth and clear height','≈ 60 · ≈ 50'),
 ('01:38–01:52','Doors above oven and fridge, heights','49 · 38')]):
 y=254+i*10
 text(148,y,ts,8,'B',mid)
 text(170,y,desc,8.5)
 text(283,y,val,8.5,'B',ink,'right')
 line(148,y+3,283,y+3,faint,.16)
text(148,323,'Planning assumptions',11,'B',accent)
para(148,333,['The microwave tape runs from the rear panel to the front lip. Its 60 cm reading','sets the shelf depth. The model uses the measured 60 cm oven width for the','tower, with side panels reducing the clear width of the recess.','','The full 457 cm run, remaining base widths, fridge clearance, cabinet mounting','heights and 234 cm tower height are estimates. Verify the complete openings','and appliance clearances before ordering or fabricating cabinetry.'],9,mid,5.15)
line(14,396,283,396,faint,.32);text(14,404,'IMG_7206.MOV     /     00:00–01:58',8,'B',mid);text(283,404,'STUDY 05     /     6 OF 6',8,'B',mid,'right')
pdf.showPage()
