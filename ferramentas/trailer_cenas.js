// tomadas do trailer: n quadros a 24 por segundo; dt = velocidade do tempo (menor que 1 = câmera lenta)
const C = module.exports = []; const t = (id, n, o) => C.push({ id, n, ...o });
const mix = '(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u)';
const voa = (a, b, p, q, f = 45, g = f) => `(T,u)=>{const m=${mix},e=u;return{p:m(${JSON.stringify(a)},${JSON.stringify(b)},e),a:m(${JSON.stringify(p)},${JSON.stringify(q)},e),fov:${f}+(${g}-${f})*u}}`;
// ---- magias: cada uma contra um grupo no campo
const CAMPO = [471, 254];
for (const [id, seg, d, dur] of [['orbe', 6, 12, 60], ['lanca', 14, 16, 72], ['arsenal', 20, 16, 84], ['juizo', 24, 18, 96], ['eterno', 30, 22, 110], ['genese', 60, 26, 130], ['laminas', 14, 10, 84], ['vortice', 20, 14, 96], ['fenix', 24, 16, 110], ['mare', 14, 14, 84], ['fenda', 14, 14, 84], ['estrela', 20, 16, 96], ['selo', 14, 12, 84], ['sopro', 8, 8, 60], ['correntes', 14, 12, 84]])
  t('mg_' + id, dur, { pre: `(T)=>{T.lugar(-1030,984,2.35,17.2);T.a=[0,1,2].map(i=>T.homem(${d}+(i%2)*2,(i-1)*3,{armadura:'guarda'}));T.anda(20);T.mira(T.a[1].f)}`, tick: `(T,i)=>{if(i===3)T.magia('${id}');if(i===3+${seg})T.solta()}`, cam: `(T,u)=>T.volta(T.P,T.P.yaw+Math.PI*.82+u*.4,7,2.6,2.2,60)` });
// ---- monstros
for (const id of ['oni', 'noxarath', 'dragao', 'dragaoF', 'troll', 'golem', 'lich', 'reiVampiro', 'generalD', 'legiao', 'semCabeca', 'manticora', 'titaM', 'arcebispo'])
  t('mo_' + id, 48, { pre: `(T,m)=>{T.lugar(-1030,984,2.35,17.4);m.q=T.fera('${id}',14,0,{nv:5});m.q.est='caca';m.yy=T.P.yaw+Math.PI}`, cam: `(T,u,m)=>{const q=m.q.p||m.q.f.p,k=(FERAS.ESP['${id}'].h||1.8);return T.volta({x:q.x,y:q.y,z:q.z},T.m.yy+Math.PI+.5-u*.4,2.5+k*1.6,k*.45,k*.62,42)}` });
// ---- espada
const luta = (tec, d = 2, o = '{}') => `(T,m)=>{T.lugar(-1030,984,2.35,17);m.q=T.homem(${d},0,${o});T.anda(10);T.mira(m.q.f)}`;
t('es_combo', 60, { pre: luta(0), tick: `(T,i)=>{T.tel('Mouse0',i%5<2?1:0)}`, cam: `(T,u)=>T.volta(T.P,T.P.yaw+1.2+u*.9,4.2,1.3,1.1,50)` });
for (const k of [1, 2, 3, 4]) t('es_f' + k, 72, { pre: luta(0, 2.6), tick: `(T,i)=>{if(i===2||i===22)T.toque('Digit${k}')}`, cam: `(T,u)=>T.volta(T.P,T.P.yaw+.9+u*.8,5.2,1.5,1.1,50)` });
t('es_e', 30, { pre: luta(0, 16), tick: `(T,i)=>{if(i===3)T.toque('KeyE')}`, cam: `(T,u,m)=>T.volta(m.q.f.p,2.35+2.4-u*.4,4.6,1.2,1.1,55)` });
t('es_carga', 120, { pre: luta(0, 60), tick: `(T,i)=>{if(i===2)T.tel('KeyE');if(i===78)T.tel('KeyE',0)}`, cam: `(T,u)=>T.volta(T.P,T.P.yaw+2.4+u*.8,6,1,1.3,60)` });
