const {chromium,webkit}=require('playwright-core'),assert=require('node:assert/strict'),path=require('path');
(async()=>{for(const phone of [false,true]){
const b=phone?await webkit.launch():await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{const p=await b.newPage(phone?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{viewport:{width:850,height:600}});
p.on('pageerror',e=>console.log(e.message));
await p.goto('file://'+path.resolve('testsite/Apartment.html')+'#walk');await p.waitForSelector('#walkSound');
const pos=()=>p.evaluate(()=>[walkTest.state.wx,walkTest.state.wy,walkTest.state.open]);
const pad=await p.locator('#walkPad').boundingBox();
async function go(key,ms){
 if(phone){
  const [x,y]=[pad.x+pad.width/2,pad.y+pad.height/2],v={d:[1,0],w:[0,-1],s:[0,1],a:[-1,0]}[key];
  await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+v[0]*47,y+v[1]*47);
 }else await p.keyboard.down(key);
 await p.waitForTimeout(ms);if(phone)await p.mouse.up();else await p.keyboard.up(key);
 const q=await pos(); console.log(phone,key,q);assert(q[2]);return q
}
await p.evaluate(()=>walkTest.pose(.73,3.34,0,-.42));
assert((await go('d',3500))[0]>3.5);assert((await go('w',2000))[1]>4.92);
await p.screenshot({path:'linen/route'+phone+'.jpg'});
await go('s',2100);assert((await go('a',3450))[0]<1.55);
}finally{await b.close()}
}})()
