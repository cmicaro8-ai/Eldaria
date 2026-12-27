// Comparação de nível: duelos simulados entre NPCs idênticos com domínios diferentes. node testes/duelos.js [n] [parte/total]
const { N, I, D } = require('./regras.js'); const n = +process.argv[2] || 60;
const duelo = (s, A, B, perfil) => { const ar = new N.Arena({ semente: s, perfil }), a = ar.entra(N.novoLutador({ time: 'a', arma: 'aldermark', ...A })), b = ar.entra(N.novoLutador({ time: 'b', arma: 'aldermark', p: { x: 0, y: 0, z: 4 }, yaw: Math.PI, ...B })); I.liga(a, A.modo || 'adaptativo', { semente: s }); I.liga(b, B.modo || 'adaptativo', { semente: s + 99 }); let t = 0, conf = 0; for (; t < 120 && a.est !== 'morto' && b.est !== 'morto'; t += 1 / 30) { const o = s % 2 ? [a, b] : [b, a]; I.passo(ar, o[0], 1 / 30); I.passo(ar, o[1], 1 / 30); ar.passo(1 / 30); for (const e of ar.drena()) { if (e.tipo === 'confronto') conf++; if (e.tipo === 'troca') { I.aprendeTroca(e.a, e.y.ac); I.aprendeTroca(e.b, e.x.ac); } } } return { v: a.est === 'morto' ? (b.est === 'morto' ? 0 : -1) : b.est === 'morto' ? 1 : 0, t, conf }; };
const [pk, pt] = (process.argv[3] || '0/1').split('/').map(Number); let is = 0;
const serie = (nome, A, B, perfil = 'pve') => { if (is++ % pt !== pk) return; let v = 0, d = 0, t = 0, c = 0; for (let i = 0; i < n; i++) { const r = duelo(i + 1, A, B, perfil); if (r.v > 0) v++; else if (r.v < 0) d++; t += r.t; c += r.conf; } console.log(nome.padEnd(46), `vence ${(v / n * 100).toFixed(0)}%  perde ${(d / n * 100).toFixed(0)}%  duração média ${(t / n).toFixed(1)} s  confrontos/duelo ${(c / n).toFixed(1)}`); };
module.exports = { duelo };
if (require.main === module) {
  for (const p of ['pve', 'duelo', 'competitivo']) for (const k of [0, 1, 3, 6]) serie(`${p}: domínio ${D.DOMINIO[k]} x ${D.DOMINIO[0]}`, { dominio: k }, { dominio: 0 }, p);
  serie('Colosso x Aldermark', { arma: 'colosso' }, {}, 'duelo'); serie('Punhos x Aldermark', { arma: null }, {}, 'duelo'); serie('Pesada x Leve', { armadura: 'pesada' }, { armadura: 'leve' }, 'duelo'); serie('Média x Nenhuma', { armadura: 'media' }, {}, 'duelo');
  serie('Transcendental iniciante x Iniciante defensivo', { dominio: 6, modo: 'iniciante' }, { dominio: 0, modo: 'defensivo' }, 'duelo');
  for (const m of Object.keys(I.MODOS)) if (m !== 'passivo' && m !== 'adaptativo') serie(m + ' x adaptativo', { modo: m }, {}, 'duelo');
}
