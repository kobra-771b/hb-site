import*as THREE from 'three';import{OrbitControls}from 'three/addons/controls/OrbitControls.js';import{T}from './mats.js';import{EffectComposer}from 'three/addons/postprocessing/EffectComposer.js';import{RenderPass}from 'three/addons/postprocessing/RenderPass.js';import{UnrealBloomPass}from 'three/addons/postprocessing/UnrealBloomPass.js';import{OutputPass}from 'three/addons/postprocessing/OutputPass.js';
const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.72,metalness:0,...o}),MC={},MA=c=>MC[c]||(MC[c]=M(c));
const add=(g,geo,c,x,y,z,o)=>{const m=new THREE.Mesh(geo,c.isMaterial?c:o?M(c,o):MA(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m};
const tuv=(G,w,h,d,k)=>{const u=G.attributes.uv,f=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let i=0;i<24;i++){const q=f[i>>2];u.setXY(i,u.getX(i)*q[0]/k,u.getY(i)*q[1]/k)}return G};
const bx=(g,w,h,d,c,x,y,z,o)=>{const G=new THREE.BoxGeometry(w,h,d);if(c.isMaterial&&c.userData.tile)tuv(G,w,h,d,c.userData.tile);return add(g,G,c,x,y+h/2,z,o)};
const cy=(g,r,h,c,x,y,z,o,r2=r)=>add(g,new THREE.CylinderGeometry(r2,r,h,24),c,x,y+h/2,z,o);
const sp=(g,r,c,x,y,z,o)=>add(g,new THREE.SphereGeometry(r,16,12),c,x,y,z,o);
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const tex=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
const plate=(t,bg,fg,s=44)=>tex(256,96,(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';x.font=`${s}px HB,system-ui,sans-serif`;x.fillText(t,w/2,h/2+2)});
const rcy=fg=>tex(128,128,x=>{x.strokeStyle=x.fillStyle=fg;x.lineWidth=12;x.lineCap='round';for(let i=0;i<3;i++){const a=i*2.094-1.57,e=a+1.7,px=64+38*Math.cos(e),py=64+38*Math.sin(e);x.beginPath();x.arc(64,64,38,a+.25,e);x.stroke();x.beginPath();x.moveTo(px+18*Math.cos(e+1.57),py+18*Math.sin(e+1.57));x.lineTo(px+12*Math.cos(e),py+12*Math.sin(e));x.lineTo(px-12*Math.cos(e),py-12*Math.sin(e));x.fill()}});
const face=(g,w,h,map,x,y,z)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map,transparent:true,toneMapped:false}));p.position.set(x,y,z);g.add(p);return p};
const lerpC=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),t);
const BM=new THREE.MeshBasicMaterial({map:tex(128,128,(x,w)=>{const r=x.createRadialGradient(64,64,6,64,64,64);r.addColorStop(0,'rgba(0,0,0,.55)');r.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=r;x.fillRect(0,0,w,w)}),transparent:true,depthWrite:false,toneMapped:false});
const soft=(g,w,d,x,z)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(w,d),BM);p.rotation.x=-Math.PI/2;p.position.set(x,.025,z);p.renderOrder=1;g.add(p)};
const CAN=(()=>{const g=new THREE.SphereGeometry(.6,16,12),p=g.attributes.position,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=Math.sin(v.x*7+1)*Math.cos(v.z*6)*.09+Math.sin(v.y*9)*.06;v.multiplyScalar(1+n/.6);p.setXYZ(i,v.x,v.y*1.1+1.1,v.z)}g.computeVertexNormals();return g})();
const TM=(map,k,o={})=>{const m=M(0xffffff,{map,bumpMap:map,bumpScale:.8,...o});m.userData.tile=k;return m},PC={},PL=c=>PC[c]||(PC[c]=TM(T.plaster,2.2,{color:c})),PHC={},PH=c=>PHC[c]||(PHC[c]=new THREE.MeshPhysicalMaterial({color:c,roughness:.38,clearcoat:.8,clearcoatRoughness:.2})),TIN=TM(T.tin,1.3,{metalness:.5,roughness:.5,bumpScale:1.2}),TAR=TM(T.tar,1.6,{roughness:.95}),DIRT=TM(T.dirt,1.5,{roughness:1});
const WG=M(0x8fd0f7,{emissive:0x1c5a8c,emissiveIntensity:.55,roughness:.15,metalness:.35}),GL=c=>new THREE.MeshPhysicalMaterial({color:c,transparent:true,opacity:.35,roughness:.04,clearcoat:1,envMapIntensity:1.4}),BR=TM(T.brick,1.1),STEEL=TM(T.steel,1.2,{metalness:.7,roughness:.32,bumpScale:.2}),COP=M(0xb87333,{metalness:.65,roughness:.3});
const wins=(g,cx,y0,fz,w,h,cols,rows)=>{const pw=Math.min(.3,w/cols*.55),ph=Math.min(.36,h/rows*.55);for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)bx(g,pw,ph,.04,WG,cx-w/2+(i+.5)*w/cols,y0+(j+.5)*h/rows-ph/2,fz)};
const bld=(g,w,h,d,c,x,z,cols,rows)=>{soft(g,w+1.1,d+1.1,x,z);bx(g,w,h,d,PL(c),x,0,z);bx(g,w+.05,.28,d+.05,0x4a4f5a,x,0,z);bx(g,w+.12,.12,d+.12,TAR,x,h,z);bx(g,w*.3,.18,d*.3,0x8a929c,x+w*.18,h+.12,z-d*.15);wins(g,x,.45,z+d/2+.02,w*.8,h-.8,cols,rows);const q=new THREE.Group();q.position.set(x,0,z);q.rotation.y=Math.PI/2;g.add(q);wins(q,0,.45,w/2+.02,d*.8,h-.8,Math.max(1,Math.round(cols*d/w)),rows)};
const CS=new THREE.Shape();[[-.5,.05],[.5,.05],[.5,.2],[.38,.25],[.2,.4],[-.2,.4],[-.4,.26],[-.5,.22]].forEach(([x,y],i)=>i?CS.lineTo(x,y):CS.moveTo(x,y));
const CG=new THREE.ExtrudeGeometry(CS,{depth:.4,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2});CG.translate(0,0,-.2);
const DG=new THREE.CylinderGeometry(.1,.1,.06,16),RG=new THREE.CylinderGeometry(.065,.065,.07,10),GLS=M(0x0e1822,{roughness:.05,metalness:.6}),TY=M(0x15171c,{roughness:.9}),RM=M(0xd5dbe0,{metalness:.9,roughness:.25}),HL=new THREE.MeshBasicMaterial({color:0xfff2c8,toneMapped:false}),TL=new THREE.MeshBasicMaterial({color:0xff3a2a,toneMapped:false});
const car=c=>{const k=new THREE.Group(),b=new THREE.Mesh(CG,PH(c));b.castShadow=b.receiveShadow=true;k.add(b);bx(k,.5,.11,.5,GLS,-.02,.26,0).castShadow=false;
[.14,-.14].forEach(z=>{add(k,new THREE.BoxGeometry(.03,.05,.1),HL,.52,.15,z);add(k,new THREE.BoxGeometry(.03,.05,.1),TL,-.52,.15,z)});
[[.3,.2],[.3,-.2],[-.3,.2],[-.3,-.2]].forEach(([x,z])=>{const w=new THREE.Mesh(DG,TY),q=new THREE.Mesh(RG,RM);w.rotation.x=q.rotation.x=Math.PI/2;w.position.set(x,.1,z);q.position.set(x,.1,z*1.12);k.add(w,q)});return k};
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
[[-6.9,0xc23a3a,'WASTE'],[-6.1,0x23346b,'DRY'],[-5.3,0x2f7a4a,'WET']].forEach(([x,c,t])=>{cy(m,.45,.9,PH(c),x,0,.9);cy(m,.48,.08,0x20252f,x,.9,.9);face(m,.62,.23,plate(t,'rgba(255,255,255,0)','#fff',50),x,.45,1.36)});
// plastic collection
for(let i=0;i<11;i++){const p=bx(m,.3,.04,1.6,0x2b2f38,-3.3+i*.27,0,-3.5);p.position.y=1.95;p.rotation.z=i%2?.45:-.45}[[-3.3,-4.2],[-.5,-4.2],[-3.3,-2.8],[-.5,-2.8]].forEach(([x,z])=>bx(m,.1,1.9,.1,0x2b2f38,x,0,z));
[[-2.6,0xe0743a],[-1.9,0x3f8fd8],[-1.2,0x3a9a55]].forEach(([x,c])=>{bx(m,.55,.8,.5,PH(c),x,0,-3.5);bx(m,.6,.07,.55,0x20252f,x,.8,-3.5);face(m,.32,.32,rcy('#fff'),x,.42,-3.24)});
bx(m,.9,1.3,.9,0xd2552f,.3,0,-3.4);face(m,.5,.5,rcy('#fff'),.3,.75,-2.94);cy(m,.17,2.6,0x15181d,-.1,0,-4.2);cy(m,.17,2.2,0x15181d,.4,0,-4.3);
// landfill with debris
bx(m,3.9,.35,2.6,DIRT,-1.05,0,-.2);bx(m,3.5,.06,2.2,DIRT,-1.05,.3,-.2);
const pal=[0x3f8fd8,0xe8e8e8,0xe0743a,0xc23a3a,0x3a9a55,0x9aa5b1,0xd9c27a];
for(let i=0;i<80;i++){const x=-2.7+rnd()*3.3,z=-1.2+rnd()*2,k=1-Math.min(1,Math.hypot((x+1.05)/1.7,(z+.2)/1.1)),s=.14+rnd()*.26,b=bx(m,s,s*.5,s*.8,pal[i%7],x,.34+k*.32+rnd()*.06,z);b.rotation.set(rnd()*.6,rnd()*3,rnd()*.6)}
// pyrolysis plant: walls with a window onto the shredder
const cx=4.1,cz=-3,fz=cz+1.05;
bx(m,3.4,.4,.12,BR,cx,0,fz);bx(m,3.4,.45,.12,BR,cx,1.05,fz);bx(m,.5,.65,.12,BR,2.65,.4,fz);bx(m,.5,.65,.12,BR,5.55,.4,fz);bx(m,3.4,1.5,.12,BR,cx,0,cz-1.05);bx(m,.12,1.5,2.2,BR,cx-1.64,0,cz);bx(m,.12,1.5,2.2,BR,cx+1.64,0,cz);bx(m,3.4,.05,2.2,0x5a3d26,cx,0,cz);
bx(m,3.8,.16,2.6,TIN,cx,1.5,cz);for(let i=0;i<5;i++)bx(m,3.8,.05,.08,0x8a9098,cx,1.66,cz-1+i*.5);bx(m,2.4,.65,.03,GL(0x9fe0f5),cx,.4,fz+.02);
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
cy(m,.34,.8,PH(0xa23a2c),6.95,.1,-.1);cy(m,.12,.15,0x7d2a20,6.95,.9,-.1);add(m,new THREE.TorusGeometry(.2,.04,8,16),0x7d2a20,7.3,.55,-.1);
bx(m,.6,1.1,.4,PH(0x2fb15b),7.5,0,.8);bx(m,.4,.3,.05,0x10202a,7.5,.65,1.02);add(m,new THREE.TorusGeometry(.2,.03,8,16,Math.PI),0x15181d,7.2,.4,.8).rotation.z=Math.PI;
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
[[-7.2,2.6,1.1],[-7.4,-.5,.9],[-3.5,1.4,.8],[.2,2.2,.8],[.2,-1.8,.8],[7.7,2.7,1],[7.6,-1.4,.8],[-4.7,2.5,.9],[2.8,2.4,.7]].forEach(([x,z,s])=>{cy(m,.09*s,.5*s,0x6b4a2b,x,0,z);const c=[0x2f7a45,0x2a6e3f,0x3a8a4c][Math.floor(rnd()*3)];add(m,CAN,c,x,0,z).scale.setScalar(s*1.1)});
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
LABELS.length&&[[9.6,-1,.9],[10.3,1.8,.8],[9.2,-4.5,1],[10.6,-3,.8]].forEach(([x,z,s])=>{cy(m,.09*s,.5*s,0x6b4a2b,x,0,z);add(m,CAN,0x2f7a45,x,0,z).scale.setScalar(s*1.1)});
const hits=LABELS.map((l,i)=>{const h=new THREE.Mesh(new THREE.SphereGeometry(1.05,8,6),new THREE.MeshBasicMaterial({visible:false}));h.position.set(l[1],l[2],l[3]);h.userData.i=i;m.add(h);return h});
m.userData={flow,hits,tick:t=>A.forEach(f=>f(t))};return m}

