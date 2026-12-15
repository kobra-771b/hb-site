import*as THREE from 'three';import{OrbitControls}from 'three/addons/controls/OrbitControls.js';import{EffectComposer}from 'three/addons/postprocessing/EffectComposer.js';import{RenderPass}from 'three/addons/postprocessing/RenderPass.js';import{UnrealBloomPass}from 'three/addons/postprocessing/UnrealBloomPass.js';import{OutputPass}from 'three/addons/postprocessing/OutputPass.js';import{RoundedBoxGeometry}from 'three/addons/geometries/RoundedBoxGeometry.js';
const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.72,metalness:0,...o}),MC={},MA=c=>MC[c]||(MC[c]=M(c));
const add=(g,geo,c,x,y,z,o)=>{const m=new THREE.Mesh(geo,c.isMaterial?c:o?M(c,o):MA(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m};
const RB={},rb=(w,h,d)=>{const k=[w,h,d].map(v=>v.toFixed(3)).join();return RB[k]||(RB[k]=new RoundedBoxGeometry(w,h,d,2,Math.min(.035,Math.min(w,h,d)*.4)))},PC={},PA=c=>PC[c]||(PC[c]=new THREE.MeshPhysicalMaterial({color:c,roughness:.32,metalness:.5,clearcoat:1,clearcoatRoughness:.05}));
const bx=(g,w,h,d,c,x,y,z,o)=>add(g,rb(w,h,d),c,x,y+h/2,z,o);
const cy=(g,r,h,c,x,y,z,o,r2=r)=>add(g,new THREE.CylinderGeometry(r2,r,h,40),c,x,y+h/2,z,o);
const sp=(g,r,c,x,y,z,o)=>add(g,new THREE.SphereGeometry(r,32,20),c,x,y,z,o);
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const tex=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=16;return t};
const plate=(t,bg,fg,s=44)=>tex(256,96,(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';x.font=`${s}px HB,system-ui,sans-serif`;x.fillText(t,w/2,h/2+2)});
const rcy=fg=>tex(128,128,x=>{x.strokeStyle=x.fillStyle=fg;x.lineWidth=12;x.lineCap='round';for(let i=0;i<3;i++){const a=i*2.094-1.57,e=a+1.7,px=64+38*Math.cos(e),py=64+38*Math.sin(e);x.beginPath();x.arc(64,64,38,a+.25,e);x.stroke();x.beginPath();x.moveTo(px+18*Math.cos(e+1.57),py+18*Math.sin(e+1.57));x.lineTo(px+12*Math.cos(e),py+12*Math.sin(e));x.lineTo(px-12*Math.cos(e),py-12*Math.sin(e));x.fill()}});
const face=(g,w,h,map,x,y,z)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map,transparent:true,toneMapped:false}));p.position.set(x,y,z);g.add(p);return p};
const lerpC=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),t);
const BM=new THREE.MeshBasicMaterial({map:tex(128,128,(x,w)=>{const r=x.createRadialGradient(64,64,6,64,64,64);r.addColorStop(0,'rgba(0,0,0,.55)');r.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=r;x.fillRect(0,0,w,w)}),transparent:true,depthWrite:false,toneMapped:false});
const soft=(g,w,d,x,z)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(w,d),BM);p.rotation.x=-Math.PI/2;p.position.set(x,.025,z);p.renderOrder=1;g.add(p)};
const WG=M(0x8fd0f7,{emissive:0x1c5a8c,emissiveIntensity:.55,roughness:.05,metalness:.7}),GL=c=>M(c,{transparent:true,opacity:.32,roughness:.08,metalness:.1}),BR=M(0x9a5a34),STEEL=M(0xb9c2cc,{metalness:.6,roughness:.35}),COP=M(0xb87333,{metalness:.65,roughness:.3});
const wins=(g,cx,y0,fz,w,h,cols,rows)=>{const pw=Math.min(.3,w/cols*.55),ph=Math.min(.36,h/rows*.55);for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)bx(g,pw,ph,.04,WG,cx-w/2+(i+.5)*w/cols,y0+(j+.5)*h/rows-ph/2,fz)};
const bld=(g,w,h,d,c,x,z,cols,rows)=>{soft(g,w+1.1,d+1.1,x,z);bx(g,w,h,d,c,x,0,z);bx(g,w+.05,.28,d+.05,0x4a4f5a,x,0,z);bx(g,w+.12,.12,d+.12,0x4a4f5a,x,h,z);bx(g,w*.3,.18,d*.3,0x8a929c,x+w*.18,h+.12,z-d*.15);wins(g,x,.45,z+d/2+.02,w*.8,h-.8,cols,rows);const q=new THREE.Group();q.position.set(x,0,z);q.rotation.y=Math.PI/2;g.add(q);wins(q,0,.45,w/2+.02,d*.8,h-.8,Math.max(1,Math.round(cols*d/w)),rows)};
const car=c0=>{const c=PA(c0),k=new THREE.Group();bx(k,.95,.2,.5,c,0,.08,0);bx(k,.5,.2,.44,c,-.05,.28,0);bx(k,.52,.09,.46,0x1a2a3a,-.05,.33,0);[[.3,.25],[.3,-.25],[-.3,.25],[-.3,-.25]].forEach(([x,z])=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.08,14),MA(0x15171c));w.rotation.x=Math.PI/2;w.position.set(x,.11,z);k.add(w)});return k};
// [text, anchor xyz, label offset xyz, description]
export const LABELS=[
['City',-6.4,3.1,-3.3,-3,1.6,0,'Households and businesses generate mixed waste. Source segregation decides how much plastic can be recovered.'],
['Segregation',-6.1,.95,.9,-3.6,.5,.8,'Green, blue and red bins keep recyclables in recycling. Only what recyclers reject moves on.'],
['Plastic Collection',-1.9,2,-3.5,-1.8,3.6,0,'Sorting and baling: PE, PP and PS are accepted; PVC and PET are rejected back to mechanical recycling.'],
['Landfill',-1.05,.5,-.2,-2.2,-.4,5.4,"Today's default is dumping, as at Deonar. Landfills risk fires and leach pollutants."],
['Heat & Energy',2.9,2.1,-.5,-.8,3.7,-1.6,'Pyrolysis gas can be burnt to self-heat the reactor; cleaned surplus can supply a community kitchen.'],
['Pyrolysis Plant',4.1,1.8,-3,1.4,4,0,'A sealed, externally heated reactor cracks plastic at 350–500°C without oxygen.'],
['Shredder',4.1,.8,-1.9,5,1.5,0,'Size reduction: small flakes heat evenly and feed reliably, improving yield.'],
['Condenser',6.4,.5,-3.4,3.4,4,0,'Hot vapours condense into pyrolysis oil and wax, while the lightest gases carry on as fuel gas.'],
['Byproducts',5.3,.55,-.8,4.2,.6,-.4,'Three product streams: pyrolysis oil, pyrolysis gas and char. The products add up to the feed.'],
['Refined Fuel',6.95,.9,-.1,3,-1.5,3,'Distillation and hydrotreating turn raw pyrolysis oil into diesel-range fuel.'],
['Shredded Plastic Flakes',2.9,.2,.5,1,-.4,4.8,'Shredded flakes are the clean, even feed that goes into the reactor.']];
export const TOUR=['City','Landfill','Segregation','Plastic Collection','Shredder','Shredded Plastic Flakes','Pyrolysis Plant','Heat & Energy','Condenser','Byproducts','Refined Fuel'].map(n=>LABELS.findIndex(l=>l[0]===n));
(window.CFG?.labels||[]).forEach((o,i)=>{if(o&&LABELS[i]){if(o.t)LABELS[i][0]=o.t;if(o.d)LABELS[i][7]=o.d}});
export function buildModel(){seed=7;const m=new THREE.Group(),A=[];soft(m,4.8,3.6,4.1,-3);soft(m,5,3.6,-1.05,-.2);soft(m,3.8,2.8,-1.9,-3.5);
bx(m,.2,2.6,.2,0x59636e,-2.3,0,-5.6);bx(m,.2,2.6,.2,0x59636e,2.3,0,-5.6);bx(m,5.4,1.5,.12,0xffffff,0,2.5,-5.6);
const sg=tex(640,160,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#0b2a55';x.textAlign='center';x.font='62px HB,system-ui,sans-serif';x.fillText('Plastic to Progress',320,86);x.font='34px HB,system-ui,sans-serif';x.fillText('Reduce   Recycle   Reuse',320,134)});face(m,5,1.25,sg,0,3.2,-5.53);
// city
bld(m,1.2,3,1.2,0xf2d34b,-6.4,-3.3,2,5);bld(m,1.1,2.2,1,0xe0663f,-5.1,-3.5,2,3);bld(m,.8,1,.8,0x6ec6e8,-4.9,-2.7,1,2);
const ck=tex(64,64,x=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?'#f3d46a':'#a0522d';x.fillRect(i*16,j*16,16,16)}});bx(m,1,.5,.9,M(0xffffff,{map:ck}),-5.8,0,-2.5);
bld(m,2.4,1.1,1.2,0xf1f4f7,-4.2,-1.6,4,1);bx(m,2.6,.3,1.4,0x4aa8d8,-4.2,1.1,-1.6);bx(m,1.1,.4,.06,0xffffff,-4.2,1.25,-1);face(m,1.04,.38,plate('SCHOOL','#f1f4f7','#0b2a55',46),-4.2,1.45,-.96);bx(m,.3,.6,.04,0x5b3a29,-4.2,0,-.98);
bld(m,1.7,1.1,1.2,0xf3d46a,-6.3,-1.2,2,1);bx(m,.3,.6,.04,0x5b3a29,-6.3,0,-.58);for(let i=0;i<6;i++)bx(m,.32,.1,.8,i%2?0xffffff:0xf08a4b,-7.05+i*.3,1.1,-.62);
[[-6.9,0xc23a3a,'WASTE'],[-6.1,0x23346b,'DRY'],[-5.3,0x2f7a4a,'WET']].forEach(([x,c,t])=>{cy(m,.45,.9,c,x,0,.9);cy(m,.48,.08,0x20252f,x,.9,.9);face(m,.62,.23,plate(t,'rgba(255,255,255,0)','#fff',50),x,.45,1.36)});
// plastic collection
for(let i=0;i<11;i++){const p=bx(m,.3,.04,1.6,0x2b2f38,-3.3+i*.27,0,-3.5);p.position.y=1.95;p.rotation.z=i%2?.45:-.45}[[-3.3,-4.2],[-.5,-4.2],[-3.3,-2.8],[-.5,-2.8]].forEach(([x,z])=>bx(m,.1,1.9,.1,0x2b2f38,x,0,z));
[[-2.6,0xe0743a],[-1.9,0x3f8fd8],[-1.2,0x3a9a55]].forEach(([x,c])=>{bx(m,.55,.8,.5,c,x,0,-3.5);bx(m,.6,.07,.55,0x20252f,x,.8,-3.5);face(m,.32,.32,rcy('#fff'),x,.42,-3.24)});
bx(m,.9,1.3,.9,0xd2552f,.3,0,-3.4);face(m,.5,.5,rcy('#fff'),.3,.75,-2.94);cy(m,.17,2.6,0x15181d,-.1,0,-4.2);cy(m,.17,2.2,0x15181d,.4,0,-4.3);
// landfill with debris
bx(m,3.9,.35,2.6,0x8a4f2b,-1.05,0,-.2);bx(m,3.5,.06,2.2,0x6b4a2b,-1.05,.3,-.2);
const pal=[0x3f8fd8,0xe8e8e8,0xe0743a,0xc23a3a,0x3a9a55,0x9aa5b1,0xd9c27a];
for(let i=0;i<80;i++){const x=-2.7+rnd()*3.3,z=-1.2+rnd()*2,k=1-Math.min(1,Math.hypot((x+1.05)/1.7,(z+.2)/1.1)),s=.14+rnd()*.26,b=bx(m,s,s*.5,s*.8,pal[i%7],x,.34+k*.32+rnd()*.06,z);b.rotation.set(rnd()*.6,rnd()*3,rnd()*.6)}
// pyrolysis plant: walls with a window onto the shredder
const cx=4.1,cz=-3,fz=cz+1.05;
bx(m,3.4,.4,.12,BR,cx,0,fz);bx(m,3.4,.45,.12,BR,cx,1.05,fz);bx(m,.5,.65,.12,BR,2.65,.4,fz);bx(m,.5,.65,.12,BR,5.55,.4,fz);bx(m,3.4,1.5,.12,BR,cx,0,cz-1.05);bx(m,.12,1.5,2.2,BR,cx-1.64,0,cz);bx(m,.12,1.5,2.2,BR,cx+1.64,0,cz);bx(m,3.4,.05,2.2,0x5a3d26,cx,0,cz);
bx(m,3.8,.16,2.6,0x6a7078,cx,1.5,cz);for(let i=0;i<5;i++)bx(m,3.8,.05,.08,0x8a9098,cx,1.66,cz-1+i*.5);bx(m,2.4,.65,.03,GL(0x9fe0f5),cx,.4,fz+.02);
const dr=new THREE.Group();dr.position.set(3.7,.62,-2.5);m.add(dr);add(dr,new THREE.CylinderGeometry(.26,.26,1.5,20),STEEL,0,0,0).rotation.z=Math.PI/2;for(let i=0;i<8;i++){const a=i*.785,t=bx(dr,.1,.12,.12,0x59636e,i%2?-.4:.4,0,0);t.position.set(i%2?-.4:.4,Math.cos(a)*.3,Math.sin(a)*.3)}A.push(t=>{dr.rotation.x=t*2.2});
for(let i=0;i<26;i++)bx(m,.1+rnd()*.12,.05,.1+rnd()*.1,pal[i%7],3.3+rnd()*1.8,.05+rnd()*.05,-2.35+rnd()*.5);
// condenser, chimneys, smoke
[0,.15,.3].forEach(y=>cy(m,.55,.15,0x6b3f2a,6.4,y,-3.4));bx(m,1.2,.3,.9,0xe5b93f,6.4,0,-2.4);
const hp=[];for(let i=0;i<70;i++){const a=i*.45;hp.push(new THREE.Vector3(6.4+.62*Math.cos(a),.05+i*.012+.05,-3.4+.62*Math.sin(a)))}add(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hp),140,.03,6),COP,0,0,0);
cy(m,.1,.5,STEEL,5.9,.7,-3.3,0).rotation.z=Math.PI/2;
cy(m,.17,3.2,0x15181d,6.8,0,-3.9);cy(m,.17,2.7,0x15181d,7.3,0,-3.6);[.6,1.4,2.2].forEach(y=>cy(m,.2,.06,0x59636e,6.8,y,-3.9));
const smoke=(x,y,z)=>{for(let i=0;i<4;i++){const s=sp(m,1,M(0xcfd6de,{transparent:true,opacity:.4,roughness:1}),x,y,z);s.castShadow=false;A.push(t=>{const u=(t*.22+i/4)%1;s.position.set(x+u*.35,y+u*2,z);s.scale.setScalar(.1+u*.3);s.material.opacity=.45*(1-u)})}};smoke(6.8,3.25,-3.9);smoke(7.3,2.75,-3.6);smoke(-.1,2.65,-4.2);smoke(.4,2.25,-4.3);
const pp=[[6.4,.25,-2.8],[6.4,.2,-1.9],[5.3,.2,-1.4],[5.3,.4,-1.1]].map(p=>new THREE.Vector3(...p));add(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pp),40,.05,8),STEEL,0,0,0);
// heat and energy
bx(m,2.4,.12,1.8,0x3a3f47,2.9,0,-.2);[2.5,3.1].forEach(x=>{cy(m,.28,2,0x15181d,x,.12,-.5);[.5,1.2,1.9].forEach(y=>cy(m,.3,.05,0x59636e,x,y,-.5))});bx(m,1.4,.05,.9,0x58c1f0,2.9,.12,.5);
// vials
bx(m,2.2,.1,.8,0x9aa5b1,5.3,0,-.8);[[4.7,0xd9a441],[5.3,0x58b8f0],[5.9,0x1b1b1b]].forEach(([x,c],i)=>{add(m,new THREE.CylinderGeometry(.22,.22,.55,20),GL(0xcfe8ff),x,.4,-.8);add(m,new THREE.CylinderGeometry(.19,.19,.3,20),M(c,{emissive:i<2?c:0,emissiveIntensity:.25}),x,.28,-.8);cy(m,.24,.1,0xffffff,x,.67,-.8)});for(let i=0;i<8;i++)sp(m,.06,0x1b1b1b,5.78+rnd()*.24,.5,-.9+rnd()*.2);
// refined fuel jug, pump, barrier
cy(m,.34,.8,0xa23a2c,6.95,.1,-.1);cy(m,.12,.15,0x7d2a20,6.95,.9,-.1);add(m,new THREE.TorusGeometry(.2,.04,8,16),0x7d2a20,7.3,.55,-.1);
bx(m,.6,1.1,.4,0x2fb15b,7.5,0,.8);bx(m,.4,.3,.05,0x10202a,7.5,.65,1.02);add(m,new THREE.TorusGeometry(.2,.03,8,16,Math.PI),0x15181d,7.2,.4,.8).rotation.z=Math.PI;
[7.2,7.7].forEach(x=>bx(m,.06,.5,.06,0x59636e,x,0,1.9));for(let i=0;i<4;i++)bx(m,.2,.1,.05,i%2?0xffffff:0xd33a3a,7.25+i*.2,.35,1.9);
// burning flames: burner and flare
const flame=(x,y,z,k)=>{const g=new THREE.Group();g.position.set(x,y,z);m.add(g);const mk=(r,h,c,o)=>{const q=new THREE.Mesh(new THREE.ConeGeometry(r*k,h*k,14),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));q.position.y=h*k/2;g.add(q);return q};
 const fs=[mk(.2,.85,0xff7a1a,.65),mk(.14,.6,0xffd25a,.85),mk(.07,.34,0x6fc8ff,.95)],em=[];
 for(let i=0;i<7;i++){const e=new THREE.Mesh(new THREE.SphereGeometry(.03*k,6,5),new THREE.MeshBasicMaterial({color:0xffb347,toneMapped:false}));g.add(e);em.push(e)}
 const L=new THREE.PointLight(0xff9a3a,1.2,4);L.position.y=.5*k;g.add(L);
 A.push(t=>{fs.forEach((q,j)=>{q.scale.set(1+.12*Math.sin(t*19+j*2),1+.28*Math.sin(t*13+j)+.12*Math.sin(t*31),1+.12*Math.cos(t*17+j));q.rotation.z=.1*Math.sin(t*9+j);q.rotation.x=.08*Math.cos(t*7+j)});
  em.forEach((e,i)=>{const u=(t*.8+i/7)%1;e.position.set(Math.sin(t*3+i*2)*.12*k*(1+u),.3*k+u*1.5*k,Math.cos(t*2+i)*.1*k);e.scale.setScalar(1-u)});L.intensity=1+.5*Math.sin(t*18)+.25*Math.sin(t*29)})};
