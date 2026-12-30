// Castelo de Noxarath: o covil grande. Aqui fica só a construção (muralha, cinco andares, terraço do trono);
// quem mora nele e as regras de cada andar estão em js/marcial/reino.js.
// Medidas em metros, no espaço do castelo: a frente (portão) aponta para +z.
(() => {
  const C = window.CASTELO = { marco: { id: 'covil', n: 'Castelo de Noxarath', s: 'O trono do Rei Demônio fica no alto', k: 'covil', x: 230, z: 2060, r: 62 } };
  const FUNDO = -8, ESC = 17, LE = 2.1, T = 1.2; // recuo da torre principal, comprimento da escada, meia largura, parede
  // andares: S meia largura por dentro das paredes externas, H altura, laje meia largura do piso, ex lado da escada que sobe (x), dir sentido, porta
  const AND = C.andares = [
    { n: 'casteloA', S: 22, H: 10, laje: 23, ex: -18.6, z0: -15, dir: 1, porta: [3, 6.2] },
    { n: 'casteloB', S: 22, H: 9, laje: 22, ex: 13.6, z0: 12, dir: -1 },
    { n: 'casteloC', S: 17, H: 9, laje: 23, ex: -13.6, z0: -12, dir: 1, porta: [1.6, 4] },
    { n: 'casteloD', S: 17, H: 9, laje: 17, ex: 8.6, z0: 10, dir: -1 },
    { n: 'casteloE', S: 12, H: 9, laje: 18, ex: -8.6, z0: -10, dir: 1, porta: [1.6, 4] },
    { n: 'casteloT', S: 16, H: 0, laje: 16, topo: 1 }
  ];
  { let y = .3; for (const a of AND) { a.y = y; y += a.H; } }

  C.modelos = (t) => {
    const { modelo, Balde, box, viga, cil, cone, lathe, mat, pc, armas, merlo, cx, cc, W } = t, { ES, PI, PN, FE, LUZ, MAG, VI, MD, TI, CLARO, METAL, BL, AR } = t, BR = 0xffffff, ROXO = 0x8a2036, VID = 0xc0341c, FOGO = 0xff7a34, FLAM = 0xff8848;
    AND.forEach((A, k) => {
      const E = new Balde(), L = new Balde(), I = new Balde(), col = [], luz = [], S = A.S, H = A.H, dois = (l, g, c, m) => { E.add(l, g, c, m); L.add(l, g, c, m); };
      // laje com o vão da escada que vem de baixo
      const B = AND[k - 1], e = A.laje, esp = k ? .6 : 5, vao = B && { x0: B.ex - LE, x1: B.ex + LE, z1: B.z0 + B.dir * ESC, z0: B.z0 + B.dir * ESC * (1 - 3.5 / B.H) };
      const laje = (x0, x1, z0, z1) => { if (x1 - x0 < .05 || z1 - z0 < .05) return; const x = (x0 + x1) / 2, z = (z0 + z1) / 2; dois(ES, box(x1 - x0, esp, z1 - z0, .2), 0xd8d4e0, mat(x, -esp / 2, z)); col.push(cx(x, z, (x1 - x0) / 2, (z1 - z0) / 2, -esp, 0)); I.add(PI, box(x1 - x0, .05, z1 - z0, .35), k > 4 ? 0x9088a0 : 0xffffff, mat(x, .025, z)); };
      if (!vao) laje(-e, e, -e, e); else { const a = Math.min(vao.z0, vao.z1), b = Math.max(vao.z0, vao.z1); laje(-e, vao.x0, -e, e); laje(vao.x1, e, -e, e); laje(vao.x0, vao.x1, -e, a); laje(vao.x0, vao.x1, b, e);
        for (const x of [vao.x0 - .18, vao.x1 + .18]) { dois(ES, box(.36, 1.1, b - a, .3), BR, mat(x, .55, (a + b) / 2)); col.push(cx(x, (a + b) / 2, .18, (b - a) / 2, 0, 1.1)); } const zf = vao.z0 - B.dir * .18; dois(ES, box(LE * 2 + .72, 1.1, .36, .3), BR, mat(B.ex, .55, zf)); col.push(cx(B.ex, zf, LE + .36, .18, 0, 1.1)); }
      // paredes
      const par = (x, z, w, d, h = H, y = 0) => { dois(ES, box(w, h, d, .2), BR, mat(x, y + h / 2, z)); col.push(cx(x, z, w / 2, d / 2, y - (k ? 0 : .5), y + h)); };
      if (H) {
        const h = H - .02; par(-S, 0, T, S * 2 + T, h); par(S, 0, T, S * 2 + T, h); par(0, -S, S * 2 - T, T, h);
        if (A.porta) { const [pw, ph] = A.porta, w = S - T / 2 - pw; par(-pw - w / 2, S, w, T, h); par(pw + w / 2, S, w, T, h); dois(ES, box(pw * 2, h - ph, T, .2), BR, mat(0, ph + (h - ph) / 2, S)); col.push(cx(0, S, pw, T / 2, ph, h)); for (const s of [-1, 1]) dois(ES, box(.7, ph + .8, T + .8, .25), 0xc8c0d0, mat(s * (pw + .3), (ph + .8) / 2, S)); dois(ES, box(pw * 2 + 1.4, .9, T + .9, .25), 0xc8c0d0, mat(0, ph + .45, S)); if (k) col.push(cx(-pw - .3, S, .35, T / 2 + .4, 0, ph), cx(pw + .3, S, .35, T / 2 + .4, 0, ph)); }
        else par(0, S, S * 2 - T, T, h);
        // contrafortes e janelas estreitas com brilho de brasa
        const n = S > 18 ? 6 : S > 14 ? 5 : 3; for (const [ax, sg] of [['x', -1], ['x', 1], ['z', -1], ['z', 1]]) for (let i = 0; i < n; i++) { const u = -S + (i + .5) * S * 2 / n, f = sg * (S + T / 2), q = ax === 'x' ? Math.PI / 2 : 0, porta = ax === 'z' && sg > 0 && A.porta && Math.abs(u) < A.porta[0] + 1.4; const P = (d, y, o = 0) => ax === 'x' ? mat(f + sg * d, y, u + o, 0, q) : mat(u + o, y, f + sg * d, 0, 0); if (!porta) { dois(LUZ, box(.8, 3.6, .12), (i + k) % 3 ? VID : 0x1a1420, P(.04, H * .55)); E.add(TI, box(1.2, .3, .5), 0xb0a8b8, P(.1, H * .55 + 2)); E.add(TI, box(1.2, .22, .6), 0xb0a8b8, P(.1, H * .55 - 1.95)); E.add(FE, box(.07, 3.6, .16), 0x404040, P(.1, H * .55)); I.add(CLARO, box(.7, 3.4, .06), 0xa8402c, ax === 'x' ? mat(sg * (S - T / 2 - .04), H * .55, u, 0, q) : mat(u, H * .55, sg * (S - T / 2 - .04))); } const o = S / n; if (i < n - 1) { dois(ES, box(1.1, H + (k ? .4 : 5), 1.5, .22), 0xc8c0d0, P(.5, H / 2 - (k ? 0 : 2.4), o)); if (k !== 2 && k !== 4) dois(ES, cone(.8, 2.6, 4, .3), 0xc8c0d0, P(.6, H + 1.2, o)); } }
        // escada em caixa: degraus maciços, paredes dos dois lados
        const N = Math.round(H / .3), pz = ESC / N; for (let i = 0; i < N; i++) { const hh = (i + 1) * H / N, z = A.z0 + A.dir * (i + .5) * pz; dois(ES, box(LE * 2, hh, pz, .3), i % 2 ? 0xd8d4e0 : 0xe8e4f0, mat(A.ex, hh / 2, z)); } I.add(PN, box(2, .02, .01), ROXO, mat(A.ex, .06, A.z0));
        const zm = A.z0 + A.dir * ESC / 2; col.push(cx(A.ex, zm, LE, ESC / 2, -.5, H, { rot: A.dir > 0 ? 0 : Math.PI, ya: 0, yb: H, escada: 1 })); for (const s of [-1, 1]) { const x = A.ex + s * (LE + .2); if (Math.abs(x) > S - T / 2) continue; dois(ES, box(.4, h - .6, ESC, .22), 0xe0dce8, mat(x, (h - .6) / 2, zm)); col.push(cx(x, zm, .2, ESC / 2, -.5, h - .6)); }
        for (const s of [-1, 1]) dois(ES, box(.7, 4.4, .7, .3), 0xc0b8c8, mat(A.ex + s * (LE + .1), 2.2, A.z0 - A.dir * .1)); dois(ES, box(LE * 2 + .9, .7, .7, .3), 0xc0b8c8, mat(A.ex, 4.4, A.z0 - A.dir * .1)); I.add(MAG, box(.5, .5, .1), 0xff4a28, mat(A.ex, 4.4, A.z0 - A.dir * .48, 0, 0, .785));
        // selo: fecha a subida enquanto o andar não cai
        col.push(cx(A.ex, A.z0 - A.dir * .1, LE, .25, 0, H - .7, { selo: k + 1, ve: 1 })); if (!k) col.push(cx(0, S, 3, .25, 0, 6, { selo: 0, ve: 1 }));
        // teto de vigas, tapete, colunas, tochas
        for (let i = 0; i < n; i++) I.add(VI, viga(S * 2 - T, .5, .5), 0x8a7a80, mat(0, H - .85, -S + (i + .5) * S * 2 / n));
        const cs = S > 18 ? [9, 5] : S > 14 ? [6.4, 4] : [5.4, 2]; for (let i = 0; i < cs[1]; i++) for (const s of [-1, 1]) { const z = -S + 4.4 + i * (S * 2 - 8.8) / (cs[1] - 1 || 1), x = s * cs[0]; if (Math.abs(x - A.ex) < 3.6 && Math.abs(z - zm) < ESC / 2 + 1 || vao && Math.abs(x - B.ex) < 3.4 && (z - vao.z0) * (z - vao.z1) < 6) continue; I.add(ES, lathe([[1, 0], [1, .5], [.62, .85], [.56, H - 3.1], [.6, H - 2.7], [.72, H - 2.5], [.72, H - 2.3], [.62, H - 2.2], [1.05, H - 1.6], [1.05, H - 1]], 10, .3), BR, mat(x, 0, z)); col.push(cc(x, z, .74, 0, H - .6, { ve: 1 })); if (i % 2 === k % 2 || S < 14) { I.add(FE, cil(.16, .05, .5, 7), 0x606068, mat(x - s * .85, 3, z)); luz.push([x - s * .95, 3.4, z, FLAM, 44, 1, .55]); } }
        t.tapete(I, 0, .055, 0, 3, S * 2 - 3, k > 2 ? 0x5a1020 : 0x34204a); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const z = (i - 1) * S * .62; t.estandarte(I, mat(s * (S - T / 2 - .12), H - 1.2, z + 1.8, 0, -s * Math.PI / 2), 2, 4.8, k > 2 ? ROXO : 0x4a2a70, 1); }
      }
      // torreões nos cantos
      const tw = (x, z, r, y0, h, cn) => { for (const [Bk, n] of [[E, 16], [L, 8]]) { Bk.add(ES, cil(r, r * 1.05, h, n, true, .22), BR, mat(x, y0 + h / 2, z)); Bk.add(ES, cil(r * 1.2, r, 1.5, n, true, .22), 0xc8c0d0, mat(x, y0 + h, z)); Bk.add(AR, lathe([[r * 1.45, 0], [r * .95, cn * .2], [r * .4, cn * .6], [.04, cn]], n, .36), 0x8878a0, mat(x, y0 + h + .7, z)); Bk.add(FE, cil(.04, .07, 2.4, 5), 0xb09040, mat(x, y0 + h + cn + 1.4, z)); } for (let i = 0; i < h / 6 - 1; i++) for (let j = 0; j < 3; j++) { const a = Math.atan2(x, z) + (j - 1) * .8; E.add(LUZ, box(.4, 1.7, .1), (i + j) % 2 ? VID : 0x1a1420, mat(x + Math.sin(a) * r * 1.03, y0 + 4 + i * 6, z + Math.cos(a) * r * 1.03, 0, a)); } col.push(cc(x, z, r * 1.05, y0, y0 + h + 1)); };
      if (k === 0) for (const [x, z, h] of [[-1, 1, 25], [1, 1, 25], [-1, -1, 31], [1, -1, 31]]) tw(x * 23.4, z * 23.4, 3.7, -5, h, 11);
      if (k === 2) { for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) tw(x * 18, z * 18, 2.4, 0, x * z > 0 ? 24 : 21, 9); for (const s of [-1, 1]) { const m = (z, q, w) => { E.base = L.base = mat(0, 0, 0, 0, q); dois(ES, box(46, .8, .5, .3), BR, mat(0, .4, z)); merlo(E, ES, 46, .8, z, .5); merlo(L, ES, 46, .8, z, .5, 12); E.base = L.base = mat(0, 0, 0); }; m(s * 22.7, 0); m(s * 22.7, Math.PI / 2); col.push(cx(0, s * 22.7, 23, .25, 0, 1.6), cx(s * 22.7, 0, .25, 23, 0, 1.6)); } }
      if (k === 4) for (const s of [-1, 1]) { for (const q of [0, Math.PI / 2]) { E.base = L.base = mat(0, 0, 0, 0, q); dois(ES, box(36, .8, .5, .3), BR, mat(0, .4, s * 17.7)); merlo(E, ES, 36, .8, s * 17.7, .5); E.base = L.base = mat(0, 0, 0); } col.push(cx(0, s * 17.7, 18, .25, 0, 1.6), cx(s * 17.7, 0, .25, 18, 0, 1.6)); }
      mobilia[k](A, { E, L, I, col, luz, dois, tw, S, H, vao, B, ...t, ROXO, FLAM });
      modelo(A.n, { ext: E, lo: L, int: I, col, luz }, 1);
    });
  };
  // o que há em cada andar
  const arm = (o, x, z, ry, c = 0x6a6478) => { const { I, col, METAL, cil, mat, pc, FE, ES, box } = o; I.add(ES, box(1, .5, 1, .4), 0xc0b8c8, mat(x, .25, z)); const m = (y, sx, r0, r1, h, dx = 0) => I.add(METAL, cil(r0, r1, h, 10), c, mat(x + dx * Math.cos(ry), y, z - dx * Math.sin(ry), 0, ry, 0, [sx, 1, .75])); m(1.05, 1, .13, .12, 1, .13); m(1.05, 1, .13, .12, 1, -.13); m(1.72, 1, .3, .22, .6); m(1.5, 1, .26, .33, .3); for (const s of [-1, 1]) { m(1.9, 1, .16, .13, .22, s * .36); m(1.6, 1, .08, .075, .6, s * .4); } m(2.24, 1, .13, .15, .3); m(2.42, 1, .02, .13, .14); pc(I, 'Sword_Big', 1.5, mat(x + Math.sin(ry) * .42, .5, z + Math.cos(ry) * .42, 0, ry)); col.push(cx_(o, x, z)); };
  const estatua = (o, x, z, ry, k = 1.3) => { o.I.add(o.ES, o.box(1.9 * k, .5, 1.9 * k, .4), 0xc0b8c8, o.mat(x, .28, z)); o.ob(o.I, 'estatua', o.mat(x, .53, z, 0, ry, 0, k), 0xb0a8b0); o.col.push(cx_(o, x, z, .95 * k, .95 * k, 2.4 * k)); };
  // mesa de banquete ao longo de z, com bancos, louça, comida e velas
  const mesona = (o, x, z, n) => { const { I, mat, ob, pc, luz, col, MAG, THREE, cx } = o, d = o.objG('mesaA').d, H2 = Math.PI / 2; for (let i = 0; i < n; i++) { const zz = z + (i - (n - 1) / 2) * 3; ob(I, 'mesaA', mat(x, .05, zz, 0, H2, 0, [3.02 / d[0], .92 / d[1], 1.3 / d[2]]), 0xb8a898); for (const s of [-1, 1]) ob(I, 'mesaA', mat(x + s * 1.1, .05, zz, 0, H2, 0, [2.9 / d[0], .48 / d[1], .4 / d[2]]), 0xa89888); for (let j = 0; j < 4; j++) { const s = j % 2 ? 1 : -1, w = zz - 1.1 + j * .72; ob(I, j === 2 ? 'tigela' : 'taca', mat(x + s * .4, .97, w, 0, j * 2)); if (j === 1) pc(I, 'ChickenLeg', .3, mat(x + s * .12, .98, w + .2, 0, i)); } if (i % 2 === 0) { ob(I, 'castical', mat(x, .97, zz)); I.add(MAG, new THREE.SphereGeometry(.024, 6, 5), 0xffb050, mat(x, 1.35, zz, 0, 0, 0, [1, 2, 1])); luz.push([x, 1.7, zz, 0xffa850, 9, 1]); } else ob(I, 'jarro', mat(x + .1, .97, zz + .3, 0, 2), 0xa8a098); } col.push(cx(x, z, .65, n * 1.5, 0, .97, { ve: 1 }), cx(x, z, 1.3, n * 1.5, 0, .5, { ve: 1 })); };
  const cx_ = (o, x, z, a = .5, b = .5, h = 2.4) => o.cx(x, z, a, b, 0, h, { ve: 1 });
  const cand = (o, x, z) => { o.pc(o.I, 'Candelabrum_tall', 1.9, o.mat(x, .06, z)); o.luz.push([x, 1.9, z, 0xffa850, 24, 1, 0]); };
  const mobilia = [
    (A, o) => { const { I, E, L, dois, mat, box, viga, pc, col, luz, VI, MD, ES, FE, PN, cil, cc, cx, ROXO, FLAM } = o; // salão de entrada: mesas compridas e escadaria
      for (let i = 0; i < 7; i++) dois(ES, box(9 + i * .3, 1.2, .5, .3), 0xd8d4e0, mat(0, -.62 - i * .06, 23.2 + i * .42)); col.push(cx(0, 24.4, 4.6, 1.5, -5, 0, { ya: 0, yb: -.45 }));
      for (const x of [-5, 5]) { mesona(o, x, 5, 3); cand(o, x * 1.9, -8); }
      for (const z of [-19, -11]) for (const s of [1]) arm(o, s * 18.6, z, -Math.PI / 2); arm(o, 18.6, 12, -Math.PI / 2);
      for (const s of [-1, 1]) { o.estandarte(E, mat(s * 6.6, 9.4, 22.8), 2.9, 7, ROXO, 1); luz.push([s * 4.2, 3.6, 23.6, FLAM, 18, 1, .8]); E.add(FE, cil(.16, .05, .6, 7), 0x606068, mat(s * 4.2, 3.2, 23.6)); } pc(I, 'Chest', 1.1, mat(12, .05, -19, 0, 0)); col.push(cx_(o, 12, -19, .6, .5, .8)); for (const s of [-1, 1]) estatua(o, s * 4.4, -20, 0, 1.45); for (const [x, z] of [[-20.6, 6], [-20.4, 8.4], [20.5, 4]]) { o.barrilG(I, x, .05, z, 1.1); col.push(cx_(o, x, z, .5, .5, 1.1)); } },
    (A, o) => { const { I, armas, col, pc, mat, bigorna, box, viga, VI, FE, METAL } = o; // arsenal
      for (const z of [-17, -9, 0, 9, 17]) { armas(I, col, -20.9, .05, z, Math.PI / 2, 1); if (Math.abs(z) > 1 || 1) armas(I, col, 20.9, .05, z, -Math.PI / 2, z % 2); } for (const x of [-12, -4, 4, 12]) armas(I, col, x, .05, -20.9, 0, x > 0);
      for (const x of [-5, 0, 5]) { I.add(VI, viga(2.4, .1, .7), 0x9a8078, mat(x, .9, -9)); for (const s of [-1, 1]) I.add(VI, viga(.1, .9, .6), 0x9a8078, mat(x + s, .45, -9)); for (let i = 0; i < 4; i++) pc(I, i % 2 ? 'Sword' : 'Sword_Big', 1.1, mat(x - .9 + i * .55, .98, -9.4, Math.PI / 2, 0, 0)); col.push(cx_(o, x, -9, 1.2, .4, 1)); } for (const x of [-3, 3]) arm(o, x, 19, Math.PI, x > 0 ? 0x7a2018 : 0x3a3448); },
    (A, o) => { const { I, col, mat, box, cil, MAG, METAL, ES, THREE, luz, estante } = o; // capela dos magos: círculo, cristais, livros
      for (const [r, w] of [[4.6, .07], [4, .04], [2.2, .05]]) I.add(MAG, new THREE.TorusGeometry(r, w, 4, 48), 0xff5030, mat(0, .1, -2, Math.PI / 2)); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; I.add(MAG, box(.05, .03, 4), 0xff5030, mat(Math.sin(a) * 2.3, .1, -2 + Math.cos(a) * 2.3, 0, a + 1.05)); cand(o, Math.sin(a) * 5.4, -2 + Math.cos(a) * 5.4); }
      I.add(ES, cil(1.1, 1.5, 1, 8), 0xc0b8c8, mat(0, .5, -13.4)); I.add(MAG, new THREE.OctahedronGeometry(.75), 0xff4a28, mat(0, 2.4, -13.4, 0, .4, 0, [.7, 1.5, .7])); col.push(o.cc(0, -13.4, 1.4, 0, 3)); luz.push([0, 2.6, -12.4, 0xff5a34, 48, 1, 0]);
      for (const z of [-10, -5, 0, 5, 10]) estanteLivro(o, 15.7, z, -Math.PI / 2); },
    (A, o) => { const { I } = o; for (const z of [-12, -6, 0, 6, 12]) { arm(o, 15.2, z, -Math.PI / 2, 0x3a3448); if (z) arm(o, -15.2, z, Math.PI / 2, 0x7a2018); } for (const x of [-3, 3]) cand(o, x, -14.5); for (const s of [-1, 1]) estatua(o, s * 7.6, -14.4, 0, 1.2); }, // guarda de elite: fileiras de armaduras
    (A, o) => { const { I, col, mat, cil, box, FE, luz, FLAM } = o; for (const [x, z] of [[9.4, -9.4], [9.4, 9.4], [0, -10]]) { I.add(FE, cil(.7, .35, .7, 10), 0x505058, mat(x, 1, z)); I.add(FE, cil(.1, .3, .8, 6), 0x505058, mat(x, .4, z)); col.push(o.cc(x, z, .6, 0, 1.4)); luz.push([x, 1.7, z, FLAM, 52, 1, 1.1]); } for (const s of [-1, 1]) for (let i = 0; i < 9; i++) I.add(FE, box(.05, .24, .12), 0x707078, mat(s * 3, 8.2 - i * .3, 0, 0, i % 2 ? 1.57 : 0)); }, // campeões
    (A, o) => { const { E, L, I, dois, col, luz, mat, box, cil, cone, ES, MAG, PN, METAL, FE, merlo, tw, THREE, cx, cc, ROXO, FLAM } = o; // terraço do trono
      for (const s of [-1, 1]) for (const q of [0, Math.PI / 2]) { E.base = L.base = mat(0, 0, 0, 0, q); dois(ES, box(32, 1, .6, .3), 0xffffff, mat(0, .5, s * 15.7)); merlo(E, ES, 32, 1, s * 15.7, .6); merlo(L, ES, 32, 1, s * 15.7, .6, 9); E.base = L.base = mat(0, 0, 0); }
      for (const s of [-1, 1]) col.push(cx(0, s * 15.7, 16, .3, 0, 2), cx(s * 15.7, 0, .3, 16, 0, 2)); for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) tw(x * 15.7, z * 15.7, 1.7, -5, x * z > 0 ? 15 : 17, 8);
      dois(ES, lathe_(o), 0xc8c0d0, mat(0, -1.6, 0)); dois(ES, box(9, .5, 5, .3), 0xd8d4e0, mat(0, .25, -11.6)); dois(ES, box(6.4, .5, 3.4, .3), 0xd8d4e0, mat(0, .75, -12.2)); col.push(cx(0, -11.6, 4.5, 2.5, -.5, .5), cx(0, -12.2, 3.2, 1.7, -.5, 1));
      dois(ES, box(2.2, .9, 1.4, .3), 0x8a8098, mat(0, 1.45, -12.6)); dois(ES, box(2.6, 5.4, .5, .3), 0x8a8098, mat(0, 3.6, -13.3)); col.push(cx(0, -12.8, 1.3, .8, 0, 6)); for (const s of [-1, 0, 1]) dois(ES, cone(.4, 2.6 - Math.abs(s) * .8, 4, .3), 0x8a8098, mat(s, 7.4 - Math.abs(s) * .5, -13.3)); E.add(MAG, new THREE.OctahedronGeometry(.4), 0xff4020, mat(0, 5, -13, 0, 0, 0, [.8, 1.5, .5])); for (const s of [-1, 1]) E.add(METAL, new THREE.SphereGeometry(.22, 10, 8), 0xb8862c, mat(s * 1.05, 2.15, -12));
      for (const [r, w] of [[8.6, .1], [7.8, .05], [3, .07]]) E.add(MAG, new THREE.TorusGeometry(r, w, 4, 64), 0xff4a28, mat(0, .07, 1, Math.PI / 2)); for (let i = 0; i < 4; i++) E.add(MAG, box(.08, .04, 11.2), 0xff4a28, mat(0, .07, 1, 0, i * .785)); o.tapete(E, 0, .045, -7, 3, 5, ROXO);
      for (const [x, z] of [[-11, -11], [11, -11], [-12.4, 5], [12.4, 5], [-5.6, -12.6], [5.6, -12.6]]) { E.add(FE, cil(.8, .4, .7, 10), 0x505058, mat(x, 1.1, z)); E.add(FE, cil(.12, .4, .9, 6), 0x505058, mat(x, .45, z)); col.push(cc(x, z, .7, 0, 1.5)); luz.push([x, 1.9, z, FLAM, 20, 1, 1.3]); } for (const s of [-1, 1]) for (const z of [-6, 11]) { E.add(FE, cil(.06, .08, 6.4, 6), 0x505058, mat(s * 14.9, 3.2, z)); o.estandarte(E, mat(s * 14.9, 6.3, z, 0, -s * Math.PI / 2), 2, 4.6, ROXO, 1); } }
  ];
  const lathe_ = (o) => o.cil(22.3, 17.2, 2.2, 4, true, .22).rotateY(Math.PI / 4); // mísulas que alargam o terraço
  let sr = 7; const rnd = () => (sr = (sr * 16807) % 2147483647) / 2147483647;
  const estanteLivro = (o, x, z, ry) => { const { I, col, mat, box, viga, VI, MD, LISO } = o, m = mat(x, 0, z, 0, ry), a = (l, g, c, ...t) => I.add(l, g, c, m.clone().multiply(mat(...t))); for (const s of [-1, 1]) a(VI, viga(.14, 3, .6), 0x7a6660, s * 1.4, 1.5, 0); for (let i = 0; i < 5; i++) { a(MD, box(2.7, .08, .55, .6), 0x7a6660, 0, .15 + i * .7, 0); if (i < 4) for (let j = 0; j < 3; j++) if ((i * 3 + j + (z | 0)) % 5) o.filaLivros(I, m.clone().multiply(mat(-.88 + j * .88, .19 + i * .7, .02)), .86, .5, .36, rnd); else o.ob(I, ['vaso2', 'castical', 'busto', 'tigela'][(i + j) % 4], m.clone().multiply(mat(-.88 + j * .88, .19 + i * .7, .02, 0, 0, 0, .7))); } col.push(cx_(o, x, z, .35, 1.5, 3)); };

  // terreno plano, muralha, torre principal e pátio
  C.constroi = (t) => {
    const { hAt, cava, ocupa, por, G, V, MOD } = t, m = C.marco, R = 54, n = 24; let s = 0, k = 0; for (let r = 0; r <= 50; r += 10) for (let i = 0; i < 12; i++) { s += hAt(m.x + Math.sin(i * .524) * r, m.z + Math.cos(i * .524) * r); k++; } const y = m.y = s / k + .4, a = C.rot = Math.atan2(420 - m.x, 1420 - m.z);
    cava(m.x, m.z, 80, (X, Z, h) => { const d = Math.hypot(X - m.x, Z - m.z), u = Math.max(0, Math.min(1, (d - 59) / 19)); return y + (h - y) * u * u * (3 - 2 * u); }); ocupa(m.x, m.z, 63); C.y = y;
    const sn = Math.sin(a), co = Math.cos(a), W = C.W = (x, z) => [m.x + x * co + z * sn, m.z - x * sn + z * co], cor = [1.12, 1.04, 1.2];
    for (let i = 0; i < n; i++) { const g = (i + .5) / n * 6.283 + a, d = Math.abs(Math.atan2(Math.sin(g - a), Math.cos(g - a))) * R; if (d < 14) continue; const x = m.x + Math.sin(g) * R, z = m.z + Math.cos(g) * R; por('muroG', x, y - .1, z, g, 1, cor); if (i % 3 === 0) por('torreG2', x, y - .1, z, g, 1, cor); }
    const [px, pz] = W(0, R); por('portaoG', px, y + .05, pz, a, 1, cor); for (const s of [-1, 1]) { const [tx, tz] = W(s * 13.4, R - 1.2); por('torreG2', tx, y - .1, tz, a, 1, cor); } const [bx, bz] = W(0, FUNDO); C.base = [bx, bz]; C.it = AND.map(A => { por(A.n, bx, y + A.y, bz, a, 1, cor); return MOD[A.n].it[MOD[A.n].it.length - 1]; });
    C.selos = []; for (const it of C.it) for (const c of it.cols) if (c.k.selo !== undefined) { C.selos[c.k.selo] = { c, x: c.x, z: c.z, y: c.y0, rot: c.rot, w: c.hx * 2, h: c.y1 - c.y0 }; c.off = true; }
    for (const [nm, x, z, r] of [['treino', -30, 26, 0], ['treino', -36, 20, 1], ['alvo', 34, 24, -1.2], ['alvo', 37, 19, -1.3], ['armas', 26, 33, 2.6], ['armas', -24, 37, -2.6], ['barraca', 40, 4, -1.5], ['barraca', -41, 2, 1.5], ['barraca', -40, -8, 1.5], ['blocos', 40, -10, 0], ['lenha', 33, 33, .6]]) if (MOD[nm]) { const [X, Z] = W(x, z); por(nm, X, y, Z, a + r); }
    G.pontos.covil = [V(...((p) => [p[0], y, p[1]])(W(0, 40)))];
  };
  // ponto do castelo para o mundo: andar -1 = pátio, 0 a 5 = andares
  C.ponto = (k, x, z) => { if (k < 0) { const [X, Z] = C.W(x, z); return { x: X, y: C.y, z: Z }; } const [X, Z] = C.W(x, z + FUNDO); return { x: X, y: C.y + AND[k].y, z: Z }; };
  // em que andar está quem ocupa este lugar (-2 = fora)
  C.onde = (x, y, z) => { const m = C.marco; if (C.y === undefined) return -2; const dx = x - m.x, dz = z - m.z, r = Math.hypot(dx, dz); if (r > 62) return -2; const s = Math.sin(C.rot), c = Math.cos(C.rot), lx = dx * c - dz * s, lz = dx * s + dz * c - FUNDO, h = y - C.y; for (let k = 5; k >= 0; k--) { const A = AND[k]; if (h > A.y - 1.2 && h < A.y + (A.topo ? 9 : A.H - 1.2) && Math.abs(lx) < A.S && Math.abs(lz) < A.S) return k; } return h < 7 ? -1 : -2; };
})();
