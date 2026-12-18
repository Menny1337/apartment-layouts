p='params.py'
s=open(p).read().replace('KW=4.40','KW=4.57').replace('KC=.62','KC=.64\nWD=.65\nMD=.66').replace('HB=.78','HB=.80').replace('SINK=.86','SINK=.90').replace('KW-2*KC','KW-KC-WD').replace('bays=[KC,','bays=[WD,').replace('WR=.50\nKT=KY+KC','WR=1.21-MD\nKT=KY+MD')
open(p,'w').write(s)
p='kitchen.py'
s=open(p).read().replace('KE-KC','KE-WD').replace('KY+.561','KY+.605').replace('1.07,1.','1.15,1.').replace('1.07,.052','1.154,.052').replace('1.082,.025','1.159,.025').replace('1.08,.06','1.158,.06')
s=s.replace('by=KY+.335','by=KY+.33').replace('basebox(KX,KY,cuts[5],KT);','basebox(KX,KY,cuts[5],KT);').replace("group('Stainless sink '+str(j+1))","group('Stainless sink '+str(j+1))")
s=s.replace('basebox(KX,KY,cuts[5],KT);basebox(cuts[4],KY,KE,KT)','''basebox(KX,KY,cuts[7],KT);basebox(cuts[4],KY,KE,KT)
rect(cuts[7],KY,cuts[5],KT-.064,0,.103,toe)
rect(cuts[7],KY,cuts[5],KT-.041,.103,.021,face)
for x in [cuts[7]+.01,cuts[5]-.01]:box(x,KY+MD/2-.02,.103,.02,MD-.043,KH-.143,face)''')
s=s.replace('zone(\'cart\')',"""zone('cart')""")
open(p,'w').write(s)
