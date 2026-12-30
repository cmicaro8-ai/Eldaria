// ELDÁRIA · ALMA: os momentos que ficam. Quem o jogador conheceu, quem perdeu, onde aconteceu, e quando lembrar disso.
// Ideias da pesquisa: apego nasce de lembrança compartilhada; silêncio antes da música pesa mais que música sem parar;
// a mesma melodia no luto e na lembrança liga as duas. Nada aqui dá prêmio nem ponto: é só o mundo se lembrando.
(function () {
  const X = window.ALMA = {}, CH = 'eldaria2.alma', MAX = 12; let J, G, P, V, T, S = null, eu = new Map(), t1 = 0, i0 = 0, fila = [], cruz = [], gC, mM, caixa, ate = 0, ultima = -99, hora = -1, gravar = 0;
  const um = (L) => L[(Math.random() * L.length) | 0], dist = (o) => Math.hypot(o.x - P.x, o.z - P.z), convidado = () => V.convidado;
  const novo = () => ({ v: 1, mortos: [], feitos: [], dia: -1, ja: {} });
  const le = () => { try { const s = JSON.parse(localStorage.getItem(CH)); if (s?.v === 1 && Array.isArray(s.mortos)) return s; } catch (e) { /* gravação estragada: começa de novo */ } return novo(); };
  const grava = () => { if (convidado()) return; try { localStorage.setItem(CH, JSON.stringify(S)); } catch (e) { /* sem espaço */ } };

  // ---------- palavra na tela: aparece devagar, some devagar, nunca no meio da luta
  X.diz = (t, seg = 6.5, prio = 0) => { if (fila.length > 2 && !prio) return; const q = { t, seg }; prio ? fila.unshift(q) : fila.push(q); };
  const palavra = (t) => {
    if (!caixa) { caixa = document.createElement('div'); caixa.id = 'alma'; caixa.setAttribute('aria-live', 'polite'); document.body.append(caixa); }
    if (ate && t > ate) { caixa.classList.remove('on'); ate = 0; ultima = t; } if (ate || !fila.length || t - ultima < 2.5 || lutando() || window.MAR?.S?.morto > 0) return;
    const q = fila.shift(); caixa.textContent = q.t; void caixa.offsetWidth; caixa.classList.add('on'); ate = t + q.seg;
  };
  const lutando = () => { const M = window.MAR; return !!(M?.ar && M.f && M.ar.t - M.f.tLuta < 4 && M.f.tLuta > 0); };

  // ---------- quem se foi
  const OFICIO = { padeiro: 'Amanhã o forno vai amanhecer frio.', ferreiro: 'A bigorna está em silêncio.', lavrador: 'Alguém vai ter de terminar a colheita.', pescador: 'O barco ficou amarrado.', guarda: 'Caiu no lugar que jurou guardar.', curandeiro: 'Salvou tanta gente. Ninguém chegou a tempo.', taverneiro: 'Hoje ninguém canta na taverna.', bardo: 'Ficou uma canção pela metade.', lenhador: 'O machado ainda está no tronco.', monge: 'As velas continuam acesas.', pastor: 'O rebanho ainda espera na porteira.', mineiro: 'A lamparina ficou acesa na mina.', estudioso: 'O livro ficou aberto na mesma página.' };
  const perde = (a, e) => {
    const r = { n: e.n, s: e.s, o: e.o, v: a.vila?.n || '', x: a.x, z: a.z, T: V.M.T, eu: a.algoz === -1 ? 1 : 0 }; S.mortos.push(r); while (S.mortos.length > MAX) S.mortos.shift(); gravar = 1; finca();
    if (dist(a) > 90) { X.diz(`Chegou a notícia: ${r.n} ${r.s}, ${r.v ? 'de ' + r.v + ', ' : ''}não está mais entre nós.`, 7); return; }
    X.diz(`${r.n} ${r.s}. ${OFICIO[r.o] || 'Você conhecia essa voz.'}`, 7.5, 1); window.MAESTRO?.momento('luto', 75);
  };
  // cruzes de madeira onde caíram, em uma única chamada de desenho
  const finca = () => {
    if (!T) return; if (!cruz.m) { const B = [[.07, 1.05, .06, 0, .52, 0], [.5, .07, .055, 0, .76, .004]], P0 = [], N0 = [], I = []; for (const [w, h, d, x, y, z] of B) { const g = new T.BoxGeometry(w, h, d), k = P0.length / 3; g.translate(x, y, z); P0.push(...g.attributes.position.array); N0.push(...g.attributes.normal.array); for (const q of g.index.array) I.push(q + k); g.dispose(); } gC = new T.BufferGeometry(); gC.setAttribute('position', new T.Float32BufferAttribute(P0, 3)); gC.setAttribute('normal', new T.Float32BufferAttribute(N0, 3)); gC.setIndex(I); mM = J.X.patch(new T.MeshLambertMaterial({ color: 0x3a2b1e }), 'cruzalma'); cruz.m = new T.InstancedMesh(gC, mM, MAX); cruz.m.castShadow = true; cruz.m.frustumCulled = false; cruz.m.name = 'alma_cruz'; J.cena().add(cruz.m); }
    const o = new T.Object3D(); let n = 0; for (const r of S.mortos) { const y = J.T.hAt(r.x, r.z); o.position.set(r.x, y - .06, r.z); o.rotation.set((r.x * 7 % 1) * .08, (r.z * 3 % 6), (r.x * 13 % 1) * .14 - .05); o.updateMatrix(); cruz.m.setMatrixAt(n++, o.matrix); } cruz.m.count = n; cruz.m.instanceMatrix.needsUpdate = true;
  };
  const visita = (t) => { for (const r of S.mortos) if (dist(r) < 3.2 && Math.abs(P.y - J.T.hAt(r.x, r.z)) < 3) { const d = Math.floor(V.M.T / 24); if (r.vi === d) return; r.vi = d; gravar = 1; const q = d - Math.floor(r.T / 24); X.diz(r.eu ? `${r.n} ${r.s}. Foi a sua mão.` : um([`${r.n} ${r.s}. ${q < 1 ? 'A terra ainda está fresca.' : q === 1 ? 'Foi ontem.' : `Já faz ${q} dias.`}`, `Aqui ficou ${r.n}. Alguém ainda se lembra: você.`]), 7, 1); if (!lutando()) window.MAESTRO?.momento('luto', 60); return; } };

  // ---------- amanhecer: o dia novo devolve uma lembrança verdadeira do que aconteceu
  const amanhece = () => {
    const d = Math.floor(V.M.T / 24); if (S.dia === d) return; S.dia = d; gravar = 1; const L = [], on = S.mortos.filter(r => d - Math.floor(r.T / 24) <= 2 && !r.eu), f = S.feitos.at(-1);
    if (on.length) L.push(`Amanheceu. ${on.at(-1).n} teria gostado desta luz.`); if (f && d - f.d <= 1) L.push(`O sol voltou sobre a terra que ${f.n} já não assombra.`); let am = null; for (const a of V.M.G) if (!a.morto && a.eu > 35 && (!am || a.eu > am.eu)) am = a; if (am) L.push(`Em ${am.vila?.n || 'algum lugar'}, ${am.nome} deve estar acordando agora.`); if (!L.length && !S.ja.sol) { S.ja.sol = 1; L.push('A noite passou. Você ainda está aqui.'); } if (L.length) X.diz(um(L), 7);
  };
  X.venceu = (nome) => { if (!S || !nome) return; S.feitos.push({ n: nome, d: Math.floor(V.M.T / 24) }); while (S.feitos.length > 20) S.feitos.shift(); gravar = 1; X.diz(um([`${nome} caiu. Escute: o mundo voltou a respirar.`, `Acabou. ${nome} não vai machucar mais ninguém.`, `O silêncio depois de ${nome}. Você quase tinha esquecido como era.`]), 7, 1); };
  X.limpa = () => { S = novo(); eu.clear(); fila.length = 0; grava(); if (cruz.m) finca(); };

  // ---------- passo: custa quase nada, olha 60 moradores por vez quatro vezes por segundo
  X.passo = (dt) => {
    if (!J) { J = window.jogo; V = window.VIDA; if (!J || !V?.on || !V.M?.G?.length) { J = null; return; } G = J.G; P = J.P; T = MOTOR.THREE; S = le(); finca(); const r0 = V.reinicia; V.reinicia = (...a) => { const r = r0.apply(V, a); X.limpa(); const mc = window.MAR?.gore?.manchas; if (mc) { mc.guardadas.length = 0; mc.limpa(); } return r; }; }
    const t = G.time; if ((t1 -= dt) > 0) return; t1 = .25; if (cruz.m) cruz.m.visible = G.zone === 'mundo'; palavra(t); const L = V.M.G; if (convidado()) return;
    for (let k = 0; k < 60; k++) { const a = L[i0 = (i0 + 1) % L.length], e = eu.get(a.id); if (a.morto) { if (e) { eu.delete(a.id); perde(a, e); } } else if (!e || e.g !== (a.ger || 0)) { if (Math.abs(a.eu) > 12 || NPC_MENTE.sabe(a, 'conversa', -1)) eu.set(a.id, { n: a.nome, s: a.sobrenome, o: a.oficio, g: a.ger || 0 }); else if (e) eu.delete(a.id); } }
    if (G.zone === 'mundo') { visita(t); const h = G.hour; if (hora >= 0 && hora < 5.9 && h >= 5.9 && h < 7 && !lutando()) amanhece(); hora = h; } if (gravar) { gravar = 0; grava(); }
  };
})();
