const {chromium}=require('playwright-core'),fs=require('fs');
(async()=>{const b=await chromium.launch({channel:'chrome'});const p=await b.newPage({viewport:{width:925,height:155}});
const content=process.argv.slice(2).flatMap(d=>fs.readdirSync('sync/'+d).filter(n=>n.endsWith('.jpg')).sort().map(n=>'<div><img width=181 src="data:image/jpeg;base64,'+fs.readFileSync('sync/'+d+'/'+n).toString('base64')+'"><br>'+d+' '+n+'</div>')).join('');
await p.setContent('<body style="display:flex;flex-wrap:wrap;margin:0;gap:3px;font:12px Arial">'+content);await p.screenshot({path:'sync/qa.jpg',fullPage:true});await b.close()})()
