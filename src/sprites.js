import * as T from 'three';
import{MODELS,WOB,BM,BWOB,BPIV}from'./models.js';
export const CELL=128,COLS=32,ASZ=4096,AH=4736,DIRS=5,FR=4,PITCH=.38;
const VS=`attribute vec3 color;attribute float part;uniform float jaw,amp;uniform vec2 piv;varying vec3 vC,vN;uniform float ph,mode;uniform float scl;uniform vec3 off;
void main(){vec3 p=position;float s=sin(ph);if(part>.5&&part<1.5){vec2 q=p.xy-piv;float c=cos(jaw),n=sin(jaw);p.xy=piv+vec2(q.x*c+q.y*n,q.y*c-q.x*n);}
if(mode<.5){float k=clamp((.35-p.x)/1.2,0.,1.4);p.z+=sin(ph+p.x*2.6)*k*k*.2;}
else if(mode<1.5){float k=clamp(.1-p.y,0.,1.5);float r=1.+s*.07;p.xz*=p.y>0.?r:mix(r,1.,.5);p.y*=1.-s*.06;p.z+=sin(ph+p.y*4.+p.x*2.)*k*.1;if(p.x>.35)p.y+=sin(ph+p.x*4.)*(p.x-.35)*.14;}
else if(mode<2.5){float a=abs(p.z);p.y+=s*max(0.,a-.3)*.55;}
else if(mode<3.5){float a=max(0.,abs(p.z)-.5);if(p.y<.1)p.x+=sin(ph+p.x*9.)*a*.18;p.y+=abs(s)*.04;}
else if(mode<4.5){float k=clamp((.3-p.x)/1.2,0.,1.4);p.y+=sin(ph+p.x*2.2)*k*k*.18;}
else if(mode<5.5){float k=clamp((.8-p.x)/1.6,.0,1.);p.z+=sin(ph+p.x*4.2)*(.04+k*.26);}
else if(mode<6.5){float r=length(p.xz);float k=part>1.5?smoothstep(.3,1.4,r):smoothstep(-1.,1.,p.y)*.8;float a=atan(p.z,p.x);if(part>1.5){p.y+=sin(ph-r*3.2+a*2.)*k*.3*amp;p.xz*=1.+sin(ph*.5+a*3.)*k*.14*amp;}else if(part<.5&&piv.x>-5.){p.y*=1.+s*.03;p.xz*=1.-s*.03;}else{p.x+=sin(ph+p.y*2.4)*k*.22;p.z+=cos(ph*1.+p.y*2.)*k*.2;}}
else if(mode<7.5){float k=clamp((.2-p.x)/1.2,0.,1.);p.z+=sin(ph+p.x*2.)*k*.12;p.y+=cos(ph*.5+p.x*2.)*k*.06;}
else{p.y*=1.+s*.03;}
vC=color;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4((p-off)*scl,1.);}`;
const FS=`varying vec3 vC,vN;void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;n.z=abs(n.z);float d=dot(n,normalize(vec3(-.35,.85,.45)));
float b=d>.55?1.14:d>.05?.98:d>-.35?.76:.6;vec3 c=vC*b;c=mix(c,c*vec3(.72,.82,1.2),step(d,.05)*.6);float rim=step(.84,1.-n.z)*step(.1,n.y);c+=rim*.16;gl_FragColor=vec4(min(c,vec3(1.)),1.);}`;
const OF=`precision highp float;uniform sampler2D t;varying vec2 u;uniform vec2 px,cell;void main(){vec4 c=texture2D(t,u);if(c.a>.5){gl_FragColor=vec4(c.rgb,1.);return;}
float a=0.;vec2 q=fract(u/cell);for(int i=0;i<12;i++){float an=float(i)*.5236;vec2 o=vec2(cos(an),sin(an))*px*2.4;vec2 z=q+o/cell;if(z.x<0.||z.y<0.||z.x>1.||z.y>1.)continue;a=max(a,texture2D(t,u+o).a);}
gl_FragColor=a>.5?vec4(.02,.06,.12,1.):vec4(0.);}`;
// Jefe dibujado en vivo: modelo -> sprite con contorno, a cualquier ángulo
export const BPX=352;
export class BossView{constructor(ren){this.ren=ren;this.geo={};this.mat=new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS,side:T.DoubleSide,uniforms:{ph:{value:0},mode:{value:0},jaw:{value:0},amp:{value:1},piv:{value:new T.Vector2},scl:{value:1},off:{value:new T.Vector3}}});
  this.rt=new T.WebGLRenderTarget(BPX,BPX,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});this.out=new T.WebGLRenderTarget(BPX,BPX,{minFilter:T.LinearMipmapLinearFilter,magFilter:T.NearestFilter,generateMipmaps:true,depthBuffer:false});this.tex=this.out.texture;
  this.sc=new T.Scene;this.root=new T.Group;this.yaw=new T.Group;this.mesh=new T.Mesh(new T.BufferGeometry,this.mat);this.mesh.frustumCulled=false;this.mesh.rotation.order='ZXY';this.yaw.add(this.mesh);this.root.add(this.yaw);this.sc.add(this.root);this.cam=new T.OrthographicCamera(-1,1,1,-1,-10,10);this.cam.position.z=0;
  this.s2=new T.Scene;this.q=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:OF,uniforms:{t:{value:this.rt.texture},px:{value:new T.Vector2(1/BPX,1/BPX)},cell:{value:new T.Vector2(1,1)}},depthTest:false}));this.q.frustumCulled=false;this.s2.add(this.q)}
 load(id){if(!this.geo[id]){const g=BM[id](),b=new T.BufferGeometry;b.setAttribute('position',new T.Float32BufferAttribute(g.p,3));b.setAttribute('normal',new T.Float32BufferAttribute(g.n,3));b.setAttribute('color',new T.Float32BufferAttribute(g.c,3));b.setAttribute('part',new T.Float32BufferAttribute(g.b,1));b.computeBoundingBox();const c=b.boundingBox.getCenter(new T.Vector3);c.z=0;let r=0;for(let i=0;i<g.p.length;i+=3)r=Math.max(r,Math.hypot(g.p[i]-c.x,g.p[i+1]-c.y,g.p[i+2]));this.geo[id]={b,c,r}}
  const q=this.geo[id];this.id=id;this.mesh.geometry=q.b;const u=this.mat.uniforms;u.off.value.copy(q.c);u.scl.value=.86/q.r;u.mode.value=BWOB[id];u.piv.value.set(...BPIV[id])}
 render(o){const u=this.mat.uniforms,R=this.ren;u.ph.value=o.ph;u.jaw.value=o.jaw||0;u.amp.value=o.amp??1;this.yaw.rotation.y=Math.PI/2-(o.yaw||0);this.mesh.rotation.z=o.tilt||0;this.mesh.rotation.x=o.roll||0;this.root.rotation.x=o.pitch??PITCH;const k=o.sq||0;this.mesh.scale.set(1+k,1-k*.8,1-k*.3);
  const ca=R.getClearAlpha();R.getClearColor(_c);R.setClearColor(0,0);R.setRenderTarget(this.rt);R.clear();R.render(this.sc,this.cam);R.setRenderTarget(this.out);R.clear();R.render(this.s2,this.cam);R.setRenderTarget(null);R.setClearColor(_c,ca)}
 pic(id,o={}){this.load(id);this.render({ph:.6,yaw:1.9,jaw:.35,...o});const b=new Uint8Array(BPX*BPX*4),c=document.createElement('canvas');c.width=c.height=BPX;const x=c.getContext('2d'),im=x.createImageData(BPX,BPX);this.ren.readRenderTargetPixels(this.out,0,0,BPX,BPX,b);for(let y=0;y<BPX;y++)im.data.set(b.subarray((BPX-1-y)*BPX*4,(BPX-y)*BPX*4),y*BPX*4);x.putImageData(im,0,0);return c.toDataURL()}}
