const express=require('express'),{Pool}=require('pg'),path=require('path');
const app=express(),seen=new Map();
const pool=process.env.DATABASE_URL?new Pool({connectionString:process.env.DATABASE_URL,ssl:{rejectUnauthorized:false},max:3}):null;
app.set('trust proxy',1);app.use(express.json({limit:'300kb'}));
app.use(express.static(path.join(__dirname,'public'),{index:false}));
const page=f=>(q,r)=>r.sendFile(path.join(__dirname,'pages',f));
app.get('/',(q,r,n)=>q.query.adminconsole==='true'?page('admin.html')(q,r,n):page('landing.html')(q,r,n));
app.get('/admin',page('admin.html'));app.get('/guestbook',page('guestbook.html'));
app.get('/model',page('model.html'));app.get('/presentation/3d-model',(q,r)=>r.redirect(301,'/model'));
app.get('/presentation',(q,r)=>r.redirect('/presentation/overview'));app.get('/presentation/:slug',page('presentation.html'));
// Table is created on first start; RLS on so the public Supabase REST API cannot touch it.
const init=pool?pool.query(`create table if not exists feedback(id bigserial primary key,name text not null,message text not null,rating int,created_at timestamptz default now());alter table feedback enable row level security;`).catch(e=>console.error('db init:',e.message)):null;
app.get('/api/feedback',async(q,r)=>{
  if(!pool)return r.json([]);
  try{await init;r.json((await pool.query('select id,name,message,rating,created_at from feedback order by id desc limit 50')).rows)}
  catch(e){r.status(500).json({error:'Guestbook unavailable'})}
});
app.post('/api/feedback',async(q,r)=>{
  const n=String(q.body.name||'').trim().slice(0,60),m=String(q.body.message||'').trim().slice(0,500),g=parseInt(q.body.rating);
  if(n.length<2)return r.status(400).json({error:'Please enter your name'});
  if(!(g>=1&&g<=5))return r.status(400).json({error:'Please choose a rating from 1 to 5'});
  if(m.length<2)return r.status(400).json({error:'Please write a message'});
  if(!pool)return r.status(503).json({error:'Guestbook not configured'});
  if(Date.now()-(seen.get(q.ip)||0)<15000)return r.status(429).json({error:'Please wait a few seconds'});
  seen.set(q.ip,Date.now());
  try{await init;await pool.query('insert into feedback(name,message,rating) values($1,$2,$3)',[n,m,g]);r.json({ok:true})}
  catch(e){r.status(500).json({error:'Could not save'})}
});
// Remote control: the phone (admin) sets the slide, displays follow over server-sent events
const KEY=process.env.ADMIN_KEY||'920',subs=new Set();let state={i:0,at:0,v:'slides'};
const sendAll=()=>subs.forEach(r=>r.write(`data: ${JSON.stringify({i:state.i,v:state.v})}\n\n`));
app.get('/api/slide',(q,r)=>r.json({i:state.i,v:state.v,live:Date.now()-state.at<7200000}));
app.get('/api/events',(q,r)=>{r.set({'Content-Type':'text/event-stream','Cache-Control':'no-cache',Connection:'keep-alive','X-Accel-Buffering':'no'});r.flushHeaders();subs.add(r);
 const t=setInterval(()=>r.write(':\n\n'),20000);q.on('close',()=>{clearInterval(t);subs.delete(r)})});
app.get('/api/admin/check',(q,r)=>r.sendStatus(q.get('x-admin-key')===KEY?204:401));
app.post('/api/slide',(q,r)=>{if(q.get('x-admin-key')!==KEY)return r.sendStatus(401);const i=q.body.i==null?state.i:parseInt(q.body.i),v=['slides','guestbook','model'].includes(q.body.v)?q.body.v:state.v;
 if(!(i>=0&&i<100))return r.sendStatus(400);state={i,at:Date.now(),v};sendAll();r.json({i,v})});
// Remote camera: admin sends orbit/zoom/focus/etc, the 3D display obeys
app.post('/api/cam',(q,r)=>{if(q.get('x-admin-key')!==KEY)return r.sendStatus(401);const b=q.body||{},n=(x,m)=>Math.max(-m,Math.min(m,Number(x)||0)),c={a:String(b.a||'').slice(0,12),da:n(b.da,1),dp:n(b.dp,1),k:Math.max(.5,Math.min(2,Number(b.k)||1)),i:parseInt(b.i)||0,u:Math.max(0,Math.min(1,Number(b.u)||0))};
 subs.forEach(s=>s.write('event: cam\ndata: '+JSON.stringify(c)+'\n\n'));r.sendStatus(204)});
// Site config: one JSON document (text, theme, hidden parts, viewer, stations), kept in Postgres or data/config.json
const fs=require('fs'),CF=path.join(__dirname,'data','config.json');let CFG={};try{CFG=JSON.parse(fs.readFileSync(CF,'utf8'))}catch{}
if(pool)init.then(()=>pool.query('create table if not exists site_config(id int primary key,data jsonb not null);alter table site_config enable row level security')).then(()=>pool.query('select data from site_config where id=1')).then(r=>{if(r.rows[0])CFG=r.rows[0].data}).catch(e=>console.error('config load:',e.message));
const adm=(q,r,n)=>q.get('x-admin-key')===KEY?n():r.sendStatus(401);
app.get('/api/config',(q,r)=>r.json(CFG));
app.get('/api/config.js',(q,r)=>r.type('js').set('Cache-Control','no-store').send('window.CFG='+JSON.stringify(CFG).replace(/</g,'\\u003c')+';'));
app.put('/api/config',adm,async(q,r)=>{const d=q.body;if(!d||typeof d!=='object'||Array.isArray(d))return r.sendStatus(400);
 try{if(pool){await init;await pool.query('insert into site_config(id,data) values(1,$1) on conflict(id) do update set data=$1',[d])}else{fs.mkdirSync(path.dirname(CF),{recursive:true});fs.writeFileSync(CF,JSON.stringify(d))}}
 catch(e){return r.status(500).json({error:'Could not save'})}
 CFG=d;subs.forEach(s=>s.write('event: config\ndata: {}\n\n'));r.json({ok:true})});
app.delete('/api/feedback/:id',adm,async(q,r)=>{if(!pool)return r.sendStatus(503);try{await pool.query('delete from feedback where id=$1',[parseInt(q.params.id)||0]);r.json({ok:true})}catch{r.sendStatus(500)}});
app.listen(process.env.PORT||3000,()=>console.log('HB-EXPO running'));
