from params import *
import json,math,ezdxf,fitz
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from ezdxf.enums import TextEntityAlignment
for f,fn in [('A','Arial'),('B','Arial Bold'),('S','Georgia')]:
 pdfmetrics.registerFont(TTFont(f,'/System/Library/Fonts/Supplemental/'+fn+'.ttf'))
data=json.load(open('geo.json'))
P='../outputs/Floor-plan.pdf'
pdf=canvas.Canvas(P,pagesize=(297*mm,420*mm));pdf.setTitle('Apartment | Existing layout and dimension checks')
doc=ezdxf.new('R2010',setup=True);doc.units=4
ms=doc.modelspace()
for l,c in [('A-UPPER',9),('A-WALL',7),('A-GLAZ',4),('A-DOOR',3),('A-FIXT',8),('A-FURN',30),('A-TEXT',6),('A-DIMS',2),('A-AREAS',5),('A-BOUNDARY',9)]:
 doc.layers.add(l,color=c)
doc.layers.get('A-BOUNDARY').off();doc.layers.get('A-UPPER').off()
for n,coords in data['boundaries'].items():
 ms.add_lwpolyline([(round(x*1000,3),round(y*1000,3)) for x,y in coords[:-1]],close=True,dxfattribs={'layer':'A-BOUNDARY'})
def fmt(a):return f'{a+.000000001:.2f}'
ms.add_text(f"Estimated inside floor area    {data['total']:.1f} m²    incl. {fmt(data['reveals'])} m² internal thresholds",height=132,dxfattribs={'layer':'A-AREAS'}).set_placement((0,-7550),align=TextEntityAlignment.MIDDLE_CENTER)
ink='173838';accent='a8542e';mid='526e6b';grey='92a4a1';faint='dbe2df';cream='f7f6f2';light='f1f4f1';pale='e1efed';white='ffffff'
def pen(col):return colors.HexColor('#'+col)
def text(x,y,s,size=9,f='A',col=ink,al='left',angle=0):
 pdf.saveState();pdf.translate(x*mm,(420-y)*mm);pdf.rotate(angle);pdf.setFillColor(pen(col));pdf.setFont(f,size)
 {'left':pdf.drawString,'center':pdf.drawCentredString,'right':pdf.drawRightString}[al](0,0,s);pdf.restoreState()
def line(x,y,u,v,c=mid,t=.21):
 pdf.setStrokeColor(pen(c));pdf.setLineWidth(t*mm);pdf.line(x*mm,(420-y)*mm,u*mm,(420-v)*mm)
def rect(x,y,w,h,c=None,edge=None,t=.2,r=0):
 if edge:pdf.setStrokeColor(pen(edge));pdf.setLineWidth(t*mm)
 if c:pdf.setFillColor(pen(c))
 pdf.roundRect(x*mm,(420-y-h)*mm,w*mm,h*mm,r*mm,stroke=int(bool(edge)),fill=int(bool(c)))
def para(x,y,lines,size=8.8,col=mid,dy=4.5):
 for i,s in enumerate(lines):text(x,y+i*dy,s,size,'A',col)
def pt(x,y):return (101+x*20,201-y*20)
def dpt(x,y):return(round(x*1000,2),round(y*1000,2))
def seg(x,y,a,b,c=mid,t=.17,l=None):
 line(*pt(x,y),*pt(a,b),c,t)
 if l and page==1:ms.add_line(dpt(x,y),dpt(a,b),dxfattribs={'layer':l})
def block(x,y,u,v,c,ed=None,l=None,t=.18,r=0):
 rect(*pt(x,v),(u-x)*20,(v-y)*20,c,ed,t,r)
 if l and page==1:ms.add_lwpolyline([dpt(x,y),dpt(u,y),dpt(u,v),dpt(x,v)],close=True,dxfattribs={'layer':l})