const grass=T.grass;
const facade=T.facade;
const dash=T.asphalt;
const glow=tex(128,128,(x,w)=>{const r=x.createRadialGradient(64,64,4,64,64,64);r.addColorStop(0,'rgba(255,240,200,1)');r.addColorStop(.25,'rgba(255,210,140,.5)');r.addColorStop(1,'rgba(255,200,120,0)');x.fillStyle=r;x.fillRect(0,0,w,w)});
export function buildWorld(S,full){const W=new THREE.Group(),A=[],dm=new THREE.Object3D(),IL=[],VW=window.CFG?.viewer||{};let PM,ET;S.add(W);
const wb=(w,h,d,c,x,y,z)=>{const q=bx(W,w,h,d,c,x,y,z);q.castShadow=false;return q};
// sky, sun, light
const sk={top:{value:new THREE.Color()},hor:{value:new THREE.Color()},bot:{value:new THREE.Color(0x35503f)}};
const SKM=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:sk,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 top,hor,bot;varying vec3 p;void main(){float h=normalize(p).y;vec3 c=h>0.?mix(hor,top,pow(h,.55)):mix(hor,bot,pow(-h,.4));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'}),SKG=new THREE.SphereGeometry(300,24,16),ES=new THREE.Scene();S.add(new THREE.Mesh(SKG,SKM));ES.add(new THREE.Mesh(SKG,SKM));
const sun=new THREE.Mesh(new THREE.SphereGeometry(6,20,14),new THREE.MeshBasicMaterial({color:0xfff2c0,fog:false,toneMapped:false})),halo=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,fog:false,toneMapped:false}));S.add(sun,halo);const esun=new THREE.Mesh(sun.geometry,sun.material);ES.add(esun);
const hemi=new THREE.HemisphereLight(0xcfe6ff,0x2b3a2a,.9),key=new THREE.DirectionalLight(0xfff1dc,2.4),rim=new THREE.DirectionalLight(0x6db7ff,.6);key.castShadow=true;key.shadow.mapSize.set(full?4096:2048,full?4096:2048);key.shadow.bias=-.0005;key.shadow.normalBias=.04;Object.assign(key.shadow.camera,{left:-38,right:38,top:38,bottom:-38,far:150});rim.position.set(-6,6,-10);S.add(hemi,key,rim);S.fog=new THREE.FogExp2(0xbfe4ff,.0095*(VW.fog??1));
// ground, cells, roads
const SX=70,SZ=52,SC=[1.5,-1],gt=grass(14,10),gd=new THREE.Mesh(new THREE.PlaneGeometry(SX,SZ),M(0xffffff,{map:gt,bumpMap:gt,bumpScale:.5}));gd.rotation.x=-Math.PI/2;gd.position.set(SC[0],-.07,SC[1]);gd.receiveShadow=true;W.add(gd);
const wd=M(0xffffff,{map:T.wood,roughness:.5}),blk=(w,h,d,x,y,z,mat)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);q.position.set(SC[0]+x,y,SC[1]+z);q.castShadow=q.receiveShadow=true;W.add(q)};
blk(SX+.8,1.2,SZ+.8,0,-.68,0,wd);blk(SX+2.2,.5,SZ+2.2,0,-1.5,0,M(0xf2f4f6,{roughness:.35}));
[[SX+.8,.28,.4,0,(SZ+.4)/2],[SX+.8,.28,.4,0,-(SZ+.4)/2],[.4,.28,SZ,(SX+.4)/2,0],[.4,.28,SZ,-(SX+.4)/2,0]].forEach(([w,h,d,x,z])=>blk(w,h,d,x,-.08+h/2,z,wd));
face(W,8,.5,tex(1024,64,(x,w,h)=>{x.fillStyle='#f2f4f6';x.fillRect(0,0,w,h);x.fillStyle='#0b2a55';x.textAlign='center';x.textBaseline='middle';x.font='34px HB,system-ui,sans-serif';x.fillText('PLASTIC TO PROGRESS  ·  REDUCE  RECYCLE  REUSE',w/2,h/2)}),SC[0],-1.5,SC[1]+(SZ+2.2)/2+.02);
const fl=new THREE.Mesh(new THREE.PlaneGeometry(600,600),M(0x0b1626,{roughness:.38,metalness:.3}));fl.rotation.x=-Math.PI/2;fl.position.y=-1.76;fl.receiveShadow=true;W.add(fl);
const RX=[-30,-19.5,-9.5,1.5,12,22.5,33],RZ=[-24,-15.6,-7.2,3.6,12,20.4],pal=[0xe8ecf1,0xd8c7a8,0xb9c9d9,0xc9b1a0,0xa9b8c4,0xf0e0c0,0x9fb1c8],cls=[[1.4,.7],[2.4,1.2],[4,2]],inst=[[],[],[]],trees=[];
for(let a=0;a<6;a++)for(let b=0;b<5;b++){const x0=RX[a],x1=RX[a+1],z0=RZ[b],z1=RZ[b+1],cx=(x0+x1)/2,cz=(z0+z1)/2,w=x1-x0-1.2,d=z1-z0-1.2;
 if(x0>=-9.5&&x1<=12&&z0>=-7.2&&z1<=3.6)continue;
 const park=x0===12&&z0===3.6,near=z0>=3.6&&z1<=20.4&&x0>=-19.5&&x1<=22.5,flank=z0>=-7.2&&z1<=3.6;wb(w,.06,d,park?M(0xffffff,{map:grass(5,4)}):0xaab0b8,cx,-.06,cz);
 for(let x=x0+1.9;x<=x1-1.9;x+=2.1)for(let z=z0+1.9;z<=z1-1.9;z+=2.1){if(park||rnd()<.14)continue;const dd=Math.hypot((x-18)/20,(z+13)/15),r=rnd(),k=near||flank?0:dd<.5?2:dd<.95?1:0,hs=k==2?1.4+(1-dd/.5)*2.2+r*.6:k==1?.9+r*.7:near||flank?.7+r*.5:.8+r*.6,px=x+(rnd()-.5)*.3,pz=z+(rnd()-.5)*.3;inst[k].push([px,pz,.85+rnd()*.4,pal[Math.floor(rnd()*7)],hs,Math.hypot(px-1.5,pz+2)/42])}
 if(park)for(let i=0;i<16;i++){const x=x0+1.6+rnd()*(w-2),z=z0+1.6+rnd()*(d-2);if(Math.hypot(x-cx,z-cz)>3.1)trees.push([x,z,.9+rnd()*.5])}}
