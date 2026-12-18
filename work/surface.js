import swatches from './swatches.json';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const roomEnvironment=new RoomEnvironment(), pmrem=new T.PMREMGenerator(r);
scene.environment=pmrem.fromScene(roomEnvironment,.04).texture;scene.environmentIntensity=.22;
pmrem.dispose();roomEnvironment.dispose();
const images={},readyMaps=[],textureLoader=new T.TextureLoader();
for(const [key,url] of Object.entries(swatches)){
 readyMaps.push(new Promise((resolve,reject)=>{
 const m=textureLoader.load(url,resolve,undefined,reject);images[key]=m;
 m.colorSpace=T.SRGBColorSpace;m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy());
 if(key==='rug'){m.repeat.set(.55,.54);m.offset.set(.022,.053)}
 if(key==='floor')m.repeat.set(.50,.50);
 }));
}
const mapsDone=Promise.all(readyMaps);
const tileCol=['aca79f','aaa59d','aea9a1','aba79f'];
function mat(col){
 if(!materials[col]){
 const glass=col==='b8ddeb',tile=tileCol.indexOf(col);
 const key=tile>=0?'floor':col==='958d83'?'stone':col==='cec7ba'?'rug':['797977','949393','888783','656566'].includes(col)?'sofa':null;
 const steel=['737577','999a9c','8a9093','b4babc','878c90','706e6e','72777b','b1acaa','4e4d4d'].includes(col),dark=['243449','171e24','232324','31383b','11171b','15181b'].includes(col);
 const opt={color:'#'+col,roughness:glass?.12:steel?.32:dark?.19:['f4f1e9','fbfaf6','efece6'].includes(col)?.49:.81,metalness:steel?.51:dark?.22:0,transparent:glass,opacity:glass?.36:1,depthWrite:!glass};
 if(key){
  opt.map=images[key];opt.color=tile>=0?[0xececec,0xf6f6f6,0xffffff,0xfafafa][tile]:col==='656566'?0xc9c9c9:col==='797977'?0xdadada:0xffffff;
  opt.roughness={floor:.41,sofa:.94,rug:.98,stone:.27}[key]
 }
 const m=materials[col]=new T.MeshStandardMaterial(opt);m.name=key?key+' · video sample '+col:col;
 }
 return materials[col]
}
// Lighter versions of the loose details in the ray-traced views, parented to each movable item.
for(const [name,layer,boxes] of model.parts){
 const add=(x,y,z,w,d,h,c,rad=0,type='b',a=0)=>boxes.push([x,y,z,w,d,h,c,rad,type,a]);
 if(name==='Sectional sofa'){
  for(const x of [-3.63,-2.83])for(const y of [2.26,4.88])add(x,y,0,.052,.052,.086,'212226',0,'c');
  for(let j=boxes.length-1;j>=0;j--)if(boxes[j][9]!==0)boxes.splice(j,1);
  [2.57,2.98,4.45,4.12].forEach((y,i)=>add(-3.18+.048*(i%2),y,.443,.19,.433,.392,['daa935','ded8ca','353743','b8b1aa'][i],.09,'b',i%2?-.32:.32));
 }
 if(name==='Ottoman')for(const x of [-2.62,-2.18])for(const y of [4.01,4.86])add(x,y,0,.052,.052,.063,'212226',0,'c');
 if(name==='Coffee table')for(let i=0;i<2;i++)add(-2.345,3.286,.454+i*.022,.205,.271,.021,['927151','29413f'][i],.003,'b',.11*i);
 if(name==='Double bed'){
  for(let i=boxes.length-1;i>=0;i--)if(boxes[i][6]==='b9aa96')boxes.splice(i,1);
  for(const b of boxes)if(b[6]==='d4c6ae')b[6]='e4ded2';
  add(2.575,4.09,.618,1.68,.434,.022,'617475',.01);
  for(const x of [1.744,3.406])add(x,4.09,.352,.024,.434,.284,'617475',.01);
  for(const x of [1.86,3.29])for(const y of [3.72,5.60])add(x,y,0,.084,.084,.069,'343334',0,'c')
 }
 if(name==='Window / Living glazing')for(const x of [-3.22,-.56])for(let j=0;j<34;j++)add(x,7.355,.34+.059*j,.867,.057,j<16?.053:.024,'edece8');
}
