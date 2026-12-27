// ELDÁRIA · combate marcial · NPCs
// A inteligência só enxerga o que um jogador enxergaria (com tempo de reação) e só age por comandos: as regras são as mesmas para todos.
(function (raiz) {
  const N = typeof module !== 'undefined' ? require('./nucleo.js') : raiz.MARCIAL_NUCLEO, D = raiz.MARCIAL_DADOS;
  const I = raiz.MARCIAL_IA = {};
  // ritmo: espera entre ataques; bloq/apara/esq: chance de reagir; reac: tempo de reação; conf: gosto por confronto; conj: magia
  I.MODOS = {
    passivo:      { nome: 'Passivo', reac: 9, ritmo: [9, 9], bloq: 0, apara: 0, esq: 0, comb: 0, dist: 0, parado: 1 },
    iniciante:    { nome: 'Iniciante', reac: .42, ritmo: [1.1, 2.1], bloq: .3, apara: .06, esq: .06, comb: 2, dist: 1.6, erro: .12 },
    defensivo:    { nome: 'Defensivo', reac: .22, ritmo: [1, 2], bloq: .85, apara: .3, esq: .08, comb: 2.6, dist: 1.8, erro: .06, contra: .9 },
    agressivo:    { nome: 'Agressivo', reac: .26, ritmo: [.35, .9], bloq: .28, apara: .12, esq: .1, comb: 4.6, dist: 1.4, erro: .07, avanca: .6, carga: .22 },
    evasivo:      { nome: 'Evasivo', reac: .2, ritmo: [1, 1.8], bloq: .15, apara: .05, esq: .8, comb: 3, dist: 2.7, erro: .06, avanca: .5, circula: 1 },
    confrontos:   { nome: 'Especialista em confrontos', reac: .19, ritmo: [.6, 1.3], bloq: .6, apara: .25, esq: .08, comb: 4, dist: 1.6, erro: .035, tec: .5, conf: 1, avanca: .3 },
    mago:         { nome: 'Mago espadachim', reac: .22, ritmo: [.8, 1.6], bloq: .4, apara: .2, esq: .3, comb: 3.4, dist: 1.8, erro: .05, tec: .5, conj: 1, avanca: .45, infunde: 1 },
    soldado:      { nome: 'Soldado', reac: .24, ritmo: [.6, 1.2], bloq: .55, apara: .18, esq: .14, comb: 3.6, dist: 1.6, erro: .05, tec: .35, avanca: .3 },
    mestre:       { nome: 'Mestre', reac: .16, ritmo: [.35, .85], bloq: .5, apara: .34, esq: .34, comb: 5, dist: 1.5, erro: .03, tec: 1.1, conj: 1, avanca: .6, infunde: 1 },
    adaptativo:   { nome: 'Adaptativo', reac: .22, ritmo: [.7, 1.4], bloq: .45, apara: .2, esq: .3, comb: 4.6, dist: 1.7, erro: .05, tec: 1, avanca: .35, carga: .12, aprende: 1 }
  };
  I.liga = (f, modo, o = {}) => { f.ia = { modo, prox: .8, comb: 0, rnd: N.semente((f.id || 1) * 977 + (o.semente || 1)), viu: {}, circ: 1, tCirc: 0, solta: 0, mem: { guarda: .2, esquiva: .2, n: 0 }, conf: null, magiaT: 2, tat: o.tat || 0, nivel: o.nivel || 0, curas: o.curas ?? (o.tat > 1 ? 1 : 0), plano: 'mede', tPlano: 0, trocas: 0, escT: 1 + (o.tat || 0) * .2, lado: 1 }; };
  I.passo = (ar, f, dt, o = {}) => {
    const a = f.ia, M = a && I.MODOS[a.modo]; if (!M || f.est === 'morto') return; const cmd = (c) => ar.comando(f, c), r = a.rnd;
    f.desejo.x = f.desejo.z = 0; f.desejo.corre = false; if (M.parado) return;
    if (f.dor && f.est !== 'confronto') { const z = f.dor, e = ar.L.find(x => x.id === f.alvo); if (e) f.yawAlvo = Math.atan2(e.p.x - f.p.x, e.p.z - f.p.z); if (a.guarda > 0) { a.guarda = 0; cmd({ tipo: 'defesaFim' }); } a.solta = 0; a.comb = 0; a.prox = Math.max(a.prox, .5); if (e && !z.sup && !/estanca/.test(f.est)) { f.desejo.x = -Math.sin(f.yawAlvo) * .32; f.desejo.z = -Math.cos(f.yawAlvo) * .32; } return; } // quem está com dor recua curvado e não ataca
    let q = null, m = 30; for (const x of ar.inimigos(f)) { if (Math.abs(x.p.y - f.p.y) > 3.2) continue; const d = N.distH(f.p, x.p); if (d < m) { m = d; q = x; } }
    a.prox -= dt; a.magiaT -= dt; a.tCirc -= dt; if (a.solta > 0 && (a.solta -= dt) <= 0) { cmd({ tipo: 'ataqueFim' }); } if (a.guarda > 0 && (a.guarda -= dt) <= 0) cmd({ tipo: 'defesaFim' });
    if (!q || o.calmo) { if (a.guarda > 0) { a.guarda = 0; cmd({ tipo: 'defesaFim' }); } if (f.est === 'livre' && f.sangra.some(s => s.grave)) cmd({ tipo: 'estanca' }); return; }
    f.alvo = q.id; const ang = Math.atan2(q.p.x - f.p.x, q.p.z - f.p.z); f.yawAlvo = ang; const E = N.efeitos(f), arma = !!f.armas.mao;
    if (/voa|caido|levanta|executa/.test(f.est)) { a.deitou = 1; return; } const kat = arma && D.ARMAS[f.armas.mao.id].auto;
    // ao levantar de uma sequência, costuma subir a guarda
    { const G = f.g && D.GOLPES[f.g]; if (kat && M.tec && f.est === 'ataque' && G?.segunda) { if (a.segId !== f.idG) { a.segId = f.idG; a.vaiSeg = r() < .18 + .14 * a.tat; } if (a.vaiSeg && f.golpeou) { a.vaiSeg = 0; const i = N.defArma(f).tecnicas.indexOf(f.g); if (i >= 0) cmd({ tipo: 'tecnica', i }); } } } // acertou a primeira forma: às vezes emenda a segunda
    if (kat && a.deitou && f.est === 'livre') { a.deitou = 0; if (r() < .35 + M.bloq * .6) { cmd({ tipo: 'defesa' }); a.guarda = .5 + r() * .5; a.prox = Math.min(a.prox, .7); return; } } if (f.est === 'confronto') return I.confronto(ar, f, a, M, cmd, r); a.conf = null;
    // corpo ferido muda a prioridade: primeiro não morrer
    if (f.sangra.some(s => s.grave) && f.est === 'livre' && m > 2.6) { cmd({ tipo: 'estanca' }); return; } if (f.est === 'estanca') return;
    if (!arma && f.armas.guardada && f.est === 'livre' && m > 1.5 && !(E.foraD && E.foraE)) { cmd({ tipo: 'saca' }); return; }
    if (M.infunde && !f.infusao && f.mana > 90 && m < 6 && f.est === 'livre') cmd({ tipo: 'infusao' }); if (f.fluxo >= 100 && f.est === 'livre') cmd({ tipo: 'ressonancia' });
    if (a.tat && kat && I.tatica(ar, f, q, m, ang, dt, o, { a, M, E, cmd, r })) return;
    // reação a um golpe que está vindo
    const vem = q.est === 'ataque' && q.fase !== 'recup' && m < 3.2 && Math.abs(N.difA(q.yaw, Math.atan2(f.p.x - q.p.x, f.p.z - q.p.z))) < .9;
    if (vem && a.viu.id !== q.idG) { a.viu = { id: q.idG, t: ar.t, feito: false, dado: r() }; } if (q.est === 'carga' && !a.viuCarga) { a.viuCarga = ar.t; } if (q.est !== 'carga') a.viuCarga = 0;
    if (vem && !a.viu.feito) {
      const falta = (q.fimG[0] - q.uG) / q.kP, reac = M.reac * (.85 + r() * .02), prep = ar.t - a.viu.t >= reac * (q.combo > 1 ? .72 : 1); let { bloq, apara, esq } = M; if (M.aprende) { const h = a.mem; esq = .2 + h.guarda * .3; bloq = .35 + .4 * (1 - h.esquiva); apara = Math.min(.45, .12 + h.n * .02); }
      if (prep) { const u = a.viu.dado; if (u < esq && E.dash && f.vigor > 14 && f.rec.dash <= 0) { if (falta < .2) { a.viu.feito = true; const l = r() < .5 ? 1 : -1, g = ang + l * (1.35 + r() * .7); cmd({ tipo: 'dash', x: Math.sin(g), z: Math.cos(g) }); } } else if (u < esq + bloq || (u < esq + bloq + apara)) { const aparar = u > esq + bloq - apara, quando = aparar ? .13 + (r() - .5) * (M.erro || .05) * 2 : 9; if (falta < quando) { a.viu.feito = true; if (f.est === 'defesa') { if (aparar) { cmd({ tipo: 'defesaFim' }); cmd({ tipo: 'defesa' }); } } else cmd({ tipo: 'defesa' }); a.guarda = .5 + r() * .35; } } else a.viu.feito = true; }
    }
    if (M.aprende && a.memId !== q.idG) { a.memId = q.idG; a.mem.n++; } if (M.aprende) { const h = a.mem; h.guarda += ((q.est === 'defesa' ? 1 : 0) - h.guarda) * dt * .25; h.esquiva += ((q.est === 'dash' ? 1 : 0) - h.esquiva) * dt * .5; }
    // luta de katana é troca constante: sobe a guarda quando o outro está em cima e responde assim que abre
    if (kat && !vem && f.est === 'livre' && m < 2.9 && a.prox > .15 && !(a.guarda > 0) && ar.t - (q.tAgiu ?? -9) < 1.2 && r() < M.bloq * dt * 5) { cmd({ tipo: 'defesa' }); a.guarda = .35 + r() * .5; a.prox = Math.min(a.prox, .5); }
    if (kat && f.est === 'defesa' && q.est === 'ataque' && q.fase === 'recup' && r() < dt * 3 * M.bloq) { a.guarda = 0; cmd({ tipo: 'defesaFim' }); a.prox = 0; }
    if (a.guarda > 0 && f.riposte > 0 && m < 2.6) { a.guarda = 0; cmd({ tipo: 'defesaFim' }); }
    const podeBater = E.podeAtacar && f.vigor > 16, alc = (kat ? 2.7 : arma ? N.defArma(f).alcance + 1.02 : 1.38);
    if (f.riposte > .05 && m < alc + .5 && podeBater && (f.est === 'livre' || f.est === 'defesa')) { cmd({ tipo: 'ataque' }); cmd({ tipo: 'ataqueFim' }); a.prox = .5; return; }
    // movimento
    if (a.tCirc <= 0) { a.tCirc = .8 + r() * 1.6; a.circ = r() < .5 ? -1 : 1; } let querD = a.prox < .25 && podeBater ? alc - .25 : Math.max(alc + .2, M.dist + .4); if (f.vigor < 25 || f.est === 'defesa' && m > 3) querD = 3.4; if (E.pernas) querD = alc - .2; if (o.espera) { a.prox = Math.max(a.prox, .35); querD = 3.9 + (f.id % 3) * .5; } if (a.tat && a.querD) { querD = a.querD; if (a.segura) a.prox = Math.max(a.prox, .2); }
    const erra = m - querD, s = Math.sin(ang), c = Math.cos(ang); let fr = Math.abs(erra) < .15 ? 0 : N.lim(erra * 1.4, -1, 1), lt = (M.circula ? .85 : .4) * a.circ * (m < 5 ? 1 : 0); if (a.tat && a.latK) lt = a.latK; f.desejo.x = s * fr + c * lt; f.desejo.z = c * fr - s * lt; f.desejo.corre = m > 4.5;
    if (kat && M.tec && podeBater && a.prox < .3 && f.est === 'livre' && Math.abs(N.difA(f.yaw, ang)) < .4 && m < 5 && !o.espera && (a.tTec = (a.tTec ?? 3) - dt * M.tec) <= 0) { const L = [0, 1, 2, 3].filter(i => f.rec['t' + (i + 1)] <= 0 && (i !== 3 || f.fluxo >= 40)); if (L.length) { a.tTec = 3 + r() * 3; cmd({ tipo: 'tecnica', i: L[(r() * L.length) | 0] }); a.prox = 1; return; } }
    if (kat && a.comb > 0 && f.est === 'livre' && f.golpeou === 0) a.comb = 0;
    // ataque
    if (a.prox <= 0 && podeBater) {
      if (M.conj && !a.tat && a.magiaT <= 0 && m > 3 && m < 16 && f.mana > 30 && o.magia && f.est === 'livre' && ar.mundo.visada(f.p, q.p)) { a.magiaT = 2.6 + r() * 2.5; if (cmd({ tipo: 'magia', dur: .55 })) o.magia(f, q); return; }
      if (M.avanca && m > 4 && m < 8.5 && f.rec.avanco <= 0 && f.est === 'livre' && r() < M.avanca * dt * 3) { f.yaw = ang; cmd({ tipo: 'avanco', dir: ang }); return; }
      if (m < alc + .22 && Math.abs(N.difA(f.yaw, ang)) < .35 && (f.est === 'livre' || f.est === 'defesa' || (f.est === 'ataque' && f.fase === 'recup'))) {
        if (a.comb <= 0) a.comb = 1 + Math.floor(r() * M.comb); if (M.carga && f.est === 'livre' && r() < M.carga && (q.est === 'defesa' || q.est === 'quebra' || r() < .4)) { cmd({ tipo: 'ataque' }); a.solta = .5 + r() * .5; a.comb = 0; } else { cmd({ tipo: 'ataque' }); cmd({ tipo: 'ataqueFim' }); a.comb--; }
        a.prox = a.comb > 0 ? kat ? .1 : .3 : M.ritmo[0] + r() * (M.ritmo[1] - M.ritmo[0]); if (a.comb > 0 && f.est === 'ataque') a.prox = Math.max(kat ? .05 : .12, kat ? .1 : f.fimG[3] - .08);
      }
    }
  };
  // ---------- tática: planos curtos, escolhidos pelo que o lutador vê (vida, vigor, postura, o que o outro faz)
  // pressiona: cola e ataca · mede: rodeia à distância · isca: entra, sai e pune o golpe no vazio · recua: sai da luta, protege-se e se recompõe · pune: aproveita a brecha
  // devolve true quando já usou a vez (o resto da inteligência não roda neste quadro)
  I.tatica = (ar, f, q, m, ang, dt, o, { a, M, E, cmd, r }) => {
    const n = a.tat, hp = f.hp / f.hpMax, solto = f.est === 'livre', de = f.est === 'defesa', sei = (k) => { a.usos = a.usos || {}; a.usos[k] = (a.usos[k] || 0) + 1; }; a.tPlano -= dt; a.escT -= dt; a.querD = 0; a.segura = 0; a.latK = 0;
    // espada contra espada: quem está atento ataca junto, e as lâminas se encontram
    if (f.est === 'aparado' && f.choque) a.chocou = ar.t;
    if (solto && a.chocou && ar.t - a.chocou < .35) {
      a.chocou = 0; a.trocas++; if (a.trocas <= 3 + n * 2 && f.vigor > 14 && m < 3 && r() < .62 + n * .11) { a.comb = Math.max(a.comb, 2); a.prox = .12; cmd({ tipo: 'ataque' }); cmd({ tipo: 'ataqueFim' }); return true; }
      a.trocas = 0; const u = r(); if (u < .4 && M.tec && f.rec.t1 <= 0) { cmd({ tipo: 'tecnica', i: 0 }); a.prox = 1; return true; } if (u < .75 && f.rec.dash <= 0 && E.dash) { const w = ang + Math.PI + (r() - .5); cmd({ tipo: 'dash', x: Math.sin(w), z: Math.cos(w) }); a.plano = 'mede'; a.tPlano = .7; return true; }
    }
    const golpe = q.est === 'ataque' && q.fase !== 'recup' && m < 3.1 && Math.abs(N.difA(q.yaw, Math.atan2(f.p.x - q.p.x, f.p.z - q.p.z))) < .9;
    if (q.est === 'ataque') a.tViu = ar.t;
    if (golpe && a.idCh !== q.idG) { a.idCh = q.idG; a.vaiCh = r() < .26 + n * .13 && (q.combo > 1 || ar.t - (a.tVi0 ?? -9) < 1.6 || r() < .25); a.tVi0 = ar.t; }
    if (golpe && a.vaiCh && (solto || de) && f.vigor > 14 && E.podeAtacar) { const falta = (q.fimG[0] - q.uG) / q.kP; if (falta > .02 && falta < .1 && Math.abs(N.difA(f.yaw, ang)) < .7) { a.vaiCh = 0; a.guarda = 0; if (de) cmd({ tipo: 'defesaFim' }); cmd({ tipo: 'ataque' }); cmd({ tipo: 'ataqueFim' }); a.comb = 2 + n; a.prox = .1; sei('encontro'); return true; } }
    // golpe no vazio: resposta imediata
    if (solto && q.est === 'ataque' && q.fase === 'recup' && !q.golpeou && m < 4.4 && a.idPune !== q.idG && !o.espera) { a.idPune = q.idG; if (r() < .3 + n * .16) { sei('pune'); if (m > 2.9 && f.rec.avanco <= 0) { f.yaw = ang; cmd({ tipo: 'avanco', dir: ang }); return true; } if (Math.abs(N.difA(f.yaw, ang)) < .5) { cmd({ tipo: 'ataque' }); cmd({ tipo: 'ataqueFim' }); a.comb = 2; a.prox = .1; return true; } } }
    // escolha do plano
    const mal = hp < .42 || f.vigor < 20 || f.postura < 28 || f.sangra.some(s => s.grave), brecha = /quebra|atordoado|caido|estanca|levanta/.test(q.est) || q.vigor < 14;
    if (mal && a.plano !== 'recua' && !(a.jaRec > ar.t)) { a.plano = 'recua'; a.tPlano = 1.7 + r() * (.8 + n * .3); a.jaRec = ar.t + a.tPlano + 5 + r() * 4; a.saiu = 0; sei('recua'); }
    else if (brecha && a.plano !== 'recua' && a.plano !== 'pune' && !o.espera) { a.plano = 'pune'; a.tPlano = 1.1; }
    else if (a.tPlano <= 0) { const u = r(), ag = (M.ritmo[0] < .6 ? .15 : 0) + (hp > q.hp / q.hpMax ? .1 : 0); a.plano = u < .42 + ag ? 'pressiona' : u < .7 + ag ? 'isca' : 'mede'; a.tPlano = 1.4 + r() * 1.8; a.passoI = 0; sei(a.plano); }
    // magia: escudo quando vem perigo, cura longe da luta, ataque pela distância
    if (a.nivel > 0 && o.magia && solto && !E.foraE + !E.foraD > 0) {
      const perigo = o.perigo?.(f) || (a.plano === 'recua' && m < 7 && m > 2.4) || (q.est === 'magia' && r() < .5); if (perigo && a.escT <= 0 && f.mana > 18 && !(f.escudo?.ativa)) { a.escT = 7.5 - n * .9 + r() * 2; if (cmd({ tipo: 'magia', dur: .26 })) { sei('escudo'); o.magia(f, q, 'escudo'); return true; } }
      if (a.curas > 0 && hp < .5 && m > 4.2 && f.mana > 30) { a.curas--; if (cmd({ tipo: 'magia', dur: .85 })) { sei('cura'); o.magia(f, q, 'cura'); return true; } }
      if (a.magiaT <= 0 && (!o.podeMagia || o.podeMagia()) && ar.mundo.visada(f.p, q.p) && !/caido|levanta/.test(q.est)) {
        const L = []; if (m < 3.2 && a.nivel > 1 && (f.postura < 55 || a.plano === 'recua') && r() < .3) L.push('nova'); if (m > 3) { L.push('brasa', 'leque'); if (a.nivel > 1) L.push('bola'); if (a.nivel > 2) L.push('lanca', 'gelo'); } if (m > 4.5 && a.nivel > 3) L.push('chuva'); if (m > 6 && a.nivel > 4) L.push('cometa');
        if (L.length) { const k = L[Math.min(L.length - 1, (Math.pow(r(), .7) * L.length) | 0)], c = I.CUSTO[k]; if (f.mana > c[0]) { a.magiaT = (M.conj ? 1.8 : 3) + r() * (M.conj ? 2 : 3) + c[1]; if (cmd({ tipo: 'magia', dur: c[1] + .2 })) { sei('magia'); sei('m_' + k); o.magia(f, q, k, c[1]); return true; } } }
      }
    }
    // o que cada plano faz com a distância
    if (o.espera) { a.latK = (o.flanco || a.circ) * .8; a.querD = 3.7 + (f.id % 3) * .5; a.segura = 1; return false; }
    if (a.plano === 'recua') {
      a.querD = 7.5; a.segura = 1; a.latK = .35 * a.circ; if (!a.saiu && solto && m < 3.2) { a.saiu = 1; if (E.dash && f.rec.dash <= 0 && f.vigor > 12) { const w = ang + Math.PI + (r() - .5) * 1.1; cmd({ tipo: 'dash', x: Math.sin(w), z: Math.cos(w) }); return true; } }
      if (a.tPlano <= 0 || !mal && f.vigor > 60) { a.plano = 'mede'; a.tPlano = .5; }
    } else if (a.plano === 'mede') { a.querD = 3.5; a.segura = 1; a.latK = .9 * a.circ; if (f.fluxo < 40 && M.tec && a.tPlano < .2) a.plano = 'pressiona'; }
    else if (a.plano === 'isca') { a.passoI = (a.passoI || 0) + dt; const k = a.passoI % 1.15; a.querD = k < .45 ? 2.35 : 3.6; a.segura = 1; a.latK = .3 * a.circ; if (a.passoI > 1.7 && k < .45) { a.plano = 'pressiona'; a.tPlano = 1.6; a.prox = 0; } }
    else { a.prox = Math.min(a.prox, a.plano === 'pune' ? .02 : .5 - n * .08); a.comb = Math.max(a.comb, a.plano === 'pune' ? 2 : 0); if (m > 4 && m < 9 && f.rec.avanco <= 0 && solto && f.vigor > 30 && r() < dt * (.5 + n * .4)) { f.yaw = ang; cmd({ tipo: 'avanco', dir: ang }); return true; } }
    return false;
  };
  // magia: [mana, preparo em segundos]
  I.CUSTO = { brasa: [8, .4], leque: [16, .5], bola: [22, .65], lanca: [20, .55], gelo: [18, .5], nova: [24, .6], chuva: [34, .8], cometa: [46, 1.05] };
  // no confronto: lê o ritmo com erro próprio e escolhe pela situação e pelo hábito do outro
  I.confronto = (ar, f, a, M, cmd, r) => {
    const c = ar.confrontoDe(f); if (!c) return;
    if (c.debate) { if (M.parado || c.tot < M.reac) return; if (ar.t >= (a.prPr || 0)) { const v = (4 + a.tat * .8 + (M.conf ? 1 : 0)) * (.75 + .5 * r()); a.prPr = ar.t + 1 / v; cmd({ tipo: 'ataque' }); cmd({ tipo: 'ataqueFim' }); } return; } // debate: ritmo de aperto parecido com o de uma pessoa
    if (!a.conf || a.conf.n !== c.n || a.conf.id !== c.id) {
      const u = r(), e = M.conf ? .6 : 1, erro = (M.erro || .08) * e * (r() + r() + r() - 1.5) * 1.5; let ac; const q = ar.L.find(x => x.id === (c.a === f.id ? c.b : c.a)); if (f.vigor < 16 || f.postura < 14) ac = u < .5 ? 'dash' : 'defesa'; else if (M.conf) { const h = a.hab || {}; const mais = Object.keys(h).sort((x, y) => h[y] - h[x])[0]; ac = u < .3 ? 'ataque' : mais === 'pressao' ? 'defesa' : mais === 'aparo' ? 'finta' : 'ataque'; } else ac = u < .55 ? 'ataque' : u < .78 ? 'defesa' : u < .9 ? 'finta' : 'dash'; a.conf = { id: c.id, n: c.n, em: c.dur * D.REGRAS.confronto.alvo + erro, ac, q: q && q.id };
    }
    if (!a.conf.ok && c.t >= a.conf.em) { a.conf.ok = true; cmd({ tipo: a.conf.ac }); if (a.conf.ac === 'defesa') cmd({ tipo: 'defesaFim' }); }
  };
  I.aprendeTroca = (f, acDoOutro) => { if (!f.ia) return; const h = f.ia.hab || (f.ia.hab = {}); for (const k in h) h[k] *= .8; h[acDoOutro] = (h[acDoOutro] || 0) + 1; };
  if (typeof module !== 'undefined') module.exports = I;
})(typeof window !== 'undefined' ? window : globalThis);
