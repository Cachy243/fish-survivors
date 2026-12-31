// Destiny Ocean Update: fusiones legendarias, mascotas, eventos del mar y nuevas IA
import{SP,WP,PV}from'./data.js';import{audio}from'./audio.js';
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],cl=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;
const GOLD=[1,.82,.3],AUR=[[1,.45,.95],[.4,.95,1],[1,.85,.45]];

// arma + pasiva -> legendaria
export const FUS={
 burbujas:['multi','Tormenta de Espuma','Cada ráfaga suelta además un anillo de burbujas que persiguen'],
 mordida:['fuerza','Fauces del Abismo','Una mordida gigante que te cura un poco'],
 descarga:['critico','Tempestad','Caen rayos del cielo además de la cadena'],
 puas:['armadura','Erizo Titán','Dos anillos de púas que atraviesan todo'],
 tinta:['gula','Marea Negra','Una marea de tinta enorme a tu alrededor'],
 remolino:['amplitud','Maelstrom','Un remolino gigante se traga a la horda'],
 caracolas:['veloz','Corona de Nácar','Las caracolas disparan esquirlas de nácar'],
 lanza:['ritmo','Glaciar','Las lanzas congelan a todo lo cercano'],
 aura:['regen','Coral Viviente','El aura crece y te cura con cada pulso'],
 sonar:['iman','Canto de Ballena','Ondas dobles que además atraen la experiencia'],
 minas:['vida','Arsenal Abisal','Cada mina suelta minas pequeñas'],
 cardumen:['saber','Legión Dorada','Un cardumen dorado el doble de grande']};

// mascotas
export const PETS={
 pulpito:{sp:'calamar',n:'Pulpito',d:'Lanza chorros de tinta venenosa',el:'veneno'},
 tortuguita:{sp:'tortuga',n:'Tortuguita',d:'Te da un escudo cada pocos segundos y embiste',el:'agua'},
 linterna:{sp:'rape',n:'Pez Linterna',d:'Suelta rayos en cadena',el:'rayo'},
 cangrejito:{sp:'cangrejo',n:'Cangrejito',d:'Corre a pellizcar a los enemigos',el:'colmillo'},
 delfincito:{sp:'delfin',n:'Delfincito',d:'Te cura y atrae la experiencia',el:'agua'}};

// eventos del mar
export const EVENTS={
 roja:{n:'Marea Roja',d:'Los enemigos son más rápidos… pero dan el doble de experiencia',T:22,c:[1,.15,.2]},
 dorado:{n:'Banco Dorado',d:'¡Atrapa los peces dorados antes de que huyan!',T:20,c:[1,.8,.2]},
 tormenta:{n:'Tormenta Eléctrica',d:'Caen rayos sobre la horda… ¡y sobre ti! Esquiva los círculos',T:20,c:[.5,.8,1]},
 corriente:{n:'Gran Corriente',d:'La corriente arrastra a la horda y te da velocidad',T:16,c:[.4,1,.9]},
 minijefe:{n:'Minijefe Sorpresa',d:'Un élite gigante apareció. ¡Trae una almeja y un huevo!',T:1,c:[1,.5,.2]},
 perlas:{n:'Lluvia de Perlas',d:'Del cielo caen monedas y perlas',T:14,c:[1,.95,.8]}};

const up=g=>g.h.save.up;
export function initRun(g){const U=up(g);g.pets=[];g.maxPets=1+(U.mascota2||0);g.maxW=5+(U.bolsillo||0);g.ev=null;g.evHz=[];g.evSpd=1;g.evXp=1;g.evN=0;g.evT=rnd(55,75);g.legT=0;g.forceEv=k=>{endEv(g);startEv(g,k)};if(U.huevo)g.queue.push({k:'pet'})}
export function nextEv(g){const b=up(g).brujula||0;return rnd(75,110)*(1-.12*b)}

// ---------------- cartas ----------------
export function extraCards(g,U){const cat=up(g).fusion||0;for(const w of g.weapons){const f=FUS[w.id];if(f&&!w.leg&&w.lv>=10-cat*2&&g.pass[f[0]])U.push(['fu',w.id,1000])}g.pets.forEach((p,i)=>{if(p.lv<10)U.push(['pt',i,1.5])})}
export function card(g,k,id){if(k==='fu'){const f=FUS[id],w=WP[id];return{k,id,r:4,n:f[1],ic:w.ic,el:w.el,tag:'¡Fusión legendaria!',d:w.n+' + '+PV[f[0]].n+'\n'+f[2]+'\n+60% daño',go:()=>fuse(g,id)}}
 const p=g.pets[id],P=PETS[p.id];return{k,id:'pet'+id,r:p.lv>=6?3:2,n:P.n,pic:P.sp,tag:'Mascota · Nivel '+(p.lv+1),d:'+35% daño de mascota\nAtaca más rápido',go:()=>{p.lv++;g.ring(p.x,p.y+.3,p.z,3,GOLD)}}}
