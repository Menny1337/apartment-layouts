from pathlib import Path
p=Path('walk-light.glsl')
s=p.read_text().replace('if(F.z>1.5)','if(F.z>1.5&&F.z<6.5)').replace('if(F.z>4.5){','if(F.z>4.5&&F.z<5.5){')
s=s.replace('        rgb=film(rgb);','''        if(F.z>5.5&&F.z<6.5){
          vec2 fabric=abs(n.y)>.6?P.xz:vec2(P.x+P.z,P.y);
          float nap=sin(fabric.x*680.+sin(fabric.y*380.))*cos(fabric.y*970.);
          float weave=1.-smoothstep(.002,.007,length(fwidth(fabric)));
          rgb*=1.+.145*nap*weave;
          rgb+=vec3(.016,.017,.019)*pow(1.-abs(dot(v,n)),1.75)*ambient;
        }
        if(F.z>6.5){
          // Soft, stretched light bands on the four brushed steel fronts.
          float facing=abs(n.x);
          float brush=hash(vec3(floor(y*1620.),floor(z*12.),1.))-.5;
          float ribbon=exp(-pow(abs(R.z+.48)*2.7,2.));
          float glint=exp(-pow(abs(R.z-.15)*6.2,2.));
          float brushed=.64+.22*ribbon+.09*glint+.055*brush;
          rgb=mix(rgb,rgb*vec3(.90,.955,1.07)*brushed+vec3(.012,.014,.018)*edge,facing);
        }
        rgb=film(rgb);''')
s=s.replace('          rgb*=vec3(1.09,1.076,1.065);','''          if(y<.02&&n.y>.97){
            // Broad warm highlights matched to the living room discs and
            // kitchen strip. Keep the tile grain visible across each pool.
            float rough=clamp((albedo.r-.12)*1.7,0.,.55);
            float glint=pow(max(0.,shine),1.24);
            vec3 lampColor=mix(vec3(1.,.714,.475),vec3(1.,.881,.729),daylight);
            rgb+=lampColor*(.12+.16*rough)*glint*ambient*mix(1.1,.45,daylight)*(1.-tileGroove);
            rgb+=vec3(.031,.028,.026)*ambient*(1.-tileGroove)*mix(.76,.51,daylight);
          }
          rgb*=vec3(1.09,1.076,1.065);''')
p.write_text(s)

