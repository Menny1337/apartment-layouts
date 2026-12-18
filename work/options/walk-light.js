// Shared by all of the Walk materials. The day/night switch doesn't rebuild
// the room, its mirrors, or the navigation grid.
const daylight={value:1},golden={value:0},screenPower={value:0},screenCenter={value:new T.Vector3()};
// 0 middle, 1 entry, 2 sink, 3 hall, 4 bath, 5 WC, 6 second room, 7 bedroom,
// 8 closet, 9 left sconce, 10 window, 11 niche, 12 hob, 13 pendants,
// 14 vanity, 15 right sconce, 16 writing corner spotlight.
const zoneOn={value:Array(17).fill(1)};
function setLighting(day){
 golden.value=day==='gold'?1:0;
 daylight.value=golden.value?.51:day?1:0;
 $('walkGold').setAttribute('aria-pressed',String(!!golden.value));
 if(walkScene&&day)walkScene.userData.sunAngle();
 day=day===true;
 $('walkDay').setAttribute('aria-pressed',String(day));
 $('walkNight').setAttribute('aria-pressed',String(!day&&!golden.value));
 if(walking){walkDraw();canvas.focus({preventScroll:true})}
}
$('walkGold').onclick=()=>setLighting('gold');
$('walkDay').onclick=()=>setLighting(true);
$('walkNight').onclick=()=>setLighting(false);

// Single orthographic depth pass at walk entry, including placed furniture,
// shutters and curtains. The sun is an illustrative direction in model space.
function makeSun(){
 const res=Math.min(r.capabilities.maxTextureSize,2048);
 const depth=new T.DepthTexture(res,res,T.UnsignedIntType);
 depth.compareFunction=T.LessEqualCompare;
 depth.minFilter=depth.magFilter=T.LinearFilter;
 const target=own(new T.WebGLRenderTarget(res,res,{depthTexture:depth,generateMipmaps:false}));
 const cam=new T.OrthographicCamera(-7.6,7.6,6, -6,.2,31);
 const dir=new T.Vector3(.39,.52,-1).normalize(),pivot=new T.Vector3(.15,1.27,-.35);
 cam.position.copy(pivot).addScaledVector(dir,15);
 cam.lookAt(pivot);cam.updateMatrixWorld();
 const matrix=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
 const uniforms={heaterLevel,spotPower,taskPower,zoneOn,cornerEnabled:{value:cornerEnabled},spotPos:{value:cornerSource[0]},taskPos:{value:cornerSource[1]},sunDepth:{value:depth},sunMatrix:{value:matrix},solar:{value:dir},
  daylight,golden,windowLight,screenPower,screenCenter,layoutId:{value:choice},mediaStrip:{value:choice===2&&$('fixed').checked?1:0},windowZ:{value:-model.openings[0][2]}};
 // Retain one depth target. Re-project the static shell on preset changes.
 let last=-1;
 function bake(scene){
  if(last===golden.value)return;
  last=golden.value;
  dir.set(last?.245:.39,last?.285:.52,-1).normalize();
  cam.position.copy(pivot).addScaledVector(dir,15);cam.lookAt(pivot);cam.updateMatrixWorld();
  matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
  const previous=r.getRenderTarget();
  const override=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false});
  const glazing=scene.children.filter(o=>o.isMesh&&!o.isReflector&&o.material.transparent);
  glazing.forEach(o=>o.visible=false);
  scene.overrideMaterial=override;
  try{r.setRenderTarget(target);r.clear();r.render(scene,cam)}
  finally{
   r.setRenderTarget(previous);scene.overrideMaterial=null;override.dispose();
   glazing.forEach(o=>o.visible=true);
  }
 }
 return {uniforms,bake}
}

