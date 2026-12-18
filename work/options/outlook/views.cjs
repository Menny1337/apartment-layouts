const {chromium}=require('playwright-core'),path=require('path');
(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
const dir=process.argv[2]||'after',filter=new RegExp(process.argv[3]||'.');
const p=await b.newPage({viewport:{width:+process.env.W||1050,height:+process.env.H||710}});p.on('pageerror',e=>console.log(e.stack.slice(0,500)));p.on('console',e=>{if(e.type()==="error")console.log(e.text().slice(-550))});
await p.goto('file://'+path.resolve('testsite/Apartment.html')+'#walk');
await p.waitForSelector('#walkSound',{timeout:12000});
await p.evaluate(x=>{document.getElementById('walkUI').style.visibility='hidden';if(x)document.getElementById('walk'+x).click()},process.env.LIGHT||'Day');
const shot=async(name)=>{await p.waitForTimeout(250);await p.screenshot({path:'outlook/'+dir+'/'+name+'.jpg',quality:94})};
for(const [name,...v] of [
 ['kitchen',1.24,-4.12,1.57,-.02],['close',2.91,-4.25,1.57,-.13],['side',2.91,-4.19,2.58,.01],['wide',.32,-4.08,1.58,-.065],['left',2.35,-4.72,1.05,-.22],['top',2.91,-4.47,1.96,.71],['table',-1.58,2.96,-1.36,-.846],['detail',-1.33,2.63,-1.366,-.375],['shelf',1.36,4.32,-1.585,-.289],['down',3.263,-4.46,1.48,-.85],['pan',2.37,-4.725,1.1672,-.154],['hob',-.5,-4.56,-3.14,-.36],['bath',1.525,.96,1.54,-.2],['wash',2.07,1.41,2.65,-.444],['room',2.2,-1.95,.82,-.54],['lounge',-1.32,1.72,-.71,-.31],['bed',1.29,3.715,1.022,-.477],['desk',-2,2.24,-2.5,-.32]]){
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