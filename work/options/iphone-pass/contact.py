from pathlib import Path
def patch(f,*edits):
 p=Path(f);s=p.read_text()
 for a,b in edits:
  assert a in s,a
  s=s.replace(a,b)
 p.write_text(s)
patch("web.py",("txt('walk-lens.js')","txt('contact-walk.js')+'\\n'+txt('walk-lens.js')"))
patch("walk.js",(' const V=20,X=184',' const contactField=floorContact();\n const V=20,X=184'),("  if(layer!=='Floors'&&o.parent!==source)boxes.push", "  if(layer!=='Floors'&&o.parent!==source&&a.y<.92)contactField.stamp(o);\n  if(layer!=='Floors'&&o.parent!==source)boxes.push"),(' const sun=makeSun();',' const sun=makeSun();\n sun.uniforms.contactField={value:contactField.finish()};'))
patch('walk-light.glsl',('    uniform mat4 sunMatrix;', '    uniform mat4 sunMatrix;\n    uniform sampler2D contactField;'),
 ('        vec3 sunlightTint=', '''        if(y<.048&&y>-.01&&n.y>.75){
          vec2 floorUV=(P.xz+vec2(4.35,7.89))*vec2(1./9.,1./15.);
          float support=textureLod(contactField,floorUV,1.46).r;
          float low=textureLod(contactField,floorUV,3.42).g;
          float broadFloor=textureLod(contactField,floorUV,5.04).b;
          float shade=1.-(.51*support+.40*low+.49*broadFloor)*.77;
          indirect*=max(.22,shade);
          direct*=max(.26,shade+.05);
        }
        vec3 sunlightTint='''))

