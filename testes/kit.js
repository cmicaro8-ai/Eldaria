// folha: tira quadros do jogo com câmera própria
const L=require('../ferramentas/lib');
module.exports=async(fn,nome,o={})=>{const t=await L.abre({novo:o.novo,});const p=t.p;let r;
try{await p.evaluate(()=>{const j=jogo,T=MOTOR.THREE;if(window.ELDORIA){ELDORIA.BOSS.length=0;for(const k in ELDORIA.EV)ELDORIA.EV[k]=()=>0}window.K={L:[],w:320,h:300,
 cam(q,ang=.9,d=3.4,al=1.3,oy=1){const c=j.cam();const a=(q.yaw||0)+ang;c.position.set(q.p.x+Math.sin(a)*d,q.p.y+al,q.p.z+Math.cos(a)*d);c.lookAt(q.p.x,q.p.y+oy,q.p.z);c.updateMatrixWorld()},
 foto(q,ang,d,al,oy){this.cam(q,ang,d,al,oy);j.desenha();const g=j.ren().domElement,c=document.createElement('canvas');c.width=this.w;c.height=this.h;const s=Math.min(g.width/this.w,g.height/this.h);c.getContext('2d').drawImage(g,(g.width-this.w*s)/2,(g.height-this.h*s)/2,this.w*s,this.h*s,0,0,this.w,this.h);this.L.push(c)},
 tela(){j.desenha();const g=j.ren().domElement,c=document.createElement('canvas');c.width=this.w;c.height=this.h;const s=Math.max(this.w/g.width,this.h/g.height);c.getContext('2d').drawImage(g,(this.w-g.width*s)/2,(this.h-g.height*s)/2,g.width*s,g.height*s);this.L.push(c)},
 anda(n,dt=1/60){for(let i=0;i<n;i++)j.passo(dt)},
 folha(cols=4){const R=Math.ceil(this.L.length/cols),c=document.createElement('canvas');c.width=cols*this.w;c.height=R*this.h;const x=c.getContext('2d');this.L.forEach((q,i)=>x.drawImage(q,(i%cols)*this.w,(i/cols|0)*this.h));this.L=[];return c.toDataURL('image/jpeg',.88)},
 tel(k,d=1){MAR.entrada(k,d)},
 zera(){MAR.limpa();MAR.S.morto=0;MAR.restauraEu();const [x,z]=j.G.provas.W(0,9);j.J.teleporte(x,z);j.P.cy=j.P.yaw=j.G.provas.a+Math.PI;j.P.cp=.08;j.G.lento_=0;MAR.S.alvo=0;MAR.f.alvo=null;this.anda(3)},
 perto(m={},d=1.7){const P=j.P,s=Math.sin(P.cy),c=Math.cos(P.cy);return MAR.npc({modo:'passivo',x:P.x+s*d,z:P.z+c*d,yaw:P.cy+Math.PI,...m})}}});
r=await p.evaluate(fn,o.arg);if(r&&r.f){require('fs').writeFileSync(__dirname+'/'+nome+'.jpg',Buffer.from(r.f.split(',')[1],'base64'));delete r.f}console.log(JSON.stringify(r,null,0)?.slice(0,3500));}catch(e){console.log('F',e.message.slice(0,1500))}await t.fim()};
