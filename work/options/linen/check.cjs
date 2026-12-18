const fs=require('fs'),assert=require('node:assert/strict');
function bed(file){
 const buf=fs.readFileSync(file),g=JSON.parse(buf.subarray(20,20+buf.readUInt32LE(12)).toString());
 const bed=g.nodes.find(n=>n.name==='Double bed');
 return bed.children.map(id=>{const m=g.nodes[id],p=g.meshes[m.mesh].primitives[0],a=g.accessors[p.attributes.POSITION];return [bed.translation,m.translation,a.min,a.max,g.materials[p.material]?.name]})
}
for(const file of fs.readdirSync('linen').filter(f=>f.endsWith('.glb'))){
 const old=bed('switches/'+file),current=bed('linen/'+file);
 assert.deepEqual(current[0],old[0]);assert.deepEqual(current[1],old[1]);assert.equal(old.length-current.length,3);
 console.log(file,'frame and mattress match, runner and drops removed')
}
