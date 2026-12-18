const {chromium}=require('playwright-core'),path=require('path');
(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
const dir=process.argv[2]||'after',filter=new RegExp(process.argv[3]||'.');
const p=await b.newPage({viewport:{width:+process.env.W||1050,height:+process.env.H||710}});p.on('pageerror',e=>console.log(e.stack.slice(0,500)));p.on('console',e=>{if(e.type()==="error")console.log(e.text().slice(-550))});
await p.goto('file://'+path.resolve('testsite/Apartment.html')+'#walk');
await p.waitForSelector('#walkSound',{timeout:12000});
await p.evaluate(x=>{document.getElementById('walkUI').style.visibility='hidden';if(x)document.getElementById('walk'+x).click()},process.env.LIGHT||'Day');
const shot=async(name)=>{await p.waitForTimeout(250);await p.screenshot({path:'furniture-pass/'+dir+'/'+name+'.jpg',quality:94})};
for(const [name,...v] of [
 ['hob',.04,-4.19,3.01,-.32],['kettle',.88,-4.87,2.79,-.44],['dishes',-.5,-4.56,-3.14,-.36],['fridge',-.04,-4.38,-1.61,-.24],['fan',2.19,-2.34,-.25,.78],['focus',-1.95,2.33,1.5708,.403],['scene',-1.32,1.72,-.71,-.31],['lounge',-1.06,2.13,-.993,-.455],['mediawall',-2.48,2.38,1.26,-.035],['bedding',1.29,3.715,1.022,-.477],['acnite',-1.28,1.91,1.198,.547],['laptop',-2.39,5.68,-1.54,-.57],['gaming',-1.48,3.81,-.93,-.75],['wardrobe',1.95,5.07,2.83,-.19],['handle',2.22,3.99,2.72,-.39],['coil',3.08,3.96,1.83,.62],['pillow',1.23,4.84,1.54,-.62],['clock',3.04,4.46,.55,-.79],['ac',-1.43,2.33,1.57,.5],['side',-.81,1.35,.7,.55],['bedac',2.26,3.32,1.1,.39],['room',1.73,-1.53,1.56,.06],
 ['sofa',-1.08,2.44,-1.17,-.46],['coffee',-1.6,3.80,-2.24,-.86],['bed',1.04,3.17,.87,-.44],['shelf',1.33,4.23,-1.38,-.33],['media',-1.3,3.05,1.17,-.67],['tv',-2.73,3.72,1.55,-.13],['chair',-1.55,4.8,-.98,-.54],['spare',2.2,-1.95,.82,-.54],['arm',-1.6,4.93,-2.29,-.48],['nightstand',3.31,3.13,.13,-.47],['wide',-1.22,1.14,-.44,-.21]]){
 if(!filter.test(name))continue;
 await p.evaluate(v=>walkTest.pose(...v),v);
 console.log(name,await p.evaluate(()=>walkTest.state.open));
 await shot(name);
 if(name==='ac'){
  await p.mouse.click((+process.env.W||1050)/2,(+process.env.H||710)/2);await p.waitForTimeout(1400);
  console.log('AC',await p.evaluate(()=>walkTest.interactives.find(x=>x.id==='ac_living').state));await shot('ac-on')
 }
}
} finally{await b.close()}
})()
