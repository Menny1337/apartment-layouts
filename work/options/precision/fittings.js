// One quartz slab over a pair of inset bowls. The short steel bridge and
// rolled perimeter follow IMG_7256. Both centers come from the plan.
function fitDeck(source){
 const counter=source.getObjectByName('Kitchen counter');
 if(!counter)return;
 for(const o of [...counter.children]){
  if(o.material?.name==='958d83'&&Math.abs(o.getWorldPosition(new T.Vector3()).y-.89)<.002)counter.remove(o)
 }
 const centers=[1,2].map(i=>model.parts.find(row=>row[0]==='Stainless sink '+i)[2][0][0]);
 const base=fixtureFrame(counter,0,0,5.95);
 const {place,box,disc}=millwork(base);
 const slab=new T.Shape();
 slab.moveTo(-2.28,-.33);slab.lineTo(-2.28,.33);slab.lineTo(2.29,.33);slab.lineTo(2.29,-.33);slab.closePath();
 for(const x of centers){
  const p=new T.Path();
  for(let j=0;j<4;j++){
   const a=j*Math.PI/2;
   p.absarc(x+(j===0||j===3?.144:-.144),j<2?.1585:-.1585,.042,a,a+Math.PI/2,false)
  }
  p.closePath();slab.holes.push(p)
 }
 const geo=new T.ExtrudeGeometry(slab,{depth:.04,bevelEnabled:false,curveSegments:10});
 geo.rotateX(-Math.PI/2);
 place(geo,'9b9084',0,.87,0,32);
 const x=(centers[0]+centers[1])/2;
 box(x,.911,0,.036,.004,.348,'a0a09b',.001,30);
 // A sponge basket straddles the divider at the front, clear of both jets.
 if(model===existing){
  const z=-.089;
  box(x,.912,z,.064,.006,.114,'adaaa2',.002);
  box(x+.029,.895,z,.004,.036,.114,'adaaa2',.002);
  box(x-.03,.881,z,.006,.068,.114,'adaaa2',.002);
  box(x-.081,.843,z,.106,.008,.114,'93918a',.003);
  for(const dir of [-1,1])box(x-.081,.877,z+dir*.055,.106,.065,.006,'aba89e',.002);
  box(x-.132,.877,z,.006,.065,.114,'a39f96',.002);
  box(x-.077,.879,z,.072,.051,.095,'e4d792',.009);
  box(x-.077,.906,z,.072,.006,.095,'777f4d',.003);
  disc(-1.503,.844,-.085,.032,.152,'497946','y',8,.028);
  disc(-1.503,.927,-.085,.017,.023,'ba3324','y',8)
 }
}

function oledDetail(source){
 const tv=source.getObjectByName('Sony BRAVIA XR-77A80K');if(!tv)return;
 const ref=tv.children.find(o=>o.material?.name==='243449');
 const face=ref.getWorldPosition(new T.Vector3());
 const root=fixtureFrame(tv,face.x-.0005,face.y-.5,face.z,-Math.PI/2);
 const {box,cord,place}=millwork(root);
 for(const side of [-1,1]){
  box(side*.8607,.499,-.005,.0006,.992,.005,'35363a',0,7);
  for(let j=0;j<51;j++)box(side*.8207,.136+j*.0087,-.016,.0006,.004,.009,'0e0f11')
 }
 for(let j=0;j<110;j++)box((j-54.5)*.010,.6002,-.038,.006,.0004,.021,'101114');
 const badge=printedFinish(256,56,(g,w,h)=>{
  g.fillStyle='#17181a';g.fillRect(0,0,w,h);g.fillStyle='#b2b2af';g.font='bold 45px Georgia';g.fillText('SONY',33,44)
 });
 place(new T.PlaneGeometry(.036,.008),badge,-.827,.007,-.0008);
 for(const side of [-1,1]){
  cord([[side*.58,.26,-.054],[side*.54,.154,-.069],[side*.43,.108,-.073],[side*.22,.176,-.086],[side*.13,.236,-.083]],.003,'131419');
 }
}
