// uso: REINO=1 node testes/npc_navega.js (abre um Chromium próprio, precisa do pacote playwright)
// navegação: cada pessoa vai de onde está até casa/trabalho; portas; travados
require('./kit')((a)=>{const [vil]=a,V=VIDA,M=V.M,j=jogo;j.setQ(0);j.G.hour=11;j.G.comecou=true;const v=M.vm.get(vil);j.J.teleporte(v.x+3,v.z+3);const p=(n)=>{for(let i=0;i<n;i++)j.passo(1/60)};p(200);const R={vil};
const W0=j.G.portas,abre={};
// manda todo mundo para casa e mede chegada
const G=v.gente.filter(b=>!b.morto&&!b.mov?.via&&b.casa&&b.lod<3);for(const b of G){M.larga(b);b.mov=null;b.acao=null;b.dentro=null;b.dorme=0;b.bt.clear();b.hs='rotina';b.trv=0;b.mk={x:b.x,z:b.z,t:0};b.alvoT=b.casa.dentroP||b.casa;b.tarefa=null;b.ok=0;M.marca(b,M.T+99);M.vai(b,b.alvoT,2.2,{corre:1})}
let muro=0,passos=0;const D0=(b)=>Math.hypot(b.x-b.alvoT.x,b.z-b.alvoT.z);G.forEach(b=>b.d0=D0(b));let desliza=0;const tt=performance.now();for(let k=0;k<300&&performance.now()-tt<55000&&G.some(b=>!b.ok&&b.mov);k++){R.seg=k/2;p(30);for(const b of G){b.yaA=b.yaw;M.marca(b,M.T+99);if(D0(b)<2.2)b.ok=1;if(b.lod<2&&!b.ok){passos++;if(j.PH.solido(b.x,(b.y||0)+1,b.z,-.05))muro++}}}
const falha=G.filter(b=>!b.ok);R.sem=G.filter(b=>!b.ok&&!b.mov).length;R.n=G.length;R.ok=G.filter(b=>b.ok).length;R.muro=muro+'/'+passos;R.falha=falha.slice(0,8).map(b=>[b.nome,b.lod,D0(b)|0,b.d0|0,!!b.mov,b.mov&&!!b.mov.rota]);R.nav={r:V.nav.st.rotas,f:V.nav.st.falhas,max:V.nav.st.maxMs};return R},'b1',{arg:JSON.parse(process.argv[2])})