cy(m,.2,.1,0x3a3f47,5.6,0,.3);flame(5.6,.1,.3,1.1);flame(3.1,2.02,-.5,.9);
// trees, shrubs, barrier
[[-7.2,2.6,1.1],[-7.4,-.5,.9],[-3.5,1.4,.8],[.2,2.2,.8],[.2,-1.8,.8],[7.7,2.7,1],[7.6,-1.4,.8],[-4.7,2.5,.9],[2.8,2.4,.7]].forEach(([x,z,s])=>{cy(m,.09*s,.5*s,0x6b4a2b,x,0,z);const c=[0x2f7a45,0x2a6e3f,0x3a8a4c][Math.floor(rnd()*3)];add(m,new THREE.ConeGeometry(.55*s,1.1*s,12),c,x,.5*s+.5*s,z);add(m,new THREE.ConeGeometry(.4*s,.9*s,12),c,x,.5*s+1.1*s,z)});
[[-7.4,4.6],[-6,4.6],[-2.5,4.6],[.4,4.6],[3.5,4.6],[6.8,4.7],[7.6,1.9],[-7.4,1.8],[-.5,2.2],[3.9,2],[-3.2,2.2],[5.2,2]].forEach(([x,z])=>{const s=sp(m,.25+rnd()*.1,[0x2f7a45,0x3a8a4c][Math.floor(rnd()*2)],x,.18,z);s.scale.y=.7});
// model-block traffic
[[0xd33a3a,3.2,3.3,0],[0xe8c23a,3.5,4.5,20],[0x5a8a5a,3.85,3.9,9],[0x2a50d0,4.1,2.7,30]].forEach(([c,z,sd,o])=>{const k=car(c);k.position.z=z;if(z>3.6)k.rotation.y=Math.PI;m.add(k);A.push(t=>{const u=(t*sd+o)%66;k.position.x=z>3.6?34-u:u-32})});
const gc=car(0x3caa4a);gc.rotation.y=-Math.PI/2;gc.position.x=1.25;m.add(gc);A.push(t=>{gc.position.z=((t*2)%48)-26});
// material flow overlay
const P=[[-6.4,3.5,-3.3],[-6.1,1.5,.9],[-3.6,2.3,-1.5],[-1.9,2.5,-3.5],[1.2,2.2,-2.6],[3.4,1.3,-1.9],[4.1,.8,-3],[6.4,1.4,-3.4],[5.3,.9,-.8],[6.7,1.1,-.1]];
const cv=new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(...p)),false,'centripetal'),flow=new THREE.Group();m.add(flow);
flow.add(new THREE.Mesh(new THREE.TubeGeometry(cv,180,.035,8),new THREE.MeshBasicMaterial({color:0x5ee0c0,transparent:true,opacity:.4})));
const st=[[0,0xe8f1f8],[.5,0xe8f1f8],[.62,0xf4b94a],[.8,0xf4b94a],[.9,0x5ee0c0],[1,0x5ee0c0]],c1=new THREE.Color(),c2=new THREE.Color(),pc=[];
for(let i=0;i<16;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(.1,10,8),new THREE.MeshBasicMaterial({color:0xffffff}));flow.add(s);pc.push(s)}
A.push(t=>{if(!flow.visible)return;pc.forEach((s,i)=>{const u=(t*.04+i/16)%1;s.position.copy(cv.getPointAt(u));let k=0;while(k<st.length-2&&u>st[k+1][0])k++;s.material.color.copy(c1.set(st[k][1]).lerp(c2.set(st[k+1][1]),Math.min(1,Math.max(0,(u-st[k][0])/(st[k+1][0]-st[k][0])))))})});
LABELS.length&&[[9.6,-1,.9],[10.3,1.8,.8],[9.2,-4.5,1],[10.6,-3,.8]].forEach(([x,z,s])=>{cy(m,.09*s,.5*s,0x6b4a2b,x,0,z);add(m,new THREE.ConeGeometry(.55*s,1.1*s,12),0x2f7a45,x,1*s,z);add(m,new THREE.ConeGeometry(.4*s,.9*s,12),0x2f7a45,x,1.6*s,z)});
// extra detail: concrete yard, footpaths, school forecourt, people, flag
bx(m,6.4,.04,4,0xb4bac1,4.6,0,-3);[[-4,9.6],[5.5,6.6]].forEach(([x,l])=>bx(m,l,.04,.8,0xd9d4c8,x,0,1.75));bx(m,3.9,.03,.5,0xe9e6df,-4.2,0,-.75);
const per=(x,z,c,s=1,ph=0)=>{const p=new THREE.Group();p.position.set(x,0,z);m.add(p);cy(p,.07*s,.3*s,c,0,.05*s,0);sp(p,.07*s,0xf1c9a0,0,.43*s,0);A.push(t=>{p.position.y=Math.abs(Math.sin(t*2.6+ph))*.035})};
[[-4.7,-.55,0x2f6fd0],[-4.1,-.4,0xe0663f,.85,1],[-3.6,-.62,0x2f7a4a,.9,2],[-3.1,-.45,0xc23a3a,1.1,3],[2.1,-1.6,0xff8a00,1,4],[7,1.2,0x23346b,1,5],[-6.5,1.75,0xf2d34b,.9,6]].forEach(a=>per(...a));
cy(m,.015,.95,0xcfd4da,-3.1,1.4,-1.3);const fl=new THREE.Group();fl.position.set(-3.1,2.1,-1.3);m.add(fl);[[0xff9933,.19],[0xffffff,.1],[0x138808,.01]].forEach(([c,y])=>bx(fl,.42,.09,.02,c,.21,y,0));A.push(t=>{fl.rotation.y=.18*Math.sin(t*2.4)});
const hits=LABELS.map((l,i)=>{const h=new THREE.Mesh(new THREE.SphereGeometry(1.05,8,6),new THREE.MeshBasicMaterial({visible:false}));h.position.set(l[1],l[2],l[3]);h.userData.i=i;m.add(h);return h});
m.userData={flow,hits,tick:t=>A.forEach(f=>f(t))};return m}

