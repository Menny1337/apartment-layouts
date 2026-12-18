// One scene pass for both contact shading and optical diffusion. Work in
// scene-linear colour until the last pass. Only the beauty pass has mirrors.
function createWalkLens(){
 const phone=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
 const camera=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const screen=own(new T.PlaneGeometry(2,2));
 const size=new T.Vector2(),pixel={value:new T.Vector2()},scale={value:new T.Vector2()};
 const depth=new T.DepthTexture(1,1,T.UnsignedIntType);
 depth.minFilter=depth.magFilter=T.NearestFilter;
 const sceneColor=own(new T.WebGLRenderTarget(1,1,{
  depthTexture:depth,colorSpace:T.SRGBColorSpace,
  samples:phone?0:Math.min(2,r.capabilities.maxSamples)
 }));
 const effects=own(new T.WebGLRenderTarget(1,1,{
  depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter
 }));
 const common={sceneColor:{value:sceneColor.texture},surfaceDepth:{value:depth},
  pixel,scale,daylight,golden,range:{value:new T.Vector2(walkCam.near,walkCam.far)}};
 const shared=`
   varying vec2 st;
   uniform sampler2D sceneColor,surfaceDepth;
   uniform vec2 scale,pixel,range;
   uniform float daylight,golden;
   float eyeDepth(vec2 uv){
    float raw=texture2D(surfaceDepth,uv).x;
    return range.x*range.y/(range.y-raw*(range.y-range.x));
   }
   vec3 pointAt(vec2 uv){
    return vec3((uv*2.-1.)*scale,-1.)*eyeDepth(uv);
   }
   float lum(vec3 color){return dot(color,vec3(.2126,.7152,.0722));}
   float noise(vec2 uv){return fract(52.982*fract(dot(uv,vec2(.06711056,.00583715))));}
 `;
 function surface(code,extra={}){
  const plane=new T.Mesh(screen,own(new T.ShaderMaterial({
   uniforms:{...common,...extra},depthWrite:false,depthTest:false,
   vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:shared+code
  })));
  plane.frustumCulled=false;return plane
 }
 // Use the closer neighbour on each axis so thin foreground edges don't
 // bend the normal towards the wall behind them.
 const gather=surface(`
   void main(){
    vec2 uv=(floor(st/pixel)+.5)*pixel;
    vec3 p=pointAt(uv);
    vec2 dx=vec2(pixel.x,0.),dy=vec2(0.,pixel.y);
    vec3 a=pointAt(uv+dx)-p,b=p-pointAt(uv-dx);
    vec3 c=pointAt(uv+dy)-p,d=p-pointAt(uv-dy);
    vec3 n=cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d);
    n*=inversesqrt(max(dot(n,n),1e-20));
    float noiseAngle=noise(gl_FragCoord.xy)*6.2831853;
    vec2 spiral=vec2(cos(noiseAngle),sin(noiseAngle));
    float occlusion=0.;
    const int taps=${phone?10:18};
    float dist=max(-p.z,.18);
    vec2 radius=min(vec2(.22),vec2(.143)/(scale*dist));
    for(int i=0;i<taps;i++){
     float f=(float(i)+.6)/float(taps);
     vec2 sp=uv+spiral*(1.65*pixel+radius*f*f);
     sp=(floor(sp/pixel)+.5)*pixel;
     vec3 delta=pointAt(sp)-p;
     float dd=dot(delta,delta);
     float w=max(0.,1.-dd/.1089);
     float cosTheta=(dot(n,delta)-.0022)*inversesqrt(.00004+dd);
     if(min(min(sp.x,sp.y),min(1.-sp.x,1.-sp.y))>0.)
       occlusion+=max(0.,cosTheta-.085)*w*w;
     spiral=mat2(-.73737,.67549,-.67549,-.73737)*spiral;
    }
    float shade=min(.64,occlusion*(2.32/float(taps)));
    vec3 col=texture2D(sceneColor,st).rgb;
    float bright=smoothstep(.56,.95,lum(col));
    gl_FragColor=vec4(bright*col,shade);
   }`);
 const finish=surface(`
   uniform sampler2D lightField;
   void main(){
    vec3 center=texture2D(sceneColor,st).rgb;
    float z=eyeDepth(st);
    float shade=0.,sum=0.;
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
     vec2 p=st+vec2(float(i),float(j))*pixel*2.;
     float weight=1./(1.+abs(eyeDepth(p)-z)*82.);
     if(i==0||j==0)weight*=1.45;
     shade+=weight*textureLod(lightField,p,0.).a;
     sum+=weight;
    }
    float ao=shade/max(.01,sum);
    vec3 detail=vec3(0.);
    vec3 glow=vec3(0.);
    vec2 tap=vec2(pixel.x,0.);
    for(int j=0;j<4;j++){
     vec2 delta=vec2(tap.x,tap.y*pixel.y/pixel.x);
     detail+=texture2D(sceneColor,st+delta).rgb;
     glow+=textureLod(lightField,st+delta*8.,2.6).rgb*.14;
     glow+=textureLod(lightField,st+delta*25.,4.1).rgb*.095;
     tap=vec2(-tap.y,tap.x);
    }
    detail*=.25;
    float l=lum(center);
    // Soften single-pixel edges and restore the fine texture of flat surfaces.
    float contrast=abs(l-lum(detail));
    center=mix(center,detail,${phone?'.46':'.15'}*smoothstep(.055,.23,contrast));
    center+=clamp((center-detail)*.135,-.007,.009)*(1.-smoothstep(.018,.09,contrast));
    center*=1.-ao*vec3(.89,.95,1.)*(1.-smoothstep(.56,.96,l));
    // Light spreads more widely at night. Preserve contrast on the wall.
    float spread=mix(.149,.061,daylight)+.03*golden;
    center+=glow*spread*(1.-min(l,1.))*mix(vec3(1.,.89,.76),vec3(1.),daylight);
    vec2 axis=(st-.5)*1.414;
    float corner=dot(axis,axis);
    center*=1.035-.14*corner*corner;
    center=mix(vec3(lum(center)),center,1.047);
    gl_FragColor=vec4(max(center,0.),1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb+=(noise(gl_FragCoord.xy)-.5)/255.;
   }`,{lightField:{value:effects.texture}});
 return function draw(view){
  r.getDrawingBufferSize(size);
  const w=Math.max(2,size.x),h=Math.max(2,size.y);
  if(sceneColor.width!==w||sceneColor.height!==h){
   sceneColor.setSize(w,h);effects.setSize(Math.ceil(w*.5),Math.ceil(h*.5));
   pixel.value.set(1/w,1/h)
  }
  scale.value.set(1/walkCam.projectionMatrix.elements[0],1/walkCam.projectionMatrix.elements[5]);
  try{
   r.setRenderTarget(sceneColor);r.render(view,walkCam);
   r.setRenderTarget(effects);r.render(gather,camera);
  }finally{r.setRenderTarget(null)}
  r.render(finish,camera)
 }
}
