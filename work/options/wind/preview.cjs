const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:{width:1120,height:784}});p.on('pageerror',e=>console.log(e.message));
await p.addInitScript(()=>{const wire=AudioNode.prototype.connect;
AudioNode.prototype.connect=function(dest,...args){if(dest===this.context.destination){
 const stream=this.context.createMediaStreamDestination();wire.call(this,stream);
 const vid=document.querySelector('#stage>canvas').captureStream(24);
 vid.addTrack(stream.stream.getAudioTracks()[0]);
 const rec=new MediaRecorder(vid,{mimeType:'video/webm;codecs=vp8,opus',videoBitsPerSecond:6800000});window.capture=new Promise(resolve=>{const chunks=[];rec.ondataavailable=e=>chunks.push(e.data);rec.onstop=()=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.readAsDataURL(new Blob(chunks,{type:'video/webm'}))}});rec.start(500);setTimeout(()=>rec.stop(),13100)
}return wire.call(this,dest,...args)}});
await p.goto((process.argv[2]||'file://'+path.resolve('testsite/Apartment.html')+'?v=42ce502')+'&layout=original&light=day&view=-1.55,5.55,-.04,.035&window=100,100&music=off#walk');
await p.waitForSelector('#walkSound');await p.waitForTimeout(400);await p.click('#walkSound');fs.writeFileSync('wind/capture.webm',Buffer.from(await p.evaluate(()=>window.capture),'base64'));
}finally{await b.close()}})()
