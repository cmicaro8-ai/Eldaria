// uso: [LARG=640] node testes/pvp.js modo semente [armadura] : jogador automático com teclas de verdade contra um lutador; conta o que aconteceu e fotografa a tela do jogo
require('./kit')(([modo,sem,arm])=>{const j=jogo,f=MAR.f,ar=MAR.ar,P=j.P,N=MARCIAL_NUCLEO,tc=j.X.teclas,o={modo};K.zera();if(!f.armas.mao){K.tel('Backslash');K.tel('Backslash',0);K.anda(50)}K.w=480;K.h=300;MAR.cfg.inimigos='nao';
let s=sem*7919;const r=()=>(s=(s*16807)%2147483647)/2147483647,cnt={},nota=(k)=>cnt[k]=(cnt[k]||0)+1,ae=MAR.aoEvento;const fotos={};let pede=null;MAR.aoEvento=(e)=>{if(/ferida|aparo|bloqueio|rebate|execucao|execGolpe|morte|confronto|mutila|bissecta|quebraGuarda|derruba|esquivaPerfeita/.test(e.tipo)){const eu=e.de===f||e.tipo==='execucao'&&e.f===f;nota(e.tipo+(eu?'':'_dele'));if(!fotos[e.tipo]&&e.tipo!=='execGolpe'){fotos[e.tipo]=1;pede=e.tipo}}return ae?.(e)};
const t0=performance.now();let i=0,vit=0,der=0,E=0,seg=0,mb=0,gol=0,preso=0,mp=0,ult='',ultN='',pn=0,mpn=0,vira=0,mx=0,longe=0,imp=0,ops=[],fim=0,durL=[],ini=0;let n=null;const so=(k)=>{K.tel(k,1);ops.push([i+3+(r()*3|0),k])};
for(;i<7200&&performance.now()-t0<48000;i++){
 if(!n||n.morto||n.f.est==='morto'&&++fim>150||!MAR.S.npcs.includes(n)){fim=0;if(vit+der>=6)break;MAR.limpa();MAR.S.morto=0;MAR.restauraEu();for(const k in f.rec)f.rec[k]=0;f.vigor=100;const a=P.cy;n=K.perto({modo,arma:'katana',armadura:arm||'media',dominio:6,nivel:10,look:2+(i%4)},7);n.nota=0;ini=i;K.anda(5);if(!f.armas.mao)so('Backslash')}
 for(let q=0;q<ops.length;)ops[q][0]<=i?K.tel(ops.splice(q,1)[0][1],0):q++;
 const g=n.f,d=N.distH(f.p,g.p),vivo=g.est!=='morto'&&f.est!=='morto';if(g.est==='morto'&&!n.nota){n.nota=1;vit++;durL.push(((i-ini)/60).toFixed(1))}if(f.est==='morto'&&!n.nota){n.nota=1;der++;durL.push(-((i-ini)/60).toFixed(1));fim=1e3*0}
 if(f.est==='morto'&&MAR.S.morto<=0)n=null;
 if(vivo&&!MAR.cine.k){P.cy+=N.difA(P.cy,Math.atan2(g.p.x-P.x,g.p.z-P.z))*.25;P.cp=.1;const vem=g.est==='ataque'&&g.fase!=='recup'&&d<3.6,ab=ar.executavel(f)===g;
  if(E>0){if(--E===0)K.tel('KeyE',0)}
  else if(ab&&/livre/.test(f.est)){so('KeyE')}
  else if(d>6&&r()<.03&&f.est==='livre'){K.tel('KeyE',1);E=20+(r()*70|0);imp++}
  else if(vem&&!mb&&r()<.25&&f.est==='livre'){K.tel('Mouse2',1);mb=26}
  else if(!mb&&d<3.4&&r()<.16){so('Mouse0');gol++}
  else if(d<4&&r()<.006)so(['Digit1','Digit2','Digit3','Digit4'][r()*4|0]);
  if(mb&&--mb===0)K.tel('Mouse2',0);tc.KeyW=d>2.4?1:0;tc.KeyA=d<4&&(i/90|0)%2?1:0}else{tc.KeyW=tc.KeyA=0;if(mb){mb=0;K.tel('Mouse2',0)}if(E){E=0;K.tel('KeyE',0)}}
 const q0=performance.now(),yy=P.cy,px=P.x,pz=P.z;K.anda(1);mx=Math.max(mx,performance.now()-q0);if(Math.hypot(P.x-px,P.z-pz)>3&&f.est!=='impulso')longe++;
 if(![f.p.x,f.p.y,f.hp,g.p.x,g.hp].every(Number.isFinite)){o.nan=i;break}
 const cin=!!MAR.cine.k;if(f.est===ult&&!/livre|morto|defesa/.test(ult)&&!cin){if(++preso>mp){mp=preso;o.preso=ult}}else preso=0;ult=f.est;if(g.est===ultN&&!/livre|morto|defesa|magia/.test(ultN)&&!cin){if(++pn>mpn){mpn=pn;o.presoN=ultN}}else pn=0;ultN=g.est;
 if(sem>90?i%45===20&&K.L.length<12:pede&&K.L.length<12){const p=pede;pede=null;for(let q=0;q<2;q++)K.anda(1);j.desenha();j.desenha();K.tela();(o.fotos||=[]).push(p)}}
MAR.aoEvento=ae;Object.assign(o,{quadros:i,vit,der,durL,golpes:gol,impulsos:imp,saltosEstranhos:longe,presoMax:mp,presoNMax:mpn,maiorQuadro:Math.round(mx),cnt});o.erro=MAR.S.erro&&String(MAR.S.erro.stack).slice(0,600);o.f=K.folha(4);return o},'pvp_'+process.argv[2],{novo:1,arg:process.argv.slice(2)});