export function fuse(g,id){const w=g.weapons.find(q=>q.id===id);if(!w)return;w.leg=1;w.dmg*=1.6;const p=g.p;audio.play('evo');g.shake=.5;g.hs=.15;g.h.ui.banner('¡'+FUS[id][1]+'!','Arma legendaria');for(let i=0;i<4;i++)g.ring(p.x,p.y+.3+i*.4,p.z,5+i*4,i%2?[1,1,1]:GOLD,.5+i*.1);for(let i=0;i<40;i++)g.part(p.x,p.y+1,p.z,rnd(-10,10),rnd(4,14),rnd(-10,10),rnd(.5,1),rnd(.3,.7),33,i%2?GOLD:[1,1,1],1,-6)}
export function petCards(g){const full=g.pets.length>=g.maxPets,ids=Object.keys(PETS).filter(k=>!g.pets.find(p=>p.id===k));if(full)return g.pets.map((p,i)=>({k:'pt',r:3,n:PETS[p.id].n,pic:PETS[p.id].sp,tag:'Alimentar · +2 niveles',d:'Tu mascota crece con el huevo',go:()=>{p.lv=Math.min(10,p.lv+2)}}));
 const o=[];while(o.length<3&&ids.length){const k=ids.splice(rnd(ids.length)|0,1)[0],P=PETS[k];o.push({k:'pn',r:3,n:P.n,pic:P.sp,tag:'Mascota nueva',d:P.d,go:()=>addPet(g,k)})}return o}
export function addPet(g,id){const p=g.p;g.pets.push({id,lv:1,x:p.x,y:p.y,z:p.z,hx:0,hz:1,ph:0,t:1,t2:2});g.h.ui.toast('¡'+PETS[id].n+' nació y pelea contigo!',30);audio.play('evo');for(let i=0;i<20;i++)g.part(p.x,p.y+1,p.z,rnd(-6,6),rnd(3,9),rnd(-6,6),rnd(.4,.8),rnd(.3,.6),33,pick(AUR),1,-6)}
export function egg(g,x,z){g.queue.push({k:'pet'});g.h.ui.toast('¡Huevo de mascota!',30);g.ring(x,g.H(x,z)+.3,z,4,AUR[0])}

