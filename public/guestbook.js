function gb(f,ent,msg){
 async function load(){try{const r=await fetch('/api/feedback');if(!r.ok)throw 0;const d=await r.json();ent.textContent='';
  if(!d.length){ent.textContent='No entries yet. Be the first to write one.';return}
  d.forEach(x=>{const e=document.createElement('div');e.className='ent';const b=document.createElement('div');b.textContent=x.name+(x.rating?' · '+x.rating+'/5':'');
   const p=document.createElement('p');p.style.margin='2px 0';p.textContent=x.message;const s=document.createElement('small');s.textContent=new Date(x.created_at).toLocaleString();e.append(b,p,s);ent.append(e)})}
  catch{ent.textContent='The guestbook is unavailable right now.'}}
 f.onsubmit=async e=>{e.preventDefault();msg.textContent='Posting…';
  try{const r=await fetch('/api/feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(f)))});
   const j=await r.json();if(!r.ok)throw new Error(j.error);f.reset();msg.textContent='Thank you for your feedback.';load()}
  catch(err){msg.textContent=err.message||'Could not post.'}};
 return load}
