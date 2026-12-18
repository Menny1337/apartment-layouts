from pathlib import Path
p=Path("panorama-walk.js");s=p.read_text()
s=s.replace("grille=wz-.30","grille=wz-.433").replace('grille+.199','grille+.226').replace("white='e5e4db'", "white='c7c5bb'")
s=s.replace(" tree(-5.77,-10.92", """ // A second row of trees and the distant garden beyond the opposite sidewalk.
 box(-2,-1.719,-26.64,38,6.18,.48,'b6ad94');
 for(let i=-17;i<=14;i+=3){
  for(const h of [-3,-.32]){
   box(i,h,-26.35,1.717,1.558,.27,'dfd9c2');
   box(i,h,-26.195,1.52,1.365,.118,'617171');
   box(i,h,-26.115,.063,1.365,.091,'eee9d6');
   box(i,h-.716,-26.066,1.694,.089,.278,'f1ece4')
  }
 }
 tree(-5.77,-10.92""")
s=s.replace(' for(let i=0;i<174;i++)cluster',""" for(const [x,z] of [[-4.23,-11.43],[2.53,-11.45],[-.69,-18.49],[-9.6,-19.86]]){
  for(let i=0;i<136;i++){
   const a=rand()*6.283,r=2.29*Math.sqrt(rand());
   const h=rand()*2.35-.86+.33*r;
   cluster(x+r*cos(a),h,z+r*sin(a),.94+rand()*.73,.47+rand()*.52)
  }
 }
 for(let i=0;i<220;i++)cluster(rand()*28-15,-3+rand()*4.73,-22-rand()*3.52,1.53+rand()*1.02,.54+rand()*.28);
 for(let i=0;i<174;i++)cluster""")
s=s.replace(" const track=millwork(root);\n track.box(center,2.554,z+.191,3.613,.036,.058,'e7e6e2',.005);","")
s=s.replace("  t.box(center,1.178,z+.034,.01,.018,.002,'e2ded5');","""  t.box(center+s*1.328,1.181,z+.049,.877,.036,.048,'ebebe6',.003);""")
s=s.replace("const day=vec3", "const day=vec3")
s=s.replace("vec3 day=vec3(.88,.887,.842)*(bounce+.08*gloss);","""float shade=1.-.24*smoothstep(.86,1.,abs(N.z));
   vec3 day=mix(vec3(.74,.753,.732),vec3(.545,.655,.651),1.-smoothstep(-3.14,-2.94,W.x))*(bounce+.08*gloss)*shade;""")
s=s.replace("gl_FragColor=vec4(mix(mix(lamp,day,daylight),day*vec3(1.14,.858,.58),golden),1.);","gl_FragColor=vec4(mix(mix(lamp,day,daylight),day*vec3(1.14,.858,.58),golden),1.);")
s=s.replace('float dist=smoothstep(8.,26.,-P.z);','float dist=smoothstep(8.,29.,-P.z);').replace('vec3(.071,.088,.116)','vec3(.055,.066,.078)').replace('(.006,.011,.017)','(.003,.008,.012)')
s=s.replace('const linen=millwork(pan).grid','millwork(pan).grid')
s=s.replace('const x0=center+1.8*side;', 'const x0=center+1.8*side;')
p.write_text(s)
p=Path("fidelity.js");s=p.read_text().replace("if(part.material.name==='edece8')frame.remove(part)","""const size=part.geometry.parameters;
  if(part.material.name==='edece8'||(part.material.name==='fbfaf6'&&(
    Math.abs(part.position.y-1.188)<.002||
    (size?.height>2&&Math.abs(part.getWorldPosition(new V()).x+1.89)<.02))))frame.remove(part)""")
p.write_text(s)
p=Path("walk-light.glsl");s=p.read_text().replace("          vec3 windowCenter=vec3(-1.89","""          if(dz<.255&&F.z>2.5&&F.z<3.5)beam=0.;
          vec3 windowCenter=vec3(-1.89""")
s=s.replace("          rgb+=albedo*daylight*(x<0.?(.085+.915*windowLight.y):1.)*(.37+.56*abs(n.z))*", """          if(x<0.)rgb*=.69+.19*abs(n.z);
          rgb+=albedo*daylight*(x<0.?(.08+.77*windowLight.y):1.)*(.28+.51*abs(n.z))*""")
p.write_text(s)