// ---------------- armas legendarias ----------------
export function legFire(g,w,d,A,y){const p=g.p,s=g.st,el=WP[w.id].el,src=w.id;
 for(let i=0;i<5;i++)g.part(p.x+rnd(-1,1),y,p.z+rnd(-1,1),rnd(-2,2),rnd(2,6),rnd(-2,2),rnd(.3,.6),rnd(.25,.5),33,GOLD,1,-4);
 switch(w.id){
 case'burbujas':{const N=8,o=rnd(TAU);for(let i=0;i<N;i++){const a=o+i/N*TAU;g.shot({k:'bub',x:p.x,y,z:p.z,vx:Math.cos(a)*w.sp*.8,vy:1,vz:Math.sin(a)*w.sp*.8,life:1.6,d:d*.7,el,src,r:.7*Math.sqrt(A),pierce:w.pierce+1,tg:g.nearest(p.x+Math.cos(a)*9,p.z+Math.sin(a)*9,12),s:1.1*Math.sqrt(A),c:0,kb:3})}break}
 case'mordida':{const R=(5+s.sz*.5)*Math.sqrt(A);g.blast(p.x,p.z,R,d*1.4,el,8,src);g.ring(p.x,p.y+.4,p.z,R,GOLD,.35);g.heal(s.hp*.006);audio.play('chomp');break}
 case'descarga':{for(let i=0;i<2+(w.n>>1);i++){const e=g.nearest(p.x+rnd(-12,12),p.z+rnd(-12,12),12);if(e)g.strike(e,d*1.3,src)}break}
 case'puas':{const N=Math.floor(w.n*1.5)+6,o=rnd(TAU);for(let i=0;i<N;i++){const a=o+(i+.5)/N*TAU;g.shot({k:'spk',x:p.x,y:y+.3,z:p.z,vx:Math.cos(a)*w.sp*.8,vy:0,vz:Math.sin(a)*w.sp*.8,life:.9*Math.sqrt(A),d,el,src,r:.7,pierce:99,s:1.3*Math.sqrt(A),c:3})}break}
 case'tinta':{const R=6*Math.sqrt(A);g.zones.push({k:'ink',x:p.x,z:p.z,y:g.H(p.x,p.z),r:R,t:3,tk:0,d:d*1.2,el,src,c:[.35,.12,.55]});break}
 case'remolino':{const e=g.nearest(p.x,p.z,26)||p;g.zones.push({k:'vor',x:e.x,z:e.z,y:g.H(e.x,e.z),vx:0,vz:0,r:5.5*Math.sqrt(A),t:3,tk:0,d:d*1.5,el,src,big:1});break}
 case'lanza':{g.near(p.x,p.z,9*Math.sqrt(A),e=>{if(!e.boss){e.frz=Math.max(e.frz,1.4);g.hurt(e,d*.4,el,src)}});g.ring(p.x,p.y+.3,p.z,9*Math.sqrt(A),[.6,.9,1],.4);audio.play('ice');break}
 case'aura':{g.blast(p.x,p.z,w.R*1.5,d*.8,el,0,src);g.heal(s.hp*.008);break}
 case'sonar':{g.zones.push({k:'son',x:p.x,z:p.z,y:p.y+.5,r:.5,R:13*Math.sqrt(A),t:9,v:w.sp*1.2,d,el,src,hit:new Set,wait:.35});for(const o of g.orbs)if(o.k==='xp'&&Math.hypot(o.x-p.x,o.z-p.z)<30)o.on=1;break}
 case'minas':{for(let i=0;i<4;i++){const a=rnd(TAU),r=rnd(4,9),x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r;g.zones.push({k:'mine',x,z,y:g.H(x,z),r:3*Math.sqrt(A),t:9,arm:.3,d:d*.8,el,src})}break}
 case'cardumen':{for(let i=0;i<Math.floor(w.n);i++){const e=g.nearest(p.x,p.z,24);if(!e)break;const a=rnd(TAU);g.shot({k:'ally',x:p.x+Math.cos(a)*1.6,y:y+rnd(.6),z:p.z+Math.sin(a)*1.6,vx:Math.cos(a)*w.sp*.5,vy:0,vz:Math.sin(a)*w.sp*.5,life:1.8,d,el,src,r:.7,pierce:2,tg:e,s:1.3,c:13,sp:w.sp})}break}}}

// ---------------- nuevas IA ----------------
export const AI={
 explotar(g,e,dt,d,ux,uz,v){if(e.st===0&&d<4.2){e.st=1;e.stT=.85}if(e.st===1){e.stT-=dt;e.flash=Math.max(e.flash,.05);e.boom=(e.boom||0)+dt;if(e.stT<=0){e.st=3;const p=g.p;g.ring(e.x,e.y+.5,e.z,5,[1,.85,.3],.4);g.ring(e.x,e.y+.5,e.z,3,[.6,1,.4],.3);for(let i=0;i<16;i++)g.part(e.x,e.y+1,e.z,rnd(-9,9),rnd(2,10),rnd(-9,9),rnd(.3,.6),rnd(.4,.8),33,i%2?[1,.85,.3]:[.6,1,.4],1,-8);audio.play('boom');if(Math.hypot(p.x-e.x,p.z-e.z)<5)g.hitP(e.dmg*1.7,e.x,e.z,null,{par:1});g.blast(e.x,e.z,5,e.dmg*2,'veneno',6,'explosion');g.kill(e,1);return[0,0,0]}return[ux,uz,v*.15]}return[ux,uz,v*1.08]},
 escudo(g,e,dt,d,ux,uz,v){if(e.shp<e.max*.6&&(e.shR=(e.shR||0)+dt)>5){e.shp=Math.min(e.max*.6,e.shp+e.max*.15*dt)}return[ux,uz,v*.9]},
 invocador(g,e,dt,d,ux,uz,v){e.stT-=dt;if(e.stT<0&&d<28){e.stT=rnd(5,7);if(g.en.length<g.K.cap-6){for(let i=0;i<3;i++){const a=rnd(TAU),m=g.mk(SP.medusita,e.x+Math.cos(a)*2.5,e.z+Math.sin(a)*2.5,{hp:.6});m.born=0}g.ring(e.x,e.y+.5,e.z,4,[1,.5,.9],.35);audio.play('pop')}}const k=d<10?-1:1;return[ux*k+Math.cos(e.ph*.3)*.5,uz*k+Math.sin(e.ph*.3)*.5,v*.75]},
 saltarin(g,e,dt,d,ux,uz,v){e.stT-=dt;if(e.st===0&&e.stT<0&&d<18){e.st=2;e.stT=.28;e.lx=ux;e.lz=uz;for(let i=0;i<4;i++)g.part(e.x,e.y+.5,e.z,rnd(-2,2),rnd(1,3),rnd(-2,2),.3,rnd(.3,.5),0,[1,1,1],.3)}if(e.st===2){if(e.stT<0){e.st=0;e.stT=rnd(.9,1.5)}return[e.lx,e.lz,v*4.2]}return[ux,uz,v*.55]}};
