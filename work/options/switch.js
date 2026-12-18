const select=(id,on)=>{
 $(id).classList.toggle('active',on);$(id).setAttribute('aria-pressed',String(on))
};
function switchLayout(idx){
 clean();mirrorOpen=false;expose=false;
 model=models[idx];choice=idx;transforms=layouts[idx];
 if(choice)replaceSet(model,dinner,extended?model.alt:fourSets[idx]);
 if(choice===2)replaceSet(model,station,working?model.workmode:exerciseSet);
 kit=model.kitchen;kZones=kit.groups;kNames=Object.values(kZones).flat();
 footprints=Object.fromEntries(model.furn.map(f=>[f[0],f]));
 $('total').textContent='≈ '+model.total.toFixed(2)+' m²';
 model.rooms.forEach((v,i)=>{
  const cells=$('areas').rows[i].cells;
  cells[1].textContent=v[3].toFixed(2)+' × '+v[4].toFixed(2);
  cells[2].textContent=model.areas[i].toFixed(2);
  labels[i][0].querySelector('b').textContent='≈ '+sq(model.areas[i]);
  labels[i][0].querySelector('i').textContent=v[3].toFixed(2)+' × '+v[4].toFixed(2);
  if(i===0)labels[i][1].z=-v[2];
  const name=v[0];$('room').options[i+1].text=name+'   ·   '+sq(model.areas[i]);
  labels[i][0].firstChild.nodeValue=name;document.querySelector('[data-i="'+i+'"]').textContent=name;
 });
 ['original','proposal','studio'].forEach((id,i)=>select(id,i===idx));
 $('tvView').hidden=idx===1;$('tvView').textContent=idx===2?'Sofa view':'TV wall';$('hallViews').hidden=!idx;$('seats').hidden=!idx;$('studioSwitch').hidden=idx!==2;
 $('leaf').textContent=extended?'188 × 86 cm':'134 × 86 cm';
 select('four',!extended);select('six',extended);select('exercise',!working);select('make',working);
 $('note').innerHTML=idx?'<b>Same floor plan</b>6.94 m living room. Washer in the bathroom. Dryer in room two. Check the dryer’s space, power and venting requirements before moving it.':'<b>Measured TV wall</b>1.72 m from the hall, 2.40 m of cabinetry, then 1.94 m to the window. The final tile row is about 58 cm deep. All layouts share the same measured shell.';
 document.body.dataset.layout=String(idx);
 $('selectedName').textContent=['Existing apartment','01   /   Office & reading nook','02   /   Window desk & studio'][idx];
 rebuild();fit()
}
$('proposal').onclick=()=>switchLayout(1);
$('original').onclick=()=>switchLayout(0);
$('studio').onclick=()=>switchLayout(2);
for(const n of ['four','six'])$(n).onclick=()=>{
 if(extended!==(n==='six'))for(const obj of layouts)Object.keys(obj).filter(dinner).forEach(k=>delete obj[k]);
 extended=n==='six';focus=0;$('room').value='0';$('loose').checked=true;
 switchLayout(choice||2)
};
for(const n of ['exercise','make'])$(n).onclick=()=>{
 if(working!==(n==='make'))Object.keys(layouts[2]).filter(station).forEach(k=>delete layouts[2][k]);
 working=n==='make';focus=4;$('room').value='4';$('loose').checked=$('fixed').checked=true;
 if(mode==='full')setMode('cut');
 switchLayout(2)
};
$('washer').onclick=()=>{
 clean();expose=!expose;$('fixed').checked=true;
 if(mode==='plan')setMode('cut');
 rebuild();fit();
};
$('hallViews').onclick=()=>{
 focus=5;$('room').value='5';$('loose').checked=$('fixed').checked=true;
 setMode('cut');$('gallery').click()
};
const hash=location.hash.slice(1);
if(hash==='entry'||hash==='hall'){focus=hash==='entry'?1:5;$('room').value=String(focus)}
if(hash==='work') working=true;
if(['work','exercise'].includes(hash)){focus=4;$('room').value='4'}
new ResizeObserver(resize).observe(stage);rebuild();resize();
mapsDone.then(()=>{switchLayout(hash==='original'?0:hash==='office'?1:document.body.hasAttribute('data-existing')?0:2);window.ready=true});

