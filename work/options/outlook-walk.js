// Kitchen outlook, in world metres. Near ironwork, sill boxes, planting and
// distant buildings sit at separate depths. No camera frames or addresses.
function kitchenOpening(source){
 const frame=source.getObjectByName('Window / Laundry light');
 if(!frame)return;
 for(const m of [...frame.children]){
  if(['96968d','eceae2','faf9f1','718058','f4edda','365337','47603a'].includes(m.material?.name))frame.remove(m)
 }
 const root=fixtureFrame(frame,0,0,0);
 const {box,disc,cord,place}=millwork(root);
 const white='f3f3ee',seal='787977';
 for(const end of [false,true]){
  const width=end?1.22:1.83;
  const frame2=fixtureFrame(frame,end?2.9:3.537,0,end?5.097:4.155,end?Math.PI: -Math.PI/2);
  const {box,disc,cord}=millwork(frame2);
  for(const s of [-1,1]){
   const mid=s*width/4,off=s*.01;
   for(const e of [-1,1]){
    box(mid+e*(width/4-.029),1.442,.031+off,.018,2.091,.02,'eaece8',.002);
    box(mid+e*(width/4-.04),1.442,.027+off,.004,2.091,.012,seal);
    box(mid,1.442+e*1.034,.032+off,width/2-.071,.005,.012,seal)
   }
   box(s*(width/2-.04),1.183,.048,.021,.139,.011,'bcbdb9',.003);
   box(s*(width/2-.04),1.183,.054,.013,.083,.005,'777b7b',.002);
   box(s*(width/2-.04),1.165,.061,.014,.048,.017,white,.003);

  }
  for(let q=0;q<4;q++)box(0,.39,.055-q*.021,width-.01,.01,.004,'c0c1be');
  box(0,.382,.058,width,.013,.012,'fdfefb',.002);
 }
 // Double fabric roller shade, weighted rail, fine pull loop.
 box(3.46,2.533,4.155,.088,.094,1.826,white,.01);
 cord([[3.441,2.5,5.048],[3.441,1.54,5.048],[3.44,1.478,5.048],[3.424,1.47,5.048],[3.413,1.484,5.048],[3.413,1.57,5.048],[3.413,2.5,5.048]],.0028,'ecebe7');
 // Recessed overhead hatch and latch on the return.
 box(3.085,2.584,4.782,.802,.013,.54,'9ea5a2');
 for(const s of [-1,1]){
  box(3.085,2.563,4.782+s*.262,.832,.059,.035,white,.003);
  box(3.085+s*.406,2.563,4.782,.034,.059,.521,white,.003)
 }
 for(let i=0;i<2;i++)box(3.081,2.576,4.664+i*.253,.777,.012,.226,i?'e5e2cc':'d3d8d3');
 box(3.085,2.558,4.788,.79,.042,.026,white);
 box(3.073,2.53,4.799,.045,.042,.029,'90928f',.005);
 box(3.119,2.515,4.794,.113,.019,.025,'b6b8b6',.005);
}
function courtView(scene,street=false){
 const view=new T.Group();scene.add(view);scene.userData[street?'street':'court']=view;
 let state=7248;
 const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 const {PI,cos,sin}=Math,V=T.Vector3;
 // Linear-light outdoor shading. Day, sunset and apartment light spill at night.
 const paint=(tex=null)=>own(new T.ShaderMaterial({
  uniforms:{daylight,golden,breeze:gardenWind,atlas:{value:tex}},side:T.DoubleSide,
  defines:tex?{CUTOUT:1}:street?{GARDEN:1}:{},
  vertexShader:`
   varying vec3 P,C;varying vec2 U;
   attribute vec3 tint;
   #ifdef GARDEN
    attribute float branch;
    ${gardenMotion}
   #endif
   void main(){
    P=(modelMatrix*vec4(position,1.)).xyz;
    #ifdef GARDEN
     if(branch>0.)P+=sway(P)*branch;
    #endif
    U=uv;
    #ifdef CUTOUT
     C=vec3(1.);
    #else
     C=tint;
    #endif
    gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }`,
  fragmentShader:`
   uniform float daylight,golden;
   uniform sampler2D atlas;
   varying vec3 P,C;varying vec2 U;
   void main(){
    vec3 c=C;
    #ifdef CUTOUT
     vec4 leaf=texture2D(atlas,U);if(leaf.a<.38)discard;c=leaf.rgb;
    #endif
    float d=P.z< -6.?length(P-vec3(-1.89,1.4,-7.1)):length(P-vec3(3.6,1.4,4.15));
    float haze=smoothstep(1.,29.,d);
    float n=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))))-.5;
    c*=1.+n*.055;
    if(d>2.){
     float lower=1.-smoothstep(-4.9,1.6,P.y);
     c*=1.-.23*lower;
     if(P.y< -4.55){
      vec2 curb=abs(P.xz-vec2(11.37,5.032))/vec2(2.,.92);
      float shadow=1.-smoothstep(.75,1.22,max(curb.x,curb.y));
      c*=1.-.67*shadow;
      c*=.89+.09*sin(P.x*.97+sin(P.z*2.))+.03*sin(P.x*9.+P.z*7.);
     }
    }
    vec3 dusk=c*vec3(1.22,.846,.54)+vec3(.024,.013,.029);
    vec3 moon=c*vec3(.038,.057,.115)+vec3(.002,.005,.013);
    if(d<2.)moon+=c*vec3(.205,.15,.09);
    if(P.z< -9.){
     float dx=mod(P.x+4.10,7.75)-3.875;
     float lamp=1./(1.+.21*(dx*dx+pow(abs(P.z+19.22),2.)+pow(abs(P.y+1.94),2.)));
     moon+=c*vec3(.81,.418,.159)*lamp;
     if(P.y< -4.44){
      float noise=.5+.25*sin(P.x*4.2+sin(P.z*13.))+.25*sin(P.z*9.6+sin(P.x*18.));
      c*=.72+.27*noise;
     }
    }
    if(c.r>1.4){moon=vec3(.52,.287,.105);c*=.39;}
    vec3 day=mix(c*1.19+vec3(.007,.011,.019),vec3(.8,.91,1.),haze*.44);
    vec3 col=mix(mix(moon,day,daylight),mix(dusk,vec3(1.,.602,.426),haze*.44),golden);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 }));
 let branch=0;const branches=[];
 const points=[],colors=[],indices=[],tones=new Map();
 function color(c){if(!tones.has(c))tones.set(c,new T.Color('#'+c));return tones.get(c)}
 function vertex(p,c,k=1){
  if(street)branches.push(branch);
  const t=color(c);points.push(...p);colors.push(t.r*k,t.g*k,t.b*k);return points.length/3-1
 }
 const cube=new T.BoxGeometry(),rod=new T.CylinderGeometry(1,1,1,6);
 const axis=new V(0,1,0),up=new V(-.25,.88,.36).normalize(),q=new T.Quaternion(),v=new V(),normal=new V();
 function shape(g,x,y,z,w,h,l,c,tone,rot){
  const a=g.attributes,begin=points.length/3;
  for(let i=0;i<a.position.count;i++){
   v.fromBufferAttribute(a.position,i);v.set(v.x*w,v.y*h,v.z*l);
   normal.fromBufferAttribute(a.normal,i);
   if(rot){v.applyQuaternion(rot);normal.applyQuaternion(rot)}
   vertex([x+v.x,y+v.y,z+v.z],c,tone*(.73+.49*Math.max(0,normal.dot(up))))
  }
  for(let i=0;i<g.index.count;i++)indices.push(begin+g.index.array[i])
 }
 const box=(x,y,z,w,h,l,c,k=1)=>shape(cube,x,y,z,w,h,l,c,k);
 function line(p,b,r,c,k=1){
  const a=new V(...p),d=new V(...b).sub(a),h=d.length();
  if(h<.00001)return;
  a.addScaledVector(d,.5);q.setFromUnitVectors(axis,d.normalize());
  shape(rod,a.x,a.y,a.z,r,h,r,c,k,q)
 }
 function finishBatch(){
 // One batch for all solid courtyard geometry, outside the navigation mesh.
 cube.dispose();rod.dispose();
 const geo=own(new T.BufferGeometry());
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
 geo.setAttribute('tint',new T.Float32BufferAttribute(colors,3));
 if(street)geo.setAttribute('branch',new T.Float32BufferAttribute(branches,1));
 geo.setIndex(indices);geo.computeBoundingSphere();
 view.add(new T.Mesh(geo,paint()))
 }
 if(street){
  frontGarden(view,{box,line,parked,rand,bough(...args){branch=1;line(...args);branch=0}});
  finishBatch();return
 }
 // Continuous blacksmith's curls in two bands, with a slender bar at each joint.
 const iron='56544d';
 function grille(side){
  const bays=side?11:18,L=side?1.22:1.83,step=L/bays;
  const pt=(u,y,off=0)=>side?[2.29+u,y,5.307+off]:[3.746+off,y,3.24+u];
  const bar=(u,y,v,h,r=.0044)=>line(pt(u,y),pt(v,h),r,iron);
  for(let i=0;i<=bays;i++)bar(i*step,.355,i*step,2.58,.0057);
  for(const y of [.37,1.12,2.375,2.556])bar(0,y,L,y,.008);
  for(let i=0;i<bays;i++){
   const x=(i+.5)*step;
   for(const [y,h,dir] of [[1.91,.148,1],[.859,.086,-1]]){
    const a=(i%2?-1:1)*.5*step;
    bar(x-dir*a,y-h,x+dir*a,y+h,.0033);
    for(const s of [-1,1]){
     let prev=pt(x+dir*s*a,y+s*h);
     for(let j=1;j<=12;j++){
      const t=j/12,r=.022*(1-.66*t),angle=t*1.63*PI;
      const next=pt(x+dir*s*(a+Math.sign(a)*(-.022+r*cos(angle))),y+s*(h+r*sin(angle)));
      line(prev,next,.0031,iron);prev=next
     }
    }
   }
  }
 }
 grille(false);grille(true);

 // Tapered troughs, curled scallop leaves and white flower heads.
 function planter(z,y,w){
  const x=3.658;
  box(x,y-.074,z,.135,.132,w-.027,'e1e0d8');
  box(x,y-.015,z,.159,.028,w,'fcfcf6');
  box(x,y-.001,z,.134,.011,w-.022,'504437');
  box(x-.076,y-.033,z,.006,.009,w-.004,'b2b1a9');
  box(x-.075,y+.005,z,.01,.011,w-.003,'f7f7f3');
  for(const s of [-1,1])box(x,y+.003,z+s*(w/2-.005),.155,.012,.011,'e5e6dd');
  for(const side of [-1,1]){
   const a=z+side*(w*.5-.097);
   box(x,y-.147,a,.204,.012,.014,'403c36');
   box(x-.086,y-.119,a,.012,.067,.014,'474640');
   box(3.748,y-.058,a,.014,.176,.014,'4a4840')
  }
  for(let j=0;j<10;j++){
   const base=z+(j-4.5)*(w-.045)/10,ht=y+.036+rand()*.071;
   const stem=[x,y,base];
   for(let l=0;l<15;l++){
    const a=rand()*PI*2,r=rand()*.10,theta=rand()*4.4-.34;
    const cx=x+cos(a)*r,cz=base+sin(a)*r,cy=y+.027+rand()*.066-.17*r;
    const green=['284733','537552','355c43','4c795d','779075','39543b'][l%6];
    const center=vertex([cx,cy,cz],green,.52);
    for(let k=0;k<=14;k++){
     const angle=k*2*PI/14,u=cos(angle),v=sin(angle),size=(k%2?.032:.036)*(.91+.25*sin(a));
     const p=vertex([cx+size*(u*cos(a)-v*sin(a)*cos(theta)),cy+size*(v*sin(theta)+.24),cz+size*(u*sin(a)+v*cos(a)*cos(theta))],green,1+.31*v);
     if(k)indices.push(center,p-1,p)
    }
   }
   if(j%3===2)continue;
   const bx=x-.02+rand()*.044;
   line(stem,[bx,ht,base],.0018,'62805a');
   for(let k=0;k<16;k++){
    const a=k*2.4,h=k/16,r=.042*Math.sqrt(1-h*h);
    const m=[bx+r*cos(a),ht+.036*h,base+r*sin(a)];
    const n=vertex(m,'d8c791',.83);
    for(let i=0;i<=10;i++){
     const t=i*PI/5,s=i%2?.010:.015,dx=cos(t)*s,dz=sin(t)*s;
     const p=vertex([m[0]+dx*sin(a)+dz*cos(a)*h,m[1]+dz*(1-h)+.004,m[2]-dx*cos(a)+dz*sin(a)*h],'fffdf3',.8+.46*h);
     if(i)indices.push(n,p-1,p)
    }
   }
  }
 }
 planter(3.72,1.169,.753);planter(4.607,1.169,.779);planter(3.72,.698,.753);
 // Ledge, return and recessed rain channel below the white tracks.
 box(3.72,.306,4.155,.302,.043,1.84,'d6d5cd');
 box(2.927,.306,5.226,1.288,.043,.312,'d6d5cd');
 box(3.759,1.418,5.293,.035,2.22,.043,'575754');
 box(3.637,2.562,5.192,.255,.038,.255,'ebebe2');
 for(let i=0;i<2;i++)line([3.715+i*.034,.359,3.24],[3.715+i*.034,.359,5.306],.007,iron);
 // The far side of the garden remains deliberately anonymous.
 box(14,-4.81,5,25,.18,27,'9e9b92');
 box(15,-4.708,3.89,24,.02,4.44,'888988');
 for(const s of [-1,1]){
  box(14,-4.666,3.89+s*2.32,22,.153,.25,'c8c5b2');
  box(9,-4.33,3.89+s*3.24,7,.82,.16,'bcaf98')
 }
 // Low garden beds and a planted island below the conifer.
 box(16,-4.668,4.23,3.12,.164,4.52,'c1bdb1');
 box(16,-4.57,4.23,2.91,.04,4.32,'677144');
 for(const sign of [-1,1]){
  for(let i=0;i<21;i++)box(4.65+i*.47,-4.67,3.89+sign*2.67,.458,.17,.438,i%2?'bcb8ac':'c4beb3');
  box(9.19,-4.645,3.89+sign*2.041,9.82,.01,.043,'d6ceae')
 }
 // Parked car. Sections along its length describe the bonnet, glazing and roof.
 function parked(x,z,tint='e9ebe8'){
  const glass='435363';
  const slices=[[-2,.695,.61,.37],[-1.88,.815,.791,.39],[-1.15,.855,.874,.39],[-.46,.85,1.37,.42],[.41,.845,1.401,.42],[1.08,.84,1.29,.412],[1.76,.79,.969,.387],[1.81,.762,.67,.355]];
  let previous;
  for(let [u,w,h,k] of slices){
   const low=Math.min(h-.08,.794);
   let row=[];
   for(const side of [-1,1]){
    const points=[[w*.91,.207],[w,k],[w,low],[w*.82,h-.034],[0,h]];
    if(side===1)points.reverse();
    for(const [r,y] of points)row.push(vertex([x+u,y-4.7,z+side*r],h>1&&y>low-.01&&r!==0?glass:tint,y<.4?.48:1))
   }
   if(previous)for(let l=0;l<9;l++)indices.push(previous[l],row[l],row[l+1],row[l+1],previous[l+1],previous[l]);
   previous=row
  }
  box(x+.31,-3.333,z,1.45,.076,1.32,tint);
  box(x-1.51,-3.892,z,.695,.039,1.456,tint);
  box(x-1.975,-4.237,z,.08,.42,1.306,'969995');
  box(x-2.03,-4.167,z,.045,.186,.882,'3c4347');
  box(x+1.785,-4.235,z,.068,.442,1.412,tint);
  for(const s of [-1,1]){
   for(const u of [-1.24,1.136]){
    line([x+u,-4.404,z+s*.66],[x+u,-4.404,z+s*.858],.307,'292928');
    line([x+u,-4.404,z+s*.862],[x+u,-4.404,z+s*.878],.187,'adb0aa')
   }
   box(x-1.996,-4.094,z+s*.58,.092,.12,.243,'fdf9e3');
   box(x+1.808,-4.079,z+s*.604,.048,.137,.23,'8d3428');
   line([x-.1,-3.898,z+s*.853],[x-.06,-3.338,z+s*.656],.036,'303735');
   line([x-1.148,-3.881,z+s*.853],[x-.444,-3.344,z+s*.655],.029,tint)
  }
 }
 parked(11.37,5.032);
 // Rendered plaster, inset glazing, louvered shutters, lintels and AC compressors.
 function facade(x,z,dx,dz,len,levels,color){
  const at=(u,v,d,w,h,t,c,k=1)=>box(x+dx*u-dz*d,v,z+dz*u+dx*d,dx?w:t,h,dx?t:w,c,k);
  const tall=2.92*levels;
  at(len/2,-4.78+tall/2,-.37,len,tall,.74,color);
  at(len/2,-4.78+tall,-.3,len+.15,.16,1,color,1.11);
  for(let u=1;u<len-.8;u+=2.82){
   at(u+.93,-4.78+tall/2,.04,.073,tall,.094,color,.76);
   for(let j=0;j<levels;j++){
    const y=j*2.92-3.12;
    at(u,y,.014,1.32,1.53,.038,'878376');
    at(u,y,.042,1.2,1.43,.026,'c9c8bb');
    const glint=rand();
    for(const s of [-1,1]){
     at(u+s*.292,y,.067,.546,1.32,.024,glint<.26?'fff2cf':glint<.55?'8696a1':'61727c',glint<.26?2:.81);
     if(rand()<.71){
      const rows=rand()<.66?10:5;
      for(let i=0;i<rows;i++)at(u+s*.292,y+.587-i*.132,.093,.548,.118,.029,'d3d6cb',.91+.06*rand())
     }
    }
    at(u,y-.76,.083,1.42,.061,.26,'faf7e8');
    at(u,y-.832,.01,1.4,.083,.03,color,.56);
    at(u,y+.742,.112,1.426,.148,.184,'e2dfd1');
    at(u,y+.613,.11,1.355,.104,.022,'979688',.81);
    if(j>0&&u<2){
     at(u+1.17,y,.076,.047,2.924,.059,'91958d');
     at(u+1.224,y,.071,.059,2.924,.082,'e8e6db')
    }
    if(rand()<.58){
     at(u-.83,y-.87,.19,.67,.452,.36,'d4d1bf');
     at(u-.909,y-.87,.376,.36,.354,.02,'686f6e');
     for(let l=-3;l<=3;l++)at(u-.909,y-.87+l*.049,.39,.358,.015,.015,'c1bdae');
     at(u-.83,y-1.141,.14,.76,.042,.422,'8b8a81')
    }
   }
  }
 }
 facade(5.3,.2,1,0,14.6,5,'eee9dc');
 facade(19.91,.2,0,-1,10,5,'dad7c9');
 facade(18.5,7.89,-1,0,12.6,6,'e7d4ad');
 facade(5.9,7.89,0,1,10,6,'d8c397');
 facade(5.3,-6.1,0,1,6.3,5,'e6e2d5');
 facade(18.47,17.84,-1,0,21.2,4,'efe6d3');
 facade(24,-6.4,0,1,21,3,'d4d1bc');
 // Sky behind the gap, with a warm horizon at sunset.
 const sky=own(new T.ShaderMaterial({side:T.BackSide,uniforms:{daylight,golden},
  vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float daylight,golden;varying vec3 ray;void main(){
   float h=smoothstep(-.12,.72,normalize(ray).y);
   vec3 noon=mix(vec3(.987,1.,1.),vec3(.46,.73,1.),h);
   vec3 night=mix(vec3(.046,.075,.128),vec3(.005,.013,.042),h);
   vec3 gold=mix(vec3(1.,.723,.403),vec3(.412,.545,.762),h);
   gl_FragColor=vec4(mix(mix(night,noon,daylight),gold,golden),1.);
   #include <colorspace_fragment>
  }`}));
 const dome=new T.Mesh(own(new T.SphereGeometry(25,32,16)),sky);dome.position.set(2,1.4,3);view.add(dome);
 // Branches and tens of thousands of small sunlit leaves are drawn once
 // into transparent crowns. Crossed planes allow the viewer to move freely.
 function foliage(pine){
  const canvas=document.createElement('canvas');canvas.width=pine?512:768;canvas.height=1024;
  const g=canvas.getContext('2d');
  const mark=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  function branch(x,y,a,b,w,c){
   g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()
  }
  const mid=canvas.width/2;
  branch(mid,1024,mid,45,pine?7:15,'#574c37');
  if(pine){
   for(let i=0;i<36;i++){
    const y=26+i*24.8,w=14+208*Math.pow(i/36,.78);
    for(let s of [-1,1]){
     const span=w*(.55+.45*rand());
     const curve=t=>y+27*(t-t*t*1.64);
     branch(mid,y,mid+span*s,curve(1),3,'#423d2d');
     for(let j=0;j<440;j++){
      const t=rand(),d=rand();
      mark(mid+t*s*span,curve(t)-d*d*14+rand()*6,2+rand()*4,2+rand()*7,d>.79?'#77834b':d>.4?'#3a552e':'#183828')
     }
    }
   }
  }else{
   for(let i=0;i<195;i++){
    const a=rand()*PI*2,r=Math.sqrt(rand()),x=mid+303*cos(a)*r,y=435+342*sin(a)*r;
    branch(mid,908,x,y,1+rand()*3,'#514633');
    const lit=rand()*.45+.51-y/1450;
    for(let j=0;j<510;j++){
     const u=rand()*2*PI,v=Math.sqrt(rand()),b=x+cos(u)*v*64,h=y+sin(u)*v*73;
     const l=lit+rand()*.53-.27*sin(u);
     mark(b,h,3+rand()*6,3+rand()*5,l<.22?'#192f1e':l<.45?'#31452b':l<.68?'#586b35':l<.88?'#819348':l<1.06?'#a4b558':'#cfd771')
    }
   }
  }
  const tex=own(new T.CanvasTexture(canvas));tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  return paint(tex)
 }
 const pine=foliage(true),broad=foliage(false);
 function tree(x,z,w,h,material){
  const plane=own(new T.PlaneGeometry(w,h));
  for(const angle of [1.57,.785,2.39]){
   const crown=new T.Mesh(plane,material);crown.position.set(x,h/2-4.68,z);
   crown.rotation.y=angle;crown.scale.x=rand()>.5?1:-1;view.add(crown)
  }
 }
 tree(16.1,4.41,4.55,11.66,pine);
 tree(7.74,1.79,4.71,6.88,broad);
 tree(5.76,2.18,3.36,4.77,broad);
 tree(14.7,6.83,3.9,6.02,broad);
 tree(21.5,3.89,5.73,7.06,broad);
 tree(5.27,9.42,2.78,5.27,broad);
 finishBatch()
}