export function onMk(e){if(e.ai==='escudo')e.shp=e.max*.6}
// escudo de burbuja: absorbe daño
export function shieldHit(g,e,d){const a=Math.min(e.shp,d*.85);e.shp-=a;e.shR=0;if(e.shp<=0){g.ring(e.x,e.y+e.sz*.5,e.z,e.sz*.8,[.6,.9,1],.3);for(let i=0;i<8;i++)g.part(e.x,e.y+e.sz*.5,e.z,rnd(-6,6),rnd(1,6),rnd(-6,6),.35,rnd(.3,.5),0,[.7,.95,1],.4);audio.play('bonk')}return d-a}

// ---------------- cada cuadro ----------------
export function update(g,dt){const p=g.p,s=g.st;if(!p)return;const gm=g.gm(),T=g.t;
 // corona de nácar
 for(const w of g.weapons)if(w.leg&&w.id==='caracolas'&&w.pos){w.lt=(w.lt||0)-dt*s.rate;if(w.lt<=0){w.lt=1.1;const d=w.dmg*s.dmg*.7;for(let i=0;i<w.pos.length;i+=3){const x=w.pos[i],z=w.pos[i+2],a=Math.atan2(z-p.z,x-p.x);g.shot({k:'spk',x,y:w.pos[i+1],z,vx:Math.cos(a)*22,vy:0,vz:Math.sin(a)*22,life:.6,d,el:'agua',src:'caracolas',r:.6,pierce:3,s:1,c:8})}}}
 // mascotas
 const mul=1+gm*.09;g.pets.forEach((q,i)=>{const P=PETS[q.id],a=T*.9+i*Math.PI,R=3+s.sz*.4;let tx=p.x+Math.cos(a)*R,tz=p.z+Math.sin(a)*R;const dm=(14+6*q.lv)*s.dmg*mul*(1+.35*(q.lv-1));q.t-=dt*(1+q.lv*.06);q.t2-=dt;
  if(q.id==='cangrejito'){const e=g.nearest(p.x,p.z,12);if(e){tx=e.x;tz=e.z;if(q.t<=0&&Math.hypot(e.x-q.x,e.z-q.z)<e.r+2){q.t=.5;g.blast(q.x,q.z,2.6,dm*.7,'colmillo',4,'mascota');g.ring(q.x,q.y+.4,q.z,2.4,[1,.6,.4],.2);audio.play('bonk')}}}
  const k=1-Math.exp(-dt*(q.id==='cangrejito'?7:4));const ox=q.x;q.x=lerp(q.x,tx,k);q.z=lerp(q.z,tz,k);q.y=lerp(q.y,g.H(q.x,q.z)+.6+Math.sin(T*3+i)*.3,k);q.ph+=dt*6;const e=g.nearest(q.x,q.z,20);if(e){const l=Math.hypot(e.x-q.x,e.z-q.z)||1;q.hx=lerp(q.hx,(e.x-q.x)/l,.2);q.hz=lerp(q.hz,(e.z-q.z)/l,.2)}
  if(q.t>0||!e)return;
  if(q.id==='pulpito'){q.t=1.3;const n=1+(q.lv>=5)+(q.lv>=9);for(let j=0;j<n;j++){const t=j?g.nearest(q.x+rnd(-8,8),q.z+rnd(-8,8),18)||e:e,dx=t.x-q.x,dz=t.z-q.z,l=Math.hypot(dx,dz)||1;g.shot({k:'spk',x:q.x,y:q.y,z:q.z,vx:dx/l*24,vy:0,vz:dz/l*24,life:1,d:dm,el:'veneno',src:'mascota',r:.8,pierce:1,s:1.6,c:6})}audio.play('spit')}
  else if(q.id==='tortuguita'){q.t=2;g.blast(q.x,q.z,3,dm*.6,'agua',10,'mascota');g.ring(q.x,q.y+.3,q.z,3,[.5,1,.8],.25);if(q.t2<=0){q.t2=Math.max(5,11-q.lv*.6);if(p.shield<1+(q.lv>=7)){p.shield++;g.ring(p.x,p.y+.5,p.z,4,[.5,1,.8],.4);audio.play('lvl')}}}
  else if(q.id==='linterna'){q.t=1.7;g.chain(q.x,q.y,q.z,3+(q.lv/3|0),dm,'mascota',1)}
  else if(q.id==='delfincito'){q.t=2.2;g.blast(q.x,q.z,3.5,dm*.5,'agua',6,'mascota');if(q.t2<=0){q.t2=Math.max(4,8-q.lv*.4);g.heal(s.hp*(.02+q.lv*.003));for(const o of g.orbs)if((o.k==='xp'||o.k==='coin')&&Math.hypot(o.x-p.x,o.z-p.z)<16+q.lv*2)o.on=1;g.ring(p.x,p.y+.3,p.z,5,[.5,.9,1],.35)}}
  else if(q.id==='cangrejito')q.t=Math.max(q.t,.1)});
 // eventos del mar
 if(!g.fight&&!g.bossDone){if(!g.ev){g.evT-=dt;if(g.evT<=0)startEv(g)}}else if(g.ev&&g.fight)endEv(g);
 if(g.ev){const v=g.ev,E=EVENTS[v.k];v.t+=dt;const b=1+.25*(up(g).brujula||0);
  if(v.k==='tormenta'){v.a-=dt;v.b-=dt;if(v.a<=0){v.a=.45;const e=g.en[rnd(g.en.length)|0];if(e&&!e.boss&&Math.hypot(e.x-p.x,e.z-p.z)<30)g.strike(e,(40+gm*12)*s.dmg*b,'tormenta')}if(v.b<=0){v.b=2;g.evHz.push({x:p.x+p.vx*.5,z:p.z+p.vz*.5,r:3.2,t:1.1,T:1.1})}}
  else if(v.k==='corriente'){const dx=Math.cos(v.a),dz=Math.sin(v.a);for(const e of g.en)if(!e.boss&&!e.elite){e.kx+=dx*9*dt;e.kz+=dz*9*dt}p.x+=dx*2.2*dt;p.z+=dz*2.2*dt;if(Math.random()<.8)g.part(p.x+rnd(-20,20),p.y+rnd(.5,4),p.z+rnd(-20,20),dx*24,0,dz*24,.6,rnd(.3,.6),0,[.7,1,.95],.4)}
  else if(v.k==='perlas'){v.a-=dt;if(v.a<=0){v.a=.12;const a=rnd(TAU),r=rnd(2,14);g.drop('coin',p.x+Math.cos(a)*r,p.y+10,p.z+Math.sin(a)*r,2+gm*.3|0);if(Math.random()<.06*b){g.run.extraP=(g.run.extraP||0)+1;g.h.ui.toast('+1 perla',61)}}}
  else if(v.k==='dorado'){for(const e of g.en)if(e.gold&&!e.dead)e.gold=2}
  if(v.t>=E.T)endEv(g)}
 let j=0;for(const h of g.evHz){h.t-=dt;if(h.t<=0){g.bolts.push({a:[h.x,g.H(h.x,h.z)+18,h.z],b:[h.x,g.H(h.x,h.z)+.3,h.z],t:.25,w:2});g.ring(h.x,g.H(h.x,h.z)+.3,h.z,h.r,[.5,.8,1],.3);audio.play('zap');if(Math.hypot(p.x-h.x,p.z-h.z)<h.r)g.hitP(s.hp*.12,h.x,h.z,null,{par:1});g.blast(h.x,h.z,h.r,40*s.dmg,'rayo',6,'tormenta')}else g.evHz[j++]=h}g.evHz.length=j}
