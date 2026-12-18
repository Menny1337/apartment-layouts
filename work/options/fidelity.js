// Walk-only details. All points live in the movable furniture's local frame.
function dressWalk(source){
 const V=T.Vector3,{sin,cos,abs,exp,pow,PI}=Math;
 function patch(nx,ny,fn,reverse=false){
  const g=own(new T.BufferGeometry()),arr=[],uv=[],idx=[];
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const u=i/nx,v=j/ny;
   arr.push(...fn(u,v));uv.push(u,v);
   const a=j*(nx+1)+i,b=a+nx+1;
   if(i<nx&&j<ny)idx.push(...(reverse?[a,b,a+1,b,b+1,a+1]:[a,a+1,b,b,a+1,b+1]))
  }
  g.setAttribute('position',new T.Float32BufferAttribute(arr,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g
 }
 function add(ref,g,material=ref.material,kind=2){
  const obj=new T.Mesh(g,material);
  obj.position.copy(ref.position);obj.quaternion.copy(ref.quaternion);
  obj.userData={fine:true,fabricKind:kind};ref.parent.add(obj);return obj
 }
 function seam(ref,points,r=.002,closed=true,material=ref.material){
  return add(ref,own(new T.TubeGeometry(new T.CatmullRomCurve3(points,closed),Math.max(12,points.length*2),r,5,closed)),material)
 }
 function size(m){
  if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
  return m.geometry.boundingBox.getSize(new V())
 }
 function pillow(m,s,bed,k,print){
  const w=bed?.748:s.z,h=bed?.473:s.y,d=bed?.197:s.x;
  const seed=k*3.84,original=model===existing;
  if(!bed){
   m.rotation.z=.31+.07*sin(k*5);
   m.rotation.x=.124*sin(k*7.9);
   m.position.y=.451+h*.461+(original?-.005:.006);
   if(original){
    const poses=[[-.23,-.16],[-.065,.08],[.225,.123],[.06,-.112]];
    const [yaw,roll]=poses[k-14]||[0,0];
    m.rotation.y=yaw;m.rotation.x=roll;
    m.position.x+=k%2?.037:-.022;
    if(k===14)m.material=mat('d4a13a');
    if(k===17)m.material=stripedCase('d8cbb1','8e836c')
   }
  }else{
   const left=m.position.x<0;
   m.position.set(left?-.388:.388,original?.625:.63,original?-.735:-.712);
   m.rotation.set(original?.30:.345,left?-.022:.023,left?.009:-.008);
   m.material=print||borderCase(left,true)
  }
  function surface(u,v,side){
   const x=2*u-1,y=2*v-1,dx=Math.max(0,1-x*x),dy=Math.max(0,1-y*y);
   const fullness=pow(dx*dy,bed?.365:.401);
   const dist=Math.min(dx,dy);
   const crown=fullness*(.91+.09*cos(3*y+seed)+.05*sin(x*4+y));
   // Localised fabric compression where the filled centre meets the seam.
   function pinch(a,b,t){
    const q=a+.035*sin(8*a+t)+.14*b*cos(t);
    return exp(-4.8*b)*(.8*sin(q*29+t)+.37*sin(q*53-3*t)+.16*sin(q*92))
   }
   const fold=(pinch(x,dy,seed)+pinch(y,dx,seed+2))*.014*pow(dx*dy,.23);
   const dish=exp(-14*((x-.08*sin(seed))**2+(y+.11)**2));
   const soft=bed?.011:.017;
   const a=x*w*.5*(1.-.039*dy)+.004*sin(6*y+seed)*x*x;
   let b=y*h*.5*(1.-.043*dx)+.005*sin(x*5+seed)*y*y;
   if(!bed)b-=(k%2?.022:.011)*exp(-27*(x-.11)**2)*Math.max(y,0)**3;
   const rim=.004*exp(-((dist-.12)**2)/.002);
   const depth=side*(.57*d*crown+fold-.007*dish-rim)+soft*(.48*sin(x*4+y*3+seed)+.86*x*y);
   // Settle the underside into the sheet, with a soft bend at the wall.
   if(bed){
    const rise=depth-.042*Math.max(y,0)**3*(.74+.26*dx)-.018*x*x;
    // Flatten only the filled underside where it settles on the sheet.
    const floor=(-m.position.y+.516+b*sin(m.rotation.x))/cos(m.rotation.x);
    return [a,Math.max(floor,rise),-b+.016*Math.max(y,0)**3]
   }
   return bed?[a,depth,-b]:[depth,b,-a]
  }
  m.geometry=patch(54,40,(u,v)=>surface(u,v,1));m.userData.fine=true;
  m.userData.fabricKind=20;
  add(m,patch(54,40,(u,v)=>surface(u,v,-1),true),m.material,20);
  function contour(t,radius,color){
   const edge=[];
   for(let j=0;j<4;j++)for(let i=0;i<28;i++){
    const a=t+(1-2*t)*i/28;
    edge.push(new V(...surface(...[[a,t],[1-t,a],[1-a,1-t],[t,1-a]][j],t?1:0)))
   }
   seam(m,edge,radius,true,color)
  }
  const trim=bed?'e6dfd2':original?['b88724','c7bba7','43434c','c9bc9c'][k-14]:'9a8568';
  contour(0,.0025,mat(trim||'aca18e'));
  if(bed){
   for(const inset of [.034,.043])contour(inset,.001,mat('d1c8bb'));
   clothShade(m,(x,y,z)=>.76+.24*T.MathUtils.smoothstep(y,.55,.695));
   if(print){
    const uv=m.geometry.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*1.17+(k%2)*.47,uv.getY(i)*.76)
   }
  }
 }

 function upholstery(m,s,back,seed){
  const w=back?s.y:s.x,h=s.z,d=back?s.x:s.y,r=Math.min(d*.36,.066);
  const g=m.geometry=own(tailoredBox(s.x,s.y,s.z,r,back?49:44));
  const pos=g.attributes.position,phase=seed*1.79;
  const form=(x,y,z)=>{
   const a=2*x/w,b=2*y/h,c=2*z/d;
   const A=Math.max(0,1-a*a),B=Math.max(0,1-b*b);
   const bulk=pow(A*B,.62);
   const seatDip=exp(-5*((a+.1)**2+(b-.14)**2));
   const gather=sin(b*22+3*a+phase)*exp(-A*6)*B+cos(a*31+4*b+phase)*exp(-B*7)*A;
   const across=.0043*sin(9*b+phase+a)*bulk+.0017*sin(25*a+6*b+phase);
   const gap=(1-Math.min(A,B));
   const dent=exp(-12*((a+.12)**2+(b-.08*cos(phase))**2));
   const tuck=.009*gap*bulk*(sin(37*a+7*b+phase)*exp(-B*5)+sin(26*b+9*a+phase)*exp(-A*6));
   const loft=back?.065*bulk-.023*dent+tuck:.041*bulk-.025*seatDip+tuck;
   
   const front=z+Math.max(0,c)*(loft+across+gather*.009);
   if(back)return new V(front-.21*x,x+(.008*sin(7*b+phase)-.014*b*b+.004*cos(16*b))*a*a,y-.006*sin(a*5+phase)*b*b);
   return new V(x+.003*cos(b*6+phase)*a*a,front,y+.002*sin(a*6+phase)*b*b)
  };
  for(let i=0;i<pos.count;i++){
   const v=back?form(pos.getY(i),pos.getZ(i),pos.getX(i)):form(pos.getX(i),pos.getZ(i),pos.getY(i));
   pos.setXYZ(i,v.x,v.y,v.z)
  }
  foamNormals(g);m.userData.fabricKind=11;
  m.userData.contactReceiver=true;
  const trim=mat(model===existing?'575557':'a99a88');
  const path=weltLoop(w-.001,h-.001,r,(x,y)=>form(x,y,d*.5-r+.002));
  const piping=seam(m,path,.0034,true,trim);
  const seam2=seam(m,weltLoop(w-.001,h-.001,r,(x,y)=>form(x,y,-d*.5+r-.002)),.0025,true,trim);
  if(back)seam2.rotation.z=.018*sin(phase);
  piping.userData.fabricKind=11;
  if(back){
   m.rotation.z= .018*sin(phase);
   piping.rotation.copy(m.rotation)
  }
 }
 for(const name of ['Linen sofa','Sectional sofa','Ottoman','Double bed']){
  const group=source.getObjectByName(name);
  if(!group)continue;
  const pillows=[];
  const bed=name==='Double bed',percale=bed&&model===existing?botanicalPercale():null;
  for(const [k,m] of [...group.children].entries()){
   if(!m.isMesh)continue;
   const s=size(m);
   if(name==='Ottoman'){
    if(s.z>.85){
     m.userData.fabricKind=11;
     const base=add(m,own(new RoundedBoxGeometry(s.x-.012,.17,s.z-.01,3,.041)),mat('797977'),11);
     base.position.y=.142;base.userData.fine=false;
     m.position.y=.333;s.y=.231;
     upholstery(m,s,false,k)
    }
    continue
   }
   if(bed){
    if(percale){
     if(abs(s.x-1.645)<.003)m.material=percale;
     
    }
    if(abs(s.x-.67)<.01&&abs(s.y-.145)<.01){pillow(m,s,true,k,percale);pillows.push(m)}
    else if(abs(s.x-1.62)<.002&&s.y>.24){
     m.geometry=own(foamNormals(tailoredBox(s.x,s.y,s.z,.068,64)));
     m.userData.contactReceiver=true;m.userData.fabricKind=20;m.material=mat('eeeae2');
     for(const dy of [-.065,.063])seam(m,weltLoop(s.x,s.z,.07,(x,z)=>new V(x,dy,z)),.0024,true,mat('c4b8a6'))
    }
    else if(abs(s.x-1.645)<.003&&s.y>.1)cover(m);
   }else if(s.x<.21&&s.z>.30&&s.z<.55){
    if(model===existing){
     const i=k-14;
     if(i>=0&&i<4){
      m.position.y=.644;
      m.position.x+=i%2?-.014:-.027;
      m.position.z+=[-.016,-.046,-.08,.052][i];
      m.rotation.y=[-.09,.14,.095,-.14][i]
     }
    }
    pillow(m,s,false,k);pillows.push(m);
   }
   else if(s.z>.78&&s.z<1.15&&s.x<.25&&s.y>.35)upholstery(m,s,true,k);
   else if(s.z>.78&&s.z<1.15&&s.x>.75&&s.y<.2)upholstery(m,s,false,k);
   else if(s.y>.3&&s.z<.25&&s.x>.9){
    const r=.046;
    m.geometry=own(foamNormals(tailoredBox(s.x,s.y,s.z,r,33)));m.userData.fabricKind=11;
    for(const side of [-1,1]){
     const welt=weltLoop(s.x-.002,s.y-.002,r,(x,y)=>new V(x,y,side*(s.z*.5-r)));
     seam(m,welt,.0026,true,mat(model===existing?'565456':'606257'))
    }
   }
  }
  if(pillows.length)clothContact(group,pillows)
 }
 function cover(m){
  // One continuous panel. Roll over each mattress edge and ease excess
  // cloth into the corners, keeping the timber rail visible underneath.
  const r=.091,arc=r*PI/2;
  const bend=a=>a<=0?a:r*sin(Math.min(a/r,PI*.5));
  const fall=a=>a<=0?0:r*(1-cos(Math.min(a/r,PI*.5)))+Math.max(0,a-arc);
  const smooth=a=>T.MathUtils.smoothstep(a,0,1);
  function surface(u,v){
   const raw=(2*u-1)*1.027,along=1.735*(1-v);
   const side=abs(raw)-.748,end=along-1.397;
   const x=Math.sign(raw)*(.748+bend(side)),z=bend(end)+.668;
   const a=smooth(side/.16),b=smooth(end/.20);
   const sag=Math.hypot(fall(side),fall(end))-.053*a*b;
   const wave=raw+.023*sin(4*along+2*raw);
   const loft=.010*sin(8.7*wave+.87)**2*sin(8.65*along+.32)**2;
   const roll=.004*cos(13*wave+along*3)+.003*sin(24*wave+sin(6*along))+.003*cos(16*along+3*raw);
   const edge=exp(-((abs(raw)-.755)**2)/.019);
   const pleat=edge*(.007*cos(39*along+raw*4)+.004*sin(61*along+6*wave));
   const turn=.018*exp(-((along-.092)**2)/.005)-.042*exp(-along*38)-.007*exp(-((along-.218)**2)/.0005);
   const fill=.636+loft+roll+turn+pleat-sag-.014*(raw*raw);
   const corner=sin(32*along-29*abs(raw))*a*b;
   return [x+Math.sign(raw)*(.011*a*sin(25*along+raw)+.017*corner),
           fill-m.position.y,z+.006*sin(7*raw+z*3)+.012*b*sin(24*wave)+.012*corner]
  }
  m.geometry=patch(136,116,surface);m.userData.fine=true;
  m.userData.fabricKind=20;m.userData.turnUnder=true;
  const uv=m.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*3.24,uv.getY(i)*2.76);
  clothShade(m,(x,y,z)=>1-.23*exp(-((z+.218)**2)/.00065)-.115*exp(-((z-.97)**2)/.003));
  // Rolled cotton turn-back and twin rows of fine topstitching.
  const cuff=(u,v)=>{
   const p=surface(u,.879+.121*v);
   p[1]+=.008+.008*sin(PI*v)+.004*cos(16*u+v*2);
   p[0]*=1.004;return p
  };
  const pearl=mat('faf7ef'),thread=mat('d4cec1');
  const lining=add(m,patch(122,22,cuff),pearl,20);
  clothShade(lining,(x,y,z)=>1-.24*exp(-((z+.414)**2)/.005));
  for(const v of [0,.052,.083,1]){
   seam(m,Array.from({length:125},(_,i)=>new V(...cuff(i/124,v))),v===0?.005:v===1?.003:.0011,false,v===0||v===1?pearl:thread)
  }
  for(const t of [0,1]){
   seam(m,Array.from({length:137},(_,i)=>new V(...surface(i/136,t))),.005,false,pearl);
   seam(m,Array.from({length:117},(_,i)=>new V(...surface(t,i/116))),.0035,false,pearl);
   add(m,patch(136,5,(u,v)=>{
    const [x,y,z]=surface(u,t);return [x,y-v*(t?.078:.012),z+(t?-1:1)*.004*sin(v*PI)]
   },t===0),pearl,20);
   add(m,patch(122,3,(u,v)=>{
    const p=cuff(u,t);p[1]-=v*.017;return p
   },t===0),pearl,20)
  }
 }
 // Thin reverse faces close the overhangs when viewed from below.
 for(const m of source.getObjectByName('Double bed')?.children.slice()||[]){
  if(!m.userData.turnUnder)continue;
  const inner=add(m,own(m.geometry.clone()));
  const index=inner.geometry.index.array;
  for(let k=0;k<index.length;k+=3)[index[k+1],index[k+2]]=[index[k+2],index[k+1]];
  inner.geometry.computeVertexNormals()
 }
 // The living-room soft furnishings and shutters are animated separately.
 const curtains=source.getObjectByName('Window returns');
 if(curtains)curtains.clear();
 const frame=source.getObjectByName('Window / Living glazing');
 if(frame)for(const part of [...frame.children]){
  const size=part.geometry.parameters;
  if(part.material.name==='edece8'||(part.material.name==='fbfaf6'&&(
    Math.abs(part.position.y-1.188)<.002||
    (size?.height>2&&Math.abs(part.getWorldPosition(new V()).x+1.89)<.02))))frame.remove(part)
 }
 const tree=source.getObjectByName('Window tree');
 if(tree){
  const trunk=tree.children[2];
  for(const [i,m] of [...tree.children].slice(3).entries()){
   const tip=m.position.clone(),root=trunk.position.clone();root.y=tip.y-.22;
   const mid=root.clone().lerp(tip,.55);mid.y-=.044;
   seam(trunk,[root,mid,tip].map(p=>p.clone().sub(trunk.position)),.005,false);
   // Alternate leaf pairs along the branch, varying roll and tip inclination.
   for(let j=0;j<11;j++){
    const f=(j+1)/11,base=mid.clone().lerp(tip,f);
    const a=i*2.4+j*2.39,len=.126+.055*cos(i*7.35+j*4.7),tilt=.78*sin(5*i+j*1.37)+.24;
    const leaf=add(trunk,patch(6,9,(u,v)=>{
     const x=(u-.5)*.074*pow(Math.max(0,sin(PI*v)),.65);
     return [x,len*(tilt*v+.29*sin(PI*v))+.35*abs(x)+.14*x*sin(a),-v*len]
    }),m.material,4);
    leaf.position.copy(base);leaf.rotation.y=a;
    const back=add(leaf,own(leaf.geometry.clone()),m.material,4);
    const index=back.geometry.index.array;
    for(let k=0;k<index.length;k+=3)[index[k+1],index[k+2]]=[index[k+2],index[k+1]];
    back.geometry.computeVertexNormals()
   }
   tree.remove(m)
  }
 }
 // Upholstered chairs follow the original seat, back, and wheel centres.
 // Work in the frame of each part so desk rotation still works in the editor.
 function trim(ref,g,x,y,z,col,kind=0){
  const detail=add(ref,own(g),typeof col==='string'?mat(col):col,kind);
  detail.position.add(new V(x,y,z).applyQuaternion(ref.quaternion));
  return detail
 }
 function twin(ref){
  const back=add(ref,own(ref.geometry.clone()),ref.material,ref.userData.fabricKind);
  const I=back.geometry.index.array;
  for(let k=0;k<I.length;k+=3)[I[k+1],I[k+2]]=[I[k+2],I[k+1]];
  back.geometry.computeVertexNormals();
  return back
 }
 for(const name of ['Office chair','Desk chair']){
  const group=source.getObjectByName(name);
  if(!group)continue;
  for(const part of [...group.children]){
   if(!part.isMesh)continue;
   const s=size(part),near=(a,b)=>abs(a-b)<.003;
   if(name==='Desk chair'&&model===existing&&s.x<=.061&&part.position.y>.54){group.remove(part);continue}
   if(near(s.x,.50)&&near(s.y,.48)){
    const g=part.geometry=own(tailoredBox(.494,.468,.072,.034,26)),p=g.attributes.position;
    for(let j=0;j<p.count;j++){
     const u=p.getX(j)/.247,v=p.getY(j)/.234;
     const taper=1-.062*v-.089*v*v;
     p.setXYZ(j,.247*u*taper,.234*v-.018*u*u*Math.max(v,0),
      p.getZ(j)+.069*u*u-.045*v+.025*cos(3.12*v+.94))
    }
    foamNormals(g);part.userData.fabricKind=6;
    const edge=weltLoop(.493,.467,.034,(x,y)=>{
     const u=x/.247,v=y/.234;
     return new V(x*(1-.062*v-.089*v*v),y-.018*u*u*Math.max(v,0),
      .003+.069*u*u-.045*v+.025*cos(3.12*v+.94))
    });
    seam(part,edge,.0023,true,mat('38383b'));
    // Rear support bracket and paired lumbar rails.
    trim(part,new RoundedBoxGeometry(.16,.12,.024,3,.011),0,-.106,-.065,'1e2022');
    for(const side of [-1,1]){
     const pts=[new V(0,-.308,.16),new V(.028*side,-.277,-.039),new V(.04*side,-.11,-.083),new V(.11*side,-.034,-.043)];
     seam(part,pts,.0115,false,mat('222326'))
    }
   }else if(near(s.x,.52)&&near(s.z,.52)){
    const g=part.geometry=own(tailoredBox(.515,.111,.515,.05,23)),p=g.attributes.position;
    for(let j=0;j<p.count;j++){
     const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
     const saddle=y>0?(.016*(x*x/.066)-.012*cos(z*8))*y/.056:0;
     p.setXYZ(j,x*(1-.042*cos(z*14)),y+saddle,z-.014*x*x/.066)
    }
    foamNormals(g);part.userData.fabricKind=6;
    trim(part,new RoundedBoxGeometry(.324,.047,.338,3,.022),0,-.074,-.012,'242528');
    trim(part,new T.CylinderGeometry(.008,.008,.206,10).rotateZ(PI/2),.143,-.106,.036,'393a3b');
    trim(part,new RoundedBoxGeometry(.052,.018,.084,3,.008),.243,-.107,.047,'242528')
   }else if(near(s.x,.044)&&near(s.y,.055)){
    for(const side of [-1,1]){
     trim(part,new T.CylinderGeometry(.027,.027,.014,20).rotateZ(PI/2),side*.015,0,0,'171819');
     trim(part,new T.CylinderGeometry(.013,.013,.002,18).rotateZ(PI/2),side*.022,0,0,'333436')
    }
    trim(part,new RoundedBoxGeometry(.018,.032,.041,3,.006),0,.009,0,'242528');
    group.remove(part)
   }else if(near(s.x,.058)&&near(s.y,.4)){
    trim(part,new T.CylinderGeometry(.044,.047,.088,24),0,-.149,0,'232426');
    trim(part,new T.CylinderGeometry(.031,.031,.09,24),0,.088,0,'72777b');
    trim(part,new T.CylinderGeometry(.037,.037,.03,24),0,.126,0,'181a1d')
   }else if(near(s.z,.24)&&near(s.y,.028)){
    part.geometry=own(new RoundedBoxGeometry(.066,.032,.239,4,.015));part.userData.fabricKind=6
   }
  }
 }
 // Two short pleated curtain returns in Room 2, with an actual bottom hem.
 const pair=source.getObjectByName('Room 2 curtain');
 if(pair){
  const panels=pair.children.filter(o=>o.isMesh&&size(o).y>1.9).sort((a,b)=>a.position.z-b.position.z);
  for(let i=0;i<panels.length;i+=5){
   const run=panels.slice(i,i+5),p=run[0];
   if(run.length!==5)continue;
   p.position.z=(run[0].position.z+run[4].position.z)/2;
   p.position.x=run.reduce((v,r)=>v+r.position.x,0)/5;
   const point=(u,v)=>{
    const phase=u*PI*5+.66*(1-v)*sin(6*u+v*3);
    return [.029*sin(phase)+.005*sin(phase*2+.63),(v-.5)*1.96-.004*sin(8*u),.18*(u-.5)*(1+.06*(1-v))]
   };
   p.geometry=patch(38,22,point);p.userData.fabricKind=3;
   twin(p);seam(p,Array.from({length:40},(_,j)=>new V(...point(j/39,.012))),.0022,false);
   for(const rest of run.slice(1))pair.remove(rest)
  }
 }
 // Folded, veined leaves hang off the original stems instead of ellipsoids.
 for(const name of ['Trailing plant by AC','Media console','Entry storage','Three oak shelves','Kitchen counter','Media credenza','Kitchen return','Studio shelf']){
  const group=source.getObjectByName(name);
  if(!group)continue;
  let number=0;
  const trailing=name==='Trailing plant by AC',potted=name==='Media console';
  for(const leaf of [...group.children]){
   if(!leaf.isMesh||leaf.geometry.type!=='SphereGeometry')continue;
   const color=leaf.material.color,s=size(leaf);
   if(color.g<1.11*color.r||color.g<1.17*color.b||Math.max(s.x,s.z)>.21||s.x<.014)continue;
   const a=number++*2.4,b=sin(a*3.71)*.5+.5;
   const width=potted?.064+.019*b:trailing?.042+.014*b:Math.max(.032,s.z);
   const length=potted?.099+.034*b:trailing?.059+.018*b:Math.max(.048,s.y*1.32);
   // Heart-shaped lobes at the stem and a curled, pointed tip.
   function blade(u,v){
    const q=u*2-1,r=sin(PI*pow(v,.71));
    const side=q*width*.5*pow(Math.max(0,r),.68);
    const rib=-.13*abs(side)+.016*sin(v*3.15)-.012*v*v;
    return [side,rib+.004*q*sin(v*5+a),length*(v-.46)-.013*abs(q)*exp(-5*v)]
   }
   leaf.geometry=patch(6,9,blade);leaf.userData={fine:true,fabricKind:4};
   leaf.rotation.order='YXZ';
   leaf.rotation.y=a;
   leaf.rotation.x=trailing?.76+.66*b:(potted?-.28+b*.84:-.75+b*.95);
   leaf.rotation.z=sin(a*.48)*.42;
   twin(leaf);
   if(potted||trailing){
    const v=Array.from({length:6},(_,j)=>new V(...blade(.5,j/6)));
    seam(leaf,v,.00072,false,mat('667644'))
   }
  }
 }
 // A woven grille under the speaker badges, plus a softly rounded edge.
 const stereo=source.getObjectByName('Record cabinet');
 if(stereo)for(const unit of [...stereo.children]){
  const s=size(unit);
  if(abs(s.x-.259)<.003&&abs(s.y-.29)<.003){
   trim(unit,new RoundedBoxGeometry(.012,.265,.169,4,.006),-.129,0,0,'262427',6);
   trim(unit,new T.CylinderGeometry(.006,.006,.0015,16).rotateZ(PI/2),-.136,-.113,0,'a89571')
  }
 }
 for(const panel of source.getObjectByName('Refrigerator')?.children||[]){
  if(panel.material.name==='b1acaa')panel.userData.fabricKind=7
 }

 // The small open rack to the left of the raised counter in IMG_7218.
 // The two tiers and towels stay inside the existing countertop footprint.
 if(choice===0){
  const peninsula=source.getObjectByName('Laundry peninsula');
  const counter=peninsula?.children.find(o=>o.isMesh&&abs(size(o).x-1.04)<.001&&abs(size(o).y-.04)<.002);
  if(counter){
   const ox=-.212,oz=-.395;
   const slab=(dx,y,dz,w,h,d,c,rad=.002,kind=0)=>{
    const m=trim(counter,new RoundedBoxGeometry(w,h,d,2,rad),ox+dx,.020+y,oz+dz,c,kind);
    return m
   };
   for(const dz of [-.143,.143])slab(0,.115,dz,.427,.229,.013,'e7e5df');
   for(const y of [.009,.12,.232])slab(0,y,0,.427,.014,.30,'fbfaf6');
   for(const [y,color,ang] of [[.036,'ebe6d9',.04],[.077,'c4b5a3',-.036],[.147,'a9553c',-.05],[.187,'eee9df',.043]]){
    const cloth=slab(0,y,0,.35,.038,.27,color,.015,2);cloth.rotateY(ang);
    const border=[];
    for(let i=0;i<16;i++)border.push(new V(-.173,-.003+sin(i*1.28)*.001,(i/15-.5)*.242));
    seam(cloth,border,.0021,false,mat('b5ab9b'))
   }
   // Coffee tins, tapered diffuser bottle, and reeds.
   for(const [j,color] of ['7e3725','26282a'].entries()){
    const dx=-.116+.115*j;
    trim(counter,new T.CylinderGeometry(.046,.045,.108,28),ox+dx,.314,oz+.024,color);
    trim(counter,new T.CylinderGeometry(.047,.047,.01,28),ox+dx,.372,oz+.024,'302b22');
    trim(counter,new T.CylinderGeometry(.0465,.0465,.023,28),ox+dx,.314,oz+.024,'cfc2a1')
   }
   const base=new V(ox+.118,.313,oz+.022);
   trim(counter,new T.CylinderGeometry(.042,.048,.103,26),base.x,base.y,base.z,'927254');
   trim(counter,new T.CylinderGeometry(.017,.04,.025,26),base.x,base.y+.064,base.z,'7c5f42');
   trim(counter,new T.CylinderGeometry(.018,.018,.017,26),base.x,base.y+.083,base.z,'4b3a30');
   for(let i=0;i<6;i++)seam(counter,[base.clone().add(new V(0,.089,0)),base.clone().add(new V(.056*sin(i*2.4),.264+i*.007,.052*cos(i*2.4)))],.00145,false,mat('bb9962'));
  }
 }

}
