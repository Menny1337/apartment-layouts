exec(open('switches/change.py').read())
n='corner.js'
s=Path(n).read_text()
s=patch(s,'    box(u,.0235','   }\n   rod([.416',"""    const rk=box(u,.0235,1.283,.026,.009,.054,white,.0016);
    rk.userData.switchInfo={zone:i?0:16,label:i?'Middle living room light':'Wall spotlight',face:'+y'}
""")
save(n,s)
n='corner-walk.js'
s=Path(n).read_text()
s=patch(s,'  if(sw.zone===0','  const line=new T.Raycaster(walkCam.position,sw.p','')
s=s.replace('power.value=1-power.value;','power.value=1-power.value;\n if(!i)zoneOn.value[16]=power.value;').replace(' zoneOn.value[sw.zone]=',' if(sw.zone===16){toggleCorner(0);return}\n zoneOn.value[sw.zone]=')
s=s.replace(' if(i>=0&&!switchHit(e))',' if(i>=0)')
save(n,s)
n='fixtures-details.js'
s=Path(n).read_text()
s=patch(s,'   // Each rocker','   if(opts.zones',"""   const rk=wallBox(px,py,pz,face,rockW,rockH,.006,frameT+innerT,opts.red?'931b20':'fbfaf6',.001);
""")
save(n,s)
save('walk-light.js',src('walk-light.js').replace('const zoneOn={value:[1,1,1,1,1,1,1,1,1,1]};',"""// 0 middle, 1 entry, 2 sink, 3 hall, 4 bath, 5 WC, 6 second room, 7 bedroom,
// 8 closet, 9 left sconce, 10 window, 11 niche, 12 hob, 13 pendants,
// 14 vanity, 15 right sconce, 16 writing corner spotlight.
const zoneOn={value:Array(17).fill(1)};"""))
s=src('walk.js')
s=s.replace('zone=-tmp.z<0?1:0;', 'zone=tmp.z>0?1:tmp.z< -4?10:0;').replace("parent.name==='Three pendants')zone=2","parent.name==='Three pendants')zone=13").replace("else if(parent.name==='Vanity')zone=4;", """else if(parent.name==='Vanity')zone=14;
    else zone=({'Entry storage':11,'Entry lighting':1,'Floating shoe cabinet':11,'Entry bench':11,'Hall lighting':3,
     'Bedside globe -1':9,'Bedside globe 1':15,'Headboard wall':7,'Living wall':0,'Dining light':0,
     'Folding counter':6,'Office wall':6})[parent.name]??-1;""")
s=s.replace('    attribute vec3 tint;', '''    uniform float zoneOn[17];
    attribute vec3 tint;''').replace('      gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);','''      // Rock the white paddle about its centre without rebuilding the static scene.
      if(F.z<-.5){
       float tilt=.087*(2.*zoneOn[int(-F.z-1.)]-1.);
       P.xz+=uv*tilt;
       N.y-=tilt*length(N.xz);
       N=normalize(N);
       F.z=0.;
      }
      gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);''')
s=s.replace('   if(a.uv)uv.set(a.uv.array,base*2);','''   const sw=userData.switchInfo;
   if(sw&&sw.zone>=0){
    const axis=sw.face[1]==='x'?0:1,sign=(sw.face[0]==='+'?1:-1)*(axis?-1:1);
    for(let i=base;i<base+n;i++){
     props[3*i+2]=-1-sw.zone;
     uv[2*i+axis]=sign*(pos[3*i+1]-matrix.elements[13])
    }
   }else if(a.uv)uv.set(a.uv.array,base*2);''')
save('walk.js',s)
s=src('walk-light.glsl').replace('zoneOn[10]','zoneOn[17]').replace('i<10;i++)if(i==zi)','i<17;i++)if(i==zi)').replace('floor(F.y-9.5),0.,9.','floor(F.y-9.5),0.,16.')
s=s.replace('warm+=(area(ceilingA-P,n,.81,alt?.98:1.29,.78)+area(ceilingB-P,n,.77,1.06,.8))*zoneOn[0];','warm+=area(ceilingA-P,n,.81,alt?.98:1.29,.78)*zoneOn[0]+area(ceilingB-P,n,.77,1.06,.8)*zoneOn[10];').replace('(sheen(ceilingA,R,140.)+.75*sheen(ceilingB,R,123.))*zoneOn[0]','sheen(ceilingA,R,140.)*zoneOn[0]+.75*sheen(ceilingB,R,123.)*zoneOn[10]')
s=s.replace('n,.55,.72)*zoneOn[0]','n,.55,.72)*zoneOn[1]').replace('smoothstep(.16,.33,y))*zoneOn[0]','smoothstep(.16,.33,y))*zoneOn[11]').replace('accent+=local(vec3(-1.76,1.922,3.31)-P,n,.22,.21)*zoneOn[0];','accent+=local(vec3(-1.76,1.922,3.31)-P,n,.22,.36)*zoneOn[11];').replace('          cool*=openPlan;', '          if(alt)accent+=local(vec3(-1.935,1.915,3.345)-P,n,.22,.36)*zoneOn[11];\n          cool*=openPlan;')
s=patch(s,'            warm+=worktop*','        }',"""            vec3 sink=lineSource(vec3(-.55,2.51,5.15),vec3(.58,0.,0.));
            vec3 hob=lineSource(vec3(1.35,2.51,5.15),vec3(.58,0.,0.));
            warm+=worktop*(area(sink,n,.81,1.36,.84)*zoneOn[2]+area(hob,n,.81,1.36,.84)*zoneOn[12]);
            accent+=worktop*area(lineSource(vec3(1.945,1.925,3.865),vec3(0.,0.,.39)),n,.50,.83,1.24)*zoneOn[13];
            shine+=worktop*(.8*sheen(vec3(-.55,2.54,5.15),R,125.)*zoneOn[2]+.8*sheen(vec3(1.35,2.54,5.15),R,125.)*zoneOn[12]+.56*sheen(vec3(1.945,1.964,3.865),R,100.)*zoneOn[13]);
""")
s=s.replace('n,.24,.34)+local(vec3(3.646,1.035,-5.415)-P,n,.24,.34))*zoneOn[9]','n,.24,.34)*zoneOn[9]+local(vec3(3.646,1.035,-5.415)-P,n,.24,.34)*zoneOn[15])').replace('1.16,y))*zoneOn[9]','1.16,y))*zoneOn[7]').replace('(wallWash(a,n)+wallWash(b,n))*zoneOn[9]','(wallWash(a,n)*zoneOn[9]+wallWash(b,n)*zoneOn[15])')
s=s.replace('local(strip,n,.49,.39)*zoneOn[4]','local(strip,n,.49,.56)*zoneOn[14]').replace('float spec=bulbSpec+stripLight*.52;', 'float spec=bulbSpec+stripLight*.52+zoneOn[14]*(1.-wcWeight)*.52*sheen(vec3(2.57,1.97,-.116),R,86.);')
s=s.replace('env*=.32+.47*daylight+.26*zoneOn[2];','env*=.32+.47*daylight+.26*mix(zoneOn[2],zoneOn[12],smoothstep(.3,1.3,x));')
save('walk-light.glsl',s)
