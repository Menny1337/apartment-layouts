const {chromium}=require('playwright-core'),path=require('path');
(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
const dir=process.argv[2]||'after',filter=new RegExp(process.argv[3]||'.');
const p=await b.newPage({viewport:{width:+process.env.W||1050,height:+process.env.H||710}});p.on('pageerror',e=>console.log(e.stack.slice(0,500)));p.on('console',e=>{if(e.type()==="error")console.log(e.text().slice(-550))});
await p.goto('file://'+path.resolve('testsite/Apartment.html')+'?window='+(process.env.COVER||'100,82')+'#walk');
await p.waitForSelector('#walkSound',{timeout:12000});
await p.evaluate(x=>{document.getElementById('walkUI').style.visibility='hidden';if(x)document.getElementById('walk'+x).click()},process.env.LIGHT||'Day');
const shot=async(name)=>{await p.waitForTimeout(250);await p.screenshot({path:'polish/'+dir+'/'+name+'.jpg',quality:94})};
for(const [name,...v] of [
 ['deskOn',-2.28,5.48,-1.194,-.378],['keys',-2.63,5.76,-1.52,-.962],['bake',-.59,-4.84,-1.55,-.525],['heat',-.59,-4.84,-1.55,-.10],['play',-.94,5.61,1.57,-.92],['bowls',-1.23,-5.32,-3.14,-.805],['stereo',-1.54,5.8,1.53,-.548],['platter',-.79,5.55,1.39,-1.06],['speaker',-1.16,6.255,1.5,-.84],['work',-1.65,5.4,-1.33,-.34],['oven',-.59,-4.84,-1.57,-.34],['fridge',-.25,-4.014,-1.57,-.211],['enter',-.777,-2.52,-1.57,-.27],['hall',-.35,.466,1.215,-.18],['hall2',.562,1.366,.09,-.091],['tv',-1.878,3.41,1.7,-.147],['long',-1.56,3.06,2.98,-.11],['kitchen',-.19,-4.25,-2.46,-.306],['sink',-.56,-4.89,-3.141,-.38],['ceiling',-1.43,2.55,.02,.405]
]){
 if(!filter.test(name))continue;
 await p.evaluate(v=>walkTest.pose(...v),v);console.log(name,await p.evaluate(()=>walkTest.state.open));const which={deskOn:'computer',keys:'computer',bake:'oven',heat:'microwave',play:'turntable'}[name];if(which){await p.evaluate(id=>{const t=walkTest.interactives.find(i=>i.id===id);if(!t.state)t.toggle()},which);await p.waitForTimeout(1090)}await shot(name)
}
}finally{await b.close()}
})()
