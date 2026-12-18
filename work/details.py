# Print details from the same floor boundaries and furniture footprints
page=3
text(14,15,'APARTMENT     /     EXISTING CONDITIONS',9,'B',accent)
text(283,15,'A–03     /     12 DEC 2026',9,'B',mid,'right')
text(14,31,'Room 2 & bedroom closet',28,'S')
text(283,30,'STORAGE DETAILS     •     METRES',9,'B',accent,'right')
line(14,38,283,38,ink,.45)
def detail(i,title,top0,centerY,scale,selection):
 name,xc,yc,w,h=data['rooms'][i];k=1000/scale
 text(14,top0,title,15,'B');text(196,top0,'1:'+str(scale),10,'B',mid,'right')
 x0=101-w*k/2;y0=centerY-h*k/2
 def M(x,y):return (x0+(x-(xc-w/2))*k,y0+(yc+h/2-y)*k)
 def D(x,y,u,v,display=None):
  vertical=abs(x-u)<.01
  line(x,y,u,v,mid,.22)
  for a,b in [(x,y),(u,v)]:line(a-1.2,b+1.2,a+1.2,b-1.2,mid,.26)
  a,b=(x+u)*.5,(y+v)*.5
  rect(a-(2.35 if vertical else 5.1),b-(5.1 if vertical else 2.35),4.7 if vertical else 10.2,10.2 if vertical else 4.7,white)
  text(a+(1 if vertical else 0),b+(0 if vertical else 1.05),display or f'{math.hypot(u-x,v-y)/k:.2f}',9,'B',ink,'center',90 if vertical else 0)
 right=x0+w*k;bottom=y0+h*k
 rect(x0-3,y0-3,w*k+6,h*k+6,ink);rect(x0,y0,w*k,h*k,'fbfaf7')
 for n,x,y,ww,dd,*_ in data['furn']:
  if n not in selection:continue
  a,b=M(x-ww*.5,y+dd*.5)
  rect(a,b,ww*k,dd*k,'dbe9e3',mid,.22)
  if n=='Room 2 wardrobe':
   for j in range(1,6):line(a+ww*k*j/6,b,a+ww*k*j/6,b+dd*k,grey,.16)
 if i==4:
  a,b=M(.21,-.12)
  rect(a,b-3.1,.70*k,3.3,white)
  pdf.setStrokeColor(pen(mid));pdf.setLineWidth(.2*mm)
  pdf.arc((a-.7*k)*mm,(420-b-.7*k)*mm,(a+.7*k)*mm,(420-b+.7*k)*mm,270,90)
  line(a,b,a,b+.70*k,mid,.55)
  xx,yy=M(.12,Y+DW+1.34);rect(xx,yy,.115*k,.65*k,ink)
  xx,yy=M(R,winmid+.46);rect(xx,yy,3,.92*k,pale,mid,.2);line(xx+1.5,yy,xx+1.5,yy+.92*k,mid,.16)
  D(right+8,yy,right+8,yy+.92*k)
  D(right-13,y0,right-13,bottom-DW*k)
  D(right-13,bottom-DW*k,right-13,bottom)
  D(x0+DW*k+.01*k,bottom-(DW+.29)*k,right,bottom-(DW+.29)*k)
  D(a,b-7,a+.70*k,b-7)
  text(x0+(.5*w)*k,bottom-.5*DW*k+1,'Wardrobe',9,'B',mid,'center')
  text(x0+.5*w*k,y0+17,'Door from hall',9,'A',mid,'center')
  notes=['The wardrobe continues around the','corner. A shallow wall projection sits','between that return and the door.','','Check the projection and the window','offset before sizing a desk or bed.']
 else:
  xx,yy=M(*[cldoor[0],5.76]);rect(xx,yy-.1,(cldoor[1]-cldoor[0])*k,3.3,white)
  D(x0,y0-7,x0+SD*k,y0-7)
  D(x0+SD*k,y0-7,right,y0-7)
  D(right+7,y0,right+7,y0+SD*k)
  D(right+7,y0+SD*k,right+7,bottom)
  text(x0+.5*w*k,y0+.5*SD*k+1,'Rear shelves',8.5,'B',mid,'center')
  text(x0+SD*k/2+1,y0+.5*(h+SD)*k,'Side shelves',8.5,'B',mid,'center',90)
  text(x0+.5*(w+SD)*k,y0+.5*(h+SD)*k,'Aisle',9,'B',mid,'center')
  notes=['Left and rear shelves form an L.','The aisle dimension runs from the','shelf edge to the right wall.','','Check shelf depth and the doorway','at floor and shoulder level.']
 D(x0,bottom+10,right,bottom+10);D(x0-10,y0,x0-10,bottom)
 for x in [x0,right]:line(x,bottom+3.25,x,bottom+11.5,grey,.14)
 for y in [y0,bottom]:line(x0-11.5,y,x0-3.25,y,grey,.14)
 from shapely.geometry import box as shp
 from shapely.ops import unary_union
 storage=unary_union([shp(x-ww/2,y-dd/2,x+ww/2,y+dd/2) for n,x,y,ww,dd,*_ in data['furn'] if n in selection]).area
 side(top0+12,'Area breakdown')
 row(top0+24,'Inside wall faces',fmt(data['areas'][i])+' m²',True)
 row(top0+35,'Storage footprint',fmt(storage)+' m²')
 row(top0+46,'Outside storage',fmt(data['areas'][i]-storage)+' m²',True)
 para(216,top0+62,notes,8.9,mid,5.0)
detail(4,'01    Room 2',50,132,25,{'Room 2 wardrobe','Wardrobe return'})
line(14,211,283,211,faint,.32)
detail(8,'02    Bedroom closet',223,297,15,{'Closet shelves','Closet side'})
line(14,372,283,372,ink,.45)
text(14,381,'MEASUREMENT NOTES',9,'B',accent)
para(14,388,['Storage footprints show the plan area occupied by cabinets and shelving. Loose furniture is hidden. Dimensions and clearances are estimates.','Check dimensions in the apartment before ordering fitted storage. Print this sheet at 100% on A3 to retain the scales shown.'],8.9)
line(14,398,283,398,faint,.3);text(14,405,'IMG_7187.MOV     /     02:02–02:27     /     03:25–03:36',8,'B',mid);text(283,405,'STUDY 02     /     3 OF 3',8,'B',mid,'right')
pdf.showPage()
