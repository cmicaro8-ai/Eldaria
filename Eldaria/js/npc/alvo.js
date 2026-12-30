// ELDÁRIA · moradores · ALVO: quem racha lenha tem uma tora na frente e quem minera tem uma pedra. Ninguém bate no ar
(() => {
  'use strict'; const N = 10, D = { Racha: [.93, 1.05, 'quebra_madeira', 0xd8b888, .74], Minera: [.8, .98, 'quebra_pedra', 0x9a958c, .42] }, L = {}, n = {}; let J, T, v;
  const cria = (k) => {
    const { mat, cil, pedra, VI, PE, TB } = J.AQ, B = new J.AQ.Balde();
    if (k === 'Racha') { B.add(VI, cil(.25, .28, .46, 14), 0xffffff, mat(0, .2, 0)); B.add(TB, cil(.235, .235, .012, 14), 0xffffff, mat(0, .432, 0)); B.add(VI, cil(.095, .1, .3, 9), 0xffffff, mat(0, .58, 0)); B.add(TB, cil(.088, .088, .008, 9), 0xffffff, mat(0, .732, 0)); for (const [x, z, a, b] of [[.34, .1, .4, 1.5], [-.33, -.06, 2, 1.52], [.27, -.3, 1.1, 1.5]]) B.add(VI, cil(.05, .055, .3, 6), 0xffffff, mat(x, .04, z, b, 0, a)); }
    else for (const [x, y, z, r, s] of [[0, .16, .05, .34, 3], [.3, .06, .1, .2, 7], [-.28, .07, -.02, .22, 11], [.1, .03, -.3, .12, 5], [-.16, .02, -.27, .09, 9]]) { const g = new T.IcosahedronGeometry(r, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const h = Math.sin(Math.round(p.getX(i) * 90) * 12.9 + Math.round(p.getY(i) * 90) * 78.2 + Math.round(p.getZ(i) * 90) * 37.7 + s) * 43758.5, q = .82 + .3 * (h - Math.floor(h)); p.setXYZ(i, p.getX(i) * q, p.getY(i) * q * .85, p.getZ(i) * q); } g.computeVertexNormals(); B.add(PE, g, 0xffffff, mat(x, y, z)); }
    const g = B.geo(); return Array.from({ length: N }, () => { const m = new T.Mesh(g, J.AQ.mDin); m.castShadow = m.receiveShadow = true; m.visible = false; J.cena().add(m); return m; });
  };
  window.NPC_ALVO = {
    L, ini(j) { J = j; T = MOTOR.THREE; v = new T.Vector3(); for (const k in D) { L[k] = cria(k); n[k] = 0; } },
    zera() { for (const k in n) n[k] = 0; },
    // a: morador; clip: animação que ele está fazendo agora; c: corpo de perto (ou nada, na multidão)
    poe(a, clip, esc, d, c) {
      const q = D[clip]; if (!q || !L[clip] || d > 70 || n[clip] >= N) return; const f = q[0] * esc, x = a.x + Math.sin(a.yaw) * f, z = a.z + Math.cos(a.yaw) * f;
      if (a.alX !== a.x || a.alW !== a.yaw || a.alK !== Math.round(a.y * 10) || J.G.time > a.alT) { a.alT = J.G.time + 1.5 + Math.random(); a.alK = Math.round(a.y * 10); a.alX = a.x; a.alW = a.yaw; a.alY = J.PH.chao(x, z, a.y + 1.5); a.alL = a.alY > a.y + .3; } // já tem monte de toras, carvão ou rocha ali: bate nele mesmo
      if (!a.alL) { const m = L[clip][n[clip]++]; m.position.set(x, a.alY - .02, z); m.rotation.y = a.yaw; m.visible = true; }
      if (c && d < 32) { const y = c.bones.hand_r.getWorldPosition(v).y - a.y; if (a.alH > q[1] * esc && y <= q[1] * esc) { J.A.toca(q[2], { pos: { x, y: a.y + q[4], z }, R: 34, v: .28, r: 1.1 + Math.random() * .25 }); J.EF.jato('po', 6, v.set(x, a.y + q[4], z), { v: 1.8, up: 1.2, g: 9, l: .5, s: .026, s2: .02, c: q[3] }); } a.alH = y; }
    },
    fecha() { for (const k in L) for (let i = n[k]; i < N; i++) L[k][i].visible = false; }
  };
})();
