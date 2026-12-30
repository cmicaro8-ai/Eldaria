// ELDÁRIA · combate marcial · NÚCLEO DE REGRAS
// Sem three.js, sem DOM e sem relógio do navegador: recebe comandos, avança o tempo, devolve estados e eventos.
// É a parte que um servidor autoritativo executaria. A apresentação só lê.
(function (raiz) {
  const D = typeof module !== 'undefined' ? require('./dados.js') : raiz.MARCIAL_DADOS;
  if (typeof module !== 'undefined') { globalThis.DADOS = globalThis.DADOS || {}; require('../../dados/golpes.js'); }
  const TRJ = () => raiz.DADOS.golpes;
  const N = raiz.MARCIAL_NUCLEO = {};
  const lim = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t;
  const difA = (a, b) => { let d = (b - a) % 6.283185; if (d > Math.PI) d -= 6.283185; if (d < -Math.PI) d += 6.283185; return d; };
  const v3 = (x = 0, y = 0, z = 0) => ({ x, y, z }), dist3 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  const distH = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  N.lim = lim; N.difA = difA; N.distH = distH;
  N.semente = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // ponto do espaço do corpo para o mundo
  const mundoDe = (f, x, y, z, o) => { const s = Math.sin(f.yaw), c = Math.cos(f.yaw), e = f.esc || 1; o.x = f.p.x + (x * c + z * s) * e; o.y = f.p.y + y * e; o.z = f.p.z + (-x * s + z * c) * e; return o; };
  // tempo do golpe -> tempo do clipe
  N.mapa = (M, t) => { if (t <= M[0][0]) return M[0][1]; for (let i = 1; i < M.length; i++) if (t <= M[i][0]) return mix(M[i - 1][1], M[i][1], (t - M[i - 1][0]) / (M[i][0] - M[i - 1][0])); return M[M.length - 1][1]; };
  // jeitos de executar: golpe, ossos do ponto cortado, ângulos em que o fio entra e sai, força da peça solta
  const EXEC = { cranio: { g: 'execCranio', a: 'Head', b: 'topo', u: .56, ang: [-.17, .17], k: .5 }, pescoco: { g: 'execPescoco', a: 'neck_01', b: 'Head', u: .5, ang: [-.13, .13], k: .55 }, vertical: { g: 'execVertical', a: 'pelvis', b: 'Head', u: .55, ang: [-.5, .32] }, meio: { g: 'execMeio', a: 'pelvis', b: 'spine_03', u: .5, ang: [-.26, .26] } };
  const durDe = (G) => G.mapa[G.mapa.length - 1][0];

  // ---------- criação
  N.novoLutador = (o = {}) => {
    const f = { id: o.id || 0, nome: o.nome || 'Lutador', time: o.time || 'b', p: o.p || v3(), yaw: o.yaw || 0, esc: 1, chao: true, vx: 0, vz: 0, externo: !!o.externo, boneco: !!o.boneco,
      hp: o.hp || 100, hpMax: o.hp || 100, mana: o.mana ?? 300, manaMax: o.mana ?? 300, vigor: 100, vigorMax: 100, postura: 100, posturaMax: 100, fluxo: 0,
      dominio: o.dominio ?? 1, armas: { mao: null, guardada: o.arma ? N.itemArma(o.arma) : null }, estilo: 'punhos', canhota: false,
      armadura: {}, regioes: {}, sangra: [], expo: {}, fibra: o.fibra || 1, inc: 0, mira: 0, est: 'livre', fase: '', t: 0, g: null, combo: 0, tCombo: 0, yawAlvo: null, alvo: null, defende: false, tDef: 9, ultDef: -9, defFator: 1,
      alt: 0, vAlt: 0, rec: { escapa: 0, t1: 0, t2: 0, t3: 0, t4: 0, dash: 0, avanco: 0, finta: 0, confronto: 0, desarme: 0 }, tVigor: 0, tPostura: 0, tLuta: -99, imuneQuebra: 0, imuneAtor: 0, seqAtor: 0, riposte: 0, infusao: null, ressonancia: false, fila: null, desejo: { x: 0, z: 0, corre: false }, carga: 0, tCarga: 0, latencia: o.latencia || 0, feitos: {}, stats: { dano: 0, recebido: 0, golpes: 0, aparos: 0, esquivas: 0, confrontos: 0 } };
    for (const k in D.REGIOES) f.regioes[k] = { integ: D.REGIOES[k].max, max: D.REGIOES[k].max, estado: 'normal', perdido: false, pendurado: false, gelo: 0, congelado: 0, carvao: 0, recupera: 0, corte: null };
    N.vestir(f, o.armadura || 'nenhuma');
    if (o.arma && o.sacada !== false) { f.armas.mao = f.armas.guardada; f.armas.guardada = null; f.estilo = 'espada'; }
    return f;
  };
  N.itemArma = (id) => { const a = D.ARMAS[id]; return { id, dur: a.durabilidade, max: a.durabilidade, quebrada: false }; };
  N.itemArmadura = (cat, slot) => { const a = D.ARMADURAS[cat], m = a.vazia ? 0 : Math.round(a.int * D.FATOR_SLOT[slot]); return { cat, slot, int: m, max: m }; };
  N.vestir = (f, cat) => { if (typeof cat === 'string' && D.CONJUNTOS[cat]) cat = D.CONJUNTOS[cat]; for (const s in D.SLOTS) f.armadura[s] = N.itemArmadura(typeof cat === 'string' ? cat : cat[s] || 'nenhuma', s); f.versArm = (f.versArm || 0) + 1; };
  N.conserva = (p) => { if (!p || !p.max) return D.CONSERVA[4]; const k = p.int / p.max; return D.CONSERVA.find(q => k > q[2]) || D.CONSERVA[4]; };
  N.defArma = (f) => D.ARMAS[f.armas.mao ? f.armas.mao.id : 'punhos'];
  N.catArma = (f) => D.CATEGORIAS[N.defArma(f).categoria];
  // a parte exata do corpo está coberta? couro deixa barriga e garganta de fora
  N.coberto = (f, reg, seg) => { const sl = D.REGIOES[reg].segs[seg].slot; return N.protegido(f, sl) && !(D.ARMADURAS[f.armadura[sl].cat].aberta && (reg === 'torso' && seg === 0 || reg === 'pescoco')); };
  N.protegido = (f, slot) => { const p = f.armadura[slot]; return !!(p && p.int > 0 && !D.ARMADURAS[p.cat].vazia); };

  // ---------- estados funcionais e consequências
  const reEstado = (f, k) => { const r = f.regioes[k], q = r.integ / r.max; r.estado = r.perdido ? 'incapacitado' : r.pendurado ? 'incapacitado' : (D.ESTADOS.find(e => q > e[2]) || D.ESTADOS[4])[0]; };
  const pes = { normal: 0, comprometido: .12, enfraquecido: .28, critico: .5, incapacitado: 1 };
  N.fora = (f, k) => { const r = f.regioes[k]; return r.perdido || r.pendurado || r.integ <= 0; };
  N.bracoFora = (f, l) => N.fora(f, 'braco' + l) || N.fora(f, 'mao' + l);
  N.pernaFora = (f, l) => N.fora(f, 'perna' + l) || N.fora(f, 'pe' + l);
  N.efeitos = (f) => {
    const R = f.regioes, w = (k) => pes[R[k].estado], bD = Math.max(w('bracoD'), w('maoD')), bE = Math.max(w('bracoE'), w('maoE')), pE = Math.max(w('pernaE'), w('peE') * .8), pD = Math.max(w('pernaD'), w('peD') * .8);
    const foraD = N.bracoFora(f, 'D'), foraE = N.bracoFora(f, 'E'), cp = +N.pernaFora(f, 'E') + +N.pernaFora(f, 'D');
    let mob = 1, conj = 1, vig = 1; for (const s in f.armadura) { const p = f.armadura[s], a = D.ARMADURAS[p.cat], q = 1 / 7; if (a.vazia) { mob += (a.mob - 1) * q; vig += (a.vigor - 1) * q; conj += (a.conjura - 1) * q; } else { mob -= a.peso * .055 * q * 1; vig += a.peso * .1 * q; conj += ((a.conjura || 1 - a.peso * .05) - 1) * q; } }
    const cat = N.catArma(f), ativo = f.canhota ? bE : bD, dupla = cat.duasMaos && (foraE || foraD);
    return {
      vel: mob * cat.mob * (cp === 2 ? .1 : cp === 1 ? .5 : 1 - (pE + pD) * .28), locomo: cp === 2 ? 'rasteja' : cp === 1 ? 'manca' : (pE > .25 || pD > .25) ? 'ferido' : 'normal', perna: pE >= pD ? 'E' : 'D',
      ataque: (1 - ativo * .3) * (f.canhota ? .5 : 1) * (dupla ? .5 : 1), forca: (1 - ativo * .45) * (f.canhota ? .75 : 1) * (dupla ? .7 : 1), erro: (f.canhota ? .3 : 0) + (dupla ? .18 : 0) + w('cabeca') * .12,
      vigor: vig * (1 + w('torso') * .5 + (pE + pD) * .12), estab: 1 - w('torso') * .3 - (pE + pD) * .15 - ativo * .2, conjura: foraD && foraE ? 0 : conj * (1 - bE * .25) * (1 - w('cabeca') * .3),
      corre: cp === 0 && pE + pD < .8, pula: cp === 0, avanca: cp === 0, dash: cp === 0 ? 1 : cp === 1 ? .6 : 0, foraD, foraE, pernas: cp, podeAtacar: !(foraD && foraE) && cp < 2 || (cp === 2 && !(foraD && foraE)), dupla: !!dupla
    };
  };

  // ---------- posição dos volumes do corpo
  const LADO = { l: 1, r: -1 };
  N.osso = (f, n, o) => {
    if (f.ossos && f.ossos[n]) { const q = f.ossos[n]; o.x = q.x; o.y = q.y; o.z = q.z; return o; }
    const c = TRJ().corpo; if (n === 'topo') { const h = c.Head; return mundoDe(f, h[0], h[1] + .17, h[2] + .02, o); }
    const q = c[n]; return mundoDe(f, q[0], q[1], q[2], o);
  };
  const A_ = v3(), B_ = v3(), Q_ = v3();
  const distSeg = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l = dx * dx + dy * dy + dz * dz || 1e-9, t = lim(((p.x - a.x) * dx + (p.y - a.y) * dy + (p.z - a.z) * dz) / l); return [Math.hypot(p.x - a.x - dx * t, p.y - a.y - dy * t, p.z - a.z - dz * t), t]; };
  // menor distância entre dois segmentos (amostrada: basta para lâminas)
  N.distLaminas = (a, b, c, d) => { let m = 1e9, o = null; for (let i = 0; i <= 8; i++) { const u = .15 + i / 8 * .85, p = v3(mix(a.x, b.x, u), mix(a.y, b.y, u), mix(a.z, b.z, u)), [q, t] = distSeg(p, c, d); if (q < m) { m = q; o = v3((p.x + mix(c.x, d.x, t)) / 2, (p.y + mix(c.y, d.y, t)) / 2, (p.z + mix(c.z, d.z, t)) / 2); } } return { d: m, p: o }; };
  // golpe em arco: devolve mão, direção da lâmina e volta do corpo no instante u, no espaço do corpo
  const suave = (t) => { t = lim(t); return t * t * (3 - 2 * t); };
  N.arco = (G, u, inc = 0) => {
    let A = G.arco, i = 0; const J = G.janelas; while (i < J.length - 1 && u > J[i][1] + .02) i++; let [j0, j1] = J[i], rot = A.rot, a0 = A.a0, a1 = A.a1; if (A.serie) [rot, a0, a1] = A.serie[i]; const ini = i ? J[i - 1][1] : 0, p = suave((u - ini) / Math.max(.02, j0 - ini)), q = lim((u - j0) / (j1 - j0)), c = 1 - (1 - q) ** 2.2;
    const O = A.serie ? A.serie[i][3] || {} : A, pv = lim((u - ini) / Math.max(.05, j1 - ini)), fv = suave(pv), some = 1 - suave((u - j1) / .2);
    const s = Math.sign(a1 - a0), th = u < j0 ? a0 * (.55 + .45 * p) - s * .12 * p : mix(a0 - s * .12, a1, c) + s * .14 * suave((u - j1) / .16), g = O.giro ? O.giro * 6.28319 * (u < j0 ? 0 : 1 - (1 - q) ** 1.7) : 0;
    const w = [Math.cos(rot), Math.sin(rot)], sh = Math.sin(th * .6), ch = Math.cos(th * .6), r = A.fura ? mix(.12, .62, c) : .36 + .1 * Math.sin(q * Math.PI), sb = Math.sin(th), cb = Math.cos(th);
    const mz = .1 + Math.max(-.1, ch * r); return { mx: w[0] * sh * r - .03, my: 1.2 + w[1] * sh * r * 1.05 + inc * mz, mz, dx: w[0] * sb, dy: w[1] * sb + (A.fura ? 0 : .06) + inc * cb, dz: cb, giro: g, salto: (O.salto || 0) * Math.sin(Math.PI * Math.pow(pv, .8)), vira: (O.vira || 0) * 6.28319 * fv, lean: (O.lean || 0) * p * some * (u < j0 ? .55 : 1), fundo: (O.fundo || 0) * (u < j0 ? p : 1) * some, frente: suave(q * 1.7), th, rot, q, p, ativo: u >= j0 && u <= j1, i };
  };
  // lâmina (ou punho) no instante do clipe, no mundo
  N.lamina = (f, G, tc, o) => {
    const m = f.canhota ? -1 : 1;
    if (G.arco) { const a = N.arco(G, tc, f.inc), s = Math.sin(a.giro), c = Math.cos(a.giro), L = N.defArma(f).alcance, X = a.mx * m, DX = a.dx * m; mundoDe(f, X * c + a.mz * s, a.my, -X * s + a.mz * c, o.a); mundoDe(f, (X + DX * L) * c + (a.mz + a.dz * L) * s, a.my + a.dy * L, -(X + DX * L) * s + (a.mz + a.dz * L) * c, o.b); return o; }
    const T = TRJ(), nome = G.traj || G.clipe, mao = !!G.mao || G.corte === 'contusao', L = (mao || G.frente ? T.punho : T.espada)[nome], i = lim(tc * 60, 0, L.length / 6 - 1.001), k = Math.floor(i), u = i - k, q = (j) => mix(L[k * 6 + j], L[k * 6 + 6 + j], u);
    let bx, by, bz, dx, dy, dz, alc;
    if (mao || G.frente) { const d = (G.mao === 'e') !== !!(f.canhota && !G.mao) ? 0 : 3; bx = q(d); by = q(d + 1); bz = q(d + 2); dx = 0; dy = 0; dz = 1; alc = .16; if (G.frente) { bx = q(3) * m; dx = .03; dy = .06; alc = N.defArma(f).alcance; } }
    else { bx = q(0) * m; by = q(1); bz = q(2); dx = q(3) * m; dy = q(4); dz = q(5); alc = N.defArma(f).alcance; }
    const inc = f.inclina || 0; // mira vertical leve, igual para lógica e desenho
    mundoDe(f, bx, by, bz, o.a); mundoDe(f, bx + dx * alc, by + dy * alc + inc * bz, bz + dz * alc, o.b); return o;
  };

  // ---------- arena: conjunto de lutadores, confrontos e relógio
  N.Arena = class {
    constructor(o = {}) {
      this.L = []; this.ev = []; this.t = 0; this.nid = 1; this.nGolpe = 1; this.rnd = N.semente(o.semente || 7); this.confrontos = []; this.pend = []; this.perfil = o.perfil || 'pve'; this.regras = JSON.parse(JSON.stringify(D.REGRAS));
      this.mundo = Object.assign({ mover: (f, dx, dz) => { f.p.x += dx; f.p.z += dz; return false; }, visada: () => true, alvosSimples: () => [], cenario: null }, o.mundo || {});
    }
    entra(f) { f.id = f.id || this.nid++; if (f.id >= this.nid) this.nid = f.id + 1; this.L.push(f); return f; }
    sai(f) { const i = this.L.indexOf(f); if (i >= 0) this.L.splice(i, 1); if (f.conf) this.fimConfronto(f.conf, 'saida'); }
    emite(tipo, d) { d.tipo = tipo; d.t = this.t; this.ev.push(d); return d; }
    drena() { const e = this.ev; this.ev = []; return e; }
    get letal() { return this.letalidade || D.PERFIS[this.perfil].letalidade; }
    k(n) { return D.PERFIS[this.perfil][n]; }
    inimigos(f) { return this.L.filter(q => q !== f && q.time !== f.time && q.est !== 'morto'); }

    // ---------- força do clique: nível + ritmo dos cliques. É ela que decide quem corta quando as espadas se cruzam
    nivel(f) { return lim(f.nivel || 1 + (f.dominio || 0) * 1.5, 1, D.NIVEL.max); }
    base(f) { return D.forcaNivel(this.nivel(f)); }
    ritmo(f) { if (f.ia) return 1.5 + (f.ia.tat || 0) * .6; const L = f.clT; if (!L) return 0; while (L.length && this.t - L[0] > 1) L.shift(); if (L.length < 2) return 0; const dur = Math.max(.35, this.t - L[0]); return Math.min(D.NIVEL.teto, (L.length - .5) / dur); }
    pressao(f) { return this.base(f) + this.ritmo(f); }
    velGolpe(f) { return f.externo ? 1 + this.pressao(f) * D.NIVEL.vel : 1 + this.base(f) * D.NIVEL.velNpc; }
    // quem está atacando f agora, por perto: a força de todos se soma
    contra(f, um) { return this.inimigos(f).filter(q => q === um || !q.longe && this.t - (q.tAtq ?? -9) < 1.1 && !/atordoado|quebra|caido|voa|levanta|executado|dash/.test(q.est) && !(q.povo && !q.hostil?.has?.(f.id)) && distH(q.p, f.p) < 4.4); }
    // 1: f vence e o golpe do outro é desviado; -1: f perde; 0: empate
    disputa(f, q) { const a = f.externo ? f : q.externo ? q : null; if (!a || f.longe || q.longe) return null; const o = a === f ? q : f, pa = this.pressao(a), pb = this.contra(a, o).reduce((s, x) => s + this.pressao(x), 0), d = (pa - pb) / Math.max(pa, pb, 1.5), r = d > .12 ? 1 : d < -.12 ? -1 : 0; return a === f ? r : -r; }
    desvia(q, f, ponto) { this.desgasta(q, 'confronto', .3); this.empurra(q, f, .7); this.muda(q, 'aparado'); q.choque = 1; q.durAt = .32; q.combo = 0; q.segura = false; this.fluxo(f, 4, q); f.tAgiu = this.t; this.emite('rebate', { f, q, ponto: ponto || N.ponto(f, q), choque: 1, venc: f }); }

    // ---------- comandos (tudo o que um jogador ou NPC pode pedir)
    comando(f, c) {
      if (f.est === 'morto') return false;
      const lat = f.latencia / 2000; if (lat > 0 && !c.jaVeio) { (f.rede ||= []).push({ em: this.t + lat, c: { ...c, jaVeio: 1, atraso: lat } }); return true; }
      if (c.tipo === 'defesaFim') { f.defende = false; if (f.est === 'defesa') this.muda(f, 'livre'); if (f.fila?.tipo === 'defesa') f.fila = null; return true; }
      if (c.tipo === 'ataqueFim') { f.segura = false; if (f.est === 'carga') this.soltaCarga(f); return true; }
      if (c.tipo === 'estancaFim') { if (f.est === 'estanca') this.muda(f, 'livre'); return true; }
      if (c.tipo === 'ataque') { f.segura = true; f.reteve = false; f.pulo = !!c.pulo; if (this.t - (f.clU ?? -9) > .055) { f.clU = this.t; (f.clT ||= []).push(this.t); if (f.clT.length > 20) f.clT.shift(); } }
      if (c.tipo === 'defesa' && f.externo) { (f.clD ||= []).push(this.t); if (f.clD.length > 6) f.clD.shift(); }
      if (c.tipo === 'defesa') { f.defende = true; const d = this.t - f.ultDef; f.defFator = d < this.regras.defesa.aparoDecai ? .35 : 1; f.ultDef = this.t; if (this.salvaPendente(f, 'defesa', c)) return true; }
      if (f.est === 'confronto') return this.escolheConfronto(f, c);
      if (c.tipo === 'tecnica' && f.est === 'ataque' && N.defArma(f).tecnicas?.[c.i | 0] === f.g && D.GOLPES[f.g].segunda) { f.fila = { ...c, segue: 1, ate: this.t + 2.5 }; return true; }
      if (!this.tenta(f, c)) { if (c.tipo !== 'finta') f.fila = { ...c, ate: this.t + this.regras.buffer }; return false; }
      return true;
    }
    faseDe(f) { return f.est + (f.fase ? ':' + f.fase : ''); }
    pode(f, acao) { if (acao === 'dash') { if (f.est === 'caido') return f.t > this.regras.queda.rola; } const L = D.CANCELA[this.faseDe(f)] || D.CANCELA[f.est] || []; if (!L.includes(acao)) return false; if (this.faseDe(f) === 'ataque:recup' && acao === 'ataque') return f.t >= f.tEnc; if (this.faseDe(f) === 'ataque:recup' && acao !== 'dash') return f.t >= f.tEnc * (f.ressonancia ? .8 : 1) - .06; return true; }
    tenta(f, c) {
      const R = this.regras, E = N.efeitos(f), a = c.tipo;
      if (!this.pode(f, a === 'infusao' || a === 'ressonancia' ? 'ataque' : a)) { if (a !== 'infusao' && a !== 'ressonancia') return false; }
      if (a === 'ataque') return this.ataca(f, c); if (a === 'tecnica') return this.tecnica(f, c);
      if (a === 'defesa') { if (E.foraD && E.foraE) return false; this.muda(f, 'defesa'); f.tDef = 0; f.g = null; this.emite('guarda', { f }); return true; }
      if (a === 'dash') {
        if (f.rec.dash > R.dash.rec * (R.dash.cargas - 1) + 1e-6 || !E.dash || !this.gasta(f, R.dash.vigor)) return false;
        const cnf = f.conf; this.salvaPendente(f, 'dash', c);
        let x = c.x || 0, z = c.z || 0, l = Math.hypot(x, z); if (l < .1) { x = -Math.sin(f.yaw); z = -Math.cos(f.yaw); l = 1; }
        const ameaca = this.ameaca(f); const caiu = f.est === 'caido' || f.est === 'levanta'; this.muda(f, 'dash'); f.deCaido = caiu; f.tAtraso = c.atraso || 0; f.dir = { x: x / l, z: z / l }; f.feito = 0; f.distDash = R.dash.dist * E.dash * lim(E.vel, .6, 1.1); f.rec.dash += R.dash.rec; f.esq = ameaca;
        const rel = difA(f.yaw, Math.atan2(f.dir.x, f.dir.z)); f.rumo = rel; this.emite('dash', { f, rumo: rel }); return true;
      }
      if (a === 'avanco') { const x = this.executavel(f); if (x) { if (!x.longe) return this.executa(f, x); if (!(this.t - f.pedeEx < .7)) { f.pedeEx = this.t; this.emite('execLonge', { f, q: x }); } return true; } return this.avanca(f, c, E); }
      if (a === 'finta') {
        if (f.rec.finta > 0 || (f.est !== 'ataque' && f.est !== 'carga') || !this.gasta(f, R.finta.vigor)) return false;
        f.rec.finta = R.finta.rec; f.segura = false; this.muda(f, 'livre'); f.fintou = this.t; f.combo = 0; this.emite('finta', { f }); return true;
      }
      if (a === 'saca') return this.saca(f, c.arma);
      if (a === 'estanca') { if (!f.sangra.some(s => s.grave)) return false; this.muda(f, 'estanca'); f.durEst = (f.infusao === 'fogo' ? R.sangra.cauteriza : R.sangra.estanca) * (E.foraE || E.foraD ? 1.25 : 1); this.emite('estancaIni', { f }); return true; }
      if (a === 'infusao') { if (f.infusao) { f.infusao = null; this.emite('infusao', { f, on: false }); } else { if (f.mana < 15) return false; f.infusao = c.elem || 'fogo'; this.emite('infusao', { f, on: true }); } return true; }
      if (a === 'ressonancia') { if (f.ressonancia || f.fluxo < 100) return false; f.ressonancia = true; this.emite('ressonancia', { f, on: true }); return true; }
      if (a === 'magia') { if (!E.conjura) return false; this.muda(f, 'magia'); f.durMagia = c.dur || .5; f.magia = c; this.emite('magia', { f, c }); return true; }
      return false;
    }
    muda(f, est) { f.est = est; f.fase = ''; f.t = 0; if (est === 'aparado') f.durAt = .3; if (est !== 'ataque' && est !== 'carga') f.g = null; }
    gasta(f, v) { v *= N.efeitos(f).vigor * D.escalaDominio(f.dominio).vigor * (f.ressonancia ? this.regras.ressonancia.vigor : 1); if (f.vigor < v * .6) { this.emite('semVigor', { f }); return false; } f.vigor = Math.max(0, f.vigor - v); f.tVigor = this.regras.vigor.espera; return true; }
    fluxo(f, v, alvo) {
      if (alvo) { // alvo que não reage rende cada vez menos: impede encher Fluxo em boneco parado
        const viva = alvo.tLuta !== undefined && this.t - (alvo.tAgiu ?? -99) < 8, q = f.feitos[alvo.id || 'x'] || (f.feitos[alvo.id || 'x'] = { n: 0, t: -99 }); if (viva || this.t - q.t > 15) q.n = 0; q.t = this.t; v *= Math.pow(.8, q.n++); }
      f.fluxo = lim(f.fluxo + v, 0, 100); f.tLuta = this.t;
    }

    // ---------- ataque
    escalas(f) { const s = D.escalaDominio(f.dominio), E = N.efeitos(f), c = N.catArma(f), arma = f.armas.mao, gasto = arma ? .8 + .2 * lim(arma.dur / arma.max * 2.2) : 1; const r = f.externo ? D.escalaDominio(Math.min(6, this.pressao(f) / D.NIVEL.cliques * 6)) : s; /* clicar rápido vale como experiência: encadeia igual a um nível alto */ return { v: 1 / (c.vel * E.ataque), prep: r.prep, recup: r.recup, enc: r.enc * (f.ressonancia ? this.regras.ressonancia.enc : 1), forca: s.dano * E.forca * gasto, E, s }; }
    ataca(f, c) {
      const A = N.defArma(f), E = N.efeitos(f); if (E.foraD && E.foraE) return false;
      if (!f.armas.mao && E.foraD && !f.canhota) f.canhota = true;
      let nome;
      if (f.riposte > 0 && !c.aereo) { nome = A.riposte; f.riposte = 0; f.emRiposte = true; } else { f.emRiposte = false; if (c.aereo || !f.chao) nome = A.aereo; else { if (this.t - f.tCombo > .55) f.combo = 0; nome = A.combo[f.combo % A.combo.length]; f.combo++; if (A.sobe && c.pulo && f.combo === A.combo.length) nome = A.sobe; } }
      return this.golpeia(f, nome, c);
    }
    tecnica(f, c) { const A = N.defArma(f), i = c.i | 0, nome = A.tecnicas?.[i], E = N.efeitos(f); if (!nome || !f.chao || E.foraD && E.foraE) return false; const r = 't' + (i + 1), G0 = D.GOLPES[nome]; if (G0.segunda && f.seg?.i === i && this.t - f.seg.t < .7 + durDe(G0) * 1.1) return this.segunda(f, i, G0.segunda, r); const G = G0; if (f.rec[r] > 0) { this.emite('semRecarga', { f, i }); return true; } if (G.fluxo && f.fluxo < G.fluxo && !f.ressonancia) { this.emite('semFluxo', { f, i }); return true; } f.emRiposte = false; f.combo = 0; if (!this.golpeia(f, nome, {})) return false; f.rec[r] = G.rec; if (G.fluxo && !f.ressonancia) f.fluxo -= G.fluxo; f.reteve = true; f.seg = { i, t: this.t }; this.emite('tecnica', { f, g: nome, i }); return true; }
    segunda(f, i, nome, r) { const G = D.GOLPES[nome]; f.seg = null; if (G.fluxo && f.fluxo < G.fluxo && !f.ressonancia) { this.emite('semFluxo', { f, i, g: nome }); return true; } f.emRiposte = false; f.combo = 0; if (!this.golpeia(f, nome, { segue: 1 })) return false; if (G.fluxo && !f.ressonancia) f.fluxo -= G.fluxo; f.rec[r] = Math.max(f.rec[r], D.GOLPES[N.defArma(f).tecnicas[i]].rec); f.reteve = true; this.emite('tecnica', { f, g: nome, i, segunda: 1 }); return true; }
    // alvo mais provável à frente: o travado, ou o mais alinhado
    alvoDe(f, alc, cone = 1.1) { let m = null, mv = 1e9; for (const q of this.inimigos(f)) { const d = distH(f.p, q.p), a = Math.abs(difA(f.yaw, Math.atan2(q.p.x - f.p.x, q.p.z - f.p.z))), fix = q.id === f.alvo; if (d > alc || a > (fix ? 1.8 : cone) || Math.abs(q.p.y - f.p.y) > 3) continue; const v = d + a * 2 - (fix ? 9 : 0) + (/caido|levanta/.test(q.est) ? 3 : 0); if (v < mv) { mv = v; m = q; } } return m; }
    // ---------- execução
    executavel(f) { const R = this.regras.executa; if (!f.armas.mao || !f.armas.mao || this.letal === 'nenhuma' || !D.ARMAS[f.armas.mao.id].auto || !/livre|recup|defesa/.test(this.faseDe(f))) return null; let m = null, md = R.alc; for (const q of this.inimigos(f)) { const d = distH(f.p, q.p); if (d < md && Math.abs(q.p.y - f.p.y) < 1.2 && !q.externo && (q.est === 'quebra' || q.dor?.sup || q.hp < q.hpMax * R.vida && /atordoado|aparado|caido|levanta/.test(q.est))) { md = d; m = q; } } return m; }
    executa(f, q) { const R = this.regras.executa; this.muda(f, 'executa'); this.muda(q, 'executado'); q.alt = 0; f.exe = { q: q.id, n: 0 }; f.g = 'execFura'; f.uG = 0; f.defende = f.segura = false; f.yaw = Math.atan2(q.p.x - f.p.x, q.p.z - f.p.z); q.yaw = q.yawAlvo = f.yaw + Math.PI; const d = distH(f.p, q.p), e = d - 1.3; if (!f.longe) this.mundo.mover(f, Math.sin(f.yaw) * e, Math.cos(f.yaw) * e); this.emite('execucao', { f, q }); void R; return true; }
    passoExecuta(f) {
      const R = this.regras.executa, e = f.exe, q = this.L.find(x => x.id === e.q); if (!q) { f.inc = 0; return this.muda(f, 'livre'); } const chefe = q.hpMax > 150 && q.hp > q.hpMax * R.chefe && e.n < 3; e.tipo ||= chefe ? 'meio' : (r => r < .45 ? 'cranio' : r < .65 ? 'pescoco' : r < .85 ? 'vertical' : 'meio')(this.rnd());
      const X = EXEC[e.tipo], G = D.GOLPES[X.g], u = f.t - R.vira, A = X.ang; f.g = u < 0 ? 'execFura' : X.g; f.uG = u < 0 ? f.t : u; const quando = (th) => { const a0 = G.arco.a0 + .12, [j0, j1] = G.janelas[0]; return j0 + (j1 - j0) * (1 - Math.pow(1 - lim((th - a0) / (G.arco.a1 - a0)), 1 / 2.2)); }; e.w ||= [quando(A[0]), quando(A[1])];
      // a lâmina passa exatamente na altura do ponto cortado
      if (e.n < 2) { const a = N.osso(q, X.a, {}), b = N.osso(q, X.b, {}); e.pt = v3(mix(a.x, b.x, X.u), mix(a.y, b.y, X.u), mix(a.z, b.z, X.u)); const d = Math.max(.7, distH(f.p, e.pt)); if (u >= 0) f.inc = e.tipo === 'vertical' ? 0 : lim((e.pt.y - f.p.y - 1.2 - .06 * (d - .46)) / d, -.5, .6); else f.inc = 0; }
      const s = Math.sin(f.yaw), c = Math.cos(f.yaw), m = f.canhota ? -1 : 1, wx = Math.cos(G.arco.rot) * m, vel = v3(wx * c, Math.sin(G.arco.rot), -wx * s), li = Math.hypot(1, f.inc + .06), fio = v3(s / li, (f.inc + .06) / li, c / li), pt = e.n ? e.pt : v3((f.p.x + q.p.x * 2) / 3, q.p.y + 1.25, (f.p.z + q.p.z * 2) / 3), ev = (n, o) => this.emite('execGolpe', { f, q, n, jeito: e.tipo, ponto: pt, vel, fio, ...o });
      if (e.n < 2) { const p = lim(f.t / .4) * .2 + lim(u / .26) * .07, k = p - (e.pe || 0); e.pe = p; if (k > 0 && !f.longe) this.mundo.mover(f, s * k, c * k); }
      if (e.n === 0 && f.t >= R.fura) { e.n = 1; ev(1, {}); if (!q.longe) this.sangrar(q, 'torso', false); }
      if (e.n === 1 && u >= e.w[0]) { e.n = 2; ev(2, { mata: !chefe }); }
      if (e.n === 2 && u >= e.w[1]) { e.n = 3; ev(3, { mata: !chefe }); if (q.longe) { /* corpo de outro computador: quem resolve é o dono */ } else if (chefe) { this.tiraVida(q, q.hpMax * R.chefe / (this.k('dano') * (f.golpeK ?? 1)), f, 'golpe'); q.postura = 60; if (q.est !== 'morto') this.derruba(q, f, 3); } else { const l = X.k, h = { regiao: l ? e.tipo === 'cranio' ? 'cabeca' : 'pescoco' : 'torso', seg: l ? 0 : 1, u: X.u, ponto: pt, vel: v3(vel.x * (l || 1), vel.y * (l || 1), vel.z * (l || 1)), fio }; if (l) this.decepa(q, h.regiao, h, 1, f); else this.bissecta(q, h, { corte: e.tipo === 'vertical' ? 'vertical' : 'horizontal' }, f); if (q.est !== 'morto') this.mata(q, 'execucao', f); } if (!f.longe) { this.fluxo(f, 25); f.hp = Math.min(f.hpMax, f.hp + f.hpMax * .15); } }
      if (f.t >= R.fim) { f.inc = 0; this.muda(f, 'livre'); }
    }
    derruba(q, de, d) { this.muda(q, 'voa'); q.solto = 1; q.vAlt = 3.4; q.alt = Math.max(q.alt || 0, .02); q.presas = 0; q.durAt = 9; this.empurra(q, de, d, .34); this.emite('derruba', { f: q, de }); }
    lanca(q, de, v) { this.muda(q, 'voa'); q.solto = 0; q.noAr = 0; q.vAlt = v; q.alt = Math.max(q.alt || 0, .02); q.durAt = 9; this.emite('lanca', { f: q, de, v }); }
    golpeia(f, nome, c = {}) {
      const G = D.GOLPES[nome]; if (!this.gasta(f, G.vigor * (f.armas.mao ? N.catArma(f).vigor : 1))) return false;
      const S = this.escalas(f), j0 = G.janelas[0][0], j1 = G.janelas[G.janelas.length - 1][1], fim = durDe(G);
      this.muda(f, 'ataque'); f.fase = 'prep'; f.g = nome; f.idG = this.nGolpe++; f.ja = {}; f.carga = c.carga || 0; f.uG = 0; f.kP = 1 / (S.v * S.prep); f.kA = 1 / Math.max(.75, S.v); f.kR = 1 / (S.v * S.recup); f.tAtq = this.t; f.larga = !!c.larga || this.t < (f.largaAte || 0);
      f.vG = G.tec ? 1 + (this.velGolpe(f) - 1) * .3 : this.velGolpe(f); f.kP *= f.vG; f.kA *= f.vG; f.kR *= f.vG;
      f.inc = 0; if (G.arco) { f.inc = lim(((G.arco.alt || 0) + (f.externo ? (f.mira || 0) + (this.rnd() - .5) * .1 : (this.rnd() - .55) * .7)) / 1.4, -.62, .4); if (f.combo <= 1 && !f.externo && !f.avancou && !f.emRiposte && !c.segue) { f.kP *= G.tec ? .75 : .42; this.emite('brilho', { f, tec: G.tec }); } const al = G.ima ? this.alvoDe(f, G.ima + G.area.r) : null; f.ima = al ? al.id : 0; f.golpeou = 0; f.jan = -1; }
      f.tEnc = 0; f.fimG = [j0, j1, fim, mix(j1, fim, G.enc * S.enc)]; f.limpo = 1 - this.rnd() * S.E.erro; f.erroYaw = (this.rnd() - .5) * S.E.erro * .7; f.andou = 0; f.lam = null; f.bateuCena = false; f.tAgiu = this.t; f.reteve = !!c.solto;
      this.emite('golpe', { f, g: nome }); return true;
    }
    soltaCarga(f) { const q = lim(f.tCarga / this.regras.cargaMax); const A = N.defArma(f); this.golpeia(f, A.carregado, { carga: q, solto: 1 }) || this.muda(f, 'livre'); }
    // tempo do clipe agora (a apresentação usa o mesmo valor: o que se vê é o que se calcula)
    tempoClipe(f) { const G = D.GOLPES[f.g]; if (!G) return 0; if (f.est === 'carga') return N.mapa(G.segura, f.t); return N.mapa(G.mapa, f.uG); }
    passoAtaque(f, dt) {
      const G = D.GOLPES[f.g], [j0, j1, fim, enc] = f.fimG;
      f.uG += dt * (f.uG < j0 ? f.kP : f.uG < j1 ? f.kA : f.kR); f.fase = f.uG < j0 ? 'prep' : f.uG < j1 ? 'ativo' : 'recup'; f.t = f.uG; f.tEnc = enc; f.tCombo = this.t;
      // clique mantido vira carga
      if (f.fase === 'prep' && f.segura && !f.reteve && !f.emRiposte && !G.aereo && f.combo <= 1 && f.uG > j0 * .82 && f.chao && !f.avancou) { const A = N.defArma(f); if (D.GOLPES[A.carregado]?.segura) { this.muda(f, 'carga'); f.g = A.carregado; f.tCarga = 0; f.t = .12; f.combo = 0; this.emite('carga', { f }); return; } }
      const alvo = f.alvo && this.L.find(q => q.id === f.alvo); let tot = G.passo * (1 + f.carga * .4) * lim(N.efeitos(f).vel * 1.05, .1, 1.1);
      if (G.arco) {
        const q = f.ima && this.L.find(z => z.id === f.ima && z.est !== 'morto'); if (G.passa) this.atravessa(f, G, q, dt, j0); else if (q && f.uG < fim) { const an = Math.atan2(q.p.x - f.p.x, q.p.z - f.p.z), h = distH(f.p, q.p); if (Math.abs(difA(f.yaw, an)) < 1.9 && f.fase !== 'recup') f.yaw += lim(difA(f.yaw, an), -14 * dt, 14 * dt); const falta = h - 1.45, resta = Math.max(dt, ((f.uG < j0 ? j0 : j1) - f.uG) / f.kP), mx = G.ima * (f.externo ? 1 : .6); if (f.fase !== 'recup' && falta > 0 && f.andou < mx) { const d = Math.min(falta, Math.max(falta / resta * dt, 6 * dt), mx - f.andou, 34 * dt); f.andou += d; this.mundo.mover(f, Math.sin(an) * d, Math.cos(an) * d); } }
        else if (f.fase !== 'recup' && f.chao) { const e = lim(f.uG / j1) * G.passo * (G.tec ? 2.4 : 1.4), d = e - f.andou; if (d > 0) { f.andou = e; this.mundo.mover(f, Math.sin(f.yaw) * d, Math.cos(f.yaw) * d); } }
      } else if (f.fase !== 'recup') {
        const q = lim(f.uG / j1), e = q * q * (3 - 2 * q); let d = e * tot - f.andou; f.andou = e * tot;
        if (alvo) { const h = distH(f.p, alvo.p) - .82; if (h < d && Math.abs(difA(f.yaw, Math.atan2(alvo.p.x - f.p.x, alvo.p.z - f.p.z))) < 1) d = Math.max(0, h); }
        if (d > 0) this.mundo.mover(f, Math.sin(f.yaw) * d, Math.cos(f.yaw) * d);
      }
      const tc = N.mapa(G.mapa, f.uG), nova = N.lamina(f, G, tc, { a: v3(), b: v3() });
      if (f.fase === 'ativo') {
        const ji = G.janelas.findIndex(j => f.uG >= j[0] - 1e-6 && f.uG <= j[1]); if (ji >= 0) { if (f.jan !== ji) { f.jan = ji; f.ja = {}; this.emite('corta', { f, g: f.g, i: ji }); } if (G.area) { this.areaGolpe(f, G, nova, ji); } else if (f.lam) this.varre(f, G, f.lam, nova); if (f.est !== 'ataque') return; }
      } else f.jan = -1;
      f.lam = nova;
      if (f.uG >= fim) { f.tCombo = this.t; f.avancou = false; if (f.combo >= N.defArma(f).combo.length) f.combo = 0; this.muda(f, 'livre'); }
    }
    // passos que cruzam o alvo: em cada corte o corpo surge do outro lado dele
    atravessa(f, G, q, dt, j0) {
      let i = 0; const J = G.janelas; while (i < J.length - 1 && f.uG > J[i][1] + .02) i++; if (f.pasI !== i || f.pasG !== f.idG) { f.pasI = i; f.pasG = f.idG; if (q) f.yaw = Math.atan2(q.p.x - f.p.x, q.p.z - f.p.z); f.pasF = q ? Math.min(G.ima, distH(f.p, q.p) + 1.7) : 3.2; f.pasA = 0; }
      const a = J[i][0] - .06, b = J[i][1], u = lim((f.uG - a) / (b - a)), e = u * u * (3 - 2 * u) * f.pasF, d = e - f.pasA; if (d > 0) { f.pasA = e; this.mundo.mover(f, Math.sin(f.yaw) * d, Math.cos(f.yaw) * d); }
    }
    // golpe em área: quem está dentro do leque é atingido uma vez por janela; aço contra aço vira choque
    areaGolpe(f, G, L1, ji) {
      const vis = (q) => this.mundo.visada(f.p, q.p), alcR = G.area.r + (f.larga ? .8 : 0), cone = (q, c) => f.larga || Math.abs(difA(f.yaw, Math.atan2(q.p.x - f.p.x, q.p.z - f.p.z))) < c;
      for (const q of this.inimigos(f)) {
        const d = distH(f.p, q.p); if (f.ja[q.id] || d > alcR || d > .75 && !cone(q, G.area.cone) || Math.abs(q.p.y - f.p.y) > 2.7 || !vis(q)) continue; if (/executa|levanta/.test(q.est) || q.est === 'caido' && !G.baixo && !G.tec || q.est === 'voa' && q.solto && !G.tec) continue;
        const Q = q.g && D.GOLPES[q.g];
        // espada contra espada com uma pessoa no meio: ganha quem tem mais nível + cliques; contra vários, vale a soma deles
        const dsp = q.est === 'ataque' && Q?.arco && !G.tec && !Q.tec && !G.aereo && f.armas.mao && q.armas.mao && !f.ja['c' + q.idG] ? this.disputa(f, q) : null;
        if (dsp === 1) { f.ja['c' + q.idG] = 1; if (f.externo) { f.larga = true; f.largaAte = this.t + .7; } this.desvia(q, f); }
        else if (dsp === -1 && (q.externo || q.fase !== 'recup')) { f.ja[q.id] = 1; if (q.externo) { q.larga = true; q.largaAte = this.t + .7; } this.desvia(f, q); return; }
        else if (q.est === 'ataque' && Q?.arco && !G.tec && !Q.tec && !G.aereo && !f.ja['c' + q.idG] && (q.fase === 'ativo' && !q.ja[f.id] || q.fase === 'prep' && (q.fimG[0] - q.uG) / q.kP < .075) && this.angulo(q, f.p) < 1.2) { const C = this.regras.choque, m = N.ponto(f, q); if (this.debate(f, q, m)) return; for (const [x, y] of [[f, q], [q, f]]) { this.desgasta(x, 'confronto', .3); this.empurra(x, y, C.empurra); this.muda(x, 'aparado'); x.choque = 1; x.durAt = C.dur; x.tAgiu = this.t; this.fluxo(x, 4, y); this.perdePostura(x, 5, y, 1); } this.emite('rebate', { f, q, ponto: m, choque: 1 }); return; }
        const linha = this.caminho(f, G, q, ji); if (!linha.length) continue; f.ja[q.id] = 1; f.golpeou = 1;
        const h = { f, q, G, g: f.g, id: f.idG * 10 + ji, linha, ...linha[linha.length - 1], ponta: .72, carga: 0, limpo: f.limpo, riposte: f.emRiposte, em: this.t, visivel: true, fim: ji === G.janelas.length - 1 }; const comp = q.latencia ? Math.min(q.latencia / 1000, this.regras.compMax) : 0; if (comp > 0 && q.est !== 'dash') this.pend.push({ h, ate: this.t + comp }); else this.acerta(h); if (f.est !== 'ataque') return;
      }
      for (const a of this.mundo.alvosSimples(f)) { if (f.ja[a.chave]) continue; const d = distH(f.p, a.p); if (d > G.area.r + a.r || d > .8 + a.r && !cone(a, G.area.cone) || a.p.y > f.p.y + 2.7 || a.p.y + a.h < f.p.y - .5) continue; f.ja[a.chave] = 1; f.golpeou = 1; const x = this.danoDe(f, G); this.fluxo(f, 3, { id: a.chave }); this.emite('acertaSimples', { f, a, dano: x.total, ponto: v3(a.p.x, a.p.y + Math.min(a.h * .6, 1.2), a.p.z), g: f.g, forte: !!G.forte }); }
      if (!f.bateuCena && this.mundo.cenario) { const c = this.mundo.fino?.(f) && f.armas.mao && !G.tec ? this.leque(f, G, ji) : this.mundo.cenario(f, L1); if (c) this.naCena(f, G, c, .1); }
    }
    // o corte é rápido demais para olhar só onde a lâmina está em cada quadro: confere o pedaço do arco percorrido desde o quadro anterior
    leque(f, G, ji) {
      const [rot, a0, a1] = G.arco.serie ? G.arco.serie[ji] : [G.arco.rot, G.arco.a0, G.arco.a1], J = G.janelas[ji], m = f.canhota ? -1 : 1, sy = Math.sin(f.yaw), cy = Math.cos(f.yaw), k = lim((f.uG - J[0]) / Math.max(.01, (J[1] - J[0]) * .85)), ate = mix(a0, a1, k), sg = Math.sign(a1 - a0) || 1; if (f.arcG !== f.idG * 10 + ji) { f.arcG = f.idG * 10 + ji; f.arcA = a0; }
      const O = mundoDe(f, 0, 1.24, 0, v3()), wx = Math.cos(rot) * m, wy = Math.sin(rot); let r = null; for (; (ate - f.arcA) * sg >= 0 && !r; f.arcA += .17 * sg) { const th = f.arcA; if (Math.abs(th) > 1.25) continue; const s = Math.sin(th), c = Math.cos(th), x = wx * cy * s + sy * c, y = wy * s, z = -wx * sy * s + cy * c; const h = this.mundo.cenario(f, { a: { x: O.x + x * .2, y: O.y + y * .2, z: O.z + z * .2 }, b: { x: O.x + x * 1.55, y: O.y + y * 1.55, z: O.z + z * 1.55 } }); if (h && !h.solo) r = h; }
      return r;
    }
    // a lâmina encontrou o cenário: pedra e metal devolvem o golpe, madeira grossa segura a lâmina, madeira fina é cortada e o golpe segue
    naCena(f, G, c, gasto) {
      f.bateuCena = true; if (f.armas.mao || gasto) this.desgasta(f, c.mat || 'pedra', gasto); const reage = c.reage && f.armas.mao && !G.tec && !G.aereo && !(f.alt > .1) && !Object.keys(f.ja).length, ef = !f.armas.mao ? '' : c.mat0 === 'vidro' ? 'corta' : c.mat !== 'madeira' ? reage ? 'recua' : '' : c.esp > .17 ? reage ? 'presa' : '' : 'corta';
      this.emite('cenario', { f, ...c, forte: !!G.forte, g: f.g, ef }); if (ef !== 'recua' && ef !== 'presa') return; const forte = !!G.forte; this.muda(f, 'aparado'); f.g = null; f.combo = 0; f.segura = false; f.tAgiu = this.t;
      if (ef === 'recua') { f.choque = 1; f.durAt = forte ? .46 : .34; this.empurra(f, { p: c.ponto }, forte ? .8 : .45); } else { f.durAt = forte ? 1.15 : .85; f.presaA = { ponto: { ...c.ponto }, em: this.t }; }
    }
    // por onde a lâmina passa: o arco varre um plano; cada parte do corpo que esse plano atravessa entra na lista,
    // na ordem em que o fio chega nela, com o ponto exato, a direção do fio e a do movimento
    caminho(f, G, q, ji) {
      const S = G.arco.serie ? G.arco.serie[ji] : [G.arco.rot, G.arco.a0, G.arco.a1], [rot, a0, a1] = S, m = f.canhota ? -1 : 1, sy = Math.sin(f.yaw), cy = Math.cos(f.yaw), inc = f.inc || 0, li = Math.hypot(1, inc), sg = Math.sign(a1 - a0) || 1, wx = Math.cos(rot) * m;
      const W = v3(wx * cy, Math.sin(rot), -wx * sy), F = v3(sy / li, inc / li, cy / li), n = v3(F.y * W.z - F.z * W.y, F.z * W.x - F.x * W.z, F.x * W.y - F.y * W.x), ln = Math.hypot(n.x, n.y, n.z), O = mundoDe(f, 0, 1.24, 0, v3()), dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z; n.x /= ln; n.y /= ln; n.z /= ln;
      const L = [], lo = Math.min(a0, a1) - .3, hi = Math.max(a0, a1) + .35; let perto = null; const deitado = /voa|caido/.test(q.est) || !!G.baixo;
      for (const k in D.REGIOES) { const R = q.regioes[k]; if (R.perdido) continue; const segs = D.REGIOES[k].segs; for (let i = 0; i < segs.length; i++) {
        if (R.corte && R.corte.seg <= i && !(R.pendurado && R.corte.seg === i)) continue; const s = segs[i]; N.osso(q, s.a, A_); N.osso(q, s.b, B_); const da = dot(A_, n) - dot(O, n), db = dot(B_, n) - dot(O, n), len = Math.hypot(B_.x - A_.x, B_.y - A_.y, B_.z - A_.z) || 1e-6;
        let u = da * db < 0 ? da / (da - db) : Math.abs(da) < Math.abs(db) ? 0 : 1; const ao = Math.abs(da - db) / len; if (ao < .35) u = mix(.5, u, ao / .35); const d = Math.abs(mix(da, db, u)), P = v3(mix(A_.x, B_.x, u), mix(A_.y, B_.y, u), mix(A_.z, B_.z, u)), x = dot(P, W) - dot(O, W), z = dot(P, F) - dot(O, F), th = Math.atan2(x, z), R0 = Math.hypot(x, z); if (R0 > G.area.r + (f.larga ? 1.4 : .55)) continue;
        const dentro = G.arco.giro || f.larga || deitado || th > lo && th < hi, c = Math.cos(th), sn = Math.sin(th), fio = v3(W.x * sn + F.x * c, W.y * sn + F.y * c, W.z * sn + F.z * c), vel = v3((W.x * c - F.x * sn) * sg, (W.y * c - F.y * sn) * sg, (W.z * c - F.z * sn) * sg), h = { regiao: k, seg: i, u: lim(u, .08, .92), pen: 1 - d / s.r, ponto: v3(P.x - fio.x * s.r * .75, P.y - fio.y * s.r * .75, P.z - fio.z * s.r * .75), vel, fio, ord: (th - a0) * sg, ao };
        if (d < s.r * .94 && dentro) { const j = L.findIndex(x => x.regiao === k); if (j >= 0 && Math.hypot(L[j].ponto.x - h.ponto.x, L[j].ponto.y - h.ponto.y, L[j].ponto.z - h.ponto.z) < .22) { if (h.pen > L[j].pen) L[j] = h; } else L.push(h); } else if (!perto || d - s.r < perto.falta) perto = { ...h, falta: d - s.r, pen: .05 };
      } }
      // fio que só roçou: conta como arranhão na parte mais próxima; longe demais é erro de verdade
      if (!L.length && perto && (deitado || perto.falta < .16)) L.push(perto); return L.sort((a, b) => a.ord - b.ord);
    }
    // quanto custa atravessar a parte atingida
    custo(q, x, G) { const s = D.REGIOES[x.regiao].segs[x.seg], b = x.regiao === 'cabeca' ? 'Head' : s.corta.replace(/_[lr]$/, ''), tr = x.regiao === 'torso'; return D.CORTE[b] * (tr && (x.ao !== undefined ? x.ao < .5 : G.corte === 'vertical') ? D.CORTE.tronco : 1) * (q.fibra || 1); }
    forca(h, d) { const { f, G } = h, limpeza = lim(1.15 - Math.abs((h.ponta ?? .72) - .72) * .9, .55, 1.1), fio = N.catArma(f).corte * (f.armas.mao ? .55 + .45 * f.armas.mao.dur / f.armas.mao.max : 1); return d.fis * fio * limpeza * (h.bloqueado ? 1.2 : 1) * (G.corte === 'estocada' ? .55 : 1) * 1.15 * (G.arco ? D.CORTE.arco : 1) * (f.golpeK ? Math.min(1, f.golpeK * 1.3) : 1); }
    // percorre a linha do corte gastando a força; aço de armadura para a lâmina. O alvo principal é o mais vital entre os alcançados.
    escolhe(h, d) {
      const V = { torso: 3, pescoco: 4, cabeca: 3.5 }; let E = this.forca(h, d); const feito = []; for (const x of h.linha) { if (feito.length && E < 2.5) break; const pr = N.coberto(h.q, x.regiao, x.seg); feito.push({ ...h, ...x, linha: null, E }); if (pr) break; E -= this.custo(h.q, x, h.G) * lim(.35 + x.pen); }
      let p = feito[0]; for (const x of feito) if ((V[x.regiao] || 1) + x.pen * .5 > (V[p.regiao] || 1) + p.pen * .5) p = x; p.extras = feito.filter(x => x !== p && !N.coberto(h.q, x.regiao, x.seg)); return p;
    }
    varre(f, G, L0, L1) {
      if (f.longe) return;
      const ent = [v3(), v3()], P = v3(), passos = Math.max(2, Math.ceil(dist3(L0.b, L1.b) / .09));
      // lâmina contra lâmina antes de lâmina contra corpo
      if (f.armas.mao) for (const q of this.inimigos(f)) if (this.cruza(f, q, L1)) return;
      const alvos = this.inimigos(f);
      for (const q of alvos) {
        if (f.ja[q.id] || distH(f.p, q.p) > 3.6) continue; let m = null;
        for (let s = 1; s <= passos && !m; s++) { const u = s / passos; for (const k of ['x', 'y', 'z']) { ent[0][k] = mix(L0.a[k], L1.a[k], u); ent[1][k] = mix(L0.b[k], L1.b[k], u); }
          for (let i = 0; i < 6; i++) { const w = G.corte === 'contusao' ? i / 5 : .2 + .8 * i / 5; for (const k of ['x', 'y', 'z']) P[k] = mix(ent[0][k], ent[1][k], w); const r = this.toca(q, P, G.raio || (G.corte === 'contusao' ? .13 : .045)); if (r && (!m || r.pen > m.pen)) m = { ...r, ponto: { ...P }, ponta: w }; } }
        if (m) { f.ja[q.id] = 1; const v = v3(L1.b.x - L0.b.x, L1.b.y - L0.b.y, L1.b.z - L0.b.z), l = Math.hypot(v.x, v.y, v.z) || 1; v.x /= l; v.y /= l; v.z /= l; const fio = v3(L1.b.x - L1.a.x, L1.b.y - L1.a.y, L1.b.z - L1.a.z); const lf = Math.hypot(fio.x, fio.y, fio.z) || 1; fio.x /= lf; fio.y /= lf; fio.z /= lf;
          const h = { f, q, G, g: f.g, id: f.idG, ...m, vel: v, fio, carga: f.carga, limpo: f.limpo, riposte: f.emRiposte, em: this.t, visivel: !!this.mundo.visada(f.p, q.p) };
          if (!h.visivel) continue; const comp = q.latencia ? Math.min(q.latencia / 2000 * 2, this.regras.compMax) : 0; if (comp > 0 && q.est !== 'dash') this.pend.push({ h, ate: this.t + comp }); else this.acerta(h); if (f.est !== 'ataque') return; }
      }
      for (const a of this.mundo.alvosSimples(f)) { if (f.ja[a.chave]) continue; let ok = null; for (let i = 0; i < 6 && !ok; i++) { const w = .2 + .8 * i / 5; for (const k of ['x', 'y', 'z']) P[k] = mix(L1.a[k], L1.b[k], w); if (Math.hypot(P.x - a.p.x, P.z - a.p.z) < a.r + .08 && P.y > a.p.y && P.y < a.p.y + a.h) ok = { ...P }; } if (ok) { f.ja[a.chave] = 1; const d = this.danoDe(f, G); this.desgasta(f, 'madeira'); this.fluxo(f, this.regras.fluxo.golpe * .5, { id: a.chave }); this.emite('acertaSimples', { f, a, dano: d.total, ponto: ok, g: f.g, forte: !!G.forte }); } }
      if (!f.bateuCena && this.mundo.cenario) { const c = this.mundo.cenario(f, L1); if (c) this.naCena(f, G, c); }
    }
    toca(q, P, r) {
      let m = null; for (const k in D.REGIOES) { const R = q.regioes[k]; if (R.perdido) continue; const S = D.REGIOES[k].segs; for (let i = 0; i < S.length; i++) { const s = S[i]; if (R.corte && R.corte.seg <= i && !R.pendurado) continue; N.osso(q, s.a, A_); N.osso(q, s.b, B_); const [d, u] = distSeg(P, A_, B_), pen = s.r + r - d; if (pen > 0 && (!m || pen > m.pen)) m = { regiao: k, seg: i, u, pen }; } }
      return m;
    }
    danoDe(f, G) {
      const A = N.defArma(f), S = this.escalas(f), inf = f.infusao && this.regras.infusao[f.infusao]; let fis = A.dano * G.dano * S.forca * (1 + f.carga * .7) * (f.emRiposte ? 1.15 : 1) * (f.ressonancia ? 1 + this.regras.ressonancia.dano : 1) * (f.limpo ?? 1);
      if (f.armas.mao?.quebrada) fis *= .35; const el = inf ? fis * inf.dano * (1 + .12 * D.curva(f.dominio)) : 0; return { fis, el, elem: f.infusao, total: Math.round(fis + el) };
    }
    angulo(q, de) { return Math.abs(difA(q.yaw, Math.atan2(de.x - q.p.x, de.z - q.p.z))); }

    // ---------- resolução de um golpe que chegou
    acerta(h) {
      if (h.q.longe) { this.emite('golpeLonge', { h }); return; } // corpo de outro computador: quem resolve é o dono
      const { f, q, G } = h, R = this.regras; if (q.est === 'morto' || f.est === 'morto' || /executa|levanta/.test(q.est)) return; f.stats.golpes++; q.tAgiu = q.tAgiu ?? -99; if (q.est === 'impulso' && /corre|golpe/.test(q.fase)) return;
      if (q.est === 'dash' && q.t + (q.tAtraso || 0) >= R.dash.inv[0] && q.t <= R.dash.inv[1]) { this.esquivou(q, f); return; }
      // no meio de um debate, quem vem de fora não acerta: a lâmina dele entra na soma e é desviada
      if (q.conf && q.externo && f.id !== undefined && !(G.tec && !f.armas.mao)) { const c = this.confrontoDe(q); if (c && c.debate && c.a !== f.id && c.b !== f.id) { f.tAtq = this.t; this.desvia(f, q, h.ponto); return; } }
      const d = this.danoDe(f, G);
      // barreira de magia é parede: nem técnica passa. A lâmina bate, a barreira racha e quem bateu perde o passo
      const bar = this.mundo.barreira ? this.mundo.barreira(f, q) : q.escudo?.ativa ? q.escudo : null;
      if (bar) { bar.recebe((d.fis + d.el) * (G.tec ? 1.5 : 1.2), { p: bar.ondeBate?.(f.p, h.ponto) || h.ponto, d: h.vel || v3(0, 0, 1), elem: 'fisico', grau: G.tec ? 1 : 0, lamina: 1 }); this.empurra(f, q, G.tec ? .5 : 1); if (!G.tec && f.est === 'ataque') { this.muda(f, 'aparado'); f.choque = 1; f.durAt = .3; f.combo = 0; } this.emite('escudo', { f: q, de: f, ponto: h.ponto, rompeu: !bar.ativa }); return; }
      if (q.est === 'defesa' && this.angulo(q, f.p) < R.defesa.cone) return this.defende(h, d);
      if (q.externo) { const r = this.ritmoDefesa(h, d); if (r) return; }
      if (this.instinto(h)) return G.arco && !G.forte && this.rnd() < .4 ? this.choca(f, q, h) : this.defende(h, d);
      this.fere(h, d);
    }
    // preso num combo, o jogador ainda apara se clicar a defesa no compasso dos golpes: um clique por golpe, perto do impacto.
    // A folga cresce com o nível; metralhar o botão não vale. Custa mais vigor que a guarda, e três seguidas quebram o combo.
    folgaRitmo(q) { const [a, b] = this.regras.ritmo.folga; return mix(a, b, (lim(q.nivel || 1, 1, 10) - 1) / 9); }
    ritmoDefesa(h, d) {
      const { f, q, G } = h, R = this.regras, Z = R.ritmo, em = h.em ?? this.t; if (!h.tarde) { q.intG = em - (q.impU ?? -9) < 1.2 ? lim(em - q.impU, .12, .8) : .35; q.impU = em; }
      if (q.est !== 'atordoado' || !q.clD?.length) { return false; } const E = N.efeitos(q); if (E.foraD && E.foraE) return false;
      const tol = this.folgaRitmo(q), L = q.clD, u = L[L.length - 1], a = L[L.length - 2] ?? -9, dif = em - u;
      if (u === q.clUso || dif > tol) { // ainda não clicou: quem vem acompanhando o compasso pode chegar um pouco depois do golpe
        if (!h.tarde && this.t - u < 1.2) { this.pend.push({ h: { ...h, em, tarde: 1 }, ate: this.t + tol * .45 }); return true; } if (h.tarde && this.t - u < 1.2) this.emite('foraRitmo', { f: q, cedo: 1 }); q.rit = 0; return false; }
      q.clUso = u; if (u - a < q.intG * Z.passo) { q.rit = 0; this.emite('foraRitmo', { f: q }); return false; }
      const cv = (R.defesa.vigorBase + d.fis * R.defesa.vigorDano) * Z.custo * (G.forte || G.tec ? 1.4 : 1) * E.vigor; if (q.vigor < cv * .6) { q.rit = 0; this.emite('semVigor', { f: q }); return false; }
      q.vigor = Math.max(0, q.vigor - cv); q.tVigor = R.vigor.espera + .3; q.rit = this.t - (q.tRit ?? -9) < 1.4 ? (q.rit || 0) + 1 : 1; q.tRit = q.tAgiu = this.t; q.stats.ritmo = (q.stats.ritmo || 0) + 1; q.yaw = Math.atan2(f.p.x - q.p.x, f.p.z - q.p.z);
      const arm = !!q.armas.mao, lam = !!f.armas.mao; if (arm) this.desgasta(q, 'bloqueio');
      if (q.rit >= Z.quebra) { q.rit = 0; q.presas = q.seqAtor = 0; q.folga = this.t + .5; this.muda(q, 'livre'); if (f.est !== 'quebra' && !/morto|voa|caido/.test(f.est)) { this.muda(f, 'aparado'); f.durAt = .45 * this.k('controle'); f.g = null; f.combo = 0; } this.fluxo(q, R.fluxo.aparo, f); this.emite('aparo', { f: q, de: f, ponto: h.ponto, metal: arm && lam, ritmo: Z.quebra }); return true; }
      q.t = 0; q.durAt = Math.max(.3, (G.prende || .4) * this.k('controle')); q.emp = null; this.empurra(q, f, .12); this.emite('bloqueio', { f: q, de: f, ponto: h.ponto, forte: !!G.forte, metal: arm && lam, ritmo: q.rit }); return true;
    }
    // espadachim treinado (ia.tat) põe a lâmina no caminho mesmo surpreendido ou mas nunca no meio de uma sequência: quem está apanhando só volta a agir quando ela acaba. Técnica, costas, falta de vigor e golpe próprio em andamento continuam abertos.
    instinto({ f, q, G }) {
      const n = q.ia?.tat; if (!n || G.tec || !q.armas.mao || f.armas.mao === null || q.est !== 'livre' || q.vigor < 14 || this.angulo(q, f.p) > 1.5 || q.alt > 0 || N.bracoFora(q, q.canhota ? 'E' : 'D')) return false;
      if (this.rnd() > .5 + .13 * n) return false; q.presas = 0; q.seqAtor = 0; q.emp = null; this.muda(q, 'defesa'); q.defende = true; q.tDef = .4; q.defFator = 1; q.ia.guarda = .3 + this.rnd() * .35; return true;
    }
    choca(f, q, h) { if (this.debate(f, q, h.ponto || N.ponto(f, q))) return; const C = this.regras.choque; for (const [x, y] of [[f, q], [q, f]]) { x.defende = false; this.desgasta(x, 'confronto', .3); this.empurra(x, y, C.empurra * .6); this.muda(x, 'aparado'); x.choque = 1; x.durAt = C.dur; x.tAgiu = this.t; this.fluxo(x, 4, y); } this.perdePostura(q, 6, f, 1); q.vigor -= 3; if (q.ia) q.ia.guarda = 0; this.emite('rebate', { f, q, ponto: h.ponto || N.ponto(f, q), choque: 1 }); }
    esquivou(q, f) { if (q.esqOk === f.idG) return; q.esqOk = f.idG; q.stats.esquivas++; q.vigor = Math.min(q.vigorMax, q.vigor + 6); q.riposte = R_(this).riposte.janela * .8; this.fluxo(q, R_(this).fluxo.esquiva, f); this.emite('esquivaPerfeita', { f: q, de: f }); }
    defende(h, d) {
      const { f, q, G } = h, R = this.regras, sd = D.escalaDominio(q.dominio), Aq = N.defArma(q), arm = !!q.armas.mao, lam = !!f.armas.mao, jan = R.defesa.aparo * sd.parry * q.defFator * (1 - pes[q.regioes.cabeca.estado] * .3), ef = N.efeitos(q);
      q.tAgiu = this.t;
      if (q.tDef <= jan) { // defesa perfeita
        this.fluxo(q, R.fluxo.aparo, f); q.stats.aparos++; q.vigor = Math.min(q.vigorMax, q.vigor + 8); q.riposte = R.riposte.janela; q.postura = Math.min(100, q.postura + 10); if (arm) this.desgasta(q, 'aparo'); if (lam) this.desgasta(f, 'aparo');
        this.perdePostura(f, 26 + G.postura * .4, q, 1); const forte = G.forte; if (f.est !== 'quebra') { this.muda(f, 'aparado'); f.durAt = (forte ? .6 : .4) * this.k('controle'); f.g = null; }
        this.muda(q, 'livre'); q.aparou = this.t; this.emite('aparo', { f: q, de: f, ponto: h.ponto, metal: arm && lam }); return;
      }
      if (R.confronto.modo === 'disputa' && arm && lam && q.tDef <= jan + R.defesa.perto && q.defFator === 1 && this.iniciaConfronto(f, q, h.ponto)) return;
      const cat = N.catArma(q), peso = (arm ? 1 : .8) * cat.defesa * sd.defesa * ef.estab, reduz = lim((R.defesa.reduz + (arm ? 0 : lam ? -.36 : -.1)) * Math.min(1.08, .82 + .18 * peso), .2, .95), pass = d.fis * (1 - reduz) + d.el * .5;
      const cv = (R.defesa.vigorBase + d.fis * R.defesa.vigorDano) * (G.forte ? 1.4 : 1) / Math.sqrt(peso); q.vigor = Math.max(0, q.vigor - cv * ef.vigor); q.tVigor = R.vigor.espera + .3;
      if (arm) this.desgasta(q, 'bloqueio', G.forte ? 2 : 1); if (lam) this.desgasta(f, 'bloqueio', .6);
      const quebrou = this.perdePostura(q, G.postura * (1 + h.carga * .6) / peso * (q.vigor <= 0 ? 2 : 1), f); this.emite('bloqueio', { f: q, de: f, ponto: h.ponto, forte: !!G.forte, metal: arm && lam, quebrou });
      this.empurra(q, f, G.forte ? .5 : .22);
      if (!arm && lam) { const m = this.rnd() < .5 ? 'bracoE' : 'bracoD'; h = { ...h, linha: null, regiao: q.regioes[m].perdido ? h.regiao : m, seg: 1, u: .5, pen: 1, bloqueado: 1 }; this.fere(h, { ...d, fis: pass / .75, el: d.el * .5 }); return; } // braço nu não para aço
      this.tiraVida(q, pass, f, 'bloqueio');
    }
    perdePostura(q, v, de, semQuebra) { if (q.ia?.tat) v *= .82 - .1 * q.ia.tat;
      q.postura = Math.max(0, q.postura - v); q.tPostura = this.regras.postura.espera; if (q.postura <= 0 && !(q.imuneQuebra > 0)) { q.postura = semQuebra ? 1 : 0; if (semQuebra) return false; this.quebra(q, de); return true; } return false;
    }
    quebra(q, de) { const R = this.regras; if (/voa|caido|levanta|executa/.test(q.est)) return; if (q.conf) this.fimConfronto(q.conf, 'postura', q); this.muda(q, 'quebra'); q.durAt = R.quebra.dur * this.k('controle'); q.imuneQuebra = R.quebra.imune + q.durAt; q.defende = false; q.combo = 0; this.emite('quebraGuarda', { f: q, de }); if (de && q.armas.mao && !(q.rec.desarme > 0) && N.efeitos(q).ataque < .8) this.desarma(q, de); }
    desarma(q, de, tempo) { const R = this.regras; if (!q.armas.mao || q.rec.desarme > 0) return false; q.armas.solta = q.armas.mao; q.armas.mao = null; q.armas.tSolta = tempo ?? R.desarme.dur; q.rec.desarme = R.desarme.imune + R.desarme.dur; q.estilo = 'punhos'; q.combo = 0; this.emite('desarme', { f: q, de, item: q.armas.solta }); return true; }
    empurra(q, de, d, dur = .14) { if (q.externo === undefined) return; const x = q.p.x - de.p.x, z = q.p.z - de.p.z, l = Math.hypot(x, z) || 1; q.emp = { x: x / l * d, z: z / l * d, t: dur, dur }; }
    tiraVida(q, v, de, causa) { if (v <= 0 || q.est === 'morto') return; v *= de && de !== q ? this.k('dano') * (de.golpeK ?? 1) : 1; if (q.filtro) v = q.filtro(v, de, causa); if (de && de !== q && de.golpeMax) v = Math.min(v, de.golpeMax); if (de?.aoFerir && de !== q) de.aoFerir(v); q.hp -= v; q.stats.recebido += v; if (de && de.stats) de.stats.dano += v; q.tLuta = this.t; q.tFerido = this.t; if (q.hp <= 0) this.mata(q, causa, de); }
    mata(q, causa, de) { if (q.est === 'morto') return; q.hp = 0; if (q.conf) this.fimConfronto(q.conf, 'morte'); this.muda(q, 'morto'); q.causa = causa; q.defende = q.segura = false; q.infusao = null; if (q.ressonancia) { q.ressonancia = false; } q.fila = null; this.pend = this.pend.filter(p => p.h.q !== q && p.h.f !== q); this.emite('morte', { f: q, causa, de }); }

    // ---------- dano localizado, armadura e mutilação
    fere(h, d) {
      if (h.linha) h = this.escolhe(h, d);
      const { f, q, G } = h, R = this.regras, reg = D.REGIOES[h.regiao], S = reg.segs[h.seg], r = q.regioes[h.regiao], peca = q.armadura[S.slot], pr = N.coberto(q, h.regiao, h.seg), contuso = G.corte === 'contusao';
      let fis = d.fis, el = d.el, absorve = 0;
      if (pr) {
        const a = D.ARMADURAS[peca.cat], cons = N.conserva(peca); absorve = a.fis * cons[3] * (contuso ? .85 : 1); if (f.longe && q.externo) absorve = Math.min(absorve, .45); /* entre jogadores: armadura cheia não pode tornar o duelo interminável */ const antes = peca.int; peca.int = Math.max(0, peca.int - (fis * (contuso ? .5 : .95) * (G.forte ? 1.35 : 1) * (G.arco ? 1.6 : 1) + el * R.infusao.fogo.armadura * 2)); if (f.armas.mao) this.desgasta(f, 'armadura');
        fis *= 1 - absorve; el *= 1 - (a.elem[d.elem] || 0) * cons[3]; const c2 = N.conserva(peca); if (c2 !== cons) this.emite('armadura', { f: q, slot: S.slot, estado: c2[0], quebrou: peca.int <= 0 && antes > 0, regiao: h.regiao }); q.versArm++;
      } else if (f.armas.mao) this.desgasta(f, 'carne');
      const total = (fis + el) * reg.mult; r.integ = Math.max(0, r.integ - (fis + el) * (pr ? .7 : 1.15)); reEstado(q, h.regiao); q.tFeridaReg = this.t;
      const res = { f: q, de: f, regiao: h.regiao, seg: h.seg, u: h.u, ponto: h.ponto, vel: h.vel, fio: h.fio, corte: G.corte, dano: Math.round(total), protegido: pr, forte: !!G.forte || h.carga > .3, elem: d.elem, riposte: h.riposte, g: h.g };
      f.riposteOk = h.riposte; this.fluxo(f, h.riposte ? R.fluxo.resposta : R.fluxo.golpe * (contuso ? .8 : 1), q); if (d.elem) this.expoe(q, d.elem, el * 1.4, f);
      if (f.infusao) f.mana = Math.max(0, f.mana - R.infusao.fogo.golpe);
      this.emite('ferida', res);
      h.fatal = !contuso && q.hp - total * this.k('dano') * (f.golpeK ?? 1) <= 0; if (h.fatal && G.arco) f.fluxo = Math.min(100, f.fluxo + 12);
      if (h.extras) for (const x of h.extras) if (q.est !== 'morto') this.mutila(x, d, { ...res, regiao: x.regiao, seg: x.seg, dano: 4 });
      if (!pr) this.mutila(h, d, res); else if (!contuso && total > 5) this.sangrar(q, h.regiao, false);
      this.tiraVida(q, total, f, 'golpe');
      if (r.gelo >= 1 || r.congelado > 0) this.estilhaca(q, h.regiao, h, 'gelo', f);
      if (q.est !== 'morto') { if (G.forte && r.membro) this.testaMaos(q); this.testaMaos(q); G.arco ? this.reage(q, f, G, h) : this.atordoa(q, f, G, h); this.perdePostura(q, G.postura * .55 * (1 + h.carga * .5), f); if (!q.emp || !(q.emp.dur > .2)) this.empurra(q, f, G.arco ? .22 : G.forte ? .8 : .3); }
    }
    mutila(h, d, res) {
      const { f, q, G } = h, L = this.letal, reg = D.REGIOES[h.regiao], S = reg.segs[h.seg], r = q.regioes[h.regiao]; if (r.perdido || q.partido) return; const contuso = G.corte === 'contusao';
      if (!contuso && res.dano > 3) this.sangrar(q, h.regiao, false);
      if (L === 'nenhuma') return; const prog = L === 'progressiva';
      if (contuso) { // punho não corta: esmaga o que já está destruído, ou explode com punho pesado em chamas
        if (reg.membro && ((r.integ <= 0 && G.forte && h.carga > .3) || (f.infusao && G.forte && h.carga > .55 && (!prog || r.integ <= r.max * .4)))) this.estilhaca(q, h.regiao, h, f.infusao || 'impacto', f);
        else if ((h.regiao === 'cabeca' || h.regiao === 'pescoco') && f.infusao && h.carga > .8 && q.hp < q.hpMax * .35) this.estilhaca(q, 'cabeca', h, f.infusao, f); return;
      }
      // o fio passou por carne sem proteção: abre ali mesmo. Fundo o bastante, atravessa.
      const C = D.CORTE, est = G.corte === 'estocada', eu = q.externo, fraco = r.integ <= r.max * .4, fd = r.fundo ||= [0, 0], tr = h.regiao === 'torso'; let prof = (h.E ?? this.forca(h, d)) / this.custo(q, h, G) + C.soma * fd[h.seg]; if ((h.pen ?? 1) < .3 && !h.bloqueado) prof = Math.min(prof, h.pen < .1 ? .25 : .5); if (h.fatal && G.arco) prof = Math.max(prof, 1); if (est) prof = Math.min(prof, .7); if (q.ia?.tat && !h.fatal && q.hp > q.hpMax * (q.ia.tat > 2 ? .34 : .48)) prof = Math.min(prof, .5); // quem é treinado só perde partes depois de enfraquecido
      // o corpo do jogador só perde partes já enfraquecidas; o tronco dele só se parte no golpe que mata
      const pode = L === 'brutal' || !eu || fraco || h.fatal; fd[h.seg] = Math.max(fd[h.seg], Math.min(prof, .95));
      if (tr) { if (prof >= 1 && (!eu || h.fatal)) return this.bissecta(q, h, G, f); return this.talha(q, h, prof, f, !eu || pode); }
      if (h.regiao === 'cabeca') { if (prof >= 1 && pode) return this.decepa(q, 'cabeca', h, 1, f); return this.talha(q, h, prof, f, false); }
      if (r.pendurado) return this.decepa(q, h.regiao, h, 1, f);
      if (pode && prof >= 1) return this.decepa(q, h.regiao, h, 1, f); if (pode && prof >= (G.arco ? .72 : C.parcial) && !est) return this.decepa(q, h.regiao, h, h.regiao === 'pescoco' ? 0 : .6, f) ?? (h.regiao === 'pescoco' && this.talha(q, h, prof, f, true));
      this.talha(q, h, prof, f, pode && !est);
    }
    // ferida aberta: carne exposta no traço da lâmina; no ventre, funda o bastante, solta as vísceras
    talha(q, h, prof, de, fundo) {
      if (prof < .08) return; const r = q.regioes[h.regiao], grave = fundo && prof >= D.CORTE.abre, tripa = grave && h.regiao === 'torso' && (h.seg === 0 || h.u < .22) && !r.aberto; if (tripa) r.aberto = 1; if (grave) this.sangrar(q, h.regiao, true, h.regiao === 'pescoco' ? 1.4 : tripa ? 1.2 : .6);
      this.emite('talho', { f: q, de, regiao: h.regiao, seg: h.seg, u: h.u, prof: Math.min(1, prof), tripa, ponto: h.ponto, vel: h.vel, fio: h.fio }); if (grave) this.doi(q, .3 + prof * .5 + (tripa ? .3 : 0), h.regiao, de);
    }
    // inteiro=1 separa; senão o membro fica pendurado por um resto de pele e tendão
    decepa(q, k, h, inteiro, de, modo = 'corte') {
      const r = q.regioes[k]; if (r.perdido || !inteiro) return; const seg = h.regiao === k ? h.seg : 0, u = h.regiao === k ? lim(h.u, .12, .9) : .4;
      const ja = r.pendurado; if (ja && inteiro < 1) return; r.integ = 0;
      if (inteiro < 1) { r.pendurado = true; r.corte = { seg, u }; } else { r.pendurado = false; r.perdido = true; r.corte = r.corte && ja ? r.corte : { seg, u }; for (const c of D.FILHOS[k] || []) { const x = q.regioes[c]; x.perdido = true; x.pendurado = false; x.integ = 0; reEstado(q, c); } }
      reEstado(q, k); this.sangrar(q, k, true, modo === 'fogo' ? .6 : 1);
      this.emite('mutila', { f: q, de, regiao: k, seg: r.corte.seg, u: r.corte.u, parcial: inteiro < 1, soltou: ja, ponto: h.ponto, vel: h.vel, fio: h.fio, modo });
      if (k === 'pescoco' || k === 'cabeca') return this.mata(q, k === 'cabeca' ? 'cabeca' : 'decapitado', de); this.testaMaos(q); this.doi(q, 1, k, de);
    }
    bissecta(q, h, G, de) { if (q.partido) return; q.partido = (h.ao !== undefined ? h.ao < .5 : G.corte === 'vertical') ? 'vertical' : 'horizontal'; this.emite('bissecta', { regiao: 'torso', seg: h.seg, u: h.u, f: q, de, eixo: q.partido, ponto: h.ponto, vel: h.vel, fio: h.fio }); this.mata(q, 'partido', de); }
    estilhaca(q, k, h, modo, de) {
      const r = q.regioes[k]; if (r.perdido || this.letal === 'nenhuma') return; if (q.externo && modo === 'gelo' && (k === 'torso' || k === 'cabeca') && q.hp > q.hpMax * .35) { r.congelado = 0; r.gelo = 0; this.tiraVida(q, 22, de); return; } /* o jogador só vira pedaços de gelo quando já está fraco */ if (k === 'torso') { if (modo === 'gelo') { q.partido = 'pedacos'; this.emite('explode', { f: q, de, ponto: h.ponto, modo }); return this.mata(q, 'estilhacado', de); } return; }
      if (k === 'cabeca') { q.regioes.cabeca.perdido = true; reEstado(q, 'cabeca'); this.emite('mutila', { f: q, de, regiao: 'pescoco', seg: 0, u: .5, ponto: h.ponto, vel: h.vel, modo: modo === 'gelo' ? 'vidro' : 'estilhaca' }); return this.mata(q, 'cabeca', de); }
      r.congelado = 0; r.gelo = 0; this.decepa(q, k, h, 1, de, modo === 'gelo' ? 'vidro' : modo === 'explosao' ? 'explosao' : 'estilhaca');
    }
    testaMaos(q) { // arma cai na hora quando a mão que segura não existe ou não responde
      const E = N.efeitos(q), l = q.canhota ? E.foraE : E.foraD; if (l && q.armas.mao) { const it = q.armas.mao; q.armas.mao = null; q.armas.solta = it; q.armas.tSolta = Infinity; q.estilo = 'punhos'; q.combo = 0; if (q.est === 'ataque' || q.est === 'carga') this.muda(q, 'livre'); if (q.conf) this.fimConfronto(q.conf, 'arma', q); this.emite('soltaArma', { f: q, item: it }); } if (l) q.canhota = !q.canhota && !E.foraE; if (E.foraD && E.foraE) { q.defende = false; if (q.est === 'defesa') this.muda(q, 'livre'); } }
    pegaArma(q, item) { const E = N.efeitos(q); if (E.foraD && E.foraE) return false; if (q.armas.mao) q.armas.guardada ||= q.armas.mao; q.canhota = E.foraD; q.armas.mao = item || q.armas.solta; q.armas.solta = null; q.estilo = 'espada'; q.combo = 0; this.emite('pegaArma', { f: q, canhota: q.canhota }); return true; }
    // a Armadura do Sol Partido fecha cortes e segura parte da magia enquanto o peitoral aguenta
    selada(q) { const p = q.armadura.peitoral; return !!(p && p.int > 0 && D.ARMADURAS[p.cat]?.sela); }
    sangrar(q, k, grave, fator = 1) { const sela = this.selada(q); if (sela && !q.regioes[k]?.perdido) grave = false; const s = q.sangra.find(x => x.regiao === k), S = this.regras.sangra; if (s) { if (grave && !s.grave) { s.grave = true; s.taxa = S.grave * fator; s.resta = 1e9; } else if (!s.grave) s.resta = S.leveDur; return; } q.sangra.push({ regiao: k, grave, taxa: grave ? S.grave * fator : S.leve * (sela ? .12 : 1), resta: grave ? 1e9 : S.leveDur }); if (grave) this.emite('hemorragia', { f: q, regiao: k }); }
    // reação a golpe de katana: prende na sequência, lança para cima ou derruba no fim
    reage(q, f, G, h) {
      const Q = q.g && D.GOLPES[q.g]; if (Q?.firme && q.est === 'ataque') return;
      // grupo contra o jogador: um bate por vez. O golpe de um segundo inimigo fere, mas não emenda a sequência do primeiro; e quem acabou de levantar tem um instante para agir
      if (q.externo && !f.externo) { if (this.t < (q.folga || 0)) return; if (q.est === 'atordoado' && q.presoDe && q.presoDe !== f.id && !G.joga && !G.lanca) return; } q.presoDe = f.id;
      if (q.est === 'quebra' && !G.joga && !G.lanca && (q.presas || 0) < 9) { q.presas = (q.presas || 0) + 1; q.tPreso = this.t; q.tFerido = this.t; q.durAt = Math.max(q.durAt, q.t + (G.prende || .4)); return; }
      q.presas = (q.presas || 0) + 1; q.tPreso = this.t; if (q.conf) this.fimConfronto(q.conf, 'interrupcao'); const fim = !G.soNoFim || h.fim;
      if (G.lanca && fim) return this.lanca(q, f, G.lanca); if (G.joga && fim || q.presas > (q.externo ? 8 : 14) && !G.soNoFim) return this.derruba(q, f, G.joga || 2.4);
      if (q.est === 'voa' && (q.noAr = (q.noAr || 0) + 1) > 6) return this.derruba(q, f, 2.4); if (q.est === 'voa') { q.vAlt = Math.max(q.vAlt, 3.4); q.t = 0; q.emp = null; return; }
      this.muda(q, 'atordoado'); q.seqAtor = (q.seqAtor || 0) % 7 + 1; q.durAt = (G.prende || .4) * this.k('controle'); q.tSeq = 1.4; q.ladoHit = Math.sign(h.vel.x * Math.cos(q.yaw) - h.vel.z * Math.sin(q.yaw)) || 1; q.altoHit = h.regiao === 'cabeca' || h.regiao === 'pescoco';
    }
    atordoa(q, de, G, h) {
      const R = this.regras.atordoa, forte = G.forte || h.carga > .4 || h.riposte; if (q.imuneAtor > 0 && !forte) return; if (q.est === 'ataque' && q.fase === 'ativo' && N.catArma(q).estab > 1.2 && !forte) return; if (/quebra|voa|caido|levanta|executa/.test(q.est)) return; // arma pesada sustenta o próprio golpe
      q.seqAtor++; const k = Math.pow(.7, q.seqAtor - 1); if (q.seqAtor > R.seq) { q.imuneAtor = R.imune; q.seqAtor = 0; } if (q.conf) this.fimConfronto(q.conf, 'interrupcao'); this.muda(q, 'atordoado'); q.durAt = (forte ? R.forte : R.leve) * k * this.k('controle'); q.tSeq = 1.4; q.ladoHit = h.vel ? Math.sign(h.vel.x * Math.cos(q.yaw) - h.vel.z * Math.sin(q.yaw)) : 1; q.altoHit = h.regiao === 'cabeca' || h.regiao === 'pescoco';
    }
    desgasta(f, tipo, k = 1) { const a = f.armas.mao; if (!a || a.quebrada || !a.max) return; const A = D.ARMAS[a.id]; a.dur = Math.max(0, a.dur - (D.DESGASTE[tipo] ?? 1) * k * D.MATERIAIS[A.material].desgaste); if (a.dur <= 0) { a.quebrada = true; this.emite('quebraArma', { f }); if (f.conf) this.fimConfronto(f.conf, 'arma', f); } }

    // ---------- magia sobre o corpo: queima, vaporiza, estilhaça, congela
    expoe(q, elem, v, de) { q.expo[elem] = Math.min(100, (q.expo[elem] || 0) + v); q.expoDe = de; }
    sofreMagia(q, m) {
      if (q.longe) { this.emite('magiaLonge', { q, m }); return; }
      if (q.est === 'morto') return; const M = D.MAGIA, R = this.regras, de = m.de || null, forca = m.dano, cand = [], elem = m.elem || 'fogo', frio = elem === 'gelo';
      if (q.est === 'dash' && q.t + (q.tAtraso || 0) >= R.dash.inv[0] && q.t <= R.dash.inv[1] && !m.area) return this.esquivou(q, { idG: m.id || this.t, id: 'magia', tAgiu: this.t, tLuta: 0 });
      for (const k in D.REGIOES) if (!q.regioes[k].perdido && !(k === 'pescoco')) { const S = D.REGIOES[k].segs, s = S[(this.rnd() * S.length) | 0]; N.osso(q, s.a, A_); N.osso(q, s.b, B_); const u = this.rnd(), P = v3(mix(A_.x, B_.x, u), mix(A_.y, B_.y, u), mix(A_.z, B_.z, u)); cand.push({ regiao: k, seg: S.indexOf(s), u, ponto: P, d: m.ponto ? dist3(P, m.ponto) : this.rnd() }); }
      if (m.ponto) this.passagem(q, m, cand); // com ponto conhecido, a ferida abre onde o golpe passou
      const inteiro = () => { q.partido = elem === 'fogo' && !m.impacto ? 'cinzas' : 'pedacos'; this.emite('explode', { f: q, de, ponto: m.ponto || { ...q.p, y: q.p.y + 1 }, modo: elem === 'gelo' ? 'gelo' : q.partido }); if (q.est !== 'morto') this.mata(q, 'magia', de); };
      if (forca >= M.corpo && !N.protegido(q, 'peitoral') && this.letal !== 'nenhuma' && q.hp <= forca * (this.letal === 'brutal' ? 1.6 : 1)) { q.stats.recebido += forca; return inteiro(); }
      cand.sort((a, b) => a.d - b.d); if (m.forma === 'lamina' && !frio && this.letal !== 'nenhuma') return this.laminaMagica(q, m, cand[0], forca, elem, de); const n = m.area ? (forca > 60 ? 4 : 2) : 1; let brac = 1; this.expoe(q, elem, forca * 1.6, de);
      const v = { x: m.dir?.x || 0, y: Math.max(.2, m.dir?.y || 0), z: m.dir?.z || 0 };
      for (const c of cand.slice(0, n)) {
        const reg = D.REGIOES[c.regiao], r = q.regioes[c.regiao], sl = reg.segs[c.seg].slot, p = q.armadura[sl], pr = N.protegido(q, sl), h = { ...c, vel: v, fio: null, ponta: .7 }; let f = forca / Math.sqrt(n);
        if (pr) { const a = D.ARMADURAS[p.cat], co = N.conserva(p), res = (a.elem[elem] || 0) * co[3]; p.int = Math.max(0, p.int - f * .9); q.versArm++; f *= 1 - res; if (N.conserva(p) !== co) this.emite('armadura', { f: q, slot: sl, estado: N.conserva(p)[0], quebrou: p.int <= 0, regiao: c.regiao }); }
        r.integ = Math.max(0, r.integ - f * (pr ? .35 : .9)); reEstado(q, c.regiao); if (frio) { r.gelo += f / 14; if (r.gelo >= 1 && !(r.congelado > 0)) { r.congelado = 7; this.emite('congela', { f: q, regiao: c.regiao }); } } else if (elem === 'fogo') r.carvao = Math.min(1, r.carvao + f / 45 + (pr ? 0 : .12));
        this.emite('queima', { f: q, de, regiao: c.regiao, ponto: c.ponto, elem, forca: f, protegido: pr, furo: !!m.forma && !m.area && f >= 7 && !pr }); if (pr || this.letal === 'nenhuma') continue; if (m.forma && !m.area && f >= 7) this.perfura(q, c, m, f, elem, de); const prog = this.letal === 'progressiva', fraco = r.integ <= r.max * .4;
        if (r.congelado > 0 && !frio) { this.estilhaca(q, c.regiao, h, 'gelo', de); continue; } if (frio) continue;
        if (c.regiao === 'torso') continue; if (prog && !fraco) continue;
        const golpe = f + (r.carvao >= 1 ? 14 : 0); if (golpe >= M.estilhaca && (m.impacto || m.area)) this.estilhaca(q, c.regiao, h, 'explosao', de); else if (golpe >= M.vaporiza && c.regiao !== 'cabeca') this.decepa(q, c.regiao, h, 1, de, 'fogo');
        if (q.est === 'morto') return;
      }
      if (q.est === 'morto') return;
      this.tiraVida(q, m.semVida ? 0 : forca * (this.selada(q) ? .6 : 1), de, 'magia'); if (q.hp <= 0 && forca >= M.estilhaca && this.letal !== 'nenhuma' && !q.partido) inteiro();
      if (q.est !== 'morto') { this.testaMaos(q); if (forca >= 10) this.atordoa(q, de, { forte: forca >= 30 }, { carga: 0, vel: v, regiao: 'torso' }); this.perdePostura(q, forca * .5, de); if (forca >= 14) this.doi(q, forca / q.hpMax * 2.4 + .15, cand[0]?.regiao, de); }
    }
    // qual parte do corpo está no caminho do golpe: a mais perto da linha por onde ele veio (ou do centro, se for explosão)
    passagem(q, m, L) {
      const o = m.ponto, d = m.dir, dl = d ? Math.hypot(d.x, d.y || 0, d.z) : 0, reta = !m.area && dl > .3; L.length = 0;
      for (const k in D.REGIOES) { if (q.regioes[k].perdido || k === 'pescoco' && m.forma !== 'lamina') continue; const S = D.REGIOES[k].segs; let b = null;
        for (let j = 0; j < S.length; j++) { N.osso(q, S[j].a, A_); N.osso(q, S[j].b, B_); for (let i = 0; i <= 8; i++) { const u = .06 + i * .11, x = mix(A_.x, B_.x, u), y = mix(A_.y, B_.y, u), z = mix(A_.z, B_.z, u); let ex = x - o.x, ey = y - o.y, ez = z - o.z; if (reta) { const t = lim((ex * d.x + ey * (d.y || 0) + ez * d.z) / dl, -.8, 1.6) / dl; ex -= d.x * t; ey -= (d.y || 0) * t; ez -= d.z * t; } const e = Math.hypot(ex, ey, ez) - S[j].r; if (!b || e < b.d) b = { regiao: k, seg: j, u, ponto: v3(x, y, z), d: e, r: S[j].r }; } }
        L.push(b); }
    }
    // espada de fogo que atravessa: corta na linha exata da lâmina, com a mesma conta de força contra carne e osso das espadas de aço
    laminaMagica(q, m, c, forca, elem, de) {
      const r = q.regioes[c.regiao], sl = D.REGIOES[c.regiao].segs[c.seg].slot, pr = N.protegido(q, sl), d = m.dir || v3(0, 0, 1), l = Math.hypot(d.x, d.y || 0, d.z) || 1, fio = v3(d.x / l, (d.y || 0) / l, d.z / l); let vel = m.lam; if (!vel) { const h = Math.hypot(fio.x, fio.z) || 1; vel = v3(fio.z / h, .35, -fio.x / h); }
      const h = { ...c, fio, vel, ponta: .7, ponto: v3(c.ponto.x - fio.x * c.r, c.ponto.y - fio.y * c.r, c.ponto.z - fio.z * c.r) }; let f = forca; this.expoe(q, elem, forca * .8, de);
      if (pr) { const p = q.armadura[sl], co = N.conserva(p); p.int = Math.max(0, p.int - f); q.versArm++; f *= .5; if (N.conserva(p) !== co) this.emite('armadura', { f: q, slot: sl, estado: N.conserva(p)[0], quebrou: p.int <= 0, regiao: c.regiao }); }
      r.integ = Math.max(0, r.integ - f * .9); reEstado(q, c.regiao); const vida = forca * (this.selada(q) ? .6 : 1) * (pr ? .6 : 1), fatal = q.hp <= vida * this.k('dano') * (de?.golpeK ?? 1), fd = r.fundo ||= [0, 0]; let prof = f * 1.7 / this.custo(q, c, { corte: 'diagonal' }) + D.CORTE.soma * fd[c.seg];
      const fraco = r.integ <= r.max * .4; if (!fraco && !(fatal && f >= 26)) prof = Math.min(prof, .54); if (q.ia?.tat && !fatal && q.hp > q.hpMax * .4 || q.externo && !fatal) prof = Math.min(prof, .5); fd[c.seg] = Math.max(fd[c.seg], Math.min(prof, .95));
      this.emite('lamina', { f: q, de, ponto: h.ponto, vel, fio, forca: f, protegido: pr });
      if (!pr) { if (c.regiao === 'torso' && prof >= 1 && fatal && f >= 26) { q.stats.recebido += vida; return this.bissecta(q, h, { corte: 'diagonal' }, de); } if (c.regiao !== 'torso' && prof >= 1) this.decepa(q, c.regiao, h, 1, de); else this.talha(q, h, Math.max(prof, .14), de, true); }
      if (q.est === 'morto') return; this.tiraVida(q, m.semVida ? 0 : vida, de, 'magia'); if (q.est === 'morto') return; this.testaMaos(q); if (f >= 8) this.atordoa(q, de, { forte: f >= 30 }, { carga: 0, vel: fio, regiao: c.regiao }); this.perdePostura(q, f * .5, de); this.doi(q, .25 + prof * .6, c.regiao, de);
    }
    // bola e lança furam: buraco redondo no ponto do impacto; a lança rápida sai do outro lado
    perfura(q, c, m, f, elem, de) {
      const d = m.dir || v3(0, 0, 1), l = Math.hypot(d.x, d.y || 0, d.z) || 1, dir = v3(d.x / l, (d.y || 0) / l, d.z / l), lanca = m.forma === 'lanca', raio = lanca ? lim(.018 + f * .0004, .02, .05) : lim(.02 + f * .0008, .026, .08), passa = lanca && f >= 16 || f >= 55;
      const grave = f >= (q.externo ? 26 : 16) && (c.regiao !== 'cabeca'); if (grave) this.sangrar(q, c.regiao, true, elem === 'fogo' ? .45 : .7); this.emite('buraco', { f: q, de, regiao: c.regiao, seg: c.seg, u: c.u, ponto: c.ponto, dir, raio: Math.min(raio, c.r * .8), passa, elem });
    }
    // dor: ferida séria e não fatal tira o lutador da luta por um instante; quase morto, uma vez só, ele larga a arma, ajoelha e implora
    doi(q, g, regiao, de) {
      if (!q.ia || q.externo || q.est === 'morto' || this.letal === 'nenhuma') return; g = Math.min(1, g); const duro = q.ia.tat > 2 ? .45 : q.ia.tat ? .75 : 1, fim = q.hp < q.hpMax * .24 && !q.suplicou && !q.semSuplica && q.ia.tat < 3 && g > .3;
      if (fim) { q.suplicou = 1; q.dor = { t: 0, dur: 7.5, sup: 1, regiao, g }; q.defende = q.segura = false; if (q.armas.mao) this.desarma(q, de, 7.5); this.emite('dor', { f: q, de, sup: 1, g, regiao }); return; }
      if (q.dor || g < .3) return; if (q.rec.dor > 0) { this.emite('dor', { f: q, de, g, regiao, leve: 1 }); return; } q.rec.dor = 5 + 3 * (1 - duro); q.dor = { t: 0, dur: (.8 + 1.5 * g) * duro, regiao, g }; q.defende = false; this.emite('dor', { f: q, de, g, regiao });
    }

    // ---------- cura: interface pronta para o elemento de cura. Vida e corpo são coisas separadas.
    cura(q, o) {
      if (o.vida) q.hp = Math.min(q.hpMax, q.hp + o.vida); if (o.postura) q.postura = Math.min(100, q.postura + o.postura); if (o.estanca) q.sangra = q.sangra.filter(s => o.estanca !== true && s.regiao !== o.estanca); if (o.condicao) q.expo[o.condicao] = 0;
      for (const k of o.regioes === 'todas' ? Object.keys(q.regioes) : o.regioes || []) { const r = q.regioes[k]; if (r.perdido && !o.regenera) continue; if (o.regenera) { r.perdido = r.pendurado = false; r.corte = null; r.fundo = null; r.aberto = 0; } r.integ = Math.min(r.max, r.integ + (o.integ ?? r.max)); if (o.limpa) { r.carvao = r.gelo = r.congelado = 0; } reEstado(q, k); }
      if (o.regenera) { q.versCorpo = (q.versCorpo || 0) + 1; q.partido = null; const E = N.efeitos(q); if (!E.foraD) q.canhota = false; } this.emite('cura', { f: q, o });
    }
    restaura(q, arma) { q.est = 'livre'; q.fase = ''; q.t = 0; q.g = null; q.hp = q.hpMax; q.vigor = q.vigorMax; q.fluxo = 0; q.sangra = []; q.expo = {}; q.fila = null; q.ressonancia = false; q.infusao = null; q.riposte = 0; q.imuneQuebra = q.imuneAtor = 0; for (const k in q.rec) q.rec[k] = 0; this.cura(q, { vida: 999, postura: 100, regioes: 'todas', regenera: true, limpa: true }); q.canhota = false; for (const s in q.armadura) q.armadura[s].int = q.armadura[s].max; q.versArm++; const it = q.armas.mao || q.armas.guardada || q.armas.solta; for (const a of [q.armas.mao, q.armas.guardada, q.armas.solta]) if (a) { a.dur = a.max; a.quebrada = false; } if (q.armas.solta) { if (!q.armas.guardada && !q.armas.mao) q.armas.guardada = it; q.armas.solta = null; } }

    // ---------- E: avanço em zigue-zague
    alvoAvanco(f, dir) {
      const R = this.regras.avanco; let m = null, mv = 1e9; for (const q of [...this.inimigos(f), ...this.mundo.alvosSimples(f, 1)]) { const dx = q.p.x - f.p.x, dz = q.p.z - f.p.z, d = Math.hypot(dx, dz); if (d > R.alc || d < 1.1 || Math.abs(q.p.y - f.p.y) > 2.5) continue; const a = Math.abs(difA(dir, Math.atan2(dx, dz))), fix = f.alvo && f.alvo === q.id; if (a > (fix ? 1 : R.cone)) continue; if (!this.mundo.visada(f.p, q.p)) continue; const v = a * 6 + d * .12 - (fix ? 9 : 0); if (v < mv) { mv = v; m = q; } } return m;
    }
    avanca(f, c, E) {
      const R = this.regras.avanco; if (f.rec.avanco > 0 || !E.avanca || !f.chao) return false; const dir = c.livre ?? c.dir ?? f.yaw, q = this.alvoAvanco(f, c.dir ?? f.yaw) || (f.externo ? { livre: 1, id: 0, p: v3(f.p.x + Math.sin(dir) * R.livre, f.p.y, f.p.z + Math.cos(dir) * R.livre) } : null); if (!q) { this.emite('semAlvo', { f }); return true; } // sem inimigo à frente, serve para se locomover if (!this.gasta(f, R.vigor)) return false;
      this.muda(f, 'avanco'); f.fase = 'aviso'; f.rec.avanco = R.rec; const d = distH(f.p, q.p); f.av = { q: q.id ?? q.chave, simples: !q.regioes, livre: q.livre ? q : null, zig: d > 9 ? 5 : R.zig, o: { x: f.p.x, z: f.p.z }, dir: Math.atan2(q.p.x - f.p.x, q.p.z - f.p.z), d, dur: mix(R.dur[0], R.dur[1], lim(d / R.alc)), foi: 0, s: 0, lado: this.rnd() < .5 ? 1 : -1, preso: 0, traj: [] }; f.yaw = f.av.dir; this.emite('avanco', { f, alvo: q }); return true;
    }
    passoAvanco(f, dt) {
      const R = this.regras.avanco, a = f.av; if (f.fase === 'fim') { if (f.t >= .22) this.muda(f, 'livre'); return; } if (f.fase === 'aviso') { if (f.t < R.aviso) return; f.fase = 'corre'; f.t = 0; }
      const q = a.livre ? a.livre : a.simples ? this.mundo.alvosSimples(f, 1).find(x => x.chave === a.q) : this.L.find(x => x.id === a.q); const fim = (por) => { f.fase = 'fim'; f.t = 0; f.vulto = 0; this.emite('avancoFim', { f, por }); };
      if (!q || q.est === 'morto') return fim('perdeu'); const dx = q.p.x - f.p.x, dz = q.p.z - f.p.z, d = Math.hypot(dx, dz); if (!a.livre && (d > R.perde || !this.mundo.visada(f.p, q.p))) return fim('perdeu');
      if (!a.livre) a.dir += lim(difA(a.dir, Math.atan2(dx, dz)), -R.curva * dt, R.curva * dt); // correção limitada: quem esquiva de lado escapa
      const u = lim(f.t / a.dur), vel = (a.d - R.fim * .8) / a.dur * (u < .15 ? .5 + u / .15 * .5 : u > .85 ? 1 - (u - .85) * 2 : 1) * (a.livre ? 1.16 : 1.11), fase = u * a.zig * Math.PI, amp = R.lateral * a.lado * Math.min(1, a.d / 5) * Math.sin(Math.min(1, u * 1.15) * Math.PI) ** .5, lat = Math.sin(fase) * amp, dl = lat - (a.lat || 0); a.lat = lat; const vi = Math.floor(fase / Math.PI + .5); if (vi !== a.vira) { a.vira = vi; if (vi > 0) this.emite('ziga', { f, n: vi }); }
      const s = Math.sin(a.dir), c = Math.cos(a.dir), mx = s * vel * dt + c * dl, mz = c * vel * dt - s * dl; const x0 = f.p.x, z0 = f.p.z, bat = this.mundo.mover(f, mx, mz), andou = Math.hypot(f.p.x - x0, f.p.z - z0); f.rumo = difA(a.dir, Math.atan2(mx, mz)); f.yaw = a.dir + f.rumo * .55; f.latAv = dl / dt; a.foi += andou; if (a.traj.length < 80) a.traj.push(f.p.x, f.p.y, f.p.z);
      if (bat || andou < Math.hypot(mx, mz) * .4) { a.preso += dt; if (a.preso > .07) return fim('parede'); } else a.preso = 0;
      const frente = Math.abs(difA(a.dir, Math.atan2(dx, dz)));
      if (a.livre) { if (u >= 1 || a.foi > R.livre + 5) fim('chegou'); return; }
      if (d <= R.fim + (N.defArma(f).auto ? .5 : 0) && frente < .9) { f.yaw = Math.atan2(dx, dz); f.avancou = true; f.combo = 1; this.muda(f, 'livre'); f.segura = false; if (!this.golpeia(f, N.defArma(f).avanco)) fim('vigor'); return; }
      if (u >= 1 || a.foi > R.alc + 2.5) return fim('alcance');
    }

    // ---------- impulso carregado: quem está no caminho é atropelado. pot vai de 0 a 1. Velocidade e diferença de nível decidem se a defesa segura
    atropela(f, q, pot, dir) {
      if (q.longe) { this.emite('atropelaLonge', { f, q, pot, dir }); return 'cortou'; }
      if (q.est === 'morto' || /executa|levanta/.test(q.est)) return 'passou'; const dn = this.nivel(f) - this.nivel(q), k = pot + dn * .06, esc = q.escudo?.ativa ? q.escudo : null, guarda = q.est === 'defesa' && this.angulo(q, f.p) < 1.9; if (q.est === 'dash' && q.t <= this.regras.dash.inv[1] && pot < .35) { this.esquivou(q, f); return 'passou'; }
      const pt = v3(q.p.x - dir.x * .3, q.p.y + 1.2, q.p.z - dir.z * .3); q.tAgiu = this.t; f.stats.golpes++;
      if (esc || guarda) { if (k < .25) { if (esc) esc.recebe(20 + 80 * pot, { p: pt, d: dir, elem: 'fisico', grau: 0 }); else { this.perdePostura(q, 25 + 60 * pot, f); this.empurra(q, f, 1.2); this.emite('bloqueio', { f: q, de: f, ponto: pt, forte: true, metal: !!q.armas.mao && !!f.armas.mao }); } return 'parou'; } if (esc) esc.recebe(1e6, { p: pt, d: dir, elem: 'fisico', grau: 0, lamina: 1 }); q.defende = false; q.imuneQuebra = 0; this.quebra(q, f); this.emite('rompeDefesa', { f, q, ponto: pt, pot }); }
      const G = D.GOLPES.kVitoria, d0 = this.danoDe(f, G), m = (.3 + 2.5 * pot) * lim(1 + dn * .05, .6, 1.5), d = { ...d0, fis: d0.fis * m, el: d0.el * m }; f.larga = true; f.g = 'kVitoria'; f.inc = 0; f.limpo = 1; const L = f.armas.mao ? this.caminho(f, G, q, 0) : []; f.larga = false; f.g = null;
      const l0 = this.letalidade; if (pot < .5 && q.hp > q.hpMax * .4) this.letalidade = 'nenhuma'; // carga curta fere e derruba; partir ao meio só com carga boa ou em quem já está mal
      if (L.length) this.fere({ f, q, G, g: 'kVitoria', id: this.nGolpe++, linha: L, ...L[L.length - 1], ponta: .72, carga: 0, limpo: 1, em: this.t, visivel: true, fim: true }, d); else { this.tiraVida(q, d.fis + d.el, f, 'golpe'); this.emite('trombada', { f, q, ponto: pt, pot }); } this.letalidade = l0;
      if (q.est !== 'morto') this.derruba(q, f, 2.5 + 8 * pot); return 'cortou';
    }

    // ---------- Ressonância das Lâminas
    cruza(f, q, L1) {
      if (f.longe || q.longe) return false; const C = this.regras.confronto; if (!q.armas.mao || q.est !== 'ataque' || f.conf || q.conf || f.armas.mao.quebrada || q.armas.mao.quebrada) return false; if (!(q.fase === 'ativo' || q.fase === 'prep' && q.fimG[0] - q.uG < .09)) return false; if (D.GOLPES[q.g].corte === 'contusao') return false;
      if (distH(f.p, q.p) > C.distMax || this.angulo(q, f.p) > C.angulo || this.angulo(f, q.p) > C.angulo) return false; const Gf = D.GOLPES[f.g], Gq = D.GOLPES[q.g]; let m = null;
      for (let i = 0; i < 4; i++) { const u = i * .028, A = i ? N.lamina(f, Gf, N.mapa(Gf.mapa, f.uG + u * f.kA), { a: v3(), b: v3() }) : L1, B = N.lamina(q, Gq, N.mapa(Gq.mapa, q.uG + u * q.kA), { a: v3(), b: v3() }), x = N.distLaminas(A.a, A.b, B.a, B.b); if (!m || x.d < m.d) m = x; if (m.d <= C.tolerancia) break; } // antecipa ~0,08 s: as lâminas se encontram antes de tocar o corpo
      if (m.d > C.tolerancia) return false; if (C.modo !== 'disputa' || f.rec.confronto > 0 || q.rec.confronto > 0) { // rebate simples: aço contra aço, sem disputa
        for (const [x, y] of [[f, q], [q, f]]) { x.ja[y.id] = 1; this.desgasta(x, 'confronto', .5); this.empurra(x, y, .35); this.muda(x, 'aparado'); x.durAt = .24; } this.emite('rebate', { f, q, ponto: m.p }); return true; }
      return this.iniciaConfronto(f, q, m.p);
    }
    // lâminas que se encontram: ou só ricocheteiam, ou viram um debate, com os dois trocando golpes sem parar até um ceder
    debate(a, b, ponto) {
      const C = this.regras.confronto; if (C.modo !== 'debate' || !a.armas.mao || !b.armas.mao) return false; const n = (a.nCh?.id === b.id && this.t - a.nCh.t < 3.5 ? a.nCh.n : 0) + 1; a.nCh = { id: b.id, n, t: this.t }; b.nCh = { id: a.id, n, t: this.t }; if (n < 2 && this.rnd() > C.chance) return false;
      if (!this.iniciaConfronto(a, b, ponto, 1)) return false; const c = this.confrontos[this.confrontos.length - 1]; c.debate = 1; c.tot = 0; c.dur = C.batidas[0]; for (const x of [a, b]) { x.combo = 0; x.tPress = -9; } return true;
    }
    // cada aperto empurra a disputa para o lado do outro; força, vigor e lâmina inteira ajudam pouco, o ritmo decide
    passoDebate(c, a, b, dt) {
      const C = this.regras.confronto; c.tot += dt; const eu = a.externo ? a : b.externo ? b : null; if (eu) { const o = eu === a ? b : a, G = this.contra(eu, o); let p = this.base(eu); for (const x of G) p -= x === o ? this.base(x) : this.pressao(x); c.grupo = G.length; c.forca = lim(c.forca + (eu === a ? 1 : -1) * C.empurra * p * dt, -1, 1); } /* o nível empurra sozinho; os cliques somam por cima; companheiros do rival também */ if (c.t >= c.dur) { c.t = 0; c.n++; c.var = (c.var + 1 + (this.rnd() * 4 | 0)) % 6; c.dur = mix(C.batidas[0], C.batidas[1], lim(c.tot / 1.6)); const m = N.ponto(a, b), pa = this.t - a.tPress < .3, pb = this.t - b.tPress < .3; c.ponto = m; this.desgasta(a, 'confronto', .1); this.desgasta(b, 'confronto', .1); this.emite('troca', { c, a, b, debate: 1, x: { ac: 'pressao', q: pa ? .95 : .5, perdeu: 0 }, y: { ac: 'pressao', q: pb ? .95 : .5, perdeu: 0 }, venc: c.forca > .05 ? a : c.forca < -.05 ? b : null, ponto: m }); }
      if (Math.abs(c.forca) >= 1 || c.tot >= C.dura) { const w = Math.abs(c.forca) < .06 ? null : c.forca > 0 ? a : b; if (!w) return this.fimConfronto(c, 'limite'); const l = w === a ? b : a; this.fimConfronto(c, 'debate', l); this.perdePostura(l, 18, w, 1); this.fluxo(w, 14, l); this.golpeia(w, 'kVitoria', { segue: 1, larga: !!w.externo }); }
    }
    iniciaConfronto(a, b, ponto, deb) {
      if (a.longe || b.longe) return false; const C = this.regras.confronto; if (a.conf || b.conf || a.rec.confronto > 0 || b.rec.confronto > 0 || distH(a.p, b.p) > (deb ? C.distDebate : C.distMax) || a.armas.mao?.quebrada || b.armas.mao?.quebrada) return false; if (Math.min(a.vigor, b.vigor) < C.vigor) return false;
      const c = { id: 'C' + this.nid++ + '-' + Math.round(this.t * 1000), a: a.id, b: b.id, t: 0, n: 0, dur: C.batida, esc: {}, var: (this.rnd() * 6) | 0, forca: 0, ponto: { ...ponto }, ini: this.t }; this.confrontos.push(c);
      for (const [x, y] of [[a, b], [b, a]]) { this.muda(x, 'confronto'); x.conf = c.id; x.riposte = 0; x.fila = null; x.yaw = Math.atan2(y.p.x - x.p.x, y.p.z - x.p.z); x.stats.confrontos++; x.tAgiu = this.t; this.desgasta(x, 'confronto'); }
      this.emite('confronto', { a, b, c, ponto }); return true;
    }
    confrontoDe(f) { return this.confrontos.find(c => c.id === f.conf); }
    escolheConfronto(f, k) {
      const c = this.confrontoDe(f), C = this.regras.confronto; if (!c) return false;
      if (c.debate) { if (k.tipo === 'ataque') { if (this.t - (f.tPress ?? -9) < .065) return true; f.tPress = this.t; const o = this.L.find(x => x.id === (c.a === f.id ? c.b : c.a)), v = lim(Math.sqrt(this.forcaConf(f, 1) / Math.max(.05, this.forcaConf(o, 1))), .8, 1.25); c.forca = lim(c.forca + (c.a === f.id ? 1 : -1) * C.empurra * v, -1, 1); return true; } if (k.tipo === 'dash' && c.tot > .4) { this.fimConfronto(c, 'recuo', f, { x: k.x || 0, z: k.z || 0 }); return true; } return false; }
      const e = c.esc[f.id] || (c.esc[f.id] = { ac: null, n: 0, q: 0 }), acao = { ataque: 'pressao', defesa: 'aparo', finta: 'finta', dash: 'recuo', magia: 'magia' }[k.tipo]; if (!acao) return false;
      if (acao === 'recuo') { e.ac = 'recuo'; e.dir = { x: k.x || 0, z: k.z || 0 }; this.resolveTroca(c); return true; }
      if (acao === 'magia' && !(f.mana >= 8 && N.efeitos(f).conjura)) return false;
      e.n++; if (e.n > 1) return true; const dt = Math.abs(c.t - (k.atraso || 0) - c.dur * C.alvo), dom = 1 + .25 * D.curva(f.dominio); e.ac = acao; e.q = dt <= C.otimo * dom ? 1 : dt <= C.bom * dom ? 1 - (dt - C.otimo * dom) / (C.bom * dom) * .5 : .22; this.emite('escolhe', { f, c, ac: acao, q: e.q }); return true;
    }
    passoConfronto(c, dt) {
      const a = this.L.find(f => f.id === c.a), b = this.L.find(f => f.id === c.b), C = this.regras.confronto; if (!a || !b) return this.fimConfronto(c, 'saida'); if (a.est !== 'confronto' || b.est !== 'confronto') return this.fimConfronto(c, 'interrupcao'); c.t += dt;
      const d = distH(a.p, b.p); if (d > (c.debate ? C.distDebate : C.distMax) + .3) return this.fimConfronto(c, 'distancia'); // aproximação ou afastamento reais e pequenos, com colisão
      const ideal = 1.55, dif = lim(ideal - d, -(c.debate ? 7 : .5) * dt, 1.2 * dt); if (Math.abs(ideal - d) > .06) { const x = (b.p.x - a.p.x) / d, z = (b.p.z - a.p.z) / d; this.mundo.mover(a, -x * dif / 2, -z * dif / 2); this.mundo.mover(b, x * dif / 2, z * dif / 2); }
      a.yaw = Math.atan2(b.p.x - a.p.x, b.p.z - a.p.z); b.yaw = Math.atan2(a.p.x - b.p.x, a.p.z - b.p.z);
      if (c.debate) return this.passoDebate(c, a, b, dt);
      if (c.t >= c.dur * C.alvo + C.bom + Math.min(this.regras.compMax, Math.max(a.latencia, b.latencia) / 2000)) this.resolveTroca(c);
    }
    forcaConf(f, q) { const S = D.escalaDominio(f.dominio), A = N.defArma(f), E = N.efeitos(f), o = f.infusao ? 1.12 : 1; return q * A.resistConfronto * S.estab * E.estab * E.forca * (.55 + .45 * f.vigor / 100) * o * (.8 + .2 * f.armas.mao.dur / f.armas.mao.max); }
    resolveTroca(c) {
      const a = this.L.find(f => f.id === c.a), b = this.L.find(f => f.id === c.b), C = this.regras.confronto, R = this.regras, P = (f) => { const e = c.esc[f.id] || { ac: null, n: 0, q: 0 }; let ac = e.ac, q = e.q * Math.pow(C.afoba, Math.max(0, e.n - 1)); if (!ac) ac = f.defende ? 'firme' : 'nada'; if (ac === 'aparo' && q < .3) ac = 'firme'; return { f, ac, q, F: this.forcaConf(f, Math.max(q, .15)), dir: e.dir }; }, x = P(a), y = P(b); c.n++;
      const perde = (p, v) => { p.f.postura = Math.max(0, p.f.postura - v); p.f.tPostura = R.postura.espera; p.perdeu = v; }, vig = (p, v) => { p.f.vigor = Math.max(0, p.f.vigor - v * N.efeitos(p.f).vigor * D.escalaDominio(p.f.dominio).vigor); p.f.tVigor = R.vigor.espera; };
      if (x.ac === 'recuo' || y.ac === 'recuo') { const r = x.ac === 'recuo' ? x : y, o = r === x ? y : x; if (o.ac === 'pressao' && o.q > .7) perde(r, 14); return this.fimConfronto(c, 'recuo', r.f, r.dir); }
      let fim = null, venc = null; const par = (p, q) => { // p contra q; devolve true se tratou
        if (p.ac === 'pressao') { vig(p, C.vigor); if (q.ac === 'pressao') return false; if (q.ac === 'firme') { perde(q, 11 * lim(p.F / Math.max(.2, this.forcaConf(q.f, .8)), .4, 2)); vig(q, 3); perde(p, 4); } else if (q.ac === 'aparo') { if (q.q >= .55) { fim = 'aparo'; venc = q.f; perde(p, 32); } else perde(q, 28 * p.q + 6); } else if (q.ac === 'finta') { perde(q, 30 * Math.max(.4, p.q)); venc = p.f; } else if (q.ac === 'magia') { perde(q, 10); fim = 'magia'; venc = q.f; perde(p, 18); } else { perde(q, 36 * Math.max(.4, p.q)); venc = p.f; } return true; }
        if (p.ac === 'finta') { vig(p, 4); if (q.ac === 'aparo') { perde(q, 40); fim = 'finta'; venc = p.f; return true; } if (q.ac === 'firme') { vig(q, 5); return true; } if (q.ac === 'pressao') return false; return true; }
        if (p.ac === 'magia') { if (q.ac === 'pressao') return false; fim = 'magia'; venc = p.f; perde(q, 16); return true; } if (p.ac === 'aparo') { if (q.ac === 'pressao' || q.ac === 'finta') return false; perde(p, 6); return true; } return false; };
      if (x.ac === 'pressao' && y.ac === 'pressao') { vig(x, C.vigor); vig(y, C.vigor); const s = x.F - y.F, w = s >= 0 ? x : y, l = w === x ? y : x; perde(l, 13 + 32 * lim(Math.abs(s))); perde(w, 6); if (Math.abs(s) > .06) venc = w.f; c.forca = lim(c.forca + s * .6, -1, 1); } else if (!par(x, y)) par(y, x);
      for (const p of [x, y]) this.desgasta(p.f, 'confronto', .8 + p.q * .4); if (venc) { const l = venc === a ? b : a; this.fluxo(venc, R.fluxo.confronto, l); this.empurra(l, venc, .18); }
      const m = N.ponto(a, b); c.ponto = m; c.var = (c.var + 1 + (this.rnd() * 4 | 0)) % 6; this.emite('troca', { c, a, b, x: { ac: x.ac, q: x.q, perdeu: x.perdeu || 0 }, y: { ac: y.ac, q: y.q, perdeu: y.perdeu || 0 }, venc, ponto: m });
      if (!this.confrontos.includes(c)) return; if (fim) return this.fimConfronto(c, fim, venc === a ? b : a); const z = a.postura <= 0 ? a : b.postura <= 0 ? b : null; if (z) { this.fimConfronto(c, 'postura', z); this.quebra(z, z === a ? b : a); (z === a ? b : a).riposte = R.riposte.janela; return; }
      if (a.vigor <= 1 || b.vigor <= 1) { const w = a.vigor <= b.vigor ? a : b; return this.fimConfronto(c, 'vigor', w); } if (c.n >= C.trocas) return this.fimConfronto(c, 'limite'); c.t = 0; c.esc = {}; c.dur = Math.max(C.batidaMin, C.batida - c.n * .035);
    }
    fimConfronto(c, por, perdedor, dir) {
      if (typeof c === 'string') c = this.confrontos.find(q => q.id === c); const i = this.confrontos.indexOf(c); if (i < 0) return; this.confrontos.splice(i, 1); const C = this.regras.confronto, a = this.L.find(f => f.id === c.a), b = this.L.find(f => f.id === c.b);
      for (const [x, y] of [[a, b], [b, a]]) { if (!x) continue; x.conf = null; x.rec.confronto = c.debate ? C.recDebate : C.rec; if (x.est !== 'confronto') continue; if (y) this.empurra(x, y, C.separa * (x === perdedor ? .7 : .35)); if (x === perdedor && (por === 'aparo' || por === 'finta' || por === 'vigor' || por === 'magia' || por === 'debate')) { this.muda(x, 'aparado'); x.durAt = (por === 'debate' ? .8 : .55) * this.k('controle'); } else { this.muda(x, 'livre'); if (perdedor && (por === 'aparo' || por === 'finta' || por === 'vigor')) x.riposte = this.regras.riposte.janela * (por === 'finta' ? .7 : 1); } }
      if (por === 'recuo' && perdedor) { perdedor.rec.dash = 0; let { x, z } = dir || {}; if (!x && !z) { x = -Math.sin(perdedor.yaw); z = -Math.cos(perdedor.yaw); } this.tenta(perdedor, { tipo: 'dash', x, z }); }
      this.emite('confrontoFim', { c, por, a, b, perdedor });
    }

    // ---------- latência: um golpe sobre quem tem atraso espera um instante curto; resposta emitida antes do impacto ainda vale
    salvaPendente(f, tipo, c) { if (!c.atraso) return false; const i = this.pend.findIndex(p => p.h.q === f); if (i < 0) return false; const p = this.pend[i], quando = this.t - c.atraso; if (quando > p.h.em) return false; this.pend.splice(i, 1); if (tipo === 'dash') { this.esquivou(f, p.h.f); return true; } this.muda(f, 'defesa'); f.tDef = p.h.em - quando; this.acerta(p.h); return true; }
    ameaca(f) { for (const q of this.inimigos(f)) if (q.est === 'ataque' && q.fase !== 'recup' && distH(q.p, f.p) < 3.1 && this.angulo(q, f.p) < 1 && !q.ja[f.id]) { const falta = (q.fimG[0] - q.uG) / q.kP; if (falta < this.regras.dash.perfeita) return { q: q.id, idG: q.idG }; } return null; }

    // ---------- relógio
    passo(dt) { const n = Math.max(1, Math.ceil(dt * 120 - 1e-6)); for (let i = 0; i < n; i++) this.tique(dt / n); }
    tique(dt) {
      this.t += dt; for (const f of this.L) if (f.rede?.length) for (let i = 0; i < f.rede.length;) { if (f.rede[i].em <= this.t) this.comando(f, f.rede.splice(i, 1)[0].c); else i++; }
      for (const c of [...this.confrontos]) this.passoConfronto(c, dt); for (const f of [...this.L]) this.passoLutador(f, dt); this.separa();
      for (let i = 0; i < this.pend.length;) { if (this.pend[i].ate <= this.t) this.acerta(this.pend.splice(i, 1)[0].h); else i++; }
    }
    passoLutador(f, dt) {
      if (f.longe) { f.longe.passo?.(dt); if (f.est === 'executa' && f.exe) this.passoExecuta(f); return; } const R = this.regras; if (f.est === 'morto') { f.t += dt; return; } const E = N.efeitos(f); if (!['ataque'].includes(f.est)) f.t += dt; f.tDef += dt; for (const k in f.rec) f.rec[k] = Math.max(0, f.rec[k] - dt); f.riposte = Math.max(0, f.riposte - dt); f.imuneQuebra = Math.max(0, f.imuneQuebra - dt); f.imuneAtor = Math.max(0, f.imuneAtor - dt); if (f.tSeq > 0 && (f.tSeq -= dt) <= 0) f.seqAtor = 0; if (f.dor && f.est === 'livre' && (f.dor.t += dt) >= f.dor.dur) { const s = f.dor.sup; f.dor = null; if (s) { f.rec.dor = 9; this.emite('dorFim', { f }); } }
      if ((f.tVigor -= dt) <= 0) f.vigor = Math.min(f.vigorMax, f.vigor + R.vigor.volta * dt * (f.est === 'defesa' ? .3 : 1) * (f.sangra.some(s => s.grave) ? .5 : 1)); if ((f.tPostura -= dt) <= 0 && f.est !== 'quebra' && f.est !== 'confronto') f.postura = Math.min(100, f.postura + R.postura.volta * dt);
      if (this.t - f.tLuta > R.fluxo.espera && !f.ressonancia) f.fluxo = Math.max(0, f.fluxo - R.fluxo.cai * dt);
      if (f.infusao) { f.mana -= R.infusao[f.infusao].mana * D.escalaDominio(f.dominio).infusao * dt; if (f.mana <= 0) { f.mana = 0; f.infusao = null; this.emite('infusao', { f, on: false }); } } if (f.ressonancia && (f.fluxo -= R.ressonancia.gasta * dt) <= 0) { f.fluxo = 0; f.ressonancia = false; this.emite('ressonancia', { f, on: false }); }
      // sangramento, exposição elemental e recuperação
      let tx = 0; for (const s of [...f.sangra]) { tx += s.taxa; if ((s.resta -= dt) <= 0) f.sangra.splice(f.sangra.indexOf(s), 1); } if (tx) { f.hp -= Math.min(R.sangra.teto, tx) * dt; f.tFerido = this.t; if (f.hp <= 0) return this.mata(f, 'hemorragia', null); }
      for (const e in f.expo) if (f.expo[e] > 0) { f.expo[e] = Math.max(0, f.expo[e] - 9 * dt); if (e === 'fogo' && f.expo[e] > 12) { f.hp -= D.MAGIA.queima * (this.selada(f) ? .3 : 1) * dt; f.tFerido = this.t; if (f.hp <= 0) return this.mata(f, 'queimado', f.expoDe); } }
      for (const k in f.regioes) { const r = f.regioes[k]; if (r.congelado > 0 && (r.congelado -= dt) <= 0) { r.congelado = 0; r.gelo = 0; this.emite('degela', { f, regiao: k }); } if (!r.perdido && !r.pendurado && r.integ > 0 && r.integ < r.max && this.t - (f.tFeridaReg ?? -99) > R.corpo.voltaEspera) { r.integ = Math.min(r.max, r.integ + R.corpo.volta * dt); r.recupera = 1; const a = r.estado; reEstado(f, k); if (a !== r.estado) f.mudouEst = this.t; } else r.recupera = 0; }
      if (f.armas.solta && f.armas.tSolta < 1e8 && (f.armas.tSolta -= dt) <= 0) this.pegaArma(f);
      if (f.emp) { const u = Math.min(dt, f.emp.t); const D0 = f.emp.dur || .14, bt = this.mundo.mover(f, f.emp.x * u / D0, f.emp.z * u / D0); if (bt && D0 > .2 && !f.emp.bt) { f.emp.bt = 1; this.emite('parede', { f }); } if ((f.emp.t -= dt) <= 0) f.emp = null; }
      switch (f.est) {
        case 'ataque': { const n = Math.max(1, Math.ceil(dt * Math.max(f.kP, f.kA) / .0095)), id = f.idG; for (let i = 0; i < n && f.est === 'ataque' && f.idG === id; i++) this.passoAtaque(f, dt / n); break; } // golpe rápido anda em fatias finas: nenhum corte é pulado
        case 'carga': f.tCarga += dt; if (!f.segura || f.tCarga > R.cargaMax + .5) this.soltaCarga(f); else if ((f.vigor -= 5 * dt) <= 0) this.soltaCarga(f); break;
        case 'defesa': f.vigor -= R.defesa.manter * dt; f.tVigor = Math.max(f.tVigor, .1); if (f.vigor <= 0) { f.vigor = 0; f.defende = false; this.quebra(f, null); } else if (!f.defende) this.muda(f, 'livre'); break;
        case 'dash': { const G = R.dash; if (f.fase === 'recup') { if (f.t >= G.recup) this.muda(f, 'livre'); break; } const u = lim(f.t / G.dur), e = 1 - (1 - u) * (1 - u), d = e * f.distDash - f.feito; f.feito = e * f.distDash; if (d > 0) f.bateu = this.mundo.mover(f, f.dir.x * d, f.dir.z * d); if (u >= 1) { if (f.esq) { const q = this.L.find(x => x.id === f.esq.q); if (q && q.idG === f.esq.idG && !q.ja[f.id]) this.esquivou(f, q); f.esq = null; } f.fase = 'recup'; f.t = 0; } break; }
        case 'avanco': this.passoAvanco(f, dt); break;
        case 'executa': this.passoExecuta(f); break; case 'executado': if (f.t > 2.4 || !this.L.some(x => x.est === 'executa' && x.exe?.q === f.id)) this.muda(f, 'livre'); break;
        case 'voa': { const Q = R.queda; let chegou; if (f.externo) chegou = f.t > .22 && f.chao || f.t > 4; else { f.alt += f.vAlt * dt; f.vAlt -= Q.g * (Math.abs(f.vAlt) < 2.2 ? .55 : 1) * dt; chegou = f.alt <= 0 && f.vAlt < 0; } if (chegou) { f.alt = 0; f.vAlt = 0; f.presas = 0; this.muda(f, 'caido'); this.emite('tomba', { f }); } break; }
        case 'caido': if (f.t >= R.queda.chao) this.muda(f, 'levanta'); break; case 'levanta': if (f.t >= R.queda.levanta) { this.muda(f, 'livre'); f.imuneAtor = .2; f.folga = this.t + .7; } break;
        case 'atordoado': case 'quebra': case 'aparado': if (f.presaA && f.est === 'aparado' && !f.presaA.saiu && f.t > f.durAt * .74) { f.presaA.saiu = 1; this.empurra(f, { p: f.presaA.ponto }, .5); this.emite('arranca', { f, ponto: f.presaA.ponto }); } if (f.alt > 0) f.alt = Math.max(0, f.alt - 9 * dt); if (f.t >= f.durAt) { if (f.est === 'quebra') f.postura = R.quebra.volta; f.choque = 0; this.muda(f, 'livre'); } break;
        case 'estanca': f.vigor = Math.max(0, f.vigor - R.sangra.vigor / f.durEst * dt); if (f.t >= f.durEst) { const quente = f.infusao === 'fogo'; f.sangra = f.sangra.filter(s => !s.grave); if (quente) f.hp = Math.max(1, f.hp - 5); this.emite('estancou', { f, quente }); this.muda(f, 'livre'); } break;
        case 'saca': if (f.sac.suja && !f.sac.foi && f.t >= f.sac.sacode) { f.sac.foi = true; if (f.armas.mao) { this.emite('sacode', { f, item: f.armas.mao, k: f.armas.mao.sg }); f.armas.mao.sg = 0; } } if (!f.trocou && f.t >= f.sac.troca) { f.trocou = true; const g = f.armas; if (f.pedido === 'guarda') { g.guardada = g.mao; g.mao = null; f.estilo = 'punhos'; } else { g.mao = g.guardada; g.guardada = null; f.estilo = 'espada'; f.canhota = E.foraD; } f.combo = 0; this.emite('trocaArma', { f }); } if (f.trocou && !f.fase && f.t >= f.sac.solta) f.fase = 'fim'; if (f.t >= f.sac.fim) this.muda(f, 'livre'); break;
        case 'magia': if (!f.magiaExterna && f.t >= f.durMagia) this.muda(f, 'livre'); break;
      }
      if (f.est === 'livre' && this.t - (f.tPreso || 0) > .8) f.presas = 0;
      if (f.segura && !f.reteve && !f.fila && N.defArma(f).auto && (f.est === 'livre' && f.t > .02 || this.faseDe(f) === 'ataque:recup' && f.uG >= f.tEnc) && !D.GOLPES[f.g]?.tec && f.chao) this.tenta(f, { tipo: 'ataque', pulo: f.pulo });
      if (f.est === 'livre' && f.defende && !f.fila) { this.tenta(f, { tipo: 'defesa' }); f.tDef = 9; }
      if (f.fila) { if (f.fila.ate < this.t) f.fila = null; else { const c = f.fila; f.fila = null; if (!this.tenta(f, c)) { if (f.est !== 'confronto') f.fila = c; } else if (c.tipo === 'ataque' && !f.segura) f.reteve = true; } }
      // giro do corpo e locomoção de quem é movido pelo núcleo
      if (f.yawAlvo !== null && !f.externo) { const g = f.est === 'livre' || f.est === 'defesa' ? 9 : f.est === 'carga' ? 5 : f.est === 'ataque' && f.fase === 'prep' ? 4 : 0; if (g) f.yaw += lim(difA(f.yaw, f.yawAlvo), -g * dt, g * dt); }
      if (!f.externo) { const k = { livre: 1, defesa: .42, carga: .32, magia: .3, estanca: 0 }[f.est] ?? 0, v = (f.desejo.corre && E.corre && f.est === 'livre' ? 5.6 : 2.5) * E.vel * k * (f.lento ?? 1), l = Math.hypot(f.desejo.x, f.desejo.z), s = l > 1 ? 1 / l : 1, q = 1 - Math.exp(-10 * dt); f.vx += (f.desejo.x * s * v - f.vx) * q; f.vz += (f.desejo.z * s * v - f.vz) * q; if (Math.hypot(f.vx, f.vz) > .02) this.mundo.mover(f, f.vx * dt, f.vz * dt); }
    }
    saca(f, arma) { const g = f.armas, E = N.efeitos(f); if (g.mao) { f.pedido = 'guarda'; if (g.guardada) return false; } else { if (!g.guardada || (E.foraD && E.foraE)) return false; f.pedido = 'saca'; } f.sac = this.tempoSaca(f, g.mao || g.guardada); this.muda(f, 'saca'); f.trocou = false; this.emite('saca', { f, guarda: f.pedido === 'guarda', suja: f.sac.suja, troca: f.sac.troca }); return true; }
    // sacar: mão no cabo, lâmina corre para fora, volta à guarda. Guardar: com sangue na lâmina, sacode antes; depois a ponta acha a boca da bainha e entra
    tempoSaca(f, it) { const lado = D.ARMAS[it.id].modelo !== 'montante' && !f.canhota; if (!lado) return { suja: false, troca: .22, solta: .34, fim: .42, curto: true }; if (f.pedido === 'saca') return { suja: false, troca: .20, solta: .46, fim: .74 }; const suja = (it.sg || 0) > .06, s = suja ? .78 : 0; return { suja, s, sacode: .34, troca: s + .86, solta: s + .96, fim: s + 1.14 }; }
    separa() { const L = this.L; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; if (a.est === 'morto' || b.est === 'morto' || Math.abs(a.p.y - b.p.y) > 1.8 || D.GOLPES[a.g]?.passa || D.GOLPES[b.g]?.passa) continue; const dx = b.p.x - a.p.x, dz = b.p.z - a.p.z, d = Math.hypot(dx, dz), m = .7; if (d < m && d > 1e-4) { const e = (m - d) / 2; if (!a.longe) this.mundo.mover(a, -dx / d * e, -dz / d * e); if (!b.longe) this.mundo.mover(b, dx / d * e, dz / d * e); } } }

    // ---------- rede: retrato autoritativo serializável
    retrato() { const L = this.L.map(f => { const { ossos, corpo, ctl, ia, rede, ...r } = f; return JSON.parse(JSON.stringify(r)); }); return { t: this.t, L, confrontos: JSON.parse(JSON.stringify(this.confrontos)) }; }
    aplicaRetrato(s) { this.t = s.t; this.confrontos = JSON.parse(JSON.stringify(s.confrontos)); for (const r of s.L) { let f = this.L.find(q => q.id === r.id); if (!f) { f = N.novoLutador({ id: r.id }); this.L.push(f); } const p = f.p; Object.assign(f, JSON.parse(JSON.stringify(r))); Object.assign(p, r.p); f.p = p; } }
  };
  const R_ = (a) => a.regras;
  N.ponto = (a, b) => v3((a.p.x + b.p.x) / 2, (a.p.y + b.p.y) / 2 + 1.28, (a.p.z + b.p.z) / 2);
  // valida um comando vindo da rede antes de aceitar
  N.valida = (c) => !!c && typeof c.tipo === 'string' && ['ataque', 'ataqueFim', 'defesa', 'defesaFim', 'dash', 'avanco', 'finta', 'saca', 'infusao', 'ressonancia', 'estanca', 'estancaFim', 'magia', 'tecnica'].includes(c.tipo) && [c.x, c.z, c.dir].every(v => v === undefined || Number.isFinite(v));
  if (typeof module !== 'undefined') module.exports = N;
})(typeof window !== 'undefined' ? window : globalThis);
