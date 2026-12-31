export const ELS={agua:['Agua','#4fc3ff'],hielo:['Hielo','#b8f3ff'],veneno:['Veneno','#9be84a'],colmillo:['Colmillo','#ff7a5c'],abismo:['Abismo','#b78bff'],rayo:['Rayo','#ffe14a']};
const CY=['rayo','agua','hielo','veneno','colmillo','abismo'];// cada uno le gana al siguiente
export const eff=(a,d)=>{if(!a||!d)return 1;const i=CY.indexOf(a),j=CY.indexOf(d);return(i+1)%6===j?1.6:(j+1)%6===i?.65:1};
export const beats=a=>CY[(CY.indexOf(a)+1)%6];
// id, nombre, nivel, elemento, escala, IA, ADN (bonos que se quedan), texto, definitiva
const S=(id,n,t,el,sz,ai,mod,txt,ult)=>({id,n,t,el,sz,ai,mod,txt,ult});
export const SPECIES=[
S('payaso','Pez payaso',1,'agua',1,'seguir',{speed:.06},'+6% velocidad','remolino'),
S('camaron','Camarón',1,'colmillo',1,'seguir',{dmg:.08},'+8% daño','frenesi'),
S('medusita','Medusita',1,'rayo',.95,'flotar',{rate:.07},'+7% cadencia','tormenta'),
S('cirujano','Pez cirujano',2,'agua',1,'seguir',{speed:.06,crit:.04},'+6% velocidad, +4% crítico','remolino'),
S('cangrejo','Cangrejo',2,'colmillo',1,'tanque',{armor:8,hp:15},'+8 armadura, +15 vida','terremoto'),
S('caballito','Caballito de mar',2,'hielo',1,'flotar',{luck:.12,xp:.06},'+12% suerte, +6% XP','glacial'),
S('globo','Pez globo',3,'veneno',1.05,'tanque',{thorns:14,hp:20},'+14 espinas, +20 vida','pinchos'),
S('calamar','Calamar',3,'abismo',1.1,'tirador',{rate:.1},'+10% cadencia','tinta'),
S('angel','Pez ángel',3,'agua',1.1,'seguir',{regen:.6,magnet:.2},'+0.6 regeneración, +20% imán','canto'),
S('pirana','Piraña',4,'colmillo',1.05,'embestir',{dmg:.12,crit:.04},'+12% daño, +4% crítico','frenesi'),
S('medusa','Medusa',4,'rayo',1.15,'flotar',{area:.14},'+14% área','tormenta'),
S('tortuga','Tortuga',4,'hielo',1.15,'tanque',{armor:14,hp:35},'+14 armadura, +35 vida','glacial'),
S('barracuda','Barracuda',5,'colmillo',1.3,'embestir',{speed:.1,critd:.25},'+10% velocidad, +25% daño crítico','frenesi'),
S('pulpo','Pulpo',5,'abismo',1.1,'tirador',{proj:1},'+1 proyectil','tinta'),
S('raya','Manta raya',5,'veneno',1.35,'seguir',{magnet:.3,jump:.2,area:.08},'+30% imán, +20% salto, +8% área','tsunami'),
S('delfin','Delfín',6,'agua',1.2,'seguir',{xp:.12,speed:.07},'+12% XP, +7% velocidad','canto'),
S('anguila','Anguila eléctrica',6,'rayo',1.35,'embestir',{rate:.14},'+14% cadencia','tormenta'),
S('espada','Pez espada',6,'hielo',1.4,'embestir',{crit:.09,critd:.2},'+9% crítico, +20% daño crítico','pinchos'),
S('martillo','Tiburón martillo',7,'colmillo',1.35,'embestir',{dmg:.16,hp:30},'+16% daño, +30 vida','terremoto'),
S('rape','Rape abisal',7,'abismo',1.1,'tirador',{luck:.22,gold:.2},'+22% suerte, +20% monedas','tinta'),
S('narval','Narval',7,'hielo',1.4,'seguir',{proj:1,crit:.04},'+1 proyectil, +4% crítico','pinchos'),
S('blanco','Tiburón blanco',8,'colmillo',1.45,'embestir',{dmg:.18,steal:.01},'+18% daño, 1% robo de vida','frenesi'),
S('orca','Orca',8,'hielo',1.45,'seguir',{hp:70,regen:1.5,armor:8},'+70 vida, +1.5 regeneración, +8 armadura','glacial'),
S('calamarg','Calamar gigante',8,'abismo',1.5,'tirador',{area:.2,rate:.08},'+20% área, +8% cadencia','tinta'),
S('megalodon','Megalodón',9,'colmillo',1.6,'embestir',{dmg:.25,crit:.06},'+25% daño, +6% crítico','frenesi'),
S('cachalote','Cachalote',9,'agua',1.6,'tanque',{hp:130,armor:16},'+130 vida, +16 armadura','tsunami'),
S('mosasaurio','Mosasaurio',9,'veneno',1.65,'embestir',{rate:.16,speed:.08},'+16% cadencia, +8% velocidad','remolino'),
S('leviatan','Leviatán',10,'rayo',1.8,'embestir',{dmg:.3,rate:.15},'+30% daño, +15% cadencia','tormenta'),
S('kraken','Kraken',10,'abismo',1.6,'tirador',{proj:2,area:.15},'+2 proyectiles, +15% área','tinta'),
S('cosmica','Ballena cósmica',10,'agua',1.75,'tanque',{hp:200,regen:4,dmg:.15},'+200 vida, +4 regeneración, +15% daño','canto'),
S('caracol','Caracol perla',1,'veneno',1,'tanque',{regen:.4,hp:12},'+0.4 regeneración, +12 vida','pinchos'),
S('ajolote','Ajolote',1,'hielo',1.05,'seguir',{regen:.5,luck:.06},'+0.5 regeneración, +6% suerte','glacial'),
S('estrella','Estrella de mar',2,'rayo',1,'tanque',{regen:.6,thorns:8},'+0.6 regeneración, +8 espinas','tormenta'),
S('mariposa','Pez mariposa',2,'veneno',1,'seguir',{magnet:.25,xp:.06},'+25% imán, +6% XP','canto'),
S('erizo','Erizo de mar',3,'colmillo',1,'tanque',{thorns:24,armor:6},'+24 espinas, +6 armadura','pinchos'),
S('volador','Pez volador',3,'hielo',1.15,'embestir',{jump:.35,speed:.07},'+35% salto, +7% velocidad','tsunami'),
S('leon','Pez león',4,'veneno',1.15,'tirador',{dmg:.1,thorns:14},'+10% daño, +14 espinas','pinchos'),
S('nutria','Nutria marina',4,'agua',1.2,'seguir',{food:.2,luck:.12},'+20% comida, +12% suerte','remolino'),
S('pinguino','Pingüino',5,'hielo',1.2,'embestir',{speed:.1,crit:.05},'+10% velocidad, +5% crítico','glacial'),
S('sepia','Sepia',5,'rayo',1.25,'tirador',{rate:.12,crit:.03},'+12% cadencia, +3% crítico','tinta'),
S('foca','Foca',6,'agua',1.3,'seguir',{hp:45,magnet:.2},'+45 vida, +20% imán','canto'),
S('dragon','Dragón de mar',6,'veneno',1.35,'flotar',{area:.16,regen:1},'+16% área, +1 regeneración','remolino'),
S('luna','Pez luna',7,'agua',1.4,'tanque',{hp:80,armor:10},'+80 vida, +10 armadura','tsunami'),
S('cocodrilo','Cocodrilo marino',7,'veneno',1.5,'embestir',{dmg:.17,steal:.008},'+17% daño, 0.8% robo de vida','frenesi'),
S('morsa','Morsa',8,'hielo',1.4,'tanque',{hp:90,thorns:40},'+90 vida, +40 espinas','terremoto'),
S('duende','Tiburón duende',8,'abismo',1.5,'embestir',{crit:.1,critd:.3},'+10% crítico, +30% daño crítico','tinta'),
S('plesio','Plesiosaurio',9,'rayo',1.65,'seguir',{area:.18,rate:.12},'+18% área, +12% cadencia','tormenta'),
S('dunkle','Dunkleosteus',9,'colmillo',1.55,'embestir',{armor:22,dmg:.2},'+22 armadura, +20% daño','terremoto'),
S('fenix','Fénix marino',10,'colmillo',1.9,'embestir',{dmg:.32,speed:.12,crit:.08},'+32% daño, +12% velocidad, +8% crítico','frenesi'),
S('zaratan','Zaratán',10,'veneno',1.75,'tanque',{hp:260,armor:30,regen:5},'+260 vida, +30 armadura, +5 regeneración','terremoto'),
S('cristal','Pez cristal',3,'hielo',.95,'flotar',{area:.08,crit:.04},'+8% área, +4% crítico','glacial'),
S('globobomba','Globo bomba',4,'veneno',1.05,'explotar',{thorns:15,hp:20},'+15 espinas, +20 vida','pinchos'),
S('cofre','Pez cofre',5,'colmillo',1.1,'escudo',{armor:12,hp:30},'+12 armadura, +30 vida','terremoto'),
S('medusareina','Medusa reina',6,'rayo',1.2,'invocador',{rate:.12,proj:1},'+12% cadencia, +1 proyectil','tormenta'),
S('vibora','Pez víbora',7,'abismo',1.15,'saltarin',{dmg:.18,crit:.08},'+18% daño, +8% crítico','frenesi'),
S('manta','Manta astral',8,'agua',1.35,'flotar',{speed:.12,area:.12},'+12% velocidad, +12% área','tsunami'),
S('aurora','Dragón aurora',9,'hielo',1.4,'embestir',{dmg:.2,area:.15,rate:.1},'+20% daño, +15% área, +10% cadencia','glacial'),
S('destinia','Pez Destino',10,'abismo',1.55,'saltarin',{dmg:.3,rate:.15,luck:.2,hp:120},'+30% daño, +15% cadencia, +20% suerte, +120 vida','destino')];
export const START={payaso:'burbujas',camaron:'mordida',medusita:'descarga',caracol:'aura',ajolote:'lanza'};
export const SP=Object.fromEntries(SPECIES.map(s=>[s.id,s]));
export const byTier=t=>SPECIES.filter(s=>s.t===t);
export const FOODREQ=[0,34,105,240,450,900,1700,2900,4600,7000];// comida para pasar de nivel t a t+1
export const ULTS={remolino:['Remolino','Un vórtice atrapa y tritura a la horda'],frenesi:['Frenesí','Te comes lo que toques durante 6 s'],tormenta:['Tormenta','Rayos sobre toda la horda'],terremoto:['Terremoto','Golpe enorme a tu alrededor'],glacial:['Glaciación','Congela todo durante 4 s'],pinchos:['Lluvia de púas','Púas en todas direcciones'],tinta:['Marea negra','Tinta que frena y envenena'],canto:['Canto del mar','Ondas que empujan y te curan'],tsunami:['Tsunami','Una ola gigante arrasa al frente'],destino:['Lluvia del Destino','Estrellas caen sobre toda la horda y te curan']};
export const RAR=[['Común','#9fc3cc',1],['Poco común','#6fe08a',1.35],['Raro','#4fb4ff',1.8],['Épico','#c77dff',2.5],['Legendario','#ffc233',3.5]];
// armas: base y mejoras posibles
const W=(id,n,el,ic,d,b,up)=>({id,n,el,ic,d,b,up});
export const WEAPONS=[
W('burbujas','Burbujas','agua',0,'Burbujas que persiguen al más cercano',{dmg:13,cd:.85,n:2,area:1,sp:20,pierce:1},{dmg:.2,n:.5,cd:.1,pierce:.5}),
W('mordida','Mordida','colmillo',5,'Un mordisco enorme hacia delante',{dmg:27,cd:.95,n:1,area:1,sp:0},{dmg:.2,area:.14,cd:.1,n:.34}),
W('descarga','Descarga','rayo',4,'Un rayo que salta entre enemigos',{dmg:15,cd:1.15,n:3,area:1,sp:0},{dmg:.2,n:.9,cd:.1,area:.12}),
W('puas','Púas de erizo','veneno',3,'Dispara púas en círculo',{dmg:12,cd:1.5,n:8,area:1,sp:22,pierce:2},{dmg:.2,n:1.6,cd:.1,pierce:.6}),
W('tinta','Nube de tinta','abismo',6,'Charcos que hacen daño y frenan',{dmg:8,cd:2.4,n:1,area:1,sp:0},{dmg:.22,area:.14,cd:.1,n:.4}),
W('remolino','Remolino','agua',7,'Un torbellino que arrastra enemigos',{dmg:9,cd:3.6,n:1,area:1,sp:7},{dmg:.22,area:.14,cd:.1,n:.34}),
W('caracolas','Caracolas','colmillo',8,'Giran a tu alrededor',{dmg:16,cd:.5,n:2,area:1,sp:2.6},{dmg:.2,n:.5,area:.12,sp:.12}),
W('lanza','Lanza de hielo','hielo',9,'Atraviesa a toda la fila y frena',{dmg:30,cd:1.35,n:1,area:1,sp:34,pierce:6},{dmg:.2,n:.4,cd:.1,area:.12}),
W('aura','Aura tóxica','veneno',10,'Quema a todo lo que se acerca',{dmg:6,cd:.4,n:1,area:1,sp:0},{dmg:.22,area:.12,cd:.07}),
W('sonar','Sonar','abismo',11,'Una onda que golpea y empuja',{dmg:19,cd:2.3,n:1,area:1,sp:20},{dmg:.2,area:.14,cd:.11}),
W('minas','Minas marinas','colmillo',12,'Deja minas que explotan',{dmg:40,cd:1.9,n:1,area:1,sp:0},{dmg:.2,area:.13,cd:.1,n:.4}),
W('cardumen','Cardumen aliado','hielo',13,'Pececitos que cazan por ti',{dmg:12,cd:.7,n:3,area:1,sp:22},{dmg:.2,n:.6,cd:.09})];
export const WP=Object.fromEntries(WEAPONS.map(w=>[w.id,w]));
export const UPN={dmg:'daño',n:'proyectil',cd:'cadencia',area:'área',pierce:'perforación',sp:'velocidad'};
const P=(id,n,k,v,ic,u)=>({id,n,k,v,ic,u});
export const PASSIVES=[P('fuerza','Mandíbula fuerte','dmg',.09,5,'% daño'),P('ritmo','Corriente veloz','rate',.08,14,'% cadencia'),P('amplitud','Marea alta','area',.1,11,'% área'),P('multi','Desove','proj',.5,13,' proyectil'),P('vida','Corazón de coral','hp',20,15,' vida'),P('regen','Esponja','regen',.5,16,' vida/s'),P('armadura','Caparazón','armor',7,17,' armadura'),P('veloz','Aletas largas','speed',.07,18,'% velocidad'),P('iman','Línea lateral','magnet',.25,19,'% imán'),P('suerte','Perla de la suerte','luck',.12,20,'% suerte'),P('saber','Memoria de delfín','xp',.09,21,'% XP'),P('critico','Colmillo afilado','crit',.06,22,'% crítico'),P('gula','Gula','food',.14,23,'% comida')];
export const PV=Object.fromEntries(PASSIVES.map(p=>[p.id,p]));
const I=(id,n,r,d,ic,mod)=>({id,n,r,d,ic,mod});
export const ITEMS=[
I('perla','Perla pulida',0,'+7% daño',20,{dmg:.07}),I('aleta','Aleta ligera',0,'+6% velocidad',18,{speed:.06}),I('concha','Concha dura',0,'+6 armadura',17,{armor:6}),I('alga','Alga nutritiva',0,'+18 vida y +0.3 regeneración',16,{hp:18,regen:.3}),I('diente','Diente de leche',0,'+5% crítico',22,{crit:.05}),I('migas','Migas de pan',0,'+10% comida',23,{food:.1}),
I('anzuelo','Anzuelo dorado',1,'+20% monedas y +8% suerte',24,{gold:.2,luck:.08}),I('erizo','Erizo de bolsillo',1,'+18 espinas',3,{thorns:18}),I('reloj','Reloj hundido',1,'+9% cadencia',14,{rate:.09}),I('bolsa','Bolsa de aire',1,'Un escudo bloquea un golpe cada 18 s',0,{shield:1}),I('bateria','Pila oxidada',1,'8% de lanzar un rayo al matar',4),I('huevo','Huevo de pez globo',1,'8% de explotar al matar',12),
I('vampiro','Diente de lamprea',2,'+2% robo de vida',5,{steal:.02}),I('ojo','Ojo del abismo',2,'+30% daño a élites y jefes',25,{elite:.3}),I('escama','Escama helada',2,'20% de congelar al golpear',9),I('gemelo','Caracola gemela',2,'+1 proyectil',8,{proj:1}),I('lupa','Gota mágica',2,'+14% área y +10% XP',11,{area:.14,xp:.1}),
I('corona','Corona de coral',3,'+28% daño',26,{dmg:.28}),I('tridente','Tridente antiguo',3,'Tormenta cada 8 s',27),I('ancla','Ancla fantasma',3,'Revives una vez',28),I('nucleo','Corazón del mar',3,'+20% cadencia y +20% área',15,{rate:.2,area:.2})];
export const IT=Object.fromEntries(ITEMS.map(i=>[i.id,i]));
export const SHRINE=[['dmg',.08,'% daño'],['rate',.07,'% cadencia'],['area',.08,'% área'],['hp',22,' vida'],['regen',.6,' vida/s'],['armor',7,' armadura'],['speed',.06,'% velocidad'],['crit',.05,'% crítico'],['critd',.18,'% daño crítico'],['luck',.12,'% suerte'],['xp',.08,'% XP'],['magnet',.25,'% imán'],['food',.12,'% comida'],['gold',.15,'% monedas']];
export const META=[['hp','Vida',10,10,'+10 vida inicial'],['dmg','Daño',.04,10,'+4% daño'],['speed','Velocidad',.02,6,'+2% velocidad'],['regen','Regeneración',.2,6,'+0.2 vida/s'],['luck','Suerte',.05,8,'+5% suerte'],['xp','Experiencia',.04,8,'+4% XP'],['food','Apetito',.05,8,'+5% comida'],['magnet','Imán',.1,5,'+10% imán'],['gold','Monedas',.06,6,'+6% monedas'],['reroll','Cambiar cartas',1,5,'+1 cambio por partida'],['banish','Quitar cartas',1,4,'+1 carta eliminada por partida'],['revive','Segunda vida',1,1,'Revives una vez por partida'],['huevo','Huevo inicial',1,1,'Empiezas cada partida con un huevo de mascota'],['mascota2','Segunda mascota',1,1,'Puedes tener dos mascotas a la vez'],['fusion','Catalizador',1,3,'Las fusiones legendarias piden 2 niveles menos de arma'],['brujula','Brújula marina',1,3,'Los eventos del mar llegan antes y dan más premio'],['bolsillo','Bolsillo extra',1,1,'Puedes llevar 6 armas en vez de 5']];
export const LIGAS=[['Charco',1,1],['Arrecife',1.35,1.4],['Mar abierto',1.8,1.9],['Fosa',2.5,2.6],['Abismo',3.6,3.6]];
// el ritmo base se pensó para 330 s por mar; cada modo lo comprime
export const MODOS=[{n:'Normal',cap:1050,t:270,alt:90,hp:1,dmg:1,bd:1,pl:1,d:'Jefe a los 4:30'},{n:'Difícil',cap:1250,t:120,alt:40,hp:.95,dmg:1.1,bd:1.18,pl:1.5,d:'Jefe a los 2:00. Todo crece más rápido'}];export const BASE=330;
// Poderes de bioma (tecla R)
export const POW={coral:['Muralla de coral','Corales afilados brotan a tu alrededor',56,'colmillo'],perla:['Perla gigante','Te protege 4 s y cura el 25% de tu vida',20,'agua'],ancla:['Ancla fantasma','Un ancla enorme cae y aplasta a la horda',28,'abismo'],erupcion:['Erupción','Columnas de lava bajo tus enemigos',54,'colmillo'],raices:['Raíces vivas','Atrapan y envenenan a todos los cercanos',57,'veneno'],ventisca:['Ventisca','Llueven témpanos que congelan',51,'hielo'],vacio:['Agujero del abismo','Absorbe a la horda y explota',7,'abismo'],tridente:['Tridentes de luz','Caen sobre los enemigos más fuertes',27,'rayo']};
// st = en qué mar aparece; cada mar tiene dos biomas posibles
export const MAPS=[
{n:'Arrecife Coral',st:0,top:[.42,.9,.95],bot:[.07,.5,.66],fog:.0125,sand:[.93,.84,.62],rock:[.55,.5,.62],hi:[.55,.8,.5],sun:[1.08,1.05,.95],amb:[.62,.76,.82],cau:.5,cor:70,kelp:60,rock2:34,ruin:5,glow:0,pw:'coral',ev:'corr',tip:'Las corrientes te empujan a toda velocidad',nat:['payaso','cirujano','angel','mariposa','leon','delfin','tortuga','globo','blanco','luna']},
{n:'Laguna de Perlas',st:0,top:[1,.74,.88],bot:[.44,.32,.66],fog:.0125,sand:[.95,.77,.81],rock:[.64,.48,.72],hi:[.98,.66,.8],sun:[1.08,1,1.04],amb:[.72,.64,.8],cau:.46,cor:46,kelp:20,rock2:24,ruin:0,glow:0,ct:[[1,.6,.8],[1,.85,.95],[.75,.6,1],[1,.75,.6]],pr:[['spon',26,9,1,2.3,{col:.5,top:2.4}],['anem',34,9,1,2],['perl',9,18,1.2,2.2,{col:1,top:1.6,poi:1.6,gap:5}]],pw:'perla',ev:'anem',tip:'Las anémonas grandes te curan',nat:['medusita','caracol','ajolote','estrella','caballito','medusa','raya','foca','nutria','luna','cosmica']},
{n:'Cementerio de Barcos',st:1,top:[1,.78,.5],bot:[.16,.36,.46],fog:.0135,sand:[.86,.7,.5],rock:[.46,.42,.48],hi:[.6,.6,.42],sun:[1.16,.98,.78],amb:[.66,.66,.72],cau:.44,cor:30,kelp:45,rock2:26,ruin:4,ships:4,ribs:9,glow:0,pw:'ancla',ev:'canon',tip:'Cañones fantasma disparan a todos',nat:['cangrejo','erizo','barracuda','pulpo','martillo','blanco','calamarg','duende','megalodon','nutria']},
{n:'Volcán Submarino',st:1,top:[.62,.22,.16],bot:[.15,.06,.11],fog:.0135,sand:[.34,.28,.31],rock:[.23,.19,.22],hi:[.42,.27,.25],sun:[1.28,.92,.76],amb:[.7,.54,.56],cau:.08,cor:22,kelp:0,rock2:30,ruin:0,glow:0,lava:1,ct:[[1.1,.4,.25],[1.2,.65,.2],[.8,.3,.4]],pr:[['basal',34,10,.9,2,{col:.9,top:3,gap:2,poi:.9}],['cono',8,26,1.3,2.3,{col:2.2,top:2.6,gap:8,poi:3}]],pw:'erupcion',ev:'geiser',tip:'Las grietas escupen lava: úsalas contra la horda',nat:['camaron','estrella','erizo','pirana','anguila','cocodrilo','martillo','dunkle','fenix','leon','mosasaurio']},
{n:'Bosque Hundido',st:2,top:[.35,.78,.55],bot:[.04,.3,.3],fog:.0145,sand:[.5,.62,.4],rock:[.33,.42,.38],hi:[.3,.62,.34],sun:[.98,1.06,.82],amb:[.5,.68,.6],cau:.42,cor:34,kelp:190,rock2:30,ruin:18,glow:0,pw:'raices',ev:'flor',tip:'Toca las flores brillantes: XP y velocidad',nat:['caballito','ajolote','nutria','dragon','cocodrilo','pulpo','calamar','tortuga','zaratan','mosasaurio','raya']},
{n:'Mar Helado',st:2,top:[.84,.96,1],bot:[.34,.6,.8],fog:.0125,sand:[.84,.92,.99],rock:[.6,.77,.92],hi:[1,1.02,1.05],sun:[.98,1.02,1.08],amb:[.56,.66,.8],cau:.3,cor:16,kelp:0,rock2:22,ruin:0,glow:0,ice:1,ct:[[.6,.9,1.1],[.8,.8,1.1],[.5,.75,1]],pr:[['berg',40,10,1,2.4,{col:.8,top:3,gap:3,poi:.9}],['crys',34,9,.8,1.7,{t:[[.6,1,1.15],[.8,.85,1.2]]}]],pw:'ventisca',ev:'carambano',tip:'Caen témpanos: congelan a quien golpean',nat:['ajolote','volador','pinguino','foca','narval','morsa','orca','cachalote','luna','espada','caballito']},
{n:'Fosa Abisal',st:3,top:[.2,.22,.5],bot:[.035,.04,.14],fog:.0155,sand:[.3,.28,.5],rock:[.2,.18,.38],hi:[.16,.5,.58],sun:[.78,.8,1.1],amb:[.5,.5,.78],cau:.12,cor:70,kelp:40,rock2:44,ruin:8,glow:1,pw:'vacio',ev:'chorro',tip:'Los chorros te lanzan muy alto',nat:['rape','calamarg','duende','medusa','anguila','sepia','dunkle','kraken','leviatan','cosmica']},
{n:'Atlántida Perdida',st:3,top:[.36,.84,.9],bot:[.05,.2,.4],fog:.0125,sand:[.66,.72,.7],rock:[.46,.54,.64],hi:[.86,.76,.42],sun:[1.12,1.04,.84],amb:[.56,.68,.82],cau:.55,cor:34,kelp:36,rock2:16,ruin:0,glow:0,tiles:1,ct:[[1,.8,.35],[.4,.9,.95],[.9,.5,.8]],pr:[['gcol',46,12,1.1,2,{col:.7,top:5,gap:3,poi:.8}],['temp',5,30,1.5,2.1,{gap:11,poi:4,flat:1,col:0}],['estat',9,20,1.2,2,{col:1,top:4,gap:5,poi:1.4}]],pw:'tridente',ev:'runa',tip:'Las runas doradas aumentan tu daño',nat:['espada','delfin','narval','sepia','plesio','cachalote','zaratan','leviatan','fenix','orca','angel']},
{n:'Océano Destiny',st:4,top:[.78,.55,.98],bot:[.13,.07,.32],fog:.0128,sand:[.8,.68,.9],rock:[.44,.34,.62],hi:[.5,.98,.86],sun:[1.12,.96,1.16],amb:[.72,.62,.92],cau:.48,cor:64,kelp:34,rock2:26,ruin:6,glow:1,ct:[[1,.45,.9],[.4,.95,1],[.75,.55,1],[1,.85,.45]],pw:'perla',ev:'runa',tip:'Las runas del destino te dan poder',nat:['cristal','globobomba','cofre','medusareina','vibora','manta','aurora','destinia','cosmica','fenix']}];
