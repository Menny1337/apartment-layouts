s=open('original/site.html').read().replace('Study 01','Study 02').replace('01 &nbsp;','02 &nbsp;')
s=s.replace('</header>',"""</header>
<details id="schedule"><summary><span>Interior area</span><strong id="total"></strong></summary>
<table><thead><tr><th>Space</th><th>Spans · m</th><th>m²</th></tr></thead><tbody id="areas"></tbody></table>
<small>Includes fitted storage and interior thresholds. Excludes walls and the front door reveal. Maximum spans are shown for irregular spaces. Totals use unrounded areas.</small></details>""")
s=s.replace('</style>',"""aside{padding:22px 19px 19px;gap:16px;width:292px}details{background:#e8f0ec;border-radius:8px;padding:12px 11px;color:#154e46;font-variant-numeric:tabular-nums}
summary{cursor:pointer;font-weight:500;font-size:13px}summary strong{float:right;font-size:16px;font-weight:600}
table{border-collapse:collapse;width:100%;font-size:12px;margin:12px 0 8px}th{font-size:11px;color:#53736b}td,th{text-align:right;border-bottom:1px solid #cfded6;padding:6px 0}td:first-child,th:first-child{text-align:left}td:nth-child(2){font-size:11px;color:#49655e}td:last-child{font-weight:600}td button{font-size:12px;border:none;border-radius:0;padding:0;background:transparent}td button:hover{text-decoration:underline}tr.focused td{background:#d6e5db}#schedule small{font-size:11.5px;display:block}
.lab b{color:#9a4a24;font-size:10.5px}#roomInfo{font-size:12px;margin-top:8px;line-height:1.4}#roomInfo:empty{display:none}
@media(max-width:750px){aside{width:100%;gap:10px;padding:10px 16px}}
</style>""")
s=s.replace('</select>','</select><div id="roomInfo"></div>').replace('Room names &amp; sizes','Room sizes &amp; areas')
s=s.replace('Estimated geometry','Scale &amp; accuracy').replace('Video reconstruction · metres','Walkthrough model · metres')
open('site.html','w').write(s)
s=open('original/viewer.js').read().replace("model.rooms.map((room,i)=>","model.rooms.map((room,i)=>")
s=s.replace("room[0]+'<i>≈ '","room[0]+'<br><b>≈ '+model.areas[i].toFixed(2)+' m²</b><i>'")
s=s.replace('if(i===5)y=.8;if(i===6)x=3.13;','if(i===5)y=.78;if(i===6)x=3.18;')
s=s.replace('function fit(){',"""const sq=a=>a.toFixed(2)+' m²';
$('total').textContent='≈ '+model.total.toFixed(1)+' m²';
$('areas').innerHTML=model.rooms.map(([n,x,y,w,d],i)=>'<tr><td><button data-i="'+i+'">'+n+'</button></td><td>'+w.toFixed(2)+' × '+d.toFixed(2)+'</td><td>'+model.areas[i].toFixed(2)+'</td></tr>').join('')+'<tr><td colspan="2">Interior thresholds</td><td>'+model.reveals.toFixed(2)+'</td></tr>';
$('areas').querySelectorAll('button').forEach(el=>el.onclick=()=>{focus=+el.dataset.i;$('room').value=String(focus);fit()});
function fit(){
 $('roomInfo').textContent=focus<0?'':model.rooms[focus][3].toFixed(2)+' × '+model.rooms[focus][4].toFixed(2)+' m  ·  ≈ '+sq(model.areas[focus])+'  ·  '+(focus===5?'2.10':'2.60')+' m high';
 Array.from($('areas').rows).forEach((row,i)=>row.classList.toggle('focused',i===focus));
""")
s=s.replace("new Option(q[0],i)","new Option(q[0]+'   ·   '+sq(model.areas[i]),i)")
s=s.replace("mainCeiling:2.6,hallCeiling:2.1","mainCeiling:2.6,hallCeiling:2.1,interiorAreaM2:model.total,thresholdAreaM2:model.reveals,areaBasis:'Inside wall faces, including built-ins and interior thresholds. Excludes walls and entry reveal.',roomAreasM2:Object.fromEntries(model.rooms.map((q,i)=>[q[0],model.areas[i]]))")
s=s.replace('new T.Vector3(.35,.45,-.38)',"new T.Vector3((Math.max(4.68,model.rooms[4][1]+model.rooms[4][3]/2+.20)-model.rooms[0][3]-.20)/2,.45,-(model.rooms[8][2]+model.rooms[8][4]/2+model.rooms[2][2]-1.52)/2)").replace('q?q[3]/2+.22:4.28','q?q[3]/2+.22:p.x+model.rooms[0][3]+.20').replace('q?q[4]/2+.22:6.96','q?q[4]/2+.22:model.rooms[8][2]+model.rooms[8][4]/2+.24+p.z')
s=s.replace("}else if(layer==='Built-ins'&&(z>=1.38","}else if(layer==='Built-ins'&&((name.startsWith('Closet ')&&z>1.2)||z>=1.38")
s=s.replace("['Window returns','Bathroom tile','WC tile']","['Window returns','Room 2 curtain','Bathroom tile','WC tile']")
s=s.replace("name==='Bedroom shelf'&&z>1","name==='Bedroom shelf'&&z>1")
s=s.replace("const obj=new T.Mesh(shape(w,h,d,rad,type),mat(col));","const obj=new T.Mesh(shape(w,h,d,rad,type),mat(col));")
open('viewer.js','w').write(s)

s=s.replace("model.areas[i].toFixed(2)","(model.areas[i]+1e-8).toFixed(2)").replace("sq=a=>a.toFixed(2)","sq=a=>(a+1e-8).toFixed(2)")
open('viewer.js','w').write(s)
s=s.replace("['Window returns','Room 2 curtain'", "['Window returns','Closet supports','Room 2 curtain'")
s=s.replace("new T.Vector3(q[1],.35,-q[2])","new T.Vector3(q[1],mode==='full'?1.30:mode==='plan'?0:.74,-q[2])")
s=s.replace('new T.Vector3(-18,30,8)',"focus===4?new T.Vector3(10,30,-15):focus===8?new T.Vector3(8,32,17):new T.Vector3(-18,30,8)")
s=s.replace("if(layer==='Furniture'", "if(name==='Closet light'&&focus===8)continue;\n  if(layer==='Furniture'")
s=s.replace("if(name==='Closet light'&&focus===8)continue;","if(name==='Closet light'&&focus===8&&!exporting)continue;").replace("function create(full=false)","function create(full=false,exporting=false)").replace("base=create(true)","base=create(true,true)")
s=s.replace('focus=+el.dataset.i;','focus=+el.dataset.i;rebuild();').replace('focus=+$(\'room\').value;fit()','focus=+$(\'room\').value;rebuild();fit()').replace("focus=-1;$('room').value=-1;fit()", "focus=-1;$('room').value=-1;rebuild();fit()")
open('viewer.js','w').write(s)
s=s.replace("mode==='plan'?0:.74","mode==='plan'?0:focus===4?1.18:.74").replace("mode==='full'?2.6:1.48","mode==='full'||focus===4?2.6:1.48")
open('viewer.js','w').write(s)
