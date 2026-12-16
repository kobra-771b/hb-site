import*as THREE from 'three';
let s=5;const r=()=>(s=s*16807%2147483647)/2147483647;
const cv=(w,h,f,a=1,b=a,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(a,b);t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t};
const fill=(x,w,h,c)=>{x.fillStyle=c;x.fillRect(0,0,w,h)};
const grain=(x,w,h,n,a,k=1)=>{for(let i=0;i<n;i++){const v=r()*255|0;x.fillStyle=`rgba(${v},${v},${v},${a})`;x.fillRect(r()*w,r()*h,k+r()*k,k+r()*k)}};
// Procedural PBR-style surface textures (no image files): every map is painted on a canvas
export const T={
plaster:cv(256,256,(x,w,h)=>{fill(x,w,h,'#dcdcd8');grain(x,w,h,9000,.1);for(let i=0;i<34;i++){x.fillStyle=`rgba(70,60,50,${.02+r()*.04})`;x.fillRect(r()*w,0,4+r()*26,h)}x.strokeStyle='rgba(0,0,0,.16)';x.lineWidth=2;x.strokeRect(1,1,w-2,h-2)}),
brick:cv(256,256,(x,w,h)=>{fill(x,w,h,'#6e5f55');for(let j=0;j<16;j++)for(let i=-1;i<8;i++){const l=40+r()*30|0;x.fillStyle=`rgb(${l+95},${l*.55+45|0},${l*.4+35|0})`;x.fillRect(i*32+(j%2?16:0)+1,j*16+1,30,14)}grain(x,w,h,7000,.12)}),
tar:cv(128,128,(x,w,h)=>{fill(x,w,h,'#4b4e53');grain(x,w,h,3000,.25,1)},2),
tin:cv(128,128,(x,w,h)=>{for(let i=0;i<16;i++){x.fillStyle=i%2?'#aab2ba':'#7f878f';x.fillRect(i*8,0,8,h)}grain(x,w,h,1500,.1)}),
steel:cv(128,128,(x,w,h)=>{fill(x,w,h,'#b5bcc4');for(let i=0;i<900;i++){const v=150+r()*90|0;x.fillStyle=`rgba(${v},${v},${v+6},.25)`;x.fillRect(0,r()*h,w,1)}}),
wood:cv(256,256,(x,w,h)=>{fill(x,w,h,'#5b3a29');for(let i=0;i<260;i++){x.fillStyle=`rgba(${r()<.5?'30,15,8':'130,88,55'},${.06+r()*.12})`;x.fillRect(0,r()*h,w,1+r()*2)}}),
dirt:cv(256,256,(x,w,h)=>{fill(x,w,h,'#7a5a3c');grain(x,w,h,8000,.2,2)}),
asphalt:(hor,len)=>cv(128,128,(x,w,h)=>{fill(x,w,h,'#2b2e34');grain(x,w,h,2600,.22);grain(x,w,h,500,.25,2);x.fillStyle='rgba(236,236,225,.9)';hor?x.fillRect(8,60,56,5):x.fillRect(60,8,5,56);x.fillStyle='rgba(255,255,255,.2)';hor?(x.fillRect(0,4,w,2),x.fillRect(0,h-6,w,2)):(x.fillRect(4,0,2,h),x.fillRect(w-6,0,2,h))},hor?len/3.2:1,hor?1:len/3.2),
grass:(a,b)=>cv(256,256,(x,w,h)=>{fill(x,w,h,'#3f9a47');for(let i=0;i<14;i++){x.fillStyle=`rgba(20,70,30,${.05+r()*.08})`;x.beginPath();x.arc(r()*w,r()*h,20+r()*40,0,7);x.fill()}for(let i=0;i<2400;i++){const g=r();x.fillStyle=g<.4?'rgba(20,80,35,.35)':g<.8?'rgba(140,215,110,.3)':'rgba(200,190,90,.18)';x.fillRect(r()*w,r()*h,1+r()*2,2+r()*4)}},a,b),
facade:(lit,rows)=>{s=11;const t=cv(128,256,(x,w,h)=>{fill(x,w,h,lit?'#000':'#cfd3d6');for(let i=0;i<4;i++)for(let j=0;j<8;j++){const on=r()<.3,X=9+i*30,Y=9+j*30;if(lit){x.fillStyle=on?'#ffd98a':'#000';x.fillRect(X,Y,20,22)}else{const g=x.createLinearGradient(X,Y,X+20,Y+22);g.addColorStop(0,on?'#e4f2fb':'#7da3c2');g.addColorStop(1,on?'#9cc7e6':'#27405a');x.fillStyle='#8b9096';x.fillRect(X-2,Y-2,24,26);x.fillStyle=g;x.fillRect(X,Y,20,22);x.fillStyle='rgba(255,255,255,.35)';x.fillRect(X,Y,20,2);x.fillStyle='#8b9096';x.fillRect(X+9,Y,2,22)}}if(!lit)grain(x,w,h,1800,.07)});t.repeat.set(1,rows);return t}
};
