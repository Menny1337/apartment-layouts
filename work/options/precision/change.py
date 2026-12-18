from pathlib import Path
def read(n):return Path('precision/old',n).read_text()
def save(n,s):Path(n).write_text(s)
n='details.js';s=read(n)
s=s[:s.index('function clockMat')]+Path('precision/clock.js').read_text()+s[s.index('function roomDetails'):]
s=s.replace("'ovenClk','22:43',","'ovenClk',").replace("'mwClk','22:42',","'mwClk',")
save(n,s)
n='viewer.js';s=read(n).replace("  closetDetails(g,","  if(model!==existing&&['Oven stack','Microwave niche'].includes(name))roomDetails(g,name,full,ox,oy);\n  closetDetails(g,")
s=s.replace("75 inch TV","Sony BRAVIA XR-77A80K").replace("The 75-inch display measures 166.0 × 93.4 cm.","Sony BRAVIA XR-77A80K · 172.2 × 99.8 × 5.4 cm without stand.")
save(n,s)
n='web.py';s=read(n).replace('The 75-inch screen is 166.0 × 93.4 cm.','Sony BRAVIA XR-77A80K · 172.2 × 99.8 × 5.4 cm without stand.').replace('75-inch','77-inch')
save(n,s)
n='fixtures-details.js';s=read(n)
s=s[:s.index('  // Left of sink')]+'''  // IMG_7256: the backsplash is uninterrupted over both bowls.
  wallOutlet(-1.777,-6.267,1.10,'+y',1);
'''+s[s.index('  wallOutlet(0.78'):]
save(n,s)
n='interactives-walk.js';s=read(n).replace('75" Smart TV','Sony BRAVIA XR-77A80K').replace('75" TV','77" BRAVIA')
s=s[:s.index('  const now=new Date();')]+s[s.index("  g.fillStyle='#636661'"):]
s=s.replace(' tex.colorSpace=T.SRGBColorSpace;\n return tex',''' if(mode===2){
  const draw=()=>{
   g.fillStyle='#e9e1d3';g.fillRect(373,104,245,91);
   g.fillStyle='#24282b';g.font='300 68px system-ui,sans-serif';g.fillText(clockText(),388,176);
   tex.needsUpdate=true
  };
  clockFaces.set('tv',draw);draw()
 }
 tex.colorSpace=T.SRGBColorSpace;
 return tex''',1)
s=s.replace(' const faucets=[',""" const spouts=[1,2].map(i=>model.parts.find(p=>p[0]==='Stainless sink '+i)[2][10]);
 const faucets=[""")
s=s[:s.index("  {id:'faucet_kitchen_1'")]+"""  ...spouts.map(([sx,y],i)=>({id:'faucet_kitchen_'+(i+1),label:i?'Kitchen right faucet':'Kitchen left faucet',
    sx,sy:y+.162,topZ:1.134,botZ:.762,hit:[sx,y+.075,1.08]}))
"""+s[s.index(' ];',s.index("  {id:'faucet_kitchen_2'")):]
save(n,s)
n='walk.js';s=read(n).replace('75 inch TV','Sony BRAVIA XR-77A80K').replace('function freeWalk(){','''function freeWalk(){
 clockFaces.delete('tv');clockFaces.delete('bedside');''').replace(' source.traverse(o=>{\n  if(!o.isMesh)return;',""" source.traverse(o=>{
  if(o.userData.clockHead)liveHands(view,o);
  if(!o.isMesh)return;""")
