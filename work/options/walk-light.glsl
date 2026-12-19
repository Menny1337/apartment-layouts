    uniform highp sampler2DShadow sunDepth;
    uniform mat4 sunMatrix;
    uniform sampler2D contactField;
    uniform vec3 solar,screenCenter;
    uniform float screenPower,heaterLevel;
    uniform vec4 deskLight;
    uniform vec2 windowLight;
    uniform float mediaStrip,daylight,golden,windowZ,layoutId;
    uniform float spotPower,taskPower,zoneOn[17];
    float getZone(int zi){
      for(int i=0;i<17;i++)if(i==zi)return zoneOn[i];
      return 1.;
    }
    uniform vec3 spotPos,taskPos;
    uniform vec2 cornerEnabled;
    const vec3 sky=vec3(.78,.90,1.10);
    const vec3 bulb=vec3(1.,.685,.413);

    // Orthographic sun, filtered in metres at the receiving surface.
    float sunlight(vec3 n,float cosine){
      vec3 a=(sunMatrix*vec4(P+n*.009,1.)).xyz*.5+.5;
      if(any(greaterThan(abs(a.xy-.5),vec2(.499))))return 0.;
      float total=0.;
      vec2 t=vec2(.00112,.0014);
      vec2 h=vec2(.97,.24);
      for(int i=0;i<12;i++){
        float r=sqrt((float(i)+.5)/12.);
        vec2 offset=t*h*r;
        total+=texture(sunDepth,vec3(a.xy+offset,a.z-.00011-.00069*r*(1.-cosine)));
        h=mat2(-.73737,.67549,-.67549,-.73737)*h;
      }
      return total/12.;
    }
    // Trace widening cones through the furniture occupancy mip chain.
    // Wider windows give softer, more diffuse occlusion than fittings.
    float visibility(vec3 n,vec3 ray,float wide){
      vec3 origin=P+.079*n;
      float d=length(ray);
      vec3 l=ray/max(d,.001);
      float shade=.0;
      for(int i=0;i<6;i++){
        float travel=.105*exp2(float(i)*.88);
        if(travel>d*.86)break;
        float mip=clamp(log2(travel*wide*5.8),.62,3.75);
        float density=soft(origin+l*travel,mip);
        shade=max(shade,density*(1.-smoothstep(.54,.86,travel/max(.001,d))));
      }
      return 1.-.89*smoothstep(.08,.83,shade);
    }
    float area(vec3 delta,vec3 n,float radius,float power,float width){
      float dist2=dot(delta,delta);
      float incidence=(dot(delta,n)+radius*.26)*inversesqrt(dist2+radius*radius*.25);
      float energy=power*clamp(incidence,0.,1.)/(radius*radius+dist2);
      if(energy<.008)return energy;
      return energy*mix(1.,visibility(n,delta,width),smoothstep(.008,.04,energy));
    }
    vec3 lineSource(vec3 center,vec3 span){
      return center+span*clamp(dot(P-center,span)/dot(span,span),-1.,1.)-P;
    }
    float local(vec3 ray,vec3 n,float radius,float power){
      float q=dot(ray,ray);
      float lambert=max(0.,dot(n,ray)*inversesqrt(q+.0001));
      return power*(.16+.84*lambert)/(radius*radius+q);
    }
    // A shielded up/down wall fixture. The footprint of its rectangular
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
    float sheen(vec3 source,vec3 reflected,float gloss){
      float a=max(0.,dot(normalize(source-P),reflected));
      return pow(a,gloss)+.22*pow(a,gloss*.17);
    }
    // Preserve chroma in the midtones, deepen darks slightly, and roll highlights towards white.
    vec3 film(vec3 c){
      float lum=dot(c,vec3(.2126,.7152,.0722));
      c*=mix(.92,1.03,smoothstep(.0,.42,lum));
      vec3 x=max(c-.42,0.);
      return min(c,vec3(.42))+.58*x/(.58+x*.85);
    }
    float hash(vec3 p){
      p=fract(p*.1031);p+=dot(p,p.yzx+33.33);
      return fract((p.x+p.y)*p.z);
    }
    // Soft linear light below each Studio shelf. Drop-off at the ends
    // widens with distance, and the lower ledge stops the upper wash.
    float shelfLight(vec3 p,vec3 normal,float center,float height,float span){
      float drop=height-p.y;
      if(drop<=0.)return 0.;
      float offset=p.z+center;
      float left=span+offset,right=span-offset;
      float dx=-.19-p.x;
      float d2=dx*dx+drop*drop+.004;
      float ends=.5*(left*inversesqrt(d2+left*left)+right*inversesqrt(d2+right*right));
      vec3 ray=vec3(dx,drop,clamp(offset,-span,span)-offset);
      float incidence=max(0.,dot(normal,ray))*inversesqrt(dot(ray,ray)+.0005);
      float beam=.33+.67*smoothstep(0.,.11,drop);
      return ends*beam*incidence*.027/(.008+d2);
    }
    void main(){
      vec3 n=normalize(N),v=normalize(cameraPosition-P);
      vec3 R=reflect(-v,n);
      vec3 albedo=C;
      float edge=pow(1.-clamp(dot(n,v),0.,1.),4.);
      float z=P.z,x=P.x,y=P.y;
      #ifdef GLAZING
        bool shower=x>3.2&&x<4.1&&z< -1.6&&z> -2.7;
        vec3 reflected=mix(vec3(.043,.047,.059),vec3(.67,.79,.88),daylight);
        gl_FragColor=vec4(reflected,(shower?.16:.066)+.37*edge);
        if(F.z>47.5){
          vec3 ray=reflect(-v,n);
          float glint=pow(max(0.,1.-abs(ray.y-.32)),16.)+pow(max(0.,1.-abs(ray.x+.6)),26.);
          vec3 light=mix(vec3(.26,.20,.14),vec3(.71,.68,.61),daylight);
          gl_FragColor=vec4(light*(.38+.75*glint+.58*edge),.079+.45*edge+.14*glint);
        }
      #else
        #ifdef SAMPLED
         #ifdef AVATAR_HAIR
          float along=mod(UV.y,2.);
          float across=UV.x+.23*sin(5.1*along-.65)*(1.-UV.x*UV.x);
          vec2 hairUV=vec2(351.+abs(across)*153.,397.+106.*(.5+.5*cos(6.2831853*along)))/512.;
          vec3 fibres=texture2D(videoSample,hairUV).rgb;
          if(UV.y<1.1){
            float base=smoothstep(.035,.24,UV.y)+.35*abs(UV.x);
            fibres/=1.+3.3*max(fibres.r-.035,0.);
            fibres*=1.-.25*smoothstep(.25,.58,abs(UV.x))*(1.-smoothstep(.22,.56,along));
            albedo*=mix(vec3(.014,.009,.007),fibres,min(base,1.));
          }
         #else
          albedo*=texture2D(videoSample,UV*repeatUV+offsetUV).rgb;
          #ifdef AVATAR_FACE
           // The fade follows the temple, arcs over the ear, then drops
           // towards the nape. Use atlas space so it follows the head rig.
           vec2 scalp=vec2(abs(UV.x-.5),UV.y)*512.;
           float back=smoothstep(126.,212.,scalp.x);
           float depth=scalp.y-27.*back;
           // Dim the longest silver strands as they meet the close cut.
           float tips=smoothstep(61.,85.,scalp.x)*(1.-smoothstep(134.,164.,scalp.x))
                     *smoothstep(47.,71.,scalp.y)*(1.-smoothstep(103.,132.,scalp.y));
           albedo*=1.-tips*.25
                      *(1.-smoothstep(.032,.179,albedo.r-albedo.b));
           float temple=smoothstep(65.,85.,scalp.x-17.*smoothstep(103.,164.,scalp.y));
           float border=165.+62.*smoothstep(131.,175.,scalp.x);
           float mask=temple*(1.-smoothstep(border-10.,border+22.,scalp.y));
           float grain=hash(vec3(floor(UV*1050.),2.));
           float fade=smoothstep(90.,155.,depth+5.*grain);
           float coverage=1.-smoothstep(.09,.335,albedo.r-albedo.b);
           // Blend out stray pale hairs where the clippers reach bare skin.
           float aboveEar=length((scalp-vec2(118.,146.))/vec2(28.,15.));
           coverage=mix(coverage,1.,1.-smoothstep(.42,1.,aboveEar));
           vec2 sampleUV=vec2(256.+sign(UV.x-.5)*(130.+.42*scalp.x),250.+.50*(scalp.y-165.))/512.;
           vec3 baseSkin=texture2D(videoSample,sampleUV).rgb;
           vec3 shaved=mix(vec3(.17,.095,.073),.52*baseSkin+vec3(.162,.082,.061),fade);
           shaved*=.89+.14*grain;
           float sideburn=(1.-smoothstep(1.,15.,abs(scalp.x-103.)))*smoothstep(132.,177.,scalp.y);
           shaved*=1.-sideburn*.48;
           shaved*=1.-.24*(1.-smoothstep(.06,1.2,aboveEar));
           float neck=smoothstep(133.,192.,scalp.x);
           shaved*=mix(vec3(1.),vec3(1.02,.97,.96),neck);
           shaved=mix(shaved,baseSkin,.68*neck*smoothstep(156.,235.,scalp.y));
           albedo=mix(albedo,shaved,mask*fade*coverage*.94);
          #endif
         #endif
         if(abs(F.z-49.)<.5)albedo=vec3(dot(albedo,vec3(.30,.59,.11)))*5.2;
        #endif
        #ifdef NORMALMAP
         vec2 nUV=UV*repeatUV+offsetUV;
         vec3 dp1=dFdx(P),dp2=dFdy(P);
         vec2 duv1=dFdx(nUV),duv2=dFdy(nUV);
         vec3 dp2perp=cross(dp2,n),dp1perp=cross(n,dp1);
         vec3 T=dp2perp*duv1.x+dp1perp*duv2.x;
         vec3 B=dp2perp*duv1.y+dp1perp*duv2.y;
         float maxLen=max(dot(T,T),dot(B,B));
         if(maxLen>1e-12){
           float invmax=inversesqrt(maxLen);
           vec3 mapN=(texture2D(normalSample,nUV).xyz*2.-1.)*vec3(.78,.78,1.);
           n=normalize(mat3(T*invmax,B*invmax,n)*mapN);
         }
        #endif
        float tileGroove=0.;
        #ifdef PORCELAIN
          if(abs(n.y)>.9){
            vec2 tPos=(vec2(P.x,-P.z)-vec2(0.,.38))/.60;
            vec2 tileId=floor(tPos);
            vec2 tileUV=fract(tPos);
            float edgeDist=min(min(tileUV.x,1.-tileUV.x),min(tileUV.y,1.-tileUV.y));
            float pixelSpan=clamp(max(fwidth(tPos.x),fwidth(tPos.y)),.001,.16);
            tileGroove=(1.-smoothstep(.002,.005+pixelSpan*.48,edgeDist))*min(1.,.008/pixelSpan);
            float bevel=smoothstep(.005,.018,edgeDist)*(1.-smoothstep(.018,.028,edgeDist));
            vec2 edgeDir=vec2(tileUV.x<.025?-1.:(tileUV.x>.975?1.:0.),tileUV.y<.025?-1.:(tileUV.y>.975?1.:0.));
            float tileVar=(hash(vec3(tileId,3.1))-.5)*.045;
            float stoneWave=sin(P.x*5.7+sin(P.z*4.3))*.011+cos(P.z*6.1-sin(P.x*5.1))*.011;
            n=normalize(n+vec3(edgeDir.x*bevel*.085+stoneWave,0.,-edgeDir.y*bevel*.085-stoneWave*.8));
            albedo*=1.+tileVar-tileGroove*.22;
          }
        #endif
        if(F.z>.5&&F.z<1.5){
          vec2 wood=abs(n.y)>.6?P.xz:vec2(P.x+P.z,P.y);
          float w=wood.x*133.+3.*sin(wood.y*5.+sin(wood.x*23.));
          albedo*=.98+.062*sin(w)+.042*sin(w*2.82)+.032*sin(w*7.1);
          n=normalize(n+vec3(cos(w)*.022,0.,sin(w)*.022)*(1.-abs(n.y)*.5));
        }else if(F.z>1.5&&F.z<6.5){
          vec2 st=abs(n.y)>.65?P.xz:vec2(P.z+P.x,P.y);
          vec2 pix=fwidth(st);
          float weave=sin(st.x*910.+sin(st.y*40.))*cos(st.y*1080.)*(1.-smoothstep(.001,.004,max(pix.x,pix.y)));
          float yarn=sin(st.x*257.+st.y*4.)*cos(st.y*233.+sin(st.x*23.));
          albedo*=1.+.060*weave+.043*yarn*(1.-smoothstep(.003,.012,length(pix)));
          albedo*=1.+weave*.028;
          n=normalize(n+vec3(weave*.018,weave*.012,-weave*.018));
        }
        if(F.z>10.5&&F.z<11.5){
          // Bouclé yarns: keep the coarse slubs but filter individual
          // crossing fibres once the pixel footprint exceeds their pitch.
          vec2 st=abs(n.y)>.71?P.xz:vec2(P.z+P.x,P.y);
          float px=length(fwidth(st));
          float thread=sin(st.x*1430.+.39*sin(st.y*163.))*cos(st.y*1530.);
          float grit=hash(vec3(floor(st*410.),.5))-.5;
          float fuzz=(thread*.22+grit*.34)*(1.-smoothstep(.001,.005,px));
          float yarn=sin(st.x*384.+sin(st.y*41.))*cos(st.y*402.+.18*sin(st.x*10.));
          float tuft=hash(vec3(floor(st*113.),.8))-.5;
          vec2 spun=st*vec2(166.,72.);
          float knot=hash(vec3(floor(spun),.2))-.5;
          float nap=.061*sin(spun.y*3.14159+.14*sin(spun.x*.7))+.17*knot;
          albedo*=1.+nap*(1.-smoothstep(.003,.009,px));
          albedo*=vec3(1.16,1.175,1.19)*(1.+fuzz+(.076*yarn+.11*tuft)*(1.-smoothstep(.004,.011,px)));
          n=normalize(n+vec3(.063*fuzz,-.11*fuzz,.05*fuzz));
        }
        if(F.z>19.5&&F.z<22.5){
          vec2 st=abs(n.y)>.61?P.xz:vec2(P.z+P.x,P.y);
          float fiber=1.-smoothstep(.001,.005,length(fwidth(st)));
          float pick=sin(st.x*1930.+sin(st.y*430.))*sin(st.y*2090.);
          float slub=hash(vec3(floor(st*vec2(288.,216.)),8.))-.5;
          float yarn=pick*.072+.21*slub;
          albedo*=1.+fiber*yarn;
          n=normalize(n+vec3(.09,-.11,.085)*fiber*yarn);
        }
        if(F.z>22.5&&F.z<24.5){
          bool ribs=F.z>23.5;
          float span=ribs?-z-1.71:2.35-x;
          float vertical=2.04-y;
          vec2 st=vec2(span,vertical);
          vec2 unit=vec2(.60,.30);
          vec2 seam=abs(fract(st/unit+.5)-.5)*unit;
          // The narrow face is a single width at this return.
          if(ribs)seam.x=.5;
          vec2 footprint=min(fwidth(st),vec2(.018));
          vec2 grout=(1.-smoothstep(vec2(.0005),.0012+footprint*.65,seam))*min(vec2(1.),.0038/max(footprint,vec2(.00001)));
          float joint=max(grout.x,grout.y);
          float grit=hash(vec3(floor(st*690.),.65))-.5;
          float chips=hash(vec3(floor(st*201.),.28))-.5;
          float flecks=hash(vec3(floor(st*77.),.78))-.5;
          albedo*=1.+grit*.17+chips*.09+flecks*.032;
          if(ribs){
            float signSlope=mod(floor(vertical/.06),2.)<1.?1.:-1.;
            float t=span+signSlope*vertical*.83;
            float slope=cos(t*917.)*(1.-smoothstep(.001,.007,fwidth(t)));
            n=normalize(n+vec3(0.,signSlope*.054,.068)*slope);
          }else{
            float streak=sin(span*132.+.062*sin(vertical*51.));
            albedo*=1.+.016*streak+.024*cos(vertical*64.+.24*sin(span*26.));
          }
          albedo=mix(albedo,vec3(.461,.446,.419),joint*.74);
        }
        R=reflect(-v,n);
        edge=pow(1.-clamp(dot(n,v),0.,1.),4.);
        float tight=soft(P+.077*n,1.05);
        float broad=soft(P+.198*n,2.68);
        float ambient=clamp(1.07-.70*tight-.72*broad,.21,1.);
        float contact=1.-smoothstep(.05,.82,tight)*.74;
        float sunCos=max(0.,dot(n,solar));
        float beam=0.;
        if(daylight>.01&&sunCos>.035)beam=sunlight(n,sunCos)*sunCos;
        float cool=0.,warm=0.,accent=0.,shine=0.,bounce=0.;
        bool alt=layoutId>.5;
        // Overlapping influence volumes keep changes in illumination
        // continuous across the entry, doorways and shared floor.
        float east=smoothstep(-.21,.33,x);
        float west=1.-east;
        float northWing=1.-smoothstep(3.125,3.235,z);
        float openPlan=west*(1.-smoothstep(3.35,5.4,z));
        float worktop=mix(smoothstep(1.33,3.68,z),1.-northWing,east);
        float sleeping=1.-smoothstep(-2.89,-2.44,z);
        float spare=smoothstep(-.18,.30,z);
        float hallWeight=east*(1.-sleeping)*(1.-spare);
        float privateRooms=east*northWing;
        float bedWeight=privateRooms*sleeping;
        float studyWeight=privateRooms*spare;
        float transmission=(.215+.785*windowLight.x)*(.112+.888*windowLight.y);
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
            // Dappled light filtered by the close tree canopy.
            float crown=.11*sin(through.x*14.+sin(through.y*21.))+.095*cos(through.y*19.+through.x*9.);
            beam*=mask*mix(.046,1.,curtain)*(.768+crown);
          }
          if(dz<.255&&F.z>2.5&&F.z<3.5)beam=0.;
          vec3 windowCenter=vec3(-1.89,1.48,windowZ+.24);
          // Two broad sky patches above the sill, with a warmer return from
          // the floor. Open curtains reveal the side lights progressively.
          vec3 upper=windowCenter+vec3(.24, .48,0.)-P;
          vec3 lower=windowCenter+vec3(-.57,-.31,.03)-P;
          cool+=transmission*(area(upper,n,1.28,6.1,1.72)+area(lower,n,1.45,3.36,1.44));
          bounce=transmission*1.32/(1.+.17*pow(max(z-windowZ,0.),2.));
          vec3 ceilingA=vec3(-1.89,2.51,-2.9),ceilingB=vec3(-1.89,2.51,windowZ+1.);
          warm+=area(ceilingA-P,n,.81,alt?.98:1.29,.78)*zoneOn[0]+area(ceilingB-P,n,.77,1.06,.8)*zoneOn[10];
          warm+=area(vec3(-1.16,2.48,1.75)-P,n,.78,1.87,.78)*zoneOn[1];
          shine+=sheen(ceilingA,R,140.)*zoneOn[0]+.75*sheen(ceilingB,R,123.)*zoneOn[10]+.9*sheen(vec3(-1.16,2.5,1.75),R,138.)*zoneOn[1];
          if(alt){
            vec3 bar=lineSource(vec3(-2.32,1.5,-1.35),vec3(.48,0.,0.));
            accent+=local(bar,n,.46,.88)*(.32+.68*smoothstep(-.1,.25,bar.y))*zoneOn[16];
            if(layoutId<1.5){
              accent+=(local(vec3(-3.615,1.51,-3.145)-P,n,.21,.21)+local(vec3(-3.615,1.51,-5.175)-P,n,.21,.21))*zoneOn[0];
            }
            if(z> -1.25){
              accent+=smoothstep(-1.25,.14,z)*local(lineSource(vec3(-.57,2.47,1.8),vec3(0.,0.,.78)),n,.55,.72)*zoneOn[1];
              if(y<.33)accent+=local(lineSource(vec3(-.27,.155,1.62),vec3(0.,0.,.95)),n,.135,.057)*(1.-smoothstep(.16,.33,y))*zoneOn[11];
            }
          }else{
            accent+=local(vec3(-1.76,1.922,3.31)-P,n,.22,.36)*zoneOn[11];
          }
          if(alt)accent+=local(vec3(-1.935,1.915,3.345)-P,n,.22,.36)*zoneOn[11];
          cool*=openPlan;warm*=openPlan;accent*=openPlan;shine*=openPlan;bounce*=openPlan;
        }
        if(worktop>0.){
          cool+=worktop*(area(vec3(3.415,1.54,4.355)-P,n,1.02,3.83,1.46));
          cool+=worktop*(area(vec3(2.225,1.76,5.79)-P,n,.93,1.87,1.47));
            bounce+=worktop*(.78/(1.+.28*pow(abs(2.85-x),2.)));
            vec3 sink=lineSource(vec3(-.55,2.51,5.15),vec3(.58,0.,0.));
            vec3 hob=lineSource(vec3(1.35,2.51,5.15),vec3(.58,0.,0.));
            warm+=worktop*(area(sink,n,.81,1.36,.84)*zoneOn[2]+area(hob,n,.81,1.36,.84)*zoneOn[12]);
            accent+=worktop*area(lineSource(vec3(1.945,1.925,3.865),vec3(0.,0.,.39)),n,.50,.83,1.24)*zoneOn[13];
            shine+=worktop*(.8*sheen(vec3(-.55,2.54,5.15),R,125.)*zoneOn[2]+.8*sheen(vec3(1.35,2.54,5.15),R,125.)*zoneOn[12]+.56*sheen(vec3(1.945,1.964,3.865),R,100.)*zoneOn[13]);
        }
        if(bedWeight>0.){
          float closet=1.-smoothstep(-6.07,-5.53,z);
          if(closet>0.){
            warm+=closet*bedWeight*area(vec3(.78,2.51,-6.6)-P,n,.68,1.5,.88)*zoneOn[8];
            if(alt){
              accent+=closet*bedWeight*local(lineSource(vec3(.65,1.95,-7.12),vec3(.45,0.,0.)),n,.24,.34)*zoneOn[8];
              accent+=closet*bedWeight*local(lineSource(vec3(.34,1.32,-6.36),vec3(0.,0.,.42)),n,.22,.16)*zoneOn[8];
            }
          }
          float w=bedWeight*(1.-closet);
          if(w>0.){
            cool+=w*area(vec3(3.82,1.76,-4.11)-P,n,1.03,2.23,1.49);
            cool+=w*area(vec3(2.63,1.74,-5.61)-P,n,.96,alt?.38:.78,1.32);
            bounce+=w*(.84/(1.+.6*abs(x-3.9)));
            // Broad daylight through the recessed bedroom window, softened
            // by the slats. Project the opening onto the folds and floor.
            float reach=max(0.,3.92-x);
            vec2 hit=vec2(z-.13*reach,y+reach*.73);
            vec2 edgeDist=abs(hit-vec2(-4.11,1.625))-vec2(.51,.384);
            float penumbra=.035+.19*reach;
            float skyPatch=1.-smoothstep(-penumbra,penumbra,max(edgeDist.x,edgeDist.y));
            float sideDot=max(dot(n,normalize(vec3(1.,.73,-.13))),0.);
            float blades=1.-.18*exp(-3.5*reach)*(.5+.5*cos(hit.y*104.));
            cool+=w*skyPatch*sideDot*blades*.82;
            bounce+=w*.18*exp(-abs(z+4.11)*1.5-reach*.65);

            warm+=w*(area(vec3(2.01,2.48,-4.22)-P,n,.91,1.14,.8))*zoneOn[7];
            shine+=w*(sheen(vec3(2.01,2.48,-4.22),R,106.))*zoneOn[7];
            if(alt){
              accent+=w*(local(vec3(1.504,1.035,-5.415)-P,n,.24,.34)*zoneOn[9]+local(vec3(3.646,1.035,-5.415)-P,n,.24,.34)*zoneOn[15]);
              accent+=w*(local(lineSource(vec3(2.542,1.173,-5.61),vec3(1.31,0.,0.)),n,.156,.14)*smoothstep(1.02,1.16,y))*zoneOn[7];
            }else{
              vec3 a=vec3(1.66,1.05,-5.667)-P,b=vec3(3.56,1.05,-5.667)-P;
              accent+=w*.372*(wallWash(a,n)*zoneOn[9]+wallWash(b,n)*zoneOn[15]);
            }
          }
        }
        if(studyWeight>0.){
          cool+=studyWeight*(area(vec3(3.78,1.58,1.84)-P,n,.91,3.06,1.39));
          bounce+=studyWeight*(.68/(1.+.38*abs(x-3.9)));
          warm+=studyWeight*(area(vec3(2.02,2.49,1.6)-P,n,.85,2.3,.83))*zoneOn[6];
          shine+=studyWeight*(sheen(vec3(2.02,2.49,1.6),R,135.))*zoneOn[6];
          if(alt){
            accent+=studyWeight*(local(lineSource(vec3(2.33,1.49,2.75),vec3(.61,0.,0.)),n,.23,.15))*zoneOn[6];
            if(layoutId>1.5){
              accent+=studyWeight*(local(lineSource(vec3(.49,1.44,1.65),vec3(0.,0.,.51)),n,.19,.1))*zoneOn[6];
              accent+=studyWeight*(local(lineSource(vec3(1.89,2.17,.24),vec3(.41,0.,0.)),n,.31,.27))*zoneOn[6];
            }else accent+=local(lineSource(vec3(2.6,1.56,.38),vec3(.8,0.,0.)),n,.22,.26)*zoneOn[6];
          }
        }
        if(hallWeight>0.){
          float wash=smoothstep(.86,1.24,x);
          float wc=(1.-smoothstep(2.24,2.34,x))*(1.-smoothstep(-1.83,-1.71,z));
          float corridor=hallWeight*(1.-wash);
          float bath=hallWeight*wash*(1.-wc);
          if(corridor>0.){
            warm+=corridor*area(lineSource(vec3(alt?.34:.58,2.07,-1.3),vec3(0.,0.,.94)),n,.63,.79,.81)*zoneOn[3];
            cool+=corridor*area(vec3(-.92,1.38,-1.4)-P,n,1.46,.9,1.6);
          }
          if(wash*wc>0.)warm+=hallWeight*wash*wc*area(vec3(1.68,2.48,-2.24)-P,n,.75,2.05,.88)*zoneOn[5];
          if(bath>0.){
            bounce+=bath*.57;
            cool+=bath*area(vec3(4.34,1.74,-1.31)-P,n,1.28,5.,1.6);
            vec3 strip=lineSource(vec3(2.57,1.967,-.116),vec3(.376,0.,0.));
            warm+=bath*local(strip,n,.49,.56)*zoneOn[14]*smoothstep(-1.6,-.5,z);
            warm+=bath*area(vec3(2.76,2.41,-1.17)-P,n,.76,1.63,.88)*zoneOn[4];
          }
        }
        vec3 fill=mix(vec3(.129,.101,.08),vec3(.254,.246,.228),daylight);
        fill+=bounce*mix(vec3(.012,.019,.045),vec3(.199,.208,.218),daylight);
        fill*=1.+.12*n.y;
        fill*=mix(vec3(1.),vec3(.88,.80,.79),golden);
        fill+=golden*bounce*vec3(.063,.025,.009)*(1.-n.y*.55);
        // A cooler exposed hemisphere, warm diffuse return under the
        // ledges and a broad pool of reflected daylight opposite each window.
        float roomMix=bedWeight*(1.-smoothstep(5.63,5.82,-z));
        float lounge=openPlan*(1.-smoothstep(-.34,1.43,z));
        float fabricRoom=roomMix+lounge;
        float bounceFloor=.46-.38*n.y;
        float fromSide=roomMix*exp(-.99*abs(3.81-x));
        float fromFront=lounge*exp(-.43*abs(windowZ-z))*transmission;
        float skyReturn=fromSide+fromFront;
        fill*=1.-fabricRoom*(.135+.19*daylight);
        fill+=skyReturn*daylight*mix(vec3(.04,.07,.129),vec3(.239,.152,.089),bounceFloor);
        fill+=vec3(.155,.078,.033)*bounceFloor*golden*skyReturn;
        vec3 indirect=fill*ambient*(1.-.47*openPlan*daylight*(1.-transmission));
        vec3 direct=sky*cool*mix(.036,.76,daylight);
        direct+=mix(vec3(1.,.764,.532),vec3(1.,.88,.719),daylight)*warm*mix(1.34,.64,daylight);
        // The window wash fades over the return at the back of the sofa.
        // Grazing skylight picks out raised fibres and curved cushion tops.
        if(lounge>0.){
          float distanceAlong=max(0.,P.z-windowZ);
          float edgeLight=lounge*transmission*daylight*ambient;
          float facingWindow=max(0.,dot(n,normalize(vec3(.49, .32, -1.))));
          float fade=1./(1.+.108*distanceAlong*distanceAlong);
          indirect+=edgeLight*mix(vec3(.195,.218,.256),vec3(.39,.213,.097),golden)
                   *fade*(.3+1.18*facingWindow);
          float fromFloor=smoothstep(.04,.56,y)*(1.-smoothstep(.58,2.43,y));
          indirect+=vec3(.082,.052,.029)*lounge*ambient*fromFloor*transmission*daylight*
                    smoothstep(.36,.92,n.x)*exp(-abs(z+3.9)*.7);
        }
        direct*=1.-roomMix*(.13+.19*daylight);
        direct+=bulb*accent*mix(1.54,.85,daylight);
        direct*=contact;
        if(!alt){
          // The adjustable wall head washes both wall faces. Its axis and the
          // desk light follow the actual lens positions in this walk scene.
          vec3 rel=P-spotPos;
          if(cornerEnabled.x>.5&&spotPower>.5&&dot(rel,rel)<3.24&&z<-.016){
            float reach=length(rel);
            float cone=smoothstep(.32,.91,dot(normalize(rel),normalize(vec3(-.49,-.88,-.065))));
            float lambert=max(0.,dot(n,-rel)/max(.001,reach));
            float pool=(.143+lambert)*cone/(.159+dot(rel,rel));
            direct+=vec3(1.,.721,.421)*pool*.82*(1.-smoothstep(.88,1.68,reach))*contact;
          }
          vec3 toLamp=taskPos-P;
          if(cornerEnabled.y>.5&&taskPower>.5&&dot(toLamp,toLamp)<1.96){
            float reach=length(toLamp);
            float cone=smoothstep(.35,.89,dot(normalize(toLamp),normalize(vec3(-.14,.988,.058))));
            float cosine=max(0.,dot(n,toLamp)/max(.001,reach));
            float pool=cone*(.07+cosine)/(.093+dot(toLamp,toLamp));
            direct+=vec3(1.,.824,.585)*pool*.94*(1.-smoothstep(.72,1.3,reach))*contact;
          }
        }
        if(y<.048&&y>-.01&&n.y>.75){
          vec2 floorUV=(P.xz+vec2(4.35,7.89))*vec2(1./9.,1./15.);
          float support=textureLod(contactField,floorUV,1.46).r;
          float low=textureLod(contactField,floorUV,3.42).g;
          float broadFloor=textureLod(contactField,floorUV,5.04).b;
          float shade=1.-(.51*support+.40*low+.49*broadFloor)*.77;
          indirect*=max(.22,shade);
          direct*=max(.26,shade+.05);
        }
        vec3 sunlightTint=mix(vec3(3.64,3.02,2.23),vec3(6.45,2.88,1.01),golden);
        // The bedroom slats scatter more of the direct light than the
        // broad living room glazing. Retain the daylight colour of the linen.
        direct+=sunlightTint*beam*(1.-.54*roomMix);
        indirect+=vec3(.071,.044,.024)*skyReturn*daylight*ambient*(1.-n.y*.37);
        vec3 rgb=albedo*(indirect+direct);
        // Soft contact on the plaster and a small amount of reflected
        // heat from the wall behind the shield, confined to the bathroom.
        if(!alt&&x>1.08&&x<2.65&&z> -1.717&&z<-.5&&y>.82){
          vec3 q=P-vec3(2.018,2.196,-1.619);
          float wall=smoothstep(.054,.085,-q.z)*max(0.,n.z);
          float mask=length(max(abs(q.xy+vec2(-.033,.039))-vec2(.264,.095),vec2(0.)));
          float shade=wall*(1.-smoothstep(.008,.043,mask));
          rgb*=1.-.78*shade;
          float fall=exp(-4.3*length(vec3(max(0.,abs(q.x)-.19),q.y,q.z)));
          float wash=wall*fall*(1.-.87*shade);
          float returnLight=smoothstep(1.24,2.02,y)*exp(-1.15*abs(q.x))*(1.-smoothstep(.10,.97,q.z));
          float spill=(1.-smoothstep(.47,.63,abs(q.x)))*(1.-smoothstep(.003,.094,-q.z)*max(0.,-n.y));
          rgb+=albedo*vec3(1.,.478,.156)*heaterLevel*spill*(wash*.89+fall*.021+returnLight*.58*(1.-.93*shade));
          if(F.z>22.5&&F.z<23.5){
            rgb+=heaterLevel*vec3(.31,.17,.052)*exp(-abs(q.x-.135)*4.)*exp(-abs(q.y)*1.76)*smoothstep(.82,1.39,y);
          }
        }
        if(F.z>22.5&&F.z<24.5){
          float lobe=pow(max(0.,dot(R,normalize(vec3(4.34,1.76,-1.31)-P))),11.);
          rgb+=ambient*vec3(.085,.09,.098)*lobe*daylight;
        }
        if(F.z>24.5&&F.z<25.5){
          // Green-grey glass reflects the bright window on its edges.
          float grazing=pow(1.-clamp(dot(n,v),0.,1.),3.);
          rgb=rgb*.57+ambient*(.31+.69*daylight)*vec3(.093,.116,.106)*(.32+.92*grazing+.28*max(R.x,0.));
        }
        if(F.z>25.5&&F.z<29.5){
          float e=heaterLevel;
          vec3 q=P-vec3(2.018,2.196,-1.619);
          float localY=dot(q.yz,vec2(.88233,.47063));
          float steel=pow(max(dot(R,normalize(vec3(.58,.69,.38))),0.),15.);
          float edgeLight=pow(1.-clamp(dot(v,n),0.,1.),2.);
          if(F.z<26.5){
            vec3 filament=vec3(3.51,.41,.04)*(.88+.12*cos(q.x*1011.));
            rgb=mix(rgb*.56,filament,e);
          }else if(F.z<27.5){
            float strip=exp(-abs(abs(localY)-.042)*56.);
            rgb=rgb*.32+vec3(.027,.024,.019)+e*vec3(2.13,.31,.038)*(.33+.67*strip);
          }else if(F.z<28.5){
            rgb=rgb*.58+vec3(.10,.098,.092)*(.15+.38*steel+.49*edgeLight);
            rgb+=vec3(.113,.042,.012)*e*abs(n.y);
          }else{
            rgb=rgb*.32+vec3(.14,.136,.12)*(.22+steel+.22*edgeLight);
            rgb+=vec3(.77,.197,.018)*e*(.08+.58*edgeLight);
          }
        }
        if(deskLight.w>.5){
          vec3 d=deskLight.xyz-P;
          float energy=1.-smoothstep(.20,1.04,length(d));
          if(energy>0.){
            float facing=layoutId==1.?-d.z:-d.x;
            float power=energy*max(0.,dot(n,normalize(d)))*smoothstep(.0,.13,facing);
            rgb+=power*(albedo+.024)*vec3(.32,.61,.74)*ambient;
          }
        }
        if(screenPower>.5&&west>.5&&openPlan>.1){
          // Light from the screen falls most strongly on the unit immediately
          // beneath it. Use its measured half-extents to avoid a point hotspot.
          vec3 offset=P-screenCenter;
          vec3 closest=screenCenter+vec3(0.,clamp(offset.y,-.478,.478),clamp(offset.z,-.85,.85));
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
        float gloss=clamp(F.x-tileGroove*.5,0.,1.);
        vec3 reflection=vec3(0.);
        if(gloss>.23){
          float strength=clamp((gloss-.21)*1.36,0.,1.);
          vec3 env=mix(vec3(.032,.027,.022),vec3(.088,.095,.106),daylight)*(.28+edge);
          vec3 lightShape=vec3(0.);
          if(openPlan>0.){
            float t=(windowZ-z)/min(-.0001,R.z);
            vec2 at=P.xy+t*R.xy;
            vec2 border=abs(at-vec2(-1.89,1.35))-vec2(1.68,.99);
            float blur=.12+.118*length(vec3(-1.89,1.35,windowZ)-P);
            float panel=(1.-smoothstep(-blur,blur,max(border.x,border.y)))*step(.0,t);
            lightShape+=transmission*openPlan*sky*panel*(.24+.76*smoothstep(.03,.69,R.y+.12))*(.18+.82*daylight);
          }
          if(worktop>0.){
            float t=(3.42-x)/max(.0001,R.x);
            vec2 at=P.yz+t*R.yz;
            vec2 border=abs(at-vec2(1.54,4.35))-vec2(.55,.85);
            float blur=.15+.11*length(vec3(3.42,1.54,4.35)-P);
            float panel=(1.-smoothstep(-blur,blur,max(border.x,border.y)))*step(.0,t);
            lightShape+=worktop*sky*panel*(.22+.78*smoothstep(.02,.65,R.y+.15))*(.15+.85*daylight);
          }
          if(bedWeight>0.){
            float t=(3.82-x)/max(.0001,R.x);
            vec2 at=P.yz+t*R.yz;
            vec2 border=abs(at-vec2(1.61,-4.11))-vec2(.52,.78);
            float blur=.14+.11*length(vec3(3.82,1.61,-4.11)-P);
            float panel=(1.-smoothstep(-blur,blur,max(border.x,border.y)))*step(.0,t);
            lightShape+=bedWeight*sky*panel*(.22+.78*smoothstep(.02,.65,R.y+.15))*(.15+.85*daylight);
          }
          float sparkle=pow(max(0.,dot(solar,R)),36.)*beam;
          lightShape*=mix(vec3(1.),vec3(1.5,.85,.49),golden);
          reflection=(env+lightShape*(.15+.55*edge)+vec3(.52,.45,.35)*sparkle)*strength;
          reflection+=bulb*shine*strength*mix(.61,.36,daylight);
          rgb+=reflection*ambient;
        }
        if(F.z>.5&&F.z<1.5)rgb+=edge*mix(vec3(.04,.035,.03),vec3(.12,.11,.10),daylight)*ambient*.35;
        if(F.z>1.5&&F.z<6.5)rgb+=pow(1.-clamp(dot(n,v),0.,1.),2.8)*albedo*.22*ambient;
        if(F.y>9.5){
          float on=getZone(int(clamp(floor(F.y-9.5),0.,16.)));
          rgb=mix(rgb*.88,mix(vec3(4.9,2.27,.84),vec3(4.8,3.48,1.94),daylight),on);
        }else if(F.y>3.5){
          float enabled=F.y<4.5?spotPower:taskPower;
          rgb=mix(vec3(.047),vec3(1.,.6,.18),enabled);
        }else if(F.y>1.5){
          float enabled=F.y<2.5?spotPower:taskPower;
          rgb=mix(rgb*.52,vec3(7.,4.27,1.99),enabled);
        }else if(F.y>.5)rgb=mix(vec3(4.9,2.27,.84),vec3(4.8,3.48,1.94),daylight);
        else if(F.y>.25)rgb=albedo*1.35;
        #ifdef PORCELAIN
          // A subdued specular lobe follows the broad kitchen glazing.
          if(worktop>0.&&n.y>.95){
            float lobe=sheen(vec3(3.54,1.61,4.16),R,13.);
            rgb+=ambient*worktop*sky*lobe*mix(.011,.092,daylight)*(1.-tileGroove);
          }
          if(y<.02&&n.y>.97){
            // Broad warm highlights matched to the living room discs and
            // kitchen strip. Keep the tile grain visible across each pool.
            float rough=clamp((albedo.r-.12)*1.7,0.,.55);
            float glint=pow(max(0.,shine),1.24);
            vec3 lampColor=mix(vec3(1.,.714,.475),vec3(1.,.881,.729),daylight);
            rgb+=lampColor*(.12+.16*rough)*glint*ambient*mix(1.1,.45,daylight)*(1.-tileGroove);
            rgb+=vec3(.031,.028,.026)*ambient*(1.-tileGroove)*mix(.76,.51,daylight);
          }
          rgb*=vec3(1.09,1.076,1.065);
        #endif
        // Transmitted light in the fine folds of the window linen.
        if(F.z>2.5&&F.z<3.5){
          if(x<0.)rgb*=.69+.19*abs(n.z);
          rgb+=albedo*daylight*(x<0.?(.08+.77*windowLight.y):1.)*(.28+.51*abs(n.z))*mix(vec3(.98,1.,1.12),vec3(2.35,1.21,.53),golden);
        }
        if(F.z>3.5&&F.z<4.5){
          rgb+=albedo*vec3(1.34,1.19,.58)*daylight*pow(max(0.,dot(-v,solar)),3.)*(.28+abs(dot(n,solar)));
        }
        if(F.z>4.5&&F.z<5.5){
          vec2 twill=vec2(x+z*.12,z-x*.12);
          float grain=hash(floor(vec3(twill*vec2(120.,300.),3.)));
          float thread=sin(twill.x*682.+.27*sin(twill.y*1229.));
          float fine=1.-smoothstep(.003,.009,length(fwidth(twill)));
          float speck=hash(vec3(floor(twill*187.),17.))-.5;
          float slub=hash(vec3(floor(twill*79.),8.))-.5;
          rgb*=1.+fine*(.26*(grain-.5)+.085*thread+.26*speck)+.112*slub+.033*sin(twill.x*98.)*sin(twill.y*161.);
          rgb+=vec3(.019,.017,.014)*max(0.,speck)*ambient;
          if(!alt&&lounge>.5){
            vec2 yarnCoord=twill*vec2(223.,145.);
            float tuft=hash(vec3(floor(yarnCoord),5.));
            float threads=1.-smoothstep(.68,1.85,length(fwidth(yarnCoord)));
            rgb+=vec3(.028,.024,.020)*ambient*(.36+tuft)*(.47+.53*daylight);
            rgb*=1.+threads*(.28*(tuft-.5)+.078*sin(3.14*yarnCoord.y+tuft));
          }
        }
        if(F.z>5.5&&F.z<6.5){
          vec2 fabric=abs(n.y)>.6?P.xz:vec2(P.x+P.z,P.y);
          float nap=sin(fabric.x*680.+sin(fabric.y*380.))*cos(fabric.y*970.);
          float weave=1.-smoothstep(.002,.007,length(fwidth(fabric)));
          rgb*=1.+.145*nap*weave;
          rgb+=vec3(.016,.017,.019)*pow(1.-abs(dot(v,n)),1.75)*ambient;
        }
        if(F.z>6.5&&F.z<7.5){
          // Soft, stretched light bands on the four brushed steel fronts.
          float facing=abs(n.x);
          float brush=hash(vec3(floor(y*1620.),floor(z*12.),1.))-.5;
          float ribbon=exp(-pow(abs(R.z+.48)*2.7,2.));
          float glint=exp(-pow(abs(R.z-.15)*6.2,2.));
          float brushed=.64+.22*ribbon+.09*glint+.055*brush;
          rgb=mix(rgb,rgb*vec3(.90,.955,1.07)*brushed+vec3(.012,.014,.018)*edge,facing);
        }
        if(F.z>7.5&&F.z<9.5){
          // Clearcoat on moulded ABS and a narrower polished trim. Trace
          // the reflected ray back to the lit ceiling discs in each room.
          vec3 lamp=x<0.?vec3(-1.89,2.51,-2.9):(z<0.?vec3(2.01,2.48,-4.22):vec3(2.02,2.49,1.6));
          float power=x<0.?zoneOn[0]:(z<0.?zoneOn[7]:zoneOn[6]);
          vec3 d=normalize(lamp-P);
          vec2 lobe=(R-d).zy*vec2(5.2,20.);
          float hilite=1.-smoothstep(.76,1.16,length(lobe));
          float band=exp(-abs(R.y+.24)*8.)*(.18+.82*daylight);
          float glaze=pow(1.-clamp(dot(n,v),0.,1.),3.);
          float chrome=step(8.5,F.z);
          vec3 env=mix(vec3(.056,.048,.039),vec3(.57,.6,.64),smoothstep(-.08,.09,R.y));
          rgb=mix(rgb,env*(.3+.7*daylight),.045+.19*glaze+.57*chrome);
          rgb+=vec3(1.,.93,.8)*(hilite*.88+.13*exp(-dot(lobe,lobe)*.27))*power;
          rgb+=band*(.041+.19*chrome)*vec3(.83,.9,1.);
        }
        if(F.z>10.5&&F.z<11.5)rgb+=pow(1.-abs(clamp(dot(n,v),-1.,1.)),2.5)*vec3(.043,.041,.04)*ambient;
        if(F.z>11.5&&F.z<12.5){
          // Black glass reflects a dim, softened image of the window.
          float t=(windowZ-P.z)/min(-.001,R.z);
          vec2 q=(P+R*t).xy-vec2(-1.89,1.45);
          float rim=1.-smoothstep(-.19,.22,max(abs(q.x)-1.74,abs(q.y)-.98));
          float frames=.8+.2*cos(q.x*6.3);
          float a=step(R.z,-.025)*rim*frames;
          rgb=rgb*.49+vec3(.009,.011,.015)+vec3(.109,.127,.141)*(a*daylight+.54*edge)+vec3(.061,.045,.031)*shine;
        }
        if(F.z>12.5&&F.z<13.5){
          float sheenBand=exp(-abs(R.z+.6)*3.);
          rgb+=vec3(.048,.061,.073)*daylight*sheenBand*ambient;
        }
        if(F.z>13.5&&F.z<15.5){
          vec3 q=normalize(vec3(2.37,1.48,5.35)-P);
          float ribbon=1.-smoothstep(.08,.41,length((q-R)*vec3(.6,.35,.7)));
          float glaze=pow(1.-clamp(dot(n,v),0.,1.),4.);
          float dark=step(14.5,F.z);
          rgb*=mix(vec3(.95,.97,1.),vec3(.78,.79,.82),dark);
          rgb+=vec3(.105,.119,.14)*(ribbon+.64*glaze)*(.22+.78*daylight)*ambient;
          rgb+=vec3(.069,.057,.041)*shine;
        }
        if(F.z>9.5&&F.z<10.5)rgb=mix(rgb*.28,vec3(.79,.84,.89)*(.55+.24*n.y),daylight*.8);
        if(F.z>15.5&&F.z<19.5){
          // Reflected window, the strip over the mirror and a ceiling source.
          float wcWeight=(1.-smoothstep(2.24,2.36,x))*(1.-smoothstep(-1.84,-1.7,z));
          vec3 lamp=mix(vec3(2.76,2.41,-1.17),vec3(1.68,2.48,-2.24),wcWeight);
          float power=mix(zoneOn[4],zoneOn[5],wcWeight);
          vec3 reflected=normalize(lamp-P);
          float bulbSpec=pow(max(0.,dot(reflected,R)),91.)*power;
          vec3 panel=P+R*max(0.,(4.46-x)/max(.001,R.x));
          float stripLight=1.-smoothstep(.81,1.,max(abs(panel.z+1.3)*.74,abs(panel.y-1.7)*.97));
          stripLight*=daylight*(1.-wcWeight)*smoothstep(.0,.12,R.x);
          float spec=bulbSpec+stripLight*.52+zoneOn[14]*(1.-wcWeight)*.52*sheen(vec3(2.57,1.97,-.116),R,86.);
          float fres=pow(1.-max(0.,dot(v,n)),3.);
          if(F.z<16.5){
            rgb+=vec3(.92,.94,.96)*(.32*spec+.085*fres)*(.55+.45*ambient);
            rgb*=.94;
          }else if(F.z<17.5){
            vec3 studio=mix(vec3(.105,.108,.11),vec3(.52,.56,.61),smoothstep(-.3,.18,R.y));
            studio+=.27*exp(-abs(R.y+.36)*13.)+.29*exp(-abs(R.z-.66)*17.);
            rgb=mix(rgb,studio*(.25+.38*daylight+.36*power)*ambient,.63)+.55*spec;
          }else if(F.z<18.5)rgb+=vec3(.065,.072,.081)*(fres+spec)*ambient;
          else rgb=rgb*.59+vec3(.05,.063,.067)*ambient+.17*spec;
        }
        if((F.z>19.5&&F.z<22.5)||(F.z>10.5&&F.z<11.5)){
          float grazing=pow(1.-clamp(dot(v,n),0.,1.),3.);
          float backlit=pow(max(0.,dot(solar,-v)),4.);
          float sheenLight=(.29+.71*daylight)*ambient;
          if(F.z<11.5){
            float rim=pow(1.-clamp(dot(v,n),0.,1.),1.8);
            float windowLobe=clamp(dot(n,normalize(vec3(.28,.33,-1.))),.0,1.);
            rgb+=sqrt(albedo)*(.19*rim+.055*windowLobe)*ambient*
              mix(vec3(1.,.72,.5)*zoneOn[0],vec3(.92,.94,1.)*(.3+.7*transmission),daylight);
          }
          if(F.z>19.5&&F.z<21.5){
            vec3 lightDir=normalize(vec3(3.92,1.72,-4.11)-P);
            float lift=max(0.,dot(n,lightDir));
            float fiber=pow(1.-abs(dot(n,v)),2.4);
            float nearWindow=exp(-.48*max(3.92-x,0.));
            rgb+=sqrt(albedo)*ambient*nearWindow*daylight*(.065+.19*fiber)*lift*vec3(.92,.96,1.);
            rgb+=albedo*vec3(.98,.74,.52)*ambient*max(n.y,0.)*.092*
              (zoneOn[9]*exp(-2.7*length(P-vec3(1.66,.86,-5.51)))+
               zoneOn[15]*exp(-2.7*length(P-vec3(3.56,.86,-5.51))));
          }
          rgb+=sqrt(albedo)*(grazing*.095+.045*beam*backlit)*sheenLight;
        }
        // Warm counter, window and overhead cupboards reflected in the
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
          env*=.32+.47*daylight+.26*mix(zoneOn[2],zoneOn[12],smoothstep(.3,1.3,x));
          env+=gleam*vec3(.62,.59,.51)*(.25+.75*mix(zoneOn[2],zoneOn[12],smoothstep(.3,1.3,x)));
          rgb=mix(rgb,env*(.43+.57*ambient),tap?.92:.78);
          if(!tap)rgb*=clamp(.58+(y-.76)*2.9,.58,1.)+.079*grain;
        }
        if(F.z>31.5&&F.z<32.5){
          rgb*=1.+.14*(hash(floor(P*870.))-.5)+.08*(hash(floor(P*255.))-.5);
        }
        // Recessed LED. Integrate diffuse falloff over the finite strip
        // so the pool softens at the ends and follows the grout below it.
        if(mediaStrip>.5 && x<0. && x>-1.24 && y<.174 && abs(P.z+3.68)<1.90){
          float along=P.z+3.68;
          float across=x+.314;
          float d2=across*across+.027;
          float ends=.5*((1.245-along)*inversesqrt(d2+pow(abs(1.245-along),2.))+
                         (1.245+along)*inversesqrt(d2+pow(abs(1.245+along),2.)));
          float pool=ends*pow(.027/d2,1.32)*smoothstep(.0,.85,n.y);
          float wall=ends*max(-n.x,0.)*.19*(1.-smoothstep(.04,.174,y));
          rgb+=zoneOn[0]*vec3(1.,.51,.185)*(1.35-.43*daylight)*sqrt(albedo)*(pool+wall);
        }
        if(mediaStrip>.5 && x<-.08 && x>-.58 && y>.32 && y<1.79 && abs(z+5.9)<.93){
          float upper=shelfLight(P,n,6.02,1.751,.505);
          if(y<1.159)upper*=smoothstep(.48,.62,abs(z+5.75));
          float lower=shelfLight(P,n,5.75,1.121,.465);
          float led=F.z>50.5&&F.z<51.5?1.85:0.;
          vec3 amber=vec3(1.,.51,.185)*zoneOn[0]*(1.-.55*daylight);
          rgb+=amber*(led+sqrt(albedo)*(upper+lower)*1.45);
        }
        // Gentle highlight compression on matte materials. Light sources
        // retain the brighter range needed by the lens diffusion pass.
        if(F.y<.1){
          vec3 shoulder=max(rgb-.47,0.);
          rgb-=fabricRoom*.56*shoulder*shoulder/(shoulder+.62);
        }
        #ifdef AVATAR_HAIR
          // UV.y follows each lock from root to tip. Reconstruct its world
          // tangent for the long, directional reflection off the fibres.
          vec3 strand=dFdy(P)*dFdx(UV.x)-dFdx(P)*dFdy(UV.x);
          strand*=inversesqrt(max(dot(strand,strand),1.e-20));
          vec3 H=normalize(v+vec3(-.32,.53,.0));
          float tilt=abs(dot(strand,H));
          float fibreSpec=exp(-36.*tilt*tilt);
          float warmLobe=exp(-16.*(tilt-.26)*(tilt-.26));
          float root=smoothstep(.05,.27,mod(UV.y,2.));
          float sideFade=1.-.65*smoothstep(.41,.7,abs(UV.x));
          rgb*=.78+.22*root;
          rgb+=min(indirect+direct,vec3(1.5))*root*sideFade*
               (vec3(.035)*fibreSpec+vec3(.018,.013,.009)*warmLobe);
        #endif
        #ifdef AVATAR_FACE
          // Use the light falling on the surface, independent of the dark
          // colour of the brows and pupils. All masks use head-atlas units.
          float level=clamp(dot(direct+indirect,vec3(.3333)),0.,1.4);
          vec2 faceUV=UV*512.;
          // The closed mouth occludes direct light on the inner lip and teeth.
          if(faceUV.x<90. && faceUV.y>360.)rgb*=.12;
          vec2 f=vec2(abs(faceUV.x-256.),faceUV.y);
          if(UV.y>.84 && UV.x>.2 && UV.x<.36){
            vec2 eye=(faceUV-vec2(134.6,479.3))/8.4;
            float rim=smoothstep(.74,1.20,length(eye));
            float outer=smoothstep(.84,1.92,abs(eye.x));
            float shade=smoothstep(-.66,.19,eye.y+.075*eye.x*eye.x);
            vec3 white=mix(vec3(.55,.48,.43),vec3(1.38,1.35,1.30),shade);
            white*=mix(vec3(1.),vec3(.45,.3,.24),outer);
            rgb*=mix(vec3(.86,.84,.80),white,rim);
            rgb+=vec3(.009,.007,.006)*rim*level*(1.-outer);
            float cornea=pow(clamp(dot(n,normalize(v+vec3(-.15,.31,0.))),0.,1.),265.);
            rgb+=level*vec3(.16,.16,.15)*cornea;
          }else{
            float skin=smoothstep(.038,.23,albedo.r-albedo.b);
            float Tzone=1.-smoothstep(9.,25.,f.x);
            float lip=1.-smoothstep(.6,1.,length((f-vec2(0.,211.))/vec2(28.,12.)));
            vec3 H=normalize(v+vec3(-.30,.44,0.));
            float highlight=clamp(dot(n,H),0.,1.);
            float gloss=mix(.16,.78,max(Tzone,lip));
            float spec=pow(highlight,mix(18.,62.,gloss))*(.029+.044*gloss);
            float wrap=.55+.45*dot(normalize(N),v);
            vec3 bounce=albedo*vec3(.23,.24,.26)*wrap;
            rgb+=level*skin*(bounce+vec3(spec));
            // Contact shadow where the lip edges meet.
            float seam=1.-smoothstep(.25,1.6,abs(f.y-209.7));
            rgb*=1.-.52*seam*(1.-smoothstep(19.,27.,f.x));
            // Soften the warm cast of the diffuse atlas above the neckline.
            float complexion=skin*(1.-smoothstep(242.,326.,f.y));
            rgb=mix(rgb,vec3(dot(rgb,vec3(.30,.59,.11))),.075*complexion);
            float beard=smoothstep(180.,230.,f.y+f.x*.35)
                       *(1.-smoothstep(245.,278.,f.y+.36*f.x))
                       *smoothstep(29.,55.,f.x)*(1.-smoothstep(88.,110.,f.x));
            float stubble=hash(vec3(floor(faceUV*1.8),1.));
            // Keep the denser chin and soften the transition into cheek stubble.
            float trim=smoothstep(181.,205.,f.y+.33*f.x)
                      *(1.-smoothstep(221.,254.,f.y+.17*f.x))
                      *(1.-smoothstep(82.,111.,f.x))*(1.-lip);
            rgb*=1.-beard*(.02+.12*stubble);
            rgb+=level*trim*vec3(.026,.016,.010)*(.5+stubble);
            float lowerLid=length((f-vec2(36.,156.))/vec2(24.,13.));
            float socket=length((f-vec2(24.,139.))/vec2(26.,10.));
            rgb+=level*vec3(.082,.055,.041)*((1.-smoothstep(.12,1.35,lowerLid))+
                        .90*(1.-smoothstep(.25,1.25,socket)));
          }
        #endif
        rgb=film(rgb);
        float texGrain=hash(floor(P*514.))-.5;
        rgb*=1.+texGrain*(F.z>1.5?.038:.014);
        gl_FragColor=vec4(rgb,1.);
        #ifdef AVATAR_HAIR
          float fade=smoothstep(.45,.73,abs(UV.x));
          gl_FragColor.a=UV.y<1.1 ? 1. : .73-.29*fade;
        #endif
      #endif
      #include <colorspace_fragment>
    }
