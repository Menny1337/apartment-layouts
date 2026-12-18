const {chromium}=require('playwright-core'),path=require('path');
(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
const dir=process.argv[2]||'after',filter=new RegExp(process.argv[3]||'.');
const p=await b.newPage({viewport:{width:+process.env.W||1050,height:+process.env.H||710}});p.on('pageerror',e=>console.log(e.stack.slice(0,500)));p.on('console',e=>{if(e.type()==="error")console.log(e.text().slice(-550))});
await p.goto('file://'+path.resolve('testsite/Apartment.html')+'#walk');
await p.waitForSelector('#walkSound',{timeout:12000});
await p.selectOption("#walkLayout",process.env.NUM);
await p.evaluate(x=>{document.getElementById('walkUI').style.visibility='hidden';if(x)document.getElementById('walk'+x).click()},process.env.LIGHT||'Day');
const shot=async(name)=>{await p.waitForTimeout(250);await p.screenshot({path:'bath-pass/'+dir+'/'+name+'.jpg',quality:94})};
for(const [name,...v] of [
 ['bath',1.525,.96,1.54,-.2],['wash',2.07,1.41,2.65,-.444],['window',2.71,1.13,1.915,-.19],['vanity',2.65,1.59,-3.04,-.36],['wc',1.202,2.226,1.569,-.656],['wc-low',1.25,2.24,1.57,-.91],['wc-high',1.27,2.24,1.57,.185],['wc-main',2.76,.86,.085,-.55],['shower',2.721,.983,.78,.06],['rain',3.74,1.18,.174,.275],['bed',1.29,3.715,1.022,-.477],['blanket',1.27,4.85,1.85,-.63],['basin',2.534,1.03,3.12,-.819],['heater',2.59,.95,-1.155,.382]]){
 if(!filter.test(name))continue;
 await p.evaluate(v=>walkTest.pose(...v),v);
 console.log(name,await p.evaluate(()=>walkTest.state.open));
 await shot(name);
 if(name==='wc'||name==='wc-main'){
 const id=name==='wc'?'lid_wc':'lid_bath';
 await p.evaluate(id=>walkTest.interactives.find(it=>it.id===id).toggle(),id);
 await p.waitForTimeout(750);await shot(name+'-open')
 }
}
}finally{await b.close()}
})()