// Inimigos no reino: ocupa os lugares perigosos que o mundo já tem (acampamentos, pedágios, emboscadas, ruínas).
// Cada lugar só ganha corpo quando o jogador chega perto; as regras de luta são as mesmas da arena.
(() => {
  const M = window.MAR, N = MARCIAL_NUCLEO, X = M.reino = {};
  const CFG = X.CFG = { nasce: 105, some: 165, max: 5, coleira: 52, volta: 40 * 60, ver: 21, verNoite: 12, perto: 6, ouvir: 24, desiste: 15 };
  // modo, arma, armadura, nome. O primeiro da lista com "chefe" comanda o grupo.
  const V = (modo, arma, armadura, nome, o = {}) => ({ modo, arma, armadura, nome, ...o });
  const TIPOS = X.TIPOS = {
    bandidos: { looks: [2, 1, 5, 0], n: 'Acampamento de bandidos', s: 'A fogueira ainda está acesa', roupa: 0xb08a5c, R: 8, um: 1, L: [V('agressivo', 'katana', 'soldado', 'Chefe do bando', { chefe: 1, dom: 1, vida: 130 }), V('iniciante', 'katana', 'trapos', 'Bandido'), V('iniciante', 'punhos', 'nenhuma', 'Brigão'), V('evasivo', 'katana', 'nenhuma', 'Batedora', { fem: true, nv: 1 })] },
    pedagio: { looks: [3, 1], n: 'Pedágio falso', s: 'Ninguém autorizou esta cobrança', roupa: 0xa08c64, R: 5, um: 1, L: [V('defensivo', 'katana', 'couro', 'Cobrador', { chefe: 1 }), V('iniciante', 'punhos', 'nenhuma', 'Capanga')] },
    emboscada: { looks: [3, 4], n: 'Emboscada', s: 'A carroça não tombou sozinha', roupa: 0x8f9a62, R: 7, um: 1, ver: 13, L: [V('evasivo', 'katana', 'couro', 'Salteador', { chefe: 1 }), V('agressivo', 'katana', 'nenhuma', 'Salteadora', { fem: true })] },
    batalha: { looks: [1, 5], n: 'Campo de desertores', s: 'A guerra acabou para todos, menos para eles', roupa: 0x9aa0b4, R: 9, um: 2, L: [V('defensivo', 'katana', 'patrulha', 'Desertor', { chefe: 1, dom: 1 }), V('iniciante', 'katana', 'patrulha', 'Desertor')] },
    torre: { looks: [3], n: 'Torre tomada', s: 'Alguém guarda a ruína', roupa: 0xa8a4a0, R: 7, um: 3, L: [V('confrontos', 'katana', 'capitao', 'Cavaleiro sem bandeira', { chefe: 1, dom: 1, vida: 120 })] },
    caveira: { looks: [2], n: 'Marco dos cultistas', s: 'As cinzas ainda estão mornas', roupa: 0xb05040, R: 6, um: 2, L: [V('mago', 'katana', 'nenhuma', 'Cultista das cinzas', { chefe: 1 })] },
    portal: { looks: [2, 4], n: 'Portal vigiado', s: 'Vozes repetem o mesmo nome', roupa: 0xb05040, R: 8, um: 2, L: [V('mago', 'katana', 'culto', 'Arauto das cinzas', { chefe: 1, dom: 1, vida: 120 }), V('mago', 'katana', 'nenhuma', 'Cultista das cinzas', { fem: true })] },
    forte: { looks: [3, 1, 0, 5], n: 'Forte Partido', s: 'Os desertores fizeram dele uma casa', roupa: 0x9aa0b4, R: 13, L: [V('confrontos', 'colosso', 'capitao', 'Capitão desertor', { chefe: 1, dom: 2, vida: 170 }), V('defensivo', 'katana', 'patrulha', 'Desertor'), V('agressivo', 'katana', 'guarda', 'Desertora', { fem: true }), V('iniciante', 'katana', 'trapos', 'Recruta')] },
    colosso: { looks: [2], n: 'Colosso Caído', s: 'O último guardião não foi dispensado', roupa: 0xb0a890, R: 22, r0: 15, L: [V('adaptativo', 'colosso', 'guardiao', 'Guardião do Colosso', { chefe: 1, dom: 3, vida: 220 })] },
    cratera: { looks: [2, 4, 1, 0], n: 'Caverna dos Cristais', s: 'O culto escuta o que há embaixo', roupa: 0xb05040, R: 32, r0: 20, L: [V('mago', 'katana', 'culto', 'Voz do Abismo', { chefe: 1, dom: 3, vida: 190 }), V('mago', 'katana', 'nenhuma', 'Cultista das cinzas'), V('agressivo', 'katana', 'soldado', 'Guarda do culto'), V('evasivo', 'katana', 'nenhuma', 'Cultista das cinzas', { fem: true })] }
  };
  // ---------- Castelo da Noite: sete etapas, da ralé do pátio ao dono do trono. [x, z] no espaço de cada andar; tat = esperteza, nivel = nível da magia
  const K = (modo, arma, armadura, nome, x, z, look, o) => ({ ...V(modo, arma, armadura, nome, o), x, z, look });
  const CAST = [
    { n: 'Portões de Noxarath', s: 'Quem jurou servir ao Rei Demônio guarda a entrada', roupa: 0x9aa0b4, nv: 0, vivos: 4, L: [K('mestre', 'katana', 'guarda', 'Sentinela do portão', -6, 30, 1, { tat: 3, nivel: 1 }), K('confrontos', 'katana', 'lanceiro', 'Sentinela do portão', 7, 29, 5, { tat: 3, nivel: 1 }), K('adaptativo', 'katana', 'soldado', 'Carrasco do portão', -22, 27, 2, { tat: 3, nivel: 1 }), K('mestre', 'katana', 'guarda', 'Sentinela do portão', 24, 24, 0, { tat: 3, nivel: 1, fem: true }), K('mestre', 'katana', 'capitao', 'Comandante do portão', 0, 22, 3, { chefe: 1, tat: 3, dom: 1, nivel: 3 })] },
    { n: 'Quartel Infernal', s: 'Primeiro andar', roupa: 0x8f8aa4, nv: 1, vivos: 4, L: [K('mestre', 'katana', 'guarda', 'Guarda do salão', -9, 13, 1, { tat: 3, nivel: 2 }), K('mestre', 'katana', 'soldado', 'Guarda do salão', 9, 14, 5, { tat: 3, nivel: 2, fem: true }), K('confrontos', 'katana', 'capitao', 'Guarda do salão', 12, -6, 3, { tat: 3, nivel: 2 }), K('adaptativo', 'katana', 'soldado', 'Lâmina do salão', 0, -5, 2, { tat: 3, nivel: 2 }), K('mestre', 'aldermark', 'elite', 'General do Escudo', -10, -17, 3, { chefe: 1, tat: 3, nivel: 3, dom: 1 })] },
    { n: 'Arsenal', s: 'Segundo andar', roupa: 0x7c7688, nv: 2, vivos: 4, L: [K('mestre', 'katana', 'lanceiro', 'Armeiro', -8, 6, 1, { tat: 3, nivel: 1 }), K('adaptativo', 'katana', 'soldado', 'Armeira', 4, -14, 4, { tat: 3, nivel: 2, fem: true }), K('adaptativo', 'katana', 'couro', 'Duelista', -10, -14, 5, { tat: 3, nivel: 2 }), K('confrontos', 'katana', 'lanceiro', 'Escudeiro', 5, 6, 3, { tat: 3, nivel: 2 }), K('confrontos', 'colosso', 'capitao', 'General da Forja', 0, 0, 3, { chefe: 1, tat: 3, nivel: 2, dom: 1 })] },
    { n: 'Capela dos Magos', s: 'Terceiro andar', roupa: 0xb05040, nv: 3, vivos: 3, L: [K('mago', 'katana', 'culto', 'Acólito das cinzas', 9, -8, 2, { tat: 3, nivel: 3 }), K('mago', 'katana', 'culto', 'Acólita das cinzas', 9, 7, 4, { tat: 3, nivel: 3, fem: true }), K('mestre', 'katana', 'lanceiro', 'Guarda da capela', 0, 6, 3, { tat: 3, nivel: 2 }), K('mago', 'noite', 'runico', 'General das Cinzas', 0, -9, 4, { chefe: 1, tat: 3, nivel: 5, dom: 1, fem: true, curas: 2 })] },
    { n: 'Salão dos Generais', s: 'Quarto andar', roupa: 0x5a5468, nv: 4, vivos: 3, L: [K('mestre', 'katana', 'elite', 'Guarda negro', -6, 6, 3, { tat: 3, nivel: 3 }), K('confrontos', 'katana', 'elite', 'Guarda negra', 3, -8, 0, { tat: 3, nivel: 3, fem: true }), K('adaptativo', 'katana', 'elite', 'Guarda negro', -7, -8, 1, { tat: 3, nivel: 3 }), K('mestre', 'noite', 'elite', 'General da Lâmina', 0, -2, 4, { chefe: 1, tat: 3, nivel: 4, dom: 1, fem: true })] },
    { n: 'Torre dos Campeões', s: 'Quinto andar', roupa: 0x4a4258, nv: 5, vivos: 2, L: [K('mestre', 'noite', 'elite', 'Campeão do fogo', 3, 5, 2, { chefe: 1, tat: 3, nivel: 5, dom: 0, curas: 1 }), K('adaptativo', 'colosso', 'senhor', 'Campeão de ferro', 4, -5, 3, { chefe: 1, tat: 3, nivel: 4, dom: 0 })] },
    { n: 'Trono de Noxarath', s: 'O Rei Demônio', roupa: 0x2c2636, nv: 5, vivos: 3, trono: 1, L: [K('mestre', 'noite', 'senhor', 'Rei Demônio Noxarath', 0, -7, 2, { chefe: 1, rei: 1, tat: 3, nivel: 6, dom: 1, curas: 2, fibra: 4.6 })] }
  ];
  const casa = X.castelo = [], cs = (l) => l.et !== undefined, CT = () => window.CASTELO;
  let J, P, G, PH, f, ar, S0, store, sv = { t: 0, ok: {}, viu: [] }, L = X.L = [], at = X.ativos = [], tk = 0, ts = 0, exil = [], pronto = false;
  const dist = (l) => Math.hypot(l.x - P.x, l.z - P.z), on = () => M.cfg.inimigos !== 'nao', limpo = X.limpo = (l) => sv.ok[l.id] !== undefined && (l.et !== undefined || sv.t - sv.ok[l.id] < CFG.volta);
  const salva = () => store.set('reino', { t: Math.round(sv.t), ok: sv.ok, viu: sv.viu });
  const rnd = (a, b) => a + Math.random() * (b - a);

  // os bandidos que só conversavam dão lugar aos que lutam; voltam se a opção for desligada
  const moradores = () => { const A = J.GE.agentes; if (!A) return; if (on()) { for (let i = A.length - 1; i >= 0; i--) if (A[i].prof === 'bandido' && !A[i].c && L.some(l => l.k in { bandidos: 1, pedagio: 1 } && Math.hypot(l.x - A[i].x, l.z - A[i].z) < 16)) exil.push(...A.splice(i, 1)); } else if (exil.length) A.push(...exil.splice(0)); };

  X.ini = (o) => {
    ({ J, P, G, PH, f, ar, S0 } = o); store = J.X.store; const s = store.get('reino'); if (s && s.ok) sv = { t: +s.t || 0, ok: s.ok, viu: s.viu || [] };
  };
  const monta = () => {
    const c = J.UI.LUG.find(l => l.id === 'aldermark') || { x: 0, z: 0 }, conta = {};
    const poe = (k, x, z, rot) => { const T = TIPOS[k], d = Math.hypot(x - c.x, z - c.z); L.push({ id: k + '_' + Math.round(x) + '_' + Math.round(z), k, x, z, rot, T, nv: d < 750 ? 0 : d < 1250 ? 1 : d < 1750 ? 2 : 3, npcs: [], fila: null, est: 'vazio' }); };
    for (const [k, x, z, rot] of G.cenas || []) { const T = TIPOS[k]; if (!T || (conta[k] = (conta[k] || 0) + 1) % T.um) continue; poe(k, x, z, rot); }
    for (const l of J.UI.LUG) if (l.id === 'forte' || l.id === 'colosso' || l.id === 'cratera') poe(l.id, l.x, l.z, 0);
    if (CT()?.W) CAST.forEach((T0, et) => { const p = CT().ponto(et - 1, 0, et ? 0 : 26), l = { id: 'castelo_' + et, et, k: 'castelo', x: p.x, z: p.z, y0: p.y, rot: 0, T: { ...T0, R: 12, r0: 0 }, nv: T0.nv, npcs: [], fila: null, est: 'vazio', pts: T0.L.map(v => CT().ponto(et - 1, v.x, v.z)) }; casa.push(l); L.push(l); });
    pronto = true; moradores();
  };
  X.liga = () => { if (!pronto) return; if (!on()) X.recolhe(); moradores(); };

  // ---------- nascer e sumir
  const livre = (x, z) => { const h = J.T.hAt(x, z); if (h < 1 || J.T.wAt(x, z) > h + .3) return null; const y = PH.chao(x, z, h + 1); if (Math.abs(y - h) > .8) return null; for (const [a, b] of [[0, 0], [.45, 0], [-.45, 0], [0, .45], [0, -.45]]) if (PH.solido(x + a, y + 1, z + b, 0)) return null; return y; };
  const aberto = (x, y, z) => { let n = 0; for (let i = 0; i < 8; i++) { const a = i * .785, s = Math.sin(a), c = Math.cos(a); let ok = 1; for (let d = .8; d < 5; d += .7) if (PH.solido(x + s * d, Math.max(y, J.T.hAt(x + s * d, z + c * d)) + 1.1, z + c * d, 0)) { ok = 0; break; } n += ok; } return n > 4; }; // nada de nascer preso entre pedras
  const ponto = X.ponto = (l, r0, r1) => { for (let i = 0; i < 24; i++) { const a = Math.random() * 6.283, r = rnd(r0, r1), x = l.x + Math.sin(a) * r, z = l.z + Math.cos(a) * r, y = livre(x, z); if (y !== null && (l.y === undefined || Math.abs(y - l.y) < 6) && aberto(x, y, z)) return { x, y, z }; } return null; };
  const ativa = (l) => { l.est = 'calmo'; l.y = undefined; l.y = cs(l) ? l.y0 : PH.chao(l.x, l.z, J.T.hAt(l.x, l.z) + 1); l.t = 0; l.alerta = 0; l.disse = 0; l.mortos = 0; l.fila = cs(l) ? l.T.L.slice() : l.T.L.filter(v => (v.nv || 0) <= l.nv).slice(0, l.nv === 1 ? 3 : 9); l.fase = 0; at.push(l); };
  // vida, força, tática e magia conforme o nível do lugar
  const forja = (n, v, nv, base) => { n.v = v; if (v.vida) { n.f.hpMax = v.vida; n.f.hp = v.vida; } n.f.golpeK = base * (M.cfg.inimigos === 'leve' ? .6 : 1); n.magK = Math.min(1.25, .55 + nv * .11 + (v.chefe ? .12 : 0)); };
  // guarda do castelo: parte do bicho mais forte da floresta e fica acima dele, já no portão; cada andar sobe mais um pouco
  const forjaC = (l, n, v) => { const b = window.GUERREIROS?.piso?.() || { hp: 200, golpe: .7, mag: 1, fibra: 2 }, e = l.et, q = n.f; n.v = v; q.hpMax = q.hp = Math.round(b.hp * (1.25 + e * .09) * (v.rei ? 2.3 : v.chefe ? 1.5 : 1)); q.golpeK = b.golpe * (1.75 + e * .06) * (v.chefe ? 1.1 : 1) * (M.cfg.inimigos === 'leve' ? .6 : 1); q.golpeMax = 40 + e * 1.5 + (v.chefe ? 4 : 0); q.velK = 1.25; n.alvo.h = 1.8 * q.esc; n.alvo.r = .36 * q.esc; q.fibra = v.fibra || b.fibra * (1.1 + e * .05) + (v.chefe ? .7 : 0); n.magK = Math.min(b.mag, v.rei ? 1.3 : v.chefe ? .75 : .35) * (1 + e * .07); };
  const nasce = (l) => {
    if (cs(l)) return nasceC(l); const v = l.fila.shift(), p = ponto(l, l.T.r0 || l.T.R * .35, l.T.R) || ponto(l, l.T.R, l.T.R + 12); if (!p) return; const n = M.npc({ modo: v.modo, arma: v.arma, armadura: v.armadura, fibra: 1 + l.nv * .05 + (v.chefe ? .7 : 0), nome: v.nome, fem: v.fem, look: l.T.looks[l.T.L.indexOf(v)], roupa: l.T.roupa, dominio: Math.min(6, l.nv + (v.dom || 0)), x: p.x, z: p.z, y: p.y, yaw: Math.atan2(l.x - p.x, l.z - p.z), sacada: false, calmo: 1, tat: Math.min(3, l.nv + (v.chefe ? 1 : 0)), nivel: v.modo === 'mago' ? l.nv + 2 : Math.max(0, l.nv - 1 + (v.chefe ? 1 : 0)) });
    n.lugar = l; n.casa = p; n.ronda = l.npcs.length > 1; n.tp = rnd(1, 5); n.ux = p.x; n.uz = p.z; n.tu = 0; n.desvio = 0; forja(n, v, l.nv, (v.chefe ? .36 : .26) + l.nv * .11); n.guia = guia; l.npcs.push(n);
  };
  // no castelo cada um nasce no seu posto; os que faltam entram como reforço quando alguém cai
  const nasceC = (l) => {
    if (vivos(l).length >= Math.min(l.T.vivos, J.Q.casa < 60 ? 3 : 9)) return; const v = l.fila.shift(), p = l.pts[l.T.L.indexOf(v)], luta = l.est === 'luta', n = M.npc({ esc: v.rei ? 1.28 : v.chefe ? 1.18 : 1.1, modo: v.modo, arma: v.arma, armadura: v.armadura, fibra: v.fibra || 1.1 + l.nv * .12 + (v.chefe ? .7 : 0), nome: v.nome, fem: v.fem, look: v.look, roupa: l.T.roupa, dominio: 6, x: p.x, y: p.y, z: p.z, yaw: CT().rot, sacada: false, calmo: 1, tat: v.tat, nivel: v.nivel, curas: v.curas });
    n.lugar = l; n.casa = p; n.ronda = !v.chefe; n.tp = rnd(1, 5); n.ux = p.x; n.uz = p.z; n.tu = 0; n.desvio = 0; forjaC(l, n, v); n.guia = guia; l.npcs.push(n); if (luta) n.reage = rnd(.4, 1.2); if (v.rei) l.rei = n;
  };
  const desativa = (l) => { if (l.rei) { l.rei = null; document.getElementById('mrei2')?.classList.remove('on'); } for (const n of l.npcs) if (!n.morreu) n.fim(); l.npcs = []; l.fila = null; l.est = 'vazio'; const i = at.indexOf(l); if (i >= 0) at.splice(i, 1); };
  X.recolhe = () => { for (const l of [...at]) desativa(l); };
  const ferido = (n) => n.f.stats.recebido > (n.rb || 0) + .01;
  const vivos = (l) => l.npcs.filter(n => !n.morreu && n.f.est !== 'morto');

  // ---------- percepção
  const percebe = (l, n) => {
    if (S0.morto > 0 || G.falando) return false; const q = n.f, d = N.distH(q.p, P), dy = Math.abs(P.y - q.p.y); if (d > 34 || dy > 16) return false;
    const noite = G.hour < 5.6 || G.hour > 19.4, al = (l.T.ver || CFG.ver) * (noite ? CFG.verNoite / CFG.ver : 1); if (d < CFG.perto && dy < 3) return true;
    if (d < CFG.ouvir && (f.est === 'ataque' || J.PO.M.cur)) return true; const a = Math.abs(N.difA(q.yaw, Math.atan2(P.x - q.p.x, P.z - q.p.z))); return d < al && a < 1.15 && ar.mundo.visada(q.p, P);
  };
  const alerta = (l) => { if (l.est === 'luta') return; l.est = 'luta'; l.tl = 0; l.longe = 0; for (const n of vivos(l)) n.reage = rnd(.15, .9); M.msg?.(l.npcs.length > 1 ? 'Eles viram você' : 'Você foi visto', 1); M.som?.('saca', vivos(l)[0]?.f.p, .8); };
  const sossega = (l) => { l.est = 'volta'; for (const n of vivos(l)) { n.calmo = 1; n.espera = false; n.tp = 0; n.pt = null; n.rb = n.f.stats.recebido; } };

  // ---------- o que o corpo faz quando a luta não manda nele
  const anda = (n, x, z, k, corre) => { const q = n.f, dx = x - q.p.x, dz = z - q.p.z, d = Math.hypot(dx, dz) || 1; let a = Math.atan2(dx, dz) + (n.desvio > 0 ? n.lado : 0); q.yawAlvo = a; q.desejo.x = Math.sin(a) * k; q.desejo.z = Math.cos(a) * k; q.desejo.corre = !!corre; return d; };
  function guia(dt) {
    const n = this, q = n.f, l = n.lugar; if (q.est !== 'livre') return; if (n.desvio > 0) n.desvio -= dt;
    if (n.foge > 0) { n.foge -= dt; const a = Math.atan2(q.p.x - P.x, q.p.z - P.z); anda(n, q.p.x + Math.sin(a) * 9, q.p.z + Math.cos(a) * 9, 1, true); return preso(n, dt); } // alvejado de longe: sai da mira
    if (!n.calmo) { const v = Math.hypot(q.desejo.x, q.desejo.z); if (n.desvio > 0 && v > .2) { const a = Math.atan2(q.desejo.x, q.desejo.z) + n.lado; q.desejo.x = Math.sin(a) * v; q.desejo.z = Math.cos(a) * v; } if (v > .5 && N.distH(q.p, P) > 3.2) preso(n, dt); else n.tu = 0; return; }
    if (l.est === 'volta') { const d = anda(n, n.casa.x, n.casa.z, 1, true); preso(n, dt); if (d < 1.2 || n.tv > 14 && N.distH(q.p, P) > 40) { if (d > 2) { q.p.x = n.casa.x; q.p.y = n.casa.y; q.p.z = n.casa.z; } n.emCasa = 1; } n.tv = (n.tv || 0) + dt; return; }
    if (n.pt) { const d = anda(n, n.pt.x, n.pt.z, .52); if (preso(n, dt) || d < .6) { n.pt = null; n.tp = rnd(3, 9); q.yawAlvo = n.ronda ? q.yaw : Math.atan2(l.x - q.p.x, l.z - q.p.z); } } else if ((n.tp -= dt) <= 0) { n.pt = n.ronda ? cs(l) ? { x: n.casa.x + rnd(-3, 3), z: n.casa.z + rnd(-3, 3) } : ponto(l, l.T.R, l.T.R + 5) : n.casa; n.tp = rnd(4, 10); n.ux = q.p.x; n.uz = q.p.z; n.tu = 0; } else if (!n.ronda) q.yawAlvo = Math.atan2(l.x - q.p.x, l.z - q.p.z);
  }
  const preso = (n, dt) => { const q = n.f; if ((n.tu += dt) < .7) return false; const m = Math.hypot(q.p.x - n.ux, q.p.z - n.uz); n.tu = 0; n.ux = q.p.x; n.uz = q.p.z; if (m > .35) return false; n.lado = (Math.random() < .5 ? -1 : 1) * rnd(.9, 1.7); n.desvio = rnd(.6, 1.2); return true; };

  // só um ou dois atacam por vez; os outros cercam e esperam a brecha
  const vez = (l, dt) => {
    const V = vivos(l), k = l.nv >= 4 && M.cfg.inimigos !== 'leve' && !/atordoado|quebra|caido|voa|levanta/.test(f.est) && f.hp > f.hpMax * .4 ? 2 : 1, com = V.filter(n => n.vez > 0); for (const n of com) { n.vez -= dt; if (N.distH(n.f.p, P) > 6 || /atordoado|quebra|estanca/.test(n.f.est)) n.vez = Math.min(n.vez, .2); }
    const ocup = com.filter(n => n.vez > 0 || /ataque|carga|confronto|avanco/.test(n.f.est)).length; if (ocup < k) { const c = V.filter(n => !(n.vez > 0) && !n.calmo && n.f.est === 'livre').sort((a, b) => (N.distH(a.f.p, P) + (a.fezVez || 0) * 1.5) - (N.distH(b.f.p, P) + (b.fezVez || 0) * 1.5))[0]; if (c) { c.vez = rnd(2.6, 4.6); for (const n of V) n.fezVez = Math.max(0, (n.fezVez || 0) - .5); c.fezVez = (c.fezVez || 0) + 1; } }
    // quem espera procura as costas do jogador, cada um por um lado
    let i = 0; for (const n of V) { if (!(n.vez > 0)) { const a = N.difA(Math.atan2(n.f.p.x - P.x, n.f.p.z - P.z), f.yaw); n.flanco = Math.abs(a) > 2.5 ? 0 : (a > 0 ? 1 : -1) * (i++ % 2 ? .8 : 1); n.flanco = -n.flanco; } }
    for (const n of V) n.espera = !(n.vez > 0) || !!G.falando || f.est === 'estanca'; // estancar abre uma trégua curta
  };

  const venceu = (l) => {
    if (f.est !== 'morto') window.ELDORIA?.covil(l); if (cs(l)) return venceuC(l);
    l.est = 'limpo'; sv.ok[l.id] = sv.t; if (!sv.viu.includes(l.id)) sv.viu.push(l.id); salva(); if (f.est === 'morto') return; f.hp = Math.min(f.hpMax, f.hp + f.hpMax * .4); P.mp = Math.min(J.PO.MANA.max, P.mp + J.PO.MANA.max * .4); const n = L.filter(limpo).length; G.lugar(l.T.n + ': vencido', `${n - casa.filter(limpo).length} de ${L.length - casa.length} lugares perigosos em paz`);
  };

  const venceuC = (l) => {
    l.est = 'limpo'; if (f.est === 'morto') return; sv.ok[l.id] = sv.t; if (!sv.viu.includes(l.id)) sv.viu.push(l.id); salva(); f.hp = Math.min(f.hpMax, f.hp + f.hpMax * .5); P.mp = Math.min(J.PO.MANA.max, P.mp + J.PO.MANA.max * .5); selos();
    if (l.T.trono) { document.getElementById('mrei2')?.classList.remove('on'); sv.rei = 1; salva(); G.lugar('O castelo caiu', 'A Presa da Noite agora é sua (tecla Esc, "Sua espada")'); M.cfg.premio = 1; M.cfg.arma = 'noite'; setTimeout(() => { M.trocaArma?.('noite'); M.aoPremio?.(); }, 1200); M.salva(); M.aoPremio?.(); J.EF.onda(new MOTOR.THREE.Vector3(P.x, P.y + .1, P.z), 26, 1.8, 0, 0xffc768); return; }
    G.lugar(l.T.n + ': vencido', l.et ? 'O selo da escada se desfez. Suba.' : 'A porta da torre se abriu'); M.som?.('barreira_rompe', P, .8);
  };
  // selos: cada um fecha a passagem até a etapa de baixo cair. Existem de verdade só com o jogador por perto.
  const selos = X.selos = () => {
    const C = CT(); if (!C?.selos || !pronto) return; const longe = G.zone !== 'mundo' || !on() || Math.hypot(P.x - C.marco.x, P.z - C.marco.z) > 95;
    C.selos.forEach((s, i) => { const fecha = !longe && i < 6 && !limpo(casa[i]); s.c.off = !fecha; if (fecha && !s.b?.ativa) { s.b = new J.BA.Barreira({ forma: 'muro', p: new MOTOR.THREE.Vector3(s.x, s.y, s.z), w: s.w + .6, h: Math.min(5.5, s.h), max: 1e9, dura: 1e9, tForma: .6, time: 'b', al: .85, cor: [0xb01808, 0xff6a28] }); s.b.q.setFromAxisAngle(new MOTOR.THREE.Vector3(0, 1, 0), s.rot || 0); } else if (!fecha && s.b?.ativa) { longe ? s.b.encerra('longe', .2) : s.b.rompe(); s.b = null; } });
  };
  // o rei muda de fase com a vida: chama reforço, sobe o nível da magia, acende a lâmina
  const rei = (l, dt) => {
    const n = l.rei; if (!n || n.morreu) return; const q = n.f, k = q.hp / q.hpMax; let e = document.getElementById('mrei2'); if (!e) { e = document.createElement('div'); e.id = 'mrei2'; e.innerHTML = '<b></b><div><i></i><s></s></div>'; document.getElementById('hud').append(e); } e.classList.toggle('on', l.est === 'luta' && q.est !== 'morto'); e.firstChild.textContent = n.f.nome; e.querySelector('i').style.width = Math.max(0, k * 100) + '%';
    if (l.est !== 'luta' || q.est === 'morto') return; const alvo = k < .3 ? 2 : k < .65 ? 1 : 0; if (alvo > (l.fase || 0) && q.est !== 'atordoado') {
      l.fase = alvo; q.ia.magiaT = 0; q.ia.curas = Math.max(q.ia.curas, 1); q.golpeK *= 1.14; n.magK = Math.max(n.magK, Math.min(1.5, n.magK * 1.12)); q.postura = 100; q.vigor = q.vigorMax; q.mana = q.manaMax; q.fluxo = 100; if (!q.infusao) ar.comando(q, { tipo: 'infusao' }); M.chama.aura(q.p, 40, 1.6, 0xff3a18); J.EF.onda(new MOTOR.THREE.Vector3(q.p.x, q.p.y + .1, q.p.z), 14, 1, 0, 0xff5030); if (N.distH(q.p, P) < 6 && f.est !== 'dash') ar.empurra(f, q, 3.4, .35); M.som?.('explode_m', q.p, 1); M.msg?.(alvo > 1 ? 'Noxarath queima o que lhe resta' : 'Noxarath chama a guarda', 2); if (alvo === 1) { l.fila = [K('mestre', 'katana', 'elite', 'Guarda negro', 0, 0, 3, { tat: 3, nivel: 3 }), K('mestre', 'katana', 'elite', 'Guarda negra', 0, 0, 0, { tat: 3, nivel: 3, fem: true })]; for (const [i, v] of l.fila.entries()) { l.T.L.push(v); l.pts.push(CT().ponto(5, i ? 10 : -10, 4)); } }
    }
  };

  // alvo no alto ou longe demais para a espada: quem sabe magia ataca dali mesmo
  const deLonge = (n, dt) => { const q = n.f, d = N.distH(q.p, P), a = q.ia; if (!a?.nivel || n.calmo || q.est !== 'livre' || d > 45 || Math.abs(P.y - q.p.y) < 3.2 && d < 15) return; if ((n.tm2 = (n.tm2 ?? .8) - dt) > 0 || q.mana < 20 || !M.magiaIni.pode() || !ar.mundo.visada(q.p, P)) return; n.tm2 = rnd(1.8, 3.6); const L = ['brasa', 'leque', ...(a.nivel > 1 ? ['bola', 'bola'] : []), ...(a.nivel > 2 ? ['lanca', 'lanca', 'gelo'] : [])], k = L[(Math.random() * L.length) | 0], t = MARCIAL_IA.CUSTO[k][1]; if (ar.comando(q, { tipo: 'magia', dur: t + .2 }) !== false) M.magiaIni.lanca(n, f, k, t); };

  // ---------- invocar: põe inimigos na frente do jogador, em qualquer lugar
  const SUM = { npcs: [], nv: 3 }, UM = (k, i) => ({ n: TIPOS[k].L[i].nome, looks: [TIPOS[k].looks[i]], roupa: TIPOS[k].roupa, L: [TIPOS[k].L[i]] }), BANDO = (n, k) => ({ n, looks: TIPOS[k].looks, roupa: TIPOS[k].roupa, L: TIPOS[k].L });
  X.INV = [UM('bandidos', 1), UM('bandidos', 2), UM('emboscada', 0), UM('batalha', 0), UM('torre', 0), UM('caveira', 0), UM('bandidos', 0), UM('forte', 0), UM('colosso', 0), UM('cratera', 0), BANDO('Bando de bandidos', 'bandidos'), BANDO('Grupo de desertores', 'forte'), BANDO('Culto das cinzas', 'cratera'), { n: 'Cavaleiro da noite', looks: [3], roupa: 0x4a4258, L: [V('mestre', 'noite', 'elite', 'Cavaleiro da noite', { chefe: 1, dom: 2, vida: 220 })] }, { n: 'Guarda negra (três)', looks: [3, 0, 4], roupa: 0x5a5468, L: [V('soldado', 'katana', 'elite', 'Guarda negro', { dom: 1 }), V('confrontos', 'katana', 'elite', 'Guarda negra', { fem: true, dom: 1 }), V('mago', 'katana', 'runico', 'Feiticeira da noite', { fem: true, dom: 1 })] }];
  X.qual = 0; X.troca = () => { X.qual = (X.qual + 1) % X.INV.length; M.msg?.('Invocar: ' + X.INV[X.qual].n, 1); };
  X.invoca = (i = X.qual, vezes = 1) => {
    if (!G?.comecou || S0.morto > 0 || G.falando) return 0; const T = X.INV[i]; let c = 0;
    for (let v = 0; v < vezes; v++) for (const e of T.L) {
      if (S0.npcs.filter(n => n.f.est !== 'morto' && !n.f.povo).length >= 10) { M.msg?.('Limite de 10 inimigos', 1); return c; }
      let p = null; for (let t = 0; t < 30 && !p; t++) { const a = P.cy + rnd(-.55, .55) * (1 + t * .15), r = rnd(4.5, 7) + (t > 20 ? -2 : 0), x = P.x + Math.sin(a) * r, z = P.z + Math.cos(a) * r, y = PH.chao(x, z, P.y + 1.2); if (Math.abs(y - P.y) < 2.5 && !PH.solido(x, y + 1, z, 0) && !(G.zone === 'mundo' && J.T.wAt(x, z) > y + .5) && !SUM.npcs.some(n => Math.hypot(n.f.p.x - x, n.f.p.z - z) < 1)) p = { x, y, z }; }
      if (!p) { M.msg?.('Sem espaço aqui na frente', 1); return c; }
      const dom = Math.min(6, M.cfg.dominio + (e.dom || 0)), n = M.npc({ modo: e.modo === 'iniciante' ? 'soldado' : e.modo, arma: e.arma === 'punhos' ? 'katana' : e.arma, armadura: e.armadura === 'nenhuma' ? 'couro' : e.armadura === 'trapos' ? 'patrulha' : e.armadura, tat: T.L.length > 2 && !e.chefe ? 2 : 3, nivel: Math.min(6, 1 + dom + (e.modo === 'mago' ? 1 : 0)), curas: e.chefe ? 2 : 1, fibra: e.chefe ? 2.2 : 1.6, nome: e.nome, fem: e.fem, look: T.looks[T.L.indexOf(e)], roupa: T.roupa, dominio: dom, x: p.x, y: p.y, z: p.z, yaw: Math.atan2(P.x - p.x, P.z - p.z) }); forja(n, { ...e, vida: Math.round((e.vida || 130) * (T.L.length > 2 ? 1.15 : 1.5)) }, Math.min(5, dom), (e.chefe ? .74 : .64) * (T.L.length > 2 ? .72 : 1)); n.sum = 1; SUM.npcs.push(n); c++;
      J.EF.jato('labareda', 16, { x: p.x, y: p.y + .3, z: p.z }, { v: 2.5, up: 3, l: .6, s: .3, s2: .7, c: 0xff7030 });
    }
    if (c) { M.som?.('saca', P, .8); M.msg?.(T.n + ': ' + (c > 1 ? c + ' invocados' : 'invocado'), 1); } return c;
  };
  X.dispensa = () => { for (const n of [...SUM.npcs]) if (!n.morreu) n.fim(); SUM.npcs.length = 0; M.msg?.('Invocados removidos', 1); };

  X.passo = (dt) => {
    if (!G?.comecou) return; if (window.VIDA?.convidado) { if (at.length) X.recolhe(); return; } if (SUM.npcs.length) { SUM.npcs = SUM.npcs.filter(n => !n.morreu); for (const n of [...SUM.npcs]) if (N.distH(n.f.p, P) > 120) n.fim(); if (SUM.npcs.length) { vez(SUM, dt); for (const n of SUM.npcs) if (n.f.est !== 'morto') deLonge(n, dt); } } if (!pronto) monta(); const fora = G.zone !== 'mundo' || document.body.classList.contains('arena'); if (fora || !on()) { if (at.length) X.recolhe(); return; } sv.t += dt; if ((ts += dt) > 60) { ts = 0; if (Object.keys(sv.ok).length || sv.viu.length) salva(); }
    if ((tk -= dt) <= 0) { // quem está perto o bastante
      tk = .3; const nc = CT()?.W ? CT().onde(P.x, P.y, P.z) : -2; X.andar = nc; selos(); for (const l of [...at]) if (cs(l) ? (l.et - 1 !== nc && (l.et || dist(l) > 85 || nc >= 0) && (l.est !== 'luta' || l.longe > 5)) : dist(l) > CFG.some && !(l.est === 'luta')) desativa(l); moradores2();
      if (nc >= -1 && nc !== X.nc0) { const l = casa[nc + 1], b = casa.findIndex(x => !limpo(x)); if (l && b >= 0 && b < l.et) M.msg?.(l.T.trono ? 'O trono está vazio: vença os andares de baixo' : 'Andar selado: vença ' + casa[b].T.n + ' primeiro', 2); } X.nc0 = nc;
      const alto = P.y - J.T.hAt(P.x, P.z); let n = at.reduce((s, l) => s + vivos(l).length + (l.fila?.length || 0), 0); if (alto < 60) for (const l of L.filter(l => l.est === 'vazio' && !limpo(l) && (cs(l) ? (l.et ? nc === l.et - 1 : dist(l) < 75 && nc < 0) && (!l.et || limpo(casa[l.et - 1])) : dist(l) < CFG.nasce)).sort((a, b) => dist(a) - dist(b))) { if (n + (l.T.vivos || l.T.L.length) > CFG.max + 1) { const z = at.filter(x => x.est !== 'luta' && dist(x) > 55 && dist(x) > dist(l) + 20).sort((a, b) => dist(b) - dist(a))[0]; if (!z) break; n -= vivos(z).length + (z.fila?.length || 0); desativa(z); } ativa(l); n += l.fila.length; }
      for (const l of at) if (l.fila?.length) { nasce(l); break; } // um corpo por vez, para não engasgar
    }
    for (const l of [...at]) {
      const V = vivos(l), d = dist(l); if (!l.disse && d < (cs(l) && !l.et ? 40 : 48) && l.est !== 'limpo') { l.disse = 1; G.lugar(l.T.n, l.T.s); if (!sv.viu.includes(l.id)) { sv.viu.push(l.id); salva(); } }
      if (cs(l) && l.T.trono) rei(l, dt);
      if (l.est === 'limpo') { if (d > 90 || cs(l) && !V.length && !l.npcs.some(n => !n.morreu)) desativa(l); continue; } if (!V.length && l.npcs.length && !l.fila?.length) { venceu(l); continue; }
      if (l.est === 'calmo' || l.est === 'volta') { if (l.est === 'calmo' ? V.some(n => !n.calmo || ferido(n) || percebe(l, n)) : V.some(ferido)) alerta(l); else if (l.est === 'volta' && V.every(n => n.emCasa)) { l.est = 'calmo'; for (const n of V) { n.emCasa = 0; n.tv = 0; ar.cura(n.f, { vida: n.f.hpMax }); n.f.hp = n.f.hpMax; if (n.f.armas.mao) ar.comando(n.f, { tipo: 'saca' }); } } }
      if (l.est === 'luta') {
        l.tl += dt; for (const n of V) if (n.reage > 0) { if ((n.reage -= dt) <= 0) n.calmo = 0; } vez(l, dt); if ((l.ta = (l.ta || 0) - dt) <= 0) { l.ta = 2; J.GE.assusta?.(P.x, P.z, 24, 'luta'); }
        const perto = V.some(n => N.distH(n.f.p, P) < 14 && Math.abs(P.y - n.f.p.y) < 3.2), casa = V.length ? Math.min(...V.map(n => Math.hypot(n.f.p.x - l.x, n.f.p.z - l.z))) : 0; l.longe = perto && casa < CFG.coleira ? 0 : l.longe + dt * (casa > CFG.coleira ? 4 : 1);
        for (const n of V) { const q = n.f, dd = N.distH(q.p, P), alc = Math.abs(P.y - q.p.y) < 3.2 && dd < 16; if (ferido(n)) { n.rb = q.stats.recebido; if (!alc) { n.foge = rnd(3, 5); l.longe = Math.min(l.longe, 5); } } if (!alc && n.modo === 'mago' && !n.f.ia?.nivel && dd < 45 && q.est === 'livre' && !n.calmo && (n.tm2 = (n.tm2 ?? 1) - dt) <= 0 && q.mana > 20 && ar.mundo.visada(q.p, P)) { n.tm2 = rnd(2.6, 4.2); q.yawAlvo = q.yaw = Math.atan2(P.x - q.p.x, P.z - q.p.z); if (ar.comando(q, { tipo: 'magia', dur: .55 }) !== false) n.magia(f); } if (!alc) deLonge(n, dt); }
        if (l.longe > CFG.desiste || S0.morto > 0) sossega(l);
      }
    }
  };
  let tm = 0; const moradores2 = () => { if ((tm = (tm + 1) % 10) === 0) moradores(); };

  // onde o jogador volta depois de cair: o povoado visitado mais próximo
  X.volta = () => { if (G.zone !== 'mundo' || document.body.classList.contains('arena')) return null; const s = G.S?.seen || [], c = J.UI.LUG.filter(l => /^(capital|vila|aldeia|porto|palafita|castelo|gotico)$/.test(l.k) && (s.includes(l.id) || l.k === 'capital')).sort((a, b) => dist(a) - dist(b))[0]; if (!c) return null; const p = (G.pontos[c.id] || [])[0], x = c.k === 'capital' ? c.x + 9 : p ? p.x : c.x + Math.min(c.r, 60) * .5 + 6, z = c.k === 'capital' ? c.z + 12 : p ? p.z : c.z + Math.min(c.r, 60) * .5 + 6; return [...(G.aberto?.(x, z) || [x, z]), c.n]; };
  X.marcas = (MX) => on() ? M.ceu.marca(MX) + L.filter(l => sv.viu.includes(l.id) && (!cs(l) || !l.et)).map(l => `<i class="inim${limpo(l) ? ' ok' : ''}" style="left:${MX(l.x)}%;top:${MX(l.z)}%" title="${l.T.n}${limpo(l) ? ' (em paz)' : ''}"></i>`).join('') : '';
  X.bussola = (Xg, g, al) => { M.ceu.bussola(Xg, g, al); for (const l of at) if (l.est === 'luta') for (const n of vivos(l)) { const x = Xg((Math.atan2(n.f.p.x - P.x, -(n.f.p.z - P.z)) * 57.2958 + 360) % 360); if (x === null) continue; g.globalAlpha = al(x); g.fillStyle = '#e0402c'; g.beginPath(); g.arc(x, 33, 4, 0, 6.3); g.fill(); } };
  // reconstruir o mundo: prédios, terreno, plantas, queimadas, inimigos vencidos e o próprio corpo voltam ao começo
  X.reconstroi = () => { X.dispensa(); M.limpa(); for (const l of [...at]) desativa(l); J.restaura(true); X.zera(); M.restauraEu(); window.VIDA?.reinicia(); M.chama.limpa(); const p = { x: P.x, y: P.y + .1, z: P.z }; J.A.toca('restaura', { v: 1, eco: .4 }); for (const [r, t] of [[60, 2.2], [28, 1.4]]) J.EF.onda(new MOTOR.THREE.Vector3(p.x, p.y, p.z), r, t, 0, 0xffc768); M.chama.aura(p, 30, 2.4, 0xffd060); G.lugar?.('Mundo reconstruído', 'Tudo voltou ao lugar'); };
  X.zera = () => { X.recolhe(); M.ceu.zera(); sv = { t: sv.t, ok: {}, viu: sv.viu }; salva(); for (const l of casa) { l.T.L = CAST[l.et].L.slice(); l.pts.length = l.T.L.length; } selos(); };
  X.salvo = () => sv;
})();
