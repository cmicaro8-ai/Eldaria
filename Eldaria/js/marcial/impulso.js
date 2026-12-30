// ELDÁRIA · combate marcial · IMPULSO CARREGADO (tecla E segurada): carga, estouro da barreira do som e corrida até o ponto ou até o inimigo da mira. Arranca lascas do chão na medida da força, mas não derruba o cenário
(function () {
  const M = window.MAR, N = MARCIAL_NUCLEO, D = MARCIAL_DADOS, lim = N.lim, rn = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), I = M.imp = { fase: '', t: 0, pot: 0 };
  let J, T, P, G, PH, PO, EF, A, X, S0, f, ar, C, el, v; const CHEIO = 5, TOQUE = .2, PISA = [.5, 1.2, 2, 3, 4, 5];
  const V = (x, y, z) => new T.Vector3(x, y, z), fora = () => G.zone === 'mundo', som = (n, k, r, o) => A.toca(n, { v: k, r, prio: 4, eco: .08, ...o });
  I.alcance = (p) => 14 + 146 * p; I.veloc = (p) => 45 + 555 * Math.pow(p, 1.35);

  // ---------- som: gravações do banco (ferramentas/audio/r18.py), no mesmo estilo das magias e dos impactos
  let mot = null, motT = 0; const cala = (dt = .05) => { if (!mot) return; mot.para?.(dt); mot = null; A.camada('carga', 0); };
  const liga = () => { mot = som('imp_carga', 1, 1) || { para() {} }; motT = A.relogio(); };
  const gira = (p) => { if (p >= 1 || A.relogio() - motT > 4.9) A.camada('carga', .9, 1.25); }; // carga cheia e ainda segurando: a energia fica no ar
  // toque curto: some com um estalo. Com força: estalo duplo da barreira do som, pancada funda e trovão que rola
  const estoura = (p) => { som('imp_some', p > .12 ? .8 : 1, 1.08 - .16 * p); som('imp_voo', .7 + .3 * p, 1.12 - .22 * p, { at: .03 }); if (p > .12) som(p > .5 ? 'imp_boom2' : 'imp_boom1', p > .5 ? .8 + .2 * p : .65 + .7 * p, p > .5 ? 1.1 - .1 * p : 1.12 - .3 * p, { prio: 5 }); };

  // ---------- quem a mira pega: o travado, ou o inimigo mais perto do centro da tela que esteja à vista e ao alcance
  const vivo = (q) => q && (q.a ? !q.a.morto : q.est !== 'morto') && !(q.a ? 0 : /executa/.test(q.est)), pos = (q) => q.a ? q.a.p : q.p, altQ = (q) => q.a ? Math.min(q.a.h * .6, 1.6) : 1.1, raioQ = (q) => q.a ? q.a.r : .32;
  const presa = (alc) => {
    const cam = J.cam(), L = ar.hostis(f).filter(vivo); cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); const w = V(0, 0, 0), o = V(P.x, P.y + 1.2, P.z); for (const a of G.alvos) if (!a.mar && !a.morto && !a.amigo) L.push({ a, id: a }); let m = null, mv = 1e9;
    for (const q of L) { const p = pos(q), dx = p.x - P.x, dz = p.z - P.z, dh = Math.hypot(dx, dz), d = Math.hypot(dh, p.y - P.y), trav = S0.alvo && (q.id === S0.alvo || q.a?.fera?.q.id === S0.alvo); if (d > alc + 1) continue; let v0; if (trav) v0 = -9; else { w.set(p.x, p.y + altQ(q), p.z).project(cam); const fr = Math.abs(N.difA(P.cy, Math.atan2(dx, dz))), perto = d < 7 && fr < .8 && P.cp > -.5; if (!perto && (w.z > 1 || Math.abs(w.x) > .3 || Math.abs(w.y) > .55)) continue; v0 = Math.hypot(w.x, w.y * .6) + d / alc * .25; if (perto) v0 = Math.min(v0, fr * .5); } if (v0 >= mv) continue;
      if (!trav && d > 2.5) { const u = V(dx, p.y + altQ(q) - o.y, dz), l = u.length(); u.divideScalar(l); if (PO.percorre(o, u, l - .6, .05, { passo: .6, ini: .4, semAlvo: 1, semAgua: 1, semCorpo: 1, semArv: 1 })) continue; } mv = v0; m = q; }
    return m;
  };

  // ---------- para onde vai: o ponto no centro da tela. No chão, olhando para a frente, corre rente ao terreno
  const mira = (p) => {
    const cam = J.cam(), d = cam.getWorldDirection(V(0, 0, 0)), o = cam.position.clone(), m = V(P.x, P.y + 1, P.z), alc = I.alcance(p), ini = m.clone().sub(o).dot(d) + 1.2, chao = P.gr && P.est === 'chao', L = Math.hypot(d.x, d.z) || 1e-3;
    const q = p > 0 || I.solo === false ? presa(alc) : null; if (q) { const a = pos(q), w = V(a.x - P.x, a.y - P.y, a.z - P.z), h = Math.hypot(w.x, w.z), hq = PH.chao(a.x, a.z, a.y + .6), solo = chao && a.y - hq < 1.2 && Math.abs(w.y) < Math.max(1.2, h * .8); if (solo && h > .05) return { dir: V(w.x / h, 0, w.z / h), dist: h, modo: 'solo', q, p: V(a.x, a.y + altQ(q), a.z) }; const l = w.length() || 1; return { dir: w.divideScalar(l), dist: l, modo: 'ar', q, p: V(a.x, a.y + altQ(q), a.z) }; }
    let h = PO.percorre(o, d, alc + ini, .1, { passo: .7, ini: Math.max(.5, ini), semAgua: 1, semCorpo: 1 }); if (h?.tipo === 'terra' && d.y > 0) h = null; // dentro de uma cratera, a borda não segura o salto
    if (chao && d.y < .1 && (d.y > -.3 || !h)) { const dir = V(d.x / L, 0, d.z / L), x = P.x + dir.x * alc, z = P.z + dir.z * alc; return { dir, dist: alc, modo: 'solo', p: V(x, PH.chao(x, z, J.T.hAt(x, z) + 1), z) }; }
    const a = h ? h.p.clone() : o.clone().addScaledVector(d, ini + alc); if (chao && h && d.y < 0) { const w = V(a.x - P.x, 0, a.z - P.z), l = w.length(); return l < 2.6 ? { dir: V(0, -1, 0), dist: 0, modo: 'pisa', p: V(P.x, P.y, P.z) } : { dir: w.divideScalar(l), dist: Math.min(alc, l), modo: 'solo', p: a }; }
    const w = a.clone().sub(m), l = w.length() || 1; w.divideScalar(l); const dist = Math.min(alc, l); return { dir: w, dist, modo: 'ar', p: m.clone().addScaledVector(w, dist) };
  };
  I.mira = mira;

  // ---------- entrada
  const podeIr = () => ar.pode(f, 'avanco') && f.rec.avanco <= 0 && f.vigor >= 6 && N.efeitos(f).avanca && /^(chao|ar|voo)$/.test(P.est) && !P.seg && S0.morto <= 0;
  const comeca = () => { if (PO.M.cur) PO.cancela('forca'); if (f.defende) ar.comando(f, { tipo: 'defesaFim' }); f.segura = false; f.fila = null; f.combo = 0; ar.muda(f, 'impulso'); f.fase = 'carga'; f.potI = 0; I.fase = 'carga'; I.t = 0; I.pot = 0; I.n = 0; I.y = P.y; I.solo = P.gr && P.est === 'chao'; I.voava = P.est === 'voo'; I.quer = 0; I.alvo = null; I.tm = 0; };
  I.desce = () => { I.aperta = 1; if (podeIr()) { comeca(); return true; } I.quer = ar.t + .35; if (f.rec.avanco > 0) M.piscaTec?.(4); return true; };
  const para = (est = 'livre') => { if (f.est === 'impulso') ar.muda(f, est); I.fase = ''; I.pot = f.potI = 0; C.afunda = 0; f.noArI = false; cala(.12); };
  I.cancela = () => { if (I.fase === 'carga') para(); I.aperta = 0; I.quer = 0; };
  I.sobe = (dirMov) => {
    I.aperta = 0; I.quer = 0; if (I.fase !== 'carga') return; const cam = J.cam(), d = cam.getWorldDirection(V(0, 0, 0)), t = I.t;
    // toque curto no chão: o avanço em zigue-zague de sempre, até o inimigo ou 14 m para onde você anda
    if (t < TOQUE && I.solo && d.y < .3 && d.y > -.8) { para(); const inim = ar.alvoAvanco(f, dirMov ?? P.cy); f.yaw = P.cy; ar.comando(f, { tipo: 'avanco', dir: inim ? Math.atan2(inim.p.x - f.p.x, inim.p.z - f.p.z) : P.cy, livre: inim ? undefined : dirMov ?? P.cy }); return; }
    dispara(t < TOQUE ? 0 : lim(t / CHEIO));
  };

  // ---------- disparo
  const rastro = []; let ultN = 0;
  const dispara = (p) => {
    const m = mira(p), vel = I.veloc(p); cala(.03); f.fase = 'corre'; f.t = 0; f.potI = p; I.fase = 'corre'; I.pot = p; I.m = m; I.q = m.q || null; I.falta = m.q ? I.alcance(p) + 6 : m.dist; I.andou = 0; I.v = vel; I.dn = 0; I.som = 0; I.ja = new Set(); I.gy = 0; I.dir = m.dir; I.furou = 0; f.dirI = m.dir; f.rumo = 0; f.dir = { x: m.dir.x, z: m.dir.z }; f.noArI = m.modo === 'ar'; f.rec.avanco = D.REGRAS.avanco.rec; f.vigor = Math.max(0, f.vigor - 10 - 18 * p); f.tVigor = .8; f.defende = false; ultN = ar.t;
    if (Math.hypot(m.dir.x, m.dir.z) > .05) f.yaw = Math.atan2(m.dir.x, m.dir.z); C.afunda = 0; if (m.modo !== 'solo') { P.gr = false; if (P.est === 'chao' && m.modo === 'ar') P.est = 'ar'; }
    const q = V(P.x, P.y, P.z), dur = m.dist / vel; estoura(p); A.acao(p > .45 ? 'grande' : 'forca');
    X.arranque(q, m.dir, 3 + 5 * p, true); X.vulto(f, C); X.fita(f); ar.emite('impulso', { f, pot: p, dir: { x: m.dir.x, y: m.dir.y, z: m.dir.z } }); X.abre(34 + 34 * p, .3 + dur); X.soco(-6 * p, rn(-.04, .04), .5 + dur); EF.treme(.08 + .34 * p, q); G.impulso = dur + .25;
    if (I.solo) { poeira(q, p, 1); lascas(q, p, Math.round(3 + 15 * p), { x: -m.dir.x, z: -m.dir.z }); if (p > .12) { pisada(q, p); som('quebra_pedra', .15 + .55 * p, 1.25 - .45 * p); } } if (p > .12) { cone(q, m.dir, p, 0); G.abalo?.cupula(q, 4 + 12 * p, .5, 0xf4f8ff); G.abalo?.empurra?.(q.x, q.z, .3 + .8 * p, 14 + 46 * p); } if (m.modo === 'pisa') chega('pisa');
  };
  // cone de vapor: anel que nasce em volta do corpo e abre para trás quando ele passa do som
  const cone = (q, d, p, at) => { const lx = -d.z || 0, lz = d.x || 0, h = Math.hypot(lx, lz) || 1, u = V(lx / h, 0, lz / h), w = V(0, 0, 0).crossVectors(u, d).normalize(), c = V(q.x + d.x * at, q.y + 1.05 + d.y * at, q.z + d.z * at), n = Math.round(16 + 30 * p); if (h < .05) { u.set(1, 0, 0); w.set(0, 0, 1); }
    for (let i = 0; i < n; i++) { const a = i / n * 6.283, x = u.x * Math.cos(a) + w.x * Math.sin(a), y = u.y * Math.cos(a) + w.y * Math.sin(a), z = u.z * Math.cos(a) + w.z * Math.sin(a), r = .5 + .4 * p, k = 5 + 9 * p; if (c.y + y * r < q.y - .4) continue; EF.part('vapor', { x: c.x + x * r, y: c.y + y * r, z: c.z + z * r, vx: x * k - d.x * k * .35, vy: y * k - d.y * k * .35, vz: z * k - d.z * k * .35, dr: 3.2, l: rn(.4, .75), s: .22 + .2 * p, s2: .9 + 1.3 * p, c: 0xf6faff }); }
    X.fig('onda', c, { l: .32, s: .5, s2: 3 + 6 * p, c: 0xffffff }); X.fig('onda', c, { at: .07, l: .42, s: .4, s2: 4.4 + 8 * p, c: 0xdfeeff }); X.fig('vento', c, { l: .34, s: 1, s2: 3.4 + 4 * p, c: 0xffffff }); };
  // poeira levantada do lugar, sem mexer no chão: anel que corre rente e coluna que sobe
  const poeira = (q, p, k = 1, rente = 0) => {
    if (fora()) { const h = J.T.hAt(q.x, q.z), wa = J.T.wAt(q.x, q.z); if (wa > h + .3) { if (q.y - wa < 3) EF.jato('vapor', 14 + 30 * p, V(q.x, wa, q.z), { v: 4 + 6 * p, up: 5 + 8 * p, g: 10, l: 1.2, s: .4, s2: 1.6, c: 0xe6eef2 }); return; } }
    const cor = corDe(q), R = .6 + 1.2 * p, n = Math.round((10 + 26 * p) * k); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rn(.2), v0 = rn(4, 6 + 11 * p); EF.part('po', { x: q.x + Math.cos(a) * R, y: q.y + .25, z: q.z + Math.sin(a) * R, vx: Math.cos(a) * v0, vy: rn(.3, 1.4), vz: Math.sin(a) * v0, dr: 1.9, g: .1, l: rn(1.3, 2.2 + p), s: .4 + .4 * p, s2: 1.7 + 2.6 * p, c: cor }); }
    if (!rente) EF.jato('po', (6 + 18 * p) * k, V(q.x, q.y + .3 + R * .4, q.z), { v: 2 + 3 * p, up: 2.5 + 5 * p, dr: 1.6, g: .5, l: 2 + 1.4 * p, s: .5 + .5 * p, s2: 2 + 2.8 * p, c: cor, j: R * .4 }); X.fig('onda', { x: q.x, y: q.y + .1, z: q.z }, { l: .5, s: .5, s2: 3 + 7 * p, chao: 1, c: 0xfff0d8 });
  };
  // lascas do chão: torrões e pedras de verdade (caem, quicam e rolam), em número e tamanho conforme a força. dir = para onde a maior parte vai
  const lascas = (q, p, n, dir, k = 1) => {
    if (fora()) { const h = J.T.hAt(q.x, q.z); if (J.T.wAt(q.x, q.z) > h + .25 && q.y < h + 3) return; } const cor = fora() && Math.abs(q.y - J.T.hAt(q.x, q.z)) < 1.2 ? G.abalo.chaoDe(q.x, q.z) : 0x8c857c;
    for (let i = 0; i < n; i++) { const a = rn(6.283), v0 = (1.2 + 5.5 * p) * k * rn(.35, 1.1), gr = Math.random() < .22 + .3 * p, s = gr ? rn(.07, .1 + .2 * p) : rn(.025, .045 + .06 * p), up = (2.2 + 7.5 * p) * k * rn(.45, 1.1) * (gr ? .85 : 1.1);
      const o = G.abalo.bloco({ p: V(q.x + Math.cos(a) * .35, q.y + .08, q.z + Math.sin(a) * .35), v: V(Math.cos(a) * v0 + (dir?.x || 0) * v0 * 1.3, up, Math.sin(a) * v0 + (dir?.z || 0) * v0 * 1.3), s: V(s * rn(.8, 1.5), s * rn(.5, .9), s * rn(.8, 1.4)), t: rn(5, 9) + 5 * p, c: cor, fere: gr && p > .35 }); if (!o) return;
      if (gr) EF.part('po', { x: o.p.x, y: o.p.y, z: o.p.z, vx: o.v.x * .5, vy: o.v.y * .5, vz: o.v.z * .5, dr: 1.6, g: .5, l: rn(.7, 1.2), s: s * 1.4, s2: s * 6, c: corDe(q) }); }
  };
  // marca da pisada: rachas curtas e, com força alta, placas pequenas levantadas na borda
  const pisada = (q, p) => {
    if (!fora() || Math.abs(q.y - J.T.hAt(q.x, q.z)) > .6 || J.T.wAt(q.x, q.z) > q.y) return; G.abalo.racha(V(q.x, q.y, q.z), 1 + 2.6 * p, .15 * p, 10 + 8 * p); if (p < .4) return;
    const n = Math.round(3 + 6 * p), r = .7 + 1.1 * p, cor = G.abalo.chaoDe(q.x, q.z), T0 = MOTOR.THREE; for (let i = 0; i < n; i++) { const a = (i + rn(.7)) / n * 6.283, x = q.x + Math.cos(a) * r, z = q.z + Math.sin(a) * r, s = rn(.14, .2 + .2 * p); G.abalo.bloco({ laje: 1, p: V(x, J.T.hAt(x, z) - s * .2, z), v: V(0, 0, 0), s: V(s * 1.2, s * .35, s * rn(.9, 1.4)), q: new T0.Quaternion().setFromEuler(new T0.Euler(-rn(.4, .95), Math.PI / 2 - a, rn(-.2, .2), 'YXZ')), w: V(0, 0, 0), t: rn(10, 16), c: cor }); }
  };
  const corDe = (q) => { if (!fora() || Math.abs(q.y - J.T.hAt(q.x, q.z)) >= 1.2) return 0xb4aca4; const c = G.abalo.chaoDe(q.x, q.z), m = (s) => Math.round(((c >> s & 255) * .5 + (0xa08a7e >> s & 255) * .5)) << s; return m(16) | m(8) | m(0); }; // poeira seca é mais clara que o chão
  // nó do rastro: duas paredes de poeira que sobem dos lados de quem passou, demoram a baixar, e um fio de luz no meio
  const no = (e) => {
    const p = e.p, lx = -e.dz, lz = e.dx, c = { x: e.x, y: e.y, z: e.z }; for (const y of [.35, 1, 1.6]) if (Math.random() < .5 + .5 * p) X.fig('risco', { x: e.x + lx * rn(-.3, .3), y: e.y + y, z: e.z + lz * rn(-.3, .3) }, { l: rn(.35, .6 + .7 * p), s: .6 + .4 * p, e: 2.2, fr: .1, c: y > .5 && y < 1.5 ? 0 : 0xffffff, dr: 1 });
    if (e.alto) { EF.part('vapor', { ...c, y: e.y + rn(.3, 1.5), vx: rn(-1, 1), vy: rn(-.5, .8), vz: rn(-1, 1), dr: 1, l: rn(.7, 1.3), s: .3 + .3 * p, s2: 1 + 1.4 * p, c: 0xeef4fa }); return; }
    if (e.ag) { for (const s of [-1, 1]) for (let i = 0; i < 2 + 3 * p; i++) EF.part('vapor', { ...c, vx: lx * s * rn(2, 5 + 6 * p), vy: rn(3, 6 + 9 * p), vz: lz * s * rn(2, 5 + 6 * p), g: 11, l: rn(.7, 1.3), s: .3, s2: 1.1 + p, c: 0xe6eef2 }); return; }
    for (const s of [-1, 1]) for (let i = 0, n = 2 + 2.4 * p; i < n; i++) { const alt = i / n; EF.part('po', { x: e.x + lx * s * rn(.3, .9), y: e.y + .2 + alt * .6, z: e.z + lz * s * rn(.3, .9), vx: lx * s * rn(1, 2.6 + 4.5 * p) + e.dx * rn(2 + 4 * p), vy: rn(1, 2.4 + 5.5 * p) * (.5 + alt), vz: lz * s * rn(1, 2.6 + 4.5 * p) + e.dz * rn(2 + 4 * p), dr: 1.7, g: .22, l: rn(2.4, 3.6 + 2 * p), s: .35 + .5 * p, s2: 1.5 + 2.8 * p, c: e.cor }); }
    if (Math.random() < .35 + .65 * p) lascas(e, p * .8, 1 + Math.round(2.2 * p), { x: e.dx * .5, z: e.dz * .5 }, .8);
    if (e.i % 7 === 3) { EF.treme(.02 + .06 * p, e); A.toca('rajada', { pos: c, R: 80, v: .25 + .35 * p, r: rn(.6, .8), prio: 2, at: 0 }); }
  };
  const solta = (x, y, z) => { const mun = fora(), h = mun ? J.T.hAt(x, z) : -1e9, w = mun ? J.T.wAt(x, z) : -1e9, ch = PH.chao(x, z, y + .6), ag = w > h + .25 && w >= ch - .1, base = ag ? w : ch; ultN = Math.max(ar.t + .02, ultN + 2.6 / 420); if (I.q && Math.hypot(pos(I.q).x - x, pos(I.q).z - z) < 5) return; rastro.push({ x, y: y - base > 2.6 ? y : base, z, dx: I.dir.x, dz: I.dir.z, p: I.pot, i: I.dn++, t: ultN, ag, alto: y - base > 2.6, cor: corDe({ x, y: base, z }) }); };

  // ---------- fim do trajeto
  const chega = (por) => {
    I.por = por; const p = I.pot, q = V(P.x, P.y, P.z), hG = PH.chao(P.x, P.z, P.y + .6), noChao = P.y - hG < 1.3; I.fase = 'fim'; f.fase = 'fim'; f.t = 0; f.noArI = false;
    if (noChao) { P.y = hG; P.gr = true; P.est = 'chao'; P.vy = 0; } else if (I.voava) { P.est = 'voo'; P.gr = false; P.vx = I.dir.x * 16; P.vy = I.dir.y * 16; P.vz = I.dir.z * 16; } else { P.est = 'ar'; P.gr = false; P.dAr = 0; P.vx = I.dir.x * 7; P.vz = I.dir.z * 7; P.vy = Math.max(-6, I.dir.y * 9); }
    f.dash = 0; const bate = por === 'parede' || por === 'pisa' || por === 'chao', k = Math.min(1, p + (bate ? .12 : 0)); X.soco(4 + 9 * k, rn(-.05, .05), .2); EF.treme(.05 + .28 * k * (bate ? 1.2 : .7), q); X.fig('onda', { x: q.x, y: q.y + 1, z: q.z }, { l: .4, s: 1, s2: 3 + 6 * k, c: 0xfff2dc });
    if (noChao) { lascas(V(q.x, hG, q.z), k, Math.round(2 + (bate ? 13 : 8) * k), { x: I.dir.x * .8, z: I.dir.z * .8 }); if (k > .25) { pisada(V(q.x, hG, q.z), k * .8); som('quebra_pedra', .12 + .4 * k, 1.15 - .3 * k); } } if (noChao || bate) { poeira(noChao ? V(q.x, hG, q.z) : q, k, bate ? 1.2 : .9); som('pouso_forte', .7 + .5 * k, 1 - .25 * k); if (k > .2) { som('airburst', .3 + .5 * k, .8); if (fora()) G.abalo?.empurra?.(q.x, q.z, .2 + .6 * k, 10 + 34 * k); } } else som('imp_voo', .4 + .3 * p, .8);
  };
  // ---------- golpe na chegada: para na frente do inimigo, a lâmina atravessa e ele voa
  const golpe = (q) => {
    const a = pos(q), dx = a.x - P.x, dz = a.z - P.z, h = Math.hypot(dx, dz); if (h > .05) { f.yaw = Math.atan2(dx, dz); I.dir = V(dx / h, 0, dz / h); f.dirI = I.dir; f.dir = { x: I.dir.x, z: I.dir.z }; } const hG = PH.chao(P.x, P.z, P.y + .6); if (P.y - hG < 1.3) { P.y = hG; P.gr = true; P.est = 'chao'; P.vy = 0; } else { P.est = I.voava ? 'voo' : 'ar'; P.gr = false; P.vx = P.vy = P.vz = 0; }
    I.por = 'golpe'; I.q = q; I.bateu = 0; I.fase = 'golpe'; f.fase = 'golpe'; f.t = 0; f.noArI = false; f.g = 'kVitoria'; f.inc = 0; f.uG = .15; f.dash = 0; ar.emite('impulsoFim', { f, pot: I.pot, g: 'kVitoria' }); X.soco(9 + 6 * I.pot, rn(-.06, .06), .25); som('kgume', 1, 1.1 - .2 * I.pot);
    if (f.armas.mao) for (let i = 0; i < 2; i++) X.arco({ x: P.x, y: P.y + 1.15, z: P.z }, f.yaw, -.35 + i * .2, -2.4, 2, 2.1 + .5 * i, { pal: 'negro', at: .02 + i * .03, var: .09, d: .32, larg: .5 + .5 * I.pot, abre: .3 }); if (P.gr) poeira(V(P.x - I.dir.x * .6, P.y, P.z - I.dir.z * .6), I.pot * .5, .5, 1);
  };
  const acerta = () => {
    const q = I.q, p = I.pot, a = pos(q), c = V(a.x, a.y + altQ(q), a.z); I.bateu = 1; S0.hs = Math.max(S0.hs || 0, .07 + .07 * p); EF.treme(.12 + .3 * p, c); X.fig('onda', c, { l: .34, s: .5, s2: 3 + 6 * p, c: 0xffffff }); som('imp_golpe', .8 + .25 * p, 1.08 - .16 * p, { prio: 5 }); if (p > .4) { G.abalo?.cupula(c, 4 + 8 * p, .45, 0xffe6c4); A.pressao(c, .8 + 2 * p); }
    if (q.a) { ar.emite('acertaSimples', { f, a: { a: q.a, p: a, r: q.a.r, h: q.a.h }, dano: Math.round(20 + 110 * p), ponto: { x: a.x, y: c.y, z: a.z }, g: 'kVitoria', forte: true }); return; }
    if (P.gr) lascas(V(a.x, P.y, a.z), p, Math.round(2 + 9 * p), { x: I.dir.x, z: I.dir.z }); const r = ar.atropela(f, q, p, I.dir); f.g = 'kVitoria'; if (r === 'parou') { I.fase = ''; ar.muda(f, 'aparado'); f.choque = 1; f.durAt = .35; }
  };
  const bate = (dt) => { P.vx = P.vy = P.vz = 0; f.uG = Math.min(.66, .15 + f.t * 1.25); if (!I.bateu && f.t > .055) { vivo(I.q) ? acerta() : I.bateu = 1; if (!I.fase) return; } if (f.t > .36) { f.g = null; para(); } };
  const corre = (dt) => {
    P.vx = P.vy = P.vz = 0; const p = I.pot, m = I.m; let ds = Math.min(I.v * dt * (f.t < .03 ? .6 : 1), Math.max(0, I.falta)); const n = Math.max(1, Math.ceil(ds / .4)), s = ds / n, foraA = ar.hostis(f); if (I.q && !vivo(I.q)) { I.q = null; I.falta = Math.min(I.falta, 4); }
    for (let i = 0; i < n; i++) {
      const solo = m.modo === 'solo'; let passo = s;
      if (I.q) { // persegue: a direção é refeita a cada palmo, porque o inimigo também anda
        const a = pos(I.q), w = V(a.x - P.x, solo ? 0 : a.y - P.y, a.z - P.z), l = w.length(), perto = 1.3 + raioQ(I.q); if (Math.hypot(a.x - P.x, a.z - P.z) <= perto + .06 && Math.abs(a.y - P.y) < 2.2) return golpe(I.q); if (l > .05) { I.dir = w.divideScalar(l); f.dirI = I.dir; if (Math.hypot(I.dir.x, I.dir.z) > .05) { f.yaw = Math.atan2(I.dir.x, I.dir.z); f.dir = { x: I.dir.x, z: I.dir.z }; } } passo = Math.min(s, Math.max(.05, l - perto)); }
      const o = { x: P.x + I.dir.x * passo, y: P.y + I.dir.y * passo, z: P.z + I.dir.z * passo }; if (Math.abs(o.x) > 2440 && G.zone === 'mundo' || Math.abs(o.z) > 2440) return chega('fim');
      if (solo) { let h = PH.chao(o.x, o.z, P.y + .9); const w = fora() ? J.T.wAt(o.x, o.z) : -1e9; if (w > h) h = w; if (h - P.y > Math.max(1.3, s * 3)) return chega('parede'); o.y = Math.max(h, P.y - s * .45); } else { const h = PH.chao(o.x, o.z, P.y + .5); if (o.y < h) { if (I.q || I.dir.y > -.35 && h - P.y < Math.max(1.3, s * 3)) o.y = h; /* raspa na encosta e segue */ else { P.x = o.x; P.z = o.z; P.y = Math.min(h, P.y + 1); return chega('chao'); } } if (I.dir.y > .05 && PH.solido(o.x, o.y + 1.85, o.z, 0)) return chega('parede'); }
      const r = { x: o.x, y: o.y, z: o.z }; if (PH.resolve(r, .32, 1.6, p < .2) && Math.hypot(r.x - o.x, r.z - o.z) > .02) { const fr = (r.x - o.x) * I.dir.x + (r.z - o.z) * I.dir.z; if (fr > -s * .55 && Math.hypot(r.x - o.x, r.z - o.z) < .5) { o.x = r.x; o.z = r.z; } else { if (fr < 0) { P.x = r.x; P.z = r.z; } return chega('parede'); } }
      for (const b of J.BA.barreiras) if (b.ativa && b.time === 'b' && b.segura(P, o, .34)) { if (p < .25) return chega('parede'); b.recebe(1e6, { p: V(o.x, o.y + 1.1, o.z), d: I.dir, elem: 'fisico', grau: 0, lamina: 1 }); }
      P.x = o.x; P.y = o.y; P.z = o.z; I.andou += passo; I.falta -= passo;
      // ninguém é atravessado: o primeiro inimigo no caminho vira o alvo do golpe
      if (!I.q) { for (const q of foraA) if (vivo(q) && Math.hypot(q.p.x - P.x, q.p.z - P.z) < 1.7 + .5 * p && Math.abs(q.p.y - P.y) < 2.2) return golpe(q); for (const a of G.alvos) if (!a.mar && !a.morto && !a.amigo && Math.hypot(a.p.x - P.x, a.p.z - P.z) < a.r + 1.6 && a.p.y < P.y + 2.2 && a.p.y + a.h > P.y) return golpe({ a, id: a }); }
      if ((I.som += passo) >= 2.6) { I.som = 0; solta(P.x, P.y, P.z); }
      if (p > .12 && !I.furou && I.andou > 5) { I.furou = 1; cone(P, I.dir, p, 0); }
      if (p > .2 && Math.floor(I.andou / 22) !== I.gy) { I.gy = Math.floor(I.andou / 22); X.fig('onda', { x: P.x, y: P.y + 1.1, z: P.z }, { l: .5, s: 1, s2: 3 + 6 * p, c: 0xffffff }); X.fig('vento', { x: P.x, y: P.y + 1.1, z: P.z }, { l: .4, s: 1.2, s2: 3 + 4 * p, c: 0xe8f2ff }); }
    }
    if (m.modo === 'solo') { P.est = 'chao'; P.gr = true; } else { P.est = 'ar'; P.gr = false; } G.impulso = Math.max(G.impulso || 0, .2); for (let i = 0; i < 3; i++) X.risco({ x: P.x + rn(-1.2, 1.2), y: P.y + rn(.2, 2), z: P.z + rn(-1.2, 1.2) }, I.dir, { l: .16, s: .7 + .8 * p, e: 1.8, c: i ? 0xffffff : 0xffb060 });
    if (I.falta <= .01) chega('fim');
  };

  // ---------- carga
  const carrega = (dt) => {
    I.t += dt; const p = I.pot = f.potI = lim(I.t / CHEIO), g = I.t > TOQUE; f.t = 0; f.yaw = P.cy; f.tVigor = Math.max(f.tVigor, .1); P.vx = P.vz = P.vy = 0; if (!I.solo) { P.y = I.y; P.gr = false; } if (!g) return; if (!mot) liga(); gira(p); const q = V(P.x, P.y, P.z); X.abre(-13 * p, .1); G.tremor = Math.max(G.tremor || 0, .008 + .05 * p * p);
    C.afunda = I.solo ? .06 * Math.min(1, I.t / 3.2) : 0;
    if (I.t >= PISA[I.n]) { I.n++; const k = I.n / PISA.length; som('imp_pulso', .55 + .4 * k, .85 + .3 * k); if (k === 1) som('carga_max', 1, .9); EF.treme(.05 + .14 * k, q); X.fig('vento', { x: q.x, y: q.y + .8, z: q.z }, { l: .4, s: .6, s2: 2 + 3 * k, c: 0xffffff }); X.fig('onda', { x: q.x, y: q.y + .1, z: q.z }, { l: .45, s: .5, s2: 2 + 5 * k, chao: 1, c: 0xe8eef6 }); if (I.solo) poeira(q, k * .45, .7); }
    if (Math.random() < dt * (24 + 80 * p)) { const a = rn(6.28), r = rn(1, 2.4 + 2 * p); EF.part('po', { x: q.x + Math.cos(a) * r, y: q.y + .1, z: q.z + Math.sin(a) * r, vx: -Math.sin(a) * (2 + 5 * p), vy: rn(.4, 1.4 + 2 * p), vz: Math.cos(a) * (2 + 5 * p), dr: 1.4, l: rn(.6, 1.1), s: .15, s2: .7 + p, c: fora() ? G.abalo.chaoDe(q.x, q.z) : 0x9a9088 }); }
    if (I.solo && p > .1 && Math.random() < dt * (1 + 9 * p)) { const a = rn(6.283), r = rn(.6, 1.2 + 1.6 * p); lascas(V(q.x + Math.cos(a) * r, q.y, q.z + Math.sin(a) * r), .12 + .35 * p, 1, null, .7); }
    if (Math.random() < dt * (6 + 26 * p)) X.fig('lingua', { x: q.x + rn(-.3, .3), y: q.y + .15, z: q.z + rn(-.3, .3) }, { vx: rn(-1, 1), vy: rn(.6, 1.6 + 2 * p), vz: rn(-1, 1), l: .5, s: .2, s2: .36 + .4 * p, r: rn(-.3, .3), c: 0 }); if (Math.random() < dt * 9 * (1 + p)) X.fig('risco', { x: q.x + rn(-.7, .7), y: q.y + rn(.1, 1.2), z: q.z + rn(-.7, .7) }, { vy: rn(3, 6 + 5 * p), l: .3, s: .3 + .5 * p, e: 2, c: p > .6 ? 0xffffff : 0xcfd8e4 }).dy = 1;
  };

  // ---------- laço
  I.passo = (dt) => {
    for (let i = 0, n = 0; i < rastro.length && n < 26;) { const e = rastro[i]; if (e.t > ar.t) { i++; continue; } no(e); rastro.splice(i, 1); n++; }
    if (I.quer && !I.fase) { if (!I.aperta || ar.t > I.quer && f.rec.avanco > .6) I.quer = 0; else if (podeIr()) comeca(); }
    if (!I.fase) return; if (f.est !== 'impulso') { I.fase = ''; C.afunda = 0; f.noArI = false; f.potI = 0; cala(.1); return; }
    if (I.fase === 'carga') { if (P.est !== 'chao' && P.est !== 'ar' && P.est !== 'voo') return para(); carrega(dt); } else if (I.fase === 'corre') corre(dt); else if (I.fase === 'golpe') bate(dt); else if (I.fase === 'fim' && f.t > .24) para();
  };
  I.zera = () => { rastro.length = 0; if (I.fase) para(); };
  // medidor e lugar de chegada
  let tk = 0; I.tela = (cam) => {
    if (!el) return; const on = I.fase === 'carga' && I.t > TOQUE; if (el._on !== on) { el._on = on; el.hidden = !on; } if (!on) return; if (++tk % 3 === 1 || !I.alvo) I.alvo = mira(I.pot); const m = I.alvo, [b, t, a] = el.children; b.firstChild.style.transform = `scaleX(${I.pot.toFixed(3)})`; b.classList.toggle('max', I.pot >= 1);
    t.textContent = m.modo === 'pisa' ? 'Pisão' : m.q ? `${m.q.a ? m.q.a.nome || 'Inimigo' : m.q.nome || 'Inimigo'} · ${Math.round(m.dist)} m` : `${Math.round(m.dist)} m`; v.copy(m.p).project(cam); const ok = v.z < 1; a.style.opacity = ok ? 1 : 0; a.classList.toggle('pega', !!m.q); if (ok) a.style.transform = `translate(${(lim(v.x, -.95, .95) * .5 + .5) * innerWidth}px,${(-lim(v.y, -.9, .9) * .5 + .5) * innerHeight}px)`;
  };
  I.ini = (o) => { J = o.J; ({ P, G, PH, PO, EF, A } = J); T = MOTOR.THREE; ({ S0, f, ar, C } = o); X = M.chama; v = V(0, 0, 0); el = document.createElement('div'); el.id = 'mimp'; el.hidden = true; el.innerHTML = '<div class="b"><i></i></div><span></span><div class="a"></div>'; document.body.append(el); };
})();