// A restrained, slightly blurred reflection in the switched-off screen.
function addScreen(view,o,size,center){
 screenCenter.value.copy(center);
 const rect=own(new T.PlaneGeometry(size.z-.003,size.y-.003));
 const glass=own(new Reflector(rect,{textureWidth:448,textureHeight:320,multisample:0}));
 glass.getRenderTarget().texture.type=T.UnsignedByteType;
 glass.layers.set(1);glass.position.copy(center);
 glass.position.x-=size.x*.5+.0008;glass.rotation.y=-Math.PI/2;
 glass.material.fragmentShader=glass.material.fragmentShader.replace(
 'gl_FragColor = vec4( blendOverlay( base.rgb, color ), 1.0 );',
 `vec2 uv=vUv.xy/vUv.w;
 vec2 d=vec2(.0018,.0026);
 vec3 soft=(base.rgb*2.+texture2D(tDiffuse,uv+d).rgb+texture2D(tDiffuse,uv-d).rgb+
 texture2D(tDiffuse,uv+vec2(d.x,-d.y)).rgb+texture2D(tDiffuse,uv+vec2(-d.x,d.y)).rgb)/6.;
 float vig=1.-.18*dot(uv-.5,uv-.5);
 gl_FragColor=vec4(vec3(.004,.005,.008)+soft*vec3(.11,.12,.135)*vig,1.);`);
 view.add(glass)
}


// Separate backdrops keep the grille, plants and shutters visible through
// the glass. They are placed after the depth pass so they don't cast shadows.
function addOutside(view){
 courtView(view);courtView(view,true);
 const sky=own(new T.ShaderMaterial({
  uniforms:{vista:{value:images.vista},daylight,golden},
  side:T.DoubleSide,
  vertexShader:`
   varying vec3 W;
   void main(){W=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);
   }`,
  fragmentShader:`
   uniform sampler2D vista;
   uniform float daylight,golden;
   varying vec3 W;
   void main(){
    vec3 V=normalize(cameraPosition-W);
    if(cameraPosition.z>3.23&&W.x>4.24&&W.x<4.44&&W.z>0.)discard;
    bool front=W.z< -7.1 && W.x<0.;
    bool frosted=W.x>4.65;
    bool endWall=abs(dFdx(W.z))+abs(dFdy(W.z))<.00001;
    vec2 offset=vec2(endWall?W.x:W.z,W.y)-vec2(endWall?V.x:V.z,V.y)*.38;
    vec2 coord=vec2(.26,.71)+(offset-vec2(front?-1.89:0.,1.32))*vec2(.104,.168);
    float haze=smoothstep(-.28,3.9,W.y-V.y);
    vec3 leaves=textureLod(vista,coord,frosted?9.:(front?2.3:5.15)).rgb;
    vec3 noon=leaves*vec3(1.16,1.11,1.08)+vec3(.14,.19,.26)*haze;
    vec3 day=mix(noon,vec3(.86,.95,1.04),front?.18:frosted?.72:.39);
    vec3 evening=vec3(.006,.013,.036)+leaves*vec3(.023,.05,.107)*(.4+haze);
    float glow=pow(max(0.,dot(-V,normalize(vec3(.245,.285,-1.)))),26.);
    vec3 dusk=leaves*vec3(1.18,.64,.42)+mix(vec3(.19,.098,.08),vec3(.54,.315,.189),haze);
    dusk+=vec3(.72,.39,.12)*glow;
    gl_FragColor=vec4(mix(mix(evening,day,daylight),dusk,golden),1.);
    #include <colorspace_fragment>
   }`
 }));
 for(const [kind,axis,pos,lo,hi] of model.openings){
  if(kind!=='Window'||hi< -3.1||pos< -5||(axis==='x'&&lo<0))continue;
  const alongX=axis==='x',back=pos<0,dist=pos+(back?-.31:.31);
  let a=lo-1.2,b=hi+1.2;
  if(alongX&&back)a=2.49;
  if(!alongX&&pos<3)b=-5.27;
  if(!alongX&&pos<4&&pos>3)b=-3.24;
  if(!alongX&&Math.abs(pos-4.02)<.01){
   if(hi<0)b=-.14;else a=2.74
  }
  if(alongX&&!back&&lo>1)a=1.32;
  // A backdrop is wider than its opening for oblique views. Stop its
  // overhang inside the partition before it can enter a neighbouring room
  // (in particular the walk-in closet beside the living room window).
  for(const [x0,y0,x1,y1] of model.floors){
   const [start,end,near,far]=alongX?[x0,x1,y0,y1]:[y0,y1,x0,x1];
   if(dist<near||dist>far)continue;
   if(start>=hi)b=Math.min(b,Math.max(hi,start-.01));
   if(end<=lo)a=Math.max(a,Math.min(lo,end+.01));
  }
  const plane=new T.Mesh(own(new T.PlaneGeometry(b-a,4.6)),sky);
  if(alongX)plane.position.set((a+b)/2,1.3,-dist);
  else{plane.rotation.y=-Math.PI/2;plane.position.set(dist,1.3,-(a+b)/2)}
  view.add(plane)
 }
 // The broad living room and kitchen panes take on the room's reflection
 // after dark. Use the camera-only layer to avoid recursive reflections.
 function reflectedPane(w,h,x,y,z,yaw){
  const pane=own(new Reflector(own(new T.PlaneGeometry(w,h)),{textureWidth:464,textureHeight:336,multisample:0}));
  pane.getRenderTarget().texture.type=T.UnsignedByteType;
  pane.layers.set(1);pane.position.set(x,y,z);pane.rotation.y=yaw;
  pane.userData.afterDark=true;
  const mat=pane.material;
  mat.transparent=true;mat.depthWrite=false;pane.renderOrder=2;
  mat.fragmentShader=mat.fragmentShader.replace('gl_FragColor = vec4( blendOverlay( base.rgb, color ), 1.0 );',
   'gl_FragColor = vec4(base.rgb*vec3(.72,.78,.83),.32);');
  view.add(pane)
 }
 reflectedPane(3.52,2.005,-1.89,1.352,-model.openings[0][2]+.012,0);
 reflectedPane(1.73,2.102,3.514,1.445,4.155,-Math.PI/2)
}


