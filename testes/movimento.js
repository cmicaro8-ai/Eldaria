// pulo duplo, dash no ar, voo só no F, escalada só com Alt, câmera parada com o mouse parado
require('./kit')(()=>{const j=jogo,P=j.P,f=MAR.f,o={},PH=j.PH;K.zera();j.G.comecou=true;j.G.paused=false;K.tel=(c,d=1)=>dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,bubbles:true,cancelable:true}));
const alt=()=>P.y-PH.chao(P.x,P.z,P.y+.1);const pousa=()=>{for(let i=0;i<400&&!P.gr;i++)K.anda(1);K.anda(30)};
const salto=(seg)=>{pousa();const y=P.y;let m=0,v=0;K.tel('Space');K.anda(2);K.tel('Space',0);for(let i=0;i<90;i++){if(seg.includes(i)){K.tel('Space');K.anda(1);K.tel('Space',0)}K.anda(1);m=Math.max(m,P.y-y);if(P.est==='voo')v=1}return [+m.toFixed(2),P.est,v]};
o.um=salto([]);o.dois=salto([20]);o.tres=salto([20,30,36]);o.rapido=salto([4,8]);
pousa();K.tel('KeyF');K.anda(20);o.F=P.est;K.tel('KeyF',0);K.tel('KeyF');K.anda(5);o.F2=P.est;pousa();
if(!f.armas.mao){K.tel('Backslash');K.tel('Backslash',0);K.anda(40)}
const dash=(ar)=>{pousa();const x=P.x,z=P.z;if(ar){K.tel('Space');K.anda(8);K.tel('Space',0)}const y0=P.y;K.tel('KeyQ');K.anda(1);K.tel('KeyQ',0);const e=f.est;K.anda(11);const r=[e,+Math.hypot(P.x-x,P.z-z).toFixed(2),+(P.y-y0).toFixed(2)];K.tel('KeyQ');K.anda(1);K.tel('KeyQ',0);r.push(f.est);K.anda(60);return r};
o.dashChao=dash(0);f.rec.dash=0;f.vigor=100;o.dashAr=dash(1);
// parede de teste
const x=P.x,z=P.z,w=PH.add({x,z:z+3,hx:4,hz:.5,rot:0,y0:P.y-2,y1:P.y+7,t:'pedra'});pousa();P.cy=0;
const anda=(alt)=>{j.J.teleporte(x,z,PH.chao(x,z,P.y+1));P.cy=0;K.anda(20);if(alt)K.tel('AltLeft');K.tel('KeyW');const E=new Set();let m=0;const y=P.y;for(let i=0;i<150;i++){K.anda(1);E.add(P.est);m=Math.max(m,P.y-y)}K.tel('KeyW',0);const r=[[...E].join('>'),+m.toFixed(2)];if(alt){K.tel('AltLeft',0);K.anda(3);r.push(P.est)}return r};
o.semAlt=anda(0);o.comAlt=anda(1);pousa();
o.alto=(()=>{j.J.teleporte(x,z,PH.chao(x,z,P.y+1));P.cy=0;K.anda(10);K.tel('AltLeft');K.tel('KeyW');let i=0;for(;i<600&&P.est!=='chao'||i<40;i++)K.anda(1);K.tel('AltLeft',0);K.tel('KeyW',0);K.anda(10);return [i,+(P.y-(w.y0+2)).toFixed(2),P.est]})();PH.tira(w);
return {o,erro:MAR.S.erro?.stack}},'mov',{novo:1})