wb(20.4,.06,9.6,M(0xffffff,{map:grass(8,4)}),1.5,-.06,-1.8);
const pond=new THREE.Mesh(new THREE.CircleGeometry(2.4,32),M(0x3b8fd0,{roughness:.1,metalness:.3,transparent:true,opacity:.85}));pond.rotation.x=-Math.PI/2;pond.position.set(17.25,.03,7.8);W.add(pond);
const road=(hor,len,x,z)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(hor?len:1.2,.03,hor?1.2:len),M(0xffffff,{map:dash(hor,len),roughness:.9}));q.position.set(x,hor?.015:.019,z);q.receiveShadow=true;W.add(q)};
RZ.forEach(z=>road(true,68,1.5,z));RX.forEach(x=>road(false,50,x,-1));
RX.forEach(x=>RZ.forEach(z=>{if(!(Math.abs(x-1.5)<.1||Math.abs(z-3.6)<.1)){}}));
// viaduct and train
wb(70,.2,1.2,0x8a929c,1.5,3,-7.2);wb(4,1.6,1.8,0x4a5058,-31.5,3,-7.2);wb(4,1.6,1.8,0x4a5058,34.5,3,-7.2);for(let x=-31;x<=34;x+=5){wb(.4,3,.4,0x6f7882,x,0,-8.2);wb(.4,3,.4,0x6f7882,x,0,-6.2)}
const tr=new THREE.Group();for(let i=0;i<3;i++){const c=new THREE.Group();[[1.9,.65,.75,0xf2f6fa,0,0],[1.92,.12,.77,0x2f80d6,0,.18],[1.7,.2,.78,0x1a2a3a,0,.36]].forEach(([w,h,d,col,x,y])=>{const q=bx(c,w,h,d,col,x,y,0);q.castShadow=false});c.position.x=-i*2.05;tr.add(c)}tr.position.set(0,3.2,-7.2);S.add(tr);A.push(t=>{tr.position.x=((t*4.5)%80)-40;tr.children.forEach(c=>{const X=tr.position.x+c.position.x;c.visible=X>-31.5&&X<34.5})});
// buildings (instanced, windows glow as the sun drops)
const bms=[];inst.forEach((L,k)=>{if(!L.length)return;const[h,rows]=cls[k],g=new THREE.BoxGeometry(1.2,h,1.2);g.translate(0,h/2,0);
 const sd=new THREE.MeshStandardMaterial({color:0xffffff,map:facade(false,rows),emissiveMap:facade(true,rows),emissive:0xffd98a,emissiveIntensity:0,roughness:.55,metalness:.12}),rf=M(0xdfe3e8);bms.push(sd);
 const im=new THREE.InstancedMesh(g,[sd,sd,rf,rf,sd,sd],L.length);L.forEach(([x,z,s,c,hs,dl],i)=>{IL.push([im,i,x,z,s,hs,dl]);dm.position.set(x,0,z);dm.scale.set(s,hs,s);dm.updateMatrix();im.setMatrixAt(i,dm.matrix);im.setColorAt(i,new THREE.Color(c))});im.receiveShadow=true;W.add(im)});
