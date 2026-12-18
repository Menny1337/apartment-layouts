from pathlib import Path
def old(n):return Path('linen/old/'+n).read_text()
def save(n,s):Path(n).write_text(s)
def sub(s,a,b,x):
 i=s.index(a);j=s.index(b,i);return s[:i]+x+s[j:]
s=old('viewer.js')
s=sub(s,'  add(2.575,4.09','  for(const x of [1.86','')
s=sub(s,'newBed.push([2.575','for(const x of [-3.22','')
save('viewer.js',s)
s=old('web.py')
s=s.replace("const throwColor=proposed===studio?'995e42':'535945';\\n","").replace(""".replace(",'535945',.01",",throwColor,.01")""","")
save('web.py',s)
s=old('fidelity.js')
s=sub(s,' function pillow(m,s,bed,k,accent=false){','  const seed=', ''' function pillow(m,s,bed,k,print){
  const w=bed?.748:s.z,h=bed?.473:s.y,d=bed?.197:s.x;
''')
s=sub(s,'  }else if(accent){','  function surface(u,v,side)', '''  }else{
   const left=m.position.x<0;
   m.position.set(left?-.388:.388,original?.674:.672,original?-.786:-.75);
   m.rotation.set(original?.39:.41,left?-.022:.023,left?.009:-.008);
   m.material=print||borderCase(left,true)
  }
''')
s=s.replace('if(bed&&!accent)','if(bed)').replace('accent?22:20','20').replace("const trim=bed?(accent?'c3b489':original?'877c6f':'bdb197'):", "const trim=bed?'e6dfd2':")
s=s.replace("if(bed)contour(.033,.00115,mat(original?'c1b29d':'e0d3bd'))", """if(bed){
   for(const inset of [.034,.043])contour(inset,.001,mat('d1c8bb'));
   clothShade(m,(x,y,z)=>.76+.24*T.MathUtils.smoothstep(y,.55,.695));
   if(print){
    const uv=m.geometry.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*1.17+(k%2)*.47,uv.getY(i)*.76)
   }
  }""")
s=s.replace('if(abs(s.z-.434)<.005)m.material=mat(\'888158\');','').replace('pillow(m,s,true,k);','pillow(m,s,true,k,percale);')
s=sub(s,'cover(m,false);','   }else if(s.x<.21','cover(m);\n')
s=sub(s,'  if(bed&&pillows.length){','  if(pillows.length)','')
s=sub(s,' function cover(m,throwOver){',' // Thin reverse faces', ''' function cover(m){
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
''')
save('fidelity.js',s)
s=old('furnishings.js').replace('#f2efe5','#f7f5ef').replace("'#606858','#91927b','#7d8073','#424f44','#9f9d88','#606552','#9a9184'","'#99968f','#bebbb3','#aea99f','#827e77','#c5c2ba','#918f88','#aaa599'").replace('#787966','#a09c93').replace('i<68;i++','i<52;i++',1)
save('furnishings.js',s)
s=old('walk.js').replace('for(const [a,b,c,d,lo,hi,struct] of boxes){','for(const [a,b,c,d,lo,hi,struct,rad=.16] of boxes){').replace('  const rad=.16;','')
s=s.replace(' const aabb=new T.Box3()',""" // Use the actual frame footprint. Overhanging fabric and the broad
 // bounding box of a rotated mirror shouldn't close the aisle.
 const bed=source.getObjectByName('Double bed');
 function footprint(matrix,halfWidth,halfDepth,lo,hi,radius){
  const center=new T.Vector3().setFromMatrixPosition(matrix);
  const axis=new T.Vector3(1,0,0).transformDirection(matrix);
  // Rasterize thin slices in the part's local frame so rotations and moves
  // in the layout editor carry over into Walk.
  const slices=Math.abs(axis.x*axis.z)<.0001?1:Math.ceil(halfWidth*100);
  const step=halfWidth/slices;
  const dx=Math.abs(axis.x)*step+Math.abs(axis.z)*halfDepth;
  const dz=Math.abs(axis.z)*step+Math.abs(axis.x)*halfDepth;
  for(let i=0;i<slices;i++){
   const t=(2*i+1)*step-halfWidth,x=center.x+t*axis.x,y=-center.z-t*axis.z;
   boxes.push([x-dx,y-dz,x+dx,y+dz,lo,hi,false,radius])
  }
 }
 if(bed)footprint(bed.matrixWorld,.815,1.035,.055,.64,.074);
 const aabb=new T.Box3()""")
s=s.replace("if(layer!=='Floors'&&o.parent!==source&&!o.userData.trim)boxes.push([a.x,-b.z,b.x,-a.z,a.y,b.y,struct]);","""if(layer!=='Floors'&&o.parent!==source&&!o.userData.trim&&o.parent!==bed){
   if(o.parent.name==='Angled mirror'){
    const dim=o.geometry.boundingBox.getSize(new T.Vector3());
    footprint(o.matrixWorld,dim.x/2,dim.z/2,a.y,b.y,.11)
   }else{
    const fitted=['Bay fittings','Bedroom end panel','Angled bay'].includes(o.parent.name);
    boxes.push([a.x,-b.z,b.x,-a.z,a.y,b.y,struct,fitted?.11:.16])
   }
  }""")
