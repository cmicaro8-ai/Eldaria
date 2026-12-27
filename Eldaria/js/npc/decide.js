// ELDÁRIA · moradores · DECISÃO: utilidade (o que quero), árvore de comportamento (como faço) e planejador GOAP (como consigo o que falta)
(function (raiz) {
  const D = raiz.NPC_DADOS || require('./dados.js'), Me = raiz.NPC_MENTE || require('./mente.js'), X = raiz.NPC_DECIDE = {}; const p = Me.p, e = Me.e, n = Me.n;
  const OK = X.OK = 1, NAO = X.NAO = 2, ANDA = X.ANDA = 0;

  // ---------- árvore de comportamento: nós declarados uma vez e compartilhados; o andamento fica em a.bt
  let nid = 0; const no = (t, o) => ({ t, id: nid++, ...o });
  X.seq = (...f) => no('seq', { f }); X.sel = (...f) => no('sel', { f }); X.se = (c) => no('se', { c }); X.nao = (c) => no('se', { c: (a, w) => !c(a, w) }); X.faz = (c) => no('faz', { c }); X.passo = (ini, r) => no('passo', { ini, r }); X.ate = (c, f) => no('ate', { c, f: [f] });
  const limpa = (nd, a) => { a.bt.delete(nd.id); if (nd.f) for (const x of nd.f) limpa(x, a); };
  const tica = X.tica = (nd, a, w) => {
    switch (nd.t) {
      case 'se': return nd.c(a, w) ? OK : NAO;
      case 'faz': return nd.c(a, w) === false ? NAO : OK;
      case 'passo': { // passo que dura: ir a um lugar, fazer algo por um tempo, cumprir um plano
        if (!a.bt.has(nd.id)) { const r = nd.ini(a, w); if (r === false) return NAO; if (r === true) return OK; a.bt.set(nd.id, 1); return ANDA; }
        const r = nd.r(a, w); if (r !== ANDA) a.bt.delete(nd.id); return r;
      }
      case 'seq': case 'sel': { const para = nd.t === 'seq' ? NAO : OK; let i = a.bt.get(nd.id) || 0; for (; i < nd.f.length; i++) { const r = tica(nd.f[i], a, w); if (r === ANDA) { a.bt.set(nd.id, i); return ANDA; } if (r === para) { limpa(nd, a); return para; } } a.bt.delete(nd.id); return nd.t === 'seq' ? OK : NAO; }
      case 'ate': { const r = tica(nd.f[0], a, w); if (r === ANDA) return ANDA; if (r === NAO) return NAO; return nd.c(a, w) ? OK : ANDA; }
    }
  };

  // ---------- GOAP: estado como conjunto de fatos em bits; busca o plano mais barato para esta pessoa
  const F = X.F = { comida: 1, dinheiro: 2, bens: 4, remedio: 8, saciado: 16, curado: 32, ferramenta: 64, avisado: 128, seguro: 256, sede: 512, conforto: 1024, noLugar: 2048 };
  X.OPS = [ // k passo, pede, dá, custo conforme a pessoa e o mundo (Infinity = agora não dá)
    { k: 'comerCasa', pede: F.comida, da: F.saciado, tira: F.comida, c: () => 2 },
    { k: 'comprarComida', pede: F.dinheiro, da: F.comida, c: (a, w) => w.temLoja && w.est.comida > 1 ? 3 + w.preco.comida * .4 : Infinity },
    { k: 'colher', pede: 0, da: F.comida, c: (a, w) => w.temHorta ? 9 - p(a, 'independencia') * .04 : Infinity },
    { k: 'comerTaverna', pede: F.dinheiro, da: F.saciado, c: (a, w) => w.taverna && w.hora > 9.5 && w.est.comida > 1 ? 7 - p(a, 'sociabilidade') * .045 - n(a, 'social') * .02 : Infinity },
    { k: 'pedirAmigo', pede: 0, da: F.comida, c: (a, w) => w.amigo ? 8 + p(a, 'orgulho') * .07 : Infinity },
    { k: 'esmola', pede: 0, da: F.dinheiro, c: (a) => 11 + p(a, 'orgulho') * .12 }, { k: 'bico', pede: 0, da: F.dinheiro, c: (a, w) => w.dia ? 8 - p(a, 'disciplina') * .04 : Infinity },
    { k: 'venderFerramenta', pede: F.ferramenta, da: F.dinheiro, tira: F.ferramenta, c: () => 14 }, { k: 'furtar', pede: 0, da: F.comida, c: (a) => p(a, 'honestidade') < 25 && p(a, 'respeito') < 40 && n(a, 'fome') > 70 ? 5 + p(a, 'medo') * .05 : Infinity },
    { k: 'comprarRemedio', pede: F.dinheiro, da: F.remedio, c: (a, w) => w.est.remedio > 1 ? 4 + w.preco.remedio * .2 : Infinity }, { k: 'usarRemedio', pede: F.remedio, da: F.curado, tira: F.remedio, c: () => 1 }, { k: 'irCurandeiro', pede: 0, da: F.curado, c: (a, w) => w.curandeiro ? 6 + p(a, 'desconfianca') * .03 : Infinity }, { k: 'repousar', pede: 0, da: F.curado, c: () => 16 },
    { k: 'magiaCura', pede: 0, da: F.curado, c: (a) => a.mag?.includes('cura') && a.mana > 25 ? 2 : Infinity }
  ];
  X.planeja = (estado, meta, a, w, ops = X.OPS) => {
    const ab = [{ s: estado, g: 0, L: [] }], melhor = new Map([[estado, 0]]); let v = 0;
    while (ab.length && v++ < 160) { let i = 0; for (let j = 1; j < ab.length; j++) if (ab[j].g < ab[i].g) i = j; const q = ab.splice(i, 1)[0]; if ((q.s & meta) === meta) return { L: q.L, custo: q.g, nos: v }; if (q.L.length > 5) continue;
      for (const o of ops) { if ((q.s & o.pede) !== o.pede) continue; const c = o.c(a, w); if (!(c < 1e6)) continue; const s = (q.s & ~(o.tira || 0)) | o.da, g = q.g + Math.max(.5, c); if (s === q.s || (melhor.get(s) ?? 1e9) <= g) continue; melhor.set(s, g); ab.push({ s, g, L: [...q.L, o.k] }); } }
    return null;
  };
  X.fatos = (a, w) => (a.inv.comida > 0 ? F.comida : 0) | (a.ouro >= Math.max(3, (w.preco?.comida || 2) * 1.2) ? F.dinheiro : 0) | (a.inv.remedio > 0 ? F.remedio : 0) | (a.inv.ferramenta > 0 ? F.ferramenta : 0);

  // ---------- utilidade: nota de cada ação possível agora, com o motivo
  const emTurno = X.emTurno = (a, h) => { if (a.oficio === 'convidado') return true; const t = a.turno; if (!t) return false; return t[0] <= t[1] ? h >= t[0] && h < t[1] : h >= t[0] || h < t[1]; };
  const janela = (h, a, b) => a <= b ? h >= a && h < b : h >= a || h < b;
  X.horaDormir = (a, h) => { if (a.turno && (a.turno[1] > 23 || a.turno[0] > a.turno[1])) return janela(h, a.turno[1] % 24 + .5, (a.turno[1] + 8.5) % 24); const s = 21.6 + a.crono; return janela(h, s % 24, 5.6 + a.crono * .7); };
  X.ACOES = {
    dormir: ['Dormir', (a, w) => { const j = X.horaDormir(a, w.h); return [n(a, 'sono') * .62 + (j ? 42 : -34) + (n(a, 'sono') > 82 ? 34 : 0) - e(a, 'panico') * .6 - e(a, 'medo') * .3 + (a.dorme && n(a, 'sono') > 8 ? 22 : 0), j ? 'é hora de dormir' : 'não aguenta mais de sono']; }],
    trabalhar: ['Trabalhar', (a, w) => { if (!emTurno(a, w.h) || !a.trab || a.folga === w.dia) return null; return [40 + (NPC_DADOS.OFICIOS[a.oficio].fica || 0) + p(a, 'disciplina') * .16 + p(a, 'ambicao') * .08 + n(a, 'dinheiro') * .14 - Math.max(0, n(a, 'energia') - 55) * .5 - (w.chuva && a.arLivre ? 9 : 0) - e(a, 'tristeza') * .16, 'está no turno']; }],
    comer: ['Comer', (a, w) => { const f = n(a, 'fome'), r = janela(w.h, 6.5, 8.5) || janela(w.h, 11.8, 13.6) || janela(w.h, 18.6, 20.6); if (f < 24) return null; return [f * .86 + (r ? 16 : 0), r ? 'é hora da refeição' : 'está com fome']; }],
    beber: ['Beber água', (a) => { const f = n(a, 'sede'); return f < 40 ? null : [f * .84, 'está com sede']; }],
    curar: ['Cuidar das feridas', (a) => { const f = n(a, 'saude'); return f < 22 && !a.sangra ? null : [f * .95 + (a.sangra ? 60 : 12), a.sangra ? 'está sangrando' : 'está ferido']; }],
    conversar: ['Conversar', (a, w) => { if (w.h < 6 || w.h > 22.5) return null; return [n(a, 'social') * .52 + p(a, 'sociabilidade') * .2 - 6 + (a.mem.some(m => m.i > 45 && w.T - m.T < 14) ? 9 : 0) - e(a, 'raiva') * .2, a.mem.some(m => m.i > 45 && w.T - m.T < 14) ? 'tem novidade para contar' : 'quer companhia']; }],
    lazer: ['Descansar um pouco', (a, w) => { if (w.h < 6 || w.h > 23.4) return null; return [n(a, 'lazer') * .5 + (w.h > 17 ? 13 : 0) + n(a, 'energia') * .22 - p(a, 'disciplina') * .08, 'quer se distrair']; }],
    passear: ['Dar uma volta', (a, w) => w.noite || w.chuva || a.corte ? null : [18 + p(a, 'curiosidade') * .16 + p(a, 'independencia') * .08 + a.sorte * 10 + (a.folga === w.dia ? 16 : 0), 'gosta de andar por aí']],
    comprar: ['Fazer compras', (a, w) => { if (a.corte) { a.inv.comida = 3; return null; } if (a.inv.comida > 1 || !janela(w.h, 8, 18) || a.ouro < 5 || !w.temLoja) return null; return [38 + (a.inv.comida ? 0 : 14) + p(a, 'inteligencia') * .06, 'a despensa está vazia']; }],
    visitar: ['Visitar um amigo', (a, w) => !a.amigo || !janela(w.h, 15.5, 21) ? null : [n(a, 'social') * .4 + p(a, 'companheirismo') * .22 + 6 + a.sorte * 8, 'sente falta de um amigo']],
    treinar: ['Treinar', (a, w) => !a.treina || w.noite ? null : [22 + p(a, 'disciplina') * .14 + p(a, 'ambicao') * .16 - n(a, 'energia') * .4 + a.sorte * 8, 'quer melhorar a técnica']],
    estudar: ['Estudar', (a, w) => a.manaMax || p(a, 'inteligencia') > 72 ? [16 + p(a, 'inteligencia') * .2 + p(a, 'curiosidade') * .12 - n(a, 'energia') * .2 + a.sorte * 6, 'quer aprender'] : null],
    rezar: ['Rezar', (a, w) => !w.lug.reza ? null : [(e(a, 'tristeza') + e(a, 'ansiedade')) * .5 + (a.fac === 'fe' ? 24 : 4) + (w.h > 17 && w.h < 19 ? 8 : 0), 'busca consolo']],
    abrigar: ['Buscar abrigo', (a, w) => { const c = Math.max(n(a, 'temperatura') * .75 + (w.tempestade ? 26 : 0), n(a, 'seguranca') * .9); return c < 26 || a.dentro && c < 30 ? null : [c + (a.arLivre && emTurno(a, w.h) ? -10 : 4), n(a, 'seguranca') > 40 ? 'aqui não é seguro' : 'está se molhando']; }],
    denunciar: ['Avisar a guarda', (a, w) => { const m = a.mem.find(m => m.k === 'crime' && !m.dado && m.c > .5 && w.T - m.T < 40); if (!m || a.lei || !w.guarda) return null; return [44 + m.i * .3 + p(a, 'respeito') * .2 + p(a, 'honestidade') * .1 - p(a, 'medo') * .1 - (m.q === -1 ? Math.max(0, a.eu) * .5 : 0), 'viu um crime']; }],
    investigar: ['Investigar', (a, w) => { const m = a.aviso; if (!m || w.T - m.T > 5) return null; return [(a.lei ? 82 : 18) + p(a, 'curiosidade') * .2 + p(a, 'coragem') * .12 - e(a, 'medo') * .4, 'ouviu algo estranho']; }],
    reconstruir: ['Consertar o estrago', (a, w) => a.obra && w.obras.length && janela(w.h, 6, 19) ? [58 + p(a, 'companheirismo') * .12, 'há construção danificada'] : null],
    cuidar: ['Cuidar de feridos', (a, w) => a.cura && w.feridos.length ? [54 + p(a, 'empatia') * .3, 'alguém precisa de cuidados'] : null],
    luto: ['Visitar o túmulo', (a, w) => { const m = a.mem.find(m => m.k === 'morte' && m.i > 60 && w.T - m.T < 24 * 8); return m && janela(w.h, 8, 19) ? [e(a, 'tristeza') * .6 + 10 + a.sorte * 10, 'sente saudade'] : null; }],
    procurar: ['Procurar trabalho', (a, w) => a.trab || a.estrada || w.noite ? null : [46 + n(a, 'dinheiro') * .2, 'ficou sem trabalho']],
    casa: ['Ficar em casa', (a, w) => [20 + (w.noite ? 16 : 0) + p(a, 'independencia') * .06 - p(a, 'sociabilidade') * .06, 'nada urgente'] ]
  };
  const FORTE = { curar: 1, investigar: 1, abrigar: 1, cuidar: 1, denunciar: 1 };
  X.escolhe = (a, w) => {
    const L = []; for (const k in X.ACOES) { const r = X.ACOES[k][1](a, w); if (!r) continue; let v = r[0]; if (a.falhou?.[k] > w.T) v -= 60; L.push([k, v, r[1]]); }
    L.sort((x, y) => y[1] - x[1]); a.notas = L.slice(0, 5); const at = a.tarefa && L.find(x => x[0] === a.tarefa.k), top = L[0]; if (!top) return null;
    // histerese: trocar de ideia custa; quem é impulsivo troca mais fácil; coisa urgente passa por cima
    if (at && top[0] !== at[0]) { const min = w.T - a.tarefa.T < (a.tarefa.min || .22), folga = 11 + p(a, 'paciencia') * .1 - p(a, 'impulsividade') * .07; if (top[1] < 88 && !FORTE[top[0]] && min || top[1] < at[1] + folga) return at; } return top;
  };
  if (typeof module !== 'undefined') module.exports = X;
})(typeof window !== 'undefined' ? window : globalThis);