export function startEv(g,K){const ks=Object.keys(EVENTS).filter(k=>k!==g.lastEv);const k=K||pick(ks);g.lastEv=k;const E=EVENTS[k],p=g.p,gm=g.gm();g.ev={k,t:0,a:0,b:1.5};g.evN++;g.h.ui.banner(E.n,E.d);g.h.ui.evOn(E);audio.play('boss');
 if(k==='roja'){g.evSpd=1.3;g.evXp=2}
 else if(k==='corriente')g.ev.a=rnd(TAU);
 else if(k==='dorado'){for(let i=0;i<12;i++){const[x,z]=g.spot(14,24),e=g.mk(g.nat(cl(p.tier,1,10)),x,z,{hp:.8});e.gold=1;e.spd*=1.15}}
 else if(k==='minijefe'){const[x,z]=g.spot(18,24),e=g.mk(g.nat(cl(p.tier+1,1,10)),x,z,{elite:1,hp:5});e.sz*=1.5;e.r=e.sz*.3;e.mj=1;g.h.ui.toast('Minijefe: '+e.sp.n,26)}}
export function endEv(g){if(!g.ev)return;const k=g.ev.k;g.ev=null;g.evSpd=1;g.evXp=1;g.evT=nextEv(g);g.h.ui.evOn(null);if(k==='dorado')for(const e of g.en)if(e.gold&&!e.dead){e.dead=1;g.ring(e.x,e.y+.5,e.z,2,[1,.8,.2],.3)}}
export function onKill(g,e){if(e.gold){const b=1+.25*(up(g).brujula||0);for(let i=0;i<3;i++)g.drop('coin',e.x+rnd(-1,1),e.y,e.z+rnd(-1,1),(4+g.gm()|0)*b);g.drop('xp',e.x,e.y,e.z,(10+e.t*4)*b);g.ring(e.x,e.y+.5,e.z,3,[1,.8,.2],.3);audio.play('coin')}
 if(e.mj||(e.elite&&!e.guard&&Math.random()<.07))egg(g,e.x,e.z)}
