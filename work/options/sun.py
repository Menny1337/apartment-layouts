from pathlib import Path
def patch(file,*changes):
 s=Path('fidelity/'+file).read_text()
 for a,b in changes:
  assert a in s,a
  s=s.replace(a,b)
 Path(file).write_text(s)
patch('walk-light.js',
 ('const daylight={value:1};','const daylight={value:1},golden={value:0};'),
 (' daylight.value=day?1:0;',""" golden.value=day==='gold'?1:0;
 daylight.value=golden.value?.51:day?1:0;
 $('walkGold').setAttribute('aria-pressed',String(!!golden.value));
 if(walkScene&&day)walkScene.userData.sunAngle();
 day=day===true;"""),
 ('String(!day)','String(!day&&!golden.value)'),
 ("$('walkDay').onclick","$('walkGold').onclick=()=>setLighting('gold');\n$('walkDay').onclick"),
 ('  daylight,layoutId','  daylight,golden,layoutId'),
 (' function bake(scene){',""" // Retain one depth target. Re-project the static shell on preset changes.
 let last=-1;
 function bake(scene){
  if(last===golden.value)return;
  last=golden.value;
  dir.set(last?.245:.39,last?.285:.52,-1).normalize();
  cam.position.copy(pivot).addScaledVector(dir,15);cam.lookAt(pivot);cam.updateMatrixWorld();
  matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);"""),
 ('  const previous=r.getRenderTarget();','  const previous=r.getRenderTarget();'),
 ('images.vista},daylight','images.vista},daylight,golden'),
 ('uniform float daylight;','uniform float daylight,golden;'),
 ('gl_FragColor=vec4(mix(evening,day,daylight),1.);',"""float glow=pow(max(0.,dot(-V,normalize(vec3(.245,.285,-1.)))),26.);
    vec3 dusk=leaves*vec3(1.18,.64,.42)+mix(vec3(.19,.098,.08),vec3(.54,.315,.189),haze);
    dusk+=vec3(.72,.39,.12)*glow;
    gl_FragColor=vec4(mix(mix(evening,day,daylight),dusk,golden),1.);"""))
patch('walk.js',
 ('function interior(source){','function interior(source){\n dressWalk(source);'),
 (' sun.bake(view);',""" const shell=new T.Scene();
 shell.children=view.children.filter(o=>o.isMesh&&!o.isReflector&&!o.material.transparent);
 view.userData.sunAngle=()=>sun.bake(shell);
 view.userData.sunAngle();"""),
 (' for(const o of walkScene.children){',' walkAudio.listen();\n for(const o of walkScene.children){'),
 (' walkAudio.exit();',' walkPanel.classList.remove("cleanWalk");walkAudio.exit();'),
 (" if(e.code==='KeyM'", " if(e.code==='KeyH'&&!e.repeat)$('walkClean').click();\n if(e.code==='KeyM'"),
 ("$('walkSound').onclick=", """$('walkClean').onclick=()=>{
 const hide=walkPanel.classList.toggle('cleanWalk');
 $('walkClean').setAttribute('aria-pressed',String(hide));
 $('walkClean').title=hide?'Show controls (H)':'Hide controls (H)';
 canvas.focus({preventScroll:true})
};
$('walkSave').onclick=()=>{
 walkDraw();
 canvas.toBlob(blob=>{
  if(!blob)return;
  const link=document.createElement('a');
  link.href=URL.createObjectURL(blob);link.download='Apartment-'+$('walkLayout').selectedOptions[0].text+'-'+roomPicker.selectedOptions[0].text+'.png';
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),15000)
 });
 canvas.focus({preventScroll:true})
};
$('walkSound').onclick="""))
patch('web.py',("txt('walk-light.js')","txt('fidelity.js')+'\\n'+txt('walk-light.js')"))
patch('walk-light.glsl',
 ('daylight,windowZ','daylight,golden,windowZ'),
 ('vec2 tPos=P.xz/.60;', 'vec2 tPos=(vec2(P.x,-P.z)-vec2(0.,layoutId<.5?.38:.04))/.60;'),
 ('edgeDir.y*bevel','-edgeDir.y*bevel'),
 ('float weave=sin(P.x*340.+P.z*90.)*sin(P.z*340.-P.y*220.);',"""vec2 st=abs(n.y)>.65?P.xz:vec2(P.z+P.x,P.y);
          vec2 pix=fwidth(st);
          float weave=sin(st.x*910.+sin(st.y*40.))*cos(st.y*1080.)*(1.-smoothstep(.001,.004,max(pix.x,pix.y)));
          float yarn=sin(st.x*257.+st.y*4.)*cos(st.y*233.+sin(st.x*23.));
          albedo*=1.+.060*weave+.043*yarn*(1.-smoothstep(.003,.012,length(pix)));"""),
 ('vec3 indirect=fill*ambient;',"""fill*=mix(vec3(1.),vec3(.88,.80,.79),golden);
        fill+=golden*bounce*vec3(.063,.025,.009)*(1.-n.y*.55);
        vec3 indirect=fill*ambient;"""),
 ('direct+=vec3(3.64,3.02,2.23)*beam;',"""vec3 sunlightTint=mix(vec3(3.64,3.02,2.23),vec3(6.45,2.88,1.01),golden);
        direct+=sunlightTint*beam;"""),
 ('reflection=(env+lightShape','lightShape*=mix(vec3(1.),vec3(1.5,.85,.49),golden);\n          reflection=(env+lightShape'),
 ('        rgb=film(rgb);',"""        // Transmitted light in the fine folds of the window linen.
        if(F.z>2.5&&F.z<3.5){
          rgb+=albedo*daylight*(.37+.56*abs(n.z))*mix(vec3(.98,1.,1.12),vec3(2.35,1.21,.53),golden);
        }
        if(F.z>3.5){
          rgb+=albedo*vec3(1.34,1.19,.58)*daylight*pow(max(0.,dot(-v,solar)),3.)*(.28+abs(dot(n,solar)));
        }
        rgb=film(rgb);"""))
