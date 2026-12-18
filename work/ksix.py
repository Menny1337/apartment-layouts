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