const grass=(rx,ry)=>{const t=tex(256,256,(x,w,h)=>{x.fillStyle='#3aa84f';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){x.fillStyle=i%2?'rgba(20,90,40,.2)':'rgba(150,225,120,.16)';x.fillRect(rnd()*w,rnd()*h,2,2)}});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);return t};
const gm=(a,b)=>{const t=grass(a,b);return M(0xffffff,{map:t,bumpMap:t,bumpScale:2,roughness:.95})};
const facade=(lit,rows)=>{seed=11;const t=tex(128,256,(x,w,h)=>{x.fillStyle=lit?'#000':'#fff';x.fillRect(0,0,w,h);for(let i=0;i<4;i++)for(let j=0;j<8;j++){const on=rnd()<.28;x.fillStyle=lit?(on?'#ffd98a':'#000'):(on?'#cfe6f7':'#3b5878');x.fillRect(10+i*30,10+j*30,18,20)}});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,rows);return t};
const dash=(hor,len)=>{const t=tex(64,64,x=>{x.fillStyle='#20252f';x.fillRect(0,0,64,64);for(let i=0;i<260;i++){x.fillStyle=i%2?'rgba(255,255,255,.07)':'rgba(0,0,0,.18)';x.fillRect(Math.random()*64,Math.random()*64,1.5,1.5)}x.fillStyle='#fff';hor?x.fillRect(8,30,34,4):x.fillRect(30,8,4,34)});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(hor?len/3.2:1,hor?1:len/3.2);return t};
const glow=tex(128,128,(x,w)=>{const r=x.createRadialGradient(64,64,4,64,64,64);r.addColorStop(0,'rgba(255,240,200,1)');r.addColorStop(.25,'rgba(255,210,140,.5)');r.addColorStop(1,'rgba(255,200,120,0)');x.fillStyle=r;x.fillRect(0,0,w,w)});
export function buildWorld(S,full){const W=new THREE.Group(),A=[],dm=new THREE.Object3D(),IL=[],VW=window.CFG?.viewer||{};let PM,ET;S.add(W);
const wb=(w,h,d,c,x,y,z)=>{const q=bx(W,w,h,d,c,x,y,z);q.castShadow=false;return q};
// sky, sun, light
const sk={top:{value:new THREE.Color()},hor:{value:new THREE.Color()},bot:{value:new THREE.Color(0x35503f)}};
const SKM=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:sk,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 top,hor,bot;varying vec3 p;void main(){float h=normalize(p).y;vec3 c=h>0.?mix(hor,top,pow(h,.55)):mix(hor,bot,pow(-h,.4));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'}),SKG=new THREE.SphereGeometry(300,24,16),ES=new THREE.Scene();S.add(new THREE.Mesh(SKG,SKM));ES.add(new THREE.Mesh(SKG,SKM));
const sun=new THREE.Mesh(new THREE.SphereGeometry(6,20,14),new THREE.MeshBasicMaterial({color:0xfff2c0,fog:false,toneMapped:false})),halo=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false,toneMapped:false}));S.add(sun,halo);const esun=new THREE.Mesh(sun.geometry,sun.material);ES.add(esun);
const hemi=new THREE.HemisphereLight(0xcfe6ff,0x2b3a2a,.9),key=new THREE.DirectionalLight(0xfff1dc,2.4),rim=new THREE.DirectionalLight(0x6db7ff,.6);key.castShadow=true;key.shadow.mapSize.set(full?4096:2048,full?4096:2048);key.shadow.bias=-.0005;key.shadow.normalBias=.04;Object.assign(key.shadow.camera,{left:-38,right:38,top:38,bottom:-38,far:150});rim.position.set(-6,6,-10);S.add(hemi,key,rim);S.fog=new THREE.FogExp2(0xbfe4ff,.0095*(VW.fog??1));
// ground, cells, roads
const gd=new THREE.Mesh(new THREE.PlaneGeometry(600,600),gm(120,120));gd.rotation.x=-Math.PI/2;gd.position.y=-.07;gd.receiveShadow=true;W.add(gd);
 const RX=[-30,-19.5,-9.5,1.5,12,22.5,33],RZ=[-24,-15.6,-7.2,3.6,12,20.4],cls=[[1.2,.7],[2.4,1.2],[4,2],[5,3]],inst=[[],[],[],[]],trees=[],HC=[0xf2e6d0,0xe8d2b0,0xd9b99b,0xf4efe4,0xc9d6c0,0xe6c8c0,0xeadfc8],AC=[0xd8a07c,0xe6d8b8,0xc7b8a8,0xb9c6d2,0xe0b58f],OC=[0xdfe9f2,0xcfe0ee,0xbcd3e6,0xd5e6e2],LM={'1,3':'school','5,2':'school','2,1':'school','0,1':'hosp','3,3':'market'},rr=a=>a[Math.floor(rnd()*a.length)],lawn=gm(5,4);
 // landmark buildings: schools, hospital, market
 const LMK={school:(x,z)=>{[[3.4,.9,0,-.9],[.9,1.8,-1.25,.4]].forEach(([w,d,dx,dz])=>{bx(W,w,.8,d,0xe8b84a,x+dx,0,z+dz);bx(W,w+.1,.08,d+.1,0xa8382d,x+dx,.8,z+dz)});for(let i=0;i<6;i++)bx(W,.34,.26,.02,0x6fb4d8,x-1.4+i*.55,.34,z-1.35);bx(W,1.7,.02,1.4,0x4f9a58,x+.9,0,z+.5);bx(W,1.5,.01,.03,0xffffff,x+.9,.02,z+.5);cy(W,.015,1,0xcfd4da,x+1.6,0,z-.9);[[0xff9933,.79],[0xffffff,.7],[0x138808,.61]].forEach(([c,y])=>bx(W,.3,.09,.02,c,x+1.75,y,z-.9))},
  hosp:(x,z)=>{bx(W,2.8,1.7,1.3,0xf1f3f6,x,0,z);bx(W,.95,.5,.9,0xf1f3f6,x,1.7,z);for(let f=0;f<2;f++)for(let i=0;i<7;i++)bx(W,.28,.22,.02,0x7ab8dd,x-1.2+i*.4,.25+f*.5,z+.66);bx(W,.62,.15,.02,0xd23a3a,x,1.2,z+.67);bx(W,.15,.62,.02,0xd23a3a,x,.96,z+.67)},
  market:(x,z)=>{bx(W,4.2,.04,3,0xc9c2b4,x,0,z);[0xd9433a,0x2f7fd0,0xe8b83a,0x3aa05a,0xc94f9c,0xe0793a].forEach((c,i)=>{const px=x-1.6+(i%3)*1.6,pz=z-.7+Math.floor(i/3)*1.5;bx(W,1.1,.45,.7,0xe9e2d3,px,.04,pz);bx(W,1.3,.05,.9,c,px,.62,pz);[[-.6,-.4],[.6,-.4],[-.6,.4],[.6,.4]].forEach(([a,b])=>bx(W,.04,.58,.04,0x59636e,px+a,.04,pz+b))})}};
 for(let a=0;a<6;a++)for(let b=0;b<5;b++){const x0=RX[a],x1=RX[a+1],z0=RZ[b],z1=RZ[b+1],cx=(x0+x1)/2,cz=(z0+z1)/2,w=x1-x0-1.2,d=z1-z0-1.2;
  if(x0>=-9.5&&x1<=12&&z0>=-7.2&&z1<=3.6)continue;
  const park=x0===12&&z0===3.6,lm=LM[a+','+b],near=z0>=3.6&&z1<=20.4&&x0>=-19.5&&x1<=22.5,flank=z0>=-7.2&&z1<=3.6,d0=Math.hypot((cx-18)/20,(cz+13)/15);
  wb(w,.06,d,park||lm||d0>.65?lawn:0xb7bcc2,cx,-.06,cz);
  if(lm){LMK[lm](cx,cz);continue}
  for(let x=x0+1.9;x<=x1-1.9;x+=2.1)for(let z=z0+1.9;z<=z1-1.9;z+=2.1){if(park||rnd()<.06)continue;const dd=Math.hypot((x-18)/20,(z+13)/15),r=rnd(),k=near||flank?((a+b)%3===0?1:0):dd<.42?3:dd<.65?2:dd<.95?1:0,hs=k==3?.9+(1-dd/.42)*1.6+r*.4:k==2?1+(1-dd/.65)*.8+r*.4:k==1?.9+r*.6:.85+r*.35,px=x+(rnd()-.5)*.3,pz=z+(rnd()-.5)*.3;inst[k].push([px,pz,.85+rnd()*.4,rr(k==0?HC:k==1?AC:OC),hs,Math.hypot(px-1.5,pz+2)/42])}
  if(park)for(let i=0;i<16;i++){const x=x0+1.6+rnd()*(w-2),z=z0+1.6+rnd()*(d-2);if(Math.hypot(x-cx,z-cz)>3.1)trees.push([x,z,.9+rnd()*.5])}}
 // security fence round the plant compound
 const fen=(x0,z0,x1,z1)=>{const n=Math.round(Math.hypot(x1-x0,z1-z0)/.4);for(let i=0;i<=n;i++)cy(W,.012,.35,0x59636e,x0+(x1-x0)*i/n,0,z0+(z1-z0)*i/n);bx(W,Math.abs(x1-x0)||.02,.015,Math.abs(z1-z0)||.02,0x7a848e,(x0+x1)/2,.3,(z0+z1)/2)};fen(1.4,-5,7.8,-5);fen(7.8,-5,7.8,-1);fen(1.4,-5,1.4,-1);
