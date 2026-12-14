const $=s=>document.querySelector(s),pad=n=>String(n).padStart(2,'0'),parts=[[.12,'sunrise'],[.4,'morning'],[.6,'midday'],[.88,'afternoon'],[1.01,'sunset']];
let V,cur=-1,idle,last='';const HINT='Drag to orbit, scroll to zoom, right-drag to pan. Click a label, a station or a chip to see what it does. Arrow keys step through stations.';
$('#id').textContent=HINT;
const wake=()=>{document.body.classList.remove('chrome-off');clearTimeout(idle);idle=setTimeout(()=>{if(!$('#info').matches(':hover'))document.body.classList.add('chrome-off')},9000)};
['pointermove','pointerdown','keydown','touchstart'].forEach(e=>addEventListener(e,wake,{passive:true}));wake();
try{await document.fonts.load('62px HB').catch(()=>{});const m=await import('/scene.js'),N=m.LABELS.length,chips=$('#chips');
 m.LABELS.forEach((l,i)=>{const b=document.createElement('button');b.className='chip';b.textContent=l[0];b.onclick=()=>V.focus(i);chips.append(b)});
 V=m.mountViewer($('#v'),true,{ui:false,overlay:$('#ovl'),
  onSelect(i,pre){cur=i;$('#info').classList.toggle('hint',i<0);[...chips.children].forEach((c,j)=>c.classList.toggle('on',j===i));if(i<0){$('#it').textContent='';$('#id').textContent=HINT;return}$('#it').textContent=(pre||'')+m.LABELS[i][0];$('#id').textContent=m.LABELS[i][7];$('#info').hidden=false;chips.children[i].scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})},
  onTour(on){$('#tour').textContent=on?'Stop tour':'Start tour'},onFlow(on){$('#flow').textContent='Flow: '+(on?'on':'off')},
  onTime(u,auto){const h=6+12*u,k=pad(Math.floor(h))+':'+pad(Math.floor((h%1)*60));if(k!==last){last=k;$('#clock').textContent=k;$('#part').textContent=parts.find(p=>u<p[0])[1]}
   $('#mode').textContent=auto?'Auto sun':'Manual sun';$('#live').classList.toggle('off',!auto);$('#auto').classList.toggle('on',auto);if(auto)$('#sun').value=u*1000}});
 $('#tour').onclick=()=>V.tour();$('#flow').onclick=()=>V.flow();$('#city').onclick=()=>V.city();$('#cine').onclick=()=>V.cinematic();$('#unfold').onclick=()=>V.unfold();$('#reset').onclick=()=>V.reset();$('#auto').onclick=()=>V.auto(true);$('#sun').oninput=e=>V.setSun(e.target.value/1000);
 addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'&&e.key.startsWith('Arrow'))return;if(e.key==='ArrowRight')V.focus((cur+1)%N);else if(e.key==='ArrowLeft')V.focus((cur<=0?N:cur)-1);else if(e.key==='Escape')V.clear();else if(e.key==='h')document.body.classList.toggle('chrome-off')});window.HBV={remote:c=>{const a=c.a;if(a==='focus')V.focus(c.i);else if(a==='sun')V.setSun(c.u);else if(a==='auto')V.auto(true);else if(a==='tour')V.tour();else if(a==='flow')V.flow();else if(a==='city')V.city();else if(a==='cine')V.cinematic();else if(a==='unfold')V.unfold();else if(a==='reset')V.reset();else V.move(c)}}
}catch(e){$('#v').textContent='The 3D view needs WebGL, which this browser does not provide.'}
