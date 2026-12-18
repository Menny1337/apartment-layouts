const {chromium}=require('playwright-core'),path=require('path'),fs=require('fs');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{const p=await b.newPage({viewport:{width:1000,height:760}});p.on('pageerror',e=>console.log(e.stack.slice(0,260)));p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(-200))});
await p.goto('file://'+path.resolve('testsite/Apartment.html')+'#walk');await p.waitForSelector('#walkSound',{timeout:9000});
await p.evaluate(()=>document.querySelector('#walkUI').style.visibility='hidden');
const dump=await p.evaluate(()=>{let out=[];for(let y=3.08;y<3.801;y+=.02){let row=y.toFixed(2)+' ';for(let x=1.2;x<4;x+=.04)row+=walkTest.nav.ok(x,y)?'.':'#';out.push(row)}return out.join('\n')});console.log(dump)
for(const [name,x,y,h,t,mode] of [['room',1.284,3.697,1.008,-.487,'Day'],['bed',2.5,3.26,0,-.33,'Day'],['gold',1.44,3.66,1.04,-.49,'Gold'],['evening',2.5,3.26,0,-.33,'Night'],['close',1.48,4.36,1.04,-.7,'Day'],['far',3.67,4.68,-1.15,-.64,'Day']]){
await p.evaluate(([x,y,h,t,m])=>{document.getElementById('walk'+m).click();walkTest.pose(x,y,h,t)},[x,y,h,t,mode]);await p.waitForTimeout(130);
await p.screenshot({path:(process.argv[2]||'linen')+'/'+name+'.jpg',quality:94})
}
}finally{await b.close()}})()
