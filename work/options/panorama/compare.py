from pathlib import Path
import base64,json
here=Path(__file__).parent
shots=json.loads((here/'pairs.json').read_text())
data=[]
for i,(name,light,*v) in enumerate(shots):
 url='https://menny1337.github.io/apartment-layouts/?v=0bbddfb&layout=original&light='+light+'&view='+','.join(map(str,v))+('&window=24,82' if name=='Curtains' else '&window=100,82')+'#walk'
 data.append([name,url]+['data:image/jpeg;base64,'+base64.b64encode((here/f'pair-{side}-{i}.jpg').read_bytes()).decode() for side in (0,1)])
page="""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Apartment · Walk comparison</title>
<style>
*{box-sizing:border-box}
body{background:#f5f3eb;color:#24362e;font:16px system-ui;margin:0}
main{width:min(94%,1250px,calc(147vh - 270px));margin:auto;padding:24px 0}
header,nav,footer{display:flex;align-items:center;gap:10px;justify-content:space-between}
h1{font:400 clamp(26px,4vw,43px) Georgia;margin:4px 0 10px;letter-spacing:-.04em}
small{font:600 11px system-ui;letter-spacing:.17em;text-transform:uppercase}
a,button{cursor:pointer;font:600 14px system-ui;border:0;border-radius:10px;padding:11px 15px;text-decoration:none;background:transparent;color:inherit}
a,button[aria-pressed=true]{background:#253e33;color:white}
button:hover:not([aria-pressed=true]){background:#e3dfd2}
nav{justify-content:start;margin:6px 0 14px;gap:3px;flex-wrap:wrap}
figure{position:relative;margin:0;aspect-ratio:14/9;overflow:hidden;border-radius:15px;background:#c5bfb1;--cut:42%}
img,input{width:100%;height:100%;position:absolute;inset:0;margin:0}
#old{clip-path:inset(0 calc(100% - var(--cut)) 0 0)}
b{position:absolute;top:15px;padding:6px 12px;background:#16231ccd;color:white;font-size:13px;border-radius:6px}
#bar{position:absolute;inset:0 auto 0 var(--cut);width:2px;background:white;box-shadow:0 0 7px #0004}
#bar:after{content:'‹  ›';white-space:pre;position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:white;border-radius:50%;width:43px;line-height:43px;text-align:center;font-size:22px;box-shadow:0 2px 15px #0003}
input{opacity:0;cursor:ew-resize;touch-action:pan-y}
figure:focus-within{outline:3px solid #b69259;outline-offset:3px}
footer{margin-top:12px;font-size:14px;color:#62665f}footer button{border:1px solid #aaa79e}
@media(max-width:760px),(max-height:550px){main{width:94%;padding:15px 0}nav{display:grid;grid-template-columns:repeat(3,1fr)}button{padding:10px 4px}a{font-size:13px;padding:12px;white-space:nowrap}small{font-size:10px}b{font-size:11px;padding:5px 9px}footer{font-size:13px}footer button{min-width:68px}}
</style>
<main><header><div><small>Original apartment</small><h1>Before &amp; after</h1></div><a target="_blank" rel="noopener" id="go">Open in Walk ↗</a></header>
<nav aria-label="Views"></nav>
<figure><img id="now" alt=""><img id="old" alt=""><b style="left:14px">Before</b><b style="right:14px">After</b><div id="bar"></div><input aria-label="Reveal earlier view" type="range" min="0" max="100" value="42"></figure>
<footer><span>Drag the divider or use the arrow keys to compare.</span><button id="reset">Center</button></footer></main>
<script>
const shots=DATA,nav=document.querySelector('nav'),slider=document.querySelector('input'),fig=document.querySelector('figure');
function select(i){
 const [name,url,left,right]=shots[i];
 document.querySelector('#old').src=left;document.querySelector('#now').src=right;
 document.querySelector('#go').href=url;fig.setAttribute('aria-label',name);
 [...nav.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
}
shots.forEach(([name],i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>select(i);nav.appendChild(b)});
slider.oninput=()=>fig.style.setProperty('--cut',slider.value+'%');
document.querySelector('#reset').onclick=()=>{slider.value=50;slider.oninput()};
select(0)
</script></html>"""
Path('../../outputs/Window-Comparison.html').write_text(page.replace('DATA',json.dumps(data)))
