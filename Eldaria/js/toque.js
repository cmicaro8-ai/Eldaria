// Controles de celular: direcional à esquerda, golpes em arco à direita. Cada botão usa o mesmo caminho do teclado e do mouse.
(() => {
  if (!document.body.classList.contains('touch') && !(matchMedia('(pointer:coarse)').matches && !matchMedia('(pointer:fine)').matches) && !new URLSearchParams(location.search).has('toque')) return;
  const J = () => window.jogo, svg = (d) => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
  const I = {
    ataque: svg('M4 20l3-3M5.500 15.500l3 3M8 16L19 4l1 1L9 17'), magia: svg('M12 3c1 4 5 5.500 5 10.500a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 1.500 1 2 1.800 2.200C10.500 9 11 6 12 3z'),
    dash: svg('M4 8h8M2 12h9M4 16h8M14 6l6 6-6 6'), defesa: svg('M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z'), pulo: svg('M6 14l6-7 6 7M6 19l6-7 6 7'), desce: svg('M6 5l6 7 6-7M6 11l6 7 6-7'),
    avanco: svg('M3 12h13M11 6l6 6-6 6M21 5v14'), alvo: svg('M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM12 2v5M12 17v5M2 12h5M17 12h5'), voo: svg('M12 19c-1-5-4-8-10-9 4 0 7-1 10 2 3-3 6-2 10-2-6 1-9 4-10 9z'),
    mana: svg('M12 3c4 6 6 8 6 11a6 6 0 0 1-12 0c0-3 2-5 6-11z'), cancela: svg('M6 6l12 12M18 6L6 18'), fogo: svg('M13 2c1 5 6 6 6 12a7 7 0 0 1-14 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4 1-7 3-9z'),
    cajado: svg('M12 9v12M12 3l3 3-3 3-3-3z'), mao: svg('M8 12V5.500a1.500 1.500 0 0 1 3 0V11m0-1V4a1.500 1.500 0 0 1 3 0v7m0-4a1.500 1.500 0 0 1 3 0v8a5 5 0 0 1-5 5h-1c-3 0-4-2-6-5l-1-2c1-1 2-1 3 1'), sangue: svg('M9 3h6v6h6v6h-6v6H9v-6H3V9h6z'),
    t1: svg('M4 15a9 9 0 0 1 16-6M20 4v5h-5'), t2: svg('M12 21V4M7 9l5-5 5 5M6 21h12'), t3: svg('M5 4l5 16M11 3l4 17M17 4l2 15'), t4: svg('M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M4 20l2-2M18 6l2-2')
  };
  const tecla = (c, d) => dispatchEvent(new KeyboardEvent(d ? 'keydown' : 'keyup', { code: c, bubbles: true, cancelable: true }));
  const manda = (a, d) => /^Mouse/.test(a) ? J().G.clique(+a[5], d) : tecla(a, d);
  const cod = (k) => window.MAR.tecla(k);
  const raiz = document.createElement('div'); raiz.id = 'tq'; document.body.append(raiz);
  const mede = () => raiz.style.setProperty('--u', Math.max(.82, Math.min(1.35, Math.min(innerHeight / 390, innerWidth / 800))) + 'px'); mede(); addEventListener('resize', mede);
  const L = {};
  // ação devolve a tecla ou o botão do mouse; muda conforme a arma, a magia e o voo
  const novo = (id, cls, rot, ini, acao, passa) => {
    const b = document.createElement('button'); b.id = 'q-' + id; b.className = cls; b.setAttribute('aria-label', rot); b.innerHTML = ini + '<em></em>'; raiz.append(b); const o = L[id] = { b, ic: ini, rot };
    const fim = (e) => { if (o.p !== e.pointerId) return; o.p = null; b.classList.remove('ap'); const a = o.a; o.a = null; if (a) manda(a, 0); };
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (o.p != null) return; o.p = e.pointerId; o.x = e.clientX; o.y = e.clientY; try { b.setPointerCapture(e.pointerId); } catch { } b.classList.add('ap'); navigator.vibrate?.(8); o.a = acao(); if (o.a) manda(o.a, 1); });
    // arrastar em cima do botão continua girando a câmera: dá para mirar enquanto carrega o golpe
    if (passa) b.addEventListener('pointermove', (e) => { if (o.p !== e.pointerId) return; J().G.olha(e.clientX - o.x, e.clientY - o.y, 5e-3); o.x = e.clientX; o.y = e.clientY; });
    b.addEventListener('pointerup', fim); b.addEventListener('pointercancel', fim); b.addEventListener('lostpointercapture', fim); b.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
    return o;
  };
  const cajado = () => window.MAR.cfg.estilo === 'cajado', voa = () => J().P.est === 'voo', magico = () => cajado();
  const arco = (id, ang, r, tam) => { const a = ang * Math.PI / 180; L[id].b.style.cssText = `--x:${(-Math.cos(a) * r).toFixed(1)};--y:${(Math.sin(a) * r).toFixed(1)};--t:${tam}`; };
  novo('ataque', 'g', 'Atacar', I.ataque, () => 'Mouse0', 1); arco('ataque', 0, 0, 82);
  novo('dash', '', 'Esquiva', I.dash, () => voa() ? (window.MAR.voo.esquiva(1), null) : magico() ? 'Backspace' : cod('dash')); arco('dash', 0, 88, 56);
  novo('defesa', '', 'Defender', I.defesa, () => cajado() ? voa() ? 'KeyQ' : (setTimeout(() => { J().P.tR = -9; }), 'KeyR') : 'Mouse2', 1); arco('defesa', 46, 90, 58);
  novo('pulo', '', 'Pular', I.pulo, () => 'Space'); arco('pulo', 92, 88, 56);
  novo('avanco', 'k', 'Impulso: toque ou segure e mire', I.avanco, () => cod('avanco')); arco('avanco', -5, 150, 46);
  for (let i = 1; i < 5; i++) { novo('t' + i, 'k', ['', 'Meia-lua', 'Coluna Ascendente', 'Chuva de Cortes', 'Sol Partido'][i], I['t' + i], () => cod('tec' + i), i === 4); arco('t' + i, -5 + i * 22, 150, 46); }
  const cima = [['modo', 'Espada; segure para o cajado', I.ataque, () => cod('saca')], ['alvo', 'Travar no alvo', I.alvo, () => cod('trava')], ['fogo', 'Fogo na lâmina', I.fogo, () => cod('infusao')], ['mao', 'Pegar ou soltar', I.mao, () => 'KeyG'], ['agacha', 'Agachar; correndo, rolar', svg('M12 3v7M8 7l4 4 4-4M5 15h14M7 20h10'), () => (J().P.agacha(), null)], ['voo', 'Voar e pousar', I.voo, () => 'KeyF'],
    ['come', 'Comer carne', svg('M14 4a6 6 0 0 0-6 8l-4 4a2 2 0 1 0 2 2 2 2 0 1 0 2 2l4-4a6 6 0 1 0 2-12z'), () => 'KeyU']];
  const fila = document.createElement('div'); fila.id = 'tqf'; raiz.append(fila); for (const [id, r, ic, a] of cima) { novo(id, 'c', r, ic, a); fila.append(L[id].b); }
  novo('escala', 'u', 'Escalar', svg('M6 21V3M18 21V3M6 7h12M6 12h12M6 17h12'), () => 'AltLeft', 1); L.escala.b.insertAdjacentHTML('beforeend', '<span>Segure para escalar</span>'); L.escala.b.style.bottom = '54%';
  novo('desce', '', 'Descer', I.desce, () => 'KeyQ', 1); arco('desce', 105, 150, 46);
  novo('sangue', 'u', 'Estancar', I.sangue, () => cod('estanca')); L.sangue.b.insertAdjacentHTML('beforeend', '<span>Segure para estancar</span>');
  // magias: com o cajado o toque escolhe; com a espada o toque já conjura, e soltar lança
  document.addEventListener('pointerdown', (e) => { const b = e.target.closest?.('#slots .sl'); if (!b || magico()) return; e.preventDefault(); e.stopPropagation(); const c = 'Key' + 'ZXCVBN'[+b.dataset.i], id = e.pointerId; let x = e.clientX, y = e.clientY; try { b.setPointerCapture(id); } catch { } tecla(c, 1); const m = (q) => { if (q.pointerId !== id) return; J().G.olha(q.clientX - x, q.clientY - y, 5e-3); x = q.clientX; y = q.clientY; }, f = (q) => { if (q.pointerId !== id) return; for (const n of ['pointerup', 'pointercancel']) b.removeEventListener(n, f); b.removeEventListener('pointermove', m); tecla(c, 0); }; b.addEventListener('pointermove', m); for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, f); }, true);
  const gira = document.createElement('div'); gira.id = 'tqg'; gira.innerHTML = '<svg viewBox="0 0 24 24"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M10 19h4"/></svg><b>Vire o celular</b><span>Eldária é jogado na horizontal.</span>'; document.body.append(gira);
  const poe = (id, ic, rot) => { const o = L[id]; if (o.ic === ic) return; o.ic = ic; o.b.querySelector('svg').outerHTML = ic; o.b.setAttribute('aria-label', rot); }, ve = (id, v) => { const b = L[id].b; if (b.hidden === v) b.hidden = !v; }, lig = (id, c, v) => L[id].b.classList.toggle(c, !!v);
  const passo = () => {
    const M = window.MAR, j = J(), f = M?.f; if (!f || !j.G.comecou || document.hidden) return;
    const c = cajado(), v = voa(), m = c, kat = !m && !!f.armas.mao;
    poe('ataque', m ? I.magia : kat ? I.ataque : I.mao, m ? 'Conjurar' : 'Atacar'); poe('dash', m && !v ? I.cancela : I.dash, m && !v ? 'Cancelar magia' : 'Esquiva'); poe('defesa', c && v ? I.desce : c ? I.mana : I.defesa, c && v ? 'Descer' : c ? 'Recuperar mana' : 'Defender'); ve('desce', v && !c); poe('modo', c ? I.cajado : I.ataque, c ? 'Voltar para a espada' : 'Espada; segure para o cajado');
    document.body.classList.toggle('tqv', v); ve('avanco', !m || v); ve('fogo', kat); ve('mao', !!j.P.seg || !kat); for (let i = 1; i < 5; i++) ve('t' + i, kat); ve('escala', !v && !!(j.P.parede || L.escala.a)); ve('sangue', f.est !== 'morto' && f.sangra.some(s => s.grave)); lig('modo', 'on', c || f.armas.mao); const sv = window.SOBREVIVE?.on; ve('come', !!sv); if (sv) { const n = +document.body.dataset.svt || 0; for (let i = 1; i < 5; i++) ve('t' + i, kat && i <= n); ve('fogo', false); ve('mao', false); ve('voo', false); } else ve('voo', true); lig('alvo', 'on', M.S.alvo); lig('voo', 'on', v);
    // recarga das técnicas copiada do painel de combate
    const T = document.querySelectorAll('#mtecs>div'); for (let i = 1; i < 5; i++) { const e = T[i - 1]; if (!e) break; L['t' + i].b.querySelector('em').style.transform = e.querySelector('i').style.transform || 'scaleY(0)'; lig('t' + i, 'n', !e.classList.contains('ok')); }
  };
  setInterval(passo, 120); addEventListener('blur', () => { for (const k in L) { const o = L[k]; if (o.a) { o.p = null; o.b.classList.remove('ap'); o.a = null; } } });
  // botão Voltar do Android: fecha o que estiver aberto ou abre a pausa
  window.ELD_VOLTAR = () => { tecla('Escape', 1); tecla('Escape', 0); };
})();
