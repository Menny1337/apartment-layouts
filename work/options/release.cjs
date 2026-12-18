const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('path'),fs=require('fs');
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:1440,height:940},offline:!process.argv[2]});p.setDefaultTimeout(30000);
 let errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error'&&!e.text().includes('404')) errors.push(e.text().slice(0,300))});
 const url=process.argv[2]||require('node:url').pathToFileURL(path.resolve('testsite/Apartment.html')).href;
 await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:t=>window.shared=t}}));
 await p.goto(url+(url.includes('?')?'&':'?')+'layout=studio&light=gold#walk');await p.waitForSelector('#walkGold');
 assert(await p.evaluate(()=>!window.walkTest));assert.equal(await p.inputValue('#walkLayout'),'2');assert.equal(await p.getAttribute('#walkGold','aria-pressed'),'true');
 const capture=async name=>{
  const event=p.waitForEvent('download');await p.click('#walkSave');const download=await event;
  await download.saveAs('testsite/'+name+'.png');const size=fs.statSync('testsite/'+name+'.png').size;assert(size>110000);console.log(download.suggestedFilename(),size)
 };
 await capture('Lounge');
 await p.keyboard.press('h');assert(!await p.isVisible('#walkExit'));await p.click('#walkClean');assert(await p.isVisible('#walkExit'));
 await p.selectOption('#walkRoom','7');await p.click('#walkNight');
 await p.click('#walkShare');const link=await p.evaluate(()=>window.shared);console.log(link);
 const params=new URL(link);assert.equal(params.hostname,'menny1337.github.io');
 await p.goto(url+(url.includes('?')?'&':'?')+params.search.slice(1)+'#walk');await p.waitForSelector('#walkNight');
 assert.equal(await p.inputValue('#walkRoom'),'7');assert.equal(await p.getAttribute('#walkNight','aria-pressed'),'true');await capture('Main-bedroom');
 await p.selectOption('#walkLayout','0');await p.selectOption('#walkRoom','8');await p.click('#walkDay');await capture('Closet');
 await p.selectOption('#walkRoom','0');await p.click('#walkGold');await capture('Original');
 await p.keyboard.down('w');await p.waitForTimeout(430);await p.keyboard.up('w');await p.keyboard.press('Escape');
 assert(!await p.isVisible('#walkExit'));
 await p.setViewportSize({width:375,height:812});await p.click('#walk');await p.click('#walkGold');await p.screenshot({path:'testsite/phone.png'});
 console.log('Errors',errors);assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
