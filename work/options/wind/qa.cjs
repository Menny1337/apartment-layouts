const pw=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const url=process.argv[2]||'file://'+path.resolve('testsite/Apartment.html');
(async()=>{for(const kind of ['chromium','webkit']){
const b=await pw[kind].launch(kind==='chromium'?{channel:'chrome',args:['--enable-unsafe-swiftshader']}:{});
try{
const p=await b.newPage(kind==='webkit'?{...pw.devices['iPhone 15 Pro'],deviceScaleFactor:2}:{viewport:{width:960,height:640}});
const errors=[];p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
p.on('console',e=>{if(e.type()==='error'&&!e.text().includes('404')){errors.push(e.text().slice(-520));console.log(errors.at(-1))}});
await p.addInitScript(()=>{
 window.framesDrawn=0;
 const orig=WebGL2RenderingContext.prototype.uniform2f;
 WebGL2RenderingContext.prototype.uniform2f=function(...a){if(a[1]>0&&Math.abs(performance.now()*.001-a[1])<.15&&a[2]>=0&&a[2]<=1)window.framesDrawn++;return orig.apply(this,a)}
});
await p.goto(url+(url.includes('?')?'&':'?')+'layout=original&view=-1.55,5.55,-0.04,-0.09&window=100,100&music=off#walk');
await p.waitForSelector('#walkSound');await p.click('#walkSound');
const count=()=>p.evaluate(()=>window.framesDrawn);
const frame=async label=>{const img=await p.evaluate(()=>document.querySelector('#stage>canvas').toDataURL('image/png').split(',')[1]);const buf=Buffer.from(img,'base64');fs.writeFileSync('wind/'+kind+label+'.png',buf);return buf};
async function check(name,moving){
 await p.waitForTimeout(580);
 const a=await frame(name+'1');let n=await count();await p.waitForTimeout(960);const c=await frame(name+'2');n=await count()-n;
 console.log(kind,name,n,a.length,c.length, !a.equals(c));assert.equal(!a.equals(c),moving);
}
await check('grille',true);
await p.emulateMedia({reducedMotion:'reduce'});await check('reduced',false);
await p.emulateMedia({reducedMotion:'no-preference'});await p.click('#walkSound');
await p.selectOption('#walkRoom','-3');await check('window',true);
const set=v=>p.evaluate(v=>{const el=document.querySelector('#windowRange1');el.value=v;el.dispatchEvent(new Event('input'))},v);
await set(0);await check('shut',false);await set(100);
await p.selectOption('#walkLayout','2');await p.click('#walkGold');await check('studio',true);
await p.selectOption('#walkRoom','7');await check('bed',false);
await p.selectOption('#walkLayout','1');await p.selectOption('#walkRoom','0');await check('sofa',true);
await p.click('#walkExit');await check('exit',false);
assert.deepEqual(errors,[]);console.log(kind,'PASS')
}finally{await b.close()}}})()
