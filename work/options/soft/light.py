from pathlib import Path
p=Path('walk-light.glsl')
s=p.read_text()
s=s.replace('    float sheen(','''    // A shielded up/down wall fixture. The footprint of its rectangular
    // opening widens with height, including the penumbra from the diffuser.
    float wallWash(vec3 ray,vec3 n){
      float h=abs(ray.y);
      float cone=smoothstep(.043,.078,h);
      float width=.043+h*.58;
      vec2 footprint=abs(ray.xz)/vec2(width,.065+h*.61);
      float aperture=1.-smoothstep(.52,1.45,length(footprint));
      float facing=max(0.,dot(n,ray)*inversesqrt(dot(ray,ray)+.0001));
      return (.24+.76*facing)*(.035+.77*cone*aperture)/(.025+dot(ray,ray));
    }
    float sheen(''')
s=s.replace('float tight=soft(P+.077*n,1.05);','float tight=soft(P+.077*n,1.05);')
s=s.replace('vec3 windowRay=lineSource(windowCenter,vec3(1.10,0.,0.));\n          cool+=transmission*area(windowRay,n,1.55,8.95,1.6);','''// Two broad sky patches above the sill, with a warmer return from
          // the floor. Open curtains reveal the side lights progressively.
          vec3 upper=windowCenter+vec3(.24, .48,0.)-P;
          vec3 lower=windowCenter+vec3(-.57,-.31,.03)-P;
          cool+=transmission*(area(upper,n,1.28,6.1,1.72)+area(lower,n,1.45,3.36,1.44));''')
s=s.replace('alt?1.07:1.58','alt?.98:1.29')
s=s.replace('cool+=w*(area(vec3(3.78,1.61,-4.11)-P,n,.87,3.11,1.36));','cool+=w*area(vec3(3.82,1.76,-4.11)-P,n,1.03,2.23,1.49);')
s=s.replace('cool+=w*(area(vec3(2.63,1.69,-5.61)-P,n,.91,alt?.55:1.75,1.32));','cool+=w*area(vec3(2.63,1.74,-5.61)-P,n,.96,alt?.38:.78,1.32);')
s=s.replace('vec3(2.01,2.48,-4.22)-P,n,.78,1.5,.8','vec3(2.01,2.48,-4.22)-P,n,.91,1.14,.8')
s=s.replace('accent+=w*(local(vec3(1.66,1.05,-5.63)-P,n,.22,.28)+local(vec3(3.56,1.05,-5.63)-P,n,.22,.28))*zoneOn[9];','''vec3 a=vec3(1.66,1.05,-5.667)-P,b=vec3(3.56,1.05,-5.667)-P;
              accent+=w*.372*(wallWash(a,n)+wallWash(b,n))*zoneOn[9];''')
s=s.replace('        vec3 indirect=fill','''        // A cooler exposed hemisphere, warm diffuse return under the
        // ledges and a broad pool of reflected daylight opposite each window.
        float roomMix=bedWeight*(1.-smoothstep(5.63,5.82,-z));
        float lounge=openPlan*(1.-smoothstep(-.34,1.43,z));
        float fabricRoom=roomMix+lounge;
        float bounceFloor=.46-.38*n.y;
        float fromSide=roomMix*exp(-.99*abs(3.81-x))*smoothstep(5.91,6.6,10.-z);
        float fromFront=lounge*exp(-.43*abs(windowZ-z))*transmission;
        float skyReturn=fromSide+fromFront;
        fill*=1.-fabricRoom*(.135+.19*daylight);
        fill+=skyReturn*daylight*mix(vec3(.04,.07,.129),vec3(.239,.152,.089),bounceFloor);
        fill+=vec3(.155,.078,.033)*bounceFloor*golden*skyReturn;
        vec3 indirect=fill''')
s=s.replace('float fromSide=roomMix*exp(-.99*abs(3.81-x))*smoothstep(5.91,6.6,10.-z);','float fromSide=roomMix*exp(-.99*abs(3.81-x));')
s=s.replace('        direct+=bulb*accent','''        direct*=1.-roomMix*(.13+.19*daylight);
        direct+=bulb*accent''')
s=s.replace('        direct+=sunlightTint*beam;', '''        // The bedroom slats scatter more of the direct light than the
        // broad living room glazing. Retain the daylight colour of the linen.
        direct+=sunlightTint*beam*(1.-.54*roomMix);
        indirect+=vec3(.071,.044,.024)*skyReturn*daylight*ambient*(1.-n.y*.37);''')
s=s.replace('        R=reflect(-v,n);','''        if(F.z>19.5&&F.z<22.5){
          vec2 st=abs(n.y)>.61?P.xz:vec2(P.z+P.x,P.y);
          float fiber=1.-smoothstep(.001,.005,length(fwidth(st)));
          float pick=sin(st.x*1930.+sin(st.y*430.))*sin(st.y*2090.);
          float slub=hash(vec3(floor(st*vec2(288.,216.)),8.))-.5;
          float yarn=pick*.072+.21*slub;
          albedo*=1.+fiber*yarn;
          n=normalize(n+vec3(.09,-.11,.085)*fiber*yarn);
        }
        R=reflect(-v,n);''')
s=s.replace('        rgb=film(rgb);','''        if(F.z>19.5&&F.z<22.5||F.z>10.5&&F.z<11.5){
          float grazing=pow(1.-clamp(dot(v,n),0.,1.),3.);
          float backlit=pow(max(0.,dot(solar,-v)),4.);
          float sheenLight=(.29+.71*daylight)*ambient;
          rgb+=sqrt(albedo)*(grazing*.095+.045*beam*backlit)*sheenLight;
        }
        // Gentle highlight compression on matte materials. Light sources
        // retain the brighter range needed by the lens diffusion pass.
        if(F.y<.1){
          vec3 shoulder=max(rgb-.47,0.);
          rgb-=fabricRoom*.56*shoulder*shoulder/(shoulder+.62);
        }
        rgb=film(rgb);''')
p.write_text(s)

