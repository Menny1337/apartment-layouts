from pathlib import Path
def rewrite(file,edits):
 p=Path(file+'.js');s=p.read_text()
 for a,b,x in edits:
  i=s.index(a);j=s.index(b,i+len(a));s=s[:i]+x+s[j:]
 p.write_text(s)
rewrite('corner',[
('  // Stationery','  box(1.14,.21','  // Closed stationery box, a single bound sketchbook and pencils.\n'),
('  for(let i=0;i<3;i++){\n   const sheet','  box(.432,.459',''),
('  box(.425,.103',' }\n if(name===cornerChair)',"""  rod([.322,.198,.785],[.322,.198,.891],.039,'697566',.036);
  rod([.322,.198,.89],[.322,.198,.893],.034,'333933');
  for(let i=0;i<5;i++){
   const top=.288+i*.018;
   rod([.322,.197,.835],[top,.2+.01*Math.sin(i),.945+i*.006],.004,i%2?'b68f54':'2d3131')
  }
"""),
('  // Continuous folded textile',' }\n cornerMeshes.set','')])
rewrite('fidelity',[
("   if(k===14)",'    m.material=printedFinish',"""   m.rotation.z=.245+.038*(k%2);
   m.rotation.x=k<16?-.066:.066;
   if(k===17){
"""),
('     if(i===0){m.position.y-=.057','    }\n    pillow',"""     if(i>=0&&i<4){
      m.position.y=.644;
      m.position.x+=i%2?-.014:-.027;
      m.position.z+=[-.016,-.046,-.08,.052][i];
      m.rotation.y=[-.09,.14,.095,-.14][i]
     }
""")])
rewrite('furnishings',[
("  if(find('Office chair'))chairDrape", "  if(find('Computer desk'))",''),
("  if(find('Ottoman'))chaiseDetails","  if(find('Coffee table'))",''),
("function chairDrape(group)","// Trim follows",''),
(' // Profile-turned water bottle','function deskDetails(group)',""" // Two cloth-bound books, fine endpapers and foil embossing.
 for(let i=0;i<2;i++){
  const book=new T.Group();root.add(book);
  book.position.set(.012,i*.032,.199);book.rotation.y=i?.046:0;
  const bind=millwork(book),linen=i?'415c51':'b98159';
  bind.box(.002,.016,0,.202,.026,.271,'e9e1d2',.002,2);
  for(const y of [.0015,.0305])bind.box(0,y,0,.213,.003,.278,linen,.001,6);
  bind.box(-.104,.016,0,.007,.032,.277,linen,.003,6);
  for(let j=0;j<5;j++)bind.box(.1033,.006+j*.004,0,.0004,.0004,.266,'b9af9e');
  for(const z of [-.099,-.093,.093,.099])bind.box(-.1077,.016,z,.001,.026,.0015,'caaf7e',0,9);
  if(i)for(let j=0;j<8;j++)bind.place(new T.TorusGeometry(.051-j*.004,.00085,5,48),'d4bd87',.006,.0323,.026-j*.003,9).rotation.x=Math.PI/2
 }
 const vessel=new T.Group();root.add(vessel);vessel.position.set(.033,0,-.227);
 oliveSprig(vessel,.88)
}

""")])
rewrite('sanitary-walk',[
(' // Toothbrush dock',' // Thick charcoal',''),
(' box(-.163,.008,-.058',' box(-.312,.325',""" // Pair of folded cotton towels and a fitted wood tray.
 for(const sign of [-1,1]){
  box(.034+sign*.158,.018,.177,.01,.032,.174,'947050',.002);
  box(.034,.018,.177+sign*.082,.307,.032,.01,'a6805e',.002)
 }
 box(.034,.005,.177,.31,.009,.168,'846449',.002);
 for(let i=0;i<3;i++){
  const x=-.063+.096*i,h=[.146,.21,.115][i],y=.009;
  disc(x,y+h*.46,.175,.034,h*.92,['414c42','c3ad8b','f4eee4'][i],'y',8);
  disc(x,y+h*.96,.175,.017,h*.09,'b7aa96','y',8,.034);
  disc(x,y+h+.015,.175,.018,.032,'323239','y',8);
  disc(x,y+h*.42,.175,.0346,h*.37,'eee9dc','y');
  disc(x,y+h*.32,.175,.035,.004,'918469','y')
 }
 for(let i=0;i<2;i++){
  const c=i?'ede7dc':'849692',y=.036+i*.069;
  box(.034,y,-.115,.308,.071,.238,c,.021,6);
  for(let j=0;j<2;j++)box(-.116,y,-.04+j*.009,.009,.053,.004,'cec8b9',.002,6)
 }
"""),
(' cord([[-.31,.325,.338]',"\n}",'')])