// IA de los peces dorados: huyen
export function goldAI(e,ux,uz,v){return[-ux+Math.sin(e.ph*.3)*.7,-uz+Math.cos(e.ph*.3)*.7,v*1.05]}

// ---------------- dibujo ----------------
export function draw(g,S,F,o){const p=g.p,T=g.t;if(!p)return;
 for(const q of g.pets){const c=g.cell(PETS[q.id].sp,q.ph,q.hx,q.hz,o),Z=1.4+q.lv*.06;S.anim(1+.05*Math.sin(q.ph),1-.05*Math.sin(q.ph),0,q.lv>=10?.2:0);S.add(q.x,q.y+Z*.4,q.z,Z,c,o.f,0,1,1,1,1);F.flat(q.x,g.H(q.x,q.z)+.12,q.z,Z*.7,34,0,.05,.1,.3);if(q.lv>=5)F.bb(q.x,q.y+Z*1.05,q.z,.45,33,...AUR[(T*2|0)%3],1,1,T*3)}
 for(const e of g.en){if(e.dead)continue;if(e.shp>0)F.bb(e.x,e.y+e.sz*.45,e.z,e.sz*1.25*(1+.04*Math.sin(T*5+e.x)),2,.55,.85,1,.35+.35*e.shp/(e.max*.6),.5);if(e.gold)F.bb(e.x,e.y+e.sz*.5,e.z,e.sz*1.2,1,1,.8,.25,.35,1);if(e.mj)F.bb(e.x,e.y+e.sz*1.15,e.z,1.6,26,1,.5,.2);if(e.ai==='explotar'&&e.st===1)F.bb(e.x,e.y+e.sz*.5,e.z,e.sz*(1.2+e.boom*.8),1,1,.6,.2,.5,1)}
 for(const h of g.evHz){const y=g.H(h.x,h.z)+.15,u=1-h.t/h.T;F.flat(h.x,y,h.z,h.r*2,2,.5,.8,1,.4+.5*u,.6);F.flat(h.x,y+.05,h.z,h.r*2*u,37,.5,.8,1,.5,.6)}
 for(const w of g.weapons)if(w.leg){for(let i=0;i<2;i++){const a=T*2+i*Math.PI+w.lv,R=1.4+g.st.sz*.4;F.bb(p.x+Math.cos(a)*R,p.y+g.st.sz*.5+Math.sin(T*3+i)*.4,p.z+Math.sin(a)*R,.4,33,...GOLD,1,1,T*4)}break}}