const _c=new T.Color;
export function buildAtlas(ren,ids,onp){
  const geo={},mat=new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS,side:T.DoubleSide,uniforms:{ph:{value:0},mode:{value:0},jaw:{value:0},amp:{value:1},piv:{value:new T.Vector2(-9,0)},scl:{value:1},off:{value:new T.Vector3}}});
  const rt=new T.WebGLRenderTarget(ASZ,AH,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:true});
  const sc=new T.Scene,root=new T.Group,mesh=new T.Mesh(new T.BufferGeometry,mat);mesh.frustumCulled=false;root.add(mesh);root.rotation.x=PITCH;sc.add(root);
  const cam=new T.OrthographicCamera(-1,1,1,-1,-10,10);cam.position.z=0;
  const old=ren.getClearColor(new T.Color).clone(),oa=ren.getClearAlpha();ren.setClearColor(0,0);ren.autoClear=false;ren.setRenderTarget(rt);ren.clear();
  const info={};let idx=0;
  const prep=id=>{const g=MODELS[id](),b=new T.BufferGeometry;b.setAttribute('position',new T.Float32BufferAttribute(g.p,3));b.setAttribute('normal',new T.Float32BufferAttribute(g.n,3));b.setAttribute('color',new T.Float32BufferAttribute(g.c,3));
    b.computeBoundingBox();const c=b.boundingBox.getCenter(new T.Vector3);c.z=0;let r=0;for(let i=0;i<g.p.length;i+=3)r=Math.max(r,Math.hypot(g.p[i]-c.x,g.p[i+1]-c.y,g.p[i+2]));geo[id]={b,c,r};return geo[id]};
  const set=(id,d,f)=>{const q=geo[id];mesh.geometry=q.b;mat.uniforms.off.value.copy(q.c);mat.uniforms.scl.value=.9/q.r;mat.uniforms.mode.value=WOB[id]||0;mat.uniforms.ph.value=f/FR*Math.PI*2;mesh.rotation.y=Math.PI/2-d*Math.PI/4};
  for(const id of ids){prep(id);info[id]=idx;for(let d=0;d<DIRS;d++)for(let f=0;f<FR;f++){set(id,d,f);const x=idx%COLS,y=idx/COLS|0;rt.viewport.set(x*CELL,y*CELL,CELL,CELL);ren.setRenderTarget(rt);ren.render(sc,cam);idx++}}
  // contorno
  const rt2=new T.WebGLRenderTarget(ASZ,AH,{minFilter:T.LinearMipmapLinearFilter,magFilter:T.NearestFilter,depthBuffer:false,generateMipmaps:true});
  const q=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:OF,uniforms:{t:{value:rt.texture},px:{value:new T.Vector2(1/ASZ,1/AH)},cell:{value:new T.Vector2(CELL/ASZ,CELL/AH)}},depthTest:false}));q.frustumCulled=false;const s2=new T.Scene;s2.add(q);
  ren.setRenderTarget(rt2);ren.clear();ren.render(s2,cam);
  // retratos para los menús
  const PS=192,pr=new T.WebGLRenderTarget(PS,PS),pr2=new T.WebGLRenderTarget(PS,PS,{depthBuffer:false}),buf=new Uint8Array(PS*PS*4),cv=document.createElement('canvas');cv.width=cv.height=PS;const cx=cv.getContext('2d'),im=cx.createImageData(PS,PS),pics={};
  q.material.uniforms.px.value.set(1/PS,1/PS);q.material.uniforms.cell.value.set(1,1);
  for(const id of ids){set(id,2.45,0);ren.setRenderTarget(pr);ren.clear();ren.render(sc,cam);q.material.uniforms.t.value=pr.texture;ren.setRenderTarget(pr2);ren.clear();ren.render(s2,cam);ren.readRenderTargetPixels(pr2,0,0,PS,PS,buf);for(let y=0;y<PS;y++)im.data.set(buf.subarray((PS-1-y)*PS*4,(PS-y)*PS*4),y*PS*4);cx.putImageData(im,0,0);pics[id]=cv.toDataURL()}
  ren.setRenderTarget(null);ren.setClearColor(old,oa);ren.autoClear=true;for(const k in geo)geo[k].b.dispose();rt.dispose();pr.dispose();pr2.dispose();
  return{tex:rt2.texture,rt:rt2,info,pics};
}
