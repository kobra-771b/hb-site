(()=>{const C=window.CFG||(window.CFG={}),K=sessionStorage.getItem('hbk'),P=new URLSearchParams(location.search),ED=K&&P.get('edit'),T=C.text||(C.text={});
const st=t=>document.head.append(Object.assign(document.createElement('style'),{textContent:t})),th=Object.entries(C.theme||{});
th.length&&st(':root{'+th.map(([k,v])=>k+':'+v).join(';')+'}');(C.hide||[]).length&&st(C.hide.join(',')+'{display:none!important}');
// every piece of text on every page can be reworded: T maps the original wording to the new one
const apply=r=>{const w=document.createTreeWalker(r,4);let n;while(n=w.nextNode()){if(/SCRIPT|STYLE|TEXTAREA/.test(n.parentNode.nodeName))continue;const o=n.__o??n.nodeValue,k=o.trim();if(k&&T[k]!=null&&T[k]!==k){n.__o=o;n.nodeValue=o.replace(k,T[k])}}};
const run=()=>{apply(document.body);new MutationObserver(m=>m.forEach(x=>x.addedNodes.forEach(n=>apply(n.nodeType===3?n.parentNode:n)))).observe(document.body,{childList:true,subtree:true})};
document.readyState==='loading'?addEventListener('DOMContentLoaded',run):run();
if(!ED&&location.pathname!=='/admin'&&P.get('adminconsole')!=='true'&&window.EventSource)new EventSource('/api/events').addEventListener('config',()=>location.reload());
if(ED)addEventListener('DOMContentLoaded',()=>{const b=document.createElement('div');b.style.cssText='position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:99;display:flex;gap:10px;align-items:center;padding:8px 14px;border-radius:999px;background:#04281f;color:#fff;border:1px solid #5ee0c0;font:14px system-ui';
 b.innerHTML='<span>Editing: click any text</span><button id="es">Save</button><button id="ex">Exit</button>';document.body.append(b);
 const pt=e=>{const r=document.caretRangeFromPoint?.(e.clientX,e.clientY);if(r)return r.startContainer;const p=document.caretPositionFromPoint?.(e.clientX,e.clientY);return p&&p.offsetNode};
 addEventListener('click',e=>{if(b.contains(e.target))return;e.preventDefault();e.stopPropagation();const n=pt(e);if(!n||n.nodeType!==3||!n.nodeValue.trim())return;const o=n.__o??n.nodeValue,k=o.trim(),v=prompt('New text',n.nodeValue.trim());if(v==null)return;v===k?delete T[k]:T[k]=v;n.__o=o;n.nodeValue=o.replace(k,v)},true);
 b.querySelector('#es').onclick=()=>fetch('/api/config',{method:'PUT',headers:{'x-admin-key':K,'Content-Type':'application/json'},body:JSON.stringify(C)}).then(r=>b.firstChild.textContent=r.ok?'Saved':'Could not save');
 b.querySelector('#ex').onclick=()=>location.href=location.pathname})})();