wb(20.4,.06,9.6,gm(8,4),1.5,-.06,-1.8);
const pond=new THREE.Mesh(new THREE.CircleGeometry(2.4,32),M(0x3b8fd0,{roughness:.04,metalness:.85,transparent:true,opacity:.9}));pond.rotation.x=-Math.PI/2;pond.position.set(17.25,.03,7.8);W.add(pond);
const road=(hor,len,x,z)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(hor?len:1.2,.03,hor?1.2:len),M(0xffffff,{map:dash(hor,len),roughness:.9}));q.position.set(x,hor?.015:.019,z);q.receiveShadow=true;W.add(q)};
RZ.forEach(z=>road(true,68,1.5,z));RX.forEach(x=>road(false,50,x,-1));
RX.forEach(x=>RZ.forEach(z=>{if(!(Math.abs(x-1.5)<.1||Math.abs(z-3.6)<.1)){}}));
// viaduct and train
wb(70,.2,1.2,0x8a929c,0,3,-7.2);for(let x=-35;x<=35;x+=5){wb(.4,3,.4,0x6f7882,x,0,-8.2);wb(.4,3,.4,0x6f7882,x,0,-6.2)}
const tr=new THREE.Group();for(let i=0;i<3;i++){const c=new THREE.Group();[[1.9,.65,.75,0xf2f6fa,0,0],[1.92,.12,.77,0x2f80d6,0,.18],[1.7,.2,.78,0x1a2a3a,0,.36]].forEach(([w,h,d,col,x,y])=>{const q=bx(c,w,h,d,col,x,y,0);q.castShadow=false});c.position.x=-i*2.05;tr.add(c)}tr.position.set(0,3.2,-7.2);S.add(tr);A.push(t=>{tr.position.x=((t*4.5)%80)-40});
// buildings (instanced, windows glow as the sun drops)
const bms=[];inst.forEach((L,k)=>{if(!L.length)return;const[h,rows]=cls[k],g=new THREE.BoxGeometry(1.2,h,1.2);g.translate(0,h/2,0);
 const sd=new THREE.MeshStandardMaterial({color:0xffffff,map:facade(false,rows),emissiveMap:facade(true,rows),emissive:0xffd98a,emissiveIntensity:0,roughness:k>2?.1:k?.4:.85,metalness:k>2?.7:k?.2:0}),rf=M(0xdfe3e8);bms.push(sd);
 const im=new THREE.InstancedMesh(g,[sd,sd,rf,rf,sd,sd],L.length);L.forEach(([x,z,s,c,hs,dl],i)=>{IL.push([im,i,x,z,s,hs,dl]);dm.position.set(x,0,z);dm.scale.set(s,hs,s);dm.updateMatrix();im.setMatrixAt(i,dm.matrix);im.setColorAt(i,new THREE.Color(c))});im.receiveShadow=true;W.add(im)});
 {const rg=new THREE.ConeGeometry(.92,.5,4),L=inst[0],rc=[0xa8452f,0x8a3b2b,0x5b6470,0x6b4a3a,0xb85c3a];rg.rotateY(Math.PI/4);rg.translate(0,.25,0);const hr=new THREE.InstancedMesh(rg,M(0xffffff),L.length);L.forEach(([x,z,s,c,hs],i)=>{dm.position.set(x,1.2*hs,z);dm.scale.set(s,s,s);dm.updateMatrix();hr.setMatrixAt(i,dm.matrix);hr.setColorAt(i,new THREE.Color(rc[i%5]))});hr.castShadow=hr.receiveShadow=true;W.add(hr)}
