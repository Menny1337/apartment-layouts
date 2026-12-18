from pathlib import Path
p=Path('web.py');s=p.read_text().replace("txt('outlook-walk.js')","txt('outlook-walk.js')+'\\n'+txt('panorama-walk.js').replace('LEAF_ATLAS',base64.b64encode(Path('canopy.jpg').read_bytes()).decode())")
p.write_text(s)
p=Path('outlook-walk.js');s=p.read_text().replace('function courtView(scene){','function courtView(scene,street=false){').replace('scene.userData.court=view;',"""scene.userData[street?'street':'court']=view;""").replace(' float d=length(P-vec3(3.6,1.4,4.15));',' float d=P.z< -6.?length(P-vec3(-1.89,1.4,-7.1)):length(P-vec3(3.6,1.4,4.15));')
s=s.replace("function parked(x,z){\n  const tint='e9ebe8',glass='435363';","function parked(x,z,tint='e9ebe8'){\n  const glass='435363';")
i=s.index(' // One batch for all solid');j=s.index('\n}',i)
finish=s[i:j];s=s[:i]+' finishBatch()'+s[j:]
s=s.replace(' // Continuous blacksmith',""" function finishBatch(){
"""+finish+"""
 }
 if(street){
  frontGarden(view,{box,line,parked,rand});
  finishBatch();return
 }
 // Continuous blacksmith""")
p.write_text(s)
p=Path('fidelity.js');s=p.read_text();i=s.index(' const curtains=');j=s.index(' const tree=',i)
s=s[:i]+""" // The living-room soft furnishings and shutters are animated separately.
 const curtains=source.getObjectByName('Window returns');
 if(curtains)curtains.clear();
 const frame=source.getObjectByName('Window / Living glazing');
 if(frame)for(const part of [...frame.children]){
  if(part.material.name==='edece8')frame.remove(part)
 }
"""+s[j:];p.write_text(s)
p=Path('walk-light.js');s=p.read_text().replace(' courtView(view);',' courtView(view);courtView(view,true);').replace("if(kind!=='Window'||hi< -3.1||pos< -5)","if(kind!=='Window'||hi< -3.1||pos< -5||(axis==='x'&&lo<0))")
p.write_text(s)
p=Path('walk.js');s=p.read_text().replace(' walkScene.userData.court.visible=wy<.3;',""" walkScene.userData.court.visible=wy<.3;
 walkScene.userData.street.visible=wx<.13||wy<.98;
 updateWindowUI();""")
s=s.replace('  if(o.parent.name===\'Room 2 fan\'','  if(o.parent.name===\'Room 2 fan\'')
s=s.replace(' roomPicker.replaceChildren',' roomPicker.replaceChildren').replace(" if(choice===0)roomPicker.add"," roomPicker.add(new Option('Living room window','-3'),1);\n if(choice===0)roomPicker.add")
s=s.replace('if(+roomPicker.value===-2)jumpToDesk()', 'if(+roomPicker.value===-3)jumpToWindow();else if(+roomPicker.value===-2)jumpToDesk()')
p.write_text(s)
