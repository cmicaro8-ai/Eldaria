// Guardiões da ilha flutuante: luta no céu. Voam (um pouco mais devagar que o jogador), pousam, lutam de espada no chão
// e conjuram com o mesmo motor de magias do jogador, pagando a mesma mana, com uma barra menor.
(() => {
  const M = window.MAR, N = MARCIAL_NUCLEO, X = M.ceu = {};
  const CFG = X.CFG = { cruza: 22, corre: 70, jogador: [27, 95], mana: 11, volta: 40 * 60, ver: 75, some: 300, juntos: 3, foge: 240, dano: .95 };
  const G9 = X.GENTE = [
    { nome: 'Sentinela do Vento', vida: 420, mana: 700, arma: 'katana', armadura: 'elite', look: 1, roupa: 0xc8d4e8, modo: 'mestre', a: .6, gosto: ['lanca', 'orbe', 'laminas'] },
    { nome: 'Lança da Aurora', vida: 450, mana: 750, arma: 'katana', armadura: 'guarda', look: 0, fem: true, roupa: 0xf0c890, modo: 'evasivo', a: 1.9, gosto: ['lanca', 'arsenal', 'estrela'] },
    { nome: 'Véu Carmesim', vida: 480, mana: 800, arma: 'katana', armadura: 'runico', look: 4, fem: true, roupa: 0xb03a48, modo: 'mestre', a: 3.1, gosto: ['laminas', 'arsenal', 'vortice'] },
    { nome: 'Arauto da Tormenta', vida: 540, mana: 850, arma: 'colosso', armadura: 'capitao', look: 3, roupa: 0x6a78a0, modo: 'confrontos', a: 4.4, gosto: ['juizo', 'mare', 'fenda'] },
    { nome: 'Soberana do Céu', vida: 900, mana: 1000, arma: 'noite', armadura: 'senhor', look: 4, fem: true, roupa: 0xe8e0f4, modo: 'mestre', a: 0, chefe: 1, gosto: ['eterno', 'estrela', 'arsenal'] }
  ];
  // quando cada magia serve: [distância mínima, máxima, vale com o alvo no ar, pede o alvo perto do chão do mundo, nível máximo, peso]
  const USO = X.USO = {
    orbe: [4, 60, 1, 0, 0, 3], lanca: [8, 90, 1, 0, 4, 4], arsenal: [8, 70, 1, 0, 3, 3], laminas: [5, 45, 1, 0, 5, 3], sopro: [0, 7, 1, 0, 0, 4], correntes: [4, 28, 1, 0, 0, 1],
    vortice: [6, 40, 0, 1, 2, 1.4], fenda: [5, 40, 0, 1, 2, 2], mare: [4, 26, 0, 1, 1, 1], estrela: [15, 100, 0, 1, 1, 1.6], juizo: [15, 120, 0, 0, 2, 1.6], eterno: [25, 160, 0, 0, 2, .8], fenix: [25, 150, 0, 0, 0, .3],
    selo: [5, 22, 0, 1, 0, .6]
  };
  let J, P, G, PH, f, ar, S0, mundo, T, PN, sv = { ok: -1e9, t: 0, viu: 0 }, L = X.npcs = [], tk = 0, tFala = 0, tMag = 0, longe = 0; X.est = 'vazio';
  const rnd = (a, b) => a + Math.random() * (b - a), lim = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, difA = N.difA, on = () => M.cfg.inimigos !== 'nao', leve = () => M.cfg.inimigos === 'leve';
  const salva = () => J.X.store.set('ceu', sv), vivos = () => L.filter(n => !n.morreu && n.f.est !== 'morto'), limpo = X.limpo = () => sv.t - sv.ok < CFG.volta;
  const d3 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  X.ini = (o) => { ({ J, P, G, PH, f, ar, S0, mundo } = o); T = MOTOR.THREE; PN = J.PO.M.npc; const s = J.X.store.get('ceu'); if (s && s.t >= 0) sv = { ok: s.ok ?? -1e9, t: s.t, viu: s.viu || 0 }; };

  class Voa {
    constructor(n, v) {
      this.n = n; this.v = v; this.vel = new T.Vector3(); this.quer = new T.Vector3(); this.modo = 'guarda'; this.t = rnd(0, 6); this.lado = Math.random() < .5 ? -1 : 1; this.alt = rnd(3, 9); this.tMag = rnd(1.2, 3); this.tPlano = 0; this.tDes = 0; this.pit = 0; this.rol = 0; this.fila = []; this.st = { magias: {}, pousos: 0, golpes: 0, vmax: 0, ar: 0, chao: 0 };
      this.k = PN.novo(n, CFG.dano * (leve() ? .6 : 1)); n.tetoDano = v.chefe ? .45 : .36; n.f.voando = true;
    }
    get chao() { return PH.chao(this.n.f.p.x, this.n.f.p.z, this.n.yb + .6); }
    voa(v) { const q = this.n.f; if (q.voando === v) return; q.voando = v; this.n.C.noAr = v; if (v) { this.vel.y = Math.max(this.vel.y, 6); M.som?.('imp_voo', q.p, .4); } else { this.st.pousos++; this.vel.set(0, 0, 0); J.EF.onda(new T.Vector3(q.p.x, this.n.yb + .1, q.p.z), 3, .4, 1, 0xffd8a0, 0); J.EF.jato('po', 8, { x: q.p.x, y: this.n.yb + .1, z: q.p.z }, { v: 3, up: .6, l: .9, s: .3, s2: 1.4, c: 0xa09078 }); M.som?.('quebra_pedra', q.p, .2); } }
    // movimento: no ar é velocidade livre em 3D com colisão; derrubado, cai de verdade
    move(dt) {
      const n = this.n, q = n.f, g = this.chao, dt1 = Math.max(dt, 1e-4);
      if (!q.voando) { if (n.yb > g + 1.2) { this.vel.y -= 22 * dt; n.yb = Math.max(g, n.yb + this.vel.y * dt); if (n.yb <= g + .01) this.baque(-this.vel.y); if (n.yb > g + 3 && q.est === 'livre') this.voa(true); } else { this.vel.y = 0; n.yb += (g - n.yb) * (1 - Math.exp(-18 * dt)); } this.st.chao += dt; return; }
      this.st.ar += dt; const V = this.vel, solto = !/voa|caido|levanta|atordoado|quebra|executado/.test(q.est) && !q.dor?.sup;
      if (solto) { const k = 1 - Math.exp(-(this.freia ? 5 : 2.6) * dt); V.lerp(this.quer, k); } else { V.x *= Math.exp(-1.2 * dt); V.z *= Math.exp(-1.2 * dt); V.y = Math.max(-46, V.y - (/voa|caido/.test(q.est) ? 20 : 7) * dt); }
      const vm = V.length(), teto = this.dash > 0 ? 62 : CFG.corre; if (vm > teto) V.multiplyScalar(teto / vm); this.st.vmax = Math.max(this.st.vmax, V.length());
      const m = V.length() * dt, p = Math.max(1, Math.ceil(m / .3)), o = { x: 0, y: 0, z: 0 };
      for (let i = 0; i < p; i++) { o.x = q.p.x + V.x * dt / p; o.y = n.yb + V.y * dt / p; o.z = q.p.z + V.z * dt / p; const c = PH.chao(o.x, o.z, n.yb + .6), a = Math.max(c, J.T.wAt(o.x, o.z) + .2); if (o.y <= a) { if (V.y < -16 && !solto) this.baque(-V.y); o.y = a; if (V.y < 0) V.y = solto ? 1.5 : 0; if (!solto && c >= a - .01) { this.voa(false); } } if (PH.solido(o.x, o.y + 1.9, o.z, .2) && V.y > 0) { V.y = 0; o.y = n.yb; } if (PH.resolve(o, .4, 1.7)) { V.multiplyScalar(.6); this.preso = (this.preso || 0) + dt1 / p; if (this.preso > .5) { this.preso = 0; this.sobe = .8; } } q.p.x = o.x; q.p.z = o.z; n.yb = o.y; if (!q.voando) break; }
      if (V.length() > 34 && Math.random() < dt * 30) J.EF.part('brasa', { x: q.p.x, y: q.p.y + 1, z: q.p.z, l: .5, s: .16, s2: .02, c: 0xffd8a0 });
    }
    baque(v) { const n = this.n, q = n.f; if (v < 13) return; const k = lim((v - 13) / 28), p = new T.Vector3(q.p.x, n.yb + .1, q.p.z); J.EF.onda(p, 3 + 5 * k, .5, 1, 0xd8c0a0, 0); J.EF.jato('po', 10 + 14 * k, p, { v: 4 + 5 * k, up: 1.4, l: 1.3, s: .5, s2: 2.4, c: 0x9a8a72 }); M.som?.('quebra_pedra', q.p, .5 + .4 * k); if (Math.abs(n.yb - J.T.hAt(q.p.x, q.p.z)) < 1) G.abalo?.racha(p, 2 + 3 * k, 1, 9); if (q.est !== 'morto') ar.tiraVida(q, 12 + 40 * k, f, 'queda'); }
    // corpo já morto: o boneco cai pela própria física
    caiu() { if (this.fora) return; this.fora = 1; PN.fim(this.k); }
    fim() { if (this.fora) return; this.fora = 1; PN.fim(this.k); }
    pensa(dt) {
      const n = this.n, q = n.f, k = this.k; if (q.est === 'morto') return; this.t += dt; q.mana = Math.min(q.manaMax, q.mana + CFG.mana * dt); this.tMag -= dt; this.tPlano -= dt; this.dash = Math.max(0, (this.dash || 0) - dt); this.tEsq = Math.max(0, (this.tEsq || 0) - dt); this.sobe = Math.max(0, (this.sobe || 0) - dt); this.freia = false;
      const ruim = /atordoado|quebra|voa|caido|levanta|executado|confronto/.test(q.est) || q.dor; if (ruim) PN.interrompe(k); PN.passo(k, dt); const conj = PN.ocupado(k), gy = this.chao;
      const alt = n.yb - gy, il = G.ceuIlha;
      if (this.modo === 'guarda' || this.modo === 'volta') { // ronda calma em volta da ilha
        n.calmo = 1; const a = this.v.a + this.t * .13, R = this.v.chefe ? 6 : 24, x = il.x + Math.sin(a) * R, z = il.z + Math.cos(a) * R, y = il.y + (this.v.chefe ? 5 : this.alt) + Math.sin(this.t * .7) * .8, d = d3(q.p, { x, y, z });
        if (this.modo === 'volta' && d < 12) { this.modo = 'guarda'; ar.cura(q, { vida: q.hpMax }); q.hp = q.hpMax; } if (!q.voando) this.voa(true); this.rumo(x, y, z, this.modo === 'volta' ? CFG.corre * .8 : 5, 2); q.yawAlvo = Math.atan2(this.vel.x, this.vel.z); this.vira(dt, 3); return;
      }
      n.calmo = 0; const alvoAr = P.est === 'voo' || !P.gr && P.y - PH.chao(P.x, P.z, P.y + .5) > 2.5, d = d3(q.p, P), dh = Math.hypot(P.x - q.p.x, P.z - q.p.z), ang = Math.atan2(P.x - q.p.x, P.z - q.p.z);
      if (q.dor?.sup) { this.quer.set(0, -3, 0); if (alt < .5) this.voa(false); return; }
      if (!q.voando) { // no chão: a mesma inteligência de espada dos outros inimigos, e magia quando há espaço
        this.tChao = (this.tChao || 0) + dt; n.espera = !this.vez; if (this.vez && d > 4.5) this.conjura(d, alvoAr, dt); if (conj) { q.desejo.x = q.desejo.z = 0; q.yawAlvo = ang; }
        if (q.est === 'livre' && !conj && (P.y - q.p.y > 3.5 || dh > 26 || this.tChao > 11 && Math.random() < dt * .5 || q.hp < q.hpMax * .35 && !this.subiu && (this.subiu = 1))) { this.voa(true); this.modo = 'ronda'; this.tPlano = rnd(4, 8); } return;
      }
      if (ruim) return; if (n.f.est === 'livre' && !q.armas.mao && q.armas.guardada && !conj) ar.comando(q, { tipo: 'saca' });
      if (this.tPlano <= 0) this.planeja(d, alvoAr);
      // esquiva: magia do jogador vindo
      if (this.tEsq <= 0 && !conj && this.vem()) { this.tEsq = rnd(1.1, 2.2); if (Math.random() < .3 && q.mana > 60 && !q.escudo) { PN.comeca(k, 'escudo', 0); this.st.escudos = (this.st.escudos || 0) + 1; } else if (Math.random() < .75) { this.dash = .32; const s = Math.random() < .5 ? 1 : -1; this.dv = new T.Vector3(Math.cos(ang) * s, rnd(-.3, .8), -Math.sin(ang) * s).normalize().multiplyScalar(58); this.st.esquivas = (this.st.esquivas || 0) + 1; M.som?.('imp_some', q.p, .5); } }
      if (this.dash > 0 && this.dv) { this.vel.copy(this.dv); this.quer.copy(this.dv).multiplyScalar(.3); } else if (this.sobe > 0) this.quer.set(0, 12, 0);
      else if (this.modo === 'ataca') { // rasante de espada
        const t = lim(d / 40, 0, .5); this.rumo(P.x + (P.vx || 0) * t - Math.sin(ang) * 1.3, P.y, P.z + (P.vz || 0) * t - Math.cos(ang) * 1.3, d > 14 ? CFG.corre : 24, 3); if (alvoAr && d < 30) { this.quer.x += P.vx || 0; this.quer.y += P.vy || 0; this.quer.z += P.vz || 0; const w = this.quer.length(), m = d > 14 ? CFG.corre : 38; if (w > m) this.quer.multiplyScalar(m / w); } this.freia = true; if (d < 2.6 && Math.abs(P.y - q.p.y) < 1.4 && q.est === 'livre' && !this.bateu) { this.bateu = 1; q.alvo = f.id; q.yaw = ang; ar.comando(q, { tipo: 'ataque' }); ar.comando(q, { tipo: 'ataqueFim' }); this.st.golpes++; this.tPlano = Math.min(this.tPlano, .7); }
      } else if (this.modo === 'desce') { const R = 5, x = P.x - Math.sin(ang) * R, z = P.z - Math.cos(ang) * R, c = PH.chao(x, z, P.y + 2); this.rumo(x, c, z, 20, 1.5); if (alt < .7 && dh < 15) { this.voa(false); this.tChao = 0; this.modo = 'chao'; } }
      else { // ronda: gira em volta do jogador, trocando de altura
        const a = Math.atan2(q.p.x - P.x, q.p.z - P.z) + this.lado * .5, R = this.R || 20, y = Math.max(P.y + this.alt, PH.chao(q.p.x, q.p.z, q.p.y + 1) + 3.5) + Math.sin(this.t * 1.1) * 1.2, x = P.x + Math.sin(a) * R, z = P.z + Math.cos(a) * R; this.rumo(x, y, z, d > 70 ? CFG.corre : conj ? 9 : CFG.cruza, 3);
      }
      if (k.P.est === 'magia') { this.quer.multiplyScalar(0); this.freia = true; }
      this.conjura(d, alvoAr, dt); q.yawAlvo = ang; this.vira(dt, 8);
    }
    vira(dt, v) { const q = this.n.f; if (/livre|magia/.test(q.est)) q.yaw += lim(difA(q.yawAlvo, q.yaw), -v * dt, v * dt); }
    rumo(x, y, z, v, perto) { const q = this.n.f, dx = x - q.p.x, dy = y - q.p.y, dz = z - q.p.z, d = Math.hypot(dx, dy, dz) || 1, k = Math.min(v, d * perto) / d; this.quer.set(dx * k, dy * k, dz * k); }
    planeja(d, alvoAr) {
      const u = Math.random(); this.bateu = 0; this.lado = Math.random() < .5 ? -1 : 1; this.R = rnd(14, 28); this.alt = rnd(-2, 10) + (alvoAr ? -2 : 5);
      if (this.vez && u < .3 && d < 60) { this.modo = 'ataca'; this.tPlano = 3; } else if (this.vez && !alvoAr && u < .62 && J.T.wAt(P.x, P.z) < P.y + .2) { this.modo = 'desce'; this.tPlano = 5; } else { this.modo = 'ronda'; this.tPlano = rnd(2.5, 5); }
    }
    // há magia do jogador chegando perto deste corpo?
    vem() { const q = this.n.f; for (const p of J.PO.teste.proj) { if (p.conj?.npc || !p.p || !p.d) continue; const x = q.p.x - p.p.x, y = q.p.y + 1 - p.p.y, z = q.p.z - p.p.z, s = x * p.d.x + y * p.d.y + z * p.d.z; if (s < 0 || s > (p.v || 40) * .5) continue; if (Math.hypot(x - p.d.x * s, y - p.d.y * s, z - p.d.z * s) < 1.8) return true; } return false; }
    conjura(d, alvoAr) {
      const q = this.n.f, k = this.k; if (this.tMag > 0 || tMag > 0 || !this.vez || q.est !== 'livre' || PN.ocupado(k) || k.M.recup > 0 || G.falando || S0.morto > 0 || !N.efeitos(q).conjura || !mundo.visada(q.p, P)) return;
      const ch = P.y - J.T.hAt(P.x, P.z) < 2.5 && J.T.wAt(P.x, P.z) < J.T.hAt(P.x, P.z) + .2, ceuJog = J.PO.M.ativas.some(c => c.pw.modo === 'alvo') || J.PO.M.cur?.pw.modo === 'alvo' || L.some(n => n !== this.n && n.ceu?.k.M.ativas.some(c => c.pw.modo === 'alvo')), op = []; let s = 0;
      for (const id in USO) { const [a, b, noAr, chao, nm, w] = USO[id], pw = J.PO.PODER.find(p => p.id === id); if (d < a || d > b || alvoAr && !noAr || chao && (!ch || q.voando && q.p.y - P.y > 25) || k.M.rec[pw.i ?? J.PO.PODER.indexOf(pw)] > 0 || pw.modo === 'alvo' && (ceuJog || !q.voando)) continue; const nv = PN.nivel(id, q.mana, nm); if (nv < 0) continue; const p = w * (this.v.gosto.includes(id) ? 3 : 1) * (this.ult === id ? .35 : 1); op.push([id, nv, p]); s += p; }
      if (!op.length) { this.tMag = .8; return; } let u = Math.random() * s, e = op[0]; for (const o of op) if ((u -= o[2]) <= 0) { e = o; break; }
      const nv = e[1] > 0 && Math.random() < .5 ? Math.max(0, e[1] - 1 - (Math.random() * 2 | 0)) : e[1]; if (PN.comeca(k, e[0], Math.max(0, nv))) { this.ult = e[0]; this.st.magias[e[0]] = (this.st.magias[e[0]] || 0) + 1; this.tMag = rnd(2.2, 4.2) * (this.v.chefe ? .7 : 1) * (leve() ? 1.6 : 1); tMag = leve() ? 1.7 : .9; } else this.tMag = .6;
    }
    posa(dt) {
      const n = this.n, q = n.f, C = n.C, V = this.vel, H = n.H; if (this.fora) return; const v = Math.hypot(V.x, V.z), fr = V.x * Math.sin(q.yaw) + V.z * Math.cos(q.yaw), la = V.x * Math.cos(q.yaw) - V.z * Math.sin(q.yaw), s = 1 - Math.exp(-5 * dt), livre = q.voando && /livre|magia|saca|ataque/.test(q.est);
      this.pit += ((livre ? lim(fr / 40, -.35, 1.25) : 0) - this.pit) * s; this.rol += ((livre ? lim(-la / 45, -.55, .55) : 0) - this.rol) * s;
      if (livre || Math.abs(this.pit) > .02) { C.gin = 1; H.corpo.rotation.x = this.pit; H.corpo.rotation.z = this.rol; H.corpo.position.y = Math.sin(this.pit) * .5; H.root.updateMatrixWorld(true); }
      if (livre) { const b = C.B, k = lim(v / 22), w = Math.sin(this.t * 2.2) * .05; for (const [l, sd] of [['l', 1], ['r', -1]]) { b['thigh_' + l].rotateX(sd > 0 ? -.1 - .1 * k + w : -.42 + .3 * k - w); b['calf_' + l].rotateX(sd > 0 ? .25 - .1 * k : .85 - .6 * k); } H.root.updateMatrixWorld(true); }
      if (this.k.po.k > .02 || this.k.po.modo) { PN.pose(this.k, dt); H.root.updateMatrixWorld(true); } C.leOssos();
    }
  }
  const nasce = (v) => {
    const il = G.ceuIlha, R = v.chefe ? 4 : 24, x = il.x + Math.sin(v.a) * R, z = il.z + Math.cos(v.a) * R, n = M.npc({ modo: v.modo, arma: v.arma, armadura: v.armadura, fibra: v.chefe ? 3.2 : 2.2, nome: v.nome, fem: !!v.fem, look: v.look, roupa: v.roupa, dominio: v.chefe ? 5 : 4, x, y: il.y + 2, z, yaw: v.a, sacada: true, calmo: 1, tat: 3, nivel: 0, curas: v.chefe ? 2 : 1 });
    n.v = v; n.f.hpMax = n.f.hp = v.vida; n.f.manaMax = n.f.mana = v.mana; n.f.golpeK = (v.chefe ? .75 : .6) * (leve() ? .6 : 1); n.magK = v.chefe ? 1.1 : .9; n.ceu = new Voa(n, v); n.C.noAr = true; n.yb = il.y + 3; n.f.p.y = n.yb; L.push(n); return n;
  };
  X.recolhe = () => { for (const n of L) if (!n.morreu) n.fim(); L.length = 0; X.est = 'vazio'; longe = 0; };
  X.zera = () => { X.recolhe(); sv.ok = -1e9; salva(); };
  X.alerta = () => { if (X.est === 'luta') return; X.est = 'luta'; longe = 0; let i = 0; for (const n of vivos()) { n.ceu.modo = 'ronda'; n.ceu.tPlano = rnd(.3, 1.6); n.ceu.tMag = 1 + i++ * .7; } M.msg?.('Os Guardiões do Céu viram você', 2); M.som?.('saca', vivos()[0]?.f.p, .8); };
  const venceu = () => { X.est = 'limpo'; sv.ok = sv.t; sv.viu = 1; salva(); f.hp = f.hpMax; P.mp = J.PO.MANA.max; G.lugar('O céu é seu', 'Os Guardiões caíram. Eles voltam mais tarde'); J.EF.onda(new T.Vector3(P.x, P.y + .1, P.z), 26, 1.8, 0, 0xffc768); M.som?.('restaura', P, .8); };
  X.passo = (dt) => {
    const il = G.ceuIlha; if (!il || !G.comecou) return; const fora = G.zone !== 'mundo' || !on() || document.body.classList.contains('arena') || window.VIDA?.convidado; if (fora) { if (L.length) X.recolhe(); return; }
    sv.t += dt; tMag -= dt; const dh = Math.hypot(P.x - il.x, P.z - il.z), dy = P.y - il.y; if ((tFala -= dt) <= 0) { tFala = 60; if (sv.viu) salva(); }
    if (X.est === 'vazio' || X.est === 'limpo') { if (X.est === 'limpo') { if (L.every(n => n.morreu) || dh > CFG.some) { X.recolhe(); } } else if (!limpo() && dh < 190 && dy > -75 && dy < 260) { X.est = 'calmo'; X.fila = G9.slice(); } return; }
    if (X.fila?.length && (tk -= dt) <= 0) { tk = .25; const n = nasce(X.fila.shift()); if (X.est === 'luta') n.ceu.modo = 'ronda'; } // um corpo por vez, para não engasgar
    const V = vivos(); if (!V.length && !X.fila?.length) return venceu();
    if (X.est !== 'luta') { if (dh > CFG.some || dy < -120) return X.recolhe(); if (!sv.disse && dh < 110 && dy > -40) { sv.disse = 1; sv.viu = 1; salva(); G.lugar('Ilha dos Guardiões', 'Eles também voam. E são fortes'); } if (S0.morto <= 0 && !G.falando && V.some(n => n.f.hp < n.f.hpMax - .5 && n.ceu.modo !== 'volta' || d3(n.f.p, P) < CFG.ver && (d3(n.f.p, P) < 30 || mundo.visada(n.f.p, P)) && n.ceu.modo !== 'volta')) X.alerta(); }
    else {
      const perto = Math.min(...V.map(n => d3(n.f.p, P))); longe = perto > CFG.foge ? longe + dt : perto > 90 ? longe + dt * .25 : 0; if (longe > 8 || S0.morto > 0) { X.est = 'calmo'; sv.disse = 0; for (const n of V) { PN.interrompe(n.ceu.k); n.ceu.modo = 'volta'; } M.msg?.('Os Guardiões voltaram para a ilha', 1); }
      // até três lutam de cada vez; os outros rondam e entram quando abre vaga
      const max = leve() ? 2 : CFG.juntos, O = V.slice().sort((a, b) => (a.ceu.vez ? 0 : 25) + d3(a.f.p, P) - (b.ceu.vez ? 0 : 25) - d3(b.f.p, P)); O.forEach((n, i) => { n.ceu.vez = i < max; });
      if ((X.ta = (X.ta || 0) - dt) <= 0) { X.ta = 2; J.GE.assusta?.(P.x, P.z, 30, 'luta'); }
    }
    for (const n of V) n.ceu.pensa(dt);
  };
  X.marca = (MX) => { const i = G.ceuIlha; return i ? `<i class="inim ceu${limpo() ? ' ok' : ''}" style="left:${MX(i.x)}%;top:${MX(i.z)}%" title="Ilha dos Guardiões, no alto${limpo() ? ' (em paz)' : ''}"></i>` : ''; };
  X.bussola = (Xg, g, al) => {
    const i = G.ceuIlha; if (!i || G.zone !== 'mundo') return; const ang = (p) => Xg((Math.atan2(p.x - P.x, -(p.z - P.z)) * 57.2958 + 360) % 360); if (!limpo() && Math.hypot(P.x - i.x, P.z - i.z) < 900) { const x = ang(i); if (x !== null) { g.globalAlpha = al(x); g.fillStyle = '#8fd0ff'; g.beginPath(); g.moveTo(x, 27); g.lineTo(x + 5, 35); g.lineTo(x - 5, 35); g.fill(); } }
    if (X.est === 'luta') for (const n of vivos()) { const x = ang(n.f.p); if (x === null) continue; g.globalAlpha = al(x); g.fillStyle = '#e0402c'; g.beginPath(); g.arc(x, 33, 4, 0, 6.3); g.fill(); }
  };
})();