// street trees + park trees (instanced)
for(const z of RZ)for(let x=-33;x<=35;x+=3){if(x>-9&&x<12&&(Math.abs(z-3.6)<.1||Math.abs(z+7.2)<.1))continue;trees.push([x,z+.95,.8+rnd()*.4])}
for(const x of RX)for(let z=-24;z<=21;z+=3){if(Math.abs(x-1.5)<.1&&z>-7&&z<4)continue;if(x===-9.5&&z>-7&&z<4)continue;trees.push([x+.95,z,.8+rnd()*.4])}
const fg=new THREE.ConeGeometry(.5,1.3,9);fg.translate(0,1.1,0);const tg=new THREE.CylinderGeometry(.08,.08,.5,6);tg.translate(0,.25,0);
const fi=new THREE.InstancedMesh(fg,M(0xffffff),trees.length),ti=new THREE.InstancedMesh(tg,M(0x6b4a2b),trees.length),gc=[0x2f7a45,0x2a6e3f,0x3a8a4c,0x4a9a4e];
trees.forEach(([x,z,s],i)=>{dm.position.set(x,0,z);dm.scale.setScalar(s);dm.updateMatrix();fi.setMatrixAt(i,dm.matrix);ti.setMatrixAt(i,dm.matrix);fi.setColorAt(i,new THREE.Color(gc[i%4]))});W.add(fi,ti);
// city traffic
const ccar=c0=>{const c=PA(c0),k=new THREE.Group();[[.9,.18,.45,c,0,.07],[.45,.17,.4,c,-.05,.25],[.47,.07,.42,0x1a2a3a,-.05,.3]].forEach(([w,h,d,col,x,y])=>{const q=bx(k,w,h,d,col,x,y,0);q.castShadow=false});return k},cc=[0xd33a3a,0xe8c23a,0x2a50d0,0xf0f0f0,0x3caa4a,0x222831,0xe0743a];let n=0;
RZ.forEach(z=>{if(Math.abs(z-3.6)<.1)return;[1,-1].forEach(dir=>{const k=ccar(cc[n++%7]),sd=2+rnd()*2,o=rnd()*68;k.position.set(0,0,z+dir*.22);if(dir<0)k.rotation.y=Math.PI;W.add(k);A.push(t=>{const u=(t*sd+o)%68;k.position.x=dir>0?u-33:35-u})})});
RX.forEach(x=>{if(Math.abs(x-1.5)<.1)return;[1,-1].forEach(dir=>{const k=ccar(cc[n++%7]),sd=2+rnd()*2,o=rnd()*50;k.position.set(x+dir*.22,0,0);k.rotation.y=dir>0?-Math.PI/2:Math.PI/2;W.add(k);A.push(t=>{const u=(t*sd+o)%50;k.position.z=dir>0?u-26:24-u})})});
const lm=new THREE.MeshBasicMaterial({color:0xffd9a0,toneMapped:false}),lp=[];RZ.forEach(z=>{for(let x=-32;x<=34;x+=4.5)if(!(x>-10&&x<12&&z>-7.5&&z<3.8))lp.push([x,z-.85])});
const li=new THREE.InstancedMesh(new THREE.BoxGeometry(.16,.1,.16),lm,lp.length),lq=new THREE.InstancedMesh(new THREE.CylinderGeometry(.025,.03,.95,6),M(0x59636e),lp.length);lp.forEach(([x,z],i)=>{dm.scale.set(1,1,1);dm.position.set(x,.98,z);dm.updateMatrix();li.setMatrixAt(i,dm.matrix);dm.position.set(x,.48,z);dm.updateMatrix();lq.setMatrixAt(i,dm.matrix)});W.add(li,lq);
// clouds
const cm=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:.4,roughness:1,fog:false}),cl=[];
for(let i=0;i<6;i++){const g=new THREE.Group();for(let j=0;j<5;j++){const q=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),cm);q.position.set(j*1.6-3,rnd()*.8,rnd()*1.2);q.scale.set(2+rnd()*1.5,1.1+rnd()*.5,1.6);g.add(q)}g.position.set(-120+rnd()*240,11+rnd()*9,-150+rnd()*55);g.scale.setScalar(2+rnd()*1.4);S.add(g);cl.push(g)}
A.push(t=>cl.forEach((g,i)=>{g.position.x=((g.userData.x0??=g.position.x)+t*(.8+i*.05)+130)%260-130}));
const hm=new THREE.MeshBasicMaterial({color:0x4f7f72,fog:false,toneMapped:false}),hg=new THREE.SphereGeometry(1,14,8);for(let i=0;i<30;i++){const a=i/30*6.283+rnd()*.2,q=new THREE.Mesh(hg,hm);q.position.set(Math.cos(a)*(215+rnd()*25),-6,Math.sin(a)*(215+rnd()*25));q.scale.set(30+rnd()*34,12+rnd()*18,26);S.add(q)}
const stg=new THREE.BufferGeometry(),sa=[];for(let i=0;i<260;i++){const a=rnd()*6.283,b=.12+rnd()*1.3;sa.push(Math.cos(a)*Math.cos(b)*280,Math.sin(b)*280,Math.sin(a)*Math.cos(b)*280)}stg.setAttribute('position',new THREE.Float32BufferAttribute(sa,3));const stm=new THREE.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false,transparent:true,fog:false,depthWrite:false,toneMapped:false});S.add(new THREE.Points(stg,stm));
return{tick:t=>A.forEach(f=>f(t)),env(R){PM??=new THREE.PMREMGenerator(R);ET?.dispose();ET=PM.fromScene(ES,0,1,400);S.environment=ET.texture;S.environmentIntensity=1.1},
 unfold(){},set(u){const e=Math.sin(Math.PI*u),az=-Math.cos(Math.PI*u),q=Math.sqrt(e);
 sk.top.value.copy(lerpC(0x1f2f5a,0x2f86e0,e));sk.hor.value.copy(lerpC(0xff9566,0xbfe4ff,q));S.fog.color.copy(sk.hor.value);hm.color.copy(lerpC(0x1b2a3a,0x4f7f72,e)).lerp(sk.hor.value,.5);stm.opacity=Math.max(0,1-e*3.2);
 sun.position.set(az*140,e*22+3,-170);halo.position.copy(sun.position);esun.position.copy(sun.position);halo.scale.setScalar(70+60*(1-e));halo.material.opacity=.5+.5*(1-e*.6);sun.material.color.copy(lerpC(0xffb060,0xfff6d8,q));
 key.position.set(az*26,8+30*e,18);key.intensity=.6+2*e;key.color.copy(lerpC(0xffa56b,0xfff4e0,q));hemi.intensity=.35+.65*e;hemi.color.copy(lerpC(0x7a86b8,0xcfe6ff,e));rim.intensity=.3+.4*e;
 const wi=1.3*(1-Math.min(1,e*2.2));WG.emissiveIntensity=.15+wi;bms.forEach(b=>b.emissiveIntensity=wi);lm.color.set(0xffd9a0).multiplyScalar(.1+wi*1.8);cm.emissive.copy(lerpC(0xffb899,0xffffff,q));cm.emissiveIntensity=.25+.25*e}}}

