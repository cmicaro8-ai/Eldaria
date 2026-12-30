// ELDÁRIA · MOTOR das magias novas: preparação, execução, impacto e fim de cada uma, no mesmo ciclo das de fogo.
// Uma magia é um conjunto de funções: prep (enquanto conjura), solta (o instante em que sai), vive (cada quadro; devolve true quando acabou), limpa (se for cortada).
(function () {
  const M = window.MAGIAS3, K = M.K, { V, lim, mix, sm, rn, TAU } = K; let J, G, P;
  const E = M.E = { D: {}, tiros: [], extra: [] };
  const COR = { agua: 0x5fc4f0, terra: 0xffb050, vento: 0x8ff0c8 }, LUZ = { agua: 0x4fb8ff, terra: 0xffa040, vento: 0x7fe8bc };
  // ---------- direção e lugares
  E.fr = () => V(J.mira().d.x, 0, J.mira().d.z).normalize(); E.corpo = (h = 1.1) => V(P.x, P.y + h, P.z); E.lado = () => J.lado(); E.osso = (b) => J.peg(b, V());
  E.maos = () => { const a = E.osso('hand_l'), b = E.osso('hand_r'); return [a, b, a.clone().add(b).multiplyScalar(.5)]; };
  E.dir = (c, alc) => { J.peg('hand_l', J.maoL); return J.dirMao(c, alc || c.pw.alc).clone(); };
  E.olha = (d) => { P.olhar = Math.atan2(d.x, d.z); };
  E.luz = (p, el, I, R = 14) => J.EF.luz(p, LUZ[el], I, R);
  E.clarao = (p, el, I, t, R) => J.clarao(p, I, t, R, LUZ[el]);
  // inimigo de verdade: não caça aldeão nem aliado
  E.hostil = (a) => { if (!K.vivo(a) || a.time === 'v') return false; const q = a.q; if (q) { const f = J.MAR?.f; return !(q.time === f?.time) && !(q.povo && !q.hostil?.has(f?.id)); } return true; };
  E.inimigos = (p, R, max = 99, dy = 14) => K.alvos(p, R, 99, dy).filter(E.hostil).slice(0, max);
  E.perto = (p, R) => E.inimigos(p, R, 1)[0] || null;
  E.anel = (c, o) => { const q = new J.Circulo({ cor: K.TINTA[c.elem], tForma: .3, tDis: .6, vel: 1.6, ...o }); c.circ.push(q); return q; };
  E.QD = () => { const q = new J.THREE.Quaternion(); return q.setFromUnitVectors(V(0, 0, 1), V(0, 1, 0)); };
  E.chaoC = (c, p, R, o) => E.anel(c, { tipo: 5, R, p: V(p.x, p.y + .12, p.z), q: E.QD(), chao: G.zone === 'mundo', cacos: 0, ...o });
  // ---------- tiro: anda, acerta alvos (até 'fura'), respeita parede, terreno e barreira inimiga
  E.tiro = (c, o) => { const t = { c, p: V(), d: V(0, 0, 1), vel: 40, alc: 60, r: .2, fura: 1, foi: 0, t: 0, ja: new Set(), npc: J.M6.npc.atual(), ...o }; t.d.normalize(); E.tiros.push(t); return t; };
  let seg, pt;
  // o que nasceu da magia de outro (npc) continua contando como dele até acabar
  const com = (npc, fn) => npc ? J.M6.npc.dentro(npc, fn) : fn();
  function passoTiros(dt) { for (let i = E.tiros.length - 1; i >= 0; i--) { const t = E.tiros[i]; if (t) com(t.npc, () => umTiro(t, i, dt)); } }
  function umTiro(t, i, dt) {
    for (let v = 0; v < 1; v++) {
      if (t.at > 0) { t.at -= dt; t.antes?.(t, dt); continue; } t.t += dt;
      if (t.segue) { const a = t.segue; if (!K.vivo(a)) t.segue = null; else { K.meio(a, pt); seg.copy(pt).sub(t.p).normalize(); t.d.lerp(seg, 1 - Math.exp(-(t.giro || 6) * dt)).normalize(); } }
      if (t.g) { t.d.multiplyScalar(t.vel); t.d.y -= t.g * dt; t.vel = t.d.length(); t.d.normalize(); }
      const l = Math.min(t.vel * dt, t.alc - t.foi), a = t.p, b = V().copy(a).addScaledVector(t.d, l); let fim = 0;
      const L = []; for (const q of G.alvos) { if (!K.vivo(q) || t.ja.has(q) || t.so && !t.so(q)) continue; pt.set(q.p.x - a.x, 0, q.p.z - a.z); const s = lim((pt.x * t.d.x + pt.z * t.d.z) / Math.max(1e-6, t.d.x * t.d.x + t.d.z * t.d.z), 0, l), x = a.x + t.d.x * s - q.p.x, z = a.z + t.d.z * s - q.p.z, y = a.y + t.d.y * s; if (x * x + z * z < (t.r + q.r) ** 2 && y > q.p.y - t.r - (t.alto || 0) && y < q.p.y + q.h + t.r + (q.alto || 0)) L.push([s, q]); } L.sort((x, y) => x[0] - y[0]);
      const h = l > 1e-4 ? J.percorre(a, t.d, l, Math.min(t.r, .3), { semAlvo: true, semAgua: t.semAgua, semArv: t.semArv, semCorpo: 1, passo: Math.min(.4, Math.max(.15, t.r)) }) : null, bar = J.intercepta(a, b, t.r, 'a'), sm_ = Math.min(h ? h.s : 1e9, bar ? bar.t * l : 1e9);
      for (const [s, q] of L) { if (s > sm_) break; t.ja.add(q); pt.copy(a).addScaledVector(t.d, s); t.bate?.(q, pt.clone(), t); if (--t.fura <= 0) { fim = 1; b.copy(pt); break; } }
      if (!fim && sm_ < 1e8) { fim = 1; b.copy(a).addScaledVector(t.d, sm_); if (bar && bar.t * l <= sm_) bar.b.recebe(t.dano || 30, { p: b.clone(), d: t.d, elem: t.c.elem, grau: t.c.pw.grau || 1 }); t.bate?.(null, b.clone(), t); }
      t.p.copy(b); t.foi += l; if (fim || t.foi >= t.alc - 1e-3) { if (!fim) t.some?.(t); E.tiros.splice(i, 1); t.fora = 1; continue; } t.des?.(t, dt);
    }
  }
  // efeitos soltos que continuam depois da magia: f(t, dt, u) até durar
  E.dura = (d, f, fim) => { E.extra.push({ d, t: 0, f, fim, npc: J.M6.npc.atual() }); };
  E.adia = (d, f) => E.extra.push({ d, t: 0, f: null, fim: f, npc: J.M6.npc.atual() });
  // corta projéteis inimigos num raio; fortes só perdem força
  E.cortaTiros = (p, R, ate = 60, o = {}) => { let n = 0; for (const h of [...J.CO.hostis]) if (h.time !== 'a' && h.p.distanceTo(p) < R) { if ((h.dano || 0) <= ate) { K.FXE[o.el || 'vento'](h.p, .4); h.fim(); n++; } else if (!h.cortado) { h.cortado = 1; h.dano *= .5; } } return n; };
  // quem conjura desliza sem atravessar nada
  E.desliza = (d, dist) => { const n = Math.max(1, Math.ceil(dist / .12)), h = dist / n; for (let i = 0; i < n; i++) { const x = P.x, z = P.z, g0 = G.zone === 'mundo' ? J.hAt(x, z) : 0; P.x += d.x * h; P.z += d.z * h; const r = J.resolve(P, .34), an = Math.hypot(P.x - x, P.z - z); if (G.zone === 'mundo' && P.est !== 'voo' && J.hAt(P.x, P.z) - g0 > h * 1.3 && P.y - g0 < .5) { P.x = x; P.z = z; return false; } if (P.est !== 'voo' && P.gr) { const g = J.chao(P.x, P.z, P.y + .3); if (P.y - g < .7) P.y = g; } if (r && an < h * .35) return false; } return true; };
  E.brilha = (c, k = 1.6) => { for (const q of c.circ) q.bate(k); };
  // sobe um corpo devagar (gêneses): usa o mesmo estado de levitação das supremas de fogo
  E.levita = (c, h) => { c.y0 = P.y; c.est0 = P.est; P.soltar(); P.est = 'magia'; P.magY = P.y + .02; c.sob = Math.max(0, Math.min(h, J.teto(P.x, P.z, P.y + 1) - P.y - 2.3)); c.lev = 1; K.som('levita', null, .6, 1, { eco: .3 }); };
  E.flutua = (c, f) => { if (c.lev) P.magY = c.y0 + c.sob * sm(0, 1, f) + Math.sin(G.time * 1.5) * .06; };
  E.desce = (c) => { if (!c.lev) return; c.lev = 0; if (P.est !== 'magia') return; if (c.est0 === 'voo') P.est = 'voo'; else { P.est = 'ar'; P.gr = false; } P.vy = 0; };
  // céu próprio: escurece sem avermelhar. tom 0 água, 1 terra, 2 vento, 3 esmeralda claro
  E.ceu = (al, tom) => { if (al > .01) K.esfera(J.U.uCam.value.isVector3 ? J.U.uCam.value : E.corpo(), 900, 'ceu', { al, esp: tom, mole: 0 }); };
  E.cine = (pl) => { if (J.CI.modo > 0) J.toca2(pl, null, 2.6); };
  E.plano = (d, f, o = {}) => ({ d, mole: 5, ...o, f(k, t, q) { const [p, a, fov] = f(k, t); J.cc2(q, p, a, fov || 62); } });

  // ---------- gestos: cada um tem o seu; al/ar são as mãos esquerda e direita
  const gestos = () => { const q = (t0, t1, t) => sm(t0, t1, t), S = (o, l, r) => { o.set(o.al, o.sL, ...l); o.set(o.ar, o.sR, ...r); }, X = (a, b, k) => a.map((v, i) => mix(v, b[i], k)); Object.assign(J.POSE, {
    nPalma: { v: 22, tr: [3, 0], f: (o) => { o.al.copy(o.sL).addScaledVector(o.d, .58 - o.rec * .28); o.set(o.ar, o.sR, -.22, -.34, -.10); } },
    nCorte: { v: 34, tr: [6, 2], f: (o) => { const k = q(0, .2, o.tm); S(o, X([.5, .42, .08], [-.45, -.30, .34], k), X([-.2, -.3, .1], [-.42, -.2, -.24], k)); } },
    nCorteP: { v: 18, tr: [-4, -3], f: (o) => S(o, [.46, .44, -.02], [-.2, -.24, .22]) },
    nBolha: { v: 10, tr: [6, 8], f: (o) => { const k = o.ten, g = .20 - k * .06; S(o, [-.12 + g * .5, -.18 + o.j * 2, .36], [.12 - g * .5, -.18 + o.j2 * 2, .36]); } },
    nAbre: { v: 30, tr: [-9, -8], f: (o) => S(o, [.52, .10, .22], [-.52, .10, .22]) },
    nSolo: { v: 12, tr: [34, 10], f: (o) => S(o, [-.02, -.52, .34], [.02, -.52, .34]) },
    nSoco: { v: 32, tr: [16, 4], f: (o) => { const k = q(0, .16, o.tm); S(o, X([.24, .30, -.18], [-.06, -.02, .58], k), X([-.2, -.2, .24], [-.26, -.34, -.10], k)); } },
    nArma: { v: 14, tr: [-8, 2], f: (o) => S(o, [.22, .34 + o.j, -.16], [-.14, -.10, .34]) },
    nAlto: { v: 9, tr: [-10, -16], f: (o) => S(o, [.20, .54 + o.bo + o.j, .10], [-.20, .54 - o.bo + o.j2, .10]) },
    nDesce: { v: 28, tr: [24, 6], f: (o) => { const k = q(0, .22, o.tm); S(o, X([.18, .54, .08], [.04, -.34, .44], k), X([-.18, .54, .08], [-.04, -.34, .44], k)); } },
    nCruza: { v: 26, tr: [4, 6], f: (o) => S(o, [-.20, -.02 + o.j, .34], [.20, -.06 + o.j2, .30]) },
    nPeito: { v: 9, tr: [0, 4], f: (o) => S(o, [-.12, -.16 + o.bo, .24], [.12, -.20 - o.bo, .24]) },
    nEmpurra: { v: 30, tr: [12, -2], f: (o) => S(o, [-.03, -.02, .58], [.03, -.02, .58]) },
    nChama: { v: 9, tr: [-6, -8], f: (o) => S(o, [.42, .22 + o.bo + o.j, .26], [-.42, .22 - o.bo + o.j2, .26]) },
    nRege: { v: 8, tr: [-2, -4], f: (o) => { const a = o.T * 1.5; S(o, [.34 + Math.sin(a) * .14, .08 + Math.cos(a) * .22, .30], [-.34 - Math.sin(a + 1.8) * .14, .08 + Math.cos(a + 1.8) * .22, .30]); } },
    nInspira: { v: 6, tr: [-16, -14], f: (o) => S(o, [.30, -.16, -.16], [-.30, -.16, -.16]) },
    nBracos: { v: 7, tr: [-8, -12], f: (o) => S(o, [.55, .14 + o.bo, .05], [-.55, .14 - o.bo, .05]) },
    nTrono: { v: 9, tr: [-4, -2], f: (o) => S(o, [.30, -.20, .28], [-.30, -.20, .28]) },
    nCorre: { v: 20, tr: [18, -6], f: (o) => S(o, [.18, -.30, -.30], [-.18, -.30, -.30]) },
    nPrende: { v: 20, tr: [-2, 2], f: (o) => { const k = q(0, .35, o.tm); S(o, X([.30, .02, .50], [.04, -.06, .38], k), X([-.26, -.30, .05], [-.10, -.16, .28], k)); } }
  }); };

  // ---------- ciclo comum
  const def = E.def = (id, d) => { E.D[id] = d; };
  const zona = (c, f) => { const R = c.pw.R || c.pw.w * .5 || 3; K.disco(c.c, R, 'zona', { form: Math.min(1, f * 2.5), al: .9, a: K.TINTA[c.elem] - 3 }); };
  const liga1 = (id, d) => {
    const el = M.fichas[id].elem, carga = M.num.find(q => q.id === id).modo === 'carga';
    J.FAZ[id] = {
      ini(c) { c.elem = el; c.v = 0; c.el = K.COR[el]; c.ar = P.est === 'voo'; if (!carga) { c.nv = 0; J.gasta(c); c.mult *= K.amp(el); } c.dir.copy(E.fr()); d.ini?.(c); K.som(d.sPrep || ({ agua: 'ag_forma', terra: 'te_forma', vento: 've_forma' })[el], null, .32 + c.pw.niveis[0].mana / 1600, rn(.95, 1.06)); },
      sobe(c, k) { c.nv = k; J.M6.nivel?.(k); },
      conduz(c, dt) { P.olhar = P.cy; const f = carga ? lim(c.t / .7) : lim(c.t / c.pw.conj); c.f = f; J.po.modo = d.pose || (carga ? 'nChama' : 'nPalma'); J.po.ten = f; J.po.dir.copy(E.dir(c)); if (carga) { c.c = J.miraChao(c.pw, c.c || V()); zona(c, c.t); } d.prep?.(c, f, dt); E.luz(E.corpo(1.3), el, 4 + 10 * f, 9); if (!carga && c.t >= c.pw.conj) this.solta(c); },
      solta(c) { if (carga) { J.gasta(c); c.mult *= K.amp(el); c.c ||= J.miraChao(c.pw, V()); } c.dir.copy(E.dir(c)); J.declara(id); c.solto = 1; c.v = 0; J.larga(c, d.poseS || 'nEmpurra', d.tS ?? .35); c.muda('executando'); J.po.rec = 1; d.solta?.(c); },
      exec(c, dt) { c.v += dt; if (d.vive ? d.vive(c, dt) : true) { this.acaba(c); } },
      acaba(c) { if (c.fimDe) return; c.fimDe = 1; d.fim?.(c); E.desce(c); c.finaliza(.06); },
      larga(c) { if (c.fimDe) return; c.fimDe = 1; d.limpa?.(c); E.desce(c); },
      desfaz(c) { if (c.fimDe) return; this.larga(c); c.finaliza(.04); },
      ...(d.reativa ? { reativa: (c) => { d.reativa(c); return true; } } : UMA.test(id) ? { reativa: () => { J.M6.diz?.('Essa magia já está ativa.'); return true; } } : {}), ...(d.pode ? { pode: () => d.pode() } : {})
    };
  };
  const UMA = /^(aveu|aarmadura|amanto|amil|acorpo|adiluvio|agenese|tpele|tfortaleza|tdiamante|treino|tcorpo|truina|ttrono|tgenese|vbarreira|vasas|vcupula|vcorpo|vsuspiro|vdominio|vavatar|vapocalipse|vreino|vgenese|vdanca|vcaminho|adanca)$/; // uma por vez
  // qual inimigo está na mira (para prisões): com linha de visão
  E.alvoMira = (alc) => K.naMira(alc, .2) || E.inimigos(E.corpo(0).addScaledVector(E.fr(), 5), 6, 1)[0] || null;

  // ---------- defesa: tudo que fere o jogador passa por aqui (espada, flecha, magia, monstro)
  const filtro = (v, de, causa) => { const perto = !/magia|fogo|explo|gelo|proj|flecha/.test(causa || ''); return K.chega(v, perto ? 'corpo' : /flecha|proj/.test(causa || '') ? 'proj' : 'magia'); };
  let ligou = 0;
  M.liga = (j) => {
    J = j; G = J.G; P = J.P; K.J = E.J = J; K.inicia(J); seg = V(); pt = V(); gestos(); for (const id in E.D) liga1(id, E.D[id]); M.icones?.(J.IC); ligou = 1;
    const falta = M.num.filter(q => !J.FAZ[q.id]); if (falta.length) console.warn('magias sem função:', falta.map(q => q.id).join(' '));
  };
  let nq = 0; M.st = { ms: 0 };
  M.quadro = (dt) => { if (!ligou) return; const t0 = performance.now(); const f = J.MAR?.f; if (f && f.filtro !== filtro) f.filtro = filtro;
    passoTiros(dt); for (let i = E.extra.length - 1; i >= 0; i--) { const e = E.extra[i]; e.t += dt; if (e.t >= e.d) E.extra.splice(i, 1); com(e.npc, () => { if (e.t >= e.d) { e.f?.(e.d, dt, 1); e.fim?.(); } else e.f?.(e.t, dt, e.t / e.d); }); }
    K.passo(dt); K.joga(); M.st.ms += (performance.now() - t0 - M.st.ms) * .05; };
  M.zera = () => { E.tiros.length = 0; E.extra.length = 0; M.aoZerar?.(); K.zera(); };
})();
