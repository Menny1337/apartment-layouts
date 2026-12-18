from pathlib import Path
p=Path('interactives-walk.js');s=p.read_text()
s=s[:s.index('  // Cinema Night')]+Path('iphone-pass/television.part').read_text()+s[s.index('  // Cinema letterbox'):]
s=s.replace("c.width=640;c.height=360;","c.width=1280;c.height=720;",1).replace('W=640,H=360;', 'W=640,H=360;g.scale(2,2);',1)
s=s.replace("function clearWalkInteractives(){","function clearWalkInteractives(){screenPower.value=0;")
s=s.replace("    tvItem.state=(tvItem.state+1)%3;", "    tvItem.state=(tvItem.state+1)%3;screenPower.value=tvItem.state;")
p.write_text(s)
p=Path('walk-light.js');s=p.read_text().replace('const daylight={value:1},golden={value:0};','const daylight={value:1},golden={value:0},screenPower={value:0},screenCenter={value:new T.Vector3()};').replace('  daylight,golden,layoutId:', '  daylight,golden,screenPower,screenCenter,layoutId:').replace('function addScreen(view,o,size,center){','function addScreen(view,o,size,center){\n screenCenter.value.copy(center);')
p.write_text(s)
p=Path('walk-light.glsl');s=p.read_text().replace('    uniform vec3 solar;', '    uniform vec3 solar,screenCenter;\n    uniform float screenPower;')
s=s.replace('        float gloss=', '''        if(screenPower>.5&&west>.5&&openPlan>.1){
          // Light from the screen falls most strongly on the unit immediately
          // beneath it. Use its measured half-extents to avoid a point hotspot.
          vec3 offset=P-screenCenter;
          vec3 closest=screenCenter+vec3(0.,clamp(offset.y,-.44,.44),clamp(offset.z,-.79,.79));
          vec3 L=closest-P;
          vec3 emit=screenPower>1.5?vec3(.86,.735,.58):
            mix(vec3(.64,.256,.118),vec3(.18,.22,.54),smoothstep(-.3,.22,offset.y));
          float falloff=1./(.18+dot(L,L));
          float cosine=max(0.,dot(n,normalize(L+vec3(.00001))));
          float front=smoothstep(-.04,.08,-offset.x);
          float highlight=pow(max(0.,dot(R,normalize(L+vec3(.00001)))),6.);
          rgb+=emit*(.07+.17*cosine)*front*falloff*albedo*ambient;
          rgb+=emit*.035*highlight*front*falloff;
          // A faint diffuse return on the plaster behind the panel.
          rgb+=albedo*emit*(1.-front)*.055*exp(-3.*length(L))*max(-n.x,0.);
        }
        float gloss=''')
s=s.replace('tileGroove=1.-smoothstep(.003,.007,edgeDist);','''float pixelSpan=clamp(max(fwidth(tPos.x),fwidth(tPos.y)),.001,.16);
            tileGroove=(1.-smoothstep(.002,.005+pixelSpan*.48,edgeDist))*min(1.,.008/pixelSpan);''')
p.write_text(s)
