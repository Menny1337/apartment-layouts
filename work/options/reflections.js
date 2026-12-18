import {Reflector} from 'three/addons/objects/Reflector.js';
// Keep mirrors on a camera-only layer to avoid a recursive chain of mirror passes.
walkCam.layers.enable(1);
function addMirror(view,mesh){
 const name=mesh.parent.name;
 const config={
  'Entry mirror':[.974,.974,-Math.PI/2,.0026,true],
  'Vanity':[1.306,.827,Math.PI,.029,false],
  'Studio mirror':[1.62,1.978,0,.012,false],
  'Bronze round mirror':[.745,.745,Math.PI,.0235,true],
  'Angled mirror':[.495,2.30,Math.PI,.007,false]
 }[name];
 if(!config)return;
 const [w,h,angle,off,round]=config;
 const geom=own(round?new T.CircleGeometry(w*.5,80):new T.PlaneGeometry(w,h));
 const mirror=own(new Reflector(geom,{color:0xb7bbbf,textureWidth:704,textureHeight:512,multisample:0}));
 mirror.getRenderTarget().texture.type=T.UnsignedByteType;
 mirror.layers.set(1);
 mirror.position.setFromMatrixPosition(mesh.matrixWorld);
 mirror.quaternion.setFromRotationMatrix(mesh.matrixWorld);
 mirror.rotateY(angle);mirror.translateZ(off);
 view.add(mirror)
}
