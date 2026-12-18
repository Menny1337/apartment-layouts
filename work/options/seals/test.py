s=open('jamb/door.cjs').read().replace("width:820,height:880","width:540,height:660")
i=s.index('for(const id')
s=s[:i]+"""async function shots(state){
 for(const [name,pose] of Object.entries({bed:[.5,1.8,.07,.04],bath:[.22,1.01,1.57,.05],wc:[.22,2.2,1.57,.05],closet:[.73,4.7,.03,.06],inside:[2.29,.98,-1.57,.09],corner:[.35,1.95,.81,.07]})){
  await p.evaluate(pose=>walkTest.pose(...pose),pose);
  await p.waitForTimeout(160);
  await p.screenshot({path:'seals/'+name+state+'.jpg',quality:92})
 }
}
"""+s[i:]
s=s.replace("await p.screenshot({path:'jamb/'+id+'-shut.jpg',quality:95});","assert(await p.evaluate(()=>walkTest.doors.every(d=>d.open<.03)));if(id==='original')await shots('closed');").replace('await p.screenshot({path:"jamb/"+id+"-open.jpg",quality:95});',"if(id==='original')await shots('open');")
open('seals/test.cjs','w').write(s)