def center(x,y,w,h,*args,**kw):block(x-w/2,y-h/2,x+w/2,y+h/2,*args,**kw)
def circ(x,y,w,h,c=white,ed=mid,l=None):
 a,b=pt(x,y);pdf.setFillColor(pen(c));pdf.setStrokeColor(pen(ed));pdf.setLineWidth(.17*mm);pdf.ellipse((a-w*10)*mm,(420-b-h*10)*mm,(a+w*10)*mm,(420-b+h*10)*mm,fill=1,stroke=1)
 if l and page==1:ms.add_ellipse(dpt(x,y),major_axis=(w*500,0) if w>=h else (0,h*500),ratio=min(h,w)/max(w,h),dxfattribs={'layer':l})
def axial(axis,k,a,b,t,c,ed=None,l=None):
 if axis=='x':block(a,k-t/2,b,k+t/2,c,ed,l)
 else:block(k-t/2,a,k+t/2,b,c,ed,l)
def label(x,y,s,sz=8.5,color=ink,f='B',bg=white,vertical=False):
 a,b=pt(x,y);width=pdfmetrics.stringWidth(s,f,sz)/mm+2.1;hh=sz*.41+1.1
 if bg:rect(a-(hh if vertical else width)/2,b-(width if vertical else hh)/2,hh if vertical else width,width if vertical else hh,bg,None,r=.5)
 text(a+(.12*sz if vertical else 0),b+(0 if vertical else .12*sz),s,sz,f,color,'center',90 if vertical else 0)
def dim(axis,k,a,b,from1,from2,cor=mid):
 def uv(p,q):return(p,q) if axis=='x' else (q,p)
 for i,start in [(a,from1),(b,from2)]:
  sg=1 if k>start else -1
  seg(*uv(i,start+.035*sg),*uv(i,k+.09*sg),grey,.13)
  m,n=uv(i,k);seg(m-.058,n-.058,m+.058,n+.058,cor,.24)
 seg(*uv(a,k),*uv(b,k),cor,.17)
 label(*uv((a+b)/2,k),f'{b-a:.2f}',8,cor,'A',white,axis=='y')
 if page==2:
  d=ms.add_linear_dim(base=dpt(*uv(a,k)),p1=dpt(*uv(a,from1)),p2=dpt(*uv(b,from2)),angle=0 if axis=='x' else 90,dimstyle='EZDXF',override={'dimtxt':105,'dimasz':64,'dimexo':25,'dimexe':45,'dimgap':20,'dimdec':0,'dimscale':1,'dimlfac':1},dxfattribs={'layer':'A-DIMS'})
  d.render()
def arc(x,y,w,start,end):
 a,b=pt(x,y);m=w*20;pdf.setLineWidth(.16*mm);pdf.setStrokeColor(pen(mid));pdf.arc((a-m)*mm,(420-b-m)*mm,(a+m)*mm,(420-b+m)*mm,start,end-start)
 if page==1:ms.add_arc(dpt(x,y),w*1000,start,end,dxfattribs={'layer':'A-DOOR'})
def polygon(points,c,ed):
 path=pdf.beginPath()
 for i,(x,y) in enumerate(points):
  (path.lineTo if i else path.moveTo)(x*mm,(420-y)*mm)
 path.close()
 pdf.setStrokeColor(pen(ed));pdf.setLineWidth(.21*mm);pdf.setFillColor(pen(c));pdf.drawPath(path,stroke=1,fill=1)
