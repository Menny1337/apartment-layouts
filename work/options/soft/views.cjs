const {chromium}=require('playwright-core'),path=require('path');
(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
const dir=process.argv[2]||'after',filter=new RegExp(process.argv[3]||'.');
const p=await b.newPage({viewport:{width:+process.env.W||1050,height:+process.env.H||710}});p.on('pageerror',e=>console.log(e.stack.slice(0,500)));p.on('console',e=>{if(e.type()==="error")console.log(e.text().slice(-550))});
await p.goto('file://'+path.resolve('testsite/Apartment.html')+'?window='+(process.env.COVER||'100,82')+'#walk');
await p.waitForSelector('#walkSound',{timeout:12000});
if(+process.argv[4])await p.selectOption("#walkLayout",process.argv[4]);
await p.evaluate(x=>{document.getElementById('walkUI').style.visibility='hidden';if(x)document.getElementById('walk'+x).click()},process.argv[5]||'Day');
const shot=async(name)=>{await p.waitForTimeout(250);await p.screenshot({path:'soft/'+dir+'/'+name+'.jpg',quality:94})};
for(const [name,...v] of [
 ['plant',-1.106,2.373,1.099,-.674],['entertain',-1.516,2.16,.573,-.233],['throw',-1.945,1.953,-1.147,-.717],['table',-1.437,2.71,-1.226,-.844],['fabric',-2.219,2.188,-.873,-.676],['cuff',1.456,4.852,1.407,-.781],['near',1.457,5.206,1.983,-.564],['frame',1.113,3.452,.97,-.73],['sofa',-.97,3.535,-1.5,-.424],['lounge',-1.04,1.66,-.72,-.256],['side',-1.587,5.42,-2.366,-.503],['cushion',-2.08,3.86,-1.94,-.681],['bed',1.284,3.697,1.008,-.487],['cover',1.492,4.28,.932,-.648],['end',2.124,3.36,.239,-.55],['lamp',2.859,3.42,.37,-.434],['tv',-2.45,3.825,1.588,-.247],['wide',-.92,.104,-.279,-.161],['shelf',1.338,4.271,-1.51,-.23]
]){
 if(!filter.test(name))continue;
 await p.evaluate(v=>walkTest.pose(...v),v);console.log(name,await p.evaluate(()=>walkTest.state.open));await shot(name)
}
}finally{await b.close()}
})()
