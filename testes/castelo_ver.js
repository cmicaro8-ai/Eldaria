// uso: node testes/castelo_ver.js : fotos do castelo, medidas e caminhada pelas escadas
require('./kit')(()=>{const j=jogo,C=CASTELO,T3=MOTOR.THREE,o=[];K.anda(5);MAR.cfg.inimigos='nao';K.w=640;K.h=400;const cam=j.cam();j.G.hour=14;
const vai=(k,x,z)=>{const p=C.ponto(k,x,z);j.J.teleporte(p.x,p.z);j.P.y=p.y+.1;j.P.gr=true;j.P.vy=0;K.anda(40);return p};
const foto=(a,b)=>{cam.position.set(a.x,a.y,a.z);cam.lookAt(b.x,b.y,b.z);cam.updateMatrixWorld();j.desenha();const g=j.ren().domElement,c=document.createElement('canvas');c.width=640;c.height=400;const s=Math.min(g.width/640,g.height/400);c.getContext('2d').drawImage(g,(g.width-640*s)/2,(g.height-400*s)/2,640*s,400*s,0,0,640,400);K.L.push(c)};
const q=(k,x,y,z)=>{const p=C.ponto(k,x,z);p.y+=y;return p};
vai(-1,0,75);foto(q(-1,40,26,105),q(-1,0,20,0));vai(-1,0,40);foto(q(-1,18,4,48),q(-1,-2,14,0));
for(let k=0;k<6;k++){const S=C.andares[k].S;vai(k,0,S-5);o.push([k,j.P.y.toFixed(1),(C.y+C.andares[k].y).toFixed(1),C.onde(j.P.x,j.P.y,j.P.z)]);foto(q(k,S*.72,k<5?5.6:7,S*.8),q(k,-S*.3,1.2,-S*.4))}
return {f:K.folha(2),o,erro:MAR.S.erro?.stack}},'castelo_ver',{novo:1})
