const fs=require('fs'),assert=require('node:assert/strict');
for(const file of fs.readdirSync('mez').filter(f=>f.endsWith('.glb'))){
 const buf=fs.readFileSync('mez/'+file),data=JSON.parse(buf.subarray(20,20+buf.readUInt32LE(12)).toString());
 const cases=data.nodes.filter(n=>n.name?.startsWith('Mezuzah'));
 console.log(file,cases.map(c=>c.name));assert.equal(cases.length,4);
 for(const c of cases)assert.equal(data.nodes[c.children[0]].children.length,18)
}