def furniture():
 for n,x,y,w,h,c,kind,fix in data['furn']:
  fill='e2e9e6' if fix else 'ece4d7';ed='657d79' if fix else '877e6c';l='A-FIXT' if fix else 'A-FURN'
  if kind=='angled':
   pts=data['mirror']
   polygon([pt(*v) for v in pts],fill,ed)
   ms.add_lwpolyline([dpt(*v) for v in pts],close=True,dxfattribs={'layer':l})
   seg(*pts[2],*pts[3],'327c8c',.67,l)
   continue
  if kind=='rug':
   center(x,y,w,h,'f4f1ea','ddd5c6',l)
   for k in [-1,1]:seg(x-w/2,y+k*1.34,x+w/2,y+k*1.34,'d5cab9',.25)
   continue
  if kind=='chair':circ(x,y,w,h,fill,ed,l);center(x,y+.20,.42,.08,ed,ed,l);continue
  if kind=='wc2':circ(x,y,w,h,white,ed,l);circ(x-.06,y,w*.61,h*.65,light,ed,l);center(2.16,2.215,.14,.77,fill,ed,l);continue
  if kind=='wc':circ(x,y,w,h,white,ed,l);circ(x,y-.04,w*.70,h*.60,light,ed,l);center(x,2.50,.90,.18,fill,ed,l);continue
  if kind=='tv':fill=ink
  if kind=='shower':fill=pale
  center(x,y,w,h,fill,ed,l,.20,.75 if kind in ['sofa','bed','rect'] else 0)
  if kind=='sofa':
   for i in [-1,0,1]:center(x+.10,y+i*.84,.76,.825,'f4eee5',ed,l,.15,.95)
  if kind=='bed':
   for i in [-1,1]:center(x+i*.395,y+.72,.65,.38,white,ed,l,.17,1.25)
   center(x,y-.22,w-.03,h-.52,'ece5da',ed,l);seg(x-.80,y+.42,x+.8,y+.42,ed,.2,l)
  if kind=='desk':center(x-.18,y,.05,.74,ink,ink,l);center(x+.15,y,.17,.42,white,ed,l)
  if kind=='wardrobe':
   for j in range(1,7 if n=='Room 2 wardrobe' else 4):seg(x+w/2-j*.5,y-h/2,x+w/2-j*.5,y+h/2,grey,.14,l)
  if kind=='shower':
   for i in (-1,1):seg(x+i*w/2,y+h/2,x-i*w/2,y-h/2,grey,.13,l)
   circ(x,y,.085,.085,white,ed,l)
  if n=='Kitchen counter':
   for a in SNX: center(a,KY+.33,.365,.395,white,ed,l,.16,.65);circ(a,KY+.33,.04,.04,white,ed,l)
   for a in cuts[1:-1]:seg(a,KT-.082,a,KT,mid,.21,l)
   center(HBX,KY+.33,.70,.49,light,mid,l)
   for j,k in [(-.235,-.098),(-.235,.12),(.235,-.098),(.235,.12),(0,.028)]:circ(HBX+j,KY+.33+k,.135,.135,mid,white,l)
   label(DSX,KY+UD,'DW',6.6,mid,'B',None)
   for a,b in [(u1,u2),(u2,u3),(u3,u4)]:
    ms.add_lwpolyline([dpt(a,KY),dpt(b,KY),dpt(b,KY+UD),dpt(a,KY+UD)],close=True,dxfattribs={'layer':'A-UPPER'})
  if n=='Oven stack':
   label(x,y,'OV',6.6,mid,'B',None)
   for a,b,w in [(KY+UD,(KY+UD+OV0)/2,UD),((KY+UD+OV0)/2,OV0,UD),(OV0,FR0,KC-.02),(FR0,FR1,KC-.02)]:
    ms.add_lwpolyline([dpt(KX,a),dpt(KX+w,a),dpt(KX+w,b),dpt(KX,b)],close=True,dxfattribs={'layer':'A-UPPER'})
  if n=='Laundry peninsula':seg(PEN,K-.515,KE,K-.515,mid,.15,l)
  if kind=='basin':center(x,y,.80,.32,white,mid,l,.18,.9);circ(x,y,.05,.05,white,mid,l)
  if kind=='washer':label(x,y,'WM',7,mid,'B',None)
  if n=='Refrigerator':label(x,y,'FR',7,mid,'B',None)
