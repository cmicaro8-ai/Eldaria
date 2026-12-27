// ELDÁRIA · combate marcial · CORPO: animação em camadas sobre o esqueleto do jogo
// Base (andar, correr, pular) vem do misturador original; por cima entram golpes, guardas, reações e correções por IK.
(function () {
  const M = window.MAR = window.MAR || {}, N = MARCIAL_NUCLEO, D = MARCIAL_DADOS;
  let T, GE; const lim = N.lim, difA = N.difA, mix = (a, b, t) => a + (b - a) * t, sua = (t) => { t = lim(t); return t * t * (3 - 2 * t); };
  M.sua = sua; M.mix = mix;
  // ---------- clipes
  const CLP = {}, JUNTA = { Corte_A: ['Sword_Regular_A', 'Sword_Regular_A_Rec'], Corte_B: ['Sword_Regular_B', 'Sword_Regular_B_Rec'], Gancho: ['Melee_Hook', 'Melee_Hook_Rec'] };
  const abre = (s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < u.length; i++) u[i] = b.charCodeAt(i); return new Int16Array(u.buffer); };
  // devolve {d, q:{osso: fn(t, Quaternion)}, p: fn(t, Vector3)|null}
  const clipe = M.clipe = (n) => {
    if (CLP[n]) return CLP[n]; const c = { d: 0, q: {}, p: null };
    if (JUNTA[n]) { const [a, b] = JUNTA[n].map(clipe); c.d = a.d + b.d; for (const o in a.q) c.q[o] = (t, q) => t < a.d ? a.q[o](t, q) : b.q[o] ? b.q[o](t - a.d, q) : q; c.p = (t, v) => t < a.d ? a.p(t, v) : b.p(t - a.d, v); return CLP[n] = c; }
    const s = DADOS.animacoes[n];
    if (s) { c.d = s.d; const A = new T.Quaternion(); for (const k in s.t) { const v = abre(s.t[k]), o = k.slice(0, -2); if (k.endsWith('.q')) { const m = v.length / 4, E = 1 / 32767; c.q[o] = (t, q) => { let f = lim(t * 30, 0, m - 1), i = Math.min(f | 0, Math.max(0, m - 2)), u = f - i; q.set(v[i * 4] * E, v[i * 4 + 1] * E, v[i * 4 + 2] * E, v[i * 4 + 3] * E); if (m > 1) { i++; A.set(v[i * 4] * E, v[i * 4 + 1] * E, v[i * 4 + 2] * E, v[i * 4 + 3] * E); q.slerp(A, u); } return q.normalize(); }; } else if (o === 'pelvis') { const m = v.length / 3; c.p = (t, w) => { const f = lim(t * 30, 0, m - 1), i = Math.min(f | 0, Math.max(0, m - 2)), u = f - i, j = m > 1 ? i + 1 : i; return w.set(mix(v[i * 3], v[j * 3], u) / 8000, mix(v[i * 3 + 1], v[j * 3 + 1], u) / 8000, mix(v[i * 3 + 2], v[j * 3 + 2], u) / 8000); }; } } return CLP[n] = c; }
    const a = GE.CL[n]; if (!a) throw Error('clipe ' + n); c.d = a.duration;
    for (const k of a.tracks) { const [o, p] = k.name.split('.'), it = k.createInterpolant(); if (p === 'quaternion') c.q[o] = (t, q) => { const r = it.evaluate(t); return q.set(r[0], r[1], r[2], r[3]); }; else if (p === 'position' && o === 'pelvis') c.p = (t, w) => { const r = it.evaluate(t); return w.set(r[0], r[1], r[2]); }; } return CLP[n] = c;
  };
  const CIMA = /spine|neck|Head|clavicle|arm|hand|index|middle|ring|pinky|thumb/, OSSOS = ['Head', 'neck_01', 'spine_02', 'spine_01', 'pelvis', 'upperarm_l', 'lowerarm_l', 'hand_l', 'middle_01_l', 'upperarm_r', 'lowerarm_r', 'hand_r', 'middle_01_r', 'thigh_l', 'calf_l', 'foot_l', 'ball_l', 'thigh_r', 'calf_r', 'foot_r', 'ball_r'];
  // variações de contato do confronto: [inclinação lateral, avanço da lâmina, altura do contato]
  const VARC = [[.75, .5, 1.32], [-.7, .55, 1.36], [1.25, .35, 1.12], [.2, .75, 1.5], [-1.15, .45, 1.2], [.55, .25, 1.45]];
  let _q, _q2, _q3, _v, _v2, _v3, _p, _m, _e, _w;
  M.iniCorpo = (o) => { T = MOTOR.THREE; GE = o.GE; _q = new T.Quaternion(); _q2 = new T.Quaternion(); _q3 = new T.Quaternion(); _v = new T.Vector3(); _v2 = new T.Vector3(); _v3 = new T.Vector3(); _p = new T.Vector3(); _w = new T.Vector3(); _m = new T.Matrix4(); _e = new T.Euler(); };

  // pose de repouso de cada tipo de corpo (serve para armadura, espelho e corte)
  const REP = {};
  M.repouso = (tipo) => {
    if (REP[tipo]) return REP[tipo]; const H = GE.pessoa(tipo, {}), R = REP[tipo] = { H, rm: {}, rl: {}, inv: {}, w: {}, p: {}, geo: {} }; H.root.updateMatrixWorld(true); const inv = H.corpo.getWorldQuaternion(new T.Quaternion()).invert();
    for (const k in H.bones) { const b = H.bones[k]; R.rl[k] = b.quaternion.clone(); R.rm[k] = b.getWorldQuaternion(new T.Quaternion()).premultiply(inv); R.w[k] = b.matrixWorld.clone(); R.inv[k] = b.matrixWorld.clone().invert(); R.p[k] = b.getWorldPosition(new T.Vector3()); }
    R.pelvis = H.bones.pelvis.position.clone(); R.topo = new T.Vector3(0, .17, .02).applyQuaternion(H.bones.Head.getWorldQuaternion(new T.Quaternion()).invert()).divideScalar(H.bones.Head.getWorldScale(new T.Vector3()).x); return R;
  };

  M.Corpo = class {
    constructor(f, H, o = {}) {
      this.f = f; this.H = H; this.jog = !!o.jogador; this.B = H.bones; this.nomes = Object.keys(H.bones); this.L = this.nomes.map(n => H.bones[n]); const n = this.L.length;
      const R = this.R = M.repouso(H.tipo); this.rm = R.rm; this.rl = R.rl; this.invRep = R.inv;
      this.base = this.L.map(b => b.quaternion.clone()); this.disp = this.L.map(b => b.quaternion.clone()); this.de = this.L.map(b => b.quaternion.clone()); this.pBase = H.bones.pelvis.position.clone(); this.pDisp = this.pBase.clone(); this.pDe = this.pBase.clone(); this.pRest = R.pelvis; this.cima = this.nomes.map(k => CIMA.test(k)); this.i = Object.fromEntries(this.nomes.map((k, i) => [k, i]));
      this.topo = R.topo; f.ossos = f.ossos || {}; for (const k of [...OSSOS, 'topo']) f.ossos[k] = { x: f.p.x, y: f.p.y + 1, z: f.p.z };
      this.key = ''; this.tr = 1; this.TR = .1; this.tk = 0; this.imp = { x: 0, z: 0, vx: 0, vz: 0, y: 0, vy: 0 }; this.vel = { x: 0, z: 0 }; this.ult = { x: f.p.x, z: f.p.z }; this.wGuarda = 0; this.warp = 0; this.trauma = null; this.wFer = 0; this.wFer2 = 0; this.wJoe = 0; this.leve = 0; this.wRas = 0; this.fase = 0; this.lean = { x: 0, z: 0, y: 0 }; this.wMag = 0;
      if (!H._mix) { H._mix = H.mix.update.bind(H.mix); H.mix.update = (dt) => { for (let i = 0; i < n; i++) this.L[i].quaternion.copy(this.base[i]); H.bones.pelvis.position.copy(this.pBase); H._mix(dt); for (let i = 0; i < n; i++) this.base[i].copy(this.L[i].quaternion); this.pBase.copy(H.bones.pelvis.position); }; }
    }
    // sobrepõe um clipe com peso; mascara: 0 corpo todo, 1 só tronco e braços, 2 só pernas e quadril
    poe(nome, t, w = 1, masc = 0, filtro) {
      const c = clipe(nome), esp = this.f.canhota; if (w <= 0) return; if (esp && !filtro) return this.poeEspelhado(c, t, w, masc);
      for (const k in c.q) { const i = this.i[k]; if (i === undefined || k === 'root') continue; if (masc === 1 && !this.cima[i] || masc === 2 && this.cima[i] || filtro && !filtro.test(k)) continue; c.q[k](t, _q); const b = this.L[i]; w >= 1 ? b.quaternion.copy(_q) : b.quaternion.slerp(_q, w); }
      if (masc !== 1 && !filtro && c.p) { c.p(t, _p); this.B.pelvis.position.lerp(_p, w); }
    }
    // reflete a pose no plano do meio: serve para lutar com a mão esquerda
    poeEspelhado(c, t, w, masc) {
      const Q = this.qm || (this.qm = {}); if (!this.ordem) { this.ordem = []; const anda = (b, p) => { if (this.i[b.name] !== undefined) { this.ordem.push([b.name, p]); p = b.name; } for (const x of b.children) if (x.isBone) anda(x, p); }; anda(this.B.root, null); }
      const R = this.rm; for (const [k, p] of this.ordem) { const q = Q[k] || (Q[k] = new T.Quaternion()); if (c.q[k]) c.q[k](t, q); else q.copy(this.rl[k]); if (p) q.premultiply(Q[p]); else q.premultiply(_q.copy(R[k]).multiply(_q2.copy(this.rl[k]).invert())); }
      const E = this.qe || (this.qe = {}); for (const [k] of this.ordem) { const o = k.endsWith('_l') ? k.slice(0, -2) + '_r' : k.endsWith('_r') ? k.slice(0, -2) + '_l' : k; const d = E[o] || (E[o] = new T.Quaternion()); d.copy(Q[k]).multiply(_q.copy(R[k]).invert()); d.set(d.x, -d.y, -d.z, d.w).multiply(R[o]); }
      for (const [k, p] of this.ordem) { const i = this.i[k]; if (k === 'root' || masc === 1 && !this.cima[i] || masc === 2 && this.cima[i]) continue; _q.copy(E[k]); if (p) _q.premultiply(_q2.copy(E[p]).invert()); const b = this.L[i]; w >= 1 ? b.quaternion.copy(_q) : b.quaternion.slerp(_q, w); }
      if (masc !== 1 && c.p) { c.p(t, _p); _p.x = 2 * this.pRest.x - _p.x; this.B.pelvis.position.lerp(_p, w); }
    }
    gira(osso, eixo, an) { const b = this.B[osso]; if (!b || !an) return; b.parent.getWorldQuaternion(_q3); _q.setFromAxisAngle(eixo, an); _q2.copy(_q3).invert().multiply(_q).multiply(_q3); b.quaternion.premultiply(_q2); b.updateMatrixWorld(true); }
    ik(l, alvo, polo, k = 1) { const s = '_' + l; GE.ik(this.B['upperarm' + s], this.B['lowerarm' + s], this.B['hand' + s], alvo, polo, k); }
    aponta(mao, dir, k = 1) { const b = this.B['hand_' + mao]; b.getWorldQuaternion(_q); _v3.set(0, 0, 1).applyQuaternion(_q); _q2.setFromUnitVectors(_v3, dir); if (k < 1) _q2.slerp(_q3.identity(), 1 - k); _q.premultiply(_q2); b.parent.getWorldQuaternion(_q3).invert(); b.quaternion.copy(_q3.multiply(_q)); b.updateMatrixWorld(true); }
    pos(o, v) { return this.B[o].getWorldPosition(v); }
    bate(dir, forca, alto) { const s = Math.sin(this.f.yaw), c = Math.cos(this.f.yaw), i = this.imp, fr = dir.x * s + dir.z * c, la = dir.x * c - dir.z * s; i.vx += fr * forca * 9; i.vz += -la * forca * 9; i.vy += la * forca * 6; if (alto) this.cabHit = 1; }
    // ponto do toco (ou da ferida) no mundo
    toco(reg, o) { const r = this.f.regioes[reg], S = D.REGIOES[reg].segs[r.corte ? r.corte.seg : 0]; const a = this.pos(S.a, _v), b = S.b === 'topo' ? _v2.copy(this.topo).applyMatrix4(this.B.Head.matrixWorld) : this.pos(S.b, _v2); return o.copy(a).lerp(b, r.corte ? r.corte.u : .5); }

    poseia(dt, ar) {
      const f = this.f, B = this.B, H = this.H, E = N.efeitos(f), G = f.g && D.GOLPES[f.g], est = f.est === 'atordoado' && ar.t - (f.tRit ?? -9) < .3 ? 'defesa' : f.est, arma = !!f.armas.mao; if (this.boneco) return this.leOssos(); this.tk += dt;
      const vx = (f.p.x - this.ult.x) / Math.max(dt, 1e-3), vz = (f.p.z - this.ult.z) / Math.max(dt, 1e-3); this.ult.x = f.p.x; this.ult.z = f.p.z; const s0 = 1 - Math.exp(-12 * dt); this.vel.x += (lim(vx, -14, 14) - this.vel.x) * s0; this.vel.z += (lim(vz, -14, 14) - this.vel.z) * s0; const v = Math.hypot(this.vel.x, this.vel.z);
      const yaw = H.root.rotation.y, fr = _w.set(Math.sin(yaw), 0, Math.cos(yaw)).clone(), la = new T.Vector3(fr.z, 0, -fr.x), UP = new T.Vector3(0, 1, 0), an = (x, k = 9) => 1 - Math.exp(-k * dt);
      const luta = ar.t - f.tLuta < 6 || f.alvo && !this.jog || this.travado, mg = this.magia ? 1 : 0; this.wMag += (mg - this.wMag) * an(0, 10);
      // qual pose manda agora
      let key = est, TRn = .12; if (est === 'ataque') { key = 'g' + f.idG; TRn = G?.arco ? .055 : f.uG < .05 ? .06 : .08; } else if (est === 'carga') key = 'carga'; else if (est === 'atordoado') { key = 'at' + f.seqAtor + (f.altoHit ? 'h' : ''); TRn = .05; } else if (est === 'livre') { key = 'livre' + (arma ? 1 : 0); TRn = .2; } else if (est === 'confronto') key = 'conf', TRn = .09; else if (est === 'dash') TRn = .04; else if (est === 'executa') { key = 'ex' + f.g; TRn = .1; } else if (/voa|caido|levanta|executado/.test(est)) TRn = est === 'levanta' ? .16 : .07; else if (est === 'avanco') { key = 'av' + (f.fase === 'fim' ? 1 : 0); TRn = .08; } else if (est === 'impulso') { key = 'im' + f.fase; TRn = f.fase === 'carga' ? .16 : .06; }
      if (key !== this.key) { this.key = key; for (let i = 0; i < this.L.length; i++) this.de[i].copy(this.disp[i]); this.pDe.copy(this.pDisp); this.tr = 0; this.TR = TRn; this.tk = 0; }
      for (let i = 0; i < this.L.length; i++) this.L[i].quaternion.copy(this.base[i]); B.pelvis.position.copy(this.pBase); if (B.Head.scale.x < .5) { /* sem cabeça */ }
      const noAr = this.noAr, move = lim(v / 1.2), ras = E.locomo === 'rasteja'; this.wRas += ((ras ? 1 : 0) - this.wRas) * an(0, 5);
      const gW = (est === 'livre' || est === 'magia' || est === 'saca' || est === 'estanca' ? (arma ? 1 : luta && !this.jogLivre ? 1 : 0) : 0) * (1 - this.wMag * (arma ? .0 : 1)) * (noAr && !arma ? 0 : 1) * (f.dor ? .15 : 1); this.wGuarda += (gW - this.wGuarda) * an(0, 9);
      if (this.wGuarda > .01 && !ras) { const t = (ar.t * 1) % 1.6; if (arma) { this.poe('Sword_Idle', t, this.wGuarda * (1 - this.wMag * .6), 1); if (!noAr && move < .5) this.poe('Sword_Idle', t, this.wGuarda * (1 - move * 2) * (luta ? 1 : .55), 2); } else this.poe('Punch_Cross', 0, this.wGuarda * (move > .9 && v > 5 ? .35 : 1), 1); }
      const AR = G?.arco && (est === 'ataque' || est === 'executa' || est === 'impulso' && f.fase === 'golpe' && arma) ? N.arco(G, f.uG, f.inc) : null; this.AR = AR; if (AR) { this.poe('Sword_Idle', .2, 1, 0); }
      else if (est === 'ataque' || est === 'carga') { const tc = ar.tempoClipe(f); this.poe(G.clipe, tc, 1, noAr ? 1 : 0); if (est === 'carga') { const k = lim(f.tCarga / 1.1); this.lean.k = k; } }
      else if (est === 'defesa') { if (arma) { this.poe('Sword_Block', Math.min(.5, .05 + f.t * 2.2), 1, move > .3 ? 1 : 0); } else { this.poe('Punch_Cross', 0, 1, 1); } }
      else if (est === 'atordoado') { const k = f.t / f.durAt; f.durAt > .42 ? this.poe('Hit_Knockback', .02 + k * .12, .55, 0) : 0; this.poe(f.altoHit ? 'Hit_Head' : 'Hit_Chest', k * (f.altoHit ? .43 : .33), 1, 0); }
      else if (est === 'voa') { this.poe('Hit_Knockback', .1 + Math.min(.12, f.t * .3), 1, 0); }
      else if (est === 'caido') this.poe('LayToIdle', .02, 1, 0);
      else if (est === 'levanta') this.poe('LayToIdle', .05 + sua(f.t / .4) * (clipe('LayToIdle').d - .1), 1, 0);
      else if (est === 'executado') this.poe('Idle_Shield_Break', .5 + Math.sin(ar.t * 3) * .03, 1, 0);
      else if (est === 'aparado' && f.choque) this.poe('Sword_Block', .28, 1, 0);
      else if (est === 'aparado') this.poe('Idle_Shield_Break', .06 + Math.min(1, f.t / f.durAt) * .5, .85, 0);
      else if (est === 'quebra') this.poe('Idle_Shield_Break', Math.min(1.05, f.t / f.durAt * 1.05), 1, 0);
      else if (est === 'estanca') this.poe('Crouch_Idle_Loop', ar.t % 2.9, sua(f.t * 5), 0);
      else if (est === 'dash') { const u = f.fase === 'recup' ? 1 : lim(f.t / D.REGRAS.dash.dur), re = Math.abs(f.rumo) > 1.9; this.poe('Sprint_Loop', re ? .5 - u * .32 : .08 + u * .34, 1, 2); if (arma) this.poe('Sword_Dash', .1, .8, 1); else this.poe('Punch_Cross', 0, .9, 1); }
      else if (est === 'avanco') { if (f.fase === 'aviso') this.poe(arma ? 'Sword_Dash' : 'Slide_Start', arma ? .02 + f.t * .5 : .05, 1, 0); else if (f.fase === 'corre') { const c = clipe('Sprint_Loop'); this.fase = (this.fase + dt * 2.1) % c.d; this.poe('Sprint_Loop', this.fase, 1, 0); if (arma) this.poe('Sword_Dash', .16, .85, 1); } }
      else if (est === 'impulso' && f.fase === 'golpe') { this.poe('Punch_Cross', .12 + Math.min(.4, f.t), 1, 0); }
      else if (est === 'impulso') { if (f.fase === 'corre') { const c = clipe('Sprint_Loop'); this.fase = (this.fase + dt * 2.6) % c.d; this.poe('Sprint_Loop', f.noArI ? .1 : this.fase, 1, 0); if (arma) this.poe('Sword_Dash', .16, .9, 1); } else this.poe(arma ? 'Sword_Dash' : 'Slide_Start', arma ? .03 : .05, 1, 0); }
      else if (est === 'confronto') this.poe('Sword_Idle', ar.t % 1.6, 1, 0);
      if (arma) this.poe('Sword_Idle', .2, 1, 1, f.canhota ? /^$/ : /(index|middle|ring|pinky|thumb).*_r$/);
      // pernas seguem o rumo real; tronco continua no alvo
      let rel = v > .5 ? difA(yaw, Math.atan2(this.vel.x, this.vel.z)) : 0; if (est === 'dash') rel = f.rumo || 0; else if (est === 'avanco' && f.fase === 'corre') rel = f.rumo * .45 || 0; else if (!/livre|defesa|carga|magia/.test(est)) rel = 0; this.tras = Math.abs(rel) > 1.75 && est !== 'dash'; if (Math.abs(rel) > 1.75) rel -= Math.sign(rel) * Math.PI; if (this.voo) rel = 0;
      this.warp += difA(this.warp, rel) * an(0, est === 'dash' ? 40 : 10); H.root.updateMatrixWorld(true); const wp = lim(this.warp, -1.3, 1.3); if (Math.abs(wp) > .03 && !ras) { this.gira('pelvis', UP, wp * .85); this.gira('spine_01', UP, -wp * .5); this.gira('spine_02', UP, -wp * .35); }
      // inclinações: impulso, recuo, corrida, fadiga
      const L = this.lean; let lx = 0, lz = 0, ly = 0, tr = 0; if (est === 'dash') { const e = Math.sin(lim((f.fase === 'recup' ? .16 + f.t : f.t) / .26) * Math.PI); lx = Math.cos(f.rumo) * .55 * e; lz = -Math.sin(f.rumo) * .5 * e; ly = -.2 * e; } else if (est === 'avanco') { if (f.fase === 'aviso') { lx = .35; ly = -.2; } else if (f.fase === 'corre') { lx = .5; lz = -lim((f.latAv || 0) * .07, -.55, .55); ly = -.14; } } else if (est === 'impulso') { const k = f.potI || 0; if (f.fase === 'carga') { lx = .3 + .22 * k; ly = -.14 - .16 * k; tr = .004 + k * .022; } else if (f.fase === 'corre') { lx = f.noArI ? 0 : .62; ly = -.12; } else { lx = -.12; ly = -.3 * lim(1 - f.t * 3); } } else if (est === 'carga') { const k = L.k || 0; lx = -.1 * k; ly = -.05 - .06 * k; tr = k * .012; } else if (est === 'defesa' && !arma) { lx = .12; ly = -.05; } else if (f.dor && est === 'livre' && !noAr && !ras) { const g = f.dor.g; if (f.dor.sup) { lx = .1; ly = -.46; } else { lx = .3 + .25 * g; ly = -.07 - .1 * g; tr = .006 + .006 * g; } }
      const kk = an(0, est === 'dash' ? 45 : 14); L.x += (lx - L.x) * kk; L.z += (lz - L.z) * kk; L.y += (ly - L.y) * kk; if (Math.abs(L.x) + Math.abs(L.z) > .01) { this.gira('pelvis', la, L.x * .6); this.gira('spine_01', la, L.x * .35); this.gira('pelvis', fr, L.z * .75); this.gira('spine_02', fr, L.z * .2); } if (tr) this.gira('spine_03', la, Math.sin(ar.t * 61) * tr);
      const I = this.imp; I.vx += (-I.x * 190 - I.vx * 17) * dt; I.vz += (-I.z * 190 - I.vz * 17) * dt; I.vy += (-I.y * 190 - I.vy * 17) * dt; I.x = lim(I.x + I.vx * dt, -.7, .7); I.z = lim(I.z + I.vz * dt, -.6, .6); I.y = lim(I.y + I.vy * dt, -.7, .7); if (Math.abs(I.x) + Math.abs(I.z) + Math.abs(I.y) > .004) { this.gira('spine_02', la, I.x * .7); this.gira('spine_02', fr, I.z * .7); this.gira('spine_03', UP, I.y * .6); this.gira('Head', la, I.x * .8); this.gira('Head', fr, I.z * .6); }
      const cans = lim(1 - f.vigor / 40) * (est === 'livre' ? 1 : .3); if (cans > .02) this.gira('spine_02', la, cans * (.16 + Math.sin(ar.t * 6.5) * .05));
      // pernas feridas
      if (!ras && E.locomo !== 'normal') { const dl = E.perna === 'E' ? 1 : -1, forte = E.locomo === 'manca' ? 1 : .45, ph = Math.sin(ar.t * (4.2 + v * 1.2)); this.gira('pelvis', fr, dl * (.1 + (v > .4 ? .1 * Math.max(0, ph) : .02)) * forte); this.gira('spine_02', fr, -dl * .1 * forte); L.manca = (v > .4 ? Math.max(0, ph) * -.09 : -.03) * forte; } else L.manca = 0;
      H.corpo.position.y = (L.y + (L.manca || 0)) * (1 - this.wRas); const flex = -(L.y + (L.manca || 0));
      if (this.wRas > .01) this.rasteja(dt, ar, v, fr, la, UP); else if (H.corpo.rotation.x && est !== 'voa') { H.corpo.rotation.x = 0; H.corpo.position.z = 0; }
      H.root.updateMatrixWorld(true);
      if (flex > .02 && this.wRas < .5 && !noAr) { this.wJoe += ((f.dor?.sup && est === 'livre' ? 1 : 0) - this.wJoe) * an(0, 7); if (this.wJoe > .02) this.ajoelha(flex, fr, la, UP); else this.dobraPernas(flex, fr, la); } else this.wJoe = 0;
      if (this.afunda > .003) { H.corpo.position.y -= this.afunda; H.root.updateMatrixWorld(true); } // pés entrando no chão durante a carga do impulso
      if (est === 'defesa' && !arma) for (const [l, sd] of [['l', 1], ['r', -1]]) { if (sd > 0 ? E.foraE : E.foraD) continue; this.pos('neck_01', _v); _v.addScaledVector(fr, .34).addScaledVector(la, sd * .1).addScaledVector(UP, .1); this.ik(l, _v.clone(), la.clone().multiplyScalar(sd * .5).addScaledVector(UP, -1), sua(f.t * 9)); }
      if (est === 'confronto') this.confronta(ar, fr, la, UP);
      if (arma && N.catArma(f).duasMaos && !E.dupla && est !== 'magia' && !this.magia && est !== 'saca') { const m = f.canhota ? 'r' : 'l', d = f.canhota ? 'l' : 'r'; this.cabo(d, -.2, _p); this.ik(m, _p.clone(), la.clone().multiplyScalar(m === 'l' ? .8 : -.8).addScaledVector(UP, -.7), .95); }
      if (est === 'saca' && !f.trocou) { const c = this.bainha?.(); if (c) this.ik(f.canhota ? 'l' : 'r', c, la.clone().multiplyScalar(f.canhota ? 1 : -1).addScaledVector(fr, -.3), sua(f.t / .2)); }
      if (AR) this.arco(AR, G, fr, la, UP, E); else if (H.corpo.rotation.y || this.gin) { this.gin = 0; H.corpo.rotation.y = H.corpo.rotation.z = 0; if (est !== 'voa' && this.wRas < .01) { H.corpo.rotation.x = 0; H.corpo.position.x = H.corpo.position.z = 0; } }
      if (est === 'dash') this.salta(fr, la, UP);
      if (est === 'impulso' && f.fase === 'corre' && f.noArI) { this.gin = 1; H.corpo.rotation.x = Math.acos(lim(f.dirI.y, -1, 1)) * .85; } // no ar o corpo aponta para onde vai
      if (est === 'voa' && !noAr) { H.corpo.rotation.x = -.95 * sua(f.t / .25); H.corpo.position.y = .25; } else if (est === 'voa') H.corpo.rotation.x = -.6 * sua(f.t / .25);
      this.sofre(dt, ar, E, fr, la, UP);
      // transição
      if (this.tr < 1) { this.tr = Math.min(1, this.tr + dt / this.TR); const w = sua(this.tr); if (w < 1) { for (let i = 0; i < this.L.length; i++) this.L[i].quaternion.slerpQuaternions(this.de[i], _q.copy(this.L[i].quaternion), w); B.pelvis.position.lerpVectors(this.pDe, _p.copy(B.pelvis.position), w); } }
      // pausa curta de impacto: só na aparência de quem bateu e de quem levou
      if (this.hs > 0) { this.hs -= dt; for (let i = 0; i < this.L.length; i++) this.L[i].quaternion.slerpQuaternions(this.disp[i], _q.copy(this.L[i].quaternion), .18); }
      for (let i = 0; i < this.L.length; i++) this.disp[i].copy(this.L[i].quaternion); this.pDisp.copy(B.pelvis.position); H.root.updateMatrixWorld(true); this.leOssos();
    }
    // dash: para trás, salto de costas com os joelhos recolhidos e os olhos no rival; para o lado, passo deitado; de quem caiu, cambalhota de volta para o pé
    salta(fr, la, UP) {
      const f = this.f, H = this.H, re = Math.cos(f.rumo || 0), ld = Math.sin(f.rumo || 0), D0 = D.REGRAS.dash, t = f.fase === 'recup' ? D0.dur + f.t : f.t, u = lim(t / (D0.dur + D0.recup)), arc = Math.sin(Math.PI * u), tras = lim(-re * 1.4), lado = Math.abs(ld) * (1 - tras), alto = this.noAr ? 0 : tras * .62 + lado * .16 + (f.deCaido ? .5 : 0), hop = arc * alto, vira = f.deCaido ? -6.28319 * u * (re < -.2 || Math.abs(re) < .2 ? 1 : -1) : 0, Hc = .95;
      H.corpo.rotation.x = vira + (f.deCaido ? 0 : -.3 * tras * Math.sin(Math.PI * Math.min(1, u * 1.5))); const c = Math.cos(H.corpo.rotation.x), s = Math.sin(H.corpo.rotation.x); H.corpo.position.y = Hc - Hc * c + hop - .16 * lado * arc - (1 - tras) * (1 - lado) * .2 * arc; H.corpo.position.z = -Hc * s; this.gin = 1; H.root.updateMatrixWorld(true);
      if (this.noAr || f.deCaido) return;
      for (const [l, sd] of [['l', 1], ['r', -1]]) { const a = this.B['thigh_' + l], b = this.B['calf_' + l], k = this.B['foot_' + l], abre = ld * sd > 0 ? 1 : -1, al = new T.Vector3(f.p.x, f.p.y + .07, f.p.z);
        if (tras > .3) al.addScaledVector(fr, (sd > 0 ? .34 : .1) + .25 * (1 - u) - .1).addScaledVector(la, sd * .15).addScaledVector(UP, hop * (sd > 0 ? 1.25 : .95) + .14 * arc);
        else if (lado > .6) al.addScaledVector(la, sd * .12 + ld * (abre > 0 ? .55 : -.35) * arc).addScaledVector(fr, sd * .1).addScaledVector(UP, hop * (abre > 0 ? 1.6 : .5)); else return;
        k.getWorldPosition(_v); _v.lerp(al, .9); GE.ik(a, b, k, _v.clone(), fr.clone().addScaledVector(la, sd * .25), 1); }
      if (tras > .3) { this.gira('Head', la, -.12); this.gira('spine_02', la, .22 * arc); }
    }
    // corte em arco com as duas mãos: tronco acompanha a lâmina, pernas em base larga
    arco(A, G, fr, la, UP, E) {
      const f = this.f, H = this.H, m = f.canhota ? -1 : 1, sw = Math.sin(A.th) * Math.cos(A.rot) * m, vert = Math.sin(A.th) * Math.sin(A.rot), quad = Math.sin(A.th * .6 + (A.ativo ? .5 * Math.sign(A.th || 1) : 0)) * Math.cos(A.rot) * m, fim = f.fimG ? f.fimG[2] : 1, sai = f.est === 'ataque' ? 1 - sua((f.uG - f.tEnc) / Math.max(.05, fim - f.tEnc)) : 1, pr = f.uG < G.janelas[0][0] ? A.p : 1, pe = G.arco.serie ? (A.i % 2 ? -1 : 1) : G.arco.pe;
      const noAr = this.noAr || A.salto > .12, baixa = (.1 + .07 * pr + A.fundo * .75) * sai * (noAr ? 0 : 1), esc = H.corpo.scale?.y || 1;
      /* o corpo inteiro gira em torno da cintura: cambalhota (vira) e inclinação (lean); o salto sobe tudo junto */
      const fr0 = fr.clone(), la0 = la.clone(), cx = Math.cos(A.vira), sx = Math.sin(A.vira), lz = -A.lean * m * sai, cz = Math.cos(lz), sz = Math.sin(lz), Hc = 1.02;
      H.corpo.rotation.set(A.vira, A.giro, lz); /* R = Rx·Ry·Rz */ { const a = { x: -sz * Hc, y: cz * Hc, z: 0 }, cy = Math.cos(A.giro), sy = Math.sin(A.giro), b = { x: a.x * cy, y: a.y, z: -a.x * sy }, d = { x: b.x, y: b.y * cx - b.z * sx, z: b.y * sx + b.z * cx }; H.corpo.position.set(-d.x, Hc - d.y + A.salto * sai - baixa, -d.z); } this.gin = 1; H.root.updateMatrixWorld(true);
      const tx = (w) => { if (!A.vira && !A.salto) return w; const x = w.x - f.p.x, y = w.y - f.p.y - Hc, z = w.z - f.p.z, F = x * fr0.x + z * fr0.z, L = x * la0.x + z * la0.z, y2 = y * cx - F * sx, F2 = y * sx + F * cx; return w.set(f.p.x + fr0.x * F2 + la0.x * L, f.p.y + Hc + y2 + A.salto * sai, f.p.z + fr0.z * F2 + la0.z * L); }, td = (w) => { if (!A.vira) return w; const F = w.x * fr0.x + w.z * fr0.z, L = w.x * la0.x + w.z * la0.z, y2 = w.y * cx - F * sx, F2 = w.y * sx + F * cx; return w.set(fr0.x * F2 + la0.x * L, y2, fr0.z * F2 + la0.z * L); }; void esc; if (A.giro) { const s = Math.sin(A.giro), c = Math.cos(A.giro), x = fr.x * c + fr.z * s, z = -fr.x * s + fr.z * c; fr = new T.Vector3(x, 0, z); la = new T.Vector3(z, 0, -x); }
      const U2 = td(UP.clone()), l2 = td(la.clone());
      this.gira('pelvis', U2, quad * .5 * sai); this.gira('spine_01', U2, sw * .22 * sai); this.gira('spine_02', U2, sw * .28 * sai); this.gira('spine_03', U2, sw * .2 * sai); this.gira('spine_01', l2, (.12 + (A.ativo || A.q >= 1 ? .2 : -.06) - vert * .16) * sai); this.gira('spine_02', l2, -vert * .2 * sai); this.gira('Head', U2, -sw * .75 * sai);
      if (noAr && !this.noAr) for (const [l, sd] of [['l', 1], ['r', -1]]) { /* no ar: um joelho recolhe, a outra perna estende para trás */ const fren = sd === pe, a = this.B['thigh_' + l], b = this.B['calf_' + l], c = this.B['foot_' + l], k = lim(A.salto * 1.6), al = tx(new T.Vector3(f.p.x, f.p.y, f.p.z).addScaledVector(fr, fren ? .3 : -.42).addScaledVector(la, sd * .13).addScaledVector(UP, (fren ? .46 : .2) * k + .06)); c.getWorldPosition(_v); _v.lerp(al, sai * .95); GE.ik(a, b, c, _v.clone(), td(fr.clone().addScaledVector(la, sd * .3)), 1); }
      else if (!this.noAr) for (const [l, sd] of [['l', 1], ['r', -1]]) { const fren = sd === pe, a = this.B['thigh_' + l], b = this.B['calf_' + l], c = this.B['foot_' + l]; c.getWorldPosition(_v); const al = new T.Vector3(f.p.x, _v.y + baixa, f.p.z).addScaledVector(fr, (fren ? .42 + A.fundo * .7 : -.46 - A.fundo * .9) * (.55 + .45 * pr)).addScaledVector(la, sd * .15); if (!fren) al.y += .03; _v.lerp(al, sai * .95); GE.ik(a, b, c, _v.clone(), fr.clone().addScaledVector(la, sd * .35), 1); }
      const p = tx(new T.Vector3(f.p.x, f.p.y, f.p.z).addScaledVector(la, A.mx * m).addScaledVector(UP, A.my - (f.est === 'executa' ? 0 : baixa)).addScaledVector(fr, A.mz)), d = td(la.clone().multiplyScalar(A.dx * m).addScaledVector(UP, A.dy).addScaledVector(fr, A.dz).normalize()), hm = f.canhota ? 'l' : 'r', ho = f.canhota ? 'r' : 'l', b = this.B['hand_' + hm];
      this.ik(hm, p, la.clone().multiplyScalar(-m * .8).addScaledVector(UP, -.8), sai); this.aponta(hm, d, sai); this.cabo(hm, 0, _p); _p.sub(p); // leva o cabo, e não o pulso, ao ponto do arco
      this.ik(hm, p.clone().sub(_p), la.clone().multiplyScalar(-m * .8).addScaledVector(UP, -.8), sai); this.aponta(hm, d, sai);
      if (!(f.canhota ? E.foraD : E.foraE) && !G.arco.fura) { this.cabo(hm, -.15, _p); this.ik(ho, _p.clone(), la.clone().multiplyScalar(m * .7).addScaledVector(UP, -.8), sai * .95); }
    }
    leOssos() { const o = this.f.ossos; for (const k of OSSOS) { const e = this.B[k].matrixWorld.elements, q = o[k]; q.x = e[12]; q.y = e[13]; q.z = e[14]; } _v.copy(this.topo).applyMatrix4(this.B.Head.matrixWorld); o.topo.x = _v.x; o.topo.y = _v.y; o.topo.z = _v.z; }
    // de joelhos: o pé da frente fica plantado e o joelho de trás encosta no chão
    ajoelha(q, fr, la, UP) { const w = this.wJoe, y0 = this.f.p.y; for (const [l, sd] of [['l', 1], ['r', -1]]) { const a = this.B['thigh_' + l], b = this.B['calf_' + l], c = this.B['foot_' + l]; c.getWorldPosition(_v); _v.y += q; const al = new T.Vector3(this.f.p.x, y0 + (sd > 0 ? .1 : .1), this.f.p.z).addScaledVector(fr, sd > 0 ? .3 : -.5).addScaledVector(la, sd * .14); _v.lerp(al, w); GE.ik(a, b, c, _v.clone(), fr.clone().addScaledVector(la, sd * .2).addScaledVector(UP, sd > 0 ? .5 : -.9), 1); } }
    // ponto exato da ferida no mundo; sem marca, o meio da parte atingida
    ferida(reg, o) { const F = this.ferP; return F ? o.copy(F.p).applyMatrix4(this.B[F.osso].matrixWorld) : this.toco(reg, o); }
    // agacha sem afundar os pés
    dobraPernas(q, fr, la) { for (const l of ['l', 'r']) { const a = this.B['thigh_' + l], b = this.B['calf_' + l], c = this.B['foot_' + l]; c.getWorldPosition(_v); _v.y += q; GE.ik(a, b, c, _v.clone(), fr.clone().addScaledVector(la, l === 'l' ? .25 : -.25), 1); } }
    cabo(m, z, o) { return o.set(m === 'r' ? -.035 : .035, .1, z).applyMatrix4(this.B['hand_' + m].matrixWorld); }
    confronta(ar, fr, la, UP) {
      const f = this.f, c = ar.confrontoDe(f); if (!c) return; const eu = c.a === f.id, sg = eu ? 1 : -1, m = f.canhota ? 'l' : 'r', C = D.REGRAS.confronto, al = N.defArma(f).alcance; if (this.cn !== c.n || this.cid !== c.id) { this.vAnt = this.cid === c.id ? this.vAt : null; this.vAt = VARC[c.var % 6]; this.cn = c.n; this.cid = c.id; }
      const V = this.vAt, W = this.vAnt || V, u = c.t / c.dur, k = sua(u / .3), a = mix(W[0], V[0], k), av = mix(W[1], V[1], k), h = mix(W[2], V[2], k), x = this.outro; if (!x) return;
      // recua a lâmina antes da batida e bate exatamente no instante do ritmo
      const antes = u < C.alvo ? sua((u - .12) / .3) * (1 - sua((u - C.alvo + .13) / .13)) : 0, abreL = antes * .2, treme = u > C.alvo || antes < .1 ? Math.sin(ar.t * 71 + sg) * .008 : 0, P = new T.Vector3((f.p.x + x.p.x) / 2, (f.p.y + x.p.y) / 2 + h, (f.p.z + x.p.z) / 2).addScaledVector(fr, -sg * c.forca * .14 * sg * (eu ? -1 : 1) + treme);
      if (eu) { c.ponto.x = P.x; c.ponto.y = P.y; c.ponto.z = P.z; } const ld = f.canhota ? -1 : 1; const dir = UP.clone().multiplyScalar(Math.cos(a)).addScaledVector(la, Math.sin(a) * ld).addScaledVector(fr, av).normalize(), alvo = P.clone().addScaledVector(dir, -al * .52).addScaledVector(fr, -abreL).addScaledVector(UP, abreL * .3);
      this.gira('spine_01', la, .12 - antes * .14); this.gira('spine_03', UP, (V[0] > 0 ? -1 : 1) * .12 * antes); const b = this.B['hand_' + m]; const w = sua(this.tk / .1); alvo.sub(_v.set(m === 'r' ? -.035 : .035, .1, 0).applyQuaternion(b.getWorldQuaternion(_q))); this.ik(m, alvo, la.clone().multiplyScalar(-ld).addScaledVector(UP, -.8), w); this.cabo(m, 0, _p); this.aponta(m, dir.copy(P).addScaledVector(fr, -abreL).sub(_p).normalize(), w);
      if (!N.efeitos(f).foraE && !f.canhota) { this.cabo(m, -.13, _p); this.ik('l', _p.clone(), la.clone().addScaledVector(UP, -.6), w * .9); }
    }
    rasteja(dt, ar, v, fr, la, UP) {
      const w = this.wRas, H = this.H, f = this.f; H.corpo.rotation.x = w * 1.45; H.corpo.position.y = .16 * w; H.corpo.position.z = -.85 * w; H.root.updateMatrixWorld(true); this.gira('neck_01', la, -.5 * w); this.gira('Head', la, -.6 * w); this.gira('spine_02', la, -.18 * w); const E = N.efeitos(f), ph = ar.t * (1.6 + v * 5); if (f.est !== 'livre') return;
      for (const [l, sd] of [['l', 1], ['r', -1]]) { if (sd > 0 ? E.foraE : E.foraD) continue; const s = Math.sin(ph + (sd > 0 ? 0 : Math.PI)); this.pos('upperarm_' + l, _v); _v.addScaledVector(fr, .3 + s * .16 * lim(v * 4)).addScaledVector(la, sd * .1); _v.y = f.p.y + .05 + Math.max(0, Math.cos(ph + (sd > 0 ? 0 : Math.PI))) * .1 * lim(v * 4); this.ik(l, _v.clone(), la.clone().multiplyScalar(sd).addScaledVector(UP, .4), w); }
    }
    // reação de trauma: olha para o membro perdido e segura o ferimento enquanto sangra
    sofre(dt, ar, E, fr, la, UP) {
      const f = this.f, t = this.trauma, dr = f.dor, TD = Math.max(2.2, t?.dur || 0); if (t) { t.t += dt; if (t.t > TD) this.trauma = null; } const g = f.sangra.find(s => s.grave), reg = t ? t.regiao : dr ? dr.regiao : g?.regiao, ok = reg && !/pescoco|cabeca/.test(reg) && f.regioes[reg]; if (!ok) { this.wFer *= Math.exp(-8 * dt); this.wFer2 *= Math.exp(-8 * dt); return; }
      const perdeu = f.regioes[reg].perdido; if (perdeu) this.toco(reg, _p); else this.ferida(reg, _p); const alvo = _p.clone(), olha = dr?.sup ? .12 : t ? Math.sin(lim(t.t / TD) * Math.PI) ** .5 : .25; this.pos('Head', _v); const d = alvo.clone().sub(_v).normalize(), yawR = lim(Math.atan2(d.dot(la), Math.max(.15, d.dot(fr))), -1, 1), pit = lim(Math.asin(-d.y), -.2, .9); this.gira('neck_01', UP, yawR * .4 * olha); this.gira('Head', UP, yawR * .45 * olha); this.gira('Head', la, pit * (dr ? .4 : .6) * olha);
      if (t && t.t < 1.1) this.gira('spine_02', la, (dr ? .12 : .3) * Math.sin(t.t / 1.1 * Math.PI)); if (dr) { const so = Math.sin(ar.t * 5.4) * .5 + Math.sin(ar.t * 8.7) * .5; this.gira('spine_02', la, .03 * so); this.gira('Head', fr, .035 * Math.sin(ar.t * 13)); if (dr.sup) this.gira('Head', la, -.3 + .08 * so); } // respiração curta, corpo tremendo
      const est = f.est, livre = /livre|estanca|aparado|atordoado/.test(est) && !this.magia; let m = /E$/.test(reg) ? 'r' : /D$/.test(reg) ? 'l' : (_v2.copy(alvo).sub(f.p).dot(la) > .02 ? 'l' : 'r'); if (f.armas.mao && !/^(braco|mao)/.test(reg)) m = f.canhota ? 'r' : 'l'; if (m === 'l' ? E.foraE : E.foraD) { if (reg !== 'torso') return; m = m === 'l' ? 'r' : 'l'; if (m === 'l' ? E.foraE : E.foraD) return; } const baixo = /perna|pe[ED]/.test(reg) && _p.y < f.p.y + .45, ocupada = f.armas.mao && m === (f.canhota ? 'l' : 'r');
      const alvoW = livre && !ocupada && !baixo && this.wRas < .3 ? (est === 'estanca' || dr ? 1 : t ? .95 : .7) : 0; this.wFer += (alvoW - this.wFer) * (1 - Math.exp(-7 * dt)); const pol = (l) => la.clone().multiplyScalar(l === 'l' ? 1 : -1).addScaledVector(UP, -.8);
      if (this.wFer > .02) { // a palma cobre a ferida: o pulso fica um pouco para fora, do lado do cotovelo
        this.pos('upperarm_' + m, _v2); alvo.lerp(_v2, perdeu ? 0 : .12); this.ik(m, alvo, pol(m), this.wFer); if (this.ferP && this.wFer > .8 && !this.sujouM && M.gore.modo !== 'desligada') { this.sujouM = 1; M.gore.pinta(this, 'hand_' + m, this.pos('hand_' + m, _v2).clone(), .13, 0, .9); } }
      // a outra mão: aberta na direção de quem ataca, pedindo que pare; ou por cima da primeira, quando a dor é muita
      const o = m === 'l' ? 'r' : 'l', temO = !(o === 'l' ? E.foraE : E.foraD) && !(f.armas.mao && o === (f.canhota ? 'l' : 'r')); this.wFer2 += ((temO && dr && est === 'livre' && (dr.sup || dr.g > .55 && !baixo && reg === 'torso') ? 1 : 0) - this.wFer2) * (1 - Math.exp(-5 * dt)); if (this.wFer2 < .02 || !temO) return; if (dr?.sup) { const so = o === 'l' ? 1 : -1; this.pos('neck_01', _v); _v.addScaledVector(fr, .5 + .03 * Math.sin(ar.t * 3)).addScaledVector(la, so * .3 + .012 * Math.sin(ar.t * 21)).addScaledVector(UP, -.14 + .02 * Math.sin(ar.t * 2.3)); this.sup0 = 1; } else { this.pos('hand_' + m, _v); _v.addScaledVector(UP, .05).addScaledVector(fr, .03); } this.ik(o, _v.clone(), pol(o), this.wFer2 * .95);
      if (dr?.sup) { this.pos('hand_' + o, _v2); this.gira('hand_' + o, la, -1.1 * this.wFer2); }
    }
  };
})();
