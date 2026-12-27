// uso: REINO=1 node testes/npc_obra.js (abre um Chromium próprio, precisa do pacote playwright)
// obra: destrói uma casa, moradores consertam; perf de desastre
require('./kit')((a)=>{const V=VIDA,M=V.M,j=jogo,L=V.luta;j.setQ(0);j.G.hour=8;const v=M.vm.get('corvo');j.J.teleporte(v.x,v.z+4);j.G.comecou=true;const p=(n)=>{let m=0;for(let i=0;i<n;i++){const t=performance.now();j.passo(1/60);m=Math.max(m,performance.now()-t)}return m};p(200);const R={};const c=v.moradas.map(c=>[Math.hypot(c.x-j.P.x,c.z-j.P.z),c]).sort((a,b)=>a[0]-b[0])[1][1];const h=(x,z)=>j.PH.chao(x,z,j.T.hAt(x,z)+2);
for(let k=0;k<3;k++){j.PO.impacto(new MOTOR.THREE.Vector3(c.x+2*(k-1),h(c.x,c.z)+1.5,c.z),{R:8,en:500,dano:20,imp:9,treme:.2,dir:new MOTOR.THREE.Vector3(0,-1,0)});R['m'+k]=p(40)|0}
R.m9=p(200)|0;R.ob=v.obras.map(o=>[o.falta,o.x-c.x|0,o.z-c.z|0]);const cont=()=>{let n=0;const s=j.VG;return JSON.stringify([!!s])};R.gente=v.gente.filter(b=>b.obra).map(b=>b.oficio+' '+b.hs+' '+(b.vida|0));j.J.teleporte(v.x+45,v.z+4);
R.H=[];const t0=performance.now();let lh=-9;while(v.obras.length&&performance.now()-t0<62000){j.passo(1/30);if(M.T-lh>1){lh=M.T;R.H.push([+M.T.toFixed(1),v.obras.map(o=>+o.falta.toFixed(1)).join('/'),v.gente.filter(b=>b.tarefa?.k==='reconstruir').map(b=>b.mov?'a':b.acao?'C':'p').join('')].join(' '))}}
j.J.teleporte(v.x+60,v.z+60);p(500);R.cons=V.st.consertos;R.ult=V.nav.st;return R},'o1')