save('walk.js',s)
s=old('walk-light.glsl').replace('            bounce+=w*(.84/(1.+.6*abs(x-3.9)));',"""            bounce+=w*(.84/(1.+.6*abs(x-3.9)));
            // Broad daylight through the recessed bedroom window, softened
            // by the slats. Project the opening onto the folds and floor.
            float reach=max(0.,3.92-x);
            vec2 hit=vec2(z-.13*reach,y+reach*.73);
            vec2 edgeDist=abs(hit-vec2(-4.11,1.625))-vec2(.51,.384);
            float penumbra=.035+.19*reach;
            float skyPatch=1.-smoothstep(-penumbra,penumbra,max(edgeDist.x,edgeDist.y));
            float sideDot=max(dot(n,normalize(vec3(1.,.73,-.13))),0.);
            float blades=1.-.18*exp(-3.5*reach)*(.5+.5*cos(hit.y*104.));
            cool+=w*skyPatch*sideDot*blades*.82;
            bounce+=w*.18*exp(-abs(z+4.11)*1.5-reach*.65);
""").replace('          rgb+=sqrt(albedo)*(grazing',"""          if(F.z>19.5&&F.z<21.5){
            vec3 lightDir=normalize(vec3(3.92,1.72,-4.11)-P);
            float lift=max(0.,dot(n,lightDir));
            float fiber=pow(1.-abs(dot(n,v)),2.4);
            float nearWindow=exp(-.48*max(3.92-x,0.));
            rgb+=sqrt(albedo)*ambient*nearWindow*daylight*(.065+.19*fiber)*lift*vec3(.92,.96,1.);
            rgb+=albedo*vec3(.98,.74,.52)*ambient*max(n.y,0.)*.092*
              (zoneOn[9]*exp(-2.7*length(P-vec3(1.66,.86,-5.51)))+
               zoneOn[15]*exp(-2.7*length(P-vec3(3.56,.86,-5.51))));
          }
          rgb+=sqrt(albedo)*(grazing""")
save('walk-light.glsl',s)
s=Path('fidelity.js').read_text().replace('original?.674:.672,original?-.786:-.75','original?.625:.63,original?-.735:-.712').replace('original?.39:.41','original?.30:.345').replace('const rise=depth-.051*Math.max(y,0)**3*(.74+.26*dx)-.012*x*x;', '''const rise=depth-.042*Math.max(y,0)**3*(.74+.26*dx)-.018*x*x;
    // Flatten only the filled underside where it settles on the sheet.
    const floor=(-m.position.y+.516+b*sin(m.rotation.x))/cos(m.rotation.x);''').replace('return [a,rise,-b','return [a,Math.max(floor,rise),-b').replace("m.material=mat('e0d9cc')","m.material=mat('eeeae2')").replace("m.material=percale;","m.material=percale;")
save('fidelity.js',s)
s=Path('walk.js').read_text()
s=s.replace("   if(o.parent.name==='Angled mirror'){","""   // The shelves behind the mirror taper to the same diagonal edge.
   // Stamp each cross section instead of filling their empty front corner.
   if(o.parent.name==='Angled bay'&&o.geometry.type==='ExtrudeGeometry'){
    const {min,max}=o.geometry.boundingBox;
    const shape=o.geometry.parameters.shapes.getPoints();
    const rear=Math.min(...shape.map(p=>p.y));
    const depthAt=x=>Math.max(...shape.filter(p=>Math.abs(p.x-x)<.001).map(p=>p.y))-rear;
    const left=depthAt(min.x),right=depthAt(max.x);
    const count=Math.ceil((max.x-min.x)*50),step=(max.x-min.x)/count;
    for(let i=0;i<count;i++){
     const depth=left+(right-left)*(i+.5)/count;
     const slice=o.matrixWorld.clone().multiply(new T.Matrix4().makeTranslation(min.x+(i+.5)*step,0,-rear-depth/2));
     footprint(slice,step*.5,depth*.5,a.y,b.y,.105)
    }
   }else if(o.parent.name==='Angled mirror'){""")
s=s.replace(' return {ok,nearest,open,W,H,ix,iy}', ''' // Slide along the wardrobe only while pressing into the narrow foot aisle.
 // Check every intermediate cell: no teleporting across occupied geometry.
 function slide(x,y,dx,dy){
  if(model!==existing||x<1.45||x>3.57||y<3.22||y>3.61||Math.abs(dx)<.5*Math.abs(dy)||!dx)return y;
  const dir=Math.sign(dx);
  for(const side of [1,-1]){
   if(dy*side<-.45*Math.abs(dx))continue;
   for(let i=1;i<=6;i++){
    const next=y+side*i/S;
    if(!ok(x,next))break;
    if(ok(x+dir*.022,next))return y+side*Math.min(.018,Math.abs(dx))
   }
  }
  return y
 }
 return {ok,nearest,open,W,H,ix,iy,slide}''')
s=s.replace('  if(walkOk(wx+dx/n,wy))wx+=dx/n;','''  if(walkOk(wx+dx/n,wy))wx+=dx/n;
  else{
   const slideY=nav.slide(wx,wy,dx/n,dy/n);
   if(slideY!==wy&&walkOk(wx,slideY)){wy=slideY;continue}
  }''')
save('walk.js',s)