// Dual-layer roller shade. The stripe pitch stays constant as the fabric
// feeds into its cassette. The moving rail and loop remain touch targets.
function kitchenShade(view){
 const textile=own(new T.ShaderMaterial({
  transparent:true,side:T.DoubleSide,depthWrite:false,
  uniforms:{daylight,golden,rail:{value:1.937}},
  vertexShader:`varying vec3 P;
  void main(){
   P=(modelMatrix*vec4(position,1.)).xyz;
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
  }`,
  fragmentShader:`varying vec3 P;
   uniform float daylight,golden,rail;
   void main(){
    float y=P.y-rail;
    float t=fract((y+.007)/.095);
    float thread=.018*cos(P.z*1256.)+.025*sin(y*1660.);
    float band=smoothstep(.227,.261,t)*(1.-smoothstep(.953,.996,t));
    float shade=.772+.145*smoothstep(.13,.9,t)-.18*smoothstep(2.42,2.502,P.y);
    vec3 day=vec3(.905,.897,.865);
    vec3 night=vec3(.395,.313,.222);
    vec3 cloth=mix(mix(night,day,daylight),vec3(.942,.695,.471),golden);
    float fold=1.-.069*exp(-abs(P.z-4.155)*34.);
    gl_FragColor=vec4(cloth*fold*(thread+shade),mix(.47,.961,band));
    #include <colorspace_fragment>
   }`
 }));
 const fabric=new T.Mesh(own(new T.PlaneGeometry(1.794,1)),textile);fabric.rotation.y=-Math.PI/2;
 const bar=new T.Mesh(own(new RoundedBoxGeometry(.023,.024,1.796,2,.004)),own(new T.MeshBasicMaterial({color:0xa49f9a})));
 const clear=own(new T.MeshBasicMaterial({colorWrite:false,transparent:true,opacity:0,depthWrite:false}));
 const handle=new T.Mesh(own(new T.BoxGeometry(.084,.135,1.812)),clear);
 const pull=new T.Mesh(own(new T.BoxGeometry(.105,1.089,.157)),clear);
 pull.position.set(3.423,1.987,5.038);
 view.add(fabric,bar,handle,pull);
 let amount=0;
 function position(){
  const y=1.937+.516*amount*amount*(3-2*amount);
  textile.uniforms.rail.value=y;
  fabric.scale.y=2.504-y;
  fabric.position.set(3.455,(y+2.504)*.5,4.155);
  bar.position.set(3.451,y,4.155);
  handle.position.copy(bar.position);
  for(const obj of [fabric,bar,handle])obj.updateMatrixWorld(true)
 }
 position();
 const shade={
  id:'kitchen_blind',state:0,label:'kitchen roller blind',maxDist:4.3,meshes:[fabric,bar,handle,pull],
  getTitle:()=>shade.state?'Lower kitchen blind':'Raise kitchen blind',
  toggle(){shade.state=1-shade.state;walkAudio.playShade(!!shade.state)},
  step(dt){
   const d=shade.state-amount;
   if(!d)return false;
   amount+=Math.sign(d)*Math.min(Math.abs(d),dt*1.21);position();return true
  }
 };
 for(const target of shade.meshes)target.userData.interactive=shade;
 walkInteractives.push(shade)
}