// Rough dielectric reflection. Only the actual tile faces receive the pass,
// so grout and the textiles above them keep their matte finish.
function tileReflections(view,source){
 if(matchMedia('(pointer:coarse)').matches||navigator.hardwareConcurrency<5)return;
 const vertices=[],faces=[];
 source.traverse(m=>{
  if(!m.isMesh||m.parent.userData.layer!=='Floors'||m.material.map!==images.limestone&&m.material.map!==images.floor)return;
  const box=new T.Box3().setFromObject(m);
  if(Math.abs(box.max.y)>.001)return;
  const base=vertices.length/3;
  vertices.push(box.min.x,-box.max.z,0,box.max.x,-box.max.z,0,box.max.x,-box.min.z,0,box.min.x,-box.min.z,0);
  faces.push(base,base+1,base+2,base,base+2,base+3)
 });
 if(!faces.length)return;
 const geom=own(new T.BufferGeometry());
 geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geom.setIndex(faces);
 const plane=own(new Reflector(geom,{textureWidth:384,textureHeight:240,multisample:0}));
 const tex=plane.getRenderTarget().texture;
 tex.type=T.UnsignedByteType;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;
 plane.rotation.x=-Math.PI*.5;plane.position.y=.00045;plane.layers.set(1);
 plane.userData.floor=true;
 const m=plane.material;
 m.transparent=true;m.depthWrite=false;plane.renderOrder=-2;
 m.vertexShader='varying vec3 surfacePoint;\n'+m.vertexShader.replace('vUv = textureMatrix','surfacePoint=(modelMatrix*vec4(position,1.)).xyz; vUv = textureMatrix');
 m.fragmentShader='varying vec3 surfacePoint;\n'+m.fragmentShader.replace(
  'gl_FragColor = vec4( blendOverlay( base.rgb, color ), 1.0 );',
  `vec2 tc=vUv.xy/vUv.w;
   vec3 eye=normalize(cameraPosition-surfacePoint);
   float edge=pow(1.-clamp(eye.y,0.,1.),3.);
   float scatter=.002*sin(86.*surfacePoint.z+sin(138.*surfacePoint.x));
   tc+=vec2(scatter,.7*scatter);
   float level=3.75-1.3*edge;
   vec3 sheen=textureLod(tDiffuse,tc,level).rgb*.40;
   for(int j=0;j<4;j++){
     float t=float(j)*1.570796+.35;
     sheen+=textureLod(tDiffuse,tc+vec2(.014*cos(t),.031*sin(t)),level).rgb*.15;
   }
   gl_FragColor=vec4(sheen,.057+.24*edge);`);
 view.add(plane)
}
