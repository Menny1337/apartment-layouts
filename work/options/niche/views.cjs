const {chromium}=require('playwright-core'),path=require('path');
(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
const dir=process.argv[2]||'after',filter=new RegExp(process.argv[3]||'.');
const p=await b.newPage({viewport:{width:+process.env.W||780,height:+process.env.H||1060}});p.on('pageerror',e=>console.log(e.stack.slice(0,500)));p.on('console',e=>{if(e.type()==="error")console.log(e.text().slice(-550))});
await p.goto('file://'+path.resolve('testsite/Apartment.html')+'?window='+(process.env.COVER||'100,82')+'#walk');
await p.waitForSelector('#walkSound',{timeout:12000});
if(+process.argv[4])await p.selectOption("#walkLayout",process.argv[4]);
await p.evaluate(x=>{document.getElementById('walkUI').style.visibility='hidden';if(x)document.getElementById('walk'+x).click()},process.argv[5]||'Day');
const shot=async(name)=>{await p.waitForTimeout(250);await p.screenshot({path:'niche/'+dir+'/'+name+'.jpg',quality:94})};
for(const [name,...v] of [
 ['link',3.18,1.265,-.983,.36],['reference',3.04,1.30,-.955,.198],['detail',2.74,1.152,-.84,.59],['switch',2.681,1.074,-.872,.366],['match',3.00,1.27,-.919,.218],['match2',2.961,1.338,-.98,.294],['match3',2.957,1.206,-.788,.254],['match4',3.131,1.30,-1.02,.197],['match5',2.908,1.243,-.79,.333],['wide',2.986,1.139,-.868,.515],['entry',2.56,.718,-.936,.462],['wc2',1.334,2.21,1.446,.763],['corner',3.08,.932,-.762,.24],['photo',3.109,.991,-.769,.27],['side',3.21,1.225,-.978,.32],['vent',3.118,1.676,-.989,.646],['left',2.083,.84,-.267,.562],['tiles',2.946,1.221,-.644,.036],['far',3.321,1.13,-.946,.262],['wc',1.27,2.24,1.555,.567],['front',1.903,1.044,-.029,.715],['broad',2.824,.819,-.53,.263]
]){
 if(!filter.test(name))continue;
 await p.evaluate(v=>walkTest.pose(...v),v);console.log(name,await p.evaluate(()=>walkTest.state.open));if(process.env.HOT)await p.evaluate(()=>{const t=walkTest.interactives.find(o=>o.id==='bath_heater');if(t&&!t.state)t.toggle()});if(process.env.HOT)await p.waitForTimeout(1150);await shot(name)
}
}finally{await b.close()}
})()