def drawing():
 for x,y,u,v,n in data['floors']:block(x,y,u,v,(light if n=='Bath' else 'fcfbf8') if page==1 else white)
 if page==1:furniture()
 for axis,k,a,b,t,out in data['walls']:axial(axis,k,a,b,t,ink,None,'A-WALL')
 for n,axis,k,a,b,t,s,top,count in data['openings']:
  if n=='Window':
   axial(axis,k,a,b,t,pale,mid,'A-GLAZ')
   for dk in [-.023,.023]:axial(axis,k+dk,a,b,.009,'5d9b99',None,'A-GLAZ')
   for i in range(1,count):
    pos=a+(b-a)*i/count;axial(axis,k,pos-.013,pos+.013,t,mid,None,'A-GLAZ')
 for x,y,dx,dy,ang in [(-2.28,K+.28,.9,0,0),(.21,-.12,0,-.70,270),(.20,2.72,0,.73,0),(1.10,1.33,.64,0,270),(1,2.535,-.64,0,180)]:
  arc(x,y,abs(dx+dy),ang,ang+90);seg(x,y,x+dx,y+dy,mid,.55,'A-DOOR')
 seg(-2.81,(K+.73),-2.39,(K+.73),accent,.42,'A-DOOR')
 for i in (-1,1):seg(-2.52,(K+.73)+i*.08,-2.39,(K+.73),accent,.4,'A-DOOR')
 label(-3.12,(K+.73),'IN',8,accent)
 pts=[(-1.71,.95),( -1.15,-1.04),(-.40,K-1.18),(KE+.61,K-1.29),(.12+RW/2,-.12-.51*RD),(.55,1.76),(1.60,.47),(.945,4.02),(.12+.5*CW,5.83+CD*.43),(1.39,2.21)]
 for i,(n,x,y,w,d) in enumerate(data['rooms']):
  a,b=pts[i] if page==1 else (x,y)
  if page==2 and i==3:a,b=KE+.61,K-1.29
  if page==2 and i==6:a,b=2.93,1
  if page==2 and i==1:a,b=-1.14,-.91
  if i==5:
   a,b=.55,1.08
   label(.55,1.08,'Hall',7.8); 
  else:label(a,b,n,8.3 if i in [3,8,6] else 9.4)
  if page==1:ms.add_text(n,height=112,dxfattribs={'layer':'A-TEXT'}).set_placement(dpt(a,b),align=TextEntityAlignment.MIDDLE_CENTER)
  if page==1:
   area=fmt(data['areas'][i])+' m²'
   if i not in (5,9,8): label(a,b-.245,area,7.6,mid,'A')
   ms.add_text(area,height=87,dxfattribs={'layer':'A-AREAS'}).set_placement(dpt(a,b-.18),align=TextEntityAlignment.MIDDLE_CENTER)
  if page==2 and i!=5:label(a,b-.26,f'{w:.2f} × {d:.2f}',7.7,mid,'A')
 if page==2:
  label(.55,.83,'0.88',7.3,mid)
  for axis,k,a,b,start,end in [('x',L+.47,-LW,0,L,L),('x',B+.57,.12,C,B,B),('y',-LW-.55,.02,L,-LW,-LW),('y',-3.52,K,.02,-2.28,-2.28),('y',-3.52,K-3.04,K,-2.28,-2.28),('x',K-3.67,KX,KE,K-3.04,K-3.04),('x',K-3.67,KE,KR,KCUT,KCUT),('y',5.14,2.72,5.72,3.92,3.92),('y',5.14,0,2.60,4.48,4.48),('y',5.14,Y,-.12,R,R),('x',K-.48,.12,R,Y,Y),('y',C+.53,5.83,B,C,C),('x', -1.68,-2.28,0,-1.85,-1.85),('y',KR+.62,KCUT,K,KR,KR)]:
   dim(axis,k,a,b,start,end)
  dim('y',-4.64,K-3.04,L,-2.28,-LW+.09,accent)
  label(-1.91,K+.60,'0.90',7,accent)
  for a,b,s in [(.57,2.96,'0.73'),(.56,-.31,'0.70'),(1.36,1.05,'0.64'),(sum(cldoor)/2,5.53,f'{cldoor[1]-cldoor[0]:.2f}'),(-.29,.45,'0.90'),(.79,2.14,'0.64')]:label(a,b,s,7.2,mid)

