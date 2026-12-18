from pathlib import Path
s=Path('../draw.py').read_text().replace("open('geo.json')","open('measured.json')").replace('../outputs/','').replace('STUDY 06','STUDY 07').replace('OF 6','OF 7')
s=s.replace("  dim('y',-4.64", """  for aa,bb in [(.9,2.62),(2.62,5.02),(5.02,L)]:
   dim('y',-.64,aa,bb,-.1,-.1,accent)
  dim('y',-4.64""")
s=s.replace('The calculated 13.50 m span runs from','The revised 13.24 m span runs from').replace('back wall. Verify the split at the entry.','back wall. See sheet 7 for the TV wall.')
s=s.replace("if kind=='washer':","if kind=='dryer':label(x,y,'DR',7,mid,'B',None)\n  if kind=='washer':")
s=s.replace("WC   Separate toilet","WC   Separate toilet      DR    Dryer")
s=s.replace("IMG_7187.MOV    +    IMG_7188.mov","IMG_7187–7188    /    IMG_7212–7223")
s=s.replace("  if n=='Laundry peninsula':seg(PEN,K-.515,KE,K-.515,mid,.15,l)","""  if n=='Laundry peninsula':
   seg(PEN,K-.515,KE,K-.515,mid,.15,l)
   ms.add_lwpolyline([dpt(PEN,K),dpt(PEN+1.04,K),dpt(PEN+1.04,K-1.17),dpt(PEN,K-1.17)],close=True,dxfattribs={'layer':'A-UPPER'})""")
s=s.replace("['The peninsula has two doors and a','counter that extends beyond the base.','Its height was measured separately','from the main worktop.','','The gap between the counters, the','overhang, the shelves and the lights','are shown at their estimated positions.']", """['The 104 cm depth runs from the front','toward the window. The longer edge','is estimated at 117 cm. The top','extends above the dryer cabinet.','','Confirm the overhang and appliance','clearances on site. The shelves and','pendant positions are estimates.']""")
s=s.replace("total']:.1f","total']:.2f")
s=s.replace("pdf.save()",Path('elevation.py').read_text()+'\npdf.save()').split('f=fitz.open(P)')[0]
exec(s)
