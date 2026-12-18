const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('path'),fs=require('fs');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:{width:1980,height:1400},acceptDownloads:true});p.on('pageerror',e=>console.error(e.message));
await p.goto(require('node:url').pathToFileURL(path.resolve('testsite/Apartment.html')).href);await p.waitForFunction(()=>window.ready);
const click=id=>p.evaluate(id=>document.getElementById(id).click(),id);
const save=async n=>{let dd=p.waitForEvent('download');await click('save');const fn='seals/'+n+'.glb';await(await dd).saveAs(fn);
const buf=fs.readFileSync(fn),g=JSON.parse(buf.subarray(20,20+buf.readUint32LE(12)).toString());const ex=g.nodes.find(n=>n.extras?.interiorAreaM2)?.extras||g.scenes[0].extras;
console.log(n,buf.length,ex?.interiorAreaM2,ex?.seats,ex?.studioMode);assert.equal(ex.interiorAreaM2,85.13235)};
await p.addStyleTag({content:'aside,.tools,.controls,#selectedName{display:none} body{background:#f3f1eb}'});
for(const id of ['original','proposal','studio']){
 await click(id);if(id!=='original')await click('four');await click('cut');await click('home');await p.waitForTimeout(450);
 await p.screenshot({path:'seals/'+id+'.png',clip:{x:80,y:58,width:1820,height:1284}});
 if(id==='original')await save('Apartment');else for(const mode of id==='proposal'?['Walnut']:['exercise','make']){
 if(id==='studio')await click(mode);
 for(const seats of ['four','six']){await click(seats);await save((mode==='Walnut'?mode:mode==='exercise'?'Studio-exercise':'Studio-hobby')+'-'+seats)}
 }
}
}finally{await b.close()}})()
