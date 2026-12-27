// ELDÁRIA · combate marcial · EXECUÇÃO: câmera lenta, aproximação e a lâmina atravessando o corpo. Só muda o ritmo da luta e a câmera; quem decide o golpe é o núcleo
(function () {
  const M = window.MAR, N = MARCIAL_NUCLEO, lim = N.lim, rn = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), X = M.cine = { k: null };
  let o, T, TF, v0, v1; const suave = (x) => { x = lim(x); return x * x * (3 - 2 * x); };
  const CORTE = 1.7, OLHA = 2.3; // segundos de verdade: a lâmina dentro do corpo, e o depois
  X.ini = (x) => { o = x; T = MOTOR.THREE; TF = MARCIAL_DADOS.REGRAS?.executa?.vira || .72; v0 = new T.Vector3(); v1 = new T.Vector3(); };
  const cheia = () => M.gore.modo === 'explicita';
  X.comeca = (a, q) => { X.k = { a, q, t: 0, n: 0, d: 0, plano: -1, lado: 1, fov: 60, yaw: a.yaw, pos: new T.Vector3(), olha: new T.Vector3(), alvo: new T.Vector3(q.p.x, q.p.y + 1.3, q.p.z) }; document.body.classList.add('execm'); };
  X.fim = () => { if (!X.k) return; X.k = null; document.body.classList.remove('execm'); };
  X.pula = () => { if (X.k && X.k.t > .5) X.k.pula = 1; };
  // golpe do núcleo: 1 estocada, 2 a lâmina entra, 3 sai do outro lado
  X.marca = (e) => { const k = X.k; if (!k || k.a !== e.f) return; k.n = e.n; k.d = 0; if (e.n > 1) { k.e = e; k.alvo.set(e.ponto.x, e.ponto.y, e.ponto.z); } };
  // ritmo da luta [corpos e golpes, sangue e pedaços]
  X.tempo = (dt) => {
    const k = X.k; if (!k) return null; k.t += dt; k.d += dt; const a = k.a, u = a.t - TF, W = a.exe?.w;
    if (a.est !== 'executa' && (k.n < 3 || k.d > OLHA) || k.t > 12 || !a.exe) { X.fim(); return null; }
    let A = 1, S = 1; if (k.pula) { A = 1.3; if (k.n >= 3) { X.fim(); return null; } } else if (a.est === 'executa') {
      if (k.n === 0) { const p = lim((a.t - .24) / .08); A = 1 - .86 * p; } else if (k.n === 1 && u < 0) { A = k.d < .75 ? .06 : .8; S = k.d < .75 ? .2 : .8; }
      else if (k.n === 1) { const p = W ? lim((u - W[0] + .05) / .05) : 0; A = 1 - .9 * p; S = 1 - .6 * p; if (p >= 1) A = .06; }
      else if (k.n === 2) { A = W ? (W[1] - W[0]) / CORTE : .02; S = .13; }
      else { const p = suave((k.d - OLHA * .7) / (OLHA * .3)); A = .05 + .95 * p; S = .1 + .9 * p; }
    } else { const p = suave((k.d - OLHA * .7) / (OLHA * .3)); A = 1; S = .1 + .9 * p; }
    if (!cheia() && !k.pula) { A = Math.max(A, .4); S = Math.max(S, .4); if (k.n === 2) A = .12; } return X.r = { A: dt * A, S: dt * S };
  };
  // sangue, lasca de osso e miolo saindo pelo caminho do fio enquanto ele atravessa
  X.passo = (dt) => {
    const k = X.k; if (!k || k.n !== 2 || !k.e || M.gore.modo === 'desligada') return; const e = k.e, W = k.a.exe?.w; if (!W) return; const p = lim((k.a.t - TF - W[0]) / (W[1] - W[0])), r = e.jeito === 'cranio' ? .085 : e.jeito === 'pescoco' ? .06 : .15, G = M.gore;
    k.ac = (k.ac || 0) + dt * 105; const n = k.ac | 0; k.ac -= n; v0.set(e.ponto.x, e.ponto.y, e.ponto.z); if (e.jeito === 'vertical') v0.y += .42 - .75 * p; else v0.addScaledVector(v1.set(e.vel.x, e.vel.y, e.vel.z), (p * 2 - 1) * r); if (n) G.leque(v0, e.fio, e.vel, n, 2.1 + 1.6 * p, .011);
    if (cheia() && e.jeito === 'cranio' && Math.random() < dt * 16) G.nacos.solta(v0, { x: e.vel.x * rn(.6, 2.4) + rn(-.6, .6), y: rn(.6, 2), z: e.vel.z * rn(.6, 2.4) + rn(-.6, .6) }, rn(.004, .011), Math.random() < .5 ? 'osso' : p > .35 ? 'miolo' : 'carne');
  };
  // planos: [frente a partir do alvo, lado, altura sobre o ponto, altura olhada, abertura]
  const PL = {
    olhar: [-1.05, .5, .12, .08, 44], fura: [-.35, -1.75, .2, .06, 44], arma: [1.7, 1.15, -.35, .1, 50],
    cranio: [-.66, .52, .2, .015, 34], pescoco: [-.7, .6, .1, 0, 36], vertical: [-1.2, -1.05, .28, -.08, 46], meio: [-1.0, 1.0, .3, -.03, 44],
    solto_cranio: [-.5, .5, .42, .02, 38], solto_pescoco: [-.75, .75, .36, .05, 44], solto_vertical: [-1.75, -.9, .4, -.2, 50], solto_meio: [-1.3, 1.25, .5, -.1, 50], longe: [-1.6, 2.6, .3, -.5, 52]
  };
  X.camera = (dt, cam) => {
    const k = X.k; if (!k || k.pula) return; const a = k.a, u = a.t - TF, tipo = a.exe?.tipo || 'cranio', W = a.exe?.w, s = Math.sin(k.yaw), c = Math.cos(k.yaw);
    let nome = 'olhar'; if (k.n === 0 && a.t > .2 || k.n === 1 && u < -.1) nome = 'fura'; else if (k.n === 1) nome = W && u > W[0] - .055 ? tipo : 'arma'; else if (k.n === 2) nome = tipo; else if (k.n === 3) nome = k.d > OLHA * .72 ? 'longe' : 'solto_' + tipo; if (!cheia() && /cranio|pescoco|vertical|meio/.test(nome)) nome = 'longe';
    const pl = PL[nome], corte = nome !== k.nome && !/^solto|longe/.test(nome); k.nome = nome; // depois do corte a câmera desliza em vez de saltar
    if (k.n < 2) { N.osso(k.q, nome === tipo && tipo !== 'meio' && tipo !== 'vertical' ? 'Head' : 'spine_03', v0); if (nome === tipo && tipo === 'cranio') v0.y += .1; k.alvo.lerp(v0, corte ? 1 : 1 - Math.exp(-8 * dt)); }
    const B = k.alvo, por = (L) => v1.set(B.x + s * pl[0] + c * pl[1] * L, B.y + pl[2], B.z + c * pl[0] - s * pl[1] * L); const ve = (p) => o.mundo.visada({ x: B.x, y: a.p.y, z: B.z }, { x: p.x, y: a.p.y, z: p.z });
    let p = por(k.lado); if (corte && !ve(p)) { p = por(-k.lado); if (ve(p)) k.lado = -k.lado; else p = por(k.lado); } if (!ve(p)) p.lerp(B, .45);
    const h = o.PH.chao(p.x, p.z, p.y + .3) + .14; if (p.y < h) p.y = h; v0.set(B.x, B.y + pl[3], B.z); if (corte) { k.pos.copy(p); k.olha.copy(v0); k.fov = pl[4] + 5; } else { const q = 1 - Math.exp(-(k.n >= 3 ? 1.9 : 5) * dt); k.pos.lerp(p, q); k.olha.lerp(v0, q); } k.fov += (pl[4] - k.fov) * (1 - Math.exp(-1.6 * dt));
    cam.position.copy(k.pos); cam.lookAt(k.olha); const f0 = cam.fov; cam.fov = k.fov * (cam.aspect < 1 ? 1.3 : 1); cam.updateProjectionMatrix(); cam.fov = f0; M.chama.sujo = 1; cam.updateMatrixWorld();
  };
})();
