// Street-facing frontage. Coordinates in metres, with -Z pointing outdoors.
const leafPhoto=new T.TextureLoader().load('data:image/jpeg;base64,LEAF_ATLAS',()=>{if(walking&&walkScene)walkDraw()});
leafPhoto.colorSpace=T.SRGBColorSpace;
// Wind travels across the park. The roots and lower trunks stay fixed.
// Both the wood and the leaf clusters follow this same displacement field.
const gardenWind={value:new T.Vector2(0,0)};
const gardenMotion=`
 uniform vec2 breeze;
 vec3 sway(vec3 p){
  float flex=smoothstep(-2.4,4.7,p.y);
  float a=breeze.x*1.52-dot(p.xz,vec2(.53,.24));
  float b=breeze.x*2.43+p.z*.68+p.y*.63;
  float push=(.33+.67*breeze.y)*(.068*sin(a)+.023*sin(b))+.066*breeze.y;
  return flex*vec3(push,.014*sin(a+b)*(.3+breeze.y),.036*sin(a+.9)*(.5+breeze.y));
 }
`;
function frontGarden(view,{box,line,bough,parked,rand}){
 const {cos,sin,PI}=Math,wz=-model.openings[0][2],grille=wz-.433;
 const white='c7c5bb',post='796557',iron='8e7864';
 // Curled diagonals, square steel uprights, and their outward curved toe.
 for(let i=0;i<=28;i++){
  const x=-3.68+i*3.58/28;
  box(x,2.033,grille,.013,1.149,.013,white);
  let p=[x,1.46,grille];
  for(let j=1;j<=14;j++){
   const a=j*PI/28,Q=[x,1.46-.268*sin(a),grille+.226*(1-cos(a))];
   line(p,Q,.0078,white);p=Q
  }
  line(p,[x,1.192,wz-.086],.0075,white);
  if(i===28)break;
  const dir=i%2?-1:1;
  const u=x+.06393;
  line([u-.062*dir,1.6,grille],[u+.062*dir,1.764,grille],.0044,white);
  for(const s of [-1,1]){
   let p=[u+.062*s*dir,1.682+s*.082,grille];
   for(let k=1;k<=16;k++){
    const t=k/16,a=t*PI*1.56,r=.027*(1-.63*t);
    const Q=[u+s*dir*(.035+r*cos(a)),1.682+s*(.082+r*sin(a)),grille];
    line(p,Q,.0041,white);p=Q
   }
  }
 }
 for(const y of [2.29,2.536])box(-1.89,y,grille-.003,3.61,.022,.022,white);
 box(-1.89,1.188,wz-.101,3.61,.035,.043,'d4d4ca');
 box(-1.89,1.157,wz-.164,3.62,.031,.043,post);
 for(let i=0;i<=26;i++){
  const x=-3.68+3.58*i/26;
  box(x,.732,wz-.165,i%6?.011:.022,.851,.015,post)
 }
 for(const y of [.427,.665,.904])box(-1.89,y,wz-.17,3.61,.012,.016,iron);
 // Outdoor compressor set below the right casement, fins recessed behind a wire grille.
 box(-.732,.634,wz-.514,1.003,.692,.364,'e5e5dc');
 box(-.732,.986,wz-.514,1.034,.03,.398,'fdfcf4');
 box(-.72,.626,wz-.326,.831,.558,.017,'455457');
 for(let n=0;n<35;n++)box(-.72,.361+n*.0156,wz-.316,.825,.005,.011,'7f9395');
 for(let i=0;i<10;i++)box(-1.109+i*.087,.633,wz-.308,.004,.558,.004,'d1d6d4');
 for(let i=0;i<4;i++)box(-.72,.401+i*.148,wz-.308,.843,.006,.01,'e0e1de');
 // Street, curbs, garden wall, sidewalk, grass and the park fence.
 box(-1,-4.826,-15.12,48,.22,6.38,'797472');
 box(-1,-4.816,-9.49,48,.42,4.99,'828259');
 box(-1,-4.789,-24.5,48,.37,12.5,'979357');
 for(const z of [-11.3,-18.99]){
  box(-1,-4.673,z,47,.142,1.285,'b4afa4');
  for(let i=-21;i<21;i++)box(i,-4.603,z+.62*Math.sign(-15-z),.984,.154,.143,'c7c3bb');
  box(-1,-4.48,z+.674*Math.sign(z+15),46,.38,.11,'908675');
 }
 // Tree wells and low bollard lamps along the park edge.
 for(const x of [-5.8,1.45,8.,-12.8])box(x,-4.586,-11.29,1.03,.037,.82,'564b3b');
 for(const x of [-8.9,-.35,7.15]){
  line([x,-4.64,-19.22],[x,-1.97,-19.22],.033,'3a4741');
  box(x,-1.938,-19.22,.27,.145,.27,'fff4da',2.2);
  box(x,-1.847,-19.22,.355,.042,.355,'414846')
 }
 for(let i=-13;i<12;i++){
  const x=2.35*i;
  line([x,-4.52,-19.78],[x,-2.65,-19.78],.037,'4e7258');
  for(const y of [-4.23,-3.34,-2.682])line([x,y,-19.78],[x+2.35,y,-19.78],.009,'617460')
 }
 for(const [x,z,col] of [[-9,-12.98,'424443'],[-3.29,-13.01,'ddd7c6'],[1.73,-13.08,'55575b'],[8.77,-12.98,'eff1ee'],[-6.91,-17.1,'f6f6ed'],[3.63,-17.08,'87322b'],[9.56,-17.03,'c9c9c7']]){
  parked(x,z,col);box(x-.08,-4.709,z,3.86,.007,1.76,'4b4845')
 }
 for(const y of [-.95,-1.19,-1.275]){
  for(let j=-11;j<11;j++){
   const h=x=>y+.0021*x*x+.016*x;
   line([j,h(j),-10.38],[j+1,h(j+1),-10.38],.008,'4c4743')
  }
 }
 const sky=own(new T.ShaderMaterial({uniforms:{daylight,golden},side:T.BackSide,
  vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);}`,
  fragmentShader:`varying vec3 v;uniform float daylight,golden;
   void main(){
    float h=smoothstep(-.05,.9,normalize(v).y);
    vec3 day=mix(vec3(1.,1.,.96),vec3(.48,.75,1.),h);
    vec3 night=mix(vec3(.039,.068,.117),vec3(.007,.012,.028),h);
    gl_FragColor=vec4(mix(mix(night,day,daylight),mix(vec3(1.,.707,.377),vec3(.426,.581,.824),h),golden),1.);
    #include <colorspace_fragment>
   }`}));
 const dome=new T.Mesh(own(new T.SphereGeometry(23,36,22)),sky);dome.position.set(-1.89,1,-6);view.add(dome);
 // Fragmented crowns use only small clean samples between the bars of IMG_7250.
 // Each group is distributed around branch ends in three dimensions.
 const pos=[],uv=[],strength=[],idx=[],sprigs=[];
 function cluster(x,y,z,w,shade){
  const sx=Math.floor(rand()*4),sy=Math.floor(rand()*4);
  const a=(rand()-.5)*.87,b=(rand()-.5)*1.6,mirror=rand()<.5;
  const offset=pos.length/3;
  // Give each near cluster a flexible outer edge and a sheltered base.
  const steps=z>-16?3:1;
  for(let j=0;j<=steps;j++)for(let i=0;i<=steps;i++){
   const u=i/steps,v=j/steps;
   sprigs.push(x,y,z,v);
   if(i<steps&&j<steps){
    const l=offset+j*(steps+1)+i,r=l+steps+1;
    idx.push(l,l+1,r+1,l,r+1,r)
   }
   const dx=(u-.5)*w,dy=(v-.5)*w,rx=dx*cos(a)-dy*sin(a);
   pos.push(x+rx*cos(b),y+dx*sin(a)+dy*cos(a),z+rx*sin(b));
   uv.push((sx+.03+.94*(mirror?1-u:u))/4,(sy+.03+.94*v)/4);
   strength.push(shade*(.79+.38*v))
  }

 }
 function tree(x,z,height,width){
  const split=[x+.22,-4.62+height*.37,z+.127],end=height-4.66;
  line([x,-4.65,z],split,.212,'85745f');
  line([x,-4.62,z],[x+.06,-3.45,z+.028],.215,'b7b1a1');
  for(let i=0;i<13;i++){
   const a=i*2.398;
   const u=width*(.38+.5*rand()),y=end-height*(.108+.283*rand());
   const tip=[x+cos(a)*u,y,z+sin(a)*u*.7];
   const joint=[x+.26*u*cos(a),split[1]+(y-split[1])*.61,z+.35*u*sin(a)];
   bough(split,joint,.062+rand()*.062,'867964');
   bough(joint,tip,.041+rand()*.027,'79654c');
   for(let j=0;j<30;j++){
    const h=(rand()-.5)*width*.77,dx=(rand()-.5)*width*.9,dz=(rand()-.5)*width*.65;
    cluster(tip[0]+dx,tip[1]+h,tip[2]+dz,1.18+rand()*.84,(.76+rand()*.39+h*.18)*(z< -17?.74:1))
   }
  }
 }
 // A second row of trees and the distant garden beyond the opposite sidewalk.
 box(-2,-1.719,-26.64,38,6.18,.48,'b6ad94');
 for(let i=-17;i<=14;i+=3){
  for(const h of [-3,-.32]){
   box(i,h,-26.35,1.717,1.558,.27,'dfd9c2');
   box(i,h,-26.195,1.52,1.365,.118,'617171');
   box(i,h,-26.115,.063,1.365,.091,'eee9d6');
   box(i,h-.716,-26.066,1.694,.089,.278,'f1ece4')
  }
 }
 tree(-5.77,-10.92,10.86,3.86);tree(1.473,-11.2,11.25,3.81);
 tree(-2.7,-18.92,12.4,5.24);tree(7.98,-18.96,10.35,4.2);tree(-13,-18.89,11.95,4.7);
 for(const [x,z] of [[-4.23,-11.43],[2.53,-11.45],[-.69,-18.49],[-9.6,-19.86]]){
  for(let i=0;i<136;i++){
   const a=rand()*6.283,r=2.29*Math.sqrt(rand());
   const h=rand()*2.35-.86+.33*r;
   cluster(x+r*cos(a),h,z+r*sin(a),.94+rand()*.73,.47+rand()*.52)
  }
 }
 for(let i=0;i<220;i++)cluster(rand()*28-15,-3+rand()*4.73,-22-rand()*3.52,1.53+rand()*1.02,.54+rand()*.28);
 for(let i=0;i<174;i++)cluster(rand()*24-13,-4.15+rand()*.51,-8.25-rand()*2.28,.77+rand()*.62,.69);
 const geo=own(new T.BufferGeometry());
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setAttribute('sprig',new T.Float32BufferAttribute(sprigs,4));
 geo.setAttribute('exposure',new T.Float32BufferAttribute(strength,1));geo.setIndex(idx);
 const leaves=own(new T.ShaderMaterial({side:T.DoubleSide,uniforms:{daylight,golden,breeze:gardenWind,leaf:{value:leafPhoto}},
  vertexShader:`${gardenMotion}
   attribute vec4 sprig;attribute float exposure;varying float k;varying vec2 U;varying vec3 P;void main(){
    vec3 base=sprig.xyz;
    float t=breeze.x;
    float phase=dot(base,vec3(2.41,3.15,1.7));
    float flutter=sin(5.2*t+phase)+.43*sin(9.6*t+phase*2.1+position.x*4.);
    float ripple=sin(7.8*t+phase+position.y*4.2);
    float bend=(.32+.68*sprig.w)*(.24+.76*breeze.y);
    P=position+sway(base)+bend*vec3(.031*flutter,.018*ripple,.022*(ripple+flutter));
    U=uv;k=exposure*(1.+.056*bend*ripple);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);
   }`,
  fragmentShader:`uniform float daylight,golden;uniform sampler2D leaf;
   varying vec2 U;varying vec3 P;varying float k;
   void main(){
    vec2 q=fract(U*4.)-.5;
    vec3 t=texture2D(leaf,U).rgb;
    float l=dot(t,vec3(.24,.66,.10));
    if(length(q)>.336+min(l,.55)*.187+.039*sin(46.*q.y+7.*q.x)||min(t.r,t.b)>.83)discard;
    float dist=smoothstep(8.,29.,-P.z);
    vec3 day=t*k*vec3(1.05,1.073,1.04)+vec3(.003,.008,.012)+dist*vec3(.055,.066,.078);
    vec3 night=vec3(.001,.004,.011)+t*vec3(.022,.045,.081);
    vec3 offset=P-vec3(-.35,-1.94,-19.22);
    night+=t*vec3(.52,.233,.081)/(1.+.44*dot(offset,offset));
    float halo=pow(max(0.,dot(normalize(P-cameraPosition),normalize(vec3(.24,.281,-1.)))),18.);
    vec3 gold=day*vec3(1.37,.84,.44)+vec3(.035,.016,.005)+halo*vec3(.57,.262,.061)*l;
    gl_FragColor=vec4(mix(mix(night,day,daylight),gold,golden),1.);
    #include <colorspace_fragment>
   }`}));
 view.add(new T.Mesh(geo,leaves))
}

// Fractions run from private to open. One pair is shared by lighting,
// motion, the range inputs and the view links.
const windowLight={value:new T.Vector2(1,.82)};
let windowRig;
function livingWindow(view,finish){
 const {PI,sin,cos}=Math,z=-model.openings[0][2],center=-1.89;
 const root=new T.Group();view.add(root);

 // All trim is baked once; only the fabric and moving slats change.
 const trim=new T.Group(),t=millwork(trim);
 for(const s of [-1,1]){
  t.box(center+s*1.328,1.181,z+.049,.877,.036,.048,'ebebe6',.003);
  t.box(center+s*1.764,1.36,z+.05,.026,2.03,.036,'e8e7e3',.004);
  t.box(center+s*.89,1.358,z+.044,.043,2.015,.022,'eeede9',.003);
  t.box(center+s*.884,1.319,z+.055,.014,.114,.008,'a4a19b',.001);
  t.box(center+s*.884,1.319,z+.061,.009,.086,.006,'777570',.002);
  t.box(center+s*.884,1.29,z+.066,.012,.032,.011,'eeeae6',.002);
  t.box(center,1.352+s*.988,z-.061,3.52,.023,.126,'c1c3c2',.002)
 }
 t.box(center,2.548,z+.19,3.59,.042,.056,'e7e6e2',.005);
 t.box(center,2.528,z+.19,3.568,.003,.019,'807e76');
 const bake=g=>{g.updateMatrixWorld(true);return bakeDynamicDoor(g.children,0,0,finish,own)};
 root.add(bake(trim));
 const state=[windowLight.value.x,windowLight.value.y],target=state.slice();
 const cloth=[],shutters=[],hits=[[],[]],pick=own(new T.MeshBasicMaterial({transparent:true,opacity:0,colorWrite:false,depthWrite:false,side:T.DoubleSide}));
 function targetBox(index,w,h,d,x,y,z){
  const m=new T.Mesh(own(new T.BoxGeometry(w,h,d)),pick);
  m.position.set(x,y,z);root.add(m);hits[index].push(m);return m
 }
 for(const side of [-1,1]){
  const cols=168,rows=26,pan=new T.Group();
  millwork(pan).grid(cols,rows,(u,v)=>[u,v,0],'e3ded4',3);
  const curtain=bake(pan),geo=curtain.geometry;
  // Occlusion on the inward pleats survives minification at the doorway.
  // Slightly thicker edge binding, double hem and a gathered header.
  const {position,finishInfo,tint}=geo.attributes;
  for(let i=0;i<position.count;i++){
   finishInfo.setZ(i,3);
  }
  curtain.frustumCulled=false;
  root.add(curtain);
  const hit=targetBox(0,1,2.249,.10,0,1.406,z+.195);
  cloth.push((amount,sway)=>{
   const span=1.805-(side<0?1.354:1.635)*amount;
   const x0=center+1.8*side;
   hit.position.x=x0-side*span*.5;hit.scale.x=span;
   const amp=.052-(side<0?.029:.041)*amount;
   for(let j=0;j<=rows;j++){
    const v=j/rows,fall=1-v;
    for(let i=0;i<=cols;i++){
     const u=i/cols;
     const phase=u*2*PI*13+.33*fall*sin(8*u+v*3)+.14*sin(19*u+2*v)+side*.61;
     const fold=sin(phase)+.21*sin(2*phase+.84);
     const x=x0-side*(u*span+.008*fall*(sin(7*u+4*v)+.6*cos(9*u+1.2*v))+sway*.039*u*fall);
     const y=.29+v*2.231-.012*fall*sin(9*u+side)+.006*fall*cos(phase);
     const depth=z+.186+amp*fold+.014*fall*cos(13*u+2*v)+sway*.034*fall*sin(9*u-2*v);
     const vertex=j*(cols+1)+(side<0?i:cols-i);
     const light=.82+.15*fold-.072*(j<=1||j===rows||i===0||i===cols);
     tint.setXYZ(vertex,.722*light,.679*light,.612*light);
     position.setXYZ(vertex,x,y,depth)
    }
   }
   tint.needsUpdate=true;position.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere()
  })
 }
 // Three tracked shutters with a double centre stile, separate upper and
 // lower louvres, bearing caps and recessed pulls. Centre stacks on the left.
 const blade=own(new RoundedBoxGeometry(.541,.009,.068,1,.0036));
 const slatMat=own(new T.ShaderMaterial({
  uniforms:{daylight,golden},
  vertexShader:`varying vec3 N;varying vec3 W;varying float f;
  void main(){
   mat4 world=modelMatrix*instanceMatrix;
   W=(world*vec4(position,1.)).xyz;N=mat3(world)*normal;
   f=smoothstep(-.034,.034,position.z);
   gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);
  }`,
  fragmentShader:`varying vec3 W,N;varying float f;uniform float daylight,golden;
  void main(){
   float bounce=.53+.26*f+.21*max(0.,N.y);
   float gloss=pow(max(dot(normalize(cameraPosition-W),normalize(N)),0.),6.);
   float shade=1.-.24*smoothstep(.86,1.,abs(N.z));
   vec3 day=mix(vec3(.74,.753,.732),vec3(.545,.655,.651),1.-smoothstep(-3.14,-2.94,W.x))*(bounce+.08*gloss)*shade;
   vec3 lamp=vec3(.23,.188,.142)*bounce;
   gl_FragColor=vec4(mix(mix(lamp,day,daylight),day*vec3(1.14,.858,.58),golden),1.);
   #include <colorspace_fragment>
  }`
 }));
 const slats=own(new T.InstancedMesh(blade,slatMat,3*2*31)),m=new T.Matrix4();
 slats.frustumCulled=false;slats.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(slats);
 for(let n=0;n<3;n++){
  const surround=new T.Group(),{box,disc}=millwork(surround);
  for(const dx of [-.577,0,.577]){
   box(dx,1.354,0,.031,1.995,.044,'edeae5',.002);
   for(const y of [1.07,1.298]){
    box(dx,y,.024,.017,.095,.01,'aeaead',.003);
    disc(dx,y,.034,.009,.019,'908d87')
   }
  }
  for(const y of [.369,1.189,2.337])box(0,y,0,1.155,.034,.044,'e7e7e4',.002);
  const rails=bake(surround);
  root.add(rails);
  const hit=targetBox(1,1.173,1.987,.048,0,1.355,z+.086);
  shutters.push((amount)=>{
   const slide=clamp((amount-.27)/.52,0,1),t=slide*slide*(3-2*slide);
   const x=center+(n-1)*1.177-(n===1?1.177*t:0);
   const depth=z-(n===1?.159:.083);
   hit.position.x=x;rails.position.set(x,0,depth);
   const openness=clamp(amount/.82,0,1),extra=clamp((amount-.82)/.18,0,1);
   for(let j=0;j<31;j++){
    const high=j>=13,y=high?1.237+(j-13)*.06135:.416+j*.06117;
    const tilt=n<2?1.302-1.256*extra:1.302-(high?1.245:.819)*openness-(high?0:.43)*extra;
    for(let i=0;i<2;i++){
     m.makeRotationX(tilt);m.setPosition(x+(i-.5)*.578,y,depth);
     slats.setMatrixAt(n*62+j*2+i,m)
    }
   }
  })
 }
 function set(i,x,sway=0){
  state[i]=x;windowLight.value.setComponent(i,x);
  for(const apply of (i?shutters:cloth))apply(x,sway);
  if(i)slats.instanceMatrix.needsUpdate=true;
  root.updateMatrixWorld(true);
  windowControls[i].value=Math.round(x*100);
  windowControls[i].setAttribute('aria-valuetext',Math.round(x*100)+'% open');
  windowButtons[i].textContent=target[i]>.5?'Close':'Open';
  windowButtons[i].setAttribute('aria-label',windowButtons[i].textContent+(i?' shutters':' curtains'))
 }
 const items=hits.map((meshes,i)=>{
  const label=i?'shutters':'curtains';
  const item={
   id:'living_'+label,label,meshes,maxDist:8.6,
   get state(){return target[i]},
   getTitle:()=>(target[i]>.5?'Close ':'Open ')+label,
   toggle(){target[i]=target[i]>.5?0:1;walkAudio.playWindow(i,!!target[i]);set(i,state[i])},
   step(dt){
    const gap=target[i]-state[i];if(!gap)return false;
    const remaining=Math.abs(gap);
    const speed=(i?.93:.81)*(.42+.74*Math.sin(PI*state[i]));
    const next=state[i]+Math.sign(gap)*Math.min(remaining,dt*speed);
    set(i,next,Math.sign(gap)*sin(next*PI));return true
   }
  };
  for(const m of meshes)m.userData.interactive=item;
  walkInteractives.push(item);return item
 });
 windowRig={items,move(i,x){target[i]=x;set(i,x);updateWalk()}};
 for(let i=0;i<2;i++)set(i,state[i])
}

// The panel is also usable when the shutter is hidden behind the linen.
const windowPanel=document.createElement('div');
windowPanel.id='frontWindow';windowPanel.hidden=true;
windowPanel.innerHTML=`<button type="button" id="windowToggle" aria-controls="windowSettings" aria-expanded="false"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M2 3h20M4 4v17h16V4M9 4q0 8-5 10 4 0 4 7M15 4q0 8 5 10-4 0-4 7M12 4v17"/></svg>Window<svg viewBox="0 0 18 18" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7"><path d="m4 7 5 5 5-5"/></svg></button>
 <div id="windowSettings" hidden>${['Curtains','Shutters'].map((label,i)=>`<div><label for="windowRange${i}">${label}</label><button type="button"></button><input id="windowRange${i}" type="range" min="0" max="100" step="1" aria-label="${label} opening"></div>`).join('')}</div>`;
document.getElementById('walkUI').appendChild(windowPanel);
const windowControls=[...windowPanel.querySelectorAll('input')],windowButtons=[...windowPanel.querySelectorAll('#windowSettings button')];
const windowToggle=$('windowToggle'),windowSettings=$('windowSettings');
function showWindowSettings(on){
 windowSettings.hidden=!on;windowToggle.setAttribute('aria-expanded',String(on))
}
windowToggle.onclick=()=>showWindowSettings(windowSettings.hidden);
for(let i=0;i<2;i++){
 windowButtons[i].onclick=()=>toggleInteractive(windowRig.items[i]);
 windowControls[i].onpointerdown=()=>{walkAudio.unlock();walkAudio.at(windowRig.items[i],()=>walkAudio.playWindow(i,false,true))};
 windowControls[i].oninput=()=>windowRig.move(i,Number(windowControls[i].value)*.01)
}
function updateWindowUI(){
 const visible=walkRoom===0&&cornerSwitches.hidden;
 if(!visible&&!windowSettings.hidden)showWindowSettings(false);
 windowPanel.hidden=!visible
}
function jumpToWindow(){
 const point=nav.nearest(-1.62,4.18,2,0);
 if(point){
  [wx,wy]=point;heading=Math.atan2(-1.89-wx,model.openings[0][2]-wy);
  pitch=-.092;walkRoom=-1;cornerSwitches.hidden=true;walkDraw()
 }
}
