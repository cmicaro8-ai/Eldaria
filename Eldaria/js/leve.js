// ELDÁRIA · DESEMPENHO: peças que tiram trabalho repetido do processador sem mudar a imagem.
// 1) posições só do que está visível; 2) corpos juntados em poucas malhas; 3) efeitos compilados antes de jogar.
(function () {
  // a conta de distância do navegador é lenta e cria lixo a cada chamada; o jogo faz milhares por quadro
  const hyp = Math.hypot; Math.hypot = function (a, b, c) { return arguments.length > 3 ? hyp.apply(Math, arguments) : c !== undefined ? Math.sqrt(a * a + b * b + c * c) : b !== undefined ? Math.sqrt(a * a + b * b) : Math.abs(a); };
  const L = window.LEVE = { st: {} }; let T;
  L.liga = (THREE) => {
    T = THREE; pendura(); /* o motor media cada corpo novo vértice por vértice (até 10 ms); quem está fora da tela já é tirado por 'antes' */ T.SkinnedMesh.prototype.computeBoundingSphere = function () { (this.boundingSphere ||= new T.Sphere()).radius = 1e5; }; const M = new T.Matrix4(), S = T.Skeleton.prototype, tudo = S.update; // cabeça, olhos e cabelo usam um ou dois ossos dos 65: só esses são calculados
    S.update = function () { const U = this._uso; if (!U) return tudo.call(this); const B = this.bones, I = this.boneInverses, O = this.boneMatrices; for (let i = 0; i < U.length; i++) { const k = U[i]; if (!B[k]) continue; M.multiplyMatrices(B[k].matrixWorld, I[k]); M.toArray(O, k * 16); } if (this.boneTexture !== null) this.boneTexture.needsUpdate = true; };
  };
  // ossos sem nada pendurado não têm o que desenhar: o motor pula o ramo inteiro (marca _v). Pendurar algo neles desfaz a marca.
  const vazio = (o) => { let v = o.isBone === true; const C = o.children; for (let i = 0; i < C.length; i++) if (!vazio(C[i])) v = false; if (o.isBone) o._v = v ? 1 : 0; return v; };
  const pendura = () => { const O = T.Object3D.prototype; for (const k of ['add', 'attach']) { const f = O[k]; O[k] = function (...a) { for (let p = this; p && p._v !== undefined; p = p.parent) p._v = 0; return f.apply(this, a); }; } };
  // lista de ossos com peso em cada malha; um esqueleto dividido por malhas diferentes soma as listas
  const OSS = new WeakMap(); const usa = (m) => {
    const a = m.geometry.attributes, k = m.skeleton, si = a.skinIndex, sw = a.skinWeight; if (!si || k._de === si) return; let u = OSS.get(si); if (!u) { const S = new Set(); for (let i = 0; i < si.count; i++) for (let j = 0; j < 4; j++) if (sw.getComponent(i, j) > 0) S.add(si.getComponent(i, j)); OSS.set(si, u = [...S].sort((x, y) => x - y)); }
    k._uso = k._uso ? [...new Set([...k._uso, ...u])] : u; k._de = si; };

  // O three.js recalcula a posição de todos os objetos da cena, até dos escondidos (milhares de ossos de reserva).
  // Aqui o ramo escondido é pulado e, quando volta a aparecer, é refeito por inteiro.
  L.cena = (cena) => {
    const OB = T.Object3D.prototype.updateMatrixWorld, SK = T.SkinnedMesh.prototype.updateMatrixWorld;
    const anda = (o, f) => {
      if (o._pulou) { o._pulou = false; f = true; }
      const u = o.updateMatrixWorld; if (u !== OB && u !== SK && o !== cena) { o.updateMatrixWorld(f); return; }
      if (o.matrixAutoUpdate) o.updateMatrix();
      const fo = o._fora === 1; // pessoa longe e fora da tela: só o lugar dela é atualizado, não os ossos
      if (o.matrixWorldNeedsUpdate || f) { if (o.matrixWorldAutoUpdate) { if (o.parent === null) o.matrixWorld.copy(o.matrix); else o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix); } o.matrixWorldNeedsUpdate = false; f = true; }
      const C = o.children; for (let i = 0, n = C.length; i < n; i++) { const c = C[i]; if (c.visible && !fo) anda(c, f); else c._pulou = true; }
      if (u === SK) { if (o.bindMode === 'detached') o.bindMatrixInverse.copy(o.bindMatrix).invert(); else o.bindMatrixInverse.copy(o.matrixWorld).invert(); }
    };
    cena.updateMatrixWorld = (f) => { if (f) OB.call(cena, true); else anda(cena, false); };
  };

  // conta do processador por quadro (simulação + ordens de desenho), para o painel de fps e para o ajuste automático
  Object.assign(L.st, { js: 0, passo: 0, des: 0, calls: 0, tri: 0 });
  L.mede = (a, b, ren) => { const s = L.st, i = ren.info.render; s.passo += (a - s.passo) * .08; s.des += (b - s.des) * .08; s.js = s.passo + s.des; s.calls = i.calls; s.tri = i.triangles; };
  // relógio da própria placa de vídeo (quando o navegador deixa ler): mede quanto ela leva em cada quadro, um a cada seis
  const RL = { q: null, on: 0, n: 0, x: undefined }; L.placa = (ren, ini) => { const gl = ren.getContext(); if (RL.x === undefined) RL.x = gl.getExtension('EXT_disjoint_timer_query_webgl2'); if (!RL.x) return; if (!ini) { if (RL.on) { gl.endQuery(RL.x.TIME_ELAPSED_EXT); RL.on = 0; } return; }
    if (RL.q) { if (!gl.getQueryParameter(RL.q, gl.QUERY_RESULT_AVAILABLE)) { if (++RL.n > 90) { gl.deleteQuery(RL.q); RL.q = null; } return; } if (!gl.getParameter(RL.x.GPU_DISJOINT_EXT)) { const m = gl.getQueryParameter(RL.q, gl.QUERY_RESULT) / 1e6; if (m > .05 && m < 400) L.st.gpu = L.st.gpu ? L.st.gpu + (m - L.st.gpu) * .3 : m; } gl.deleteQuery(RL.q); RL.q = null; RL.n = 0; return; }
    if (++RL.n % 6) return; RL.n = 0; RL.q = gl.createQuery(); gl.beginQuery(RL.x.TIME_ELAPSED_EXT, RL.q); RL.on = 1; };
  // nome da placa: sem aceleração de vídeo ligada no navegador, nenhum jogo 3D anda; é melhor avisar
  L.nomePlaca = (ren) => { const gl = ren.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'), n = String(e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)); return { nome: n.replace(/^ANGLE \((.*)\)$/, '$1').split(',').slice(0, 2).join(' ').replace(/\s*\(0x[0-9A-F]+\)|Direct3D.*|vs_\d.*/gi, '').trim(), soft: /swiftshader|llvmpipe|software|basic render/i.test(n) }; };
  L.painel = () => (L.st.gpu ? `placa ${L.st.gpu.toFixed(1)} ms · ` : '') + `proc. ${L.st.js.toFixed(1)} ms (${L.st.passo.toFixed(1)}+${L.st.des.toFixed(1)}) · ${L.st.calls} ch · ${Math.round(L.st.tri / 1000)}k tri`;

  // Sol, vento, névoa e companhia são iguais para todos os objetos do quadro. Vão uma vez por quadro para cada efeito,
  // não a cada objeto (o motor3d.js foi ajustado para respeitar a marca _fx).
  L.fixos = (ren, U) => { globalThis.__quadro = 1; for (const k in U) if (U[k] && 'value' in U[k]) U[k]._fx = 1; const f = ren.render; ren.render = function (a, b) { globalThis.__quadro++; return f.call(this, a, b); }; };

  // Junta as malhas de um modelo que usam o mesmo material. Cada uma guarda os vértices numa escala própria
  // (compactação do arquivo); a diferença é constante, então dá para levar todas para o mesmo espaço.
  const val = (a, i, n, o, k) => { o[k] = a.getX(i); if (n > 1) o[k + 1] = a.getY(i); if (n > 2) o[k + 2] = a.getZ(i); if (n > 3) o[k + 3] = a.getW(i); };
  const passa = (a, b) => { // matriz que leva os vértices de b para o espaço de a; null se não for uma só para todos os ossos
    const A = a.skeleton, B = b.skeleton; if (A.bones.length !== B.bones.length) return null; let D = null; const m = new T.Matrix4();
    for (let i = 0; i < A.bones.length; i++) { if (A.bones[i].name !== B.bones[i].name) return null; m.copy(A.boneInverses[i]).invert().multiply(B.boneInverses[i]); if (!D) { D = m.clone(); continue; } for (let k = 0; k < 16; k++) if (Math.abs(D.elements[k] - m.elements[k]) > 2e-3) return null; }
    const e = D.elements; if (e[0] <= 0 || Math.abs(e[0] - e[5]) > 1e-3 * e[0] || Math.abs(e[0] - e[10]) > 1e-3 * e[0] || Math.abs(e[1]) + Math.abs(e[2]) + Math.abs(e[6]) > 1e-3 * e[0]) return null; return D;
  };
  L.junta = (raiz, o = {}) => {
    raiz.updateMatrixWorld(true); const M = []; raiz.traverse(x => { if (x.isSkinnedMesh) M.push(x); }); const gr = [];
    for (const m of M) { if (Array.isArray(m.material) || m.morphTargetInfluences?.length) continue; let ok = 0; for (const g of gr) { const a = g[0][0]; if (o.cores ? (a.material.map || m.material.map) : a.material !== m.material) continue; if (!!a.geometry.attributes.uv !== !!m.geometry.attributes.uv && !o.cores) continue; if (!a.bindMatrix.equals(m.bindMatrix) || !a.matrixWorld.equals(m.matrixWorld)) continue; const D = passa(a, m); if (!D) continue; g.push([m, D]); ok = 1; break; } if (!ok) gr.push([[m, new T.Matrix4()]]); }
    let n = 0; for (const g of gr) { if (g.length < 2) continue; const a = g[0][0], NV = g.reduce((s, [m]) => s + m.geometry.attributes.position.count, 0), NI = g.reduce((s, [m]) => s + m.geometry.index.count, 0), P = new Float32Array(NV * 3), N = new Float32Array(NV * 3), U = a.geometry.attributes.uv ? new Float32Array(NV * 2) : null, C = o.cores ? new Float32Array(NV * 3) : null, J = new Uint8Array(NV * 4), W = new Float32Array(NV * 4), I = new (NV > 65535 ? Uint32Array : Uint16Array)(NI), v = new T.Vector3(); let b = 0, q = 0;
      for (const [m, D] of g) { const t = m.geometry.attributes, c = t.position.count, x = m.geometry.index; for (let i = 0; i < c; i++) { v.fromBufferAttribute(t.position, i).applyMatrix4(D).toArray(P, (b + i) * 3); val(t.normal, i, 3, N, (b + i) * 3); if (U) val(t.uv, i, 2, U, (b + i) * 2); if (C) m.material.color.toArray(C, (b + i) * 3); val(t.skinIndex, i, 4, J, (b + i) * 4); val(t.skinWeight, i, 4, W, (b + i) * 4); } for (let i = 0; i < x.count; i++) I[q++] = x.getX(i) + b; b += c; }
      const G = new T.BufferGeometry(), at = (k, A, s) => G.setAttribute(k, new T.BufferAttribute(A, s)); at('position', P, 3); at('normal', N, 3); if (U) at('uv', U, 2); if (C) at('color', C, 3); at('skinIndex', J, 4); at('skinWeight', W, 4); G.setIndex(new T.BufferAttribute(I, 1));
      a.geometry = G; if (C) { a.material = a.material.clone(); a.material.color.set(0xffffff); a.material.userData.tinge = 1; } for (let i = 1; i < g.length; i++) { g[i][0].parent.remove(g[i][0]); n++; } }
    return n;
  };
  // os dois níveis do gato vinham desenhados um por cima do outro
  L.modelo = (nome, cena) => { if (nome === 'Cat') { const r = []; cena.traverse(x => { if (x.isSkinnedMesh && /LOD[1-9]/.test(x.name)) r.push(x); }); r.forEach(x => x.parent.remove(x)); } if (/^(Male|Female)_/.test(nome)) return L.junta(cena); if (/^(Dragon_Evolved|Wolf|Deer|Horse|Fox|Cow|Donkey|Husky|ShibaInu|Pig|Sheep)$/.test(nome)) return L.junta(cena, { cores: 1 }); return 0; };

  // Versões simplificadas de um corpo: os vértices são os mesmos, só a lista de triângulos encolhe. O jogo nunca vê a troca;
  // ela existe só enquanto o quadro é desenhado. 'sombra' vai para o mapa de sombras, 'longe' para quem está distante.
  const NV = new WeakMap(), CEL = { sombra: .05, longe: .024, meio: .012 };
  const niveis = (m) => {
    const b = m._g0 || m.geometry; let r = NV.get(b); if (r) return r; const t0 = performance.now(), n = b.attributes.position.count, X = b.index.array, v = new T.Vector3(), Q = new Float32Array(n * 3), os = new Uint8Array(n), si = b.attributes.skinIndex, sw = b.attributes.skinWeight; if (!si || !sw || !m.geometry.attributes.skinIndex || !m.geometry.attributes.skinWeight) { r = { n: -1 }; NV.set(b, r); (L.st.semPeso ||= []).push([m.name, m.parent?.name, m.parent?.parent?.name, Object.keys(b.attributes).join(), !!m._g0, b === m.geometry]); console.warn('malha sem pesos', JSON.stringify(L.st.semPeso)); return r; } m.skeleton.update();
    { // cada vértice segue só o osso que mais pesa: basta para medir distâncias e é muito mais rápido que a pele completa
      const A = b.attributes.position, BM = m.skeleton.boneMatrices, bE = m.bindMatrix.elements, we = m.matrixWorld.elements, sc = Math.hypot(we[0], we[1], we[2]); for (let i = 0; i < n; i++) { let k = 0, w = -1; for (let j = 0; j < 4; j++) { const q = sw.getComponent(i, j); if (q > w) { w = q; k = si.getComponent(i, j); } } os[i] = k; const px = A.getX(i), py = A.getY(i), pz = A.getZ(i), x = bE[0] * px + bE[4] * py + bE[8] * pz + bE[12], y = bE[1] * px + bE[5] * py + bE[9] * pz + bE[13], z = bE[2] * px + bE[6] * py + bE[10] * pz + bE[14], o = k * 16; Q[i * 3] = (BM[o] * x + BM[o + 4] * y + BM[o + 8] * z + BM[o + 12]) * sc; Q[i * 3 + 1] = (BM[o + 1] * x + BM[o + 5] * y + BM[o + 9] * z + BM[o + 13]) * sc; Q[i * 3 + 2] = (BM[o + 2] * x + BM[o + 6] * y + BM[o + 10] * z + BM[o + 14]) * sc; } }
    // pontos vizinhos só se juntam se também forem vizinhos na foto da roupa: juntar pedaços distantes da foto manchava o corpo de preto ao longe.
    // Na costura, os dois lados escolhem o mesmo ponto do espaço, para não abrir fresta.
    const uvA = b.attributes.uv, uvK = new Uint16Array(n), mesmo = new Uint32Array(n); { const P = new Map(); for (let i = 0; i < n; i++) { if (uvA) uvK[i] = (Math.floor(uvA.getX(i) * 20) & 63) * 64 + (Math.floor(uvA.getY(i) * 20) & 63); const k = Math.round(Q[i * 3] * 4e3) + ',' + Math.round(Q[i * 3 + 1] * 4e3) + ',' + Math.round(Q[i * 3 + 2] * 4e3), z = P.get(k); if (z === undefined) { P.set(k, i); mesmo[i] = i; } else mesmo[i] = z; } }
    r = {}; for (const nm in CEL) { const c = CEL[nm], M = new Map(), CA = new Map(), mp = new Uint32Array(n), cel = new Float64Array(n), sb = nm === 'sombra'; for (let i = 0; i < n; i++) { const k = cel[i] = ((os[i] * 256 + (Math.round(Q[i * 3] / c) & 255)) * 256 + (Math.round(Q[i * 3 + 1] / c) & 255)) * 256 + (Math.round(Q[i * 3 + 2] / c) & 255); if (!CA.has(k)) CA.set(k, mesmo[i]); }
      if (!sb) for (let i = 0; i < n; i++) if (CA.get(cel[i]) === mesmo[i]) { const k = cel[i] * 4096 + uvK[i]; if (!M.has(k)) M.set(k, i); }
      for (let i = 0; i < n; i++) { const k = sb ? cel[i] : cel[i] * 4096 + uvK[i], z = M.get(k); if (z === undefined) { M.set(k, i); mp[i] = i; } else mp[i] = z; }
      const I = [], ja = new Set(); for (let i = 0; i < X.length; i += 3) { const a = mp[X[i]], d = mp[X[i + 1]], e = mp[X[i + 2]]; if (a === d || d === e || a === e) continue; const l = Math.min(a, d, e), h = Math.max(a, d, e), k = (l * 65536 + (a + d + e - l - h)) * 65536 + h; if (sb) { if (ja.has(k)) continue; ja.add(k); } I.push(a, d, e); }
      r[nm] = new T.BufferAttribute(new (n > 65535 ? Uint32Array : Uint16Array)(I), 1); } r.n = X.length; NV.set(b, r); L.st.nivelMs = (L.st.nivelMs || 0) + performance.now() - t0; return r;
  }; const o0 = { setFromMatrixPosition: (m) => (o0.v ||= new T.Vector3()).setFromMatrixPosition(m) };
  const leveDe = (m, nm) => { // geometria leve com os mesmos atributos; corpo cortado tem triângulos próprios e fica como está
    const g = m.geometry; if (g._leve) return g; const r = NV.get(m._g0 || g); if (!r || g.index.count !== r.n) return g; const c = g._lv ||= {}; let q = c[nm];
    if (!q || q._f !== g.attributes.fer) { q = c[nm] = new T.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(r[nm]); q.boundingSphere = g.boundingSphere; q._leve = 1; q._f = g.attributes.fer; } return q; };
  L.esc = 1; const SS = new Map(); L.soSombra = (m, v) => { m.visible = false; SS.set(m, v); };
  // construções enormes ficam sempre na lista; com uma esfera em volta, só vão para a placa quando entram na tela ou na sombra
  L.esfera = (l, br) => { const P = l.P, n = l.n; if (!n || !br) return; const c = new T.Vector3(); for (let i = 0; i < n; i++) c.x += P[i * 4] / n, c.y += P[i * 4 + 1] / n, c.z += P[i * 4 + 2] / n; let r = 0; for (let i = 0; i < n; i++) r = Math.max(r, Math.hypot(P[i * 4] - c.x, P[i * 4 + 1] - c.y, P[i * 4 + 2] - c.z) + br * P[i * 4 + 3]); l.g.boundingSphere = new T.Sphere(c, r * 1.02 + 1); l.m.frustumCulled = true; };
  let lista = [], miudo = [], tq = 0, nq = 0; const volta = [], fora = [], fr = { f: null, m: null, s: null, c: null }, plS = [0, 1, 2, 3, 4, 5];
  const geoOk = (x) => x.isSkinnedMesh && x.geometry.index && x.geometry.attributes.skinIndex;
  L.recolhe = (cena) => { // corpos e pecinhas soltas em cena: refeito a cada poucos quadros
    lista = []; miudo = []; cena.traverseVisible(x => { if (x.isBone && !x.parent?.isBone) vazio(x); if (geoOk(x)) { lista.push(x); usa(x); x._pz ||= x.skeleton.bones.find(b => b.name === 'pelvis') || x.skeleton.bones[0]; if (!x._rz) { let q = x; while (q.parent && q.parent.parent && q.parent.parent !== cena) q = q.parent; x._rz = q.parent?.parent === cena && q !== x && q.children.length < 24 ? q : null; } } else if (x.isMesh && !x.isInstancedMesh && !x.isSkinnedMesh && !x.geometry.isInstancedBufferGeometry && x.geometry.index && x.geometry.index.count < 2400 && x.geometry.attributes.position?.count && x.layers.mask === 1 && x.renderOrder === 0 && !x.material.isShaderMaterial) { const b = x.geometry.boundingSphere || (x.geometry.computeBoundingSphere(), x.geometry.boundingSphere); if (b.radius * x.matrixWorld.getMaxScaleOnAxis() < 1.2) miudo.push(x); } }); };
  const some = (m) => { fora.push(m, m.layers.mask); m.layers.mask = 0; };
  const dentro = (F, c, r, pl) => { for (const k of pl) if (F.planes[k].distanceToPoint(c) < -r) return false; return true; }, LAD = [0, 1, 4]; // esquerda, direita e longe: o reflexo na água usa a mesma lista
  L.antes = (cena, cam, h) => { // h: altura da imagem em pontos; a troca acontece quando o detalhe some no tamanho de um ponto
    L.depois(); const qd = ++nq; if (--tq < 0) { tq = 12; L.recolhe(cena); } L.esc = Math.max(.45, Math.min(1, h / 900)); const D = L.longeD = Math.max(28, Math.min(42, h / 28)), DM = Math.max(15, D * .5), // perto fica sempre inteiro, em qualquer resolução
       x = cam.position.x, y = cam.position.y, z = cam.position.z, F = fr.f ||= new T.Frustum(), Mx = fr.m ||= new T.Matrix4(), c = fr.c ||= new T.Vector3(), foco = h * .5 * cam.projectionMatrix.elements[5]; let novo = 1;
    cam.updateMatrixWorld(); F.setFromProjectionMatrix(Mx.multiplyMatrices(cam.projectionMatrix, Mx.copy(cam.matrixWorld).invert()));
    for (const m of lista) { const z0 = m._rz; if (z0 && z0._q !== qd) { z0._q = qd; c.setFromMatrixPosition(z0.matrixWorld); c.y += 1; z0._fora = Math.hypot(c.x - x, c.y - y, c.z - z) > 24 && !dentro(F, c, 9, LAD) ? 1 : 0; } if (z0?._fora) { some(m); continue; }
      if (!m.visible || !m.parent || !m.geometry.attributes.position || !(m._g0 || m.geometry).attributes.position) { tq = Math.min(tq, 3); L.st.vazias = (L.st.vazias || 0) + 1; /* pedaço que acabou de sumir */ continue; } c.setFromMatrixPosition(m._pz.matrixWorld); const d = Math.hypot(c.x - x, c.y - y, c.z - z), r = 2.6 + (m._raio ||= m.geometry.boundingSphere ? Math.min(12, m.geometry.boundingSphere.radius * m.matrixWorld.getMaxScaleOnAxis()) : 0); if (d > 6 && !dentro(F, c, r, LAD)) some(m); if (m.contorno) continue;
      m._longe = d > D; if (!NV.has(m._g0 || m.geometry)) { if ((m._g0 || m.geometry).index.count < 900 || novo-- <= 0) continue; niveis(m); } /* beirada de corte já é pequena */ const g = m.geometry; volta.push(m, g); if (d > D || d > DM && m.name !== 'real_pelo') { m.geometry = leveDe(m, d > D ? 'longe' : 'meio'); if (!m.geometry.index.count && m.layers.mask) some(m); } }
    for (const m of miudo) { if (!m.parent || !m.visible) continue; const b = m.geometry.boundingSphere; if (!b) continue; c.copy(b.center).applyMatrix4(m.matrixWorld); const d = Math.hypot(c.x - x, c.y - y, c.z - z), r = b.radius * m.matrixWorld.getMaxScaleOnAxis(); m._px = r * foco / Math.max(d, .1); if (d > 6 && (m._px < 1.3 || !dentro(F, c, r + 1.2, LAD))) some(m); }
  };
  // no mapa de sombras entram as versões mais simples, só de quem está dentro da área que tem sombra
  L.sombra = (ren) => { const S = ren.shadowMap, f = S.render; S.render = function (luzes, ...a) { if (!S.needsUpdate && !S.autoUpdate) return f.call(this, luzes, ...a); const V = [], K = [], c = fr.c; for (let i = 0; i < fora.length; i += 2) fora[i].layers.mask = fora[i + 1];
    for (let i = 0; i < volta.length; i += 2) { const m = volta[i]; if (!m.castShadow) continue; V.push(m, m.geometry); m.geometry = volta[i + 1]; m.geometry = leveDe(m, 'sombra'); }
    const l = luzes.length === 1 && luzes[0].isDirectionalLight && luzes[0].shadow; if (l && c) { l.updateMatrices(luzes[0]); const F = l.getFrustum(), tira = (m) => { K.push(m, m.layers.mask); m.layers.mask = 0; }; for (const m of lista) if (m._rz?._fora) { if (m.layers.mask) tira(m); } else if (m.castShadow && m.visible && m.parent && !dentro(F, c.setFromMatrixPosition(m._pz.matrixWorld), 2.6 + (m._raio || 0), plS)) tira(m); for (const m of miudo) if (m.castShadow && m._px < 5) tira(m); }
    for (const [m, v] of SS) m.visible = v || L.todos === 1; try { return f.call(this, luzes, ...a); } finally { for (const m of SS.keys()) m.visible = false; for (let i = 0; i < V.length; i += 2) V[i].geometry = V[i + 1]; for (let i = 0; i < K.length; i += 2) K[i].layers.mask = K[i + 1]; for (let i = 0; i < fora.length; i += 2) fora[i].layers.mask = 0; } }; };
  // devolve a memória da placa quando um lutador sai de cena: antes sobravam ossos e cortes de cada um que morria
  L.niveis = (m) => { if (geoOk(m) && !m.contorno && !NV.has(m._g0 || m.geometry) && (m._g0 || m.geometry).index.count >= 900) { m.updateWorldMatrix(true, false); niveis(m); return 1; } return 0; };
  L.larga = (g) => { for (const k in g._lv || {}) { const q = g._lv[k]; q.attributes = {}; q.index = null; q.dispose(); } g._lv = null; }; // os vértices são da geometria original e continuam lá
  const livra = (g) => { if (!g || NV.has(g)) return; L.larga(g); const f = g.attributes.fer; g.attributes = f ? { fer: f } : {}; g.dispose(); }; // só o que é deste corpo; o que é do modelo fica para os outros
  L.solta = (raiz, C) => { L.depois(); for (const r of [raiz, C?.metade?.raiz]) r?.traverse(m => { if (!m.isSkinnedMesh || m.contorno) return; if (m.geometry !== m._g0 && (m._g0 || r !== raiz)) livra(m.geometry); m.skeleton.dispose(); }); for (const k in C?.toco0 || {}) { const t = C.toco0[k]; for (const b of t.bordas || []) b.geometry?.dispose(); t.tampa?.geometry?.dispose(); } };
  L.depois = () => { for (let i = 0; i < volta.length; i += 2) volta[i].geometry = volta[i + 1]; volta.length = 0; for (let i = 0; i < fora.length; i += 2) fora[i].layers.mask = fora[i + 1]; fora.length = 0; };

  // Tudo que só apareceria no meio da luta (carne, osso, corte, armadura, magia) é montado e desenhado uma vez atrás
  // da tela de carregar. Sem isso a placa de vídeo compila o efeito na hora do golpe e o jogo congela.
  L.aquece = async (o) => {
    const { ren, cena, cam, P, G } = o, t0 = performance.now(), n0 = ren.info.programs.length, MT = window.VIDA?.mult;
    try { if (window.REAL?.ok) { for (const k of (MT?.fila || [])) { const [r, c] = k.split('|'); window.REAL.textura(r); window.REAL.textura(c + '_cab'); } await window.REAL.espera(); } while (MT?.fila?.length) { MT.prepara(MT.fila.shift()); await o.tick(.955); } } catch (e) { console.warn('leve', e); }
    const aM = window.MAR; let volta0 = null; try {
      if (aM?.npc && aM.ar && !G.teste) { // daqui para baixo é tudo num fôlego só: ninguém vê e nada fica pela metade
        const ev = aM.aoEvento, mg = aM.msg, PM = window.jogo.PO.M, nu = PM.numero, H0 = { tremor: G.tremor, lento_: G.lento_ }; aM.aoEvento = aM.msg = PM.numero = () => {}; volta0 = () => { aM.limpa(); aM.S.fila.length = 0; aM.S.agenda.length = 0; aM.S.hs = 0; aM.S.cine = null; window.jogo.EF.zeraEfeitos(); aM.ar.drena?.(); aM.aoEvento = ev; aM.msg = mg; PM.numero = nu; Object.assign(G, H0); }; const s = Math.sin(P.cy), c = Math.cos(P.cy), feitos = [], corte = (n, r, eixo) => ({ regiao: r, seg: 0, u: .5, eixo, ponto: { x: n.p.x, y: n.p.y + 1.2, z: n.p.z }, vel: { x: 1, y: 0, z: 0 }, fio: { x: 0, y: 0, z: 1 } }), base = { ...aM.f.p };
        const casos = [['bracoE', { armadura: 'senhor', arma: 'noite' }], ['cabeca', { armadura: 'couro', arma: 'colosso' }], ['pernaE', { armadura: 'capitao', arma: 'aldermark' }], ['torso', { armadura: 'culto' }], ['explosao', {}], ['gelo', {}], ['cinzas', {}]];
        for (let i = 0; i < casos.length; i++) { const [rg, cfg] = casos[i], n = aM.npc({ modo: 'passivo', x: P.x + s * 3 + c * (i - 1.5) * 1.4, z: P.z + c * 3 - s * (i - 1.5) * 1.4, yaw: P.cy + Math.PI, ...cfg }); feitos.push(n); }
        for (let k = 0; k < 4; k++) G.mar.antes(1 / 60);
        feitos.forEach((n, i) => { try { const k = casos[i][0], ex = i > 3; if (ex) aM.gore.explode([...aM.S.corpos.values()].find(c => c.f === n.f), { f: n.f, modo: k, ponto: { x: n.f.p.x, y: n.f.p.y + 1, z: n.f.p.z }, vel: { x: 1, y: .4, z: 0 } }); else aM.ar.decepa(n.f, casos[i][0], corte(n.f, casos[i][0]), 1, null); } catch (e) { /* região sem corte neste corpo */ } });
        for (let k = 0; k < 14; k++) { G.mar.antes(1 / 60); G.mar.depois(1 / 60, cam); }
        const tira = aM.entranhas.amostras(cena, [...aM.S.corpos.values()].find(c => c.f === feitos[2].f)); let ob = []; try { ob = o.obra(); cena.add(...ob); } catch (e) { console.warn('leve', e); } const semT = aM.talhos?.amostra(P); const fer = window.MONSTROS?.amostras?.(); L.compila(o); for (const p of ren.info.programs) p.usedTimes++; fer?.(); semT?.(); /* senão some junto com o último corpo que o usou, e a próxima luta compila de novo */ tira(); for (const x of ob) { cena.remove(x); x.geometry.attributes = {}; x.geometry.index = null; /* os vértices são do modelo original: soltá-los aqui apagava a construção */ x.geometry.dispose(); for (const k of [x.material, x.customDepthMaterial]) k.dispose(); } volta0(); volta0 = null; Object.assign(aM.f.p, base);
      }
    } catch (e) { console.warn('leve', e); try { volta0?.(); } catch (x) { /* nada criado */ } }
    L.st.aquece = [Math.round(performance.now() - t0), n0, ren.info.programs.length];
  };
  // desenha uma vez, num canto pequeno, um exemplo de cada efeito da cena, inclusive dos objetos escondidos
  L.compila = ({ ren, cena, cam, desenha }) => {
    window.LENTE?.alvo(); ren.compile(cena, cam); for (const p of ren.info.programs) { p.getUniforms(); p.getAttributes(); }
    const mu = [], vi = new Set(); L.recolhe(cena); cena.traverse(x => { if (x.isSkinnedMesh && !x.contorno && x.geometry.index && x.geometry.attributes.skinIndex) { x.updateWorldMatrix(true, false); if (x.geometry.index.count >= 900) niveis(x); } if (!x.isMesh && !x.isPoints || !x.material || Array.isArray(x.material) || !x.geometry?.attributes?.position) return; const p = ren.properties.get(x.material).currentProgram, k = (x.castShadow && x.customDepthMaterial ? x.customDepthMaterial.uuid : x.castShadow ? 'S' + (x.material.map ? 1 : 0) + x.material.side + (x.material.alphaTest > 0 ? 1 : 0) : '') + (p ? p.id + (x.isSkinnedMesh ? 's' : x.isInstancedMesh ? 'i' : 'm') : x.material.uuid); if (vi.has(k)) return; vi.add(k); const L1 = []; for (let q = x; q; q = q.parent) if (!q.visible) L1.push(q); mu.push([x, x.frustumCulled, L1]); });
    for (const [x, , l] of mu) { x.frustumCulled = false; for (const q of l) q.visible = true; } L.todos = 1; try { ren.shadowMap.needsUpdate = true; desenha(); } finally { L.todos = 0; for (const [x, f, l] of mu) { x.frustumCulled = f; for (const q of l) q.visible = false; } }
  };
})();