def button(key,title,path,text=''):
 return f'<button id="walk{key}" aria-label="{title}" title="{title}" aria-pressed="false"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{path}</svg>{text}</button>'
patch('walk.html',('  <button id="walkNight"', '  '+button('Gold','Golden hour','<path d="M2 17h20M6 21h12M6 17a6 6 0 1 1 12 0M12 3v4m-9 1 2.5 2.5M21 8l-2.5 2.5"/>','<span>Golden hour</span>')+'\n  <button id="walkNight"'),
 ('</svg>Daylight','</svg><span>Daylight</span>'),('</svg>Evening','</svg><span>Evening</span>'),
 (' <div id="walkMapPanel">',' <div id="walkShots">'+button('Save','Save view as PNG','<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/>').replace(' aria-pressed="false"','')+button('Clean','Hide controls (H)','<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>')+'</div>\n <div id="walkMapPanel">'))
Path('walk.css').write_text(Path('fidelity/walk.css').read_text()+"""
#walkShots{position:absolute;right:var(--gap);bottom:var(--gap);display:flex;padding:3px;gap:2px;border-radius:12px;background:#252f2ad6;backdrop-filter:blur(14px);border:1px solid #fff8}
#walkShots button{display:grid;place-items:center;color:white;background:transparent;border:none;width:36px;height:35px;border-radius:8px}
#walkShots button:hover{background:#ffffff28}
#walkLight #walkGold[aria-pressed=true]{background:#885029}
#walkUI.cleanWalk>:not(#walkShots),#walkUI.cleanWalk #walkSave{display:none!important}
#walkUI.cleanWalk #walkShots{opacity:.34}
#walkUI.cleanWalk #walkShots:hover{opacity:1}
@media(max-width:840px){#walkLight button span{display:none}#walkLight button svg{display:block}#walkHelp{display:none}}
@media(max-width:390px){#walkLight button{padding:7px}#walkMapPanel{top:calc(var(--gap) + 94px)}}
@media(max-height:520px){#walkMapPanel{top:calc(var(--gap) + 48px)}#walkHelp{display:none}}
@media(pointer:coarse){#walkHelp{display:none}#walkUI.cleanWalk #walkPad{display:block!important;opacity:.13}}
""")

