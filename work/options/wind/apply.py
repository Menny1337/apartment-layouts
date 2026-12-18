from pathlib import Path
def read(f):return Path('wind',f).read_text()
def save(f,s):Path(f).write_text(s)
f='sound-walk.js'
s=read(f).replace('src.start(0,rand()*13);\n  return {src,gain,attack:.32,release:.32}', '''// Keep a 20 Hz energy envelope of the actual leaf track. The visual
  // breeze follows this before distance, glass and curtains attenuate it.
  const energy=new Float32Array(260);
  for(let i=0;i<data.length;i++)energy[Math.floor(i/800)]+=data[i]*data[i]/800;
  const start=now(),offset=rand()*buffer.duration;
  src.start(start,offset);
  function gust(){
   const frame=(now()-start+offset)*20;
   const at=i=>energy[(Math.floor(frame)+i+energy.length)%energy.length];
   let sum=0;
   for(let i=-4;i<=4;i++)sum+=(5-Math.abs(i))*T.MathUtils.lerp(at(i),at(i+1),frame%1);
   return T.MathUtils.smoothstep(Math.sqrt(sum/25),.010,.045)
  }
  return {src,gain,attack:.32,release:.32,gust}''').replace('  at,listen,unlock,enter,exit,','  gardenGust:()=>outside&&unlockCtx()&&ctx.state===\'running\'?outside.leaves.gust():null,\n  at,listen,unlock,enter,exit,')
save(f,s)
f='outlook-walk.js'
s=read(f).replace('uniforms:{daylight,golden,atlas:', 'uniforms:{daylight,golden,breeze:gardenWind,atlas:',1).replace('defines:tex?{CUTOUT:1}:{},','defines:tex?{CUTOUT:1}:street?{GARDEN:1}:{},',1).replace('   attribute vec3 tint;', '''   attribute vec3 tint;
   #ifdef GARDEN
    attribute float branch;
    ${gardenMotion}
   #endif''',1).replace('    U=uv;', '''    #ifdef GARDEN
     if(branch>0.)P+=sway(P)*branch;
    #endif
    U=uv;''',1).replace('const points=[],colors=[],indices=[]','let branch=0;const branches=[];\n const points=[],colors=[],indices=[]',1).replace('  const t=color(c);points.push','  if(street)branches.push(branch);\n  const t=color(c);points.push',1).replace(" geo.setIndex(indices);geo.computeBoundingSphere();"," if(street)geo.setAttribute('branch',new T.Float32BufferAttribute(branches,1));\n geo.setIndex(indices);geo.computeBoundingSphere();",1).replace('frontGarden(view,{box,line,parked,rand});','frontGarden(view,{box,line,parked,rand,bough(...args){branch=1;line(...args);branch=0}});')
save(f,s)
f='panorama-walk.js'
s=read(f).replace('function frontGarden(view,{box,line,parked,rand})', '''// Wind travels across the park. The roots and lower trunks stay fixed.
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
function frontGarden(view,{box,line,bough,parked,rand})''').replace('line(split,joint,','bough(split,joint,').replace('line(joint,tip,','bough(joint,tip,')
s=s.replace('const pos=[],uv=[],strength=[],idx=[];', 'const pos=[],uv=[],strength=[],idx=[],sprigs=[];')
s=s.replace('for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){','''// Give each near cluster a flexible outer edge and a sheltered base.
  const steps=z>-16?3:1;
  for(let j=0;j<=steps;j++)for(let i=0;i<=steps;i++){
   const u=i/steps,v=j/steps;
   sprigs.push(x,y,z,v);
   if(i<steps&&j<steps){
    const l=offset+j*(steps+1)+i,r=l+steps+1;
    idx.push(l,l+1,r+1,l,r+1,r)
   }''').replace('  idx.push(offset,offset+1,offset+2,offset,offset+2,offset+3)','')
s=s.replace(" geo.setAttribute('exposure',"," geo.setAttribute('sprig',new T.Float32BufferAttribute(sprigs,4));\n geo.setAttribute('exposure',").replace('uniforms:{daylight,golden,leaf:', 'uniforms:{daylight,golden,breeze:gardenWind,leaf:')
s=s.replace('vertexShader:`attribute float exposure;', 'vertexShader:`${gardenMotion}\n   attribute vec4 sprig;attribute float exposure;').replace('P=position;U=uv;k=exposure;gl_Position=', '''vec3 base=sprig.xyz;
    float t=breeze.x;
    float phase=dot(base,vec3(2.41,3.15,1.7));
    float flutter=sin(5.2*t+phase)+.43*sin(9.6*t+phase*2.1+position.x*4.);
    float ripple=sin(7.8*t+phase+position.y*4.2);
    float bend=(.32+.68*sprig.w)*(.24+.76*breeze.y);
    P=position+sway(base)+bend*vec3(.031*flutter,.018*ripple,.022*(ripple+flutter));
    U=uv;k=exposure*(1.+.056*bend*ripple);
    gl_Position=''')
save(f,s)
f='walk.js'
s=read(f).replace('function walkDraw(){',Path('wind/motion').read_text()+'function walkDraw(){').replace(' walkAudio.listen();',' walkAudio.listen();updateGarden();').replace('function freeWalk(){','function freeWalk(){\n stopGarden();')
save(f,s)
