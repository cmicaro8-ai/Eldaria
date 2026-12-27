// ELDÁRIA · moradores · MENTE: identidade, personalidade, emoções, necessidades, memórias, relações e avaliação de ameaça.
// Puro: não conhece tela, câmera nem three.js. O mesmo módulo roda nos testes e poderia rodar num servidor.
(function (raiz) {
  const D = raiz.NPC_DADOS || require('./dados.js'), Me = raiz.NPC_MENTE = {}, PI = {}, EI = {}, NI = {}; D.PER.forEach((k, i) => PI[k] = i); D.EMOK.forEach((k, i) => EI[k] = i); D.NECK.forEach((k, i) => NI[k] = i);
  Me.PI = PI; Me.EI = EI; Me.NI = NI; const lim = Me.lim = (v, a = 0, b = 100) => v < a ? a : v > b ? b : v;
  Me.semente = (s) => { let a = (s * 2654435761) >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const p = Me.p = (a, k) => a.per[PI[k]], e = Me.e = (a, k) => a.emo[EI[k]], n = Me.n = (a, k) => a.nec[NI[k]];
  Me.poeN = (a, k, v) => { a.nec[NI[k]] = lim(v); }; Me.somaN = (a, k, v) => { a.nec[NI[k]] = lim(a.nec[NI[k]] + v); };

  // ---------- identidade: tudo sai da semente do mundo + número da pessoa; só as mudanças são gravadas
  Me.nasce = (a, id, semente, ger = 0) => {
    const r = Me.semente(semente * 7919 + id * 104729 + ger * 15485863), O = D.OFICIOS[a.oficio] || D.OFICIOS.lavrador; a.id = id; a.ger = ger; const g = () => (r() + r() + r()) / 3; // curva em sino: extremos existem, mas são raros
    a.per = new Uint8Array(21); for (let i = 0; i < 21; i++) a.per[i] = Math.round(lim(50 + (g() - .5) * 150));
    const m = (k, v) => { a.per[PI[k]] = lim(a.per[PI[k]] + v); }; m('medo', (50 - a.per[PI.coragem]) * .5); m('autocontrole', (50 - a.per[PI.impulsividade]) * .5); // traços ligados entre si
    if (O.luta > .5) { m('coragem', 14); m('disciplina', 10); m('medo', -10); } if (O.lei) { m('respeito', 18); m('lealdade', 8); } if (O.loja) m('sociabilidade', 10); if (O.m) m('inteligencia', 14); if (O.cura) m('empatia', 14); // o ofício puxa, não manda
    a.idade = Math.round(18 + Math.pow(r(), 1.3) * 54); a.altura = +(1.56 + g() * .34 + (a.fem ? 0 : .07)).toFixed(2); a.voz = { tom: +((a.fem ? 1.28 : .86) * (.88 + r() * .26) * (a.idade > 58 ? .95 : 1)).toFixed(3), ritmo: +(.85 + r() * .35).toFixed(2), timbre: (r() * 5) | 0 }; a.crono = (r() - .5) * 2.4; // madrugador ou notívago
    a.emo = new Float32Array(16); a.nec = new Float32Array(12); a.emoOrig = []; for (const k of ['fome', 'sede', 'sono', 'energia', 'conforto', 'social', 'lazer']) a.nec[NI[k]] = r() * 34; a.vida = 100; a.vidaMax = Math.round(80 + O.luta * 40 + g() * 20); a.vida = a.vidaMax; a.manaMax = O.m ? Math.round(40 + O.m * 110) : 0; a.mana = a.manaMax;
    a.xp = Math.round((a.idade - 18) * (14 + r() * 22)); a.ouro = Math.round(18 + r() * 60 + (/(nobre|rei|rainha|governante|mercador)/.test(a.oficio) ? 160 : 0)); a.inv = { comida: 1 + ((r() * 4) | 0), remedio: r() < .15 ? 1 : 0, ferramenta: O.desg ? 1 : 0 }; a.mag = O.m ? ['brasa', ...(O.m > .4 && r() < .8 ? ['barreira'] : []), ...(O.cura || O.m > .9 && r() < .5 ? ['cura'] : []), ...(O.m > .9 && r() < .6 ? ['bola'] : [])] : [];
    a.mem = []; a.rel = new Map(); a.eu = 0; a.vistoEu = 0; a.tN = a.tE = 0; a.luta = O.luta; a.fac = D.FACDE[a.oficio] || 'povo'; a.feridas = 0; a.ps = r; return a;
  };
  Me.nivel = (a) => 1 + Math.floor(Math.sqrt(a.xp / 60)); // 1 a ~7 ao nascer; cresce com o trabalho e o treino
  Me.pericia = (a) => .75 + Math.min(.75, Me.nivel(a) * .055);
  Me.dominio = (a) => Math.min(6, Math.max(0, Math.floor((Me.nivel(a) - 1) * .45 * (.5 + a.luta * .6)))); // domínio de espada usado pelo combate

  // ---------- emoções: sobem na hora, descem aos poucos, cada um no seu ritmo
  Me.sente = (a, k, v, orig, T = a.tE) => { const i = EI[k]; if (i === undefined || !v) return; Me.esfria(a, T); let q = v; if (k === 'medo' || k === 'panico') q *= .55 + p(a, 'medo') / 110 + (p(a, 'coragem') < 30 ? .2 : 0); else if (k === 'raiva') q *= .5 + p(a, 'agressividade') / 120 + p(a, 'orgulho') / 300; else if (k === 'tristeza' || k === 'gratidao') q *= .5 + p(a, 'empatia') / 100; else if (k === 'curiosidade') q *= .4 + p(a, 'curiosidade') / 80; else if (k === 'desconfianca') q *= .4 + p(a, 'desconfianca') / 80; if (v > 0) q *= 1.25 - p(a, 'autocontrole') / 200; a.emo[i] = lim(a.emo[i] + q); if (q > 8) { a.emoOrig.unshift([k, orig || '', +T.toFixed(2)]); a.emoOrig.length = Math.min(a.emoOrig.length, 5); } };
  Me.esfria = (a, T) => { const h = T - a.tE; if (h <= 0) return; a.tE = T; const c = .7 + p(a, 'autocontrole') / 170; for (let i = 0; i < 16; i++) { const v = a.emo[i]; if (v > .05) a.emo[i] = v * Math.pow(.5, h * c / D.EMO[D.EMOK[i]][1]); else a.emo[i] = 0; } };
  Me.humor = (a) => { let m = -1, v = 14; for (let i = 0; i < 16; i++) if (a.emo[i] > v) { v = a.emo[i]; m = i; } return m < 0 ? null : [D.EMOK[m], v]; };

  // ---------- necessidades: conta de tempo decorrido, vale igual para quem está perto e para quem está longe
  Me.passaTempo = (a, T, w = {}) => {
    const h = Math.min(T - a.tN, 48); if (h <= 0) return; a.tN = T; const N = a.nec, dorme = a.dorme, esf = a.acao && a.acao.esforco || 0; N[0] = lim(N[0] + h * (dorme ? 3 : 6 + esf * 2)); N[1] = lim(N[1] + h * (dorme ? 2.5 : 7 + esf * 2)); N[2] = lim(N[2] + h * (dorme ? -13.5 : 5.2)); N[3] = lim(N[3] + h * (dorme ? -16 : esf ? 5 * esf : 1.2)); N[6] = lim(N[6] + h * (dorme ? -4 : 1.6)); N[7] = lim(N[7] + h * (dorme ? .3 : 1.4 + p(a, 'sociabilidade') * .032 - p(a, 'independencia') * .008)); N[8] = lim(N[8] + h * (dorme ? .2 : 2.6)); N[10] = lim(N[10] + h * (w.chuva && !a.dentro ? 40 : -45)); N[9] = N[10] * .8; N[11] = lim(70 - a.ouro * 1.6);
    if (a.vida < a.vidaMax && !a.sangra) a.vida = Math.min(a.vidaMax, a.vida + h * (dorme ? 5 : 1.6) * (N[0] > 85 ? .2 : 1)); if (a.sangra) { a.vida -= a.sangra * h * 14; a.sangra = Math.max(0, a.sangra - h * .5); } if (N[0] >= 100 && N[1] >= 100) a.vida = Math.max(8, a.vida - h * .8); N[4] = lim(100 - a.vida / a.vidaMax * 100); a.mana = Math.min(a.manaMax, a.mana + h * 18); N[5] = Math.max(0, N[5] - h * 14); a.emo[EI.cansaco] = Math.max(a.emo[EI.cansaco] * Math.pow(.5, h / 2), Math.max(0, (N[2] + N[3]) / 2 - 45)); if (N[0] > 80) a.emo[EI.frustracao] = Math.max(a.emo[EI.frustracao], N[0] - 60);
  };

  // ---------- memórias: registro compacto {k tipo, q quem, T quando, i importância, c confiança, o origem, n vezes, x, z}
  const MAXM = 22;
  Me.lembra = (a, k, q, T, i, o = {}) => { let m = a.mem.find(x => x.k === k && x.q === q && T - x.T < 30); if (m) { m.n++; m.T = T; m.i = Math.min(100, Math.max(m.i, i) + 3); if (o.c > m.c) { m.c = o.c; m.o = o.o || m.o; } } else { m = { k, q, T, i, c: o.c ?? 1, o: o.o || 'viu', n: 1 }; if (o.x !== undefined) { m.x = Math.round(o.x); m.z = Math.round(o.z); } if (o.d) m.d = o.d; a.mem.push(m); } if (a.mem.length > MAXM) Me.esquece(a, T); return m; };
  Me.peso = (m, T) => m.i * m.c * Math.pow(.5, (T - m.T) / (6 + m.i * m.i * .12)); // o banal some em horas; o marcante dura centenas de dias
  Me.esquece = (a, T) => { a.mem = a.mem.filter(m => Me.peso(m, T) > 1.5 || m.i >= 80); if (a.mem.length > MAXM) { a.mem.sort((x, y) => Me.peso(y, T) - Me.peso(x, T)); a.mem.length = MAXM; } };
  Me.sabe = (a, k, q) => a.mem.find(m => m.k === k && (q === undefined || m.q === q));

  // ---------- relações: grafo esparso, só quem importa
  Me.liga = (a, b, t, v) => { const r = a.rel.get(b.id); if (r) { r.v = lim(r.v + v, -100, 100); if (/familia|conjuge|mentor|aprendiz/.test(t)) r.t = t; } else if (a.rel.size < 24) a.rel.set(b.id, { t, v: lim(v, -100, 100) }); else { let p1 = null, m = 1e9; for (const [k, x] of a.rel) if (x.t === 'conhecido' && Math.abs(x.v) < m) { m = Math.abs(x.v); p1 = k; } if (p1 !== null) { a.rel.delete(p1); a.rel.set(b.id, { t, v }); } } const x = a.rel.get(b.id); if (x) { x.m = 1; if (x.t === 'conhecido' && x.v > 35) x.t = 'amigo'; else if ((x.t === 'amigo' || x.t === 'conhecido') && x.v < -25) x.t = 'rival'; else if (x.t === 'rival' && x.v > 5) x.t = 'conhecido'; } };
  Me.afeto = (a, id) => a.rel.get(id)?.v ?? 0;

  // ---------- ameaça: a mesma cena pede respostas diferentes de pessoas diferentes
  // q: {poder, n inimigos, ali aliados, prot quem precisa de ajuda (afeto 0..100), alvo: eu sou o alvo, magia, dist, ajuda: há guarda perto, sai: há para onde fugir}
  Me.forca = (a) => { const v = a.vida / a.vidaMax; return (.35 + a.luta * 1.5) * Me.pericia(a) * (.35 + .65 * v) * (1 - Me.n(a, 'energia') / 260) * (a.manaMax && a.mana > 20 ? 1.15 : 1); };
  Me.ameaca = (a, q, T) => {
    Me.esfria(a, T); const eu = Me.forca(a), O = D.OFICIOS[a.oficio] || {}, razao = eu * (1 + (q.ali || 0) * .55) / Math.max(.15, q.poder * (1 + ((q.n || 1) - 1) * .6)), cor = p(a, 'coragem') - p(a, 'medo') * .45 - e(a, 'medo') * .35 - e(a, 'panico') * .5, trauma = a.mem.reduce((s, m) => s + (m.k === 'ataque' || m.k === 'magiaRuim' ? Me.peso(m, T) * .12 : 0), 0);
    const V = { lutar: -20 + cor * .55 + p(a, 'agressividade') * .22 + (razao - 1) * 34 + (O.lei ? 38 + p(a, 'lealdade') * .15 : 0) + (q.alvo ? 10 : 0) + e(a, 'raiva') * .3 + a.luta * 22 - trauma, proteger: (q.prot || 0) * .5 + p(a, 'empatia') * .22 + p(a, 'companheirismo') * .16 + cor * .4 + a.luta * 22 + (razao - 1) * 20 - 42 - trauma - (q.prot ? 0 : 60), fugir: 34 - cor * .35 + p(a, 'sobrevivencia') * .25 - (razao - 1) * 22 + (q.magia ? 14 : 0) + (q.alvo ? 6 : 0) + trauma - (O.lei ? 26 : 0) - (q.sai === false ? 60 : 0) - (q.alvo && q.dist < 4 && !q.fera ? Math.max(0, 60 - a.vida / a.vidaMax * 100) * .6 : 0), render: -24 + (q.alvo ? 26 : -40) - (razao - .6) * 24 + p(a, 'sobrevivencia') * .24 - p(a, 'orgulho') * .32 + (q.dist < 4 ? 14 : -20) + (q.sai === false ? 30 : 0) + (100 - a.vida / a.vidaMax * 100) * .55 - (q.fera ? 90 : 0), ajuda: 6 + p(a, 'inteligencia') * .2 + p(a, 'respeito') * .2 + p(a, 'empatia') * .1 + (q.ajuda ? 22 : -30) - (O.lei ? 30 : 0) + (q.alvo ? -12 : 8), paralisar: -34 + p(a, 'medo') * .36 + e(a, 'panico') * .5 - p(a, 'autocontrole') * .35 + (q.magia ? 12 : 0) + (q.dist < 6 ? 8 : 0) - a.luta * 30, assistir: -10 + p(a, 'curiosidade') * .42 - e(a, 'medo') * .5 + (q.alvo ? -60 : 0) + (q.dist > 12 ? 20 : -14) - p(a, 'sobrevivencia') * .15 };
    let k = 'fugir', m = -1e9; for (const x in V) if (V[x] > m) { m = V[x]; k = x; } return { dec: k, V, razao };
  };
  if (typeof module !== 'undefined') module.exports = Me;
})(typeof window !== 'undefined' ? window : globalThis);
