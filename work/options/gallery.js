const id=x=>document.getElementById(x),dialog=id('photos');
let shots,current=0;
function show(i){
 current=(i+shots.length)%shots.length;
 const [title,caption,url,key,,,,,light]=shots[current];
 dialog.dataset.key=key;
 id('photo').src=url;id('photo').alt=title+' rendering';id('shotName').textContent=title;id('caption').textContent=caption;id('shotNumber').textContent=(current+1)+' / '+shots.length;
 id('sceneLight').textContent=({Day:'Daylight',Gold:'Golden hour',Night:'Evening'})[light];
 id('walkPhoto').textContent=({Sofa:'Sit on the sofa',Six:'Walk with six seats',Dining:'Walk with four seats',Make:'Walk in hobby setup',Activity:'Walk in exercise setup'})[key]||'Walk from here';
}
function openGallery(key){
 shots=allShots[Number(document.body.dataset.layout)];
 show(Math.max(0,shots.findIndex(s=>s[3]===key)));dialog.showModal()
}
id('gallery').onclick=()=>{
 const idx=Number(document.body.dataset.layout),six=id('six').classList.contains('active'),work=id('make').classList.contains('active');
 const keys=[idx&&six?'Six':'Living','Entry','Kitchen',idx?'Island':'Dryer',idx===0?'Study':idx===1?'Office':work?'Make':'Activity','Hall','Bathroom','Bedroom','Closet','WC'];
 openGallery(keys[+id('room').value]||'Living')
};
id('walkPhoto').onclick=()=>{
 dialog.close();
 document.dispatchEvent(new CustomEvent('startwalk',{detail:shots[current].slice(3)}))
};
id('tvView').onclick=()=>openGallery(document.body.dataset.layout==='2'?'Sofa':'TV');
id('prevShot').onclick=()=>show(current-1);id('nextShot').onclick=()=>show(current+1);
id('closePhoto').onclick=()=>dialog.close();
dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(current+(e.key==='ArrowLeft'?-1:1))}});
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})
