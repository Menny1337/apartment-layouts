const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path');
const common={
 Living:[-1.04,1.04,-.16,-.163,'Gold'],TV:[-2.48,2.38,1.26,-.035],Records:[-1.54,5.8,1.53,-.548],Desk:[-1.64,5.02,-1.044,-.305],
 Entry:[-1.135,-1.20,-2.483,-.17],Kitchen:[-.65,-4.24,2.91,-.247],Tower:[.43,-4.02,-1.91,-.176],
 Island:[.25,-4.32,1.45,-.19],Dryer:[3.197,-4.75,-.84,-.47],Study:[.67,-1.04,1.799,-.21],
 Bedroom:[1.284,3.697,1.008,-.487],Bedside:[3.65,4.61,-1.23,-.57],Hall:[.61,.32,-.035,-.16],Passage:[.55,2.886,3.13,-.18],
 Bathroom:[1.525,.96,1.54,-.2],Corner:[3.18,1.265,-.983,.292,'Night'],WC:[1.27,2.24,1.57,-.756],
 Closet:[.83,6.07,-.22,-.16],Window:[-1.62,4.18,-.0935,-.092],Evening:[-1.04,1.66,-.72,-.256,'Night']
};
const alt={...common,Living:[-.88,1.5,-.32,-.147,'Gold'],Lounge:[-.99,4.95,-1.9,-.325],Reverse:[-1.24,5.65,-2.87,-.178],
 Dining:[-.68,2.93,-2.399,-.316],Six:[-.68,2.93,-2.399,-.316],Bedroom:[1.284,3.697,1.008,-.417],Dresser:[1.24,4.32,3.029,-.256],
 Office:[1.65,-1.977,.64,-.238],Activity:[.85,-1.236,1.45,-.39],Make:[2.19,-1.805,.54,-.375],Studio:[2.1,-.75,2.91,-.35],Dryer:[2.1,-.75,2.91,-.35],
 Entry:[-2.012,-2.245,1.29,-.18],Evening:[-1.14,2.45,-.78,-.255,'Night']};
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{for(const [i,f] of ['O','A','B'].entries()){
if(process.argv[2]&&process.argv[2]!==f)continue;
const p=await b.newPage({viewport:{width:1440,height:960}});p.on('pageerror',e=>console.error(e.message));
await p.goto(require('node:url').pathToFileURL(path.resolve('testsite/Apartment.html')).href);await p.waitForFunction(()=>window.ready);
const click=id=>p.evaluate(id=>document.getElementById(id).click(),id);
await click(['original','proposal','studio'][i]);await click('walk');await p.waitForTimeout(470);
const data={};fs.mkdirSync('sync/'+f,{recursive:true});
for(const [key,[x,y,h,t,light='Day']] of Object.entries(i?alt:common).sort((a,b)=>+['Six','Make'].includes(a[0])-+['Six','Make'].includes(b[0]))){
if(i&&['Bedside','Records','Study','Corner',...(i===1?['Studio','Make','Activity','Desk']:['Reverse','Office','Dryer'])].includes(key))continue;
if(key==='Six'||key==='Make'){await click('walkExit');await click('four');await click(key==='Six'?'six':'make');await click('walk')}
await click('walk'+light);
const pose=await p.evaluate(([x,y,h,t,key])=>{const w=walkTest;const a=w.nav.nearest(x,y,1);if(a)w.pose(...a,h,t);if(key==='Corner')w.interactives.find(i=>i.id==='bath_heater').toggle();return w.state},[x,y,h,t,key]);
if(!pose.open||Math.hypot(x-pose.wx,y-pose.wy)>.1)console.log(f,key,pose.open,pose.wx,pose.wy);
data[key]=[pose.wx,pose.wy,h,t,light,pose.walkRoom];
await p.waitForTimeout(key==='Corner'?1450:160);
const img=await p.evaluate(()=>document.querySelector('#stage>canvas').toDataURL('image/jpeg',.855).split(',')[1]);fs.writeFileSync('sync/'+f+'/'+key+'.jpg',Buffer.from(img,'base64'));
}
{
 if(i){
  await click('walkExit');
  if(i===2)await click('exercise');
  await click('four');await click('walk')
 }
 await click('walkNight');
 const pose=await p.evaluate(()=>{walkTest.sofaView(1);return walkTest.state});
 if(await p.inputValue('#walkRoom')!=='-4')throw Error("Missing sofa in "+f);
 data.Sofa=[pose.wx,pose.wy,pose.heading,pose.pitch,'Night',0];
 await p.waitForTimeout(450);
 const img=await p.evaluate(()=>document.querySelector('#stage>canvas').toDataURL('image/jpeg',.91).split(',')[1]);
 fs.writeFileSync('sync/'+f+'/Sofa.jpg',Buffer.from(img,'base64'))
}
fs.writeFileSync('sync/'+f+'.json',JSON.stringify(data));await p.close();console.log(f,'done')
}}finally{await b.close()}})()
