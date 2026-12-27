// uso: REINO=1 node testes/castelo_sobe.js : percorre as sete etapas (selos, escadas a pé, nascimento, chefe) derrubando os inimigos pela regra
require('./kit')(()=>{const j=jogo,X=MAR.reino,C=CASTELO,P=j.P,ar=MAR.ar,N=MARCIAL_NUCLEO,o=[];const tc=j.X.teclas;K.anda(5);j.G.comecou=true;MAR.cfg.inimigos='sim';let pr=[];const pro=[];
const poe=(k,x,z)=>{const p=C.ponto(k,x,z);j.J.teleporte(p.x,p.z);P.y=p.y+.1;P.vy=0;P.gr=true;K.anda(3)};
poe(-1,0,44);let max=0;for(let t=0;t<40;t++)K.anda(5);
const vivo=(l)=>l.npcs.filter(n=>!n.morreu&&n.f.est!=='morto');
for(let e=0;e<7;e++){const l=X.castelo[e];if(e)poe(e-1,e===6?0:0,e===6?9:C.andares[e-1].S-4);MAR.f.hp=100;let nasc=0,rod=0,fora=0;const nomes=new Set();
 for(let r=0;r<16&&l.est!=='limpo'&&!X.limpo(l);r++){K.anda(45);const V=vivo(l);nasc=Math.max(nasc,V.length);max=Math.max(max,MAR.S.npcs.filter(n=>!n.morreu&&n.f.est!=='morto').length);for(const n of V){nomes.add(n.f.nome);if(Math.abs(n.f.p.y-l.y0)>1.2)fora++}
  MAR.f.hp=100;if(e===6&&r<5&&l.rei){l.rei.f.hp=l.rei.f.hpMax*(1-r*.18);continue}if(r>1&&V[0])ar.mata(V[0].f,'golpe',MAR.f);rod=r}
 const selo=C.selos[e]?C.selos[e].c.off:null;
 // sobe a pé
 let y0=P.y,ok='-';if(e<6){const A=C.andares[e-1];if(e){poe(e-1,A.ex,A.z0-A.dir*2);P.cy=P.yaw=C.rot+(A.dir>0?0:Math.PI);}else{poe(-1,0,22);P.cy=P.yaw=C.rot+Math.PI}tc.KeyW=1;for(let i=0;i<70&&C.onde(P.x,P.y,P.z)!==(e?e:0);i++)K.anda(6);K.anda(20);tc.KeyW=0;ok=C.onde(P.x,P.y,P.z)}
 o.push([e,l.T.n,l.est,X.limpo(l)?'ok':'NAO','vivos '+nasc,[...nomes].length+' tipos','fora '+fora,'selo aberto '+selo,'chegou '+ok+' y'+(P.y-C.y).toFixed(1),l.fase||0])}
return {o,max,premio:MAR.cfg.premio,arma:MAR.cfg.arma,erro:MAR.S.erro?.stack}},'castelo_sobe',{novo:1})
