(async()=>{const $=s=>document.querySelector(s),N=SLIDES.length,K=new URLSearchParams(location.search).get('key')||sessionStorage.getItem('hbk')||'',H={'x-admin-key':K,'Content-Type':'application/json'},a=$('#adm');
 const ok=await fetch('/api/admin/check',{headers:H}).then(r=>r.ok).catch(()=>false);
 if(!ok){$('#now').innerHTML='That key was not accepted. <a href="/">Back to the site</a>';return}
 sessionStorage.setItem('hbk',K);a.classList.add('wide');
 a.innerHTML=`<h2>Site control</h2><div id="now"></div><div class="ab"><button id="ap">‹ Prev</button><button id="an">Next ›</button></div><ol>${SLIDES.map((s,i)=>`<li data-i="${i}">${i+1}. ${s.n}</li>`).join('')}</ol>`;
 let c=0;const show=i=>{c=i;$('#now').textContent=`Slide ${i+1} of ${N}: ${SLIDES[i].n}`;a.querySelectorAll('li').forEach((l,j)=>l.classList.toggle('on',j===i))};
 const set=i=>{i=Math.max(0,Math.min(N-1,i));show(i);fetch('/api/slide',{method:'POST',headers:H,body:JSON.stringify({i})})};
 $('#ap').onclick=()=>set(c-1);$('#an').onclick=()=>set(c+1);a.querySelector('ol').onclick=e=>{const l=e.target.closest('li');if(l)set(+l.dataset.i)};
 show((await fetch('/api/slide').then(r=>r.json()).catch(()=>({i:0}))).i);new EventSource('/api/events').onmessage=e=>show(JSON.parse(e.data).i);
 // ---- everything else: stored in one config document ----
 const C=window.CFG;['viewer','theme','text'].forEach(k=>C[k]??={});C.hide??=[];C.labels??=[];
 const E=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'),{LABELS}=await import('/scene.js'),fb=await fetch('/api/feedback').then(r=>r.json()).catch(()=>[]),
 NUM=[['exposure','Exposure',1,.3,2,.05],['fog','Fog density',1,0,3,.1],['startSun','Start time of day (0 to 1)',.03,0,1,.01],['sunSecs','Seconds per sun cycle',50,10,300,5],['unfoldSecs','City unfold seconds',7,2,30,1],['cineSecs','Cinematic flythrough seconds',34,10,120,2]],
 CHK=[['autoSun','Sun moves automatically'],['unfold','Unfold the city when the model loads']],
 HIDE=[['#hero3d','Home: 3D preview'],['.tiles','Home: key figures'],['#steps','Home: how it works'],['#idx','Home: presentation index'],['.teamc','Home: team'],['.credit','Credit line'],['#fb','Presentation: feedback button'],['.glance','Slides: figure tiles'],['.take','Slides: takeaway line'],['.dock .tl','Model: time slider'],['#chips','Model: station chips'],['.read','Model: clock']],
 DEF={'--aq':'#5ee0c0','--sky':'#6db7ff','--am':'#f4b94a','--ink':'#e9f2f8','--mute':'#9db5c8'},TH=[['--aq','Accent'],['--sky','Sky blue'],['--am','Highlight'],['--ink','Text'],['--mute','Muted text']];
 a.insertAdjacentHTML('beforeend',`<div id="sv"><button id="save" class="pill pri">Save all changes</button><span id="sm"></span></div>
<details open><summary>Reword text on the site</summary><p>Open a page in edit mode, click any text, type the new wording, then press Save on the bar at the bottom.</p><div class="lk">${[['/','Home'],['/presentation/overview','Presentation'],['/model','3D model'],['/guestbook','Guestbook']].map(([u,t])=>`<a class="pill" href="${u}?edit=1">${t}</a>`).join('')}</div><div id="tx"></div></details>
<details><summary>3D model and city</summary>${NUM.map(([k,t,d,lo,hi,s])=>`<label>${t}<input type="number" data-v="${k}" value="${C.viewer[k]??d}" min="${lo}" max="${hi}" step="${s}"></label>`).join('')}${CHK.map(([k,t])=>`<label class="ck"><input type="checkbox" data-c="${k}" ${C.viewer[k]===false?'':'checked'}>${t}</label>`).join('')}</details>
<details><summary>Stations</summary>${LABELS.map((l,i)=>`<label>${E(l[0])}<input data-t="${i}" value="${E(l[0])}"><textarea data-d="${i}" rows="3">${E(l[7])}</textarea></label>`).join('')}</details>
<details><summary>Colours</summary>${TH.map(([k,t])=>`<label class="ck"><input type="color" data-th="${k}" value="${C.theme[k]||DEF[k]}">${t}</label>`).join('')}</details>
<details><summary>Show or hide parts</summary>${HIDE.map(([s,t])=>`<label class="ck"><input type="checkbox" data-h="${E(s)}" ${C.hide.includes(s)?'':'checked'}>${t}</label>`).join('')}</details>
<details><summary>Guestbook entries</summary><div id="gb"></div></details>
<details><summary>All settings as JSON</summary><textarea id="raw" rows="12"></textarea><button id="jb" class="pill">Save this JSON</button></details>`);
 const tx=()=>{$('#tx').innerHTML=Object.entries(C.text).map(([o,n],j)=>`<div class="tr"><small>${E(o)}</small><b>${E(n)}</b><button class="pill" data-x="${j}">Remove</button></div>`).join('')||'<p>No wording changed yet.</p>'},
 gl=()=>{$('#gb').innerHTML=fb.map(x=>`<div class="tr"><small>${E(x.name)} · ${x.rating||'-'}/5</small><b>${E(x.message)}</b><button class="pill" data-g="${x.id}">Delete</button></div>`).join('')||'<p>No entries yet.</p>'},
 raw=()=>$('#raw').value=JSON.stringify(C,null,1),
 collect=()=>{document.querySelectorAll('[data-v]').forEach(i=>{if(i.value!=='')C.viewer[i.dataset.v]=+i.value});document.querySelectorAll('[data-c]').forEach(i=>C.viewer[i.dataset.c]=i.checked);
  C.labels=LABELS.map((l,i)=>({t:$(`[data-t="${i}"]`).value,d:$(`[data-d="${i}"]`).value}));
  document.querySelectorAll('[data-th]').forEach(i=>{i.value===DEF[i.dataset.th]?delete C.theme[i.dataset.th]:C.theme[i.dataset.th]=i.value});
  C.hide=[...document.querySelectorAll('[data-h]')].filter(i=>!i.checked).map(i=>i.dataset.h)},
 put=async d=>{$('#sm').textContent='Saving…';const r=await fetch('/api/config',{method:'PUT',headers:H,body:JSON.stringify(d)}).catch(()=>({ok:false}));$('#sm').textContent=r.ok?'Saved. Open pages update by themselves.':'Could not save. Check the connection and try again.';return r.ok};
 tx();gl();raw();
 $('#save').onclick=async()=>{collect();if(await put(C))raw()};
 $('#jb').onclick=async()=>{try{const d=JSON.parse($('#raw').value);if(await put(d))location.reload()}catch{$('#sm').textContent='That JSON is not valid.'}};
 $('#tx').onclick=e=>{const j=e.target.dataset.x;if(j==null)return;delete C.text[Object.keys(C.text)[j]];tx();raw()};
 $('#gb').onclick=async e=>{const id=e.target.dataset.g;if(!id)return;if((await fetch('/api/feedback/'+id,{method:'DELETE',headers:H})).ok){fb.splice(fb.findIndex(x=>x.id==id),1);gl()}}})();
