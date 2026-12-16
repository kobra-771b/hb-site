const $=s=>document.querySelector(s),st=$('#stage'),N=SLIDES.length;let cur=-1;
st.innerHTML=SLIDES.map((s,i)=>`<article class="slide" id="s${i}" aria-label="Slide ${i+1}: ${s.n}"><div class="kick">${s.k}</div>${i?`<h2>${s.h}</h2>`:`<h1>${s.h}</h1>`}${s.s?`<p class="sub">${s.s}</p>`:''}${s.g?`<div class="glance">${s.g.map(x=>`<div class="gt"><div class="gv">${x[0]}</div><div class="gl">${x[1]}</div></div>`).join('')}</div>`:''}<div class="sb${s.b.includes('v3d full')?' fill':''}">${s.b}</div>${s.t?`<p class="take">${s.t}</p>`:''}</article>`).join('');
$('#list').innerHTML=SLIDES.map((s,i)=>`<li data-i="${i}">${i+1}. ${s.n}</li>`).join('');
const idx=()=>{const m=location.pathname.match(/\/presentation\/([^/]+)/),i=m?SLIDES.findIndex(s=>s.id===decodeURIComponent(m[1])):-1;return i<0?0:i};
function go(i){i=Math.max(0,Math.min(N-1,i));if(i===cur)return;const o=$('#s'+cur),n=$('#s'+i);
 if(o){o.classList.remove('on');o.classList.add('out');setTimeout(()=>o.classList.remove('out'),360)}
 n.querySelector('.sb').scrollTop=0;n.classList.add('on');
 const u='/presentation/'+SLIDES[i].id;if(location.pathname!==u)history[cur<0?'replaceState':'pushState'](null,'',u+location.search);
 cur=i;document.title=SLIDES[i].n+' · HB-EXPO';{const c=SLIDES[i].c,r=document.documentElement.style;if(c){r.setProperty('--aq',c[0]);r.setProperty('--am',c[1])}}
 $('#count').textContent=`${i+1} / ${N}`;$('#bar i').style.width=(i+1)/N*100+'%';
 document.querySelectorAll('#list li').forEach((l,j)=>l.classList.toggle('on',j===i));
 $('#prev').disabled=i===0;$('#next').disabled=i===N-1;mountViewers()}
$('#prev').onclick=()=>go(cur-1);$('#next').onclick=()=>go(cur+1);
$('#menu').onclick=()=>{$('#panel').hidden=!$('#panel').hidden};
$('#list').onclick=e=>{const l=e.target.closest('li');if(l){go(+l.dataset.i);$('#panel').hidden=true}};
document.addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
 if(e.key==='ArrowRight'||e.key==='PageDown')go(cur+1);else if(e.key==='ArrowLeft'||e.key==='PageUp')go(cur-1);
 else if(e.key==='Escape'){$('#panel').hidden=true;$('#modal').hidden=true}});
let x0=null;st.addEventListener('touchstart',e=>x0=e.touches[0].clientX,{passive:true});
st.addEventListener('touchend',e=>{if(x0==null)return;const d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>70&&!e.target.closest('.v3d'))go(cur+(d<0?1:-1));x0=null});
addEventListener('popstate',()=>go(idx()));
const load=gb($('#form'),$('#entries'),$('#msg'));
$('#fb').onclick=()=>{$('#modal').hidden=false;load()};$('#close').onclick=()=>$('#modal').hidden=true;
// 3D viewers are mounted only while their slide is showing
let V3;const live=new Map();
function mountViewers(){document.querySelectorAll('.v3d').forEach(async el=>{const on=el.closest('.slide').id==='s'+cur;
 if(on&&!live.has(el)){live.set(el,null);try{await document.fonts.load('62px HB').catch(()=>{});V3??=await import('/scene.js');if(live.has(el))live.set(el,V3.mountViewer(el,el.dataset.mode==='full'))}catch(e){live.delete(el);el.textContent='3D view needs WebGL.'}}
 else if(!on&&live.has(el)){live.get(el)?.();live.delete(el)}})}
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g)go(+g.dataset.go)});
// Remote control: this display follows the phone console. Add ?solo=1 to opt out.
go(idx());
if(!new URLSearchParams(location.search).get('solo')){
 fetch('/api/slide').then(r=>r.json()).then(d=>d.live&&go(d.i)).catch(()=>{});
 new EventSource('/api/events').onmessage=e=>go(JSON.parse(e.data).i)}