// street trees + park trees (instanced)
for(const z of RZ)for(let x=-33;x<=35;x+=3){if(x>-9&&x<12&&(Math.abs(z-3.6)<.1||Math.abs(z+7.2)<.1))continue;trees.push([x,z+.95,.8+rnd()*.4])}
for(const x of RX)for(let z=-24;z<=21;z+=3){if(Math.abs(x-1.5)<.1&&z>-7&&z<4)continue;if(x===-9.5&&z>-7&&z<4)continue;trees.push([x+.95,z,.8+rnd()*.4])}
const fg=CAN;const tg=new THREE.CylinderGeometry(.08,.08,.5,6);tg.translate(0,.25,0);
const fi=new THREE.InstancedMesh(fg,M(0xffffff),trees.length),ti=new THREE.InstancedMesh(tg,M(0x6b4a2b),trees.length),gc=[0x2f7a45,0x2a6e3f,0x3a8a4c,0x4a9a4e];
trees.forEach(([x,z,s],i)=>{dm.position.set(x,0,z);dm.scale.setScalar(s);dm.updateMatrix();fi.setMatrixAt(i,dm.matrix);ti.setMatrixAt(i,dm.matrix);fi.setColorAt(i,new THREE.Color(gc[i%4]))});W.add(fi,ti);
// city traffic
const ccar=car,cc=[0xd33a3a,0xe8c23a,0x2a50d0,0xf0f0f0,0x3caa4a,0x222831,0xe0743a];let n=0;
RZ.forEach(z=>{if(Math.abs(z-3.6)<.1)return;[1,-1].forEach(dir=>{const k=ccar(cc[n++%7]),sd=2+rnd()*2,o=rnd()*68;k.position.set(0,0,z+dir*.22);if(dir<0)k.rotation.y=Math.PI;W.add(k);A.push(t=>{const u=(t*sd+o)%68;k.position.x=dir>0?u-33:35-u})})});
RX.forEach(x=>{if(Math.abs(x-1.5)<.1)return;[1,-1].forEach(dir=>{const k=ccar(cc[n++%7]),sd=2+rnd()*2,o=rnd()*50;k.position.set(x+dir*.22,0,0);k.rotation.y=dir>0?-Math.PI/2:Math.PI/2;W.add(k);A.push(t=>{const u=(t*sd+o)%50;k.position.z=dir>0?u-26:24-u})})});
const lm=new THREE.MeshBasicMaterial({color:0xffd9a0,toneMapped:false}),lp=[];RZ.forEach(z=>{for(let x=-32;x<=34;x+=4.5)if(!(x>-10&&x<12&&z>-7.5&&z<3.8))lp.push([x,z-.85])});
const li=new THREE.InstancedMesh(new THREE.BoxGeometry(.16,.1,.16),lm,lp.length),lq=new THREE.InstancedMesh(new THREE.CylinderGeometry(.025,.03,.95,6),M(0x59636e),lp.length);lp.forEach(([x,z],i)=>{dm.scale.set(1,1,1);dm.position.set(x,.98,z);dm.updateMatrix();li.setMatrixAt(i,dm.matrix);dm.position.set(x,.48,z);dm.updateMatrix();lq.setMatrixAt(i,dm.matrix)});W.add(li,lq);
// clouds
const cm=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:.4,roughness:1,fog:false}),cl=[];
for(let i=0;i<6;i++){const g=new THREE.Group();for(let j=0;j<5;j++){const q=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),cm);q.position.set(j*1.6-3,rnd()*.8,rnd()*1.2);q.scale.set(2+rnd()*1.5,1.1+rnd()*.5,1.6);g.add(q)}g.position.set(-120+rnd()*240,11+rnd()*9,-150+rnd()*55);g.scale.setScalar(2+rnd()*1.4);cl.push(g)}
A.push(t=>cl.forEach((g,i)=>{g.position.x=((g.userData.x0??=g.position.x)+t*(.8+i*.05)+130)%260-130}));
return{tick:t=>A.forEach(f=>f(t)),env(R){PM??=new THREE.PMREMGenerator(R);ET?.dispose();ET=PM.fromScene(ES,0,1,400);S.environment=ET.texture;S.environmentIntensity=.8},
 unfold(v){const ms=new Set();IL.forEach(([im,i,x,z,s,hs,dl])=>{const p=Math.min(1,Math.max(0,(v*1.7-dl)/.7)),e=1-Math.pow(1-p,3);dm.position.set(x,0,z);dm.scale.set(s,Math.max(.001,hs*e),s);dm.updateMatrix();im.setMatrixAt(i,dm.matrix);ms.add(im)});ms.forEach(m=>m.instanceMatrix.needsUpdate=true)},set(u){const e=Math.sin(Math.PI*u),az=-Math.cos(Math.PI*u),q=Math.sqrt(e);
 sk.top.value.copy(lerpC(0x1f2f5a,0x2f86e0,e));sk.hor.value.copy(lerpC(0xff9566,0xbfe4ff,q));S.fog.color.copy(sk.hor.value);
 sun.position.set(az*140,e*22+3,-170);halo.position.copy(sun.position);esun.position.copy(sun.position);halo.scale.setScalar(70+60*(1-e));halo.material.opacity=.5+.5*(1-e*.6);sun.material.color.copy(lerpC(0xffb060,0xfff6d8,q));
 key.position.set(az*26,8+30*e,18);key.intensity=.6+2*e;key.color.copy(lerpC(0xffa56b,0xfff4e0,q));hemi.intensity=.35+.65*e;hemi.color.copy(lerpC(0x7a86b8,0xcfe6ff,e));rim.intensity=.3+.4*e;
 const wi=1.3*(1-Math.min(1,e*2.2));WG.emissiveIntensity=.15+wi;bms.forEach(b=>b.emissiveIntensity=wi);lm.color.set(0xffd9a0).multiplyScalar(.1+wi*1.8);cm.emissive.copy(lerpC(0xffb899,0xffffff,q));cm.emissiveIntensity=.25+.25*e}}}

