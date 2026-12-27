// ELDÁRIA · combate marcial · CAMADA DE REDE (independente de transporte)
// Servidor autoritativo + cliente com previsão, reconciliação e interpolação. O jogo atual é de um jogador:
// aqui está a arquitetura pronta e testada com um canal simulado; falta apenas ligar um transporte (WebSocket/WebRTC).
(function (raiz) {
  const N = typeof module !== 'undefined' ? require('./nucleo.js') : raiz.MARCIAL_NUCLEO;
  const R = raiz.MARCIAL_REDE = {}, DT = 1 / 60;
  // canal com atraso, variação e perda. Mensagens viram texto: nada de referência compartilhada.
  R.Canal = class { constructor(ms = 0, o = {}) { this.ms = ms; this.var = o.variacao || 0; this.perda = o.perda || 0; this.rnd = N.semente(o.semente || 5); this.f = []; this.bytes = 0; this.ult = 0; } envia(t, m, garantido = true) { if (!garantido && this.rnd() < this.perda) return; const s = JSON.stringify(m); this.bytes += s.length; let em = t + (this.ms + this.rnd() * this.var) / 1000; if (garantido) this.ult = em = Math.max(em, this.ult); this.f.push({ em, s }); } recebe(t) { const r = []; this.f = this.f.filter(x => x.em > t + 1e-9 || (r.push(x), false)); return r.sort((a, b) => a.em - b.em).map(x => JSON.parse(x.s)); } };
  const move = (f, e) => { const l = Math.hypot(e.x, e.z) || 1, k = l > 1 ? 1 / l : 1; f.desejo.x = e.x * k; f.desejo.z = e.z * k; f.desejo.corre = !!e.corre; f.yawAlvo = e.yaw; };
  R.Servidor = class {
    constructor(arena, o = {}) { this.ar = arena; this.cl = new Map(); this.t = 0; this.cada = o.retratoCada || 3; this.n = 0; this.recusados = 0; this.maxAcoes = 14; }
    liga(id, f, sobe, desce) { this.cl.set(id, { f, sobe, desce, fila: [], ack: 0, acoes: 0, seg: 0 }); }
    passo() {
      this.t += DT; this.n++;
      for (const c of this.cl.values()) {
        for (const e of c.sobe.recebe(this.t)) { if (!e || !Number.isFinite(e.seq) || ![e.x, e.z, e.yaw].every(Number.isFinite) || e.seq <= (c.ultSeq || 0)) { this.recusados++; continue; } c.ultSeq = e.seq; c.fila.push(e); } // valida formato, ordem e repetição
        c.seg += DT; if (c.seg >= 1) { c.seg = 0; c.acoes = 0; } if (c.fila.length > 30) { this.recusados += c.fila.length - 30; c.fila.splice(0, c.fila.length - 30); }
        const e = c.fila.shift(); if (e) { move(c.f, e); for (const a of (Array.isArray(e.c) ? e.c : []).slice(0, 4)) { if (!N.valida(a) || c.acoes++ > this.maxAcoes) { this.recusados++; continue; } delete a.jaVeio; delete a.atraso; delete a.solto; delete a.carga; this.ar.comando(c.f, a); } c.ack = e.seq; } // posição, dano e recursos nunca vêm do cliente
      }
      this.ar.passo(DT); const ev = this.ar.drena().map(x => { const o = {}; for (const k in x) o[k] = x[k] && x[k].regioes ? { id: x[k].id } : x[k]; return o; }); this.evs = (this.evs || []).concat(ev);
      if (this.n % this.cada === 0) { const r = this.ar.retrato(); for (const c of this.cl.values()) c.desce.envia(this.t, { ack: c.ack, r, ev: this.evs }); this.evs = []; }
    }
  };
  R.Cliente = class {
    constructor(arena, id, sobe, desce) { this.ar = arena; this.id = id; this.sobe = sobe; this.desce = desce; this.t = 0; this.seq = 0; this.hist = []; this.pend = []; this.buf = []; this.erroMax = 0; this.erros = []; this.eventos = []; this.atrasoInterp = .1; }
    eu() { return this.ar.L.find(f => f.id === this.id); }
    pede(c) { this.pend.push(c); }
    passo(mov) {
      this.t += DT; let ult = null; for (const m of this.desce.recebe(this.t)) { ult = m; this.buf.push({ t: m.r.t, L: m.r.L.map(f => ({ id: f.id, p: f.p, yaw: f.yaw })) }); this.eventos.push(...m.ev); } if (this.buf.length > 20) this.buf.splice(0, this.buf.length - 20);
      if (ult) { const antes = { ...this.eu().p }; this.ar.aplicaRetrato(ult.r); this.hist = this.hist.filter(h => h.seq > ult.ack); for (const h of this.hist) this.simula(h); const d = N.distH(antes, this.eu().p); this.erros.push(d); this.erroMax = Math.max(this.erroMax, d); }
      const e = { seq: ++this.seq, x: mov.x || 0, z: mov.z || 0, corre: !!mov.corre, yaw: mov.yaw ?? this.eu().yaw, c: this.pend }; this.pend = []; this.sobe.envia(this.t, e); this.hist.push(e); this.simula(e);
    }
    simula(e) { const f = this.eu(); move(f, e); for (const a of e.c) this.ar.comando(f, { ...a }); this.ar.passo(DT); this.ar.drena(); }
    // posição suavizada dos outros para desenhar, atrasada de propósito
    interpola(id, agora) { const t = agora - this.atrasoInterp, b = this.buf; for (let i = b.length - 1; i > 0; i--) if (b[i - 1].t <= t && b[i].t >= t) { const u = (t - b[i - 1].t) / (b[i].t - b[i - 1].t || 1), x = b[i - 1].L.find(f => f.id === id), y = b[i].L.find(f => f.id === id); if (x && y) return { x: x.p.x + (y.p.x - x.p.x) * u, y: x.p.y + (y.p.y - x.p.y) * u, z: x.p.z + (y.p.z - x.p.z) * u, yaw: x.yaw + N.difA(x.yaw, y.yaw) * u }; } return null; }
  };
  if (typeof module !== 'undefined') module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
