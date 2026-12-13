const $=s=>document.querySelector(s),st=$('#stage'),N=SLIDES.length;let cur=-1;
st.innerHTML=SLIDES.map((s,i)=>`<article class="slide" id="s${i}" aria-label="Slide ${i+1}"><div class="kick">${s.k}</div>${i?`<h2>${s.h}</h2>`:`<h1>${s.h}</h1>`}<p class="sub">${s.s}</p>${s.b}</article>`).join('');
$('#list').innerHTML=SLIDES.map((s,i)=>`<li data-i="${i}">${s.n}</li>`).join('');
function go(i){i=Math.max(0,Math.min(N-1,i));if(i===cur)return;const o=$('#s'+cur),n=$('#s'+i);
 if(o){o.classList.remove('on');o.classList.add('out');setTimeout(()=>o.classList.remove('out'),360)}
 n.scrollTop=0;n.classList.add('on');cur=i;location.hash=i+1;
 $('#count').textContent=`${i+1} / ${N}`;$('#bar i').style.width=(i+1)/N*100+'%';
 document.querySelectorAll('#list li').forEach((l,j)=>l.classList.toggle('on',j===i));
 $('#prev').disabled=i===0;$('#next').disabled=i===N-1;mountViewers()}
$('#prev').onclick=()=>go(cur-1);$('#next').onclick=()=>go(cur+1);
$('#menu').onclick=()=>{$('#panel').hidden=!$('#panel').hidden};
$('#list').onclick=e=>{const i=e.target.dataset.i;if(i!=null){go(+i);$('#panel').hidden=true}};
document.addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
 if(e.key==='ArrowRight'||e.key==='PageDown')go(cur+1);else if(e.key==='ArrowLeft'||e.key==='PageUp')go(cur-1);
 else if(e.key==='Escape'){$('#panel').hidden=true;$('#modal').hidden=true}});
let x0=null;st.addEventListener('touchstart',e=>x0=e.touches[0].clientX,{passive:true});
st.addEventListener('touchend',e=>{if(x0==null)return;const d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>70)go(cur+(d<0?1:-1));x0=null});
window.addEventListener('hashchange',()=>go((parseInt(location.hash.slice(1))||1)-1));
// Guestbook
const ent=$('#entries'),msg=$('#msg');
async function load(){try{const r=await fetch('/api/feedback');if(!r.ok)throw 0;const d=await r.json();ent.textContent='';
 if(!d.length){ent.textContent='No entries yet.';return}
 d.forEach(x=>{const e=document.createElement('div');e.className='ent';const b=document.createElement('b');b.textContent=x.name+(x.rating?' · '+'★'.repeat(x.rating):'');
  const p=document.createElement('p');p.style.margin='2px 0';p.textContent=x.message;const s=document.createElement('small');s.textContent=new Date(x.created_at).toLocaleString();e.append(b,p,s);ent.append(e)})}
 catch{ent.textContent='Guestbook is currently unavailable.'}}
$('#fb').onclick=()=>{$('#modal').hidden=false;load()};$('#close').onclick=()=>$('#modal').hidden=true;
$('#form').onsubmit=async e=>{e.preventDefault();const f=e.target;msg.textContent='Posting…';
 try{const r=await fetch('/api/feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(f)))});
  const j=await r.json();if(!r.ok)throw new Error(j.error);f.reset();msg.textContent='Thank you for your feedback!';load()}
 catch(err){msg.textContent=err.message||'Could not post.'}};

// 3D viewers: mounted only while their slide is showing
let V3;const live=new Map();
function mountViewers(){if(document.body.classList.contains('adm'))return;
 document.querySelectorAll('.v3d').forEach(async el=>{const on=el.closest('.slide').id==='s'+cur;
  if(on&&!live.has(el)){live.set(el,null);try{await document.fonts.load('62px HB').catch(()=>{});V3??=await import('./scene.js');if(live.has(el))live.set(el,V3.mountViewer(el,el.dataset.mode==='full'))}catch(e){live.delete(el);el.textContent='3D view needs WebGL.'}}
  else if(!on&&live.has(el)){live.get(el)?.();live.delete(el)}})}
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g)go(+g.dataset.go)});
// Remote control: the laptop follows the phone; ?solo=1 opts out
const Q=new URLSearchParams(location.search),KEY=Q.get('key')||'';
async function admin(){const H={'x-admin-key':KEY};
 const ok=await fetch('/api/admin/check',{headers:H}).then(r=>r.ok).catch(()=>false);
 if(!ok){document.body.classList.remove('adm');boot();return}
 const a=document.createElement('div');a.id='adm';a.innerHTML=`<h2>Presentation control</h2><div id="now"></div><div class="ab"><button id="ap">‹ Prev</button><button id="an">Next ›</button></div><ol>${SLIDES.map((s,i)=>`<li data-i="${i}">${s.n}</li>`).join('')}</ol>`;document.body.append(a);
 let c=0;const show=i=>{c=i;$('#now').textContent=`Slide ${i+1} of ${N}: ${SLIDES[i].n}`;a.querySelectorAll('li').forEach((l,j)=>l.classList.toggle('on',j===i))};
 const set=i=>{i=Math.max(0,Math.min(N-1,i));show(i);fetch('/api/slide',{method:'POST',headers:{...H,'Content-Type':'application/json'},body:JSON.stringify({i})})};
 $('#ap').onclick=()=>set(c-1);$('#an').onclick=()=>set(c+1);a.querySelector('ol').onclick=e=>{if(e.target.dataset.i!=null)set(+e.target.dataset.i)};
 show((await fetch('/api/slide').then(r=>r.json()).catch(()=>({i:0}))).i);
 new EventSource('/api/events').onmessage=e=>show(JSON.parse(e.data).i)}
function boot(){go((parseInt(location.hash.slice(1))||1)-1);
 if(!Q.get('solo')){fetch('/api/slide').then(r=>r.json()).then(d=>d.live&&go(d.i)).catch(()=>{});
  new EventSource('/api/events').onmessage=e=>go(JSON.parse(e.data).i)}}
if(Q.get('adminconsole')==='true'){document.body.classList.add('adm');admin()}else boot();