export function mountViewer(el,full,opts={}){
const OV=opts.overlay||el,ui=full&&opts.ui!==false,say=(k,...a)=>opts[k]&&opts[k](...a);
const R=new THREE.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.12*(window.CFG?.viewer?.exposure??1);el.append(R.domElement);
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(38,1,.1,700),home=full?[0,6,17]:[0,9,25];C.position.set(...home);
const world=buildWorld(S,full),model=buildModel();world.unfold(window.CFG?.viewer?.unfold===false?1:0);S.add(model);
let CP2=null,bloom=null;if(full)try{CP2=new EffectComposer(R,new THREE.WebGLRenderTarget(2,2,{type:THREE.HalfFloatType,samples:4}));CP2.addPass(new RenderPass(S,C));bloom=new UnrealBloomPass(new THREE.Vector2(512,512),.32,.6,.92);CP2.addPass(bloom);CP2.addPass(new OutputPass())}catch(e){CP2=null}
const O=new OrbitControls(C,R.domElement);O.target.set(0,full?2.2:2,-2);O.enableDamping=true;O.enablePan=full;O.screenSpacePanning=false;O.minDistance=5;O.maxDistance=100;O.maxPolarAngle=1.5;O.autoRotate=!full;O.autoRotateSpeed=1.2;O.enableZoom=full;O.update();O.saveState();
let tags=[],lines=[],lay,cap,tbtn,fbtn,abtn,slider,tour=-1,tmr,goalT,goalP,act=-1,hv=-1,VW=window.CFG?.viewer||{},auto=VW.autoSun!==false,u=VW.startSun??.03,cin=null,Us=VW.unfold===false?-1:0,ue=-9;
const hide=()=>{act=-1;if(cap)cap.hidden=true;say('onSelect',-1)},
 stop=()=>{if(tour<0)return;tour=-1;clearInterval(tmr);if(tbtn)tbtn.textContent='Start tour';say('onTour',false)},
 show=(i,pre)=>{act=i;const l=LABELS[i];goalT=new THREE.Vector3(l[1],Math.max(.5,l[2]*.6),l[3]);goalP=new THREE.Vector3(l[1]*.6,l[2]+4.6,l[3]+10.5);
  if(cap){cap.textContent='';const h=document.createElement('div');h.className='th';h.textContent=pre+l[0];const p=document.createElement('p');p.textContent=l[7];cap.append(h,p);cap.hidden=false}say('onSelect',i,pre)},
 startTour=()=>{if(tour>=0){stop();return}if(tbtn)tbtn.textContent='Stop tour';say('onTour',true);const step=()=>{tour=(tour+1)%TOUR.length;show(TOUR[tour],`${tour+1} / ${TOUR.length} · `)};tour=-1;step();tmr=setInterval(step,5500)},
 toggleFlow=()=>{const f=model.userData.flow;f.visible=!f.visible;if(fbtn)fbtn.textContent='Flow: '+(f.visible?'on':'off');say('onFlow',f.visible);return f.visible},
 cityView=()=>{if(cin)cineEnd();stop();hide();goalT=new THREE.Vector3(0,0,-4);goalP=new THREE.Vector3(0,42,58)},
 reset=()=>{if(cin)cineEnd();stop();hide();goalT=goalP=null;O.reset()},
 setAuto=b=>{auto=b;if(abtn)abtn.textContent='Auto: '+(b?'on':'off')};
const V3=a=>new THREE.CatmullRomCurve3(a.map(p=>new THREE.Vector3(...p))),orb=(cx,cz,r,y0,y1,a0,a1,n)=>Array.from({length:n},(_,i)=>{const a=a0+(a1-a0)*i/(n-1);return[cx+r*Math.cos(a),y0+(y1-y0)*i/(n-1),cz+r*Math.sin(a)]}),
 SH=[{p:[[-38,.8,4],[-14,1,4],[8,1.2,3.9]],l:[[-20,.6,4],[2,.7,3.8],[28,.7,3.9]],d:5,f:[74,48],s:.035,cap:'The city wakes up and makes waste.'},
 {p:[[-14,6,12],[-9,3,7],[-4,1.6,3.2]],l:[[-6,.8,.9],[-6,.8,.9]],d:5,f:[58,32],s:.02,cap:'Bins keep recyclables out of the waste stream.'},
 {p:[[-9,2.4,6],[-3,3.2,6.5],[4,3.2,5]],l:[[-1,.6,-.2],[-1.9,1.2,-3.5],[3.4,1.2,-2]],d:5,f:[44,34],s:.025,cap:'What recyclers reject moves on, away from the landfill.'},
 {p:orb(4.8,-2.6,9,1.5,4.2,2.9,.2,6),l:[[4.8,1.2,-2.6],[4.8,1.2,-2.6]],d:7.5,f:[52,30],s:.06,cap:'Pyrolysis: 350–500 °C, no oxygen.'},
 {p:[[11,1.3,2.2],[8,1,.9],[4.6,.9,.9]],l:[[5.3,.6,-.8],[5.3,.5,-.8],[6.9,1,-.1]],d:6,f:[46,28],s:.03,cap:'Oil, gas and char, then refined fuel.'},
 {p:[[8,7,11],[22,30,42],[2,46,72]],l:[[5,1,-1],[2,0,-2],[1.5,0,-1]],d:9,f:[34,46],s:0,cap:'The whole city: one closed loop.'}].map(o=>({...o,p:V3(o.p),l:V3(o.l)})),SD=SH.reduce((a,x)=>a+x.d,0);let cs=-1,AU=null;
const rumble=on=>{try{if(on&&!AU&&!new URLSearchParams(location.search).get('silent')){const a=new(window.AudioContext||window.webkitAudioContext)(),g=a.createGain(),f=a.createBiquadFilter(),l=a.createOscillator(),lg=a.createGain();f.type='lowpass';f.frequency.value=150;g.gain.value=0;[41,41.6,82.4].forEach((hz,i)=>{const o=a.createOscillator();o.type=i<2?'sawtooth':'square';o.frequency.value=hz;o.connect(f);o.start()});l.frequency.value=5.5;lg.gain.value=45;l.connect(lg);lg.connect(f.frequency);l.start();f.connect(g);g.connect(a.destination);g.gain.linearRampToValueAtTime(.35,a.currentTime+3);AU=[a,g]}else if(!on&&AU){const[a,g]=AU;g.gain.cancelScheduledValues(a.currentTime);g.gain.linearRampToValueAtTime(0,a.currentTime+1.2);setTimeout(()=>a.close(),1500);AU=null}}catch(e){}};
const cineEnd=()=>{cin=null;cs=-1;document.body.classList.remove('cine');O.minDistance=5;O.maxPolarAngle=1.5;C.fov=38;C.updateProjectionMatrix();if(bloom)bloom.strength=.32;rumble(0);say('onCine','',0,0)},
 cineStep=t=>{const k=(t-cin[0])/cin[1];if(k>=1){cineEnd();return}let a=k*SD,i=0;while(i<SH.length-1&&a>SH[i].d){a-=SH[i].d;i++}const o=SH[i],q=a/o.d,e=q*(2-q)*.6+q*.4;
  if(i!==cs){cs=i;say('onCine',o.cap,i+1,SH.length)}
  C.position.copy(o.p.getPoint(e));O.target.copy(o.l.getPoint(e));const sh=o.s*(.6+.4*Math.sin(t*9));C.position.x+=Math.sin(t*47)*sh;C.position.y+=Math.cos(t*53)*sh;
  C.fov=o.f[0]+(o.f[1]-o.f[0])*q;C.updateProjectionMatrix();u=.02+.96*k;if(slider)slider.value=u*1000},
 cinema=()=>{stop();hide();goalT=goalP=null;Us=clock.getElapsedTime();cin=[Us,SD];cs=-1;O.minDistance=1;O.maxPolarAngle=2.2;document.body.classList.add('cine');if(bloom)bloom.strength=.55;rumble(1)};
if(full){lay=document.createElementNS('http://www.w3.org/2000/svg','svg');lay.setAttribute('class','ov');OV.append(lay);
 LABELS.forEach((l,i)=>{const t=document.createElement('div');t.className='lb';t.textContent=l[0];t.onclick=()=>{stop();show(i,'')};t.onmouseenter=()=>hv=i;t.onmouseleave=()=>hv=-1;OV.append(t);tags.push(t);const n=document.createElementNS(lay.namespaceURI,'line'),c=document.createElementNS(lay.namespaceURI,'circle');c.setAttribute('r',3);lay.append(n,c);lines.push([n,c])});
 O.addEventListener('start',()=>{goalT=goalP=null;if(cin)cineEnd();stop()});
 const rc=new THREE.Raycaster(),nd=new THREE.Vector2(),pick=e=>{const r=R.domElement.getBoundingClientRect();nd.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);rc.setFromCamera(nd,C);const h=rc.intersectObjects(model.userData.hits)[0];return h?h.object.userData.i:-1};
 let dn=null;const cv=R.domElement;cv.addEventListener('pointerdown',e=>dn=[e.clientX,e.clientY]);
 cv.addEventListener('pointerup',e=>{if(!dn)return;const mv=Math.hypot(e.clientX-dn[0],e.clientY-dn[1]);dn=null;if(mv>5)return;const i=pick(e);stop();if(i>=0)show(i,'');else hide()});
 cv.addEventListener('pointermove',e=>{if(dn)return;hv=pick(e);cv.style.cursor=hv>=0?'pointer':'grab'})}
