const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
const p=await b.newPage();
await p.addInitScript(()=>{const wire=AudioNode.prototype.connect;
AudioNode.prototype.connect=function(dest,...args){if(dest===this.context.destination){
 const stream=this.context.createMediaStreamDestination();wire.call(this,stream);
 const rec=new MediaRecorder(stream.stream);window.capture=new Promise(resolve=>{rec.ondataavailable=e=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.readAsDataURL(e.data)}});rec.start();setTimeout(()=>rec.stop(),15200)
}return wire.call(this,dest,...args)}});
await p.goto('file://'+path.resolve('testsite/Apartment.html')+'?layout=original&light=day&view=-1.55,5.55,-.04,-.09&window=100,100&music=off#walk');
await p.click('#walkSound');fs.writeFileSync('garden/capture.webm',Buffer.from(await p.evaluate(()=>window.capture),'base64'));
}finally{await b.close()}})()
