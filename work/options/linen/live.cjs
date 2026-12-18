const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:{width:1440,height:900}});
await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>window.shared=t}}));
p.on('pageerror',e=>console.error(e.message));
const url=process.argv[2]||'file://'+require('path').resolve('testsite/Apartment.html');
await p.goto(url+(url.includes('?')?'&':'?')+'layout=original&view=0.73,3.34,0,-0.42#walk');
await p.waitForSelector('#walkSave');
const position=async()=>{await p.click('#walkShare');let s=await p.evaluate(()=>window.shared);console.log(s);return new URL(s).searchParams.get('view').split(',').map(Number)}
await position();await p.keyboard.down('d');await p.waitForTimeout(3600);await p.keyboard.up('d');await p.keyboard.down('w');await p.waitForTimeout(2300);await p.keyboard.up('w');
const q=await position();require('node:assert')(q[0]>3.48&&q[1]>4.94);
await p.click('#walkExit');await p.evaluate(()=>{document.querySelector('#original').click();document.querySelector('#gallery').click();for(let i=0;i<25&&document.querySelector('#photos').dataset.key!=='Bedside';i++)document.querySelector('#nextShot').click()});
await p.click('#walkPhoto');await p.waitForSelector('#walkSave');
const t=await position();require('node:assert')(Math.abs(t[0]-3.65)<.02&&Math.abs(t[1]-4.61)<.02)
}finally{await b.close()}})()
