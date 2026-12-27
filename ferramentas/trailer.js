// filma as tomadas do trailer dentro do jogo, com passo de tempo fixo e registro dos sons.
// uso: REINO=1 LARG=1280 node ferramentas/trailer.js pastaSaida [--previa] [ids...]      tomadas em trailer_cenas.js
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), CENAS = require('./trailer_cenas.js');
(async () => {
  const [sai, ...r] = process.argv.slice(2), previa = r.includes('--previa'), ids = r.filter(x => x[0] !== '-'), L = ids.length ? ids.map(i => CENAS.find(c => c.id === i)) : CENAS; fs.mkdirSync(sai, { recursive: true });
  const larg = previa ? 400 : +(process.env.LARG || 1280), alt = Math.round(larg * 544 / 1280);
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--use-gl=angle', '--use-angle=swiftshader'] }), p = await b.newPage({ viewport: { width: larg, height: alt } }), er = []; p.on('pageerror', e => er.push(String(e.stack || e).slice(0, 400)));
  await p.goto('file://' + path.resolve(__dirname, '../Eldaria/index.html')); await p.waitForFunction(() => document.getElementById('load')?.classList.contains('ok'), null, { timeout: 200000 });
  await p.addScriptTag({ content: 'window.CENAS={' + CENAS.map(c => JSON.stringify(c.id) + ':{id:' + JSON.stringify(c.id) + ',dt:' + (c.dt || 1) + ',n:' + c.n + ',pre:' + c.pre + ',tick:' + (c.tick || '()=>{}') + ',cam:' + (c.cam || 'null') + '}').join(',') + '}' });
  await p.evaluate(({ previa, casa }) => {
    const j = jogo, G = j.G, P = j.P, TH = MOTOR.THREE; G.teste = true; j.Q.auto = false; j.ir(); G.travar = () => {}; document.getElementById('load')?.remove(); MONSTROS.cfg.max = 0; j.setQ(previa ? 0 : 3); j.Q.auto = false; j.Q.px = j.Q.esc = 1; if (!previa) j.Q.sh = 2048; dispatchEvent(new Event('resize')); G.comecou = true; MAR.cfg.inimigos = 'nao';
    const st = document.createElement('style'); st.textContent = 'body>div,body>section,body>aside,#hud{visibility:hidden!important}body>div *{visibility:hidden!important}'; document.head.append(st);
    if (ELDORIA) { ELDORIA.BOSS.length = 0; for (const k in ELDORIA.EV) ELDORIA.EV[k] = () => 0; }
    const T = window.T = { S: [], f: 0, j, P, M: null, tr: 0, H: (x, z) => j.T.hAt(x, z), tel(k, d = 1) { MAR.entrada(k, d); }, toque(k) { MAR.entrada(k, 1); MAR.entrada(k, 0); }, tecla(k, v) { j.X.teclas[k] = v; },
      anda(n, d = 1 / 60) { for (let i = 0; i < n; i++) j.passo(d); },
      // põe o herói num lugar, limpo e com vida
      lugar(x, z, yaw, hora = 11, o = {}) { MAR.limpa(); MONSTROS.limpa(); j.PO.cancela(); MAR.S.morto = 0; MAR.restauraEu(); MAR.S.alvo = 0; MAR.f.alvo = null; for (const k in j.X.teclas) j.X.teclas[k] = 0; G.hour = hora; G.wr = o.nuvem || 0; G.rain = o.chuva || 0; G.wt = 999; j.J.teleporte(x, z, o.y); P.cy = P.yaw = yaw; P.cp = 0; P.mp = 1500; MAR.f.hp = 100; MAR.f.vigor = 100; if (o.voo) { P.est = 'voo'; P.gr = false; } for (const k in MAR.f.rec) MAR.f.rec[k] = 0; j.PO.M.rec.fill(0); j.PO.M.recup = 0; this.cura = 1; this.anda(o.n || 40); if (o.espada !== 0 && !MAR.f.armas.mao) { this.toque('Backslash'); this.anda(50); } if (o.espada === 0 && MAR.f.armas.mao) { this.toque('Backslash'); this.anda(50); } P.cy = P.yaw = yaw; },
      dir(d, l = 0, y = P.cy) { const s = Math.sin(y), c = Math.cos(y); return [P.x + s * d + c * l, P.z + c * d - s * l]; },
      fera(id, d, l = 0, o = {}) { const [x, z] = this.dir(d, l), m = MONSTROS.nasce(id, x, z, { nv: 1, evento: 1, yaw: P.cy + Math.PI, ...o }); if (m && m.p) m.p.y = this.H(x, z); return m; },
      homem(d, l = 0, o = {}) { const [x, z] = this.dir(d, l), n = MAR.npc({ modo: 'passivo', x, z, yaw: P.cy + Math.PI, ...o }); n.f.hp = n.f.hpMax = o.hp || 9000; return n; },
      magia(id, k = 'KeyZ') { const i = j.PO.PODER.findIndex(p => p.id === id), M = j.PO.M; M.eq[0] = i; M.rec.fill(0); M.recup = 0; P.mp = 1500; MAR.entrada(k, 1); }, solta(k = 'KeyZ') { if (!MAR.entrada(k, 0)) j.PO.soltaEspaco?.(0); },
      mira(q) { MAR.S.alvo = q.id; MAR.f.alvo = q.id; }, olha(q) { P.cy = Math.atan2(q.x - P.x, q.z - P.z); },
      // câmera em volta de um ponto: ângulo relativo ao rumo dado
      volta(q, ang, d, al, oy = 1, fov = 45, rol = 0) { return { p: [q.x + Math.sin(ang) * d, q.y + al, q.z + Math.cos(ang) * d], a: [q.x, q.y + oy, q.z], fov, rol }; } };
    const u = j.A.toca; for (const k of ['toca']) { const u = j.A[k]; j.A[k] = function (id, o = {}) { const q = o.pos; T.S.push([T.f, id, +(o.v ?? 1).toFixed(2), +(o.r ?? 1).toFixed(2), q ? +Math.hypot((q.x ?? q[0]) - P.x, (q.z ?? q[2]) - P.z).toFixed(1) : 0, +(o.at || 0)]); return u.call(this, id, o); }; }
    window.INI = (id) => { const c = T.c = CENAS[id]; T.f = -1; T.S.length = 0; G.camLivre = null; T.m = {}; c.pre(T, T.m); T.f = 0; T.S.length = 0; const s = new TH.Vector3(); G.camLivre = c.cam ? (m) => { const v = c.cam(T, T.f / Math.max(1, c.n - 1), T.m, T.f); if (!v) return; const k = Math.min(.5, G.tremor || 0) * .5, t = T.f * 1.9; { const h = Math.max(T.H(v.p[0], v.p[2]), v.livre ? -99 : -99) + .35; if (!v.livre && v.p[1] < h) v.p[1] = h; } m.position.set(v.p[0] + Math.sin(t * 3.1) * k, v.p[1] + Math.cos(t * 3.7) * k, v.p[2] + Math.sin(t * 2.3) * k); m.up.set(0, 1, 0); m.fov = v.fov || 45; m.lookAt(v.a[0], v.a[1], v.a[2]); if (v.rol) m.rotateZ(v.rol); m.updateProjectionMatrix(); m.updateMatrixWorld(); } : null; };
    window.QUADRO = (i, foto) => { const c = T.c; T.f = i; c.tick(T, i, T.m); const dt = (typeof c.dt === 'function' ? c.dt(i) : c.dt) / 24, k = Math.max(1, Math.ceil(dt * 60 - .01)); if (T.cura) { MAR.f.hp = Math.max(MAR.f.hp, 90); } for (let q = 0; q < k; q++) j.passo(dt / k); if (foto) { j.desenha(); return document.querySelector('canvas').toDataURL('image/jpeg', previa ? .8 : .95); } };
  }, { previa });
  for (const c of L) { const t = Date.now(); try { await p.evaluate(id => INI(id), c.id); const passo = previa ? Math.max(1, Math.floor(c.n / 8)) : 1; let q = 0;
      for (let i = 0; i < c.n; i++) { const f = i % passo === 0 && (!previa || q < 8), arq = path.join(sai, c.id + '_' + String(previa ? q : i).padStart(4, '0') + '.jpg'); const d = await p.evaluate(([i, f]) => QUADRO(i, f), [i, f]); if (f) { fs.writeFileSync(arq, Buffer.from(d.split(',')[1], 'base64')); q++; } }
      fs.writeFileSync(path.join(sai, c.id + '.json'), JSON.stringify(await p.evaluate(() => T.S))); console.log(c.id, c.n, ((Date.now() - t) / 1000).toFixed(0) + 's', (await p.evaluate(() => MAR.S.erro ? 'ERRO ' + String(MAR.S.erro.stack).slice(0, 300) : '')), JSON.stringify(await p.evaluate(() => { const i = jogo.info(); return [i.calls, i.tri]; })));
    } catch (e) { console.log(c.id, 'FALHA', e.message.slice(0, 900)); } }
  console.log('vazias', await p.evaluate(() => LEVE.st.vazias || 0));
  console.log('ERROS', er.length, er[0] || ''); await b.close(); process.exit(0);
})();
