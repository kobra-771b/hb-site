(async()=>{const $=s=>document.querySelector(s),N=SLIDES.length,K=new URLSearchParams(location.search).get('key')||'',H={'x-admin-key':K},a=$('#adm');
 const ok=await fetch('/api/admin/check',{headers:H}).then(r=>r.ok).catch(()=>false);
 if(!ok){$('#now').innerHTML='That key was not accepted. <a href="/">Back to the site</a>';return}
 a.innerHTML=`<h2>Presentation control</h2><div id="now"></div><div class="ab"><button id="ap">‹ Prev</button><button id="an">Next ›</button></div><ol>${SLIDES.map((s,i)=>`<li data-i="${i}">${i+1}. ${s.n}</li>`).join('')}</ol>`;
 let c=0;const show=i=>{c=i;$('#now').textContent=`Slide ${i+1} of ${N}: ${SLIDES[i].n}`;a.querySelectorAll('li').forEach((l,j)=>l.classList.toggle('on',j===i))};
 const set=i=>{i=Math.max(0,Math.min(N-1,i));show(i);fetch('/api/slide',{method:'POST',headers:{...H,'Content-Type':'application/json'},body:JSON.stringify({i})})};
 $('#ap').onclick=()=>set(c-1);$('#an').onclick=()=>set(c+1);a.querySelector('ol').onclick=e=>{const l=e.target.closest('li');if(l)set(+l.dataset.i)};
 show((await fetch('/api/slide').then(r=>r.json()).catch(()=>({i:0}))).i);
 new EventSource('/api/events').onmessage=e=>show(JSON.parse(e.data).i)})();
