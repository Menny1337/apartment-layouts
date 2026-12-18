const fs=require('fs'),assert=require('node:assert/strict');
for(const file of fs.readdirSync('switches').filter(f=>f.endsWith('.glb'))){
 const buf=fs.readFileSync('switches/'+file),data=JSON.parse(buf.subarray(20,20+buf.readUInt32LE(12)).toString());
 const buttons=data.nodes.filter(n=>n.extras?.switchInfo).map(n=>n.extras.switchInfo.zone);
 console.log(file,buttons.length);assert.deepEqual(buttons.sort((a,b)=>a-b),[-1,-1,...Array.from({length:17},(_,i)=>i)])
}
