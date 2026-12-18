const pw=require('playwright-core'),assert=require('node:assert/strict'),path=require('path'),fs=require('fs');
(async()=>{for(const kind of ['chromium','webkit']){
const b=await pw[kind].launch(kind==='chromium'?{channel:'chrome',args:['--enable-unsafe-swiftshader']}:{});
try{const p=await b.newPage(kind==='webkit'?{...pw.devices['iPhone 15 Pro'],deviceScaleFactor:2}:{viewport:{width:1200,height:630}});
p.setDefaultTimeout(18000);
const errors=[];p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:t=>window.shared=t}}));
const url=process.argv[2]||'file://'+path.resolve('testsite/Apartment.html');await p.goto(url);await p.waitForFunction(()=>window.ready);
const click=id=>p.locator('#'+id).click();const links=[];
for(const [i,f] of ['O','A','B'].entries()){
 await click(['original','proposal','studio'][i]);
 assert.match(await p.textContent('#total'),/85.13/);
 const data=JSON.parse(fs.readFileSync('sync/'+f+'.json'));
 for(const [k,[x,y,h,t,light,room]] of Object.entries(data)){
 if((kind==='webkit'||process.argv[2])&&!['Living','Six','Make','Corner','WC','Closet','Bedroom'].includes(k))continue;
 await p.evaluate(()=>document.getElementById('gallery').click());
 await p.evaluate(k=>{const btn=document.getElementById('nextShot');for(let i=0;i<30;i++){if(document.getElementById('photos').dataset.key===k)return;btn.click()}throw Error('missing '+k)},k);
 await p.evaluate(()=>document.getElementById('photo').decode());
 if(k==='Living'&&i===2)await p.screenshot({path:'sync/gallery-'+kind+'.jpg'});
 await click('walkPhoto');await p.waitForSelector('#walkShare');await click('walkShare');
 const link=await p.evaluate(()=>window.shared),q=new URL(link).searchParams;
 const got=q.get('view').split(',').map(Number);assert(got.every((v,j)=>Math.abs(v-[x,y,h,t][j])<.001),[f,k,got,x,y]);assert.equal(q.get('light'),light.toLowerCase());
 assert.equal(await p.inputValue('#walkRoom'),String(room));
 if(k==='Corner')assert.equal(q.get('heater'),'on');
 if(k==='Six')assert.equal(q.get('seats'),'6');
 if(k==='Make')assert.equal(q.get('setup'),'hobby');
 if(k==='Make'||k==='Six')links.push(link);
 if(k==='Living'&&i===2&&kind==='chromium'&&!process.argv[2]){await p.waitForTimeout(400);fs.writeFileSync('sync/preview.jpg',Buffer.from(await p.evaluate(()=>document.querySelector('#stage>canvas').toDataURL('image/jpeg',.925).split(',')[1]),'base64'))}
 await click('walkExit');console.log(kind,f,k,'OK')
 }
}
for(const link of links){await p.goto(url.split('?')[0]+new URL(link).search+'#walk');await p.waitForSelector('#walkShare');await click('walkShare');assert.equal(await p.evaluate(()=>window.shared),link)}
assert.deepEqual(errors,[]);console.log(kind,'PASS')
}finally{await b.close()}
}})()
