const fs=require('fs'),assert=require('node:assert/strict');
for(const file of fs.readdirSync('seals').filter(f=>f.endsWith('.glb'))){
 const buf=fs.readFileSync('seals/'+file),data=JSON.parse(buf.subarray(20,20+buf.readUInt32LE(12)).toString());
 const cases=data.nodes.filter(n=>n.name?.startsWith('Mezuzah'));
 assert.equal(cases.length,4);
 for(const c of cases){
  const colors=data.nodes[c.children[0]].children.map(id=>data.materials[data.meshes[data.nodes[id].mesh].primitives[0].material].name);
  assert(colors.includes('Clear acrylic')&&colors.includes('Silver vine · IMG_7258'));assert.equal(data.nodes.filter(n=>n.name?.startsWith('Painted frame')).length,5)
 }
 console.log(file,cases.length,'verified')
}
