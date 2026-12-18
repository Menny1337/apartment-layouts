wardrobe('Bedroom wardrobe',BX,MX,MY,MY+BD,4)
mirror=[[MX,MY],[MX+Run,MY],[MX+Run,MY+Tip],[MX,MY+BD]]
item('Angled bay',MX+Run/2,MY+Tip/2,Run,Tip,cream,'angled',True)
for z,h in [(0,.067),(.465,.021),(1.875,.020),(RH-.020,.020)]:
 box(MX+Run/2,MY+(BD-.018)/2,z,Run,BD-.018,h,W,Tip-.018,'taper')
rect(MX,MY,MX+Run,MY+.015,0,RH,'d9d0c0')
rect(MX,MY+.015,MX+.016,MY+BD-.018,0,RH,'d9d0c0')
item('Bedroom end panel',MX+Run+Panel/2,MY+Tip/2,Panel,Tip,W,'cabinet',True)
for z,h in [(0,.067),(.465,.021),(1.875,.020),(RH-.020,.020)]:
 rect(MX+Run,MY,MX+Run+Panel,MY+Tip-.018,z,h,W)
rect(MX+Run,MY,MX+Run+Panel,MY+.015,0,RH,'d9d0c0')
rect(MX+Run+Panel-.017,MY,MX+Run+Panel,MY+Tip,0,RH,W)
rect(MX+Run,MY+Tip-.018,MX+Run+Panel,MY+Tip,0,RH,W)
group('Bay fittings')
box(MX+.375,MY+.307,1.735,.88,.032,.032,'72777b',.012,'b',MA)
for z in [.17,1.10,2.12]:
 box(MX+Run+.009,MY+Tip-.046,z,.044,.064,.056,metal,.004)
group('Angled mirror')
def leaf(z,h,c):
 box(MX+Run/2+.006*sin(MA),MY+(BD+Tip)/2-.006*cos(MA),z,MW,.012,h,c,0,'b',MA)
leaf(.025,RH-.042,'91aeba')
leaf(0,.025,metal)
leaf(RH-.017,.017,metal)
for j in [-1,1]:
 box(MX+Run/2+j*.246*cos(MA)+.003*sin(MA),MY+(BD+Tip)/2+j*.246*sin(MA)-.003*cos(MA),.025,.008,.015,RH-.042,'505b5f',.001,'b',MA)
