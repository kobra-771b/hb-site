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
const BMS=[],RF=M(0x8d9299,{roughness:.9}),WMC={},CC=[0xd33a3a,0xe8c23a,0x2a50d0,0xf0f0f0,0x3caa4a,0x222831,0xe0743a,0x8a8f98],
 PUF=tex(64,64,x=>{const g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}),
 ROOF=(()=>{const g=new THREE.CylinderGeometry(1,1,1,3).rotateX(-Math.PI/2).translate(0,.5,0).toNonIndexed();g.computeVertexNormals();return g})(),
 CORT=tex(64,64,x=>{for(let i=0;i<16;i++){x.fillStyle=i%2?'#aeb5bc':'#d3d8dc';x.fillRect(i*4,0,4,64)}});CORT.wrapS=CORT.wrapT=THREE.RepeatWrapping;CORT.repeat.set(3,1);
const COR=M(0xffffff,{map:CORT,roughness:.45,metalness:.5});
// facade textures: 2 bays x 2 floors per tile, with matching night-light map
const fcd=k=>{const b=[0,1,2,3].map(()=>Math.random()<.5),d=(x,lit)=>{x.fillStyle=lit?'#000':k=='o'?'#4d7088':'#f1eee6';x.fillRect(0,0,128,128);for(let i=0;i<2;i++)for(let j=0;j<2;j++){const X=i*64,Y=j*64,on=b[i+j*2];
 if(k=='o'){if(lit){if(on){x.fillStyle='#ffe2a0';x.fillRect(X+3,Y+3,58,46)}}else{const g=x.createLinearGradient(X,Y,X+64,Y+64);g.addColorStop(0,'#86b2cc');g.addColorStop(1,'#3d6079');x.fillStyle=g;x.fillRect(X+2,Y+2,60,48);x.fillStyle='#2a3d4d';x.fillRect(X,Y+52,64,12);x.fillRect(X,Y,2,64)}}
 else{const wx=X+(k=='h'?14:12),wy=Y+(k=='h'?14:12),ww=k=='h'?36:40,wh=k=='h'?34:30;if(lit){if(on){x.fillStyle='#ffd48a';x.fillRect(wx,wy,ww,wh)}}else{x.fillStyle=k=='h'?'#7a5a3a':'#cfcac0';x.fillRect(wx-3,wy-3,ww+6,wh+6);const g=x.createLinearGradient(wx,wy,wx+ww,wy+wh);g.addColorStop(0,'#9cc4dc');g.addColorStop(1,'#4a7491');x.fillStyle=g;x.fillRect(wx,wy,ww,wh);x.fillStyle='#e9e4da';x.fillRect(wx,wy+wh/2-1,ww,2);x.fillRect(wx+ww/2-1,wy,2,wh);if(k=='a'){x.fillStyle='#b9b4aa';x.fillRect(X,Y+54,64,8)}}}}},m=tex(128,128,x=>d(x,0)),e=tex(128,128,x=>d(x,1));[m,e].forEach(t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping});return[m,e]},F={h:fcd('h'),a:fcd('a'),o:fcd('o')};
