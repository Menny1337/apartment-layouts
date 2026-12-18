const layouts=[{},{},{}],models=[existing,office,studio];
let choice=2,working=false,extended=false,model=studio,expose=false;
const dinner=n=>n.startsWith('Dining table')||n.startsWith('Dining chair');
const station=n=>['Studio stool','Exercise mat','Wall worktable'].includes(n);
const eventSet=(m,f)=>[m.parts.filter(t=>f(t[0])),m.furn.filter(t=>f(t[0]))];
const fourSets=models.map(m=>eventSet(m,dinner));
const exerciseSet=eventSet(studio,station);
function replaceSet(m,f,p){
 m.parts=m.parts.filter(t=>!f(t[0])).concat(p[0]);
 m.furn=m.furn.filter(t=>!f(t[0])).concat(p[1])
}

