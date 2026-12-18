from pathlib import Path
def load(file):return Path('before_corner',file).read_text()
def save(file,data):Path(file).write_text(data)
s=load('web.py').replace("s+='\\n'+txt('walk-light.js')","s=s.replace('let footprints=',txt('corner.js')+'\\nlet footprints=')\ns+='\\n'+txt('walk-light.js')").replace("if '--inspect' in sys.argv:","s+='\\n'+txt('corner-walk.js')\nif '--inspect' in sys.argv:")
save('web.py',s)
s=load('viewer.js').replace('  for(let [x,y,z,w,d,h,col,rad,type,a] of boxes){','  if(model===existing)cornerDetails(g,name,full,ox,oy);\n  for(let [x,y,z,w,d,h,col,rad,type,a] of boxes){')
save('viewer.js',s)
s=load('walk.js').replace(' source.updateMatrixWorld(true);',' source.updateMatrixWorld(true);cornerTargets(source);')
s=s.replace('for(const {geometry:g,matrixWorld:matrix,material:m,parent} of list)','for(const {geometry:g,matrixWorld:matrix,material:m,parent,userData} of list)').replace('props[k+1]=emit?1:0','props[k+1]=userData.emitter||(emit?1:0)')
s=s.replace(' const id=locate(wx,wy);',''' if(!cornerSwitches.hidden){
  const facing=new T.Vector3(-3.1,1.25,-.38).project(walkCam);
  if(facing.z<0||facing.z>1||Math.abs(facing.x)>1.15||Math.abs(facing.y)>1.15||wy>3.2){
   cornerSwitches.hidden=true;roomPicker.value=String(walkRoom)
  }
 }
 const id=locate(wx,wy);''').replace('function jump(id){','function jump(id){\n cornerSwitches.hidden=true;')
s=s.replace(" $('walkLayout').value=String(choice);"," if(choice===0)roomPicker.add(new Option('Desk corner','-2'),1);\n $('walkLayout').value=String(choice);")
s=s.replace("stopMove();jump(+roomPicker.value<0?Math.max(0,walkRoom):+roomPicker.value);","stopMove();if(+roomPicker.value===-2)jumpToDesk();else jump(+roomPicker.value<0?Math.max(0,walkRoom):+roomPicker.value);")
s=s.replace("stopMove();walking=false;","stopMove();lampTap=null;canvas.style.removeProperty('cursor');canvas.removeAttribute('title');walking=false;")
save('walk.js',s)
s=load('walk-light.js').replace('const uniforms={sunDepth:', 'const uniforms={spotPower,taskPower,cornerEnabled:{value:cornerEnabled},spotPos:{value:cornerSource[0]},taskPos:{value:cornerSource[1]},sunDepth:')
save('walk-light.js',s)
s=load('walk-light.glsl').replace('    uniform float daylight,windowZ,layoutId;', '''    uniform float daylight,windowZ,layoutId;
    uniform float spotPower,taskPower;
    uniform vec3 spotPos,taskPos;
    uniform vec2 cornerEnabled;''')
s=s.replace('        direct*=contact;', '''        direct*=contact;
        if(!alt){
          // The adjustable wall head washes both wall faces. Its axis and the
          // desk light follow the actual lens positions in this walk scene.
          vec3 rel=P-spotPos;
          if(cornerEnabled.x>.5&&spotPower>.5&&dot(rel,rel)<3.24&&z<-.016){
            float reach=length(rel);
            float cone=smoothstep(.40,.86,dot(normalize(rel),normalize(vec3(-.55,-.825,.038))));
            float lambert=max(0.,dot(n,-rel)/max(.001,reach));
            float pool=(.095+lambert)*cone/(.094+dot(rel,rel));
            direct+=vec3(1.,.721,.421)*pool*1.18*(1.-smoothstep(.88,1.68,reach))*contact;
          }
          vec3 toLamp=taskPos-P;
          if(cornerEnabled.y>.5&&taskPower>.5&&dot(toLamp,toLamp)<1.96){
            float reach=length(toLamp);
            float cone=smoothstep(.35,.89,dot(normalize(toLamp),normalize(vec3(-.14,.988,.058))));
            float cosine=max(0.,dot(n,toLamp)/max(.001,reach));
            float pool=cone*(.07+cosine)/(.093+dot(toLamp,toLamp));
            direct+=vec3(1.,.824,.585)*pool*.94*(1.-smoothstep(.72,1.3,reach))*contact;
          }
        }''')
s=s.replace('        if(F.y>.5)rgb=mix(','''        if(F.y>3.5){
          float enabled=F.y<4.5?spotPower:taskPower;
          rgb=mix(vec3(.047),vec3(1.,.6,.18),enabled);
        }else if(F.y>1.5){
          float enabled=F.y<2.5?spotPower:taskPower;
          rgb=mix(rgb*.52,vec3(7.,4.27,1.99),enabled);
        }else if(F.y>.5)rgb=mix(''')
save('walk-light.glsl',s)
save('walk.css',load('walk.css')+'''
#deskLights:not([hidden]){position:absolute;display:flex;left:var(--gap);top:calc(var(--gap) + 100px);padding:3px;gap:2px;border:1px solid #fffc;border-radius:12px;background:#fcfbf5f2;backdrop-filter:blur(14px);box-shadow:0 3px 20px #15170c24;pointer-events:auto}
#deskLights button:not([hidden]){font-size:12px;border:0;background:none;display:flex;gap:7px;align-items:center;color:#46463d;border-radius:8px;padding:8px 10px}
#deskLights button::before{content:'';height:7px;width:7px;border-radius:50%;background:#a29e91}
#deskLights button[aria-pressed=true]{background:#37463f;color:white}
#deskLights button[aria-pressed=true]::before{background:#ffdc97;box-shadow:0 0 6px #ffcd74}
#deskLights button[hidden]{display:none}
@media(max-width:540px){#deskLights:not([hidden]){top:calc(var(--gap) + 91px)}#deskLights button:not([hidden]){font-size:11px;padding:7px}}
@media(max-height:460px){#deskLights:not([hidden]){top:var(--gap);left:50%;transform:translateX(-32%)}}
''')
