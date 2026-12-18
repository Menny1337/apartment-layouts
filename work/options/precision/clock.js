// One local wall clock. Refresh canvases in place so the batched Walk
// materials and the layout editor always reference the same texture.
let houseTime=new Date(),clockTimer;
const clockFaces=new Map();
const clockText=()=>[houseTime.getHours(),houseTime.getMinutes()].map(x=>String(x).padStart(2,'0')).join(':');
function syncClocks(){
 clearTimeout(clockTimer);
 if(document.hidden)return;
 houseTime=new Date();
 for(const draw of clockFaces.values())draw();
 if(walking&&walkScene)walkDraw();else render();
 clockTimer=setTimeout(syncClocks,60025-houseTime.getSeconds()*1000-houseTime.getMilliseconds())
}
document.addEventListener('visibilitychange',syncClocks);
window.addEventListener('pageshow',syncClocks);
window.addEventListener('focus',syncClocks);
setTimeout(syncClocks,0);
function clockMat(key,fg){
 if(materials[key])return materials[key];
 const paint=(c,w,h)=>{
  c.fillStyle='#090d10';c.fillRect(0,0,w,h);
  c.fillStyle=fg;c.font='500 67px monospace';c.textAlign='center';c.textBaseline='middle';
  c.shadowBlur=5;c.shadowColor=fg;c.fillText(clockText(),w/2,h/2+3)
 };
 const m=new T.MeshStandardMaterial(makeCanvasTex(256,96,paint,true));
 const canvas=m.map.image;
 clockFaces.set(key,()=>{paint(canvas.getContext('2d'),256,96);m.map.needsUpdate=true});
 return materials[key]=m
}