def side(y,title):
 text(216,y,title,12,'B');line(216,y+3,283,y+3,ink,.32)
def row(y,left,right,b=False):
 text(216,y,left,9,'B' if b else 'A');text(283,y,right,9,'B' if b else 'A',ink,'right');line(216,y+3.2,283,y+3.2,faint,.20)
def sheet():
 text(14,15,'APARTMENT     /     EXISTING CONDITIONS',9,'B',accent)
 text(283,15,'A–0'+str(page)+'     /     12 DEC 2026',9,'B',mid,'right')
 text(14,31,'Furnished layout' if page==1 else 'Dimensions & openings',30,'S')
 text(283,30,'VIDEO RECONSTRUCTION     •     APPROXIMATE',9,'B',accent,'right')
 line(14,38,283,38,ink,.45);line(209,45,209,351,faint,.28)
 drawing()
 if page==1:
  side(54,'Floor areas')
  text(216,66,'Space',8,'B',mid);text(263,66,'Spans (m)',8,'B',mid,'right');text(283,66,'m²',8,'B',mid,'right')
  for i,(n,x,y,w,d) in enumerate(data['rooms']):
   pos=74+i*7.6
   text(216,pos,n,8.8);text(263,pos,f'{w:.2f} × {d:.2f}',8.45,'A',mid,'right')
   text(283,pos,fmt(data['areas'][i]),8.8,'B',ink,'right');line(216,pos+2.45,283,pos+2.45,faint,.19)
  row(150,'Interior thresholds',fmt(data['reveals']))
  rect(214.6,155.5,69.7,11.2,'e5efeb',r=1.4)
  text(216,163,'Estimated interior',10,'B');text(283,163,f"{data['total']:.1f} m²",12,'B',ink,'right')
  para(216,174,['Areas include fitted storage and exclude','walls. The bathroom wraps around the','separate WC. Spans are maximums.','The total uses unrounded floor areas.'],8.65,mid,4.75)
  side(207,'Drawing key')
  for i,(name,c) in enumerate([('Wall',ink),('Window',pale),('Fixtures and cabinetry','e2e9e6'),('Loose furniture','ece4d7')]):
   rect(216,215+i*8,7,3.8,c,mid,.14);text(226,218+i*8,name,9)
  para(216,254,['FR    Refrigerator      OV    Oven','WM   Washer             DW   Dishwasher','WC   Separate toilet'],dy=5.2)
  side(282,'Video references')
  for i,(a,b) in enumerate([('Living room','00:00'),('Entry and kitchen','00:32'),('Room 2','02:02'),('Main bathroom','02:33'),('Bedroom and closet','03:10 / 03:33'),('Separate WC  /  clip 2','00:05')]):row(292+i*9,a,b)
 else:
  side(54,'Confirmed references')
  para(216,64,['Dimensions supplied by the resident.','All values in metres except the TV.'])
  for i,(a,b) in enumerate([('Main ceiling','2.60'),('Hall ceiling','2.10'),('Front door  /  W × H','0.90 × 1.90'),('Floor tile','0.60 × 0.60'),('Computer desk','1.60 × 0.70'),('Coffee table','0.90 × 0.45'),('TV diagonal','75 in'),('Living window  /  W × H','3.60 × 2.10')]):row(80+i*9,a,b,True)
  side(160,'Earlier floor plan')
  para(216,170,['Both room rectangles use the earlier','3.80 × 3.00 m dimensions. The bedroom','closet recess is counted separately.','Room 2 loses about 0.075 m² to the','small wall projection.','','The current videos guide the kitchen,','laundry, bath and WC layouts. The hall','and bath span of 2.60 m is inferred.','Partition thicknesses, window positions','and door swings still need checking.'],dy=4.7)
  side(234,'Checks before redesign')
  for j,(a,lines) in enumerate([('01   Main axis',['The calculated 13.50 m span runs from','the living window reveal to the kitchen','back wall. Verify the split at the entry.']),('02   Private rooms',['Check Room 2 from the wardrobe to','the door wall. Verify the mirror angle,','walk-in shelves and WC recess.']),('03   Fixed work',['Record window sills, door offsets and','service points before sizing cabinets','or moving plumbing.'])]):
   text(216,245+j*35,a,10,'B',accent);para(216,252+j*35,lines)
 line(14,354,283,354,ink,.45)
 text(14,365,'SCALE    1:50    /    A3 AT 100%',9,'B')
 for j in range(5):
  rect(14+20*j,373,20,2.5,ink if j%2==0 else white,ink,.2)
  text(14+20*j,381,str(j),7.5)
 text(114,381,'5 m',7.5)
 text(134,365,'HOW TO READ THIS PLAN',9,'B',accent)
 para(134,373,['The layout combines the earlier plan, recent videos, photos and supplied','sizes. The dimensions describe the model. Confirm them on site before using','this drawing for purchases, fabrication or construction.'],9,mid,4.8)
 line(14,394,283,394,faint,.3);text(14,402,'IMG_7187.MOV    +    IMG_7188.mov',8,'B',mid);text(283,402,'STUDY 06     /     '+str(page)+' OF 6',8,'B',mid,'right')
 pdf.showPage()
