// Studio only. The window pier begins at 5.12 m. Keep the stereo at its
// original coordinates so the moving platter and meter stay on the deck.
function studioMediaWall(plan,original){
 const name='Sony BRAVIA XR-77A80K';
 const part=n=>plan.parts.find(p=>p[0]===n);
 const foot=n=>plan.furn.find(p=>p[0]===n);
 const center=foot('Linen sofa')[2]-.36,screen=part(name)[2][0];
 const height=1.22,dy=center-screen[1],dz=height-screen[2]-screen[5]/2;
 for(const b of part(name)[2]){b[1]+=dy;b[2]+=dz}
 foot(name)[2]=center;
 // Use the apartment's painted wall and original mounting depth.
 plan.parts=plan.parts.filter(([n])=>n!=='Media wall');
 const mount=original.parts.find(([n])=>n===name)[2];
 part(name)[2].forEach((b,i)=>b[0]=mount[i][0]);
 foot(name)[1]=original.furn.find(([n])=>n===name)[1];
 // Four walnut fronts. Leave a shadow gap beside the freestanding stereo.
 const cabinet=part('Media credenza')[2],width=2.65;
 cabinet[0][1]=center;cabinet[0][4]=width;
 cabinet.splice(5,1);
 for(let i=0;i<4;i++){
  cabinet[1+i][1]=center+(i-1.5)*width/4;
  cabinet[1+i][4]=width/4-.004;
 }
 cabinet[5][1]=center;cabinet[5][4]=width+.01;
 cabinet.splice(6);
 // Extend case and worktop to meet the plaster behind the cabinet.
 for(const i of [0,5]){
  const b=cabinet[i],gap=-b[0]-b[3]/2-.002;
  b[0]+=gap/2;b[3]+=gap
 }
 cabinet.push([-.314,center,.163,.033,width-.14,.01,'433b32',.002,'b',0],
              [-.314,center,.161,.015,width-.16,.003,'ffe3ba',.001,'b',0]);
 foot('Media credenza')[2]=center;foot('Media credenza')[4]=width+.01;
 const stereo='Record cabinet';
 const tree=part('Window tree');
 tree[0]=stereo;tree[1]='Built-ins';
 tree[2]=original.parts.find(a=>a[0]===stereo)[2].slice(0,120).map(b=>b.slice());
 // Move each complete speaker (enclosure, grille and badge) to its bracket.
 // Keep the left enclosure clear of the window switch and mirror the spacing.
 const speakerOffset=1.09;
 for(const [i,y] of [center+speakerOffset,center-speakerOffset].entries()){
  const speaker=tree[2].slice(108+i*3,111+i*3);
  const bottom=height-speaker[0][5]/2,lift=bottom-speaker[0][2];
  for(const b of speaker){
   b[0]+=.124;b[1]=y;b[2]+=lift
  }
  tree[2].push([-.163,y,bottom-.014,.264,.17,.014,'232323',.003,'b',0],[-.018,y,bottom-.014,.036,.1,.142,'232323',.003,'b',0])
 }
 const fp=original.furn.find(f=>f[0]===stereo).slice();fp[7]=true;
 plan.furn[plan.furn.indexOf(foot('Window tree'))]=fp;
}
studioMediaWall(studio,existing);
