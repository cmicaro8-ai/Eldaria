// magias novas: node testes/v17m.js 0|1|2 (maré, fenda, estrela)
require('./kit')((k)=>{const j=jogo,PO=j.PO,P=j.P,G=j.G,o={},R=[],T=(n,v,x)=>R.push((v?'OK ':'FALHA ')+n+(v?'':' '+JSON.stringify(x??null)));K.w=480;K.h=330;document.body.classList.add('semhud');
const id=['mare','fenda','estrela'][k],i=PO.PODER.findIndex(p=>p.id===id),slot=PO.M.eq.indexOf(i);T('vem equipada',slot>=0,PO.M.eq);const [x,z]=G.provas.W(0,30);K.zera();j.J.teleporte(x,z);P.cy=P.yaw=G.provas.a+3.14;P.cp=k?.18:.08;K.anda(30);P.mp=1500;
const cap=()=>{j.desenha();const g=j.ren().domElement,c=document.createElement('canvas');c.width=K.w;c.height=K.h;const s=Math.min(g.width/K.w,g.height/K.h);c.getContext('2d').drawImage(g,(g.width-K.w*s)/2,(g.height-K.h*s)/2,K.w*s,K.h*s,0,0,K.w,K.h);K.L.push(c)};
const n=[8,14].map(d=>{const q=K.perto({modo:'passivo'},d);q.f.hp=q.f.hpMax=9000;return q});PO.M.eq[0]=PO.M.sel=i;PO.M.slot=0;
const real=(d)=>dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:'KeyZ',key:'z',bubbles:true,cancelable:true}));real(1);K.anda(50);cap();K.anda(80);cap();T('carrega ao máximo',PO.M.cur?.nv===2,PO.M.cur?.nv);
const m0=j.ren().info.programs.length,q={x:P.x,z:P.z},s=Math.sin(P.cy),c=Math.cos(P.cy),v=(d,la,al,o2)=>{const m=j.cam(),X=q.x+s*d+c*la,Z=q.z+c*d-s*la;m.position.set(X,j.T.hAt(X,Z)+al,Z);const ox=q.x+s*o2,oz=q.z+c*o2;m.lookAt(ox,j.T.hAt(ox,oz)+3,oz);m.updateMatrixWorld();cap()};
for(const a of [n])if(k===2){P.cp=.22;K.anda(20)}
real(0);let mx=0,t=0;const pas=k===2?[20,24,22,6,12,40]:k?[8,10,14,20,30,60]:[14,22,26,30,40,60];for(const p of pas){for(let u=0;u<p;u++){const a=performance.now();K.anda(1);mx=Math.max(mx,performance.now()-a);t++}cap();if(k===0)v(-10,46,20,30)}
v(-14,16,12,22);o.ms=Math.round(mx);o.dano=n.map(q=>Math.round(9000-q.f.hp));T('acerta inimigos',o.dano.some(d=>d>50),o.dano);T('nenhum programa novo no golpe',j.ren().info.programs.length===m0,[m0,j.ren().info.programs.length]);K.anda(300);T('termina',!PO.M.ativas.some(a=>a.pw.id===id),PO.M.ativas.map(a=>a.estado));v(-14,16,12,22);
o.erro=MAR.S.erro&&String(MAR.S.erro.stack).slice(0,400);return {f:K.folha(4),R,o}},'v17m'+(process.argv[2]||0),{novo:1,arg:+process.argv[2]||0});
