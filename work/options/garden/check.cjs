const pw=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const url=process.argv[2]||'file://'+path.resolve('testsite/Apartment.html');
(async()=>{await Promise.all(['webkit','chromium'].map(async kind=>{
const b=await pw[kind].launch(kind==='chromium'?{channel:'chrome',args:['--enable-unsafe-swiftshader']}:{});try{
const p=await b.newPage({...pw.devices["iPhone 15 Pro"],deviceScaleFactor:2});
p.on('pageerror',e=>console.log(e.message));
await p.addInitScript({content:fs.readFileSync('iphone-pass/meter.js','utf8').split("addEventListener('load'")[0].replace('>12','>200')});
await p.addInitScript(()=>{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:t=>window.shared=t}});const start=AudioBufferSourceNode.prototype.start;window.calls=[];AudioBufferSourceNode.prototype.start=function(...a){if(Math.abs(this.buffer?.duration-1.14)<.001)window.calls.push(a[0]);return start.apply(this,a)}});
await p.goto(url+(url.includes('?')?'&':'?')+'layout=original&light=day&view=-1.55,5.55,-0.04,-0.09&window=100,100&music=off#walk');
await p.waitForSelector('#walkSound');await p.tap('#walkSound');
const stats=async(label,ms)=>{await p.waitForTimeout(ms);const a=await p.evaluate(()=>{const s=testStats();return [s.levels.slice(-10).sort((a,b)=>a-b)[5],Math.max(...s.levels.slice(-26)),s.music,s.errors,window.calls.slice(),s.time]});console.log(kind,label,...a);assert.equal(a[2],'false');assert(!a[3].length);return a};
const open=await stats('open',3650);assert(open[4].length>=2);assert(open[1]>.00055);
await p.tap('#walkShare');assert.match(await p.evaluate(()=>window.shared),/music=off/);
const set=v=>p.evaluate(v=>{for(const el of document.querySelectorAll('#windowSettings input')){el.value=v;el.dispatchEvent(new Event('input'))}},v);
await set(0);const closed=await stats('closed',3000);assert(closed[0]<.00008);
await set(100);await p.tap('#walkNight');const night=await stats('night',2800);assert(night[1]<.001);
await p.tap('#walkDay');await p.selectOption('#walkLayout','2');await p.selectOption('#walkRoom','2');const away=await stats('away',2950);assert(away[0]<.00003);
await p.selectOption('#walkRoom','-3');const again=await stats('studio',3350);assert(again[1]>.00025);
await p.tap('#walkSound');const mute=await stats('mute',1400);assert(mute[0]<.00005);
console.log(kind,'OK')
}finally{await b.close()}}))})()
