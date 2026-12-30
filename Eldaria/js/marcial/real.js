// ELDÁRIA · personagens realistas: rostos com expressão, armaduras e roupas presas ao mesmo esqueleto do jogo
// Os dados vêm comprimidos (dados/gente_*.js). Cada textura só é aberta quando alguém a usa pela primeira vez.
(function () {
  const R = window.REAL = { ok: false, st: { ms: 0, tex: 0 } }, GEO = {}, PAC = []; let T, OSSOS, INV;
  const EXPR = ['pisca', 'raiva', 'triste', 'medo', 'dor', 'grito', 'sorri', 'abre', 'bico', 'olhoX', 'olhoY'], lim = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  // ---------- leitura do pacote
  const de64 = (s) => { const b = atob(s), n = b.length, u = new Uint8Array(n); for (let i = 0; i < n; i++) u[i] = b.charCodeAt(i); return u; };
  // descompressão própria para navegadores antigos que não têm DecompressionStream
  const infla = R.infla = (d) => {
    let p = 10, bb = 0, bc = 0, o = 0; const F = d[3]; if (F & 4) p += 2 + d[p] + d[p + 1] * 256; if (F & 8) while (d[p++]); if (F & 16) while (d[p++]); if (F & 2) p += 2; const L = d.length, tam = d[L - 4] | d[L - 3] << 8 | d[L - 2] << 16 | d[L - 1] << 24, S = new Uint8Array(tam >>> 0);
    const bit = (n) => { while (bc < n) { bb |= d[p++] << bc; bc += 8; } const v = bb & (1 << n) - 1; bb >>>= n; bc -= n; return v; };
    const arv = (len) => { const c = new Uint16Array(16), of = new Uint16Array(16), s = new Uint16Array(len.length); for (const l of len) c[l]++; c[0] = 0; for (let i = 1; i < 16; i++) of[i] = of[i - 1] + c[i - 1]; for (let i = 0; i < len.length; i++) if (len[i]) s[of[len[i]]++] = i; return { c, s }; };
    const le = (h) => { let cod = 0, pri = 0, ix = 0; for (let l = 1; l < 16; l++) { cod |= bit(1); const n = h.c[l]; if (cod - n < pri) return h.s[ix + cod - pri]; ix += n; pri = pri + n << 1; cod <<= 1; } throw Error('pacote danificado'); };
    const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0], DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DE = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13], OR = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
    for (let fim = 0; !fim;) { fim = bit(1); const t = bit(2); if (!t) { bb = bc = 0; const n = d[p] | d[p + 1] << 8; p += 4; S.set(d.subarray(p, p + n), o); p += n; o += n; continue; } let hl, hd; if (t === 1) { const l = new Uint8Array(288); l.fill(8, 0, 144); l.fill(9, 144, 256); l.fill(7, 256, 280); l.fill(8, 280); hl = arv(l); hd = arv(new Uint8Array(30).fill(5)); } else { const a = bit(5) + 257, b = bit(5) + 1, c = bit(4) + 4, q = new Uint8Array(19); for (let i = 0; i < c; i++) q[OR[i]] = bit(3); const h = arv(q), l = new Uint8Array(a + b); for (let i = 0; i < a + b;) { const s = le(h); if (s < 16) l[i++] = s; else { const v = s === 16 ? l[i - 1] : 0; let n = s === 16 ? 3 + bit(2) : s === 17 ? 3 + bit(3) : 11 + bit(7); while (n--) l[i++] = v; } } hl = arv(l.subarray(0, a)); hd = arv(l.subarray(a)); }
      for (; ;) { let s = le(hl); if (s < 256) S[o++] = s; else if (s === 256) break; else { s -= 257; let n = LB[s] + bit(LE[s]); const e = le(hd), v = DB[e] + bit(DE[e]); for (let q = o - v; n--;) S[o++] = S[q++]; } } } return S;
  };
  const abre = async (s) => { const d = de64(s); if (typeof DecompressionStream !== 'undefined') try { return new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); } catch (e) { /* segue pela nossa */ } return infla(d); };
  // planos de bytes com diferenças -> vetor intercalado
  const d16 = (u, [o, l], c, Tp) => { const n = l / (2 * c), a = new Tp(n * c); for (let k = 0; k < c; k++) { let v = 0; const lo = o + k * 2 * n, hi = lo + n; for (let i = 0; i < n; i++) { const z = u[lo + i] | u[hi + i] << 8; v += z >>> 1 ^ -(z & 1); a[i * c + k] = v; } } return a; };
  const d8 = (u, o, l, c, Tp, dif) => { const n = l / c, a = new Tp(n * c); for (let k = 0; k < c; k++) { let v = 0; for (let i = 0; i < n; i++) { v = dif ? v + u[o + k * n + i] : u[o + k * n + i]; a[i * c + k] = v; } } return a; };
  const geo = (u, m) => {
    const g = new T.BufferGeometry(), p = d16(u, m.p, 3, Int16Array), n = m.n, P = new Float32Array(p.length); for (let i = 0; i < p.length; i++) P[i] = p[i] / 14000; const at = (k, a, s, z) => g.setAttribute(k, new T.BufferAttribute(a, s, z)); at('position', P, 3); at('normal', d8(u, ...m.r, 3, Int8Array, 1), 3, true); at('uv', d16(u, m.uv, 2, Uint16Array), 2, true); at('skinIndex', d8(u, ...m.j, 4, Uint8Array, 1), 4);
    const w8 = d8(u, ...m.w, 4, Uint8Array), w = new Float32Array(n * 4); for (let i = 0; i < n * 4; i += 4) { const q = w8[i] + w8[i + 1] + w8[i + 2] + w8[i + 3] || 1; for (let c = 0; c < 4; c++) w[i + c] = w8[i + c] / q; } at('skinWeight', w, 4); g.setIndex(new T.BufferAttribute(d16(u, m.i, 1, Uint16Array), 1));
    if (m.mx) expressoes(g, u, m, p); g.boundingSphere = new T.Sphere(new T.Vector3(0, .95, 0), 1.5); g.nc = m.nc; return g;
  };
  // desvios de cada expressão; as normais são refeitas aqui para a luz acompanhar rugas e sorriso
  const expressoes = (g, u, m, p) => {
    const n = m.n, P = g.attributes.position.array, ix = g.index.array, nc = m.nc, W = new Map(), dono = new Uint32Array(n); for (let i = 0; i < n; i++) { const k = (p[i * 3] + 32768) * 4294967296 + (p[i * 3 + 1] + 32768) * 65536 + p[i * 3 + 2] + 32768; if (!W.has(k)) W.set(k, i); dono[i] = W.get(k); }
    const N = new Float32Array(n * 3), calc = (D) => { N.fill(0); for (let t = 0; t < nc; t += 3) { const a = ix[t] * 3, b = ix[t + 1] * 3, c = ix[t + 2] * 3, q = D || Z, ax = P[a] + q[a], ay = P[a + 1] + q[a + 1], az = P[a + 2] + q[a + 2], bx = P[b] + q[b] - ax, by = P[b + 1] + q[b + 1] - ay, bz = P[b + 2] + q[b + 2] - az, cx = P[c] + q[c] - ax, cy = P[c + 1] + q[c + 1] - ay, cz = P[c + 2] + q[c + 2] - az, x = by * cz - bz * cy, y = bz * cx - bx * cz, z = bx * cy - by * cx; for (let k = 0; k < 3; k++) { const d = dono[ix[t + k]] * 3; N[d] += x; N[d + 1] += y; N[d + 2] += z; } } const S = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const d = dono[i] * 3, l = Math.hypot(N[d], N[d + 1], N[d + 2]) || 1; S[i * 3] = N[d] / l; S[i * 3 + 1] = N[d + 1] / l; S[i * 3 + 2] = N[d + 2] / l; } return S; }, Z = new Float32Array(n * 3), N0 = calc();
    g.morphTargetsRelative = true; g.morphAttributes.position = []; g.morphAttributes.normal = []; for (const k of EXPR) { const f = new Float32Array(n * 3), q = m.mx[k]; if (q) { const a = d8(u, q[1], q[2], 3, Int8Array), e = q[0] / 127 * (m.forca?.[k] || 1); for (let i = 0; i < a.length; i++) f[i] = a[i] * e; } g.morphAttributes.position.push(new T.BufferAttribute(f, 3)); const S = q ? calc(f) : Z.slice(); if (q) for (let i = 0; i < S.length; i++) S[i] -= N0[i]; g.morphAttributes.normal.push(new T.BufferAttribute(S, 3)); }
  };
  // ---------- texturas: um ponto da cor média até a imagem abrir (fora do fio principal)
  const ABRE = { n: 0, L: new Set() }; R.espera = async () => { while (ABRE.L.size) await Promise.all([...ABRE.L]); }; // usado na tela de carregar
  const TX = {}, FT = {}; R.lado = 1024; R.TX = TX;
  const textura = (k, srgb = true) => {
    if (TX[k]) return TX[k]; const f = FT[k]; if (!f) return null; const c = document.createElement('canvas'); c.width = c.height = 4; const x = c.getContext('2d'); x.fillStyle = k.startsWith('n_') ? '#8080ff' : k.startsWith('o_') ? '#ffb000' : /pelo|barba/.test(k) ? 'rgba(128,128,128,1)' : '#5a4c42'; x.fillRect(0, 0, 4, 4); const t = TX[k] = new T.Texture(c); t.flipY = false; t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.anisotropy = 4; t.needsUpdate = true;
    ABRE.n++; const url = URL.createObjectURL(new Blob([f.u.subarray(f.o, f.o + f.l)], { type: 'image/webp' })), im = new Image(); im.src = url; t.pronta = im.decode().then(() => { let s = im; const lm = /heroi$|^akari$/.test(k) && R.lado > 512 ? 2048 : /heroi$|^akari$/.test(k) ? 1024 : R.lado; if (Math.max(im.width, im.height) > lm) { s = document.createElement('canvas'); const e = lm / Math.max(im.width, im.height); s.width = im.width * e; s.height = im.height * e; const y = s.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(im, 0, 0, s.width, s.height); } t.dispose(); t.image = s; t.needsUpdate = true; URL.revokeObjectURL(url); R.st.tex++; ABRE.n--; }).catch(() => { URL.revokeObjectURL(url); ABRE.n--; }); ABRE.L.add(t.pronta); t.pronta.finally(() => ABRE.L.delete(t.pronta)); return t;
  };
  R.textura = textura;
  R.carrega = async (three) => {
    T = three; const L = window.GENTE_PAC; if (!L?.length) return; const t0 = performance.now(); if (window.matchMedia?.('(pointer:coarse)').matches && !window.matchMedia('(pointer:fine)').matches) R.lado = 512;
    for (let i = 0; i < L.length; i++) { const u = await abre(L[i]); L[i] = null; const n = new DataView(u.buffer).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + n))), c = u.subarray(4 + n); for (const k in h.tex) FT[k] = { u: c, o: h.tex[k][0], l: h.tex[k][1] }; if (h.ossos) OSSOS = h.ossos; for (const k in h.bichos) window.BICHOS.D[k] = { u: c, h: h.bichos[k] }; for (const k in h.malhas) PAC[k] = { u: c, m: h.malhas[k] }; } window.GENTE_PAC = []; R.st.ms = performance.now() - t0; R.ok = !!OSSOS;
  };
  // rostos que vieram inteiros de um modelo (protagonista e Akari) mexem três vezes menos que os outros: aqui a emoção ganha a mesma força
  const FORTE = /^heroi_cara$|_hcara$/, MAIS = { raiva: 2.6, triste: 3, medo: 3, dor: 1.4, sorri: 2.6, bico: 2.6 };
  const G = R.geo = (k) => { if (GEO[k]) return GEO[k]; const q = PAC[k]; if (!q) return null; const t0 = performance.now(), g = GEO[k] = geo(q.u, FORTE.test(k) ? { ...q.m, forca: MAIS } : q.m); g.nome = k; g.cor = q.m.cor; if (k === 'vj_hcara') { /* sobra do pescoço grudada no rosto: aparecia como mancha na garganta; vai para dentro */ const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const z = P.getZ(i), w = lim((1.342 - P.getY(i)) / .022) * lim((.064 - z) / .02); if (w) { P.setX(i, P.getX(i) * (1 - .3 * w)); P.setZ(i, z - .026 * w); } } } g.tx = q.m.tx || k; R.st.geo = (R.st.geo || 0) + performance.now() - t0; return g; }; R.tem = (k) => !!PAC[k];
  R.geoCrua = (u, m) => geo(u, m);
  // só a cabeça (quando a roupa já tem luvas) ou só as mãos
  // ombros e pescoço da infância: a pele é um dedo mais larga que a camisa. Aqui ela recua para dentro; o pescoço fica como é
  const dentroDaRoupa = (g) => {
    const A = g.attributes, n = A.position.count, P = A.position.array.slice();
    for (let i = 0; i < n; i++) { let k = 0, w = -1; for (let j = 0; j < 4; j++) { const q = A.skinWeight.getComponent(i, j); if (q > w) { w = q; k = A.skinIndex.getComponent(i, j); } } if (!/neck|spine|clav|upper|Head/.test(OSSOS[k])) continue; const c = lim((1.285 - P[i * 3 + 1]) / .03); for (let j = 0; j < 3; j++) P[i * 3 + j] -= A.normal.getComponent(i, j) * .017 * c; const cm = lim((P[i * 3 + 1] - 1.35) / .02); /* a borda de cima entra por baixo do cabelo */ P[i * 3 + 1] += .03 * cm; P[i * 3] *= 1 - .1 * cm; }
    g.setAttribute('position', new T.BufferAttribute(P, 3)); };
  const parte = (k, qual) => { const n = k + ':' + qual; if (GEO[n]) return GEO[n]; const b = G(k), g = new T.BufferGeometry(); for (const a in b.attributes) g.setAttribute(a, b.attributes[a]); g.morphAttributes = b.morphAttributes; g.morphTargetsRelative = true; g.setIndex(new T.BufferAttribute(qual === 'cara' ? b.index.array.slice(0, b.nc) : b.index.array.slice(b.nc), 1)); g.boundingSphere = b.boundingSphere; g.nome = n; g.tx = b.tx; if (qual === 'maos' && /^v/.test(k) && PAC[k.replace('_cab', '_hcara')]) dentroDaRoupa(g); return GEO[n] = g; };

  // ---------- roupas: luva = já tem mãos; fecha = elmo que esconde o rosto; capuz = sem cabelo
  R.TRAJE = {
    tvb: { pano: 1 }, tvt: { pano: 1 }, tvc: { pano: 1 }, tvg: { pano: 1 }, tvj: { pano: 1 }, tva: { pano: 1 }, // vila antiga: roupa e corpo na medida da idade
    heroi: { luva: 1, cru: 1, liso: 1 }, akari: { luva: 1, fecha: 1, cru: 1, liso: 1 }, casaco: {}, sombrio: { pano: 1, cru: 1, peito: 1, forro: 1 }, leao: {}, couro: {}, dourada: { luva: 1 }, lamelar: { luva: 1, capuz: 1 }, escamas: { luva: 1, capuz: 1 }, general: { luva: 1, fecha: 1 }, valquiria: { luva: 1 }, chifruda: { luva: 1, fecha: 1 }, aldeao: { luva: 1, proprio: 1, pano: 1 }, cacador: { capuz: 1, pano: 1 }, paladino: { luva: 1, fecha: 1 }, sangue: { luva: 1, fecha: 1 }, esqueleto: { luva: 1, fecha: 1 }, forte: { luva: 1, fecha: 1 }, soberano: { luva: 1, fecha: 1 }, cultista: { luva: 1, fecha: 1, pano: 1 },
    gibao: { pano: 1 }, fidalgo: { luva: 1, pano: 1 }, sobretudo: { luva: 1 }, encapuzado: { luva: 1, capuz: 1, pano: 1 },
    dama: { pano: 1 }, longo: { pano: 1 }, corpete: { pano: 1 }, avental: { pano: 1 }, casaca: { pano: 1 }, tunica: { pano: 1 }, boho: { pano: 1 }, pesca: { pano: 1 }, frade: { capuz: 1, pano: 1 }
  };
  const material = (pele, tipo, k, vis, cor) => { const o = { map: textura(k), color: new T.Color(1, 1, 1), real: tipo, alfa: tipo === 'pelo' ? .34 : tipo === 'cab' ? .3 : PAC[k]?.m.alfa ? .45 : 0 }; if (tipo === 'traje') { o.n = textura('n_' + k, false); o.o = textura('o_' + k, false); o.pano = R.TRAJE[k]?.liso ? 'liso' : R.TRAJE[k]?.pano; } const forro = tipo === 'traje' && R.TRAJE[k]?.forro; const m = pele(o, cor, 1, vis); if (forro) m.defines = { FORRO: 1 }; if (k === 'dourada') m.defines = { PLACA: 1 }; if (tipo === 'traje' && k === 'akari') m.defines = { CARA: 1 }; m.name = 'real_' + tipo; if (tipo === 'pelo') m.alphaToCoverage = true; if (tipo === 'cab') m.userData.u.uPelo = { value: new T.Color(.02, .015, .01) }; return m; };
  // chamado por pessoa(): tira as malhas antigas e põe as novas
  R.veste = (raiz, o, pele, vis, M) => {
    const bones = {}, velhas = []; let pai; raiz.traverse(x => { if (x.isBone) bones[x.name] = x; if (x.isSkinnedMesh) { velhas.push(x); pai = x.parent; } }); for (const v of velhas) v.parent.remove(v); INV ||= (() => { const s = window.MAR.repBase, B = {}; s.updateMatrixWorld(true); s.traverse(b => { if (b.isBone) B[b.name] = b; }); return OSSOS.map(n => B[n].matrixWorld.clone().invert()); })();
    const sk = new T.Skeleton(OSSOS.map(n => bones[n]), INV.map(m => m.clone())), S = { malhas: [], roupa: [], corpoP: [], cab: { pelo: [] }, sk, pai, pele, vis }; S.real = S; vis.rosto ||= window.NPC_CORPO.rosto(); vis.dor ||= { v: 0, g: 0 }; idade(S, o.roupa); R.troca(S, o); return S;
  };
  // corpo com medidas próprias (Akari): guarda a pose em que foi esculpido e leva uma matriz por osso até o repouso do jogo
  const proprio = (S, k, fis) => {
    const M = PAC[k].m.mat, ms = OSSOS.map((_, i) => { const a = M.slice(i * 12, i * 12 + 12); return new T.Matrix4().set(a[0], a[3], a[6], a[9], a[1], a[4], a[7], a[10], a[2], a[5], a[8], a[11], 0, 0, 0, 1); });
    if (fis && window.SOLTO) { const sk = window.SOLTO.esqueleto(T, S, fis, 'akari', OSSOS, INV), nm = S.soltos[S.soltos.length - 1].nomes; sk.boneInverses.forEach((m, i) => m.multiply(ms[i < OSSOS.length ? i : OSSOS.indexOf(nm[i - OSSOS.length])])); return sk; }
    return new T.Skeleton(S.sk.bones, INV.map((m, i) => m.clone().multiply(ms[i])));
  };
  // corpo de outra idade: os ossos ganham os comprimentos dele. A escala do corpo inteiro (S.esc) faz o quadril das animações cair no lugar certo
  const idade = (S, k) => {
    const E = PAC[k]?.m.esq; if (!E) return; const B = S.sk.bones, W0 = INV.map(m => m.clone().invert()), ip = OSSOS.indexOf('pelvis'), f = W0[ip].elements[13] / E[ip * 3 + 1], W = W0.map((m, i) => m.clone().setPosition(E[i * 3] * f, E[i * 3 + 1] * f, E[i * 3 + 2] * f)), X = new T.Matrix4(), v = new T.Vector3(), s = new T.Matrix4().makeScale(f, f, f);
    for (let i = 0; i < B.length; i++) { const j = OSSOS.indexOf(B[i].parent?.name); if (j < 0) continue; v.setFromMatrixPosition(W[i]).applyMatrix4(X.copy(W[j]).invert()); B[i].position.copy(v); }
    S.sk = new T.Skeleton(B, W.map(m => m.clone().invert().multiply(s))); S.esc = PAC[k].m.alt / f; S.anos = k;
  };
  const poe = (S, tipo, g, tx, cor) => {
    const m = new T.SkinnedMesh(g, material(S.pele, tipo, tx, S.vis, cor)); m.name = 'real_' + tipo; const fis = PAC[g.nome]?.m.fis; m.bind(PAC[g.nome]?.m.mat ? proprio(S, g.nome, fis) : fis && window.SOLTO ? window.SOLTO.esqueleto(T, S, fis, tipo, OSSOS, INV) : S.sk, new T.Matrix4()); m.castShadow = tipo !== 'pelo'; m.receiveShadow = true; m.frustumCulled = false; S.pai.add(m); S.malhas.push(m);
    if (g.morphAttributes.position) { m.onBeforeRender = expressa; m._vis = S.vis; } return m;
  };
  // proporção de gente sobre o esqueleto das animações: ombro mais baixo, pescoço de tamanho real; mulher com ombro estreito
  const PROP = { h: { Head: [0, .015, 0], upperarm: [-.004, -.022, 0] }, m: { neck_01: [0, .006, 0], Head: [0, .026, 0], upperarm: [-.025, -.026, 0], thigh: [.006, 0, 0] } };
  const proporcao = (S, o) => {
    const pr = PAC[o.roupa]?.m.prop, q = pr ? (pr.q ||= { upperarm: pr.upperarm_l, thigh: pr.thigh_l }) : /^(m|d|z)_/.test(o.roupa || '') ? null : /^f/.test(o.cabeca || '') || o.fem ? PROP.m : PROP.h; if (S.prop === q) return; S.prop = q; const B = S.sk.bones, v = new T.Vector3(); S.p0 ||= B.map(b => b.position.clone());
    for (const n of ['neck_01', 'Head', 'upperarm_l', 'upperarm_r', 'thigh_l', 'thigh_r']) { const i = OSSOS.indexOf(n), b = B[i], e = q?.[n.replace(/_[lr]$/, '')]; b.position.copy(S.p0[i]); if (!e) continue; const m = INV[OSSOS.indexOf(b.parent.name)].elements; v.set(n.endsWith('_r') ? -e[0] : e[0], e[1], e[2]); b.position.add({ x: m[0] * v.x + m[4] * v.y + m[8] * v.z, y: m[1] * v.x + m[5] * v.y + m[9] * v.z, z: m[2] * v.x + m[6] * v.y + m[10] * v.z }); }
  };
  // troca a aparência de um corpo já montado (os moradores reaproveitam corpos)
  R.troca = (S, o) => {
    const ch = [o.roupa, o.cabeca, o.cabelo, o.barba].join(); const t = R.TRAJE[o.roupa] || {}; if (S.ch !== ch) {
      for (const m of S.malhas) { m.parent?.remove(m); m.material.dispose(); } S.malhas.length = S.roupa.length = S.corpoP.length = S.cab.pelo.length = 0; S.soltos = null; S.ch = ch;
      S.roupa.push(poe(S, 'traje', G(o.roupa) || G('casaco'), G(o.roupa) ? o.roupa : 'casaco').material); const c = o.cabeca; if (c === 'heroi') { if (!t.fecha && !t.proprio) { S.corpoP.push(poe(S, 'traje', G('heroi_cara'), 'heroi').material); S.rosto = S.malhas[S.malhas.length - 1]; if (!t.luva) S.corpoP.push(poe(S, 'cab', parte('h1_cab', 'maos'), 'h1_cab').material); } else S.rosto = null; } else if (PAC[c + '_hcara']) { S.corpoP.push(poe(S, 'traje', G(c + '_hcara'), G(c + '_hcara').tx).material); S.rosto = S.malhas[S.malhas.length - 1]; S.corpoP.push(poe(S, 'cab', parte(c + '_cab', 'maos'), c + '_cab').material); } else if (c && !t.fecha && !t.proprio) { S.corpoP.push(poe(S, 'cab', t.luva ? parte(c + '_cab', 'cara') : G(c + '_cab'), c + '_cab').material); S.rosto = S.malhas[S.malhas.length - 1]; if (t.peito && PAC[c + '_peito']) S.corpoP.push(poe(S, 'cab', G(c + '_peito'), c + '_cab').material); if (PAC[c + '_cabe']) S.corpoP.push(poe(S, 'traje', G(c + '_cabe'), G(c + '_cabe').tx).material); const h = o.cabelo ?? c; if (h && !t.capuz && PAC[h + '_pelo']) { const g = G(h + '_pelo'); S.cab.pelo.push(poe(S, 'pelo', g, g.tx).material); } const b = o.barba ?? c; if (b && PAC[b + '_barba']) { const g = G(b + '_barba'); S.cab.pelo.push(poe(S, 'pelo', g, g.tx).material); } } else S.rosto = null;
      if (PAC[o.roupa + '_cara'] && o.roupa !== 'heroi') { S.corpoP.push(poe(S, 'traje', G(o.roupa + '_cara'), G(o.roupa + '_cara').tx).material); S.rosto = S.malhas[S.malhas.length - 1]; } // roupa que é corpo inteiro com rosto próprio (Akari)
    }
    const cp = o.corPelo ?? G((o.cabeca || 'm1') + '_pelo')?.cor ?? G((o.cabeca || 'm1') + '_cab')?.cor ?? G((o.cabeca || 'm1') + '_barba')?.cor ?? '#3a2a20'; for (const m of S.cab.pelo) { m.color.set(cp).multiplyScalar(1.5); m.userData.base = m.color.clone(); } for (const m of S.roupa) { m.color.set(o.tinta ?? 0xffffff).multiplyScalar((R.TRAJE[o.roupa]?.pano && !R.TRAJE[o.roupa].cru ? 1.7 : 1) * (o.luz || 1)); m.userData.base = m.color.clone(); } for (const m of S.corpoP) { m.color.set(o.pele ?? 0xffffff); m.userData.base = m.color.clone(); const up = m.userData.u.uPelo?.value.set(cp); if (up) up.multiplyScalar(up.r + up.g + up.b > 1.4 ? .7 : .24); } S.o = o; proporcao(S, o);
  };
  // ---------- expressões: o que o corpo sente (npc/corpo.js e a luta) vira peso de cada músculo do rosto
  const expressa = function () {
    const I = this.morphTargetInfluences, r = this._vis.rosto, a = r.uRo.value, b = r.uOl.value, d = this._vis.dor; if (!I) return; const f = lim(a.x), so = a.z, dor = d.v, gr = d.g;
    I[0] = lim(a.y - dor * .3); I[1] = lim(a.w - dor * .4); I[2] = lim(b.z + Math.max(-so, 0) * .8); I[3] = lim(b.w - dor * .5); I[4] = lim(dor); I[5] = lim(gr); I[6] = lim(so); I[7] = lim(f * (1 - gr)); I[8] = lim(d.b || 0); I[9] = lim(b.x, -1, 1); I[10] = lim(b.y, -1, 1);
  };
  // rosto de quem luta: esforço no golpe, dor ao ser atingido, ódio na guarda, olhos fechados na morte
  R.luta = (H, f, dt, jog) => {
    const v = H.vis; if (!v?.dor || !v.rosto) return; const e = f.est, d = v.dor, a = v.rosto.uRo.value, b = v.rosto.uOl.value, vai = (x, y, k) => x + (y - x) * (1 - Math.exp(-k * dt)), morto = e === 'morto' || e === 'executado', at = /ataque|executa|impulso|avanco/.test(e), dor = morto ? .25 : /atordoado|voa/.test(e) || f.dor ? 1 : /caido/.test(e) ? .7 : 0, hp = f.hp / (f.hpMax || 100), perto = !!f.alvo;
    d.v = vai(d.v, dor, dor > d.v ? 26 : 4); d.g = vai(d.g, at ? (f.fase === 'ativo' ? .85 : .25) : dor > .9 ? .45 : 0, at ? 20 : 8); if (jog && !at && !dor && !morto) { a.w = vai(a.w, perto ? .55 : .08, 5); } else a.w = vai(a.w, morto ? 0 : at ? .9 : e === 'defesa' || e === 'confronto' ? .8 : .45, 9); b.w = vai(b.w, !morto && hp < .25 ? .5 : 0, 3); b.z = vai(b.z, morto ? .2 : 0, 4);
    v.tp = (v.tp ?? Math.random() * 3) - dt; if (v.tp < -.13) v.tp = 1.6 + Math.random() * 3.6; a.y = morto ? vai(a.y, .72, 2.5) : v.tp < 0 ? 1 : vai(a.y, 0, 22); if (morto) { a.x = vai(a.x, .22, 3); } b.x = vai(b.x, 0, 4);
  };
  // ---------- trama de perto: fio de tecido ou grão de couro, uma imagem pequena repetida a cada 6 cm. De longe some sozinha
  const DET = {}; R.trama = (pano) => {
    const k = pano === 'liso' ? 'l' : pano ? 'p' : 'c'; if (DET[k]) return DET[k]; if (k === 'l') { const t = DET.l = new T.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); t.needsUpdate = true; return t; } const N = 256, h = new Float32Array(N * N), d = new Uint8Array(N * N * 4), rnd = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); };
    if (pano) { const F = 32, p = N / F; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = x / p | 0, j = y / p | 0, u = (x % p + .5) / p - .5, v = (y % p + .5) / p - .5, cima = (i + j) & 1, a = Math.sqrt(1 - 3.4 * u * u) * (.75 + .25 * Math.cos(v * 3.14)), b = Math.sqrt(1 - 3.4 * v * v) * (.75 + .25 * Math.cos(u * 3.14)); h[y * N + x] = (cima ? a * (.7 + .3 * rnd(i, 1)) : b * (.7 + .3 * rnd(j, 2))) + .12 * rnd(x, y); } }
    else { const C = 30, s = N / C; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let a = 9, b = 9; const cx = x / s, cy = y / s, i = cx | 0, j = cy | 0; for (let q = -1; q < 2; q++) for (let r = -1; r < 2; r++) { const m = (i + q + C) % C, n = (j + r + C) % C, e = Math.hypot(i + q + .15 + .7 * rnd(m, n) - cx, j + r + .15 + .7 * rnd(n + 9, m) - cy); if (e < a) { b = a; a = e; } else if (e < b) b = e; } h[y * N + x] = Math.min(1, (b - a) * 2.6) * .8 + .15 * rnd(x >> 1, y >> 1); } }
    let md = 0; for (const v of h) md += v / (N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const g = (a, b) => h[((y + b + N) % N) * N + (x + a + N) % N], o = (y * N + x) * 4; d[o] = lim(.5 - (g(1, 0) - g(-1, 0)) * .5) * 255; d[o + 1] = lim(.5 - (g(0, 1) - g(0, -1)) * .5) * 255; d[o + 2] = lim(.5 + (h[y * N + x] - md) * .5) * 255; d[o + 3] = 255; }
    const t = new T.DataTexture(d, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true; return DET[k] = t;
  };
  // ---------- luz própria: metal reflete o céu, pele deixa passar luz vermelha na sombra, olho molhado, fio de cabelo com brilho
  R.luz = (s, tipo, orm, det) => {
    let f = s.fragmentShader; if (orm) f = f.replace('#include <common>', '#include <common>\nuniform sampler2D uOrm; vec3 gOrm;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\ngOrm=texture2D(uOrm,vMapUv).rgb;');
    if (det) f = f.replace('#include <common>', '#include <common>\nuniform sampler2D uDet;').replace('gOrm=texture2D(uOrm,vMapUv).rgb;', `gOrm=texture2D(uOrm,vMapUv).rgb;
{ vec3 pa=abs(cross(dFdx(vPr),dFdy(vPr))); vec2 pu=pa.z>max(pa.x,pa.y)?vPr.xy:pa.x>pa.y?vPr.zy:vPr.xz; vec3 dt=texture2D(uDet,pu*16.7).rgb-.5; float dk=1.-.85*gOrm.b;
#ifdef USE_NORMALMAP_TANGENTSPACE
 normal=normalize(normal+(tbn[0]*dt.x+tbn[1]*dt.y)*dk*.9);
#endif
 diffuseColor.rgb*=1.+dt.b*.85*dk; }`);
    if (tipo === 'traje') f = f.replace('#include <alphatest_fragment>', '#ifdef FORRO\nif(!gl_FrontFacing) diffuseColor.rgb=vec3(.050,.0085,.012)*(.45+dot(diffuseColor.rgb,vec3(12.)));\n#endif\n#ifdef PLACA\nif(!gl_FrontFacing&&!(vMapUv.x>.666&&abs(vMapUv.y-.5)<.167)) discard;\n#endif\n#include <alphatest_fragment>'); // avesso do sobretudo: forro vinho. PLACA: a armadura dourada tem chapas viradas para dentro que furavam as de fora; só a capa mostra o avesso
    // cabeça: a transparência da pele diz onde nasce cabelo e o couro recebe a cor de cada pessoa (sem borda de capacete)
    if (tipo === 'cab') f = f.replace('#include <common>', '#include <common>\nuniform vec3 uPelo; float gC=0.;').replace('#include <alphatest_fragment>', `if(vMapUv.x<.499){ float cc=clamp((1.-diffuseColor.a)*2.05,0.,1.); diffuseColor.rgb=mix(diffuseColor.rgb,uPelo,cc*.94); diffuseColor.a=1.; gC=cc; }
#include <alphatest_fragment>`);
    // fios: longe, a média da imagem comeria as mechas; aqui a transparência é reforçada conforme a distância
    if (tipo === 'pelo') f = f.replace('#include <alphatest_fragment>', `vec2 tu=vMapUv*512.; float lodF=max(0.,.5*log2(max(dot(dFdx(tu),dFdx(tu)),dot(dFdy(tu),dFdy(tu))))); diffuseColor.a*=1.4+lodF*.5;
#include <alphatest_fragment>`);
    const MT = { traje: orm ? 'vec3 orm=gOrm; float met=orm.b,rg=clamp(orm.g,.14,1.);' : 'float met=0.,rg=.75; vec3 orm=vec3(1.);', cab: 'vec2 oe=step(vec2(.7,.5),vMapUv)*step(vMapUv,vec2(.97,.77)); float olho=oe.x*oe.y,met=0.,rg=mix(.58,.1,olho); vec3 orm=vec3(1.-gC*.85);', pelo: 'float met=0.,rg=.42; vec3 orm=vec3(1.);' }[tipo];
    f = f.replace('#include <lights_phong_fragment>', `#include <lights_phong_fragment>
${MT} material.diffuseColor*=(1.-met*.72)*mix(.5,1.,orm.r); material.specularColor=mix(vec3(${tipo === 'pelo' ? '.10)*(.4+diffuseColor.rgb*2.)' : '.045)'},diffuseColor.rgb*1.25,met); material.specularShininess=exp2((1.-rg)*8.5+1.); material.specularStrength=mix(${tipo === 'cab' ? 'mix(.7,2.2,olho)*(1.-gC*.9)' : '.6'},1.,met);`);
    // a sombra da própria cabeça caía em pedaços sobre as mechas: o ponto de consulta sai um palmo para fora
    if (tipo === 'pelo') s.vertexShader = s.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n#ifdef USE_SHADOWMAP\nworldPosition.xyz+=inverseTransformDirection(transformedNormal,viewMatrix)*.13;\n#endif');
    // brilho que corre ao longo do fio (duas faixas: a da luz e a tingida pela cor do cabelo)
    if (tipo === 'pelo') { f = f.replace('#include <normal_fragment_maps>', '{ vec3 vz=normalize(vViewPosition); normal=normalize(vNormal); float nz=dot(normal,vz); if(nz<.3) normal=normalize(normal+vz*(.3-nz)); }').replace('#include <lights_phong_fragment>', `vec3 dqx=dFdx(-vViewPosition),dqy=dFdy(-vViewPosition); vec2 dux=dFdx(vMapUv),duy=dFdy(vMapUv); vec3 fio=dqx*duy.x-dqy*dux.x; fio*=sign(dux.x*duy.y-duy.x*dux.y+1e-12); fio/=max(length(fio),1e-9);
#include <lights_phong_fragment>`); }
    f = f.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
{ vec3 vv=normalize(vViewPosition),cima=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz); float ry=dot(reflect(-vv,normal),cima),fr=pow(1.-clamp(dot(normal,vv),0.,1.),4.)*smoothstep(-.75,.15,dot(normal,cima)); vec3 amb=irradiance*RECIPROCAL_PI;
 reflectedLight.indirectSpecular+=amb*mix(.18,2.6,smoothstep(-.12,.6,ry))*(material.specularColor+fr*${tipo === 'pelo' ? '.05' : '.28'}*(1.-rg))*mix(1.,.35,rg)*orm.r${tipo === 'pelo' ? '*.1' : ''};
 ${tipo === 'pelo' ? `
#if NUM_DIR_LIGHTS > 0
 { vec3 lh=normalize(directionalLights[0].direction+vv); float nl=clamp(dot(normal,directionalLights[0].direction)*.6+.4,0.,1.),t1=dot(normalize(fio+normal*.10),lh),t2=dot(normalize(fio-normal*.12),lh); float s1=pow(sqrt(max(0.,1.-t1*t1)),90.),s2=pow(sqrt(max(0.,1.-t2*t2)),22.); reflectedLight.directSpecular=reflectedLight.directDiffuse*0.+directLight.color*nl*nl*((vec3(.0012)+diffuseColor.rgb*.35)*s1+diffuseColor.rgb*.24*s2)*smoothstep(0.,.3,vMapUv.y); }
#endif` : ''}
 reflectedLight.indirectDiffuse*=1.12; reflectedLight.indirectDiffuse+=amb*diffuseColor.rgb*fr*${tipo === 'pelo' ? '.15' : '.9'};${tipo === 'cab' ? `
#if NUM_DIR_LIGHTS > 0
 { float tn=dot(normal,directionalLights[0].direction); reflectedLight.directDiffuse*=mix(vec3(1.45,.92,.82),vec3(1.),smoothstep(0.,.45,tn)); }
#endif` : ''}
 }`);
    s.fragmentShader = f;
  };
  // ---------- quem veste o quê
  R.HEROI = { roupa: 'heroi', cabeca: 'heroi', estilo: 'heroi' };
  R.vesteHeroi = (H, f) => { const c = f.armadura.peitoral.cat, r = { nenhuma: 'heroi', leve: 'heroi', media: 'couro', pesada: 'dourada', magica: 'leao', imperial: 'heroi', negra: 'soberano' }[c] || 'heroi'; R.troca(H.real, { ...H.real.o, roupa: r, tinta: 0xffffff }); };
  // só o que não faz parte da roupa: coroa, chapéu de palha, ferramenta na mão, mochila
  R.pecas = (a, L) => { const p = a.prof, n = (a.sem | 0), q = {}; if (/^(rei|rainha)$/.test(p)) { q.cabeca = 'coroa'; q.tronco = 'manto:' + (p === 'rei' ? '4a1018' : '2c1a3a'); } else if (/lavrador|pescador|pastor|jardineiro|carroceiro/.test(p) && n % 3) q.cabeca = 'palha'; if (p === 'viajante') q.tronco = 'mochila'; if (p === 'mercador') q.quadril = 'bolsa'; const m = { ferreiro: 'Hammer_Small', mineiro: 'Picareta', lenhador: 'Axe', guarda: 'Spear', cavaleiro: 'Sword', bandido: 'Dagger', mago: 'cajado', pastor: 'cajadoP', bardo: 'alaude' }[p]; if (m) q.mao = m; return q; };
  const HE = ['m1', 'm2', 'm5', 'm4', 'm6'], MU = ['f1', 'f2', 'f3', 'f4'], h = (n, k) => { n = Math.imul(n ^ k * 0x9e3779b9, 0x85ebca6b); n ^= n >>> 13; return (Math.imul(n, 0xc2b2ae35) >>> 8) / 16777216; }, um = (L, n, k) => L[Math.min(L.length - 1, h(n | 0, k) * L.length | 0)]; R.h = h;
  const TECIDO = [0xffffff, 0xd8c8b4, 0xb8b0a8, 0xa89c8c, 0xc4b0a0, 0x9ca0a4, 0xb0a890], PELO = ['#2a1d15', '#3a2a1e', '#15100e', '#5a2f1a', '#4a3a2c', '#6d6a66', '#8a6a44'];
  const PROF = { // roupas de homem, roupas de mulher
    taverneiro: ['aldeao gibao boho', 'corpete avental'], ferreiro: ['aldeao', 'corpete'], padeiro: ['aldeao', 'avental'], cozinheiro: ['aldeao', 'avental'], botica: ['frade sobretudo', 'casaca'], alfaiate: ['gibao fidalgo', 'corpete casaca'], estudioso: ['sobretudo frade', 'casaca longo'], mago: ['sobretudo frade', 'encapuzado'], monge: ['frade', 'frade'], guarda: ['lamelar', 'lamelar'], cavaleiro: ['escamas', 'escamas'], nobre: ['fidalgo', 'dama'], rei: ['leao', 'leao'], rainha: ['dama', 'dama'], mercador: ['fidalgo sobretudo', 'casaca dama'], bardo: ['encapuzado boho', 'encapuzado'], pescador: ['pesca', 'avental'], bandido: ['cacador couro', 'couro encapuzado'], viajante: ['casaco cacador encapuzado', 'encapuzado'], lenhador: ['tunica pesca', 'encapuzado'], mineiro: ['pesca tunica', 'encapuzado'], cliente: ['boho gibao pesca', 'longo corpete casaca'], morador: ['boho gibao pesca aldeao tunica', 'longo corpete avental casaca']
  };
  for (const k in PROF) PROF[k] = PROF[k].map(s => s.split(' '));
  R.morador = (a) => {
    if (a.rl && a.rlS === a.sem + (a.prof || '')) return a.rl; const n = (a.sem | 0) + 7, fem = /Female/.test(a.tipo), P = PROF[a.prof] || PROF.morador, velho = a.idade ? a.idade > 58 : h(n, 5) < .14; let c = fem ? velho ? 'f5' : um(MU, n, 1) : a.prof === 'rei' ? 'm2' : velho ? 'm3' : um(HE, n, 1); a.rlS = a.sem + (a.prof || '');
    return a.rl = { roupa: um(P[fem ? 1 : 0], n, 2), cabeca: c, tinta: /guarda|cavaleiro|rei/.test(a.prof || '') ? 0xffffff : um(TECIDO, n, 3), corPelo: velho ? um(['#b9b4aa', '#8d8a86', '#a09a92'], n, 4) : /m4|f4/.test(c) ? '#15100e' : um(PELO, n, 4), pele: um([0xffffff, 0xf4e6da, 0xe8d4c4], n, 6) };
  };
  // adversários humanos: o conjunto de armadura decide a roupa
  R.LUTA = { nenhuma: ['tunica cacador', 'couro encapuzado'], trapos: ['cacador pesca tunica', 'encapuzado'], couro: ['couro cacador', 'couro'], patrulha: ['couro lamelar', 'couro'], soldado: ['lamelar', 'lamelar'], guarda: ['escamas', 'escamas'], lanceiro: ['lamelar escamas', 'valquiria'], capitao: ['paladino general', 'valquiria'], culto: ['cultista', 'cultista'], runico: ['sangue', 'sangue'], elite: ['chifruda forte', 'chifruda'], guardiao: ['general', 'general'], senhor: ['soberano', 'soberano'] };
  for (const k in R.LUTA) R.LUTA[k] = R.LUTA[k].map(s => s.split(' '));
  R.lutador = (o, fem) => { const n = (Math.random() * 1e6) | 0, L = R.LUTA[typeof o.armadura === 'string' ? o.armadura : 'nenhuma'] || R.LUTA.couro; let r = um(L[fem ? 1 : 0], n, 2); if (o.modo === 'mago' && /nenhuma/.test(o.armadura || 'nenhuma')) r = 'cultista'; return { real: 1, roupa: r, cabeca: fem ? um(MU, n, 1) : um(['m2', 'm6', 'm1', 'm5', 'm4'], n, 1), corPelo: um(PELO, n, 4), tinta: um([0xffffff, 0xe0d8d0, 0xc8c0b8], n, 3) }; };
})();