for page in [1,2]:sheet()
# Print details from the same floor boundaries and furniture footprints
page=3
text(14,15,'APARTMENT     /     EXISTING CONDITIONS',9,'B',accent)
text(283,15,'A–03     /     12 DEC 2026',9,'B',mid,'right')
text(14,31,'Room 2 & walk-in closet',28,'S')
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
   for j in range(1,7):line(a+(ww-j*.50)*k,b,a+(ww-j*.50)*k,b+dd*k,grey,.16)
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
  D(x0+DW*k+.02*k,bottom-(DW+.29)*k,right,bottom-(DW+.29)*k)
  D(a,b-7,a+.70*k,b-7)
  D(x0+.32*k,bottom-(DW+RRet)*k,x0+.32*k,bottom-DW*k)
  text(x0+(.5*w)*k,bottom-.5*DW*k+1,'3.60 m wardrobe',9,'B',mid,'center')
  text(x0+.5*w*k,y0+17,'Door from hall',9,'A',mid,'center')
  notes=['The wardrobe measures 3.60 × 0.60 m','and stands 2.35 m high. The right end','projects another 0.50 m toward the','entry wall when facing the doors.','','The old plan gives 3.80 × 3.00 m.','The model leaves 18 cm by the window','and 2 cm at the return. Check these gaps','and the shallow wall projection.']
 else:
  xx,yy=M(*[cldoor[0],5.83]);rect(xx,yy-.1,(cldoor[1]-cldoor[0])*k,3.3,white)
  D(x0,y0-7,x0+SD*k,y0-7)
  D(x0+SD*k,y0-7,right,y0-7)
  D(right+7,y0,right+7,y0+SD*k)
  D(right+7,y0+SD*k,right+7,bottom)
  text(x0+.5*w*k,y0+.5*SD*k+1,'Rear shelves',8.5,'B',mid,'center')
  text(x0+SD*k/2+1,y0+.5*(h+SD)*k,'Side shelves',8.5,'B',mid,'center',90)
  text(x0+.5*(w+SD)*k,y0+.5*(h+SD)*k,'Aisle',9,'B',mid,'center')
  notes=['Separate from the fitted wardrobe','on sheet 4. All spans are estimates.','The aisle dimension runs from the','shelf edge to the right wall.','','Check shelf depth and the doorway','at floor and shoulder level.']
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
detail(8,'02    Walk-in closet by the bed',223,297,15,{'Closet shelves','Closet side'})
line(14,372,283,372,ink,.45)
text(14,381,'MEASUREMENT NOTES',9,'B',accent)
para(14,388,['Storage footprints show the plan area occupied by cabinets and shelving. Loose furniture is hidden. Dimensions and clearances are estimates.','Check dimensions in the apartment before ordering fitted storage. Print this sheet at 100% on A3 to retain the scales shown.'],8.9)
line(14,398,283,398,faint,.3);text(14,405,'IMG_7187.MOV     /     02:02–02:27     /     03:25–03:36',8,'B',mid);text(283,405,'STUDY 06     /     3 OF 6',8,'B',mid,'right')
pdf.showPage()

