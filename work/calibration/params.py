import math
RW,RD=3.80,3.00
CW,CD=1.05,1.60
AXIS=13.24
LW,LD=3.60+.18,AXIS-(RD+.26)-3.04
DW=.60
SD=.40
R=.12+RW
Y=-.12-RD
K=Y-.12
dy=K+3.32
C=.12+CW
B=5.83+CD
L=.02+LD
dx=3.67-LW
cldoor=(max(.19,C-.78),C-.04)
winmid=Y+DW+.68
clwidth=CW-SD
assert abs(L-(K-3.04)-AXIS)<.0001
RH=2.35
RX=.14
RWard=3.60
RRet=.50

BW=2.75
BD=.36
Four=2.
MW=.50
Panel=.35
Run=BW-Four-Panel
Drop=math.sqrt(MW**2-Run**2)
Tip=BD+Drop
MA=math.acos(Run/MW)
BX=3.91-BW
MY=2.72
MX=BX+Four
BStorage=Four*BD+Run*(BD+Tip)/2+Panel*Tip
assert Tip>0
# Kitchen parameters. Front widths read from window toward oven.
KW=4.57
KX=-2.28
KE=KX+KW
KY=K-3.04
KR=KE+1.22
KC=.64
WD=.65
MD=.66
KH=.91
FRW=.92
OVW=.60
DISH=.60
HB=.80
SINK=.90
NAR=.40
WIDE=round(KW-KC-WD-DISH-HB-SINK-NAR,5)
from itertools import accumulate
bays=[WD,WIDE,NAR,HB,DISH,SINK/2,SINK/2,KC]
cuts=[KE-v for v in [0,*accumulate(bays)]]
HBX=(cuts[3]+cuts[4])/2
DSX=(cuts[4]+cuts[5])/2
SNX=[(cuts[j]+cuts[j+1])/2 for j in (5,6)]
FR1=K-.31
FR0=FR1-FRW-.045
OV0=FR0-OVW
WR=1.21-MD
KT=KY+MD
KCUT=KT+WR
PEN=KE-.68
assert WIDE>.2 and OV0>KT


# IMG_7206. Widths are cabinet modules, including door reveals.
PH=1.11
UH=.78
U0=KH+.60
U1=U0+UH
UD=round(OV0-KY-.80,4)
u1=KX+UD
u2=u1+.38
u3=u2+.80
u4=u3+.70
TH=2.34
OC=.49
FC=.38
Niche=.50
ND=.60
OT=TH-OC
FT=TH-FC
NTop=OT-.018
NBottom=NTop-Niche
OvenTop=NBottom-.018
OvenBottom=OvenTop-.60
assert .30 < UD < .42
assert abs((OV0-KY-UD)/2-.40)<1e-6
