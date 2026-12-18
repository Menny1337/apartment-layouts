from pathlib import Path
p=Path('panorama-walk.js');s=p.read_text().replace("const amp=.052-.027*amount;", "const amp=.052-(side<0?.029:.041)*amount;")
s=s.replace("const x=x0-side*(u*span+.014*fall","const x=x0-side*(u*span+.008*fall")
s=s.replace('finishInfo.setZ(i,3);','finishInfo.setZ(i,3);')
s=s.replace("  const curtain=bake(pan),geo=curtain.geometry;","""  const curtain=bake(pan),geo=curtain.geometry;
  // Occlusion on the inward pleats survives minification at the doorway.""")
s=s.replace("     position.setXYZ(j*(cols+1)+(side<0?i:cols-i),x,y,depth)","""     const vertex=j*(cols+1)+(side<0?i:cols-i);
     const light=.82+.15*fold-.072*(j<=1||j===rows||i===0||i===cols);
     tint.setXYZ(vertex,.722*light,.679*light,.612*light);
     position.setXYZ(vertex,x,y,depth)""")
s=s.replace("   position.needsUpdate=true;geo.computeVertexNormals()", "   tint.needsUpdate=true;position.needsUpdate=true;geo.computeVertexNormals()")
s=s.replace('   const u=i%(cols+1),j=Math.floor(i/(cols+1));\n   finishInfo.setZ(i,3);\n   if(j<=1||j===rows||u===0||u===cols)tint.setXYZ(i,.621,.593,.535)','   finishInfo.setZ(i,3);')
s=s.replace("  for(let i=-13","  for(let i=-13")
s=s.replace(" for(let i=-13;i<12;i++){",""" // Tree wells and low bollard lamps along the park edge.
 for(const x of [-5.8,1.45,8.,-12.8])box(x,-4.586,-11.29,1.03,.037,.82,'564b3b');
 for(const x of [-8.9,-.35,7.15]){
  line([x,-4.64,-19.22],[x,-1.97,-19.22],.033,'3a4741');
  box(x,-1.938,-19.22,.27,.145,.27,'fff4da',2.2);
  box(x,-1.847,-19.22,.355,.042,.355,'414846')
 }
 for(let i=-13;i<12;i++){""")
s=s.replace("    float halo=pow", """    vec3 offset=P-vec3(-.35,-1.94,-19.22);
    night+=t*vec3(.52,.233,.081)/(1.+.44*dot(offset,offset));
    float halo=pow""")
s=s.replace(" const visible=walkRoom===0&&cornerSwitches.hidden;"," const visible=walkRoom===0&&cornerSwitches.hidden;")
p.write_text(s)
p=Path('outlook-walk.js');s=p.read_text().replace("    if(c.r>1.4){","""    if(P.z< -9.){
     float dx=mod(P.x+4.10,7.75)-3.875;
     float lamp=1./(1.+.21*(dx*dx+pow(abs(P.z+19.22),2.)+pow(abs(P.y+1.94),2.)));
     moon+=c*vec3(.81,.418,.159)*lamp;
     if(P.y< -4.44){
      float noise=.5+.25*sin(P.x*4.2+sin(P.z*13.))+.25*sin(P.z*9.6+sin(P.x*18.));
      c*=.72+.27*noise;
     }
    }
    if(c.r>1.4){""")
p.write_text(s)
p=Path("walk-light.glsl");s=p.read_text().replace("            beam*=mask*mix(.046,1.,curtain);","""            // Dappled light filtered by the close tree canopy.
            float crown=.11*sin(through.x*14.+sin(through.y*21.))+.095*cos(through.y*19.+through.x*9.);
            beam*=mask*mix(.046,1.,curtain)*(.768+crown);""")
p.write_text(s)
