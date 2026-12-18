import * as T from 'three';import{CELL,COLS,ASZ,AH}from'./sprites.js';import{FOG}from'./world.js';
const quad=()=>{const g=new T.InstancedBufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3));g.setIndex([0,1,2,0,2,3]);g.instanceCount=0;return g};
class Batch{constructor(max,at,mat){this.max=max;this.n=0;const g=this.g=quad();this.a={};for(const k in at){const b=new T.InstancedBufferAttribute(new Float32Array(max*at[k]),at[k]);b.setUsage(T.DynamicDrawUsage);g.setAttribute(k,b);this.a[k]=b}this.mesh=new T.Mesh(g,mat);this.mesh.frustumCulled=false}
  begin(){this.n=0}end(){this.g.instanceCount=this.n;for(const k in this.a){const b=this.a[k];b.clearUpdateRanges();b.addUpdateRange(0,this.n*b.itemSize);b.needsUpdate=true}this.mesh.visible=this.n>0}}
export class Sprites extends Batch{constructor(max,tex,U,fr=[CELL/ASZ,CELL/AH]){super(max,{iP:4,iU:4,iT:4,iA:4},new T.ShaderMaterial({uniforms:{...U,map:{value:tex}},vertexShader:`attribute vec4 iP,iU,iT,iA;varying vec2 u;varying vec4 t;varying float fl,gw;varying vec3 vW;void main(){vec2 q=position.xy+.5;if(iU.z>.5)q.x=1.-q.x;u=(iU.xy+mix(vec2(.01),vec2(.99),q))*vec2(${fr[0].toFixed(8)},${fr[1].toFixed(8)});t=iT;fl=iU.w;
vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);up=normalize(mix(up,vec3(0.,1.,0.),.45));gw=iA.w;vec2 pp=vec2(position.x*iA.x,(position.y+.5)*iA.y-.5);float cs=cos(iA.z),sn=sin(iA.z);pp=vec2(cs*pp.x-sn*pp.y,sn*pp.x+cs*pp.y);vec3 w=iP.xyz+(r*pp.x+up*pp.y)*iP.w;vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:`uniform sampler2D map;varying vec2 u;varying vec4 t;varying float fl,gw;varying vec3 vW;uniform vec3 amb;${FOG}void main(){vec4 c=texture2D(map,u);if(c.a<.45)discard;if(t.a<.99){vec2 g=floor(gl_FragCoord.xy);if(mod(g.x+g.y*2.,4.)/4.>=t.a)discard;}vec3 k=c.rgb/max(c.a,.01);k*=mix(vec3(1.06),amb*1.3,.28);k*=t.rgb*(1.+gw);k=mix(k,vec3(1.),fl);gl_FragColor=vec4(mix(k,fogit(k,vW),.85),1.);}`}))}
  anim(sx,sy,ro,gw){this.qa=[sx,sy,ro,gw];return this}
  add(x,y,z,s,cell,flip,fl,r=1,g=1,b=1,a=1){if(this.n>=this.max){this.qa=null;return}const i=this.n++*4,AA=this.a.iA.array,qa=this.qa||[1,1,0,0];this.qa=null;AA[i]=qa[0];AA[i+1]=qa[1];AA[i+2]=qa[2];AA[i+3]=qa[3];const P=this.a.iP.array,U=this.a.iU.array,C=this.a.iT.array;P[i]=x;P[i+1]=y;P[i+2]=z;P[i+3]=s;U[i]=cell%COLS;U[i+1]=cell/COLS|0;U[i+2]=flip?1:0;U[i+3]=fl;C[i]=r;C[i+1]=g;C[i+2]=b;C[i+3]=a}}
export class Fx extends Batch{constructor(max,tex,U){super(max,{iP:4,iS:4,iC:4,iE:2,iD:3},new T.ShaderMaterial({uniforms:{...U,map:{value:tex}},transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,vertexShader:`attribute vec4 iP,iS,iC;attribute vec2 iE;attribute vec3 iD;varying vec2 u;varying vec4 c;varying float ad;varying vec3 vW;void main(){float ce=iS.z;u=(vec2(mod(ce,8.),7.-floor(ce/8.))+mix(vec2(.01),vec2(.99),position.xy+.5))/8.;c=iC;ad=iE.y;
vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);vec2 q=position.xy*iS.xy;vec3 w;float bi=0.;
if(iS.w<.5){float a=iP.w;q=mat2(cos(a),sin(a),-sin(a),cos(a))*q;q.x+=iE.x;w=iP.xyz+r*q.x+up*q.y;}
else if(iS.w<1.5){float a=iP.w;q=mat2(cos(a),sin(a),-sin(a),cos(a))*q;w=iP.xyz+vec3(q.x,0.,q.y);bi=1.;}
else{vec3 d=normalize(iD),v=normalize(cameraPosition-iP.xyz),s=normalize(cross(d,v));w=iP.xyz+d*q.x+s*q.y;}
vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);gl_Position.z-=bi*.03+iE.x*0.;}`,
  fragmentShader:`uniform sampler2D map;varying vec2 u;varying vec4 c;varying float ad;varying vec3 vW;uniform float fK;void main(){vec4 t=texture2D(map,u);float f=exp(-pow(distance(vW,cameraPosition)*fK,1.6));float a=t.a*c.a*f;if(a<.004)discard;gl_FragColor=vec4(t.rgb*c.rgb*a,a*(1.-ad));}`}));this.mesh.renderOrder=5}
  put(x,y,z,sx,sy,cell,rot,r,g,b,a,add,mode,off,dx,dy,dz){if(this.n>=this.max)return;const n=this.n++,i=n*4,P=this.a.iP.array,S=this.a.iS.array,C=this.a.iC.array,E=this.a.iE.array,D=this.a.iD.array;P[i]=x;P[i+1]=y;P[i+2]=z;P[i+3]=rot;S[i]=sx;S[i+1]=sy;S[i+2]=cell;S[i+3]=mode;C[i]=r;C[i+1]=g;C[i+2]=b;C[i+3]=a;E[n*2]=off||0;E[n*2+1]=add;D[n*3]=dx||0;D[n*3+1]=dy||0;D[n*3+2]=dz||1}
  bb(x,y,z,s,cell,r,g,b,a=1,add=0,rot=0){this.put(x,y,z,s,s,cell,rot,r,g,b,a,add,0)}
  flat(x,y,z,s,cell,r,g,b,a=1,add=0,rot=0){this.put(x,y,z,s,s,cell,rot,r,g,b,a,add,1)}
  beam(x,y,z,X,Y,Z,w,cell,r,g,b,a=1,add=0){const l=Math.hypot(X-x,Y-y,Z-z)||.01;this.put((x+X)/2,(y+Y)/2,(z+Z)/2,l,w,cell,0,r,g,b,a,add,2,0,X-x,Y-y,Z-z)}}
// ---- Atlas de efectos e iconos, dibujado con canvas ----
export const ICON=[];
export function fxAtlas(){const S=128,c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');const INK='#06202e';
  const D={};const cell=(i,f)=>{D[i]=f};const st=(w,s=INK)=>{x.lineWidth=w;x.strokeStyle=s;x.lineJoin=x.lineCap='round'};
  const shape=(pts,fill,w=7,cl=1)=>{x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));cl&&x.closePath();if(w){st(w*2);x.stroke()}x.fillStyle=fill;x.fill()};
  const path=(d,fill,w=7)=>{const p=new Path2D(d);if(w){st(w*2);x.stroke(p)}if(fill){x.fillStyle=fill;x.fill(p)}return p};
  const circ=(X,Y,r,fill,w=7)=>{x.beginPath();x.arc(X,Y,r,0,7);if(w){st(w*2);x.stroke()}x.fillStyle=fill;x.fill()};
  const rad=(X,Y,r,st)=>{const g=x.createRadialGradient(X,Y,0,X,Y,r);st.forEach(([a,b])=>g.addColorStop(a,b));return g};
  cell(0,()=>{circ(64,64,46,rad(64,64,46,[[0,'rgba(190,245,255,.18)'],[.75,'rgba(130,225,255,.5)'],[1,'#eaffff']]),0);st(6,'#eaffff');x.beginPath();x.arc(64,64,46,0,7);x.stroke();x.fillStyle='#fff';x.beginPath();x.ellipse(46,42,12,7,-.7,0,7);x.fill();x.beginPath();x.arc(82,86,5,0,7);x.fill()});
  cell(1,()=>{x.fillStyle=rad(64,64,62,[[0,'#fff'],[.25,'rgba(255,255,255,.6)'],[.6,'rgba(255,255,255,.15)'],[1,'rgba(255,255,255,0)']]);x.fillRect(0,0,128,128)});
  cell(2,()=>{x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=14;x.beginPath();x.arc(64,64,52,0,7);x.stroke();x.strokeStyle='#fff';x.lineWidth=5;x.beginPath();x.arc(64,64,56,0,7);x.stroke()});
  cell(3,()=>shape([[8,64],[74,50],[120,64],[74,78]],'#b6f25a',5));
  cell(4,()=>shape([[74,8],[26,72],[58,72],[46,120],[102,50],[68,50]],'#ffe14a'));
  cell(5,()=>{shape([[12,26],[116,26],[104,64],[92,36],[78,72],[64,38],[50,72],[36,36],[24,64]],'#fff');shape([[20,104],[108,104],[98,78],[86,98],[72,76],[58,98],[44,76],[32,98]],'#fff')});
  cell(6,()=>{x.fillStyle=rad(64,64,60,[[0,'#fff'],[.6,'rgba(255,255,255,.85)'],[1,'rgba(255,255,255,0)']]);for(const[a,b,r]of[[64,64,40],[36,50,24],[92,54,26],[50,94,22],[84,92,24],[66,30,20]]){x.save();x.translate(a-64*r/60,b-64*r/60);x.scale(r/60,r/60);x.fillRect(0,0,128,128);x.restore()}});
  cell(7,()=>{x.strokeStyle='#fff';x.lineCap='round';for(let k=0;k<3;k++){x.beginPath();for(let i=0;i<40;i++){const a=k*2.094+i*.11,r=8+i*1.28;x.lineWidth=10;x[i?'lineTo':'moveTo'](64+Math.cos(a)*r,64+Math.sin(a)*r)}x.stroke()}});
  cell(8,()=>{path('M64 18C104 18 116 60 100 88C88 110 40 112 26 88C12 62 24 18 64 18Z','#ffb48a');st(7,'#c45a3c');x.beginPath();for(let i=0;i<46;i++){const a=i*.28,r=4+i*.82;x[i?'lineTo':'moveTo'](66+Math.cos(a)*r,66+Math.sin(a)*r*.95)}x.stroke()});
  cell(9,()=>{shape([[6,64],[40,50],[98,44],[122,64],[98,84],[40,78]],'#c9f6ff',5);shape([[40,60],[94,52],[112,64],[60,68]],'#fff',0)});
  cell(10,()=>{circ(64,66,40,'#9be84a');circ(50,58,9,'#eaffc0',0);circ(80,74,12,'#d7ff8a',0);circ(54,86,6,'#d7ff8a',0);circ(98,26,13,'#9be84a',6);circ(26,28,9,'#9be84a',6)});
  cell(11,()=>{for(const[r,w]of[[18,12],[36,11],[54,10]]){st(w+8);x.beginPath();x.arc(28,64,r+14,-.8,.8);x.stroke();st(w,'#d3b8ff');x.beginPath();x.arc(28,64,r+14,-.8,.8);x.stroke()}circ(24,64,12,'#fff',6)});
  cell(12,()=>{for(let i=0;i<8;i++){const a=i*.785;st(20);x.beginPath();x.moveTo(64,64);x.lineTo(64+Math.cos(a)*50,64+Math.sin(a)*50);x.stroke();st(10,'#7d93a3');x.beginPath();x.moveTo(64,64);x.lineTo(64+Math.cos(a)*50,64+Math.sin(a)*50);x.stroke()}circ(64,64,34,'#3f5566');circ(64,64,11,'#ff4a3a',0);circ(52,50,7,'#a9bdca',0)});
  const fishy=(c1,c2)=>{path('M20 64C40 26 84 30 112 64C84 98 40 102 20 64Z',c1);path('M30 64L4 36L10 64L4 92Z',c2);circ(90,54,8,'#fff',0);circ(92,55,4.5,INK,0)};
  cell(13,()=>fishy('#8feaff','#3bb6e8'));
  cell(14,()=>{for(const y of[34,64,94]){const p=`M14 ${y}C38 ${y-22} 60 ${y+22} 90 ${y}L84 ${y-14}L116 ${y}L86 ${y+16}L90 ${y+4}`;st(22);x.stroke(new Path2D(p));st(9,'#6fe3ff');x.stroke(new Path2D(p))}});
  cell(15,()=>{path('M64 112C10 74 8 22 42 20C56 20 62 30 64 36C66 30 72 20 86 20C120 22 118 74 64 112Z','#ff5a6a');circ(40,42,8,'#ffd0d4',0)});
  cell(16,()=>{path('M64 118C60 90 24 92 20 56C44 52 58 66 62 78C58 52 46 34 64 8C82 34 70 54 68 78C74 62 88 50 110 54C104 92 70 90 64 118Z','#6fe08a')});
  cell(17,()=>{path('M64 12L110 30C110 78 94 102 64 118C34 102 18 78 18 30Z','#ffb48a');path('M64 26L64 102M40 36L50 92M88 36L78 92',0,0);st(6,'#c45a3c');x.stroke(new Path2D('M64 26L64 102M40 36L50 90M88 36L78 90'))});
  cell(18,()=>path('M14 104C20 50 60 18 112 14C100 34 104 46 108 58C92 58 88 70 88 82C70 78 60 90 14 104Z','#4fc3ff'));
  cell(19,()=>{path('M20 18H50V66A14 14 0 0 0 78 66V18H108V66A44 44 0 0 1 20 66Z','#ff5a4a');x.fillStyle='#fff';x.fillRect(20,18,30,20);x.fillRect(78,18,30,20)});
  cell(20,()=>{circ(64,64,44,rad(50,48,66,[[0,'#fff'],[.5,'#f3e6ff'],[1,'#b79be0']]));circ(48,46,9,'#fff',0)});
  cell(21,()=>{path('M64 34C50 20 26 20 12 26V100C28 94 50 96 64 108C78 96 100 94 116 100V26C102 20 78 20 64 34Z','#fff3d0');st(6,'#d89a3a');x.stroke(new Path2D('M64 36V102M26 46C36 44 44 46 52 50M26 66C36 64 44 66 52 70M102 46C92 44 84 46 76 50M102 66C92 64 84 66 76 70'))});
  cell(22,()=>path('M22 18C70 20 110 50 104 116C88 78 60 62 22 60C30 46 30 32 22 18Z','#fff'));
  cell(23,()=>{path('M58 20C96 10 122 40 112 72C102 102 62 108 44 88C26 68 30 30 58 20Z','#ff8a5c');circ(82,52,17,'#ffd9b8',0);circ(82,52,7,'#fff',0);path('M46 86L26 106L14 100L12 114L24 118L32 114L52 94Z','#fff',5)});
  cell(24,()=>{const p='M78 14V78A26 26 0 1 1 26 78V66';st(28);x.stroke(new Path2D(p));st(13,'#ffc233');x.stroke(new Path2D(p));shape([[14,72],[26,46],[42,70]],'#ffc233',5);circ(78,16,9,'#ffe9a0',5)});
  cell(25,()=>{path('M6 64C32 22 96 22 122 64C96 106 32 106 6 64Z','#fff');circ(64,64,25,'#b78bff',4);circ(64,64,12,INK,0);circ(55,54,6,'#fff',0)});
  cell(26,()=>{path('M14 102L8 34L40 62L64 16L88 62L120 34L114 102Z','#ffc233');circ(64,80,9,'#ff5a4a',0);circ(34,82,6,'#4fc3ff',0);circ(94,82,6,'#4fc3ff',0)});
  cell(27,()=>{const p='M64 120V40M24 14V40A40 24 0 0 0 104 40V14M64 60V12';st(26);x.stroke(new Path2D(p));st(12,'#ffc233');x.stroke(new Path2D(p))});
  cell(28,()=>{const p='M64 34V114M36 50H92M14 78C18 104 40 114 64 114C88 114 110 104 114 78';st(26);x.stroke(new Path2D(p));circ(64,20,12,'#9fe8e0');st(12,'#9fe8e0');x.stroke(new Path2D(p));circ(64,20,5,INK,0)});
  cell(29,()=>{circ(64,64,46,'#ffb81f');circ(64,64,34,'#ffd95a',0);path('M34 64C48 44 72 46 88 64C72 82 48 84 34 64ZM40 64L26 52V76Z','#d8890a',0)});
  cell(30,()=>{x.fillStyle=rad(64,64,64,[[0,'rgba(255,255,255,.9)'],[.4,'rgba(255,255,255,.35)'],[1,'rgba(255,255,255,0)']]);x.fillRect(0,0,128,128);circ(64,64,26,'#fff',0);x.globalCompositeOperation='destination-out';circ(72,70,0,'#000',0);x.globalCompositeOperation='source-over'});
  cell(31,()=>{const p='M2 64L22 46L38 78L58 40L74 84L94 48L108 76L126 64';st(22,'rgba(255,255,255,.35)');x.stroke(new Path2D(p));st(8,'#fff');x.stroke(new Path2D(p))});
  cell(32,()=>{x.fillStyle='#fff';for(const[a,b,r]of[[64,64,34],[40,56,22],[88,58,24],[56,88,20],[78,86,20],[62,38,20]]){x.beginPath();x.arc(a,b,r,0,7);x.fill()}});
  cell(33,()=>{x.fillStyle='#fff';x.beginPath();for(let i=0;i<8;i++){const a=i*.785,r=i%2?14:58;x.lineTo(64+Math.cos(a)*r,64+Math.sin(a)*r)}x.fill()});
  cell(34,()=>{x.fillStyle=rad(64,64,60,[[0,'#fff'],[.6,'rgba(255,255,255,.75)'],[1,'rgba(255,255,255,0)']]);x.fillRect(0,0,128,128)});
  cell(35,()=>{x.fillStyle='#fff';x.beginPath();x.arc(40,64,60,-1.15,1.15);x.arc(22,64,62,.9,-.9,true);x.fill()});
  cell(36,()=>{x.strokeStyle='#fff';x.lineWidth=5;x.setLineDash([22,11]);x.beginPath();x.arc(64,64,58,0,7);x.stroke();x.setLineDash([])});
  cell(37,()=>{x.fillStyle='rgba(255,255,255,.3)';x.beginPath();x.arc(64,64,60,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=4;x.beginPath();x.arc(64,64,60,0,7);x.stroke()});
  cell(38,()=>{for(let i=0;i<128;i++){const g=x.createLinearGradient(0,0,0,128),a=Math.pow(Math.sin(i/128*Math.PI),2);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,`rgba(255,255,255,${a})`);x.fillStyle=g;x.fillRect(i,0,1,128)}});
  cell(39,()=>{st(0);const g=x.createLinearGradient(0,0,128,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,'#fff');x.fillStyle=g;shape([[4,64],[110,46],[124,64],[110,82]],g,0)});
  for(let i=0;i<10;i++)cell(40+i,()=>{x.font='96px Chango';x.textAlign='center';x.textBaseline='middle';st(20);x.strokeText(i,64,68);x.fillStyle='#fff';x.fillText(i,64,68)});
  cell(50,()=>{x.font='100px Chango';x.textAlign='center';x.textBaseline='middle';st(20);x.strokeText('!',64,68);x.fillStyle='#fff';x.fillText('!',64,68)});
  cell(51,()=>{for(const[w,s]of[[20,INK],[9,'#d8fbff']])for(let i=0;i<6;i++){const a=i*1.047,p=(r,d)=>[64+Math.cos(a+d)*r,64+Math.sin(a+d)*r];st(w,s);x.beginPath();x.moveTo(64,64);x.lineTo(...p(50,0));x.moveTo(...p(28,0));x.lineTo(...p(44,.36));x.moveTo(...p(28,0));x.lineTo(...p(44,-.36));x.stroke()}});
  cell(52,()=>{circ(58,74,38,'#3a4a5c');circ(46,62,8,'#a9bdca',0);const p='M84 46C92 30 100 30 110 24';st(16);x.stroke(new Path2D(p));st(7,'#ffd9a0');x.stroke(new Path2D(p));circ(112,22,9,'#ffb02e',0)});
  cell(53,()=>{path('M4 112C8 50 50 14 100 22C78 30 76 50 92 56C104 60 118 52 120 44C126 84 100 112 4 112Z','#7fe6ff');st(6,'#fff');x.stroke(new Path2D('M18 100C26 62 50 38 78 34'))});
  cell(54,()=>{path('M66 8C72 34 104 44 104 80C104 104 86 120 64 120C42 120 24 104 24 78C24 60 36 52 40 36C50 42 52 52 52 58C62 48 68 30 66 8Z','#ff7a1f');path('M64 58C72 72 86 76 86 92C86 106 76 112 64 112C52 112 42 105 42 92C42 80 56 76 64 58Z','#ffe25a',0)});
  cell(55,()=>{path('M64 12C100 12 114 40 108 70C104 82 92 84 90 92V112H38V92C36 84 24 82 20 70C14 40 28 12 64 12Z','#fff');circ(44,58,13,INK,0);circ(84,58,13,INK,0);x.fillStyle=INK;x.fillRect(58,76,12,10)});
  cell(56,()=>{const p='M64 118V72M64 84C44 80 36 64 36 46M64 76C84 72 94 56 94 34M36 58C24 54 20 44 20 34M94 52C106 48 110 38 110 26M50 72C50 50 60 40 62 16M78 68C76 52 78 40 76 22';st(25);x.stroke(new Path2D(p));st(12,'#ff6f86');x.stroke(new Path2D(p))});
  cell(57,()=>{const p='M20 112C40 108 34 78 52 70C74 60 88 74 96 58C104 40 84 28 74 40C66 50 78 60 84 54M52 70C36 62 34 40 46 22';st(24);x.stroke(new Path2D(p));st(11,'#7fcf4a');x.stroke(new Path2D(p));path('M46 26C28 24 20 34 20 44C34 46 44 40 46 26Z','#b8f25a',5);path('M66 104C70 84 88 80 108 88C102 108 82 114 66 104Z','#b8f25a',5)});
  cell(59,()=>{const g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.32,'rgba(255,255,255,.55)');g.addColorStop(.5,'#fff');g.addColorStop(.68,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
  cell(60,()=>{const b=(w,s)=>{st(w,s);x.beginPath();x.moveTo(36,64);x.lineTo(92,64);x.stroke();x.fillStyle=s;for(const[X,Y]of[[28,52],[28,76],[100,52],[100,76]]){x.beginPath();x.arc(X,Y,w*.62,0,7);x.fill()}};b(32,INK);b(19,'#fff6dc')});
  cell(61,()=>{path('M64 10L108 26C108 74 94 98 64 116C34 98 20 74 20 26Z','#fff');path('M64 34L72 56L96 56L77 70L84 94L64 79L44 94L51 70L32 56L56 56Z',INK,0)});
  cell(62,()=>{x.fillStyle='rgba(255,255,255,.5)';x.fillRect(0,6,128,116);x.fillStyle='#fff';x.fillRect(0,4,128,8);x.fillRect(0,116,128,8);x.fillStyle='rgba(255,255,255,.75)';x.beginPath();x.moveTo(44,30);x.lineTo(78,64);x.lineTo(44,98);x.lineTo(62,98);x.lineTo(98,64);x.lineTo(62,30);x.fill()});
  cell(63,()=>{circ(64,64,48,'#b0265f',8);circ(64,74,20,'#ffb3a6',0);circ(64,74,9,'#8a1a4a',0);circ(44,42,9,'#e0709c',0)});
  cell(58,()=>shape([[18,34],[110,34],[64,104]],'#ffd23f',8));
  const t=document.createElement('canvas');t.width=t.height=S;const tx=t.getContext('2d');
  for(const i in D){x.save();x.translate((i%8)*S,(i/8|0)*S);x.beginPath();x.rect(1,1,126,126);x.clip();D[i]();x.restore();tx.clearRect(0,0,S,S);tx.drawImage(c,(i%8)*S,(i/8|0)*S,S,S,0,0,S,S);ICON[i]=t.toDataURL()}
  const tex=new T.CanvasTexture(c);tex.premultiplyAlpha=false;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;return tex}