page=4
text(14,15,'APARTMENT     /     EXISTING CONDITIONS',9,'B',accent)
text(283,15,'A–04     /     12 DEC 2026',9,'B',mid,'right')
text(14,31,'Bedroom wardrobe',28,'S')
text(283,30,'FITTED STORAGE     •     METRES',9,'B',accent,'right')
line(14,38,283,38,ink,.45)
def measure(x,y,u,v,txt):
 vertical=abs(x-u)<.01
 line(x,y,u,v,mid,.2)
 for a,b in [(x,y),(u,v)]:line(a-1.15,b+1.15,a+1.15,b-1.15,mid,.23)
 a,b=(x+u)/2,(y+v)/2
 w=pdfmetrics.stringWidth(txt,'B',9)/mm+3
 rect(a-(2.4 if vertical else w/2),b-(w/2 if vertical else 2.4),4.8 if vertical else w,w if vertical else 4.8,white)
 text(a+(1.1 if vertical else 0),b+(0 if vertical else 1.1),txt,9,'B',ink,'center',90 if vertical else 0)
text(14,53,'01    Plan from above',15,'B')
text(195,53,'1:15',10,'B',mid,'right')
k=1000/15
a=19;b=75;end=a+BW*k;u=a+Panel*k;v=u+Run*k
def view(x,y):return (a+(BX+BW-x)*k,b+(y-MY)*k)
rect(a,b-3,BW*k,3,ink)
rect(a,b,Panel*k,Tip*k,'dbe9e3',mid)
polygon([view(*pt0) for pt0 in data['mirror']],'dbe9e3',mid)
for i in range(4):rect(v+i*.5*k,b,.5*k,BD*k,'dbe9e3',mid)
line(u,b+Tip*k,v,b+BD*k,'36798a',1.2)
measure(a,63,end,63,fmt(BW)+' overall')
for x in [a,end]:line(x,61.5,x,b-3.8,grey,.15)
measure(a-7,b,a-7,b+Tip*k,fmt(Tip)+' est.')
line(u,b+Tip*k,v,b+Tip*k,grey,.17)
measure(v+7,b+BD*k,v+7,b+Tip*k,fmt(Drop))

text((a+u)/2+1,b+Tip*k/2,'Fixed panel',8,'B',mid,'center',90)
measure(end+6,b,end+6,b+BD*k,fmt(BD))
for x,z in [(a,u),(u,v),(v,end)]:
 measure(x,130,z,130,fmt((z-x)/k))
for x,y in [(a,b+Tip*k),(u,b+Tip*k),(v,b+BD*k),(end,b+BD*k)]:line(x,y+1,x,131.5,grey,.15)
text(a,139,'Window end',9,'B',mid);text(end,139,'Hall door end',9,'B',mid,'right')
side(53,'Dimensions')
for j,(n,val) in enumerate([('Back span',fmt(BW)),('Height',fmt(RH)),('Four plain doors',fmt(Four)),('Mirror face',fmt(MW)),('Straight depth','0.35–0.37')]):row(65+j*9,n,val)
para(216,114,['The mirror hinges at the white panel.','The window end projects about 30 cm','past the four doors. The rail and shelf','heights in the model are estimated.'],8.8,mid,4.6)
line(14,144,283,144,faint,.32)
text(14,158,'02    Elevation from the bed',15,'B')
text(195,158,'1:15',10,'B',mid,'right')
top=186;bot=top+RH*k
rect(a,top,BW*k,RH*k,'f3f4ef',ink,.3)
rect(a,bot-.09*k,BW*k,.09*k,'c9d3cd',mid)
for i in range(4):
 x=v+i*.5*k
 rect(x,top,.5*k,(RH-.09)*k,'f6f5ef',mid,.21)
 rect(x+(.454 if i%2==0 else .034)*k,bot-1.27*k,.012*k,.245*k,mid)