export function mountViewer(el,full,opts={}){
const OV=opts.overlay||el,ui=full&&opts.ui!==false,say=(k,...a)=>opts[k]&&opts[k](...a);
const R=new THREE.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.12*(window.CFG?.viewer?.exposure??1);el.append(R.domElement);
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(38,1,.1,700),home=full?[0,6,17]:[0,9,25];C.position.set(...home);
const world=buildWorld(S,full),model=buildModel(),rt=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,samples:4}),cp=new EffectComposer(R,rt),bl=new UnrealBloomPass(new THREE.Vector2(1,1),.35,.6,1.1);cp.addPass(new RenderPass(S,C));cp.addPass(bl);cp.addPass(new OutputPass());S.add(model);model.userData.flow.visible=false;
const O=new OrbitControls(C,R.domElement);O.target.set(0,full?2.2:2,-2);O.enableDamping=true;O.enablePan=full;O.screenSpacePanning=false;O.minDistance=5;O.maxDistance=100;O.maxPolarAngle=1.5;O.autoRotate=!full;O.autoRotateSpeed=1.2;O.enableZoom=full;O.update();O.saveState();
let tags=[],lines=[],lay,cap,tbtn,fbtn,abtn,slider,tour=-1,tmr,goalT,goalP,act=-1,hv=-1,VW=window.CFG?.viewer||{},auto=VW.autoSun!==false,u=VW.startSun??.03,cin=null,Us=-1,ue=-9;
const hide=()=>{act=-1;if(cap)cap.hidden=true;say('onSelect',-1)},
 stop=()=>{if(tour<0)return;tour=-1;clearInterval(tmr);if(tbtn)tbtn.textContent='Start tour';say('onTour',false)},
 show=(i,pre)=>{act=i;const l=LABELS[i];goalT=new THREE.Vector3(l[1],Math.max(.5,l[2]*.6),l[3]);goalP=new THREE.Vector3(l[1]*.6,l[2]+4.6,l[3]+10.5);
  if(cap){cap.textContent='';const h=document.createElement('div');h.className='th';h.textContent=pre+l[0];const p=document.createElement('p');p.textContent=l[7];cap.append(h,p);cap.hidden=false}say('onSelect',i,pre)},
 startTour=()=>{if(tour>=0){stop();return}if(tbtn)tbtn.textContent='Stop tour';say('onTour',true);const step=()=>{tour=(tour+1)%TOUR.length;show(TOUR[tour],`${tour+1} / ${TOUR.length} · `)};tour=-1;step();tmr=setInterval(step,5500)},
 toggleFlow=()=>{const f=model.userData.flow;f.visible=!f.visible;if(fbtn)fbtn.textContent='Flow: '+(f.visible?'on':'off');say('onFlow',f.visible);return f.visible},
 cityView=()=>{stop();hide();goalT=new THREE.Vector3(0,0,-4);goalP=new THREE.Vector3(0,42,58)},
 reset=()=>{stop();hide();goalT=goalP=null;O.reset()},
 setAuto=b=>{auto=b;if(abtn)abtn.textContent='Auto: '+(b?'on':'off')};
