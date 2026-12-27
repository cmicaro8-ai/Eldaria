// Luta no céu: espada e esquiva em pleno voo, trava de mira em três dimensões, magias que perseguem o alvo,
// sentido de perigo nas bordas da tela e o zunido do que passa rente ao ouvido.
(() => {
  const M = window.MAR, N = MARCIAL_NUCLEO, X = M.voo = {};
  const CFG = X.CFG = {
    trava: [60, 160], solta: [80, 260], // alcance para travar e para perder o alvo: no chão, no ar
    investe: 24, esquiva: [50, .26],
    // perseguição: giro em rad/s e distância em que o projétil se compromete com a direção e já não corrige mais
    segue: { eu: 3.6, euFim: 2.5, deles: 1.7, delesFim: 7, simples: 1.05, simplesFim: 4.5, cone: .34 },
    aviso: 1, passa: 3.2
  };
  let J, P, G, PH, PO, A, EF, T, f, ar, S0, C, mundo, el = null, ouve, _a, _b, _c, _q, _r;
  const lim = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, difA = N.difA, sua = (v) => { v = lim(v); return v * v * (3 - 2 * v); };
  const d3 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z), on = X.on = () => P.est === 'voo';
  const S = X.S = { af: 0, yr: 0, fr0: 0, yaw0: 0, sp: 0, luta: 0, freia: 0, rapido: 0, est: '', tVira: 0, tFreia: 0, tBoom: 0, esq: null, atq: null, perigo: 0, lado: [0, 0, 0, 0], st: { magia: 0, lamina: 0, esquivas: 0, investidas: 0 } };
  X.ini = (o) => {
    ({ J, S0, f, ar, C, mundo } = o); ({ P, G, PH, PO, A, EF } = J); T = MOTOR.THREE; ouve = new T.Vector3(); _a = new T.Vector3(); _b = new T.Vector3(); _c = new T.Vector3(); _q = new T.Quaternion(); _r = new T.Quaternion();
    el = document.createElement('div'); el.id = 'perigo'; el.innerHTML = '<i></i><i></i><i></i><i></i><b></b>'; document.body.append(el);
  };

  // ---------- trava de mira
  const hostis = () => { const F = window.MONSTROS?.feras; return F?.length ? [...ar.hostis(f), ...F] : ar.hostis(f); };
  const noAr = (q) => on() || q.voando ? 1 : 0;
  X.longe = (q) => d3(P, q.p) > CFG.solta[noAr(q)];
  // o inimigo mais perto do centro da tela, com linha de visão; depois = pula o travado e pega o seguinte
  X.alvo = (prox, fora) => {
    const cp = P.cp, dx = Math.sin(P.cy) * Math.cos(cp), dy = -Math.sin(cp), dz = Math.cos(P.cy) * Math.cos(cp), L = [];
    for (const q of hostis()) {
      if (q.est === 'morto' || q.id === fora) continue; const x = q.p.x - P.x, y = q.p.y - P.y - .3, z = q.p.z - P.z, d = Math.hypot(x, y, z) || 1, lg = noAr(q); if (d > (prox ? lg ? 70 : 9 : CFG.trava[lg])) continue;
      const an = lg || d > 22 ? Math.acos(lim((x * dx + y * dy + z * dz) / d, -1, 1)) : Math.abs(difA(P.cy, Math.atan2(x, z))); if (an > (d < 9 ? 3.2 : prox || fora ? 2 : 1.15)) continue; L.push([an * 14 + d * (lg ? .12 : .4), q]);
    }
    L.sort((a, b) => a[0] - b[0]); for (const [, q] of L.slice(0, 6)) if (mundo.visada(P, q.p)) return q; return null;
  };
  // devolve true quando a câmera do travamento é a de voo (olha para cima e para baixo também)
  X.camera = (q, dt) => {
    const x = q.p.x - P.x, y = q.p.y - P.y, z = q.p.z - P.z, dh = Math.hypot(x, z), d = Math.hypot(dh, y); if (!on() && !q.voando && d < 20) return false;
    const yaw = Math.atan2(x, z) + lim(.62 / Math.max(d, 1.4), .07, .3), k = 1 - Math.exp(-7 * dt); P.cy += difA(P.cy, yaw) * k * lim(dh / 2.5); P.cp += (lim(-Math.atan2(y, Math.max(dh, .5)) + .19, -1.25, 1.25) - P.cp) * k; return true;
  };

  // ---------- espada no ar
  const alvoAr = () => { const t = S0.alvo && M.naMira(S0.alvo); if (t && d3(P, t.p) < CFG.investe + 8) return t; let m = null, mv = 1e9; const cp = P.cp, dx = Math.sin(P.cy) * Math.cos(cp), dy = -Math.sin(cp), dz = Math.cos(P.cy) * Math.cos(cp); for (const q of hostis()) { if (q.est === 'morto') continue; const x = q.p.x - P.x, y = q.p.y - P.y, z = q.p.z - P.z, d = Math.hypot(x, y, z) || 1, an = Math.acos(lim((x * dx + y * dy + z * dz) / d, -1, 1)); if (d > CFG.investe || an > (d < 5 ? 2 : .55)) continue; const v = an * 9 + d * .3; if (v < mv && mundo.visada(P, q.p)) { mv = v; m = q; } } return m; };
  X.rumo = () => { const q = alvoAr(); return q ? Math.atan2(q.p.x - P.x, q.p.z - P.z) : null; };
  const velDe = (q) => q === f ? P : S0.npcs.find(n => n.f === q)?.ceu?.vel || q.vel3 || null;
  const golpe = (dt) => {
    if (f.est !== 'ataque') { S.atq = null; return; }
    if (S.atq?.id !== f.idG) { const q = alvoAr(); S.atq = { id: f.idG, t: 0, q, d0: q ? d3(P, q.p) : 0 }; if (q && S.atq.d0 > 5) { S.st.investidas++; M.som('voo_esq', P, .8); M.chama.vulto(f); M.chama.abre(12, .3); } }
    const a = S.atq, q = a.q; a.t += dt; if (!q || q.est === 'morto' || f.fase === 'recup' || a.t > .8) return;
    const x = q.p.x - P.x, z = q.p.z - P.z, h = Math.hypot(x, z) || 1e-3, ex = x - x / h * 1.35, ey = q.p.y - P.y, ez = z - z / h * 1.35, l = Math.hypot(ex, ey, ez), v = velDe(q), s = Math.min(l / .06, 85) / Math.max(l, 1e-3);
    P.vx = ex * s + (v?.x || 0); P.vy = ey * s + (v?.y || 0); P.vz = ez * s + (v?.z || 0); f.yaw = Math.atan2(x, z);
    if (l > 1.3 && f.fase === 'prep' && a.t < .5) f.uG = Math.min(f.uG, f.fimG[0] * .5); // a lâmina espera o corpo chegar
  };
  // esquiva no ar: rajada curta para o lado, para trás, para cima ou para a frente, com o corpo girando no próprio eixo
  X.esquiva = (forca) => {
    const k = J.X.teclas, jx = forca && J.J.joy?.x || 0, jy = forca && J.J.joy?.y || 0, x = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + jx, z = (k.KeyS || k.ArrowDown ? 1 : 0) - (k.KeyW || k.ArrowUp ? 1 : 0) + jy, y = k.Space ? 1 : 0;
    if (!forca && Math.abs(x) < .3 && z < .3 && !y) return false; let lx = x, lz = z; if (Math.hypot(x, z) < .15 && !y) lx = Math.random() < .5 ? 1 : -1;
    const s = Math.sin(P.cy), c = Math.cos(P.cy), cp = P.cp, d = new T.Vector3(-lx * c - lz * s * Math.cos(cp), y + lz * Math.sin(cp), lx * s - lz * c * Math.cos(cp)).normalize();
    if (!ar.comando(f, { tipo: 'dash', x: d.x || .01, z: d.z }) || f.est !== 'dash') return true;
    if (PO.M.cur) PO.cancela('forca'); S.esq = { t: 0, d, g: Math.abs(lx) > .2 ? Math.sign(lx) : lz > 0 ? 0 : 1 }; S.st.esquivas++; M.som('voo_esq', P, 1); M.chama.vulto(f); M.chama.abre(9, .25); EF.onda(new T.Vector3(P.x, P.y + 1, P.z), 2.4, .3, 0, 0xcfe4ff, 0); return true;
  };
  X.livre = () => S.esq && S.esq.t < CFG.esquiva[1] + .06; // enquanto dura a rajada, projétil não pega

  // corre depois da simulação do combate: a velocidade daqui é a que vale no quadro
  X.passo = (dt) => {
    const v = on(), sp = Math.hypot(P.vx, P.vy, P.vz), h = Math.max(dt, 1e-3);
    if (v !== (S.est === 'voo')) { // decolou ou pousou
      const g = PH.chao(P.x, P.z, P.y + .5), perto = P.y - g < 2.4; S.esq = null;
      if (v) { M.som('voo_sobe', P, .95); if (perto) { const p = new T.Vector3(P.x, g + .1, P.z); EF.onda(p, 4.5, .45, 1, 0xe0d0b0, 0); EF.jato('po', 18, p, { v: 6, up: .7, l: 1.2, s: .4, s2: 2.2, c: 0xa09078 }); G.tremor = Math.max(G.tremor || 0, .03); P.vy = Math.max(P.vy, 9); } }
      else if (P.est === 'chao' && S.sp > 14) { const k = lim((S.sp - 14) / 50), p = new T.Vector3(P.x, P.y + .1, P.z); EF.onda(p, 3 + 5 * k, .5, 1, 0xe0d0b0, 0); EF.jato('po', 12 + 16 * k, p, { v: 5 + 5 * k, up: 1, l: 1.3, s: .4, s2: 2.4, c: 0xa09078 }); M.som('quebra_pedra', P, .3 + .5 * k); if (k > .3 && Math.abs(P.y - J.T.hAt(P.x, P.z)) < .4) G.abalo?.racha(p, 1.5 + 3 * k, 1, 9); G.tremor = Math.max(G.tremor || 0, .03 + .07 * k); }
    }
    S.est = P.est; f.rapido = false;
    if (P.giro) { S.gt = (S.gt || 0) + dt; }
    if (!v) { S.sp = sp; S.atq = null; S.luta = 0; P.giro = 0; S.af = S.yr = 0; S.yaw0 = P.yaw; S.fr0 = 0; return; }
    if (/caido|levanta/.test(f.est)) ar.muda(f, 'livre'); if (/confronto|estanca/.test(f.est)) P.vy = 0;
    golpe(dt);
    if (S.esq) { const e = S.esq, [ve, te] = CFG.esquiva; e.t += dt; const u = e.t / te; if (u < 1) { const w = ve * (1 - .45 * u); P.vx = e.d.x * w; P.vy = e.d.y * w; P.vz = e.d.z * w; } P.giro = e.g * 6.28319 * sua(e.t / .46); if (e.t > .46 || !e.g && u > 1) { S.esq = null; P.giro = 0; } }
    // o que o corpo sente: arranque, freada e curva
    const fr = P.vx * Math.sin(P.yaw) + P.vz * Math.cos(P.yaw), k = 1 - Math.exp(-7 * dt); S.af += (lim((fr - S.fr0) / h, -160, 160) - S.af) * k; S.fr0 = fr; S.yr += (lim(difA(S.yaw0, P.yaw) / h, -6, 6) - S.yr) * k; S.yaw0 = P.yaw;
    S.freia += (lim((-S.af - 16) / 34) * lim(sp / 10) - S.freia) * (1 - Math.exp(-6 * dt)); S.rapido += (lim((sp - 34) / 30) - S.rapido) * (1 - Math.exp(-4 * dt));
    S.tVira -= dt; S.tFreia -= dt; S.tBoom -= dt;
    if (S.tVira <= 0 && sp > 16 && Math.abs(S.yr) > 1.05) { S.tVira = .8; M.som('voo_vira', P, lim(.25 + sp / 110) * lim(Math.abs(S.yr) / 2.6, .5, 1), .85 + sp / 260); }
    if (S.tFreia <= 0 && S.sp > 30 && S.af < -34) { S.tFreia = 1.3; M.som('voo_freia', P, lim(.3 + S.sp / 100)); EF.onda(new T.Vector3(P.x, P.y + 1, P.z), 3.2, .4, 0, 0xdfeaff, 0); }
    if (sp > 66 && S.sp0 <= 66 && S.tBoom <= 0) { S.tBoom = 5; M.som('imp_boom1', P, .5); M.chama.abre(14, .5); G.tremor = Math.max(G.tremor || 0, .05); EF.onda(new T.Vector3(P.x, P.y + 1, P.z), 7, .45, 0, 0xe8f0ff, 0); M.chama.fita(f); }
    S.sp0 = sp; S.sp = sp; f.rapido = sp > 55; if (f.rapido && !S.fita) M.chama.fita(f); S.fita = f.rapido;
  };

  // ---------- corpo em voo
  // para onde o corpo vira e quanto se inclina; a cabeça sempre na frente, inclusive no mergulho
  X.gesto = () => {
    const h = Math.hypot(P.vx, P.vz), v = Math.hypot(h, P.vy), al = S0.alvo && M.naMira(S0.alvo), ocup = !/livre|magia|saca|dash/.test(f.est), luta = ocup || al && v < 36 && d3(P, al.p) < 60; S.luta = luta;
    const yaw = ocup ? f.yaw : luta ? Math.atan2(al.p.x - P.x, al.p.z - P.z) : h > 1.5 ? Math.atan2(P.vx, P.vz) : P.cy, fr = P.vx * Math.sin(P.yaw) + P.vz * Math.cos(P.yaw), la = P.vx * Math.cos(P.yaw) - P.vz * Math.sin(P.yaw), fw = lim(v / 26), e = v > .5 ? Math.asin(lim(P.vy / v, -1, 1)) : 0, c = h > .5 ? fr / h : 0;
    let pit = fw * (Math.PI / 2 - e) * .74 * lim(c) * lim(h / 5) - fw * .38 * lim(-c) + lim(S.af * .009, -.5, .22), rol = fw * .5 * la / Math.max(h, 1) * (1 - lim(c)) + lim(S.yr * .3 * fw, -.95, .95) + (luta ? 0 : lim(difA(P.yaw, P.cy) * .45 * fw, -.45, .45)); if (ocup && f.est !== 'impulso') { pit *= .22; rol *= .4; } else if (luta) pit *= .75;
    return { yaw, pit, rol };
  };
  const mistura = (o, k, a) => { for (let i = 0; i < 3; i++) o[i] += (a[i] - o[i]) * k; return o; };
  const giraM = (b, eixo, ang) => { if (!b || Math.abs(ang) < 1e-3) return; b.getWorldQuaternion(_q); _q.premultiply(_r.setFromAxisAngle(eixo, ang)); b.parent.getWorldQuaternion(_r); b.quaternion.copy(_r.invert().multiply(_q)); b.updateMatrixWorld(true); };
  // braços, pernas, tronco e cabeça. só = apenas as pernas (a espada está com os braços)
  X.pose = (H, dt, k, so) => {
    const R = H.root, B = H.bones, ik = J.GE.ik, t = G.time, arma = !!f.armas.mao, cz = sua(H.kf || 0), rp = sua(S.rapido), fz = sua(S.freia), up = new T.Vector3(0, 1, 0).applyQuaternion(R.quaternion), la = new T.Vector3(1, 0, 0).applyQuaternion(R.quaternion), fr = new T.Vector3(0, 0, 1).applyQuaternion(R.quaternion), w = (s, a, b = 0) => Math.sin(t * s + b) * a;
    const onde = (o, sd) => _c.copy(_a).addScaledVector(up, o[0]).addScaledVector(la, sd * o[1]).addScaledVector(fr, o[2]).clone(), pit = P.pit || 0;
    R.updateMatrixWorld(true);
    if (!so) { // tronco respira e arqueia; o rosto olha para onde se vai
      giraM(B.spine_01, la, (-.05 * cz - .1 * rp + .1 * fz + w(1.6, .015)) * k); giraM(B.spine_03, la, (-.12 * cz - .1 * rp + w(1.6, .02, .6)) * k); giraM(B.spine_02, up, lim(-S.yr * .07, -.3, .3) * k);
      giraM(B.neck_01, la, -lim(pit * .3, -.2, .55) * k); giraM(B.Head, la, -lim(pit * .32, -.2, .6) * k); if (!S.luta) giraM(B.Head, up, lim(difA(P.yaw, P.cy) * .4, -.6, .6) * k * (1 - cz * .5));
      for (const [l, sd] of [['l', 1], ['r', -1]]) {
        const o = [-.33 + w(1.7, .03, sd), .33 + w(1.3, .025, sd * 2), .15 + w(1.1, .03, sd)]; mistura(o, cz, [-.49 + w(7, .008, sd), .2, -.13]); if (arma && sd < 0) { mistura(o, .55 * (1 - cz), [-.3, .36, .2]); mistura(o, rp, [-.42, .3, -.27]); } else if (sd < 0) mistura(o, rp, [.5 + w(5, .01), .07, .2]); mistura(o, fz, [-.05, .46, .33]);
        B['upperarm_' + l].getWorldPosition(_a); ik(B['upperarm_' + l], B['lowerarm_' + l], B['hand_' + l], onde(o, sd), la.clone().multiplyScalar(sd).addScaledVector(fr, -.6), k);
      }
    }
    for (const [l, sd] of [['l', 1], ['r', -1]]) { // parado, um joelho recolhe; rápido, as pernas vão juntas para trás e tremulam; freando, vão à frente
      const o = sd > 0 ? [-.85 + w(1.5, .02), .07, .03 + w(1.2, .03)] : [-.64 + w(1.5, .025, 1), .06, -.1 + w(1.2, .03, 2)]; mistura(o, cz, [sd > 0 ? -.88 : -.8, .055, -.07 + w(8.5, .03, sd * 1.4)]); mistura(o, rp, [-.89, .04, -.05 + w(17, .015, sd)]); mistura(o, fz, [sd > 0 ? -.76 : -.66, .12, .3]); if (so && S.luta) mistura(o, .5, sd > 0 ? [-.72, .17, .24] : [-.7, .16, -.3]);
      B['thigh_' + l].getWorldPosition(_a); ik(B['thigh_' + l], B['calf_' + l], B['foot_' + l], onde(o, sd), fr.clone().addScaledVector(la, sd * .15), k);
      giraM(B['foot_' + l], la, .75 * (1 - fz) * k * (so ? .6 : 1)); // ponta do pé esticada
    }
  };

  // ---------- magia teleguiada
  // cada projétil escolhe um alvo ao nascer e faz curva até ele, com giro limitado. Perto do alvo ele se compromete com a
  // direção: quem muda de rumo ou se esquiva nessa hora escapa. Esquiva a tempo também quebra a perseguição.
  const npcDe = (a) => S0.npcs.find(n => n.alvo === a);
  const escolhe = (o, d, alc) => { const t = S0.alvo && S0.npcs.find(n => n.f.id === S0.alvo && n.f.est !== 'morto'); if (t) return t.alvo; const fr = S0.alvo && window.MONSTROS?.feras.find(q => q.id === S0.alvo && q.est !== 'morto'); if (fr) return fr.a; let m = null, mv = 1e9; for (const a of G.alvos) { if (a.morto || a.hp <= 0) continue; const n = a.mar && npcDe(a); if (n && (n.f.povo && !n.f.hostil?.has(f.id) || n.f.mesmoLado || n.time === 'a')) continue; const x = a.p.x - o.x, y = a.p.y + a.h * .55 - o.y, z = a.p.z - o.z, s = Math.hypot(x, y, z); if (s > alc || s < 1) continue; const an = Math.acos(lim((x * d.x + y * d.y + z * d.z) / s, -1, 1)); if (an > CFG.segue.cone) continue; const v = an + s * .002; if (v < mv && mundo.visada(P, a.p)) { mv = v; m = a; } } return m; };
  // enquanto a magia de um inimigo é calculada, P guarda os dados dele: a posição do jogador vem desta cópia
  const EP = X.EP = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, gr: true }, copia = () => { for (const k in EP) EP[k] = P[k]; };
  const EUA = { p: EP, h: 1.9, eu: 1, get morto() { return f.est === 'morto'; } };
  // a esquiva do alvo quebra a perseguição?
  X.escapou = (a, s) => { if (s > 32) return false; if (a.eu || a.jogador) return !!X.livre() || f.est === 'dash'; const n = npcDe(a); return !!n && (n.f.est === 'dash' || n.ceu?.dash > 0); };
  const curva = (p, a, dt, giro, fim) => {
    const v = a.eu ? { x: EP.vx, y: EP.gr ? 0 : EP.vy, z: EP.vz } : npcDe(a)?.ceu?.vel, x0 = a.p.x - p.p.x, y0 = a.p.y + a.h * .56 - p.p.y, z0 = a.p.z - p.p.z, s = Math.hypot(x0, y0, z0); if (s < fim || a.morto || X.escapou(a, s)) { p.gu = 2; return; }
    const t = Math.min(1.2, s / Math.max(p.v, 18)) * .9; _a.set(x0, y0, z0); if (v) _a.addScaledVector(v, t); _a.normalize();
    const an = Math.acos(lim(_a.dot(p.d), -1, 1)); if (an > 1.7) { p.gu = 2; return; } if (an < 1e-4) return; const k = Math.min(1, giro * dt / an), sn = Math.sin(an); if (sn < 1e-3) return; p.d.multiplyScalar(Math.sin((1 - k) * an) / sn).addScaledVector(_a, Math.sin(k * an) / sn).normalize();
  };
  // chamada pelo motor de magias a cada quadro, para os projéteis do jogador e dos Guardiões
  X.guia = (p, dt) => {
    const K = CFG.segue, dele = p.conj?.npc; if (p.gu === undefined) { p.gAl = dele ? EUA : escolhe({ x: P.x, y: P.y + 1.4, z: P.z }, { x: Math.sin(P.cy) * Math.cos(P.cp), y: -Math.sin(P.cp), z: Math.cos(P.cy) * Math.cos(P.cp) }, p.alc || 90); p.gu = p.gAl ? 1 : 0; if (dele) { p.vmax = lim(p.vmax * .55, 32, 52); p.acel *= .45; } }
    if (p.gu === 1) curva(p, p.gAl, dt, dele ? K.deles : K.eu, dele ? K.delesFim : K.euFim);
  };
  // magias simples dos inimigos da terra
  X.guiaH = (h, dt) => { if (h.gu === undefined) h.gu = h.segue === f && h.time === 'b' && h.elem !== 'fisico' ? 1 : 0; if (h.gu === 1) { if (h.refl) { h.gu = 2; return; } curva(h, EUA, dt, CFG.segue.simples, CFG.segue.simplesFim); } };

  // ---------- sentido de perigo e zunido
  const L = [], reg = (o, p, d, v, lam, gu) => L.push(o, p, d, v, lam, gu);
  X.sente = (dt) => {
    copia();
    ouve.set(P.x, P.y + 1.55, P.z); L.length = 0; let w = 0, wx = 0, wy = 0, wz = 0; const vivo = f.est !== 'morto' && !(S0.morto > 0) && !G.cineOn && !M.cine.k, perigo = (k, x, y, z) => { if (k > w) { w = k; const l = Math.hypot(x, y, z) || 1; wx = x / l; wy = y / l; wz = z / l; } };
    for (const h of J.CO.hostis) if (h.time === 'b') reg(h, h.p, h.d, h.v, h.elem === 'fisico' ? 1 : 0, h.gu === 1);
    for (const p of PO.teste.proj) if (p.conj?.npc && !(p.at > 0)) reg(p, p.p, p.d, p.v, p.tipo === 2 ? 1 : 0, p.gu === 1);
    for (const n of S0.npcs) if (n.ceu && !n.morreu) for (const c of n.ceu.k.M.ativas) {
      if (c.voo && c.L) for (const b of c.voo) reg(b, b.p, b.d, b.v, 1, !!b.a);
      else if (c.c?.isVector3 && /executando|canalizando|carregando|ativado/.test(c.estado)) { const x = c.c.x - P.x, z = c.c.z - P.z, r = Math.max(7, (c.n?.R || 4) + 4); if (Math.hypot(x, z) < r && P.y - c.c.y < 60) perigo(.75, x * .2, 1, z * .2); }
    }
    for (let i = 0; i < L.length; i += 6) {
      const o = L[i], p = L[i + 1], d = L[i + 2], v = L[i + 3], x = ouve.x - p.x, y = ouve.y - .5 - p.y, z = ouve.z - p.z, s = x * d.x + y * d.y + z * d.z, r = Math.hypot(x - d.x * s, y - d.y * s, z - d.z * s);
      if (s < 0 && o._s >= 0 && r < CFG.passa && vivo && v > 8) { o._z = 1; const lam = L[i + 4], gx = d.x * s - x, gz = d.z * s - z, gl = Math.max(.4, Math.hypot(gx, gz)), q = { x: P.x + gx / gl * 4.2, y: ouve.y, z: P.z + gz / gl * 4.2 }; /* o som sai do lado do ouvido por onde passou */ S.st[lam ? 'lamina' : 'magia']++; A.toca(lam ? 'passa_lamina' : 'passa_magia', { pos: q, R: 34, v: .55 + .55 * (1 - r / CFG.passa), r: .86 + lim(v / 130, 0, .4), prio: 3 }); }
      o._s = s; if (s < 0) continue; const tc = s / Math.max(v, 1); if (tc < CFG.aviso && (L[i + 5] ? r < 3 + s * .7 : r < 2.4)) perigo(.35 + .65 * (1 - tc / CFG.aviso), -x, -y, -z);
    }
    for (const n of S0.npcs) { // lâmina: avisa na preparação; se passa sem pegar, dá para ouvir
      const q = n.f; if (q.povo && !q.hostil?.has(f.id) || n.time === 'a' || q.mesmoLado || q.est === 'morto') continue; const x = q.p.x - P.x, y = q.p.y - P.y, z = q.p.z - P.z, d = Math.hypot(x, y, z); if (d > 34) { n._lm = null; continue; }
      const mira = Math.abs(difA(q.yaw, Math.atan2(-x, -z))) < 1.1;
      if (q.est === 'ataque' && q.fase === 'ativo') { const m = n._lm && n._lm.id === q.idG ? n._lm : n._lm = { id: q.idG, d: 9 }; m.d = Math.min(m.d, d); if (q.ja?.[f.id]) m.pegou = 1; } else if (n._lm) { const m = n._lm; n._lm = null; if (!m.pegou && m.d < 3.7 && vivo && !/defesa|confronto|aparado|atordoado/.test(f.est)) { S.st.lamina++; A.toca('passa_lamina', { pos: { x: P.x + x / d * 2, y: ouve.y, z: P.z + z / d * 2 }, R: 34, v: .95 - m.d * .1, prio: 3 }); } }
      if (!mira) continue; if (d < 4.4 && (q.est === 'ataque' && q.fase !== 'recup' || q.est === 'carga')) perigo(q.fase === 'ativo' ? .95 : q.est === 'carga' ? .45 : .7, x, y, z); else if (d < 14 && q.est === 'avanco' && q.fase !== 'fim') perigo(.8, x, y, z);
      else if (n.ceu?.modo === 'ataca' && d < 30) { const v = n.ceu.vel, c = -(v.x * x + v.y * y + v.z * z) / Math.max(d, .1); if (c > 14) perigo(.35 + .5 * (1 - d / 30), x, y, z); }
    }
    if (!vivo || M.cfg.perigo === 'nao') w = 0; const k = 1 - Math.exp(-(w > S.perigo ? 22 : 6) * dt); S.perigo += (w - S.perigo) * k;
    if (w > 0) { const c = Math.cos(P.cy), s = Math.sin(P.cy), r = -wx * c + wz * s, fr = wx * s + wz * c, Q = [lim(-r), lim(r), Math.max(lim(fr) * .6, lim(wy)), Math.max(lim(-fr), lim(-wy))]; for (let i = 0; i < 4; i++) S.lado[i] += (Q[i] - S.lado[i]) * Math.min(1, k * 1.2); }
    if (!el) return; const at = S.perigo < .012 ? 0 : S.perigo; if (at || el._on) { el._on = at > 0; el.style.visibility = at ? 'visible' : 'hidden'; const e = el.children, pu = 1 + .12 * Math.sin(G.time * 22) * at; for (let i = 0; i < 4; i++) e[i].style.opacity = (at * pu * S.lado[i]).toFixed(3); e[4].style.opacity = (at * at * .8 * pu).toFixed(3); }
  };
})();