rect(u,top,Run*k,RH*k,'c8e0e4','36798a',.45)
for j in [0,4,15]:
 line(u+3,top+51+j,v-3,top+30+j,white,.55)
text((u+v)/2,top+84,'Mirror',9,'B',ink,'center')
measure(a,176,v,176,fmt(Panel+Run)+' end bay')
measure(v,176,end,176,fmt(Four)+' door run')
for x in [a,v,end]:line(x,174.5,x,top-1,grey,.15)
measure(end+6,top,end+6,bot,fmt(RH))
line(14,bot,207,bot,ink,.32)
side(158,'Bedroom area')
row(171,'Inside wall faces',fmt(data['areas'][7])+' m²',True)
row(182,'Wardrobe footprint',fmt(BStorage)+' m²')
row(193,'Outside wardrobe',fmt(data['areas'][7]-BStorage)+' m²',True)
para(216,205,['The wardrobe is included in the room','total. The separate walk-in closet has','its own area on sheets 1 and 3.'])
side(236,'Estimated geometry')
para(216,248,['The model takes 2.75 m as the back','span and 0.35 m as the width of the','white panel next to the mirror.','',f'This leaves {fmt(Run)} m for the projection',f'of the {fmt(MW)} m mirror. The resulting',f'angle is about {math.degrees(MA):.0f}° to the door fronts.','',f'A depth of {fmt(BD)} m at the four doors',f'gives {fmt(Tip)} m at the projecting end.','Photos confirm the direction of the','slope. Verify both depths on site.'],9,mid,5)
side(322,'Use in 3D')
para(216,333,['Choose Bedroom in the viewer, then','select Open mirror door to inspect','the hanging rail and shelves. The 65°','opening is illustrative.'],8.8,mid,4.7)
line(14,359,283,359,ink,.45)
text(14,369,'FIELD CHECK',9,'B',accent)
para(14,377,['Measure perpendicular to the back wall at each edge of the mirror. The difference in depth sets the angle of the 50 cm door.','This study uses a provisional end profile. Check the dimensions before buying or fitting new storage. Print on A3 at 100%.'],9,mid,5.2)
line(14,398,283,398,faint,.3);text(14,405,'IMG_7187.MOV     /     IMG_7189–7197.HEIC',8,'B',mid);text(283,405,'STUDY 06     /     4 OF 6',8,'B',mid,'right')
pdf.showPage()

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
 if axis==2:
  rp(width-MD,0,MD,.103,'807d76')
  rp(width-MD,.103,MD,KH-.143,'f5f5f3')
  rp(width-MD,KH-.04,MD,.04,'958d83')
 for name,layer,boxes in data['parts']:
  if name not in names:continue
  for x,y,z,w,d,h,col,r,kind,ang in boxes:
   if axis==2:
    if name=='Kettle and grill' and x<KE-.45:continue
    if kind=='wire':
     xoff=math.sin(ang)
     for h0,r0 in enumerate([.054,.065,.076,.080,.079,.077,.068,.053,.034]):
      shapes.append((-x,K-y-r0*xoff,1.87+h0*.022,.006,.024,col,name))
     continue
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
line(14,396,283,396,faint,.32);text(14,404,'IMG_7198–7203.HEIC     /     IMG_7204.MOV     /     IMG_7206.MOV',8,'B',mid);text(283,404,'STUDY 06     /     5 OF 6',8,'B',mid,'right')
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
line(14,396,283,396,faint,.32);text(14,404,'IMG_7206.MOV     /     00:00–01:58',8,'B',mid);text(283,404,'STUDY 06     /     6 OF 6',8,'B',mid,'right')
pdf.showPage()

pdf.save()
from ezdxf import zoom
zoom.extents(ms,factor=1.12)
doc.saveas('../outputs/Apartment.dxf')
f=fitz.open(P)
for i,p in enumerate(f):p.get_pixmap(matrix=fitz.Matrix(1.35,1.35)).save(f'draw{i}.png')

