// uso: REINO=1 node testes/npc_missoes.js — cada tipo de missão, da oferta ao pagamento
require('./kit')((a)=>{const V=VIDA,M=V.M,S=M.soc,j=jogo,E=M.eu;j.setQ(0);const p=(n)=>{for(let i=0;i<n;i++)j.passo(1/30)};p(60);const R={};
const um=(t,prep)=>{for(let k=0;k<900;k++){const v=M.V[k%M.V.length];prep?.(v);const m=S.gera(v);if(!m)continue;if(m.t===t)return S.aceita(m);S.mis.splice(S.mis.indexOf(m),1);M.G[m.dono].missao=null}};
const fim=(t,m,extra)=>{R[t]=m?{est:m.est,pago:m.pago,extra}:'não gerou'};let m;
m=um('falta',v=>v.est.comida=0);if(m){const s=S.entrega(m);E.inv[m.b]=5;const e0=M.vm.get(m.v).est[m.b];S.entrega(m);fim('falta',m,['sem item: '+s,'estoque '+Math.round(e0)+'→'+Math.round(M.vm.get(m.v).est[m.b])])}else fim('falta');
m=um('remedio',v=>{const f=v.gente.find(b=>!b.morto&&!b.estrada&&!b.missao);f.vida=f.vidaMax*.3;v.feridos=[f.id]});if(m){E.inv.remedio=1;const f=M.G[m.alvo],o=f.eu;S.entrega(m);fim('remedio',m,['vida '+f.vida,'opinião '+Math.round(o)+'→'+Math.round(f.eu)])}else fim('remedio');
m=um('obra',v=>{if(!v.obras.length)v.obras.push({x:v.x+3,z:v.z+3,falta:9,T:M.T})});if(m){E.inv.lenha=4;S.entrega(m);fim('obra',m)}else fim('obra');
m=um('carta');if(m){const b=M.G[m.alvo],n=NPC_FALAS;S.entrega(m);fim('carta',m,[b.nome])}else fim('carta');
m=um('covil');if(m){const c=S.covis().find(c=>c.id===m.ch),s=S.entrega(m),f0=M.W.covis;M.W.covis=()=>f0().filter(x=>x.id!==m.ch);S.confere(m);const pr=m.pronta;S.entrega(m);M.W.covis=f0;fim('covil',m,['antes de vencer: '+s,'pronta '+pr,c.n])}else fim('covil');
for(const seg of [1,0]){m=um('escolta');if(!m){fim('escolta'+seg);continue}const d=M.G[m.dono];const t0=performance.now();let n=0;while(m.est==='aceita'&&performance.now()-t0<30000){if(seg||n===0)j.J.teleporte(d.x+3,d.z);if(!seg&&n===0)j.J.teleporte(d.x+400,d.z);if(d.viagem&&d.mov?.via){const V=d.viagem,L=V.e.L;V.d=V.dir>0?Math.max(V.d,Math.min(L-30,V.d+30)):Math.min(V.d,Math.max(30,V.d-30))}p(30);n++}R['escolta '+(seg?'junto':'longe')]={est:m.est,t:d.tarefa?.k,v:!!d.viagem,via:!!d.mov?.via,dd:d.viagem?.d|0,hs:d.hs,lod:d.lod,n,pago:m.pago,de:m.de,para:d.vila.id}}
return R},'missoes')
