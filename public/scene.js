import*as THREE from 'three';import{OrbitControls}from 'three/addons/controls/OrbitControls.js';
const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.7,metalness:0,...o});
const add=(g,geo,c,x,y,z,o)=>{const m=new THREE.Mesh(geo,M(c,o));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m};
const bx=(g,w,h,d,c,x,y,z,o)=>add(g,new THREE.BoxGeometry(w,h,d),c,x,y+h/2,z,o);
const cy=(g,r,h,c,x,y,z,o)=>add(g,new THREE.CylinderGeometry(r,r,h,20),c,x,y+h/2,z,o);
const tree=(g,x,z,s=1)=>{cy(g,.09*s,.5*s,0x6b4a2b,x,0,z);add(g,new THREE.ConeGeometry(.5*s,1.3*s,7),0x2f7a45,x,.5*s+.65*s,z)};
const car=(g,x,z,c,r=0)=>{const k=new THREE.Group();bx(k,.95,.22,.5,c,0,.03,0);bx(k,.5,.2,.44,c,-.05,.25,0);k.position.set(x,0,z);k.rotation.y=r;g.add(k)};
const sign=()=>{const c=document.createElement('canvas');c.width=640;c.height=160;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,640,160);x.fillStyle='#0b2a55';x.textAlign='center';x.font='62px HB,system-ui,sans-serif';x.fillText('Plastic to Progress',320,86);x.font='34px HB,system-ui,sans-serif';x.fillText('Reduce   Recycle   Reuse',320,134);return new THREE.CanvasTexture(c)};
// [text, anchor xyz, label offset xyz]
const LABELS=[['City',-6.4,3.1,-3.3,-1.6,1.4,-.6],['Segregation',-6.1,.95,.9,-1.8,1.8,1.2],['Plastic Collection',-1.9,2,-3.5,-1.2,2.2,-.8],['Landfill',-1.2,.4,-.2,-.8,2.2,2.6],['Pyrolysis Plant',4.1,1.8,-3,-.5,2.6,-.6],['Shredder',4.1,.8,-1.9,-2.2,1.4,2.2],['Condenser',6.4,.5,-3.4,1.3,2.6,.4],['Byproducts',5.3,.55,-.8,1.2,2.6,.6],['Refined Fuel',6.6,.85,-.2,1.8,1,1.8],['Heat & Energy',2.9,2.1,-.5,-.9,2.4,1.2],['Shredded Plastic Flakes',2.9,.2,.5,-1,1.5,2.6]];
export function buildModel(){const m=new THREE.Group();
bx(m,16,.3,11,0x3aa84f,0,-.3,0);bx(m,15.6,.03,1.2,0x20252f,0,0,3.6);bx(m,1,.03,8.4,0x20252f,1.5,0,-.6);
for(let x=-7;x<=7;x+=1.6)bx(m,.7,.035,.07,0xffffff,x,0,3.6);for(let z=-4;z<=3;z+=1.4)bx(m,.07,.035,.6,0xffffff,1.5,0,z);
bx(m,16,4.3,.15,0x2f80d6,0,0,-5.2);const p=new THREE.Mesh(new THREE.PlaneGeometry(5,1.25),new THREE.MeshBasicMaterial({map:sign()}));p.position.set(0,3.2,-5.1);m.add(p);
// city
bx(m,1.2,3,1.2,0xf2d34b,-6.4,0,-3.3);bx(m,1.1,2.2,1,0xe0663f,-5.1,0,-3.5);bx(m,.8,1,.8,0x6ec6e8,-4.9,0,-2.7);
bx(m,2.4,1.1,1.2,0xf1f4f7,-4.2,0,-1.6);bx(m,2.6,.3,1.4,0x4aa8d8,-4.2,1.1,-1.6);bx(m,1.7,1.1,1.2,0xf3d46a,-6.3,0,-1.2);bx(m,1.9,.25,.9,0xf08a4b,-6.3,1.1,-.7);
[[-6.9,0xc23a3a],[-6.1,0x23346b],[-5.3,0x2f7a4a]].forEach(([x,c])=>cy(m,.45,.9,c,x,0,.9));
// collection + landfill
bx(m,3,.15,1.6,0x2b2f38,-1.9,1.9,-3.5);[[-3.2,-4.1],[-.6,-4.1],[-3.2,-2.9],[-.6,-2.9]].forEach(([x,z])=>bx(m,.1,1.9,.1,0x2b2f38,x,0,z));
[[-2.6,0xe0743a],[-1.9,0x3f8fd8],[-1.2,0x3a9a55]].forEach(([x,c])=>bx(m,.55,.8,.5,c,x,0,-3.5));
bx(m,.9,1.3,.9,0xd2552f,.3,0,-3.4);cy(m,.17,2.6,0x15181d,-.1,0,-4.2);cy(m,.17,2.2,0x15181d,.4,0,-4.3);
bx(m,4.2,.35,2.6,0x8a4f2b,-1.2,0,-.2);bx(m,3.8,.05,2.2,0xbfe3c4,-1.2,.3,-.2);
// pyrolysis plant
bx(m,3.4,1.5,2.2,0x9a5a34,4.1,0,-3);bx(m,3.7,.25,2.5,0x6a7078,4.1,1.5,-3);bx(m,2.4,.6,.05,0x7fd0e8,4.1,.5,-1.88,{transparent:true,opacity:.75});
[0,.15,.3].forEach(y=>cy(m,.55,.15,0x6b3f2a,6.4,y,-3.4));cy(m,.17,3.2,0x15181d,6.8,0,-3.9);cy(m,.17,2.7,0x15181d,7.3,0,-3.6);bx(m,1.2,.3,.9,0xe5b93f,6.4,0,-2.4);
// energy, vials, fuel
bx(m,2.4,.12,1.8,0x3a3f47,2.9,0,-.2);cy(m,.28,2,0x15181d,2.5,.12,-.5);cy(m,.28,2,0x15181d,3.1,.12,-.5);bx(m,1.4,.05,.9,0x58c1f0,2.9,.12,.5);
[[4.7,0xd9a441],[5.3,0x58b8f0],[5.9,0x1b1b1b]].forEach(([x,c])=>{cy(m,.22,.45,c,x,0,-.8,{transparent:true,opacity:.9});cy(m,.24,.1,0xffffff,x,.45,-.8)});
cy(m,.35,.8,0xa23a2c,6.6,0,-.2);add(m,new THREE.ConeGeometry(.16,.55,10),0x58c1f0,5.6,.3,.3,{emissive:0x2b9be0,emissiveIntensity:.8});
// life
[[-7.2,2.6,1.1],[-7.4,-.5,.9],[-3.5,1.2,.8],[.2,2.2,.8],[.2,-1.8,.8],[7.4,2.3,1],[7.3,.8,.8],[-4.7,2.4,.9],[5.2,2.4,.7]].forEach(([x,z,s])=>tree(m,x,z,s));
car(m,-5.5,3.6,0xd33a3a);car(m,-3.4,3.6,0xe8c23a);car(m,2.8,3.6,0x5a8a5a);car(m,5.6,3.6,0x2a50d0);car(m,1.5,1.2,0x3caa4a,Math.PI/2);
return m}
export function mountViewer(el,full){
const R=new THREE.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;el.append(R.domElement);
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(38,1,.1,100),home=[0,full?9:11,full?17:19];C.position.set(...home);
S.add(new THREE.HemisphereLight(0xffffff,0x2a3b55,1.1));const d=new THREE.DirectionalLight(0xffffff,2.2);d.position.set(6,12,8);d.castShadow=true;d.shadow.mapSize.set(2048,2048);Object.assign(d.shadow.camera,{left:-12,right:12,top:12,bottom:-12});S.add(d);
const g=new THREE.GridHelper(36,36,0x2d6fb5,0x1a3c66);g.position.y=-.32;S.add(g,buildModel());
const O=new OrbitControls(C,R.domElement);O.target.set(0,1,0);O.enableDamping=true;O.enablePan=false;O.minDistance=8;O.maxDistance=30;O.maxPolarAngle=1.45;O.autoRotate=!full;O.autoRotateSpeed=1.4;O.enableZoom=full;O.update();O.saveState();
let lay,lines=[],tags=[];
if(full){lay=document.createElementNS('http://www.w3.org/2000/svg','svg');lay.setAttribute('class','ov');el.append(lay);
 LABELS.forEach(l=>{const t=document.createElement('div');t.className='lb';t.textContent=l[0];el.append(t);tags.push(t);const n=document.createElementNS(lay.namespaceURI,'line'),c=document.createElementNS(lay.namespaceURI,'circle');c.setAttribute('r',3);lay.append(n,c);lines.push([n,c])});
 const b=document.createElement('button');b.className='rs';b.textContent='Reset view';b.onclick=()=>{O.reset()};el.append(b)}
const v=new THREE.Vector3();let w=1,h=1,raf;
const px=(x,y,z)=>{v.set(x,y,z).project(C);return[(v.x*.5+.5)*w,(-v.y*.5+.5)*h]};
const ro=new ResizeObserver(()=>{w=el.clientWidth||1;h=el.clientHeight||1;R.setSize(w,h);C.aspect=w/h;C.updateProjectionMatrix()});ro.observe(el);
(function loop(){raf=requestAnimationFrame(loop);O.update();R.render(S,C);
 if(full)LABELS.forEach((l,i)=>{const a=px(l[1],l[2],l[3]),b=px(l[1]+l[4],l[2]+l[5],l[3]+l[6]),[n,c]=lines[i];
  n.setAttribute('x1',a[0]);n.setAttribute('y1',a[1]);n.setAttribute('x2',b[0]);n.setAttribute('y2',b[1]);c.setAttribute('cx',a[0]);c.setAttribute('cy',a[1]);tags[i].style.transform=`translate(${b[0]}px,${b[1]}px) translate(-50%,-100%)`})})();
return()=>{cancelAnimationFrame(raf);ro.disconnect();O.dispose();R.dispose();R.forceContextLoss();el.textContent=''}}