save(n,s)
n='furnishings.js';s=read(n)
s=s[:s.index(' for(const [a,len] of [[1.05')]+''' head.userData.clockHead=true;
'''+s[s.index(' h.disc(0,0,.034'):]
s=s.replace(" h.box(0,-.016,.033,.001,.052,.001,'9e482b').rotation.z=.16;",'')
s+="""
function liveHands(view,head){
 const pivot=new T.Group();head.matrixWorld.decompose(pivot.position,pivot.quaternion,pivot.scale);view.add(pivot);
 const hands=[.029,.042].map((len,i)=>{
  const mesh=new T.Mesh(own(new T.BoxGeometry(i?.0024:.0036,len,.001).translate(0,len*.5,0)),mat('34302d'));
  mesh.position.z=.032+i*.0012;pivot.add(mesh);return mesh
 });
 const draw=()=>{
  const min=houseTime.getMinutes();
  hands[0].rotation.z=-(houseTime.getHours()%12+min/60)*Math.PI/6;
  hands[1].rotation.z=-min*Math.PI/30
 };
 clockFaces.set('bedside',draw);draw()
}
"""
save(n,s)
n='closeup-walk.js';s=read(n).replace(' kitchenCloseups(source);',' fitDeck(source);oledDetail(source);kitchenCloseups(source);')
s=s.replace('[.154,.781,.027],[.163,.794,.024],[.167,.813,.023],[.174,.905,.022]', '[.154,.781,.04],[.163,.794,.04],[.167,.813,.04],[.174,.905,.04]').replace('.91,.022],[.178,.914,.022],[.182,.915,.022],[.189,.915,.023]', '.909,.04],[.178,.912,.04],[.182,.913,.04],[.189,.913,.042]').replace('[.191,.913,.024],[.192,.909,.024],[.192,.904,.024]', '[.191,.912,.043],[.192,.910,.044],[.192,.908,.044]')
s=s.replace("},'a9adb0',17);","},'a9adb0',30);").replace("box(-.048,1.005,.239,.019,.072,.013,'bcbeba',.005,17)","box(-.048,1.036,.239,.008,.084,.009,'bcbeba',.003,31)")
save(n,s+Path('precision/fittings.js').read_text())
n='furnishings.js';s=Path(n).read_text()
a=s.index(" for(const name of ['Stainless sink 1'");b=s.index('  disc(0,-.146',a)
p=s[a:b].replace('fabricKind=9','fabricKind=31').replace("'y',9","'y',31").replace("'x',9","'x',31").replace("'999a9c',9,false,12","'999a9c',31,false,20").replace("if(o.position.y>1.1&&","if(")
save(n,s[:a]+p+s[b:])
n='details.js';s=Path(n).read_text();s=s.replace("  cyl(-1.74,-6.14,.910,.034,.145,'65a844');","").replace("  cyl(-1.74,-6.14,1.055,.014,.024,'d63a35');","")
save(n,s)
n='walk-light.glsl';s=read(n).replace('        // Gentle highlight compression',"""        // Warm counter, window and overhead cupboards reflected in the
        // brushed bowls and in the narrower polished highlights of the taps.
        if(F.z>29.5&&F.z<31.5){
          bool tap=F.z>30.5;
          float blur=tap?.018:.13;
          float top=smoothstep(-blur,blur,R.y-.08);
          vec3 env=mix(vec3(.055,.044,.034),vec3(.39,.35,.30),top);
          float frame=smoothstep(.56-blur,.56+blur,R.x)*smoothstep(-.46,-.12,R.y);
          env=mix(env,vec3(.95,1.,1.04),frame*daylight);
          env*=1.-.81*smoothstep(.26-blur,.26+blur,R.y)*smoothstep(.14,.5,R.z);
          float gleam=exp(-abs(R.z+.53)/(blur+.013))+.46*exp(-abs(R.y-.08)/blur);
          float grain=hash(vec3(floor(P.y*1620.),floor(P.x*32.),floor(P.z*24.)))-.5;
          env*=.32+.47*daylight+.26*zoneOn[2];
          env+=gleam*vec3(.62,.59,.51)*(.25+.75*zoneOn[2]);
          rgb=mix(rgb,env*(.43+.57*ambient),tap?.92:.78);
          if(!tap)rgb*=clamp(.58+(y-.76)*2.9,.58,1.)+.079*grain;
        }
        if(F.z>31.5&&F.z<32.5){
          rgb*=1.+.14*(hash(floor(P*870.))-.5)+.08*(hash(floor(P*255.))-.5);
        }
        // Gentle highlight compression""").replace('-.44,.44),clamp(offset.z,-.79,.79)','-.478,.478),clamp(offset.z,-.85,.85)')
save(n,s)
