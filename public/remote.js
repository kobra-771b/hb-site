(()=>{const P=new URLSearchParams(location.search);if(P.get('solo')||P.get('edit')||!window.EventSource)return;
const here=location.pathname.startsWith('/model')?'model':location.pathname.startsWith('/guestbook')?'guestbook':'slides',
 to=v=>{if(v&&v!==here&&/^(slides|guestbook|model)$/.test(v))location.href=(v==='slides'?'/presentation/overview':'/'+v)+location.search},es=new EventSource('/api/events');
es.onmessage=e=>to(JSON.parse(e.data).v);es.addEventListener('cam',e=>window.HBV&&window.HBV.remote(JSON.parse(e.data)));
if(here==='slides')fetch('/api/slide').then(r=>r.json()).then(d=>d.live&&to(d.v)).catch(()=>{})})();