const V3=a=>new THREE.CatmullRomCurve3(a.map(p=>new THREE.Vector3(...p))),CP=V3([[-34,6,40],[-16,3.4,25],[-2,2.6,12],[7,4.5,7],[14,10,15],[2,26,44]]),CL=V3([[-10,3,-2],[-4,2,0],[2,1.6,-2],[4,1.6,-3],[3,2,-3],[0,0,-4]]),
 cinema=()=>{stop();hide();goalT=goalP=null;Us=clock.getElapsedTime();cin=[Us,VW.cineSecs||34];document.body.classList.add('cine')};
if(full){lay=document.createElementNS('http://www.w3.org/2000/svg','svg');lay.setAttribute('class','ov');OV.append(lay);
 LABELS.forEach((l,i)=>{const t=document.createElement('div');t.className='lb';t.textContent=l[0];t.onclick=()=>{stop();show(i,'')};t.onmouseenter=()=>hv=i;t.onmouseleave=()=>hv=-1;OV.append(t);tags.push(t);const n=document.createElementNS(lay.namespaceURI,'line'),c=document.createElementNS(lay.namespaceURI,'circle');c.setAttribute('r',3);lay.append(n,c);lines.push([n,c])});
 O.addEventListener('start',()=>{goalT=goalP=null;cin=null;document.body.classList.remove('cine');stop()});
 const rc=new THREE.Raycaster(),nd=new THREE.Vector2(),pick=e=>{const r=R.domElement.getBoundingClientRect();nd.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);rc.setFromCamera(nd,C);const h=rc.intersectObjects(model.userData.hits)[0];return h?h.object.userData.i:-1};
 let dn=null;const cv=R.domElement;cv.addEventListener('pointerdown',e=>dn=[e.clientX,e.clientY]);
 cv.addEventListener('pointerup',e=>{if(!dn)return;const mv=Math.hypot(e.clientX-dn[0],e.clientY-dn[1]);dn=null;if(mv>5)return;const i=pick(e);stop();if(i>=0)show(i,'');else hide()});
 cv.addEventListener('pointermove',e=>{if(dn)return;hv=pick(e);cv.style.cursor=hv>=0?'pointer':'grab'})}
