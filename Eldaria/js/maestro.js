// ELDÁRIA · MAESTRO: escolhe a música, o ambiente e os sons soltos de cada lugar e de cada situação.
// Regras: um tema por vez, sempre com passagem suave; depois de um tema calmo vem silêncio (só o lugar respira);
// luta interrompe tudo na hora e devolve o tema do lugar de onde ele parou.
(function () {
  const X = window.MAESTRO = { on: true }; let J, A, G, P, U;
  const lim = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, rn = (a, b) => a + Math.random() * (b - a), pega = (L) => L[(Math.random() * L.length) | 0], dist = (o) => Math.hypot(o.x - P.x, o.z - P.z);

  // ---------- que temas cada lugar tem. O primeiro toca primeiro; os outros entram depois do silêncio.
  const TEMAS = {
    historia: ['aldeia'], campos: ['campos', 'estrada'], noite: ['noite'], cidade: ['cidade', 'vila'], vila: ['vila', 'cidade'], vilaN: ['paz', 'noite'], elfos: ['elfos', 'floresta'], costa: ['costa', 'campos'], forja: ['forja', 'vila'], neve: ['neve'], floresta: ['floresta', 'elfos'], sombria: ['sombria', 'amaldicoada'],
    amaldicoada: ['amaldicoada', 'masmorra'], imperio: ['imperio', 'sombria'], castelo: ['castelo', 'imperio'], masmorra: ['masmorra', 'gruta'], gruta: ['gruta', 'masmorra'], ruinas: ['ruinas', 'estrada'], ceu: ['ceu'], taverna: ['taverna'], salao: ['salao', 'cidade'], catedral: ['catedral'], casa: ['paz'], luto: ['luto'], cinzas: ['ruinas', 'imperio'], brejo: ['gruta', 'sombria'],
  };
  // leitos: sons contínuos de cada lugar
  const LEITO = { sombria: ['l_maldita', .5], amaldicoada: ['l_maldita', .42], imperio: ['l_maldita', .62], castelo: ['l_castelo', .7], masmorra: ['l_masmorra', .6], gruta: ['l_caverna', .6], neve: ['l_neve', .4], costa: ['l_porto', .4], brejo: ['l_brejo', .5], cinzas: ['l_cinzas', .5], luto: ['l_cemiterio', .45], catedral: ['l_catedral', .5], taverna: ['l_taverna', .55], ruinas: ['l_cemiterio', .22] };
  // sons soltos: [nome, espera média em s, volume, distância mínima, máxima, 1 = pelas costas]
  const SOLTOS = {
    sombria: [['longe_grito', 46, .5, 30, 55], ['corvo_perto', 17, .5, 14, 30], ['corvo_longe', 22, .6, 26, 50], ['longe_fera', 58, .6, 30, 60], ['sussurro', 64, .5, 3, 6, 1], ['uivo', 60, .45, 40, 70], ['range', 34, .34, 8, 18]],
    amaldicoada: [['longe_choro', 52, .55, 24, 46], ['sussurro', 40, .6, 3, 6, 1], ['range', 26, .45, 8, 20], ['corvo_longe', 24, .6, 26, 50], ['sino_longe', 120, .6, 40, 60], ['longe_riso', 95, .45, 30, 50]],
    imperio: [['longe_grito', 26, .62, 26, 50], ['longe_fera', 36, .7, 28, 60], ['corvo_perto', 15, .55, 12, 28], ['longe_choro', 70, .5, 26, 46], ['longe_riso', 88, .5, 26, 50], ['sussurro', 60, .5, 3, 6, 1], ['corrente', 40, .4, 14, 30]],
    castelo: [['corrente', 17, .5, 8, 22], ['longe_grito', 30, .6, 20, 40], ['range', 26, .45, 8, 20], ['longe_riso', 80, .5, 20, 40], ['longe_fera', 60, .55, 24, 44], ['pedra_cai', 34, .35, 8, 20]],
    masmorra: [['corrente', 30, .42, 10, 24], ['pedra_cai', 28, .4, 7, 18], ['sussurro', 56, .5, 3, 6, 1], ['longe_fera', 62, .5, 24, 44], ['range', 44, .4, 8, 20], ['gota', 5, .4, 3, 14]],
    gruta: [['gota', 4, .45, 3, 14], ['pedra_cai', 26, .4, 7, 18], ['longe_fera', 80, .42, 24, 44]],
    luto: [['corvo_longe', 14, .6, 20, 40], ['sino_longe', 80, .6, 40, 60], ['longe_choro', 90, .3, 26, 40]], ruinas: [['corvo_longe', 24, .55, 24, 46], ['pedra_cai', 40, .3, 8, 20]], brejo: [['corvo_longe', 30, .5, 24, 46], ['longe_choro', 130, .3, 30, 50]],
    costa: [['gaivota', 13, .5, 16, 40]], noite: [['coruja', 24, .5, 18, 36], ['coruja_grita', 70, .5, 26, 46], ['uivo', 64, .4, 40, 70], ['raposa', 120, .4, 30, 50]], floresta: [['coruja_grita', 200, .3, 24, 40], ['range', 60, .24, 9, 20], ['veado', 90, .4, 26, 46]], campos: [['corvo', 40, .42, 20, 40]], cinzas: [['pedra_cai', 24, .45, 10, 26], ['longe_fera', 90, .4, 30, 60]],
    neve: [['uivo', 70, .4, 40, 70], ['corvo_longe', 60, .4, 26, 50]], catedral: [['range', 70, .25, 10, 20]], taverna: [['garrafa', 16, .3, 4, 9]],
  };
  const ESCURO = { sombria: 1, amaldicoada: 1, imperio: 1, castelo: 1, masmorra: 1, gruta: 1 };
  const VILAS = { aldermark: 'cidade', norvhald: 'neve', neve: 'neve', geada: 'neve', sombravale: 'elfos', folha: 'elfos', vaelm: 'elfos', pedra: 'forja', veio: 'forja', porto: 'costa', rede: 'costa', cinzal: 'amaldicoada', semnome: 'amaldicoada', cinzalta: 'amaldicoada' };
  const MAS = { mas0: 'gruta', mas1: 'gruta', mas2: 'masmorra', mas3: 'masmorra', mas4: 'gruta', mas5: 'masmorra', mas6: 'gruta', mas7: 'masmorra', mas8: 'castelo' };

  // ---------- construções que mudam o som: guardadas em lista simples, lidas duas vezes por segundo
  const TIPO = [[/^(taverna|tabernaP|sTaverna)$/, 'taverna', 9], [/^ferraria$/, 'forja', 8], [/^catedral$/, 'catedral', 34], [/^capela$/, 'catedral', 9], [/^(banquete|rBanquete|salaoS|salaoN|alcacer|biblio)$/, 'salao', 15], [/^tumulo$/, 'tumulo', 1]]; let LOC = null;
  const lugares = () => { LOC = { taverna: [], forja: [], catedral: [], salao: [], tumulo: [], festa: [] }; const M = J.AQ.MOD; for (const k in M) { const t = TIPO.find(q => q[0].test(k)); if (t && M[k].it) for (const i of M[k].it) LOC[t[1]].push({ x: i[0], y: i[1], z: i[2], r: t[2] }); else if (/^banca\d$/.test(k) && M[k].it) for (const i of M[k].it) LOC.festa.push({ x: i[0], y: i[1], z: i[2], r: 3 }); } };
  const perto = (L) => { let m = null, d = 1e9; for (const o of L) { const q = Math.abs(o.x - P.x) + Math.abs(o.z - P.z); if (q < 120) { const r = dist(o); if (r < d) { d = r; m = o; } } } return m && { o: m, d }; };

  // ---------- onde o jogador está
  const onde = (c) => {
    if (window.HIST?.on) return 'historia';
    const z = G.zone; if (z !== 'mundo') return MAS[z] || 'masmorra'; if (window.SOBREVIVE?.on) return window.SOBREVIVE.tema(c);
    const cas = window.CASTELO?.marco, noite = c.nt > .6; if (cas && Math.hypot(P.x - cas.x, P.z - cas.z) < 62) return P.dentro || c.ag > 5 ? 'castelo' : 'imperio';
    if (P.dentro) { const t = perto(LOC.taverna), k = perto(LOC.catedral), s = perto(LOC.salao); if (t && t.d < t.o.r) return 'taverna'; if (k && k.d < k.o.r) return 'catedral'; if (s && s.d < s.o.r) return 'salao'; }
    if (c.ag > 70 && P.est === 'voo' || P.y > 330 && c.ag > 20) return 'ceu';
    let v = null, dv = 1e9; for (const q of J.T.meta.vilas) { const d = Math.hypot(q.x - P.x, q.z - P.z) - q.r; if (d < dv) { dv = d; v = q; } }
    if (v && dv < 14) { const t = VILAS[v.id] || 'vila'; if (/amald/.test(t)) return t; if (P.dentro && t !== 'forja') return noite ? 'vilaN' : 'casa'; if (noite) return t === 'neve' ? t : 'vilaN'; return t; }
    const tu = perto(LOC.tumulo); if (tu && tu.d < 13) { let n = 0; for (const o of LOC.tumulo) if (Math.hypot(o.x - tu.o.x, o.z - tu.o.z) < 16) n++; if (n > 4) return 'luto'; }
    if (P.z > 1430 && lim((P.z - 1430) / 450) * lim((1150 - Math.abs(P.x - 150)) / 450) > .55) return 'imperio'; if (P.z > 1080 && Math.abs(P.x - 180) < 620 && c.fo > .12) return 'sombria'; for (const m of J.T.meta.marcos) if (/^(torre|menir|colosso|abadia|forte|aqued)/.test(m.id) && Math.hypot(m.x - P.x, m.z - P.z) < m.r + 34) return 'ruinas';
    for (const m of J.T.meta.marcos) { const d = Math.hypot(m.x - P.x, m.z - P.z); if (m.id === 'florelfa' && d < 190) return 'elfos'; if (/^(florsomb|florcorr|uivos|sangue|generais)$/.test(m.id) && d < 230) return 'sombria'; if (m.id === 'vulcao' && d < 200) return 'cinzas'; }
    if (c.co > .34) return 'amaldicoada'; if (c.ci > .42) return 'cinzas'; if (c.br > .42) return 'brejo'; if (c.ne > .42) return 'neve'; if (c.es > .45) return 'sombria'; if (c.mq > .7) return 'costa'; if (c.fo > .34) return noite ? 'sombria' : 'floresta'; return noite ? 'noite' : 'campos';
  };

  // ---------- luta: quem está de olho no jogador decide o tema, e a música só sobe de degrau enquanto ela dura
  const GRAU = { feras: 1, duelo: 2, combate: 2, chefe: 4, rei: 5 }; let luta = null;
  const inimigos = () => {
    const M = window.MAR, S = M?.S, MO = window.MONSTROS, r = { n: 0, gente: 0, fera: 0, chefe: 0, rei: 0, d: 99, L: [] }; if (!S || !MO) return r; const deles = X.set ||= new Set(); deles.clear();
    for (const m of MO.L) { if (m.n) deles.add(m.n); const viva = m.n ? m.q.est !== 'morto' && !m.n.morreu : m.est !== 'morto', caca = m.n ? m.es === 'caca' && m.t >= 0 : !/^(ronda|dorme|parado|volta|morto)$/.test(m.est); if (!viva || !caca) continue; const d = dist(m.p); if (d > 55) continue; r.n++; r.L.push(m); r.d = Math.min(r.d, d); if (m.e.id === 'noxarath') r.rei++; else if (m.e.chefe) r.chefe++; else if (m.n && /Mortos|Demon|Predad/.test(m.e.fam)) r.gente++; else r.fera++; }
    for (const n of S.npcs) { if (deles.has(n) || n.morreu || n.f.est === 'morto' || n.calmo) continue; if (n.f.povo && !n.f.hostil?.has(M.f.id) || n.f.time && n.f.time === M.f.time) continue; const d = Math.hypot(n.f.p.x - P.x, n.f.p.z - P.z); if (d > (n.ceu ? 160 : 45)) continue; r.n++; r.L.push(n); r.d = Math.min(r.d, d); if (n.v?.rei) r.rei++; else if (n.v?.chefe && (n.f.hpMax > 260 || n.ceu)) r.chefe++; else r.gente++; } return r;
  };
  const olhaLuta = (t) => {
    const M = window.MAR, f = M?.f, r = inimigos(), quente = r.n && (r.d < 20 || M.ar && M.ar.t - f.tLuta < 6 || r.chefe || r.rei); if (r.n && quente) { const g = r.rei ? 'rei' : r.chefe ? 'chefe' : r.gente ? r.gente + r.fera > 1 ? 'combate' : 'duelo' : 'feras';
      if (!luta) luta = { g, t0: t, vistos: new Set() }; else if (GRAU[g] > GRAU[luta.g]) luta.g = g; for (const o of r.L) luta.vistos.add(o); luta.t = t; }
    else if (luta && t - luta.t > (r.n ? 7 : 3.2)) { const m = mortos(), g = luta.g, dur = luta.t - luta.t0; luta = null; if (!r.n && m > 0) { if (GRAU[g] >= 4 || m >= 5 && dur > 20) X.vence(2); else X.vence(1); } else calma = t + 4; }
  };
  const mortos = () => { let k = 0; for (const m of luta.vistos) if (m.n ? m.n.morreu || m.q.est === 'morto' : m.f ? m.morreu || m.f.est === 'morto' : m.est === 'morto' || m.hp <= 0) k++; return k; }; let calma = 0, tVit = -999;
  // vitória: grande toca o fim da abertura Egmont, de Beethoven; pequena só respira
  X.vence = (grau) => { const t = G.time; if (window.MAR?.S?.morto > 0) return; if (grau > 1 && t - tVit > 90) { tVit = t; X.momento('vitoria', 82, 1); } else { calma = t + rn(7, 12); if (t - tVit > 20) A.toca('duelo_vitoria', { v: .34 }); } };
  // momento: um tema com dia e hora (amanhecer, luto, tempestade). Não interrompe luta.
  let mom = null; X.momento = (n, seg = 90, forte = 0) => { mom = { n, ate: G.time + seg, forte }; }; X.cancela = () => { mom = null; };

  // ---------- quem toca
  let lugar = '', cand = '', tCand = 0, tLugar = 0, silencio = 0, vez = {}, tique = 0, soltoT = {}, hora0 = -1, choveu = 0, morto = 0, temaL = null, entrou = {};
  const escolhe = (t, c) => {
    if (window.HIST?.on) { luta = mom = null; const m = HIST.tema; if (A.vol.m <= 0 || !m) return A.tema(null, { sai: m === '' ? .8 : 4 }); return A.tema(m[0], { entra: m[1] ?? 3, sai: m[2] ?? 4, v: m[3] ?? 1, laco: 1, zera: 1 }); }
    if (window.MAR?.S?.morto > 0) { morto = 1; mom = null; luta = null; return A.tema('derrota', { entra: .8, sai: .5 }); } if (morto) { morto = 0; calma = t + 5; }
    if (A.vol.m <= 0) return A.tema(null, { sai: .5 });
    if (luta) { mom = null; const at = A.temaInfo(), n = luta.g; if (at?.n !== n) A.tema(n, { entra: .25, sai: .8, laco: 1, zera: 1 }); return; }
    if (mom) { if (t > mom.ate || A.temaInfo()?.n === mom.n && A.temaInfo().fim) { mom = null; silencio = t + rn(9, 16); } else return A.tema(mom.n, { entra: mom.forte ? .15 : 3, sai: mom.forte ? 1 : 4, zera: 1 }); }
    if (t < calma) return A.tema(null, { sai: 5 });
    const at = A.temaInfo(), L = TEMAS[lugar] || TEMAS.campos; if (at && !GRAU[at.n] && L.includes(at.n) && !at.fim) { A.tema(at.n, { v: P.dentro && /^(casa|vila|vilaN|cidade)$/.test(lugar) ? .75 : 1 }); return; }
    if (at?.fim) { A.tema(null, { sai: 1 }); silencio = t + (ESCURO[lugar] ? rn(12, 26) : rn(14, 34)); return; }
    if (at && !L.includes(at.n) && !GRAU[at.n]) { A.tema(null, { sai: ESCURO[lugar] ? 3.5 : 6 }); silencio = t + (ESCURO[lugar] ? 1.5 : 3.5); return; } if (at) { A.tema(null, { sai: 5 }); silencio = t + 6; return; }
    if (t < silencio) return; const k = (vez[lugar] = (vez[lugar] ?? -1) + 1) % L.length; temaL = L[k]; A.tema(temaL, { entra: 3.5, sai: 5 });
  };
  X.passo = (dt, c) => {
    if (!X.on) return; if (!J) { J = window.jogo; if (!J) return; A = J.A; G = J.G; P = J.P; U = J.U; } if (!LOC) lugares(); const t = G.time;
    if ((tique -= dt) <= 0) {
      tique = .4; olhaLuta(t); const l = onde(c), troca = !lugar || l !== cand && (/castelo|taverna|catedral/.test(l) || G.zone !== X.zona); if (l !== cand) { cand = l; tCand = t; } if (l !== lugar && (troca || t - tCand > (ESCURO[l] ? 1.6 : 4))) { const de = lugar; lugar = X.lugar = l; tLugar = t; if (G.zone !== X.zona) silencio = Math.min(silencio, t + 1); X.zona = G.zone; if (ESCURO[l] && !ESCURO[de] && t - (entrou[l] ?? -999) > 240) { entrou[l] = t; A.toca('tensao', { v: .5 }); } }
      const h = G.hour; if (hora0 >= 0 && hora0 < 5.7 && h >= 5.7 && h < 6.5 && c.out && !luta && !ESCURO[lugar] && G.rain < .45) X.momento('amanhecer', 86); hora0 = h; if (G.rain > .88 && c.out && !P.dentro) { if (!choveu && !luta && !ESCURO[lugar]) X.momento('tempestade', 100); choveu = 1; } else if (G.rain < .3) choveu = 0;
      escolhe(t, c); corpo(t);
    }
    leitos(c); soltos(dt, c); vozes(dt);
  };

  // ---------- leitos do lugar e pontos que se ouvem de longe (ferraria, taverna, feira)
  const leitos = (c) => {
    const q = LEITO[lugar], ins = P.dentro && !/castelo|taverna|catedral|masmorra|gruta/.test(lugar) ? .35 : 1, baixo = lugar === 'ceu' ? 0 : 1; if (q) A.camada(q[0], q[1] * ins * baixo * (G.zone === 'mas4' ? .5 : 1)); if (G.zone === 'mas4') A.camada('l_cinzas', .5); if (!c.out) return; const dia = G.hour > 6.6 && G.hour < 19.5;
    if (!(c.t10 > 0)) { X.pf = perto(LOC.forja); X.pt = perto(LOC.taverna); X.pp = dia ? perto(LOC.festa) : null; } if (X.pf && X.pf.d < 40 && dia) A.camada('l_forja', .75 * (P.dentro && X.pf.d > 9 ? .3 : 1), 1, X.pf.o, 34); if (lugar !== 'taverna' && X.pt && X.pt.d < 34 && G.hour > 9) A.camada('l_taverna', .42, .97, X.pt.o, 28); if (X.pp && X.pp.d < 60) A.camada('multidao', .8 * (P.dentro ? .3 : 1), 1, X.pp.o, 58);
  };
  // ---------- sons soltos: chegam quando ninguém espera. Escuro e silêncio aproximam; luta afasta.
  const soltos = (dt, c) => {
    const L = SOLTOS[lugar]; if (!L || luta || G.falando || P.est === 'voo' && c.ag > 60) return; const quieto = A.temaInfo() ? 1 : 1.35; for (const q of L) { const k = lugar + q[0]; if ((soltoT[k] ??= q[1] * rn(.25, 1.1)) > 0) { soltoT[k] -= dt * quieto * (ESCURO[lugar] ? .75 + c.nt * .5 : 1); continue; } soltoT[k] = q[1] * rn(.55, 1.6); let a = rn(0, 6.28); if (q[5]) a = P.cy + rn(-.7, .7); const d = rn(q[3], q[4]); A.toca(q[0], { pos: { x: P.x + Math.sin(a) * d, y: P.y + 2, z: P.z + Math.cos(a) * d }, R: d * 2.4, v: q[2] * 1.7, amb: 1 }); break; }
  };
  // ---------- o corpo do jogador: com pouca vida o mundo abafa e o coração bate
  let tCor = 0; const corpo = (t) => {
    const f = window.MAR?.f; if (!f) return; const k = f.hp / f.hpMax, fraco = f.est !== 'morto' && k < .28 && !(window.MAR.S.morto > 0), fundo = P.est === 'nado' && J.T.wAt(P.x, P.z) > P.y + 1.75; A.velado(fundo ? 520 : fraco ? 700 + k * 5200 : morto ? 900 : 0); if (fraco && t > tCor) { tCor = t + .62 + k * 1.4; A.toca('coracao', { v: .95 - k * 1.6, prio: 3 }); if (Math.random() < .22) A.toca('ofego', { v: .4 }); }
  };

  // ---------- vozes das criaturas: chamam, atacam, sentem e morrem com som próprio
  const VOZ = { ratazana: 'rato', lobo: 'lobo', goblin: 'goblin', goblinA: 'goblin', goblinX: 'goblin', svGuerreiro: 'goblin', svVeterano: 'goblin', svPorco: 'porco', javali: 'javali', orc: 'orc', aranha: 'aranha', urso: 'urso', troll: 'troll', esqueleto: 'osso', esqueletoA: 'osso', cavMorto: 'osso', zumbi: 'zumbi', fantasma: 'espectro', lich: 'lich', fogoF: 'queimado', golem: 'golem', espirito: 'mata', morcego: 'morcego', wyvern: 'wyvern', manticora: 'quimera', quimera: 'quimera', vampiro: 'vampiro', condessa: 'vampiro', dragao: 'dragao', leviata: 'cobra', tita: 'golem', diabrete: 'diabrete', cao: 'cao', demonio: 'demonio', legiao: 'demonio', oni: 'demonio', gargula: 'gargula', observador: 'olho',
    loboAlfa: 'lobo', reiGoblin: 'troll', reiGoblinM: 'troll', matriarca: 'aranha', semCabeca: 'espectro', colossoM: 'golem', titaM: 'golem', serpenteM: 'cobra', devorador: 'demonio', arcebispo: 'lich', trollM: 'troll', dragaoF: 'dragao', reiVampiro: 'vampiro', dragaoA: 'dragao', devoradorM: 'cobra', generalD: 'demonio', noxarath: 'demonio' };
  X.voz = (m, tipo = '') => { const r = m.n?.C?.H?.roupaId || m.n?.H?.roupaId, b = r === 'm_porco' ? 'porco' : r === 'm_minotauro' ? 'demonio' : VOZ[m.e.id]; if (!b) return null; const n = 'mo_' + b; return tipo && A.duracao(n + '_' + tipo) ? n + '_' + tipo : n; };
  const RARO = { esqueleto: 1.6, esqueletoA: 1.6, golem: 1.8, tita: 1.8, observador: 1.5, espirito: 1.5 };
  const vozes = (dt) => {
    const L = window.MONSTROS?.L; if (!L || !L.length) return; for (const m of L) { if (m.e.imovel || m.fora) continue; const est = m.n ? m.q.est : m.est; if (est === 'morto') continue; const d = dist(m.p); if (d > 46) { m.vE = est; continue; }
      const ataca = m.n ? est === 'ataque' || est === 'magia' : est === 'avisa'; if (ataca && m.vE !== est && G.time > (m.vA || 0)) { m.vA = G.time + rn(1.4, 3); if (Math.random() < .72) grita(m, 'at', .62); } m.vE = est; if (/^(dorme|parado)$/.test(m.n ? m.es : est)) continue;
      m.vT = (m.vT ?? rn(1, 9)) - dt; if (m.vT < 0) { m.vT = rn(5, 13) * (RARO[m.e.id] || 1); if (G.time > (m.vA || 0)) grita(m, '', /ronda|volta/.test(m.n ? m.es : est) ? .3 : .45); } }
  };
  const grita = X.grita = (m, tipo, v = .6, r = 1) => { const n = X.voz(m, tipo); if (!n || !A) return 0; A.toca(n, { pos: { x: m.p.x, y: m.p.y + 1, z: m.p.z }, R: (m.s > 1.6 ? 90 : 50), v, r: lim(1.12 / Math.sqrt(m.s), .6, 1.25) * r * rn(.95, 1.05) }); return 1; };

  // ---------- abertura: o tema do título começa já na tela de carregar (se o navegador deixar) e segue para dentro do jogo
  X.abre = () => {
    const S = window.ELD_SOM, el = X.el = new Audio(), s = document.createElement('script'); if (/[?&](erros|mudo|filme)/.test(location.search)) return; s.src = 'dados/som_m_titulo.js'; s.onload = () => { const b = atob(S.files.m_titulo.m_titulo), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); delete S.files.m_titulo; s.remove(); el.src = X.url = URL.createObjectURL(new Blob([u], { type: window.SOM_TIPO || 'audio/ogg' })); let v = .5; try { v = JSON.parse(localStorage.getItem('eldaria2.mus') ?? '.5'); } catch (e) { } el.volume = lim(v * .5 * 1.35); const vai = () => { if (X.dentro) return; el.play().then(() => { X.tocando = 1; sai(); }).catch(() => { }); }, sai = () => { for (const k of ['pointerdown', 'keydown']) removeEventListener(k, vai, true); }; for (const k of ['pointerdown', 'keydown']) addEventListener(k, vai, true); vai(); }; document.head.append(s);
  };
  // o jogador entrou: a mesma faixa passa para a mesa de som, sem corte
  X.entra = (A2) => { X.dentro = 1; mom = { n: 'titulo', ate: 1e9, forte: 0 }; if (X.el?.src) A2.adota('titulo', X.el, X.url); };
  X.abre();
})();
