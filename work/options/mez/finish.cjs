const fs=require('fs'),assert=require('node:assert/strict');
for(const file of fs.readdirSync('mez').filter(f=>f.endsWith('.glb'))){
 const buf=fs.readFileSync('mez/'+file),data=JSON.parse(buf.subarray(20,20+buf.readUInt32LE(12)).toString());
 const cases=data.nodes.filter(n=>n.name?.startsWith('Mezuzah'));
 for(const c of cases){
  const colors=data.nodes[c.children[0]].children.map(id=>data.materials[data.meshes[data.nodes[id].mesh].primitives[0].material].name);
  assert.deepEqual([...new Set(colors)].sort(),['8a9093','d6dbde','f7f7f5','ffffff'])
 }
 console.log(file,cases.length,'verified')
}