if(ui){cap=document.createElement('div');cap.className='tc';cap.hidden=true;el.append(cap);
 const bar=document.createElement('div');bar.className='vc';el.append(bar);const btn=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;bar.append(b);return b};
 tbtn=btn('Start tour',startTour);fbtn=btn('Flow: on',toggleFlow);btn('City view',cityView);btn('Reset view',reset);
 const sn=document.createElement('div');sn.className='sun';const sl=document.createElement('span');sl.textContent='Sun';slider=document.createElement('input');slider.type='range';slider.min=0;slider.max=1000;slider.value=30;slider.setAttribute('aria-label','Time of day');
 slider.oninput=()=>{setAuto(false);u=slider.value/1000};abtn=document.createElement('button');abtn.textContent='Auto: on';abtn.onclick=()=>setAuto(!auto);sn.append(sl,slider,abtn);el.append(sn)}
const v=new THREE.Vector3(),clock=new THREE.Clock();let w=1,h=1,raf;
const px=(x,y,z)=>{v.set(x,y,z).project(C);return[(v.x*.5+.5)*w,(-v.y*.5+.5)*h]};
const ro=new ResizeObserver(()=>{w=el.clientWidth||1;h=el.clientHeight||1;R.setSize(w,h);CP2?.setSize(w,h);C.aspect=w/h;C.updateProjectionMatrix()});ro.observe(el);
(function loop(){raf=requestAnimationFrame(loop);const t=clock.getElapsedTime();
 if(cin){cineStep(t)}else if(auto){const p=(t/(VW.sunSecs||50))%2;u=.03+.94*(p<1?p:2-p);if(slider)slider.value=u*1000}
 world.set(u);if(Math.abs(u-ue)>.03){ue=u;world.env(R)}world.tick(t);
 if(Us>=0){const k=Math.min(1,(t-Us)/(VW.unfoldSecs||7));world.unfold(k);if(k>=1)Us=-1}
 
model.userData.tick(t);say('onTime',u,auto);
 if(goalT){O.target.lerp(goalT,.05);C.position.lerp(goalP,.05)}O.update();CP2?CP2.render():R.render(S,C);
 if(full){OV.classList.toggle('far',C.position.distanceTo(O.target)>30);LABELS.forEach((l,i)=>{const a=px(l[1],l[2],l[3]),b=px(l[1]+l[4],l[2]+l[5],l[3]+l[6]),[n,c]=lines[i],on=i===act;
  n.setAttribute('x1',a[0]);n.setAttribute('y1',a[1]);n.setAttribute('x2',b[0]);n.setAttribute('y2',b[1]);c.setAttribute('cx',a[0]);c.setAttribute('cy',a[1]);c.setAttribute('r',on||i===hv?6:3);c.style.fill=n.style.stroke=on?'#f4b94a':'';tags[i].classList.toggle('on',on);tags[i].classList.toggle('hv',i===hv);tags[i].style.transform=`translate(${b[0]}px,${b[1]}px) translate(-50%,-100%)`})}})();
const dispose=()=>{clearInterval(tmr);cancelAnimationFrame(raf);ro.disconnect();O.dispose();R.dispose();R.forceContextLoss();el.textContent='';if(OV!==el)OV.textContent=''};
return Object.assign(dispose,{unfold:()=>{Us=clock.getElapsedTime()},cinematic:cinema,focus:i=>{stop();show(i,'')},tour:startTour,flow:toggleFlow,city:cityView,reset,clear:hide,setSun:x=>{setAuto(false);u=x},auto:setAuto})}
