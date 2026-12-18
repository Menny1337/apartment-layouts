// Top-down coverage in three height ranges, with progressively softer
// footprints. This fills in the off-screen contact that a depth buffer misses.
function floorContact(){
 const width=864,height=1440,density=96,bytes=new Uint8Array(width*height*4);
 const ranges=[.095,.315,.92];
 function stamp(o){
  if(o.userData.fine||o.material.transparent||/rug|exercise mat|glass shower|shower tray|bathroom tile|wc tile/i.test(o.parent.name))return;
  const box=o.geometry.boundingBox,m=o.matrixWorld.elements;
  const y=m[13]+Math.min(m[1]*box.min.x,m[1]*box.max.x)+Math.min(m[5]*box.min.y,m[5]*box.max.y)+Math.min(m[9]*box.min.z,m[9]*box.max.z);
  if(y>.92||y<-.009||box.max.y-box.min.y<.003)return;
  const cx=(box.min.x+box.max.x)/2,cy=(box.min.y+box.max.y)/2,cz=(box.min.z+box.max.z)/2;
  const x=m[12]+m[0]*cx+m[4]*cy+m[8]*cz,z=m[14]+m[2]*cx+m[6]*cy+m[10]*cz;
  // Only upright pieces, so a sloping cable never shades a whole rectangle.
  if(Math.abs(m[5])<.90)return;
  const w=(box.max.x-box.min.x)/2+.004,h=(box.max.z-box.min.z)/2+.004;
  if(w<.008||h<.008)return;
  const sx=Math.abs(m[0])*w+Math.abs(m[8])*h,sz=Math.abs(m[2])*w+Math.abs(m[10])*h;
  const ix=Math.max(0,Math.floor((x-sx+4.35)*density)),iz=Math.max(0,Math.floor((z-sz+7.89)*density));
  const ex=Math.min(width,Math.ceil((x+sx+4.35)*density)),ez=Math.min(height,Math.ceil((z+sz+7.89)*density));
  const ellipse=o.geometry.type==='CylinderGeometry'||o.geometry.type==='SphereGeometry'||/Travertine table/.test(o.parent.name);
  const alpha=ranges.map((r,i)=>Math.round(255*Math.max(0,Math.min(1,(r-y)/(r*(i===0?.91:.76))))));
  for(let j=iz;j<ez;j++)for(let i=ix;i<ex;i++){
   const dx=(i+.5)/density-4.35-x,dz=(j+.5)/density-7.89-z;
   const u=(m[0]*dx+m[2]*dz)/w,v=(m[8]*dx+m[10]*dz)/h;
   if(ellipse?u*u+v*v>1:Math.max(Math.abs(u),Math.abs(v))>1)continue;
   const k=(j*width+i)*4;
   for(let c=0;c<3;c++)bytes[k+c]=Math.max(bytes[k+c],alpha[c])
  }
 }
 function finish(){
  const texture=own(new T.DataTexture(bytes,width,height,T.RGBAFormat));
  texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter;
  texture.generateMipmaps=true;texture.needsUpdate=true;return texture
 }
 return {stamp,finish}
}