const wm=(k,c)=>WMC[k+c]||(WMC[k+c]=(m=>(BMS.push(m),m))(new THREE.MeshStandardMaterial({color:c,map:F[k][0],emissiveMap:F[k][1],emissive:0xffffff,emissiveIntensity:0,roughness:k=='o'?.12:.85,metalness:k=='o'?.7:0})));
const bb=(w,h,d,tw,th)=>{const g=new THREE.BoxGeometry(w,h,d),u=g.attributes.uv,R=(s,t)=>Math.max(1,Math.round(s/t));for(let i=0;i<24;i++){const f=i>>2;u.setXY(i,u.getX(i)*R(f<2?d:w,tw),u.getY(i)*R(f>1&&f<4?d:h,th))}return g.translate(0,h/2,0)};
const blg=(G,k,w,n,d,c)=>{const fh={h:.65,a:.6,o:.5}[k],h=n*fh,m=new THREE.Mesh(bb(w,h,d,{h:1.1,a:1.6,o:1.2}[k],fh*2),[wm(k,c),wm(k,c),RF,RF,wm(k,c),wm(k,c)]);m.castShadow=m.receiveShadow=true;G.add(m);return h};
const house=(G,c,rc)=>{const w=1.3+rnd()*.25,d=1.1+rnd()*.2,h=blg(G,'h',w,2,d,c),r=new THREE.Mesh(ROOF,MA(rc)),a=rnd()<.5;r.scale.set(a?(w+.3)/1.732:(d+.3)/1.732,.5/1.5,a?d+.3:w+.3);if(!a)r.rotation.y=Math.PI/2;r.position.y=h;r.castShadow=true;G.add(r);bx(G,.25,.48,.04,0x5b3a29,(rnd()-.5)*.4,0,d/2+.01);if(rnd()<.5)bx(G,.14,.4,.14,0x8b4a32,w*.25,h+.2,0)};
const truck=(c,tank)=>{const k=new THREE.Group();bx(k,.5,.6,.62,c,.55,.12,0);bx(k,.2,.25,.5,0x1a2a3a,.72,.5,0);if(tank){cy(k,.3,1.2,0xdfe4e8,-.25,-.05,0).rotation.z=Math.PI/2}else bx(k,1.1,.8,.66,0x3f9a58,-.3,.12,0);[[.6,.31],[.6,-.31],[-.5,.31],[-.5,-.31],[-.15,.31],[-.15,-.31]].forEach(([x,z])=>{cy(k,.13,.1,0x15171c,x,.08,z).rotation.x=Math.PI/2});return k};
export const LABELS=[
['City',0,1,0,8,26,40,'A living city: homes, schools, offices and a hospital all produce plastic waste. The pyrolysis plant sits on the edge of town and treats what recyclers reject.'],
['Households & Schools',-18,1,-12,-8,6,13,'Every home and school sorts waste at source. Dry plastics go in one bin and everything else stays apart.'],
['Waste Collection',14,.5,6,-12,6,11,'Collection trucks run the main avenue to the sorting yard and the plant gate, carrying only plastics that recyclers reject.'],
['Sorting & Baling',30,1,12,-9,7,12,'PE, PP and PS are sorted and baled for the plant. PVC and PET go back to mechanical recycling.'],
['Shredder',27.4,1,-2.4,-6,5,9,'Size reduction: small flakes heat evenly and feed reliably, which improves yield.'],
['Pyrolysis Reactor',31.9,1.6,-2,-6,6,9,'A sealed, externally heated reactor cracks plastic at 350–500°C without oxygen.'],
['Heat & Energy',33.4,2.2,-3.4,-8,5,10,'Pyrolysis gas can be burnt to self-heat the reactor; cleaned surplus can power the plant.'],
['Condenser',33.7,1,-2,-4,4,9,'Hot vapours condense into pyrolysis oil and wax, while the lightest gases carry on as fuel gas.'],
['Fuel Storage',33.3,.8,2.4,-8,5,8,'Pyrolysis oil is held in bunded tanks before refining or sale.'],
['Refined Fuel',29.7,.6,2.6,-6,3,7,'Distillation and hydrotreating turn raw pyrolysis oil into diesel-range fuel, tankered out to the city.']];
export const TOUR=LABELS.map((l,i)=>i);
export const LABEL_IDS=LABELS.map(l=>l[0]);(window.CFG?.labels||[]).forEach((o,i)=>{if(o&&o.k===LABEL_IDS[i]&&LABELS[i]){if(o.t)LABELS[i][0]=o.t;if(o.d)LABELS[i][7]=o.d}});
export function buildModel(){seed=7;const m=new THREE.Group(),A=[],g=new THREE.Group(),flow=new THREE.Group(),WH=M(0xeef1f3,{roughness:.4,metalness:.2}),FM=M(0x5f6b76,{transparent:true,opacity:.4}),FIRE=M(0xff7a1a,{emissive:0xff6a00,emissiveIntensity:2.2});g.position.set(30,0,0);flow.position.set(30,0,0);m.add(g,flow);
 const fence=(x0,z0,x1,z1)=>{const n=Math.round(Math.hypot(x1-x0,z1-z0)/1.1);bx(g,Math.abs(x1-x0)||.03,.42,Math.abs(z1-z0)||.03,FM,(x0+x1)/2,0,(z0+z1)/2).castShadow=false;for(let i=0;i<=n;i++)cy(g,.02,.5,0x59636e,x0+(x1-x0)*i/n,0,z0+(z1-z0)*i/n)};
 fence(-5,-5,5,-5);fence(5,-5,5,5);fence(-5,-5,-5,5);fence(-2.4,5,5,5);fence(-5,5,-4.4,5);
 bx(g,.9,.7,.7,0xe8e4d8,-1.7,0,4.3);bx(g,1,.06,.8,0x8a3b2b,-1.7,.7,4.3);bx(g,1.8,.04,.04,0xd23a3a,-3.4,.5,4.9);
 // reception hall with shredder, waste truck at the door
 bx(g,4.6,1.5,3.4,COR,-2.6,0,-2.4);const rf=new THREE.Mesh(ROOF,MA(0x8d9aa5));rf.scale.set(3.7/1.732,.7/1.5,4.9);rf.rotation.y=Math.PI/2;rf.position.set(-2.6,1.5,-2.4);rf.castShadow=true;g.add(rf);bx(g,1.3,1.1,.05,0x4a5560,-3.4,0,-.68);
 const wt=truck(0x2f8f4e);wt.position.set(-3.4,0,.4);wt.rotation.y=Math.PI/2;g.add(wt);bx(g,2.5,.1,.35,0x3a4048,.7,1.7,-2).rotation.z=.64;
 // furnace, reactor, condenser
 cy(g,.75,.8,0xa0522d,1.9,0,-2);bx(g,.4,.3,.05,FIRE,1.9,.15,-1.26);cy(g,.52,2,STEEL,1.9,.8,-2);sp(g,.52,STEEL,1.9,2.8,-2).scale.y=.5;[1.3,1.9,2.5].forEach(y=>cy(g,.54,.1,0x6b7782,1.9,y,-2));
 cy(g,.06,1.1,STEEL,2.45,2.25,-2).rotation.z=Math.PI/2;cy(g,.06,1.8,STEEL,3,1,-2);cy(g,.3,2,COP,3.7,-.3,-2).rotation.z=Math.PI/2;[3.1,4.3].forEach(x=>bx(g,.15,.5,.5,0x59636e,x,0,-2));cy(g,.05,3.6,STEEL,4.7,-1.4,-.2).rotation.x=Math.PI/2;
 // stack with smoke, gas flare
 cy(g,.2,3.6,0xdadada,3.4,0,-3.4);[2.5,3.2].forEach(y=>cy(g,.205,.35,0xc0392b,3.4,y,-3.4));
 const sm=[...Array(8)].map(()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:PUF,color:0xe4e4e4,transparent:true,depthWrite:false}));g.add(s);return s});A.push(t=>sm.forEach((s,i)=>{const a=(t*.3+i/8)%1;s.position.set(3.4+a*1.6,3.7+a*3.2,-3.4);s.scale.setScalar(.5+a*2.4);s.material.opacity=(1-a)*.45}));
 cy(g,.04,1.8,STEEL,4.5,0,-3);const fl=new THREE.Sprite(new THREE.SpriteMaterial({map:PUF,color:0xff8a2a,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));fl.position.set(4.5,1.95,-3);g.add(fl);A.push(t=>fl.scale.setScalar(.35+.1*Math.sin(t*17)+.05*Math.sin(t*29)));
 // char bunker
 bx(g,1.4,.5,.05,0x9a9a9a,4.2,0,-4.6);bx(g,.05,.5,.8,0x9a9a9a,3.5,0,-4.2);bx(g,.05,.5,.8,0x9a9a9a,4.9,0,-4.2);sp(g,.45,0x1c1c1c,4.2,.1,-4.3).scale.y=.6;
 // oil tanks in a bund, fuel tanker at the bay
 [[2.6,1.6],[4,1.6],[3.3,3.1]].forEach(([x,z])=>{cy(g,.6,1.3,WH,x,0,z);cy(g,.62,.12,0xd0d4d8,x,1.3,z,null,.35)});[[3.3,.9,3.4,.04],[3.3,3.9,3.4,.04],[1.4,2.4,.04,3],[5.1,2.4,.04,3]].forEach(([x,z,w,d])=>bx(g,w,.2,d,0xbfc3c6,x,0,z));
 const tk=truck(0xdfe4e8,true);tk.position.set(-.3,0,2.6);g.add(tk);
 // flow of material through the pipes
 const PT=[[1.9,2.8,-2],[3,2.8,-2],[3,.7,-2],[4.7,.7,-2],[4.7,.4,1.4]].map(p=>new THREE.Vector3(...p)),LN=PT.slice(1).map((p,i)=>p.distanceTo(PT[i])),TL=LN.reduce((a,b)=>a+b,0);
 const dots=[...Array(10)].map(()=>{const d=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),new THREE.MeshBasicMaterial({color:0xffb347,toneMapped:false}));flow.add(d);return d});
 A.push(t=>dots.forEach((d,i)=>{let s=((t*.5+i/10)%1)*TL,k=0;while(k<LN.length-1&&s>LN[k]){s-=LN[k];k++}d.position.lerpVectors(PT[k],PT[k+1],s/LN[k])}));
 // sorting & baling yard
 const mg=new THREE.Group();mg.position.set(30,0,12);m.add(mg);bx(mg,6,1.6,3,COR,-.6,0,-1.7);const r2=new THREE.Mesh(ROOF,MA(0x8d9aa5));r2.scale.set(3.3/1.732,.6/1.5,6.3);r2.rotation.y=Math.PI/2;r2.position.set(-.6,1.6,-1.7);r2.castShadow=true;mg.add(r2);bx(mg,1.6,1.2,.05,0x4a5560,-2,0,-.18);
 [0x2f6fd0,0xeee8da,0x3f9a4c,0xe0793a].forEach((c,k)=>[.4,1.5].forEach(z=>{for(let i=0;i<3;i++)bx(mg,.7,.5,.55,c,3.3+k*.85,i*.5,z)}));const t2=truck(0x2f8f4e);t2.position.set(-2,0,1.6);mg.add(t2);
 const hits=LABELS.map((l,i)=>{const h=new THREE.Mesh(new THREE.SphereGeometry(i?1.2:.01,8,6),new THREE.MeshBasicMaterial({visible:false}));h.position.set(l[1],l[2],l[3]);h.userData.i=i;m.add(h);return h});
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
const hemi=new THREE.HemisphereLight(0xcfe6ff,0x2b3a2a,.9),key=new THREE.DirectionalLight(0xfff1dc,2.4),rim=new THREE.DirectionalLight(0x6db7ff,.6);key.castShadow=true;key.shadow.mapSize.set(full?4096:2048,full?4096:2048);key.shadow.bias=-.0005;key.shadow.normalBias=.04;Object.assign(key.shadow.camera,{left:-56,right:56,top:56,bottom:-56,far:200});rim.position.set(-6,6,-10);S.add(hemi,key,rim);S.fog=new THREE.FogExp2(0xbfe4ff,.0055*(VW.fog??1));
// ---- city ----
 const bms=BMS,RX=[-36,-24,-12,0,12,24,36],RZ=[-30,-18,-6,6,18,30],RW=1.7,P=10.3,trees=[],lamps=[],AC=[0xe6c9a8,0xd9b99b,0xcfd8e0,0xe8dcc0,0xc7b8a8,0xb9c6d2],HC=[0xf4efe4,0xe8d2b0,0xd9b99b,0xc9d6c0,0xe6c8c0,0xeadfc8,0xdcc7a6],RC=[0xa8452f,0x8a3b2b,0x5b6470,0x6b4a3a,0xb85c3a],OC=[0xdde8f0,0xc9dfee,0xd6e6e0,0xbfd4e4],pick=a=>a[Math.floor(rnd()*a.length)],lawn=gm(5,4),lm=new THREE.MeshBasicMaterial({color:0xffd9a0,toneMapped:false});
 const gd=new THREE.Mesh(new THREE.PlaneGeometry(600,600),gm(120,120));gd.rotation.x=-Math.PI/2;gd.position.y=-.07;gd.receiveShadow=true;W.add(gd);
 const road=(hor,len,x,z)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(hor?len:RW,.03,hor?RW:len),M(0xffffff,{map:dash(hor,len),roughness:.9}));q.position.set(x,.015,z);q.receiveShadow=true;W.add(q)};
 RZ.forEach(z=>road(true,76,0,z));RX.forEach(x=>road(false,66,x,0));
 const zi=new THREE.InstancedMesh(new THREE.BoxGeometry(.3,.012,.09),M(0xf2f2f2,{roughness:.8}),RX.length*RZ.length*28);let zn=0;
 RX.forEach(x=>RZ.forEach(z=>{wb(RW,.034,RW,0x2a2f37,x,0,z);[[1,0],[-1,0],[0,1],[0,-1]].forEach(([p,q])=>{for(let i=-3;i<=3;i++){dm.position.set(x+p*(RW/2+.28)+(q?i*.22:0),.04,z+q*(RW/2+.28)+(p?i*.22:0));dm.rotation.y=q?Math.PI/2:0;dm.updateMatrix();zi.setMatrixAt(zn++,dm.matrix)}})}));zi.count=zn;W.add(zi);dm.rotation.y=0;
 const Zn=(a,b)=>a==5&&b==2?'plant':a==5&&b==3?'mrf':a==4&&b==2?'park':(a==1&&b==1)||(a==3&&b==3)?'school':a==0&&b==3?'hosp':(a==2||a==3)&&(b==1||b==2)?'office':(a>=3&&a<=4&&b<=1)||(a==2&&b>=3)||(a==4&&b>=3)?'apt':'res';
 for(let a=0;a<6;a++)for(let b=0;b<5;b++){const z0=Zn(a,b),cx=(RX[a]+RX[a+1])/2,cz=(RZ[b]+RZ[b+1])/2,G=new THREE.Group(),ind=z0=='plant'||z0=='mrf';G.position.set(cx,0,cz);W.add(G);
  wb(P,.1,P,ind?0x8e939a:0xc9c4ba,cx,-.1,cz);if(['res','school','hosp','park'].includes(z0))wb(P-1,.02,P-1,lawn,cx,0,cz);
  if(!ind){for(let k=-1;k<=1;k++){trees.push([cx+k*3.4,cz-4.7,.8+rnd()*.3],[cx+k*3.4,cz+4.7,.8+rnd()*.3],[cx-4.7,cz+k*3.4,.8+rnd()*.3],[cx+4.7,cz+k*3.4,.8+rnd()*.3])}[[-2.6,-4.95],[2.6,-4.95],[-2.6,4.95],[2.6,4.95],[-4.95,-2.6],[-4.95,2.6],[4.95,-2.6],[4.95,2.6]].forEach(([x,z])=>lamps.push([cx+x,cz+z]))}
  if(z0=='res')for(let i=0;i<4;i++)for(let j=0;j<4;j++){if(rnd()<.06)continue;const g=new THREE.Group(),x=(i-1.5)*2.5,z=(j-1.5)*2.5;g.position.set(x,.02,z);g.rotation.y=j<2?(j==0?Math.PI:0):(j==2?Math.PI:0);G.add(g);house(g,pick(HC),pick(RC));if(rnd()<.4)trees.push([cx+x+1.05,cz+z-.8,.7+rnd()*.4]);if(rnd()<.22){const k=car(pick(CC));k.position.set(.9,0,.95);g.add(k)}}
  if(z0=='apt')for(let i=0;i<2;i++)for(let j=0;j<2;j++){const g=new THREE.Group();g.position.set((i-.5)*5,0,(j-.5)*5);G.add(g);const h=blg(g,'a',3.6,5+Math.floor(rnd()*3),2.8,pick(AC));bx(g,3.7,.1,2.9,0x7b8088,0,h,0);cy(g,.28,.5,0xdfe3e8,.9,h+.1,.3);bx(g,.7,.4,.7,0xb7bcc3,-1,h+.1,-.5);bx(g,.9,.06,.4,0x555b63,0,.45,1.6)}
  if(z0=='office')[[0,0,3.4,3.4,16+Math.floor(rnd()*6)],[-3.4,3.2,2.8,2.6,9],[3.3,-3,2.6,2.6,11]].forEach(([x,z,w,d,n])=>{const g=new THREE.Group(),c=pick(OC);g.position.set(x,0,z);G.add(g);const h=blg(g,'o',w,n,d,c),t=new THREE.Group();t.position.y=h;g.add(t);const h2=blg(t,'o',w*.62,3,d*.62,c);cy(t,.03,1.2,0xd23a3a,0,h2,0)});
  if(z0=='school'){const g=new THREE.Group();g.position.set(0,.02,-2.6);G.add(g);blg(g,'a',6,3,1.7,0xf0d27a);bx(g,6.1,.12,1.8,0xa8382d,0,1.8,0);const w2=new THREE.Group();w2.position.set(-3.2,0,1.4);g.add(w2);blg(w2,'a',1.7,3,3.2,0xf0d27a);bx(w2,1.8,.12,3.3,0xa8382d,0,1.8,0);
   [[2.8,1.7,0x9c4a38,.03],[2.1,1.1,0x3f9a4c,.035]].forEach(([sx,sz,c,y])=>{const t=new THREE.Mesh(new THREE.CircleGeometry(1,40),M(c,{roughness:.95}));t.scale.set(sx,sz,1);t.rotation.x=-Math.PI/2;t.position.set(1.6,y+.02,2.4);G.add(t)});cy(G,.015,1.6,0xcfd4da,2.6,.02,-1.5);[[0xff9933,1.5],[0xffffff,1.4],[0x138808,1.3]].forEach(([c,y])=>bx(G,.4,.1,.02,c,2.8,y,-1.5))}
  if(z0=='hosp'){const g=new THREE.Group();g.position.set(0,.02,0);G.add(g);blg(g,'a',4,6,2.6,0xf4f6f8);bx(g,.62,.15,.02,0xd23a3a,0,2.6,1.31);bx(g,.15,.62,.02,0xd23a3a,0,2.36,1.31);bx(g,4.1,.1,2.7,0x9aa1a8,0,3.6,0)}
  if(z0=='park'){const p=new THREE.Mesh(new THREE.CircleGeometry(1.9,40),M(0x3b8fd0,{roughness:.04,metalness:.85}));p.rotation.x=-Math.PI/2;p.position.set(1.5,.04,1);G.add(p);for(let i=0;i<24;i++){const x=(rnd()-.5)*9,z=(rnd()-.5)*9;if(Math.hypot(x-1.5,z-1)>2.5)trees.push([cx+x,cz+z,.9+rnd()*.6])}}}
 // trees (instanced) and street lamps
 {const cg=new THREE.IcosahedronGeometry(.55,2).translate(0,1.15,0),tg=new THREE.CylinderGeometry(.05,.07,.8,6).translate(0,.4,0),ci=new THREE.InstancedMesh(cg,M(0xffffff,{roughness:.9}),trees.length),ti=new THREE.InstancedMesh(tg,M(0x5b4026),trees.length),gc=[0x2f7a45,0x3a8a4c,0x4a9a4e,0x2a6e3f,0x5aa24f];trees.forEach(([x,z,s],i)=>{dm.position.set(x,0,z);dm.scale.set(s,s*(.85+rnd()*.3),s);dm.updateMatrix();ci.setMatrixAt(i,dm.matrix);ti.setMatrixAt(i,dm.matrix);ci.setColorAt(i,new THREE.Color(gc[i%5]))});ci.castShadow=ti.castShadow=ci.receiveShadow=true;W.add(ci,ti);dm.scale.set(1,1,1)}
 {const pg=new THREE.CylinderGeometry(.025,.035,1.1,6).translate(0,.55,0),hg=new THREE.BoxGeometry(.28,.06,.12).translate(.1,1.12,0),pm=new THREE.InstancedMesh(pg,M(0x59636e),lamps.length),h2=new THREE.InstancedMesh(hg,lm,lamps.length);lamps.forEach(([x,z],i)=>{dm.position.set(x,0,z);dm.updateMatrix();pm.setMatrixAt(i,dm.matrix);h2.setMatrixAt(i,dm.matrix)});W.add(pm,h2)}
 // traffic: cars on every street, waste trucks on the main avenue heading for the plant
 let n=0;RZ.forEach(z=>[1,-1].forEach(dir=>{for(let q=0;q<2;q++){const k=car(CC[n++%8]),sd=2+rnd()*2,o=rnd()*76;k.position.set(0,0,z+dir*.4);if(dir<0)k.rotation.y=Math.PI;W.add(k);A.push(t=>{const u=(t*sd+o)%76;k.position.x=dir>0?u-38:38-u})}}));
 RX.forEach(x=>[1,-1].forEach(dir=>{const k=car(CC[n++%8]),sd=2+rnd()*2,o=rnd()*66;k.position.set(x+dir*.4,0,0);k.rotation.y=dir>0?-Math.PI/2:Math.PI/2;W.add(k);A.push(t=>{const u=(t*sd+o)%66;k.position.z=dir>0?u-33:33-u})}));
 [0,38].forEach(o=>{const k=truck(0x2f8f4e);k.position.set(0,0,6.4);W.add(k);A.push(t=>{k.position.x=((t*1.6+o)%76)-38})});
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
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(38,1,.1,700),home=full?[10,26,48]:[10,30,62];C.position.set(...home);
const world=buildWorld(S,full),model=buildModel(),rt=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,samples:4}),cp=new EffectComposer(R,rt),bl=new UnrealBloomPass(new THREE.Vector2(1,1),.35,.6,1.1);cp.addPass(new RenderPass(S,C));cp.addPass(bl);cp.addPass(new OutputPass());S.add(model);
const O=new OrbitControls(C,R.domElement);O.target.set(12,1.5,0);O.enableDamping=true;O.enablePan=full;O.screenSpacePanning=false;O.minDistance=5;O.maxDistance=130;O.maxPolarAngle=1.5;O.autoRotate=!full;O.autoRotateSpeed=1.2;O.enableZoom=full;O.update();O.saveState();
let tags=[],lines=[],lay,cap,tbtn,fbtn,abtn,slider,tour=-1,tmr,goalT,goalP,act=-1,hv=-1,VW=window.CFG?.viewer||{},auto=VW.autoSun!==false,u=VW.startSun??.03,cin=null,Us=-1,ue=-9;
const hide=()=>{act=-1;if(cap)cap.hidden=true;say('onSelect',-1)},
 stop=()=>{if(tour<0)return;tour=-1;clearInterval(tmr);if(tbtn)tbtn.textContent='Start tour';say('onTour',false)},
 show=(i,pre)=>{act=i;const l=LABELS[i];goalT=new THREE.Vector3(l[1],Math.max(.5,l[2]*.6),l[3]);goalP=new THREE.Vector3(l[1]+l[4],l[2]+l[5],l[3]+l[6]);
  if(cap){cap.textContent='';const h=document.createElement('div');h.className='th';h.textContent=pre+l[0];const p=document.createElement('p');p.textContent=l[7];cap.append(h,p);cap.hidden=false}say('onSelect',i,pre)},
 startTour=()=>{if(tour>=0){stop();return}if(tbtn)tbtn.textContent='Stop tour';say('onTour',true);const step=()=>{tour=(tour+1)%TOUR.length;show(TOUR[tour],`${tour+1} / ${TOUR.length} · `)};tour=-1;step();tmr=setInterval(step,5500)},
 toggleFlow=()=>{const f=model.userData.flow;f.visible=!f.visible;if(fbtn)fbtn.textContent='Flow: '+(f.visible?'on':'off');say('onFlow',f.visible);return f.visible},
 cityView=()=>{stop();hide();goalT=new THREE.Vector3(2,0,0);goalP=new THREE.Vector3(6,44,72)},
 reset=()=>{stop();hide();goalT=goalP=null;O.reset()},
 setAuto=b=>{auto=b;if(abtn)abtn.textContent='Auto: '+(b?'on':'off')};