if(ui){cap=document.createElement('div');cap.className='tc';cap.hidden=true;el.append(cap);
 const bar=document.createElement('div');bar.className='vc';el.append(bar);const btn=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;bar.append(b);return b};
 tbtn=btn('Start tour',startTour);fbtn=btn('Flow: off',toggleFlow);btn('City view',cityView);btn('Reset view',reset);
 const sn=document.createElement('div');sn.className='sun';const sl=document.createElement('span');sl.textContent='Sun';slider=document.createElement('input');slider.type='range';slider.min=0;slider.max=1000;slider.value=30;slider.setAttribute('aria-label','Time of day');
 slider.oninput=()=>{setAuto(false);u=slider.value/1000};abtn=document.createElement('button');abtn.textContent='Auto: on';abtn.onclick=()=>setAuto(!auto);sn.append(sl,slider,abtn);el.append(sn)}
const v=new THREE.Vector3(),clock=new THREE.Clock();let w=1,h=1,raf;
const px=(x,y,z)=>{v.set(x,y,z).project(C);return[(v.x*.5+.5)*w,(-v.y*.5+.5)*h]};
const ro=new ResizeObserver(()=>{w=el.clientWidth||1;h=el.clientHeight||1;R.setSize(w,h);cp.setPixelRatio(R.getPixelRatio());cp.setSize(w,h);C.aspect=w/h;C.updateProjectionMatrix()});ro.observe(el);
(function loop(){raf=requestAnimationFrame(loop);const t=clock.getElapsedTime();
 if(auto){const p=(t/(VW.sunSecs||50))%2;u=.03+.94*(p<1?p:2-p);if(slider)slider.value=u*1000}
 world.set(u);if(Math.abs(u-ue)>.03){ue=u;world.env(R)}world.tick(t);
 if(Us>=0){const k=Math.min(1,(t-Us)/(VW.unfoldSecs||7));world.unfold(k);if(k>=1)Us=-1}
 if(cin){const k=(t-cin[0])/cin[1];if(k>=1){cin=null;document.body.classList.remove('cine')}else{const e=k*k*(3-2*k);C.position.copy(CP.getPoint(e));O.target.copy(CL.getPoint(e))}}
model.userData.tick(t);say('onTime',u,auto);
 if(goalT){O.target.lerp(goalT,.05);C.position.lerp(goalP,.05)}O.update();cp.render();
 if(full){OV.classList.toggle('far',C.position.distanceTo(O.target)>30);LABELS.forEach((l,i)=>{const a=px(l[1],l[2],l[3]),b=px(l[1]+l[4],l[2]+l[5],l[3]+l[6]),[n,c]=lines[i],on=i===act;
  n.setAttribute('x1',a[0]);n.setAttribute('y1',a[1]);n.setAttribute('x2',b[0]);n.setAttribute('y2',b[1]);c.setAttribute('cx',a[0]);c.setAttribute('cy',a[1]);c.setAttribute('r',on||i===hv?6:3);c.style.fill=n.style.stroke=on?'#f4b94a':'';tags[i].classList.toggle('on',on);tags[i].classList.toggle('hv',i===hv);tags[i].style.transform=`translate(${b[0]}px,${b[1]}px) translate(-50%,-100%)`})}})();
const move=c=>{stop();hide();goalT=goalP=null;cin=null;document.body.classList.remove('cine');const o=C.position.clone().sub(O.target),p=new THREE.Spherical().setFromVector3(o);p.theta+=c.da*2;p.phi=Math.min(1.5,Math.max(.12,p.phi+c.dp*1.2));p.radius=Math.min(100,Math.max(5,p.radius*(c.a==='zoom'?c.k:1)));C.position.copy(O.target).add(o.setFromSpherical(p))};
const dispose=()=>{clearInterval(tmr);cancelAnimationFrame(raf);ro.disconnect();O.dispose();cp.dispose();R.dispose();R.forceContextLoss();el.textContent='';if(OV!==el)OV.textContent=''};
return Object.assign(dispose,{move,unfold:()=>{Us=clock.getElapsedTime()},cinematic:cinema,focus:i=>{stop();show(i,'')},tour:startTour,flow:toggleFlow,city:cityView,reset,clear:hide,setSun:x=>{setAuto(false);u=x},auto:setAuto})}
