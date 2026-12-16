import * as T from 'three';import{G,hex,mix}from'./models.js';
export const HALF=112,RAD=100;const N=2*HALF+1;
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function noise(r){const g=new Float32Array(65536).map(()=>r());const at=(x,y)=>g[((y&255)<<8)|(x&255)];return(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return(at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v}}
// caústicas en mosaico, hechas una sola vez
function caustic(){const s=128,d=new Uint8Array(s*s*4);for(let y=0;y<s;y++)for(let x=0;x<s;x++){const px=x/s*6.2832-250,py=y/s*6.2832-250;let ix=px,iy=py,c=1;for(let n=0;n<5;n++){const t=.9*(1-3.5/(n+1));const a=px+Math.cos(t-ix)+Math.sin(t+iy),b=py+Math.sin(t-iy)+Math.cos(t+ix);ix=a;iy=b;c+=1/Math.hypot(px/(Math.sin(ix+t)/.005),py/(Math.cos(iy+t)/.005))}c/=5;c=1.17-Math.pow(c,1.4);const v=Math.min(255,Math.pow(Math.abs(c),8)*255);d.set([v,v,v,255],(y*s+x)*4)}
  const t=new T.DataTexture(d,s,s);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
function grain(){const s=64,d=new Uint8Array(s*s*4),r=rng(5);for(let i=0;i<s*s;i++){const q=r();const v=q>.93?150:q<.07?104:120+r()*14;d.set([v,v,v,255],i*4)}const t=new T.DataTexture(d,s,s);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.NearestFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
export const FOG=`uniform vec3 fTop,fBot;uniform float fK;vec3 fogc(vec3 d){return mix(fBot,fTop,smoothstep(-.12,.75,d.y));}
vec3 fogit(vec3 c,vec3 wp){vec3 v=wp-cameraPosition;float l=length(v);float f=1.-exp(-pow(l*fK,1.6));return mix(c,fogc(v/l),f);}`;
export class World{
  constructor(scene){this.scene=scene;this.h=new Float32Array(N*N);this.root=new T.Group;scene.add(this.root);this.U={fTop:{value:new T.Vector3},fBot:{value:new T.Vector3},fK:{value:.012},tm:{value:0},sun:{value:new T.Vector3(1,1,1)},amb:{value:new T.Vector3(1,1,1)},cau:{value:.5},ct:{value:caustic()},gt:{value:grain()}};
    const mk=(inst)=>new T.ShaderMaterial({side:inst?T.DoubleSide:T.FrontSide,uniforms:this.U,defines:inst?{INST:1}:{},vertexShader:`attribute vec3 color;varying vec3 vC,vN,vW;uniform float tm;
#ifdef INST
attribute float sway;attribute vec3 itint;
#endif
void main(){vC=color;vec4 w;
#ifdef INST
vC*=itint;w=modelMatrix*instanceMatrix*vec4(position,1.);float ph=tm*1.3+w.x*.35+w.z*.3;float k=sway*position.y;w.x+=sin(ph+position.y*.5)*k*.16;w.z+=cos(ph*.8+position.y*.4)*k*.12;vN=mat3(instanceMatrix)*normal;
#else
w=modelMatrix*vec4(position,1.);vN=mat3(modelMatrix)*normal;
#endif
vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader:`varying vec3 vC,vN,vW;uniform float tm,cau;uniform vec3 sun,amb;uniform sampler2D ct,gt;${FOG}
void main(){
#ifdef DI
vec2 gg=floor(gl_FragCoord.xy);if(mod(gg.x+gg.y*2.,4.)>0.5)discard;
#endif
#ifdef INST
float cd=distance(vW,cameraPosition);if(cd<11.){vec2 gq=floor(gl_FragCoord.xy);if(mod(gq.x+gq.y*2.,4.)/4.>=(cd-4.)/7.)discard;}
#endif
vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;float d=dot(n,normalize(vec3(.35,.9,.25)));float s=smoothstep(-.1,.12,d)*.26+smoothstep(.45,.65,d)*.24+.06;
vec3 c=vC*(amb*.52+sun*s);
#ifndef INST
c*=texture2D(gt,vW.xz*.13).r*2.1;
#endif
float a=min(texture2D(ct,vW.xz*.075+vec2(tm*.016,tm*.011)).r,texture2D(ct,vW.xz*.062-vec2(tm*.013,-tm*.012)+.37).r);c+=sun*a*cau*max(0.,n.y)*1.15*(vC*.7+.3);
gl_FragColor=vec4(fogit(c,vW),1.);}`});
    this.mT=mk(0);this.mP=mk(1);this.mD=mk(0);this.mD.side=T.DoubleSide;this.mF=mk(0);this.mF.side=T.DoubleSide;this.mF.defines={DI:1};
    this.dome=new T.Mesh(new T.SphereGeometry(300,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:this.U,vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,fragmentShader:`varying vec3 d;uniform float tm;${FOG}void main(){vec3 v=normalize(d);vec3 c=fogc(v);float a=atan(v.z,v.x);float r=sin(a*9.+tm*.11)*sin(a*5.-tm*.08)+sin(a*17.+tm*.05)*.4;c+=fTop*max(0.,r)*smoothstep(.0,.6,v.y)*.22;c+=smoothstep(.75,1.,v.y)*.25*fTop;gl_FragColor=vec4(c,1.);}`}));this.dome.frustumCulled=false;this.dome.renderOrder=-1;scene.add(this.dome);
    this.geoms={}}
  H(x,z){const u=Math.min(N-1.001,Math.max(0,x+HALF)),v=Math.min(N-1.001,Math.max(0,z+HALF)),i=u|0,j=v|0,a=u-i,b=v-j,h=this.h,k=j*N+i;return(h[k]*(1-a)+h[k+1]*a)*(1-b)+(h[k+N]*(1-a)+h[k+N+1]*a)*b}
  build(mi,M,seed,detail=1){
    this.root.traverse(o=>{if(o.isMesh&&o.geometry)o.geometry.dispose()});this.root.clear();const R=rng(seed),n1=noise(R),n2=noise(R),n3=noise(R);const aa=R()*6.283,A=this.arena={x:Math.cos(aa)*57,z:Math.sin(aa)*57,r:27};this.M=M;this.R=R;const U=this.U;U.fTop.value.set(...M.top);U.fBot.value.set(...M.bot);U.fK.value=M.fog;U.sun.value.set(...M.sun);U.amb.value.set(...M.amb);U.cau.value=M.cau;
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i-HALF,z=j-HALF,r=Math.hypot(x,z);let h=(n1(x/19,z/19)-.5)*3.4+(n1(x/7+40,z/7)-.5)*.9;const p=n2(x/30+9,z/30+3)*.8+n2(x/12,z/12+70)*.2,w=.015+.2*Math.pow(n3(x/26,z/26),2);const c=sm(13,24,r);h+=c*(sm(.53-w,.53+w,p)*5+sm(.68-w*.8,.68+w*.8,p)*5);h*=.35+.65*c;const ad=Math.hypot(x-A.x,z-A.z);h=h*(.06+.94*sm(26,38,ad))+2*(1-sm(26,38,ad));h+=Math.pow(Math.max(0,r-RAD),1.25)*1.9;this.h[j*N+i]=h}
    // terreno con caras planas
    const st=2,pos=[],nor=[],col=[];const rk=M.rock,sd=M.sand,hi=M.hi;const H=(x,z)=>this.H(x,z);
    for(let z=-HALF;z<HALF;z+=st)for(let x=-HALF;x<HALF;x+=st){const a=[x,H(x,z),z],b=[x+st,H(x+st,z),z],c=[x+st,H(x+st,z+st),z+st],d=[x,H(x,z+st),z+st];const alt=((x/st+z/st)&1);for(const t of alt?[[a,d,c],[a,c,b]]:[[a,d,b],[b,d,c]]){const[p,q,s]=t;let nx=(q[1]-p[1])*(s[2]-p[2])-(q[2]-p[2])*(s[1]-p[1]),ny=(q[2]-p[2])*(s[0]-p[0])-(q[0]-p[0])*(s[2]-p[2]),nz=(q[0]-p[0])*(s[1]-p[1])-(q[1]-p[1])*(s[0]-p[0]);const l=Math.hypot(nx,ny,nz);nx/=l;ny/=l;nz/=l;const y=(p[1]+q[1]+s[1])/3;let k=sm(.9,.72,ny);const v=(R()-.5)*.05;let cc=mix(sd,hi,sm(3,7,y)*.75+sm(.6,.75,n3(x/9,z/9))*.35);cc=mix(cc,rk,k);for(const o of t){pos.push(...o);nor.push(nx,ny,nz);col.push(cc[0]+v,cc[1]+v,cc[2]+v)}}}
    const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));const m=new T.Mesh(g,this.mT);m.frustumCulled=false;this.root.add(m);
    this.cols=[];this.pois=[{x:A.x,z:A.z,r:29,ar:1}];
    const spot=(min,gap,flat=1,ar=0)=>{for(let k=0;k<60;k++){const a=R()*6.283,r=min+Math.sqrt(R())*(RAD-8-min),x=Math.cos(a)*r,z=Math.sin(a)*r;if(flat){const e=1.5,q=H(x,z);if(Math.abs(H(x+e,z)-q)+Math.abs(H(x-e,z)-q)+Math.abs(H(x,z+e)-q)+Math.abs(H(x,z-e)-q)>2.2)continue}if(this.pois.some(p=>!(ar&&p.ar)&&Math.hypot(p.x-x,p.z-z)<gap+(p.r||0)))continue;return{x,z}}return null};this.spot=spot;
    const P=PROPS(M);
    const add=(gx,list,sway)=>{if(!list.length)return;const b=gx.toB?gx.toB():gx;const im=new T.InstancedMesh(b,this.mP,list.length),o=new T.Object3D,sw=new Float32Array(list.length).fill(sway),ti=new Float32Array(list.length*3);list.forEach((l,i)=>{o.position.set(l.x,l.y,l.z);o.rotation.set(l.rx||0,l.ry||0,l.rz||0);o.scale.set(l.s,l.sy||l.s,l.s);o.updateMatrix();im.setMatrixAt(i,o.matrix);ti.set(l.t||[1,1,1],i*3)});b.setAttribute('sway',new T.InstancedBufferAttribute(sw,1));b.setAttribute('itint',new T.InstancedBufferAttribute(ti,3));im.frustumCulled=false;this.root.add(im);return im};this.add=add;
    const L={};for(const k in P)L[k]=[];
    const put=(k,n,min,s0,s1,o={})=>{for(let i=0;i<n;i++){const q=spot(min,o.gap||0,o.flat??0,o.ar);if(!q)continue;const s=s0+R()*(s1-s0);const l={x:q.x,z:q.z,y:H(q.x,q.z)-(o.sink||.1)*s,s,ry:R()*6.28,t:o.t?o.t[R()*o.t.length|0]:[.9+R()*.2,.9+R()*.2,.9+R()*.2]};if(o.sy)l.sy=s*(o.sy[0]+R()*(o.sy[1]-o.sy[0]));L[k].push(l);if(o.col)this.cols.push({x:q.x,z:q.z,r:o.col*s,top:l.y+(o.top||2)*(l.sy||s)});if(o.poi)this.pois.push({x:q.x,z:q.z,r:o.poi*s})}};
    const D=detail;put('rock',M.rock2,12,1.4,4.4,{col:.85,top:1.2,gap:3,sink:.3,poi:.8,sy:[.8,1.7]});put('arch',M.glow?5:4,26,1.4,2.1,{gap:9,flat:1,poi:3});if(M.ribs)put('ribs',M.ribs,18,1.1,2.2,{gap:6,flat:1,poi:3,t:[[1,1,1]]});put('ruin',M.ruin,18,1,1.7,{col:.55,top:5,gap:3,poi:.7,flat:1});
    const ct=M.glow?[[.3,1.2,1.3],[.9,.45,1.4],[.4,.7,1.5],[1.3,.5,1]]:[[1,.42,.42],[1,.65,.25],[.95,.45,.85],[.6,.5,1],[1,.85,.4]];
    put('branch',M.cor*D|0,9,.9,2.3,{t:ct,flat:1});put('brain',M.cor*.4*D|0,9,.7,1.8,{t:ct,sink:.25});put('tubes',M.cor*.6*D|0,9,.7,1.7,{t:ct,flat:1});put('fan',M.cor*.5*D|0,9,.9,2.1,{t:ct,flat:1});put('star',26,6,.4,.8,{t:ct,flat:1,ar:1});put('peb',150*D|0,5,.2,.7,{ar:1});put('grass',420*D|0,5,.7,1.5,{ar:1,t:M.glow?[[.25,.8,.9],[.4,.5,1]]:[[.35,.8,.4],[.5,.85,.35],[.25,.65,.5]]});
    for(let c=0;c<M.kelp/9;c++){const q=spot(14,5);if(!q||Math.hypot(q.x-A.x,q.z-A.z)<40)continue;for(let i=0;i<9;i++){const x=q.x+(R()-.5)*9,z=q.z+(R()-.5)*9;L.kelp.push({x,z,y:H(x,z)-.2,s:1+R()*.5,sy:.9+R()*1.1,ry:R()*6,t:M.glow?[.3,.6,1]:[.8+R()*.3,1,.7]})}}
    for(const k in L)add(P[k],L[k],k==='kelp'?.55:k==='grass'?.9:k==='fan'?.16:0);
    if(M.ships){const l=[];for(let i=0;i<M.ships;i++){const q=spot(26,11,1)||spot(22,6,0);if(!q)continue;const s=1.5+R()*.9;l.push({x:q.x,z:q.z,y:H(q.x,q.z)-.8,s,ry:R()*6,rz:(R()-.5)*.6});this.pois.push({x:q.x,z:q.z,r:9})}this.add(SHIP(),l,0)}
  }
}
G.prototype.toB=function(){const b=new T.BufferGeometry;b.setAttribute('position',new T.Float32BufferAttribute(this.p,3));b.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));b.setAttribute('color',new T.Float32BufferAttribute(this.c,3));return b};
function lump(rx,ry,rz,c,sd,am=.22,seg=9){const r=rng(sd),g=new G,o={};g.ball(0,0,0,rx,ry,rz,c,seg);const q=new G;for(let i=0;i<g.p.length;i+=9){const P=[0,3,6].map(k=>{const a=[g.p[i+k],g.p[i+k+1],g.p[i+k+2]],h=a.map(v=>v.toFixed(2)).join();const f=o[h]??(o[h]=1+(r()-.5)*2*am);return a.map(v=>v*f)});q.tri(P[0],P[1],P[2],[g.c[i],g.c[i+1],g.c[i+2]])}return q}
function PROPS(M){const w=[1,1,1],k=M.rock,P={};const lit=mix(k,[1,1,1],.12);
  P.rock=lump(1,1,1,n=>n[1]>.5?mix(k,M.hi,.55):lit,3);P.peb=lump(1,.7,1,lit,8,.15,6);P.brain=lump(1,.75,1,n=>Math.sin(n[0]*14+Math.sin(n[2]*9)*2)>0?w:[.78,.72,.78],4,.06,14);
  let g=new G;const br=(x,y,z,a,t,l,r,d)=>{const nx=x+Math.cos(a)*Math.sin(t)*l,ny=y+Math.cos(t)*l,nz=z+Math.sin(a)*Math.sin(t)*l;g.tube([[x,y,z],[nx,ny,nz]],r,r*.72,d>1?w:[.82,.8,.82],5);if(d<2)for(let i=0;i<3;i++)br(nx,ny,nz,a+i*2.1+d,.35+.25*d+i*.06,l*.74,r*.72,d+1);else g.ball(nx,ny,nz,r*1.1,r*1.1,r*1.1,[1.15,1.15,1.1],5)};for(let i=0;i<3;i++)br(0,0,0,i*2.1,.35,.55,.13,0);P.branch=g;
  g=new G;[[0,0,1.3,.2],[.35,.1,.9,.17],[-.28,.25,1.05,.18],[.05,-.36,.7,.16],[-.35,-.2,.6,.15]].forEach(([x,z,h,r])=>{g.tube([[x,0,z],[x*1.1,h*.5,z*1.1],[x*1.25,h,z*1.25]],r*.75,r,u=>mix([.7,.68,.72],w,u),8);g.ball(x*1.25,h,z*1.25,r*.8,.03,r*.8,[.2,.12,.2],8)});P.tubes=g;
  g=new G;for(let i=-4;i<=4;i++){const a=i*.2,p=[];for(let q=0;q<4;q++)p.push([Math.sin(a)*q*.45,q*.42*Math.cos(a*.8)+.05,0]);g.tube(p,.05,.03,w,4)}const fp=[[0,.1,0]];for(let i=-4;i<=4;i++){const a=i*.2;fp.push([Math.sin(a)*1.32,1.24*Math.cos(a*.8)+.05,0])}g.fin(fp,[.75,.7,.75],[.95,.9,.95]);P.fan=g;
  g=new G;for(let i=0;i<5;i++){const a=i/5*6.283,b=a+.63,c=a-.63;g.tri([0,.25,0],[Math.cos(a),.05,Math.sin(a)],[Math.cos(c)*.4,.08,Math.sin(c)*.4],w);g.tri([0,.25,0],[Math.cos(b)*.4,.08,Math.sin(b)*.4],[Math.cos(a),.05,Math.sin(a)],[.85,.85,.85])}P.star=g;
  g=new G;for(let i=0;i<6;i++){const a=i*1.05,x=Math.cos(a)*.22,z=Math.sin(a)*.22,dx=Math.cos(a+1)*.06,dz=Math.sin(a+1)*.06,h=.6+(i%3)*.25;g.tri([x-dx,0,z-dz],[x+dx,0,z+dz],[x*1.8,h,z*1.8],[.8,.9,.8],[0,1,.2])}P.grass=g;
  g=new G;for(let i=0;i<9;i++){const y=i*.95,s=i%2?1:-1;g.tri([-.07,y,0],[.07,y,0],[0,y+1,0],[.42,.62,.2],[.3,.5,1]);g.fin([[0,y+.2,0],[s*.4,y+.45,.1],[s*.85,y+.95,.2],[s*.35,y+.9,.05]],[.34,.6,.2],[.6,.85,.3]);}P.kelp=g;
  g=new G;g.tube([[0,-.5,0],[0,.35,0]],.8,.75,[.7,.72,.66],8);for(let i=0;i<4;i++)g.tube([[0,.35+i*1.15,0],[0,1.45+i*1.15,0]],.5-(i*.02),.47-(i*.02),i%2?[.78,.8,.72]:[.68,.71,.65],8);g.tube([[0,4.9,0],[0,5.25,0]],.72,.8,[.82,.84,.76],8);P.ruin=g;
  g=new G;const A=[];for(let i=0;i<=8;i++){const a=i/8*Math.PI;A.push([Math.cos(a)*3.2,Math.sin(a)*3.4-.4,Math.sin(i)*.25])}for(let i=0;i<8;i++){const q=lump(1.0,.95,1.1,n=>n[1]>.45?mix(k,M.hi,.5):lit,20+i,.16,8);const a=A[i],b=A[i+1],x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,z=(a[2]+b[2])/2;for(let j=0;j<q.p.length;j+=3){q.p[j]+=x;q.p[j+1]+=y;q.p[j+2]+=z}for(const v of['p','n','c'])for(const u of q[v])g[v].push(u)}P.arch=g;g=new G;const bo=[.93,.89,.76],b2=[.8,.74,.6];g.tube([[-3.4,.35,0],[-1,.6,.1],[1.5,.5,0],[3,.2,-.1]],.26,.16,b2,7);for(let i=0;i<7;i++){const x=-2.8+i*.85,h=2.4-Math.abs(i-2.6)*.28;for(const z of[-1,1])g.tube([[x,.5,0],[x+.1,h*.62,z*1.25],[x+.15,h,z*1.15],[x+.2,h*1.08,z*.45]],.15,.05,bo,6)}g.ball(3.6,.5,0,.95,.62,.6,bo,10);g.ball(4.3,.28,0,.7,.3,.42,b2,8);for(const z of[-1,1])g.ball(3.75,.68,z*.42,.2,.2,.16,[.15,.12,.12],7);P.ribs=g;return P}
function SHIP(){const g=new G,a=[.42,.28,.17],b=[.32,.2,.13];const R=[];for(let i=0;i<=10;i++){const u=i/10;R.push([-4+u*8.6,1.1+Math.pow(Math.abs(u-.45)*1.6,2)*.6,1.25*Math.pow(Math.sin(Math.min(1,u*.85+.18)*3.0),.6)+.05,1.5*Math.pow(Math.max(0,Math.sin(Math.min(1,u*.8+.2)*3.05)),.7)+.03])}g.loft(R,(u,s,x)=>s>.55?[.5,.36,.22]:Math.sin(s*14)>0?a:b,14);g.tube([[-.6,1.6,0],[-.4,6.2,.1]],.17,.1,b,6);g.tube([[1.8,1.6,0],[2.1,4.1,0]],.15,.12,b,6);g.tube([[-.45,4.8,-1.6],[-.45,4.8,1.6]],.08,.08,a,5);g.fin([[-.42,4.7,-1.4],[-.35,3.4,-1.1],[-.3,2.9,.1],[-.35,3.6,.9],[-.42,4.7,1.4]],[.75,.72,.6],[.6,.62,.52]);return g}
// objetos con los que se interactúa
export function THINGS(){const O={};let g=new G;const sh=[.96,.62,.6],s2=[1,.82,.75];
  const clam=(open,c1,c2,pearl)=>{const g=new G;for(const t of[0,1]){for(let i=0;i<9;i++){const a=-1.25+i/9*2.5,b=-1.25+(i+1)/9*2.5,f=(an,r,h)=>{let x=Math.cos(an)*r-.8,y=h,z=Math.sin(an)*r;if(t){const q=open?.95:.0;const X=x+.8;return[X*Math.cos(q)-.8-y*Math.sin(q)*.6,.28+X*Math.sin(q)+y*Math.cos(q),z]}return[x,.28-y,z]};const q=i%2?c1:c2;const P=[[0,.12],[.9,.5],[1.6,.1]];g.tri(f(0,0,.1),f(a,.95,.46),f(b,.95,.46),q);g.tri(f(a,.95,.46),f(a,1.7,.03),f(b,1.7,.03),q);g.tri(f(a,.95,.46),f(b,1.7,.03),f(b,.95,.46),q);g.tri(f(0,0,.04),f(b,1.6,.02),f(a,1.6,.02),[1,.9,.92])}}if(pearl)g.ball(.25,.5,0,.36,.36,.36,n=>n[1]>.6?[1,1,1]:[.95,.9,1],12);return g};
  O.chest=clam(0,sh,s2);O.chestO=clam(1,sh,s2,0);O.chestF=clam(0,[1,.78,.25],[1,.92,.5]);
  g=new G;g.tube([[0,0,0],[0,.5,0]],1.5,1.3,[.75,.8,.82],8);g.tube([[0,.5,0],[0,2,0]],.5,.4,[.65,.7,.75],8);for(let i=0;i<4;i++){const a=i*1.57+.78;g.tube([[Math.cos(a)*1.1,.4,Math.sin(a)*1.1],[Math.cos(a)*1.2,1.9,Math.sin(a)*1.2],[Math.cos(a)*.75,2.7,Math.sin(a)*.75]],.18,.06,[.85,.9,.9],6)}g.ball(0,2.75,0,.55,.75,.55,n=>n[1]>.1?[.7,1.3,1.3]:[.3,.95,1.1],6);O.shrine=g;
  g=new G;g.tube([[0,0,0],[0,.5,0]],1.4,1.2,[.3,.2,.32],7);g.ball(0,1.5,0,.8,.85,.75,[.88,.86,.78],10);g.ball(0,.95,.2,.5,.35,.5,[.8,.78,.7],8);for(const z of[-1,1]){g.ball(z*.3,1.55,.62,.24,.27,.2,[.9,.1,.2],8);g.tube([[z*.6,2,0],[z*1.1,2.4,0],[z*1.15,3,0]],.17,.03,[.45,.15,.25],6)}O.curse=g;
  g=new G;g.tube([[0,0,0],[0,.4,0]],1.6,1.4,[.6,.45,.25],8);for(let i=0;i<3;i++){const a=i*2.09;g.tube([[Math.cos(a),.3,Math.sin(a)],[Math.cos(a)*.9,2.4,Math.sin(a)*.9]],.13,.1,[.85,.65,.3],6);g.cone([Math.cos(a)*.9,2.4,Math.sin(a)*.9],[Math.cos(a)*.9,3.1,Math.sin(a)*.9],.22,[1,.35,.25],6)}g.ball(0,1.1,0,.6,.6,.6,[1.1,.5,.2],8);O.guard=g;
  g=new G;g.tube([[0,0,0],[0,.35,0]],.34,.52,[.82,.5,.3],9);g.tube([[0,.35,0],[0,.95,0]],.52,.3,[.9,.58,.34],9);g.tube([[0,.95,0],[0,1.1,0]],.26,.4,[.75,.42,.25],9);g.ball(0,1.1,0,.3,.04,.3,[.15,.08,.08],8);g.tube([[0,.55,0],[0,.66,0]],.49,.45,[.3,.75,.8],9);O.pot=g;
  g=new G;g.tube([[0,0,0],[0,.6,0]],4.2,3.6,[.4,.38,.5],10);g.tube([[0,.6,0],[0,1.0,0]],2.8,2.5,[.5,.47,.62],10);for(let i=0;i<6;i++){const a=i/6*6.283;g.tube([[Math.cos(a)*3.3,.4,Math.sin(a)*3.3],[Math.cos(a)*3.7,2.6,Math.sin(a)*3.7],[Math.cos(a)*2.9,4.5,Math.sin(a)*2.9]],.32,.06,[.95,.93,.85],6)}O.altar=g;
  g=new G;for(let i=0;i<14;i++){const a=i/14*6.283,q=lump(.75,.75,.6,i%2?[.5,.45,.7]:[.4,.36,.6],50+i,.2,6);for(let j=0;j<q.p.length;j+=3){q.p[j]+=Math.cos(a)*3;q.p[j+1]+=Math.sin(a)*3+3;}for(const v of['p','n','c'])for(const u of q[v])g[v].push(u)}O.portal=g;
  g=new G;for(let i=0;i<5;i++)g.tube([[0,i*1.7,0],[0,1.6+i*1.7,0]],1.35-i*.07,1.28-i*.07,i%2?[.74,.76,.7]:[.64,.67,.62],9);g.tube([[0,8.4,0],[.1,9,0]],1.5,1.6,[.8,.82,.76],9);for(let i=0;i<5;i++){const a=i*1.3;g.ball(Math.cos(a)*1.25,1+i*1.4,Math.sin(a)*1.25,.35,.25,.35,i%2?[1,.55,.45]:[.5,.8,.6],6)}O.pilar=g;
  const R={};for(const k in O){const b=O[k].toB(),n=O[k].p.length/3;b.setAttribute('sway',new T.Float32BufferAttribute(new Float32Array(n),1));b.setAttribute('itint',new T.Float32BufferAttribute(new Float32Array(n*3).fill(1),3));R[k]=b}return R}