const V3=a=>new THREE.CatmullRomCurve3(a.map(p=>new THREE.Vector3(...p))),CP=V3([[-40,12,46],[-18,6,34],[6,4,22],[22,5,14],[36,8,6],[26,22,36]]),CL=V3([[-20,3,10],[0,2,6],[14,2,2],[28,2,-1],[31,2,-2],[22,0,0]]),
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
 tbtn=btn('Start tour',startTour);fbtn=btn('Flow: on',toggleFlow);btn('City view',cityView);btn('Reset view',reset);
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
const move=c=>{stop();hide();goalT=goalP=null;cin=null;document.body.classList.remove('cine');const o=C.position.clone().sub(O.target),p=new THREE.Spherical().setFromVector3(o);p.theta+=c.da*2;p.phi=Math.min(1.5,Math.max(.12,p.phi+c.dp*1.2));p.radius=Math.min(130,Math.max(5,p.radius*(c.a==='zoom'?c.k:1)));C.position.copy(O.target).add(o.setFromSpherical(p))};
const dispose=()=>{clearInterval(tmr);cancelAnimationFrame(raf);ro.disconnect();O.dispose();cp.dispose();R.dispose();R.forceContextLoss();el.textContent='';if(OV!==el)OV.textContent=''};
return Object.assign(dispose,{move,unfold:()=>{Us=clock.getElapsedTime()},cinematic:cinema,focus:i=>{stop();show(i,'')},tour:startTour,flow:toggleFlow,city:cityView,reset,clear:hide,setSun:x=>{setAuto(false);u=x},auto:setAuto})}
