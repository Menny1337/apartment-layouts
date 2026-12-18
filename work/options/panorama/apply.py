from pathlib import Path
p=Path('interactives-walk.js');s=p.read_text().replace(' kitchenShade(view);',' kitchenShade(view);livingWindow(view,finishFn);');p.write_text(s)
p=Path('walk.js');s=p.read_text().replace("if(e.target.tagName==='SELECT'&&e.code.startsWith('Arrow'))return;","if((e.target.tagName==='SELECT'||e.target.type==='range')&&e.code.startsWith('Arrow'))return;")
s=s.replace(" url.hash='walk';",""" url.searchParams.set('window',[windowLight.value.x,windowLight.value.y].map(f=>Math.round(f*100)).join(','));
 url.hash='walk';""").replace(" enterWalk(true);",""" const setting=query.get('window');
 if(setting&&/^\\d{1,3},\\d{1,3}$/.test(setting)){
  const [a,b]=setting.split(',').map(v=>clamp(Number(v)/100,0,1));windowLight.value.set(a,b)
 }
 enterWalk(true);""").replace("walkAudio.exit();stopMove()","showWindowSettings(false);walkAudio.exit();stopMove()")
p.write_text(s)
p=Path('sound-walk.js');s=p.read_text().replace(' function playShade(open){',''' function playWindow(index,open,short=false){
  if(index){
   noiseBurst(.31,'bandpass',670,1.25,.042,.01,960);
   if(!short){
    for(let i=0;i<6;i++)noiseBurst(.052,'bandpass',1300+80*i,1.8,.026,.09+i*.109);
    tone(open?183:144,.082,'triangle',.07,.88,false,87)
   }
  }else{
   noiseBurst(short?.25:.76,'bandpass',1240,.75,.055,.03,480);
   if(!short)for(let i=0;i<11;i++)noiseBurst(.047,'bandpass',2580-i*63,1.3,.018,.05+i*.082)
  }
 }
 function playShade(open){''').replace('playShowerDoor,playShade,','playShowerDoor,playWindow,playShade,')
p.write_text(s)
p=Path('walk-light.js');s=p.read_text().replace('daylight,golden,screenPower,screenCenter,layoutId','daylight,golden,windowLight,screenPower,screenCenter,layoutId');p.write_text(s)
p=Path('walk-light.glsl');s=p.read_text().replace('uniform float screenPower;','uniform float screenPower;\n    uniform vec2 windowLight;')
s=s.replace('        if(openPlan>0.){\n          vec3 windowCenter=', '''        float transmission=(.215+.785*windowLight.x)*(.112+.888*windowLight.y);
        if(openPlan>0.){
          // Project slats and fabric onto the sunlit part of the room.
          float dz=P.z-windowZ;
          vec2 through=P.xy+solar.xy*dz/(-solar.z);
          if(dz>.055&&beam>0.&&through.x> -3.7&&through.x<-.08){
            float curtain=smoothstep(-.055,.055,through.x-(-1.89-windowLight.x*1.354))*
                          smoothstep(-.055,.055,(-1.89+1.635*windowLight.x)-through.x);
            float above=smoothstep(1.173,1.201,through.y);
            float left=smoothstep(-2.50,-2.46,through.x);
            float centre=1.-smoothstep(-1.319,-1.277,through.x);
            float slid=smoothstep(.27,.79,windowLight.y);
            float stacked=left*centre*slid;
            float aperture=mix(smoothstep(.82,1.,windowLight.y),smoothstep(.04,.85,windowLight.y)*(.46+.54*above),left*(1.-centre));
            float y0=abs(fract((through.y-1.19)/.0613)-.5);
            float stripe=1.-smoothstep(.24,.5,y0);
            float mask=mix(aperture*mix(stripe,.54,smoothstep(1.2,5.,dz)),1.,stacked);
            beam*=mask*mix(.046,1.,curtain);
          }
          vec3 windowCenter=''')
s=s.replace('cool+=area(windowRay,n,1.55,8.95,1.6);','cool+=transmission*area(windowRay,n,1.55,8.95,1.6);').replace('bounce=1.32/(1.+.17*','bounce=transmission*1.32/(1.+.17*').replace('lightShape+=openPlan*sky','lightShape+=transmission*openPlan*sky').replace('rgb+=albedo*daylight*(.37','rgb+=albedo*daylight*(x<0.?(.085+.915*windowLight.y):1.)*(.37').replace('vec3 indirect=fill*ambient;','vec3 indirect=fill*ambient*(1.-.47*openPlan*daylight*(1.-transmission));')
p.write_text(s)
