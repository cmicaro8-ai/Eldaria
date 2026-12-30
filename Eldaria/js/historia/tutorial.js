// ELDÁRIA · TREINO: logo que o jogador recebe o controle, um botão oferece o tutorial. Ele leva a um campo de pedras longe dali, com o corpo no nível máximo,
// e ensina uma coisa por vez. Só passa quem faz o que foi pedido, ou quem pula. Ao terminar, tudo volta ao que era: nível 1, na cabana.
(function () {
  const X = window.SOBREVIVE, D = X.D, U = window.TUTORIAL = { on: false }, CX = -1050, CZ = -750; let J, G, P, M, f, ar, S0, sv = null, el, i = 0, n = 0, tf = 0, cur = null, npc = null, tN = 0, d0, tPula = 0;
  const toque = () => document.body.classList.contains('touch'), K = (k) => toque() ? `<b style="display:inline;font-size:17px">${{ ataque: 'Atacar', defesa: 'Defender', dash: 'Esquiva', avanco: 'Avanço', saca: 'Espada', trava: 'Travar', estanca: 'Estancar', tec1: 'Meia-lua' }[k]}</b>` : `<kbd>${M.nomeTecla(M.tecla(k))}</kbd>`, kb = (t) => `<kbd>${t}</kbd>`;
  const alvo = (o) => { some(); const s = Math.sin(P.cy), c = Math.cos(P.cy); npc = M.npc({ modo: 'passivo', x: P.x + s * (o?.longe || 6), z: P.z + c * (o?.longe || 6), yaw: P.cy + Math.PI, armadura: 'nenhuma', arma: 'katana', nome: 'Parceiro de treino', dominio: 0, ...o }); npc.f.hpMax = npc.f.hp = 9000; npc.f.fibra = 999; npc.f.golpeK = .5; return npc; };
  const some = () => { if (npc && !npc.morreu) npc.fim(); npc = null; M.limpa(); };
  const longe = () => { if (npc && Math.hypot(npc.f.p.x - P.x, npc.f.p.z - P.z) > 26) return true; };
  // cada lição: título, o que fazer, quantas vezes, e o que conta como feito
  const LIC = [
    { t: 'Andar e olhar', p: () => toque() ? 'Arraste o lado esquerdo da tela para andar e o direito para olhar.' : `${kb('W')} ${kb('A')} ${kb('S')} ${kb('D')} andam. O mouse vira a câmera.`, n: 6, por: 'anda' },
    { t: 'Correr', p: () => toque() ? 'Leve o dedo até a borda do círculo para correr.' : `Segure ${kb('Shift')} enquanto anda.`, n: 6, por: 'corre' },
    { t: 'Pulo e pulo duplo', p: () => `${toque() ? 'Toque em Pular' : kb('Espaço')} para pular e, no ar, de novo. O pulo duplo é de quem já evoluiu: na cabana você ainda não o tem.`, n: 2, por: 'duplo' },
    { t: 'Sacar a espada', p: () => `${K('saca')} saca e guarda a espada.`, n: 1, por: 'saca', ini: () => X.guardaEspada() },
    { t: 'Bater', p: () => `${K('ataque')} ataca. Acerte o parceiro de treino.`, n: 3, ev: 'ferida', ini: () => alvo() },
    { t: 'Sequência', p: () => `Segure ou clique ${K('ataque')} sem parar: os golpes se emendam até o último, o mais forte.`, n: 1, por: 'combo', ini: () => npc || alvo() },
    { t: 'Travar no alvo', p: () => `${K('trava')} prende a câmera no inimigo. De novo, solta.`, n: 1, por: 'trava', ini: () => { npc || alvo(); M.S.alvo = 0; } },
    { t: 'Dash', p: () => `${K('dash')} com uma direção. No instante certo, o golpe passa por você sem ferir.`, n: 3, ev: 'dash' },
    { t: 'Impulso', p: () => `${K('avanco')} avança até o inimigo à sua frente. Segurar carrega mais força.`, n: 2, ev: 'avanco', ini: () => alvo({ longe: 9 }) },
    { t: 'Defender', p: () => `Segure ${K('defesa')} de frente para ele. Bloquear cansa, então não segure para sempre.`, n: 3, ev: 'bloqueio', tb: 'aparo', ini: () => alvo({ modo: 'agressivo', dominio: 1 }) },
    { t: 'Aparar', p: () => `Aperte ${K('defesa')} bem na hora em que a lâmina chega, em vez de segurar. Ele perde o equilíbrio e abre a guarda.`, n: 1, ev: 'aparo', ini: () => npc?.f.est !== 'morto' && npc?.o?.modo === 'agressivo' || alvo({ modo: 'agressivo', dominio: 1 }) },
    { t: 'Técnica de espada', p: () => `${K('tec1')} solta a Meia-lua. Técnicas usam Fluxo, que se enche lutando.`, n: 1, ev: 'tecnica', ini: () => { alvo(); f.fluxo = 100; } },
    { t: 'Estancar', p: () => `Um corte fundo sangra até a morte. Segure ${K('estanca')}, parado, até estancar.`, n: 1, ev: 'estancou', ini: () => { some(); ar.sangrar(f, 'bracoE', true, .4); } },
    { t: 'Magia', p: () => `${toque() ? 'Toque no espaço da magia' : kb('Z')} lança. Com a espada na mão também funciona.`, n: 2, ev: 'lancou', ini: () => { alvo(); f.sangra.length = 0; f.hp = f.hpMax; } },
    { t: 'Recolher mana', p: () => `Parado, segure ${toque() ? 'Mana' : kb('R')} para encher a mana.`, n: 1, por: 'mana', ini: () => { some(); P.mp = MX() * .12; } },
    { t: 'Prova final', p: () => 'Agora junte tudo. Vença este adversário.', n: 1, por: 'vence', ini: () => { const q = alvo({ modo: 'agressivo', dominio: 2, nome: 'Adversário de treino' }); q.f.hp = q.f.hpMax = 420; q.f.golpeK = .8; } }
  ];
  const MX = () => J.PO.MANA.max; U.LIC = LIC;

  // ---------- convite
  U.oferece = () => { X.liga(); J = window.jogo; ({ G, P } = J); if (U.car || U.on || G.paused) return; const c = U.car = document.createElement('div'); c.className = 'svp'; c.innerHTML = '<div class="svl svof" role="dialog" aria-label="Tutorial"><h2>Quer treinar antes?</h2><p class="t">Um treino curto mostra como bater, dar dash, defender com a espada e usar magia. Dá para pular quando quiser.</p><div class="du"><button class="bt2" data-t="1">Fazer tutorial</button><button class="bt2" data-t="0">Pular tutorial</button></div></div>'; document.body.append(c); G.paused = true; document.body.classList.add('livre'); document.exitPointerLock?.(); X.tela.aberto = 'convite'; c.querySelector('button').focus({ preventScroll: true });
    c.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; fechaC(); b.dataset.t === '1' ? U.entra() : U.recusa(); }); };
  const fechaC = () => { U.car.remove(); U.car = null; X.tela.aberto = ''; G.paused = false; G.mt = performance.now(); document.body.classList.remove('livre'); G.travar(); };
  U.recusa = () => { X.estado().tut = 1; X.salva(); X.tela.tarefa(); };

  // ---------- ida e volta
  U.entra = () => {
    J = window.jogo; ({ G, P } = J); M = window.MAR; f = M.f; ar = M.ar; S0 = M.S; const H = window.HIST; H.preto(1, .6); U.on = true; X.salva();
    setTimeout(() => { const s = X.estado(), g = X.novo(); g.nv = 10; for (const k in g.at) g.at[k] = 14; for (const k in g.fis) g.fis[k].n = D.FISICAS[k].N.length; g.el = 'fogo'; for (const q of D.ARVORES.fogo.L) g.mag[q.id] = { n: 3, u: 0 }; g.eq = ['orbe', 'lanca', 'sopro', null, null, null];
      sv = { s, p: [P.x, P.z, P.y, P.cy], h: G.hour, wr: G.wr }; X.recolhe(); FAUNA.limpa(); FAUNA.borboletas(0); window.MONSTROS.limpa(); X.treino = { volta: () => [CX, CZ - 3, 'Campo de treino'], passo, evento }; X.poeEstado(g); VILA.sai(); window.MAGIAS3.prova.campo(); G.hour = 8.6; J.J.teleporte(CX, CZ - 3); P.cy = P.yaw = 0; P.cp = .1; X.poeEq(); X.aplica(true); f.vigor = f.vigorMax; H.poeCeu({ k: 0, sol: 1, luz: 1, nevoa: 0 }, .1);
      if (!el) { el = document.createElement('div'); el.id = 'tut'; document.body.append(el); el.addEventListener('click', (e) => { if (e.target.closest('button')) U.sai(true); }); } el.hidden = false; document.body.classList.add('treino'); X.tela.muda(); X.tela.tarefa(); i = -1; prox(); setTimeout(() => H.preto(0, 1), 500); }, 700); };
  U.sai = (pulou) => { if (!U.on || !sv) return; const H = window.HIST, v = sv; sv = null; H.preto(1, .6); if (el) el.hidden = true; document.body.classList.remove('treino', 'prova'); setTimeout(() => { some(); J.PO.cancela('fim'); J.PO.encerraTudo(); window.MAGIAS3.zera(); window.MAGIAS3.prova.recolhe(); X.guardaEspada(); S0.alvo = 0; f.sangra.length = 0; f.fluxo = 0; X.poeEstado(v.s); v.s.tut = 1; X.treino = null; U.on = false; cur = null; VILA.entra(); FLORESTA.entra(); FAUNA.borboletas(1); G.hour = v.h; J.J.teleporte(v.p[0], v.p[1], v.p[2] + .1); P.cy = P.yaw = v.p[3]; ar.restaura(f); X.poeEq(); X.aplica(true); f.vigor = f.vigorMax; M.gore.limpa(); X.tela.muda(); X.tela.tarefa(); X.salva(); setTimeout(() => { H.preto(0, 1.2); G.lugar('Cabana na floresta', pulou ? 'Nível ' + v.s.nv : 'Treino completo. Agora é de verdade: nível ' + v.s.nv); }, 400); }, 700); };

  // ---------- lições
  const prox = () => { i++; n = 0; tf = 0; cur = LIC[i]; if (!cur) return U.sai(false); f.hp = f.hpMax; f.vigor = f.vigorMax; P.mp = MX(); d0 = [P.x, P.z]; cur.duF = 0; cur.ini?.(); document.body.classList.toggle('prova', cur.por === 'vence'); pinta(); };
  let semE = 0; const pinta = () => { el.className = tf > 0 ? 'ok' : ''; el.innerHTML = `<b>${cur.t}</b>${cur.p()}<div class="c">${Array.from({ length: cur.n }, (_, k) => `<i class="${k < Math.floor(n) ? 'f' : ''}"></i>`).join('')}</div>${semE > 0 ? `<small class="sq">Você está sem a espada. ${K('saca')} saca.</small>` : ''}${toque() ? '<button>Pular tutorial</button>' : `<small>${i + 1} de ${LIC.length} · segure ${kb('Backspace')} para pular o tutorial</small>`}`; };
  const conta = (k = 1) => { if (tf > 0 || !cur) return; const a = Math.floor(n); n = Math.min(cur.n, n + k); if (Math.floor(n) === a) return; if (n >= cur.n - 1e-6) { tf = 1.1; X.som('evolui', .5); } else J.A.play('ui', undefined, .6); pinta(); };
  const evento = (e) => { if (!cur?.ev) return; const meu = e.tipo === 'ferida' ? e.de === f : e.tipo === 'lancou' ? true : e.f === f; if (meu && (e.tipo === cur.ev || e.tipo === cur.tb)) conta(); };
  const passo = (dt) => {
    if (!cur || G.paused) return; if (tPula > 0 && !J.X.teclas.Backspace) tPula = 0; if (tPula > 0) { if ((tPula += dt) > .8) { tPula = 0; return U.sai(true); } } if (tf > 0) { if ((tf -= dt) <= 0) prox(); return; } const v = Math.hypot(P.vx, P.vz), w = cur.por;
    if (Math.hypot(P.x - CX, P.z - CZ) > 46) { J.J.teleporte(CX, CZ); G.aviso?.('O treino acontece dentro do círculo de pedras.'); } if (f.est !== 'morto' && w !== 'vence') f.hp = Math.min(f.hpMax, f.hp + 20 * dt); if (longe() && /combo|trava/.test(w || '')) alvo(); if (cur.ev === 'tecnica') f.fluxo = 100; if (cur.ev === 'avanco') { f.rec.avanco = Math.min(f.rec.avanco || 0, .8); if (npc && f.est === 'livre' && Math.hypot(npc.f.p.x - P.x, npc.f.p.z - P.z) < 3 && (cur.duF += dt) > 1.2) { cur.duF = 0; alvo({ longe: 9 }); } } if (cur.ev === 'lancou') P.mp = Math.max(P.mp, MX() * .5);
    if (i > 3) { const s = f.armas.mao || /saca|caido|atordoado|abatido/.test(f.est) ? 0 : 1; if (!f.armas.mao && !f.armas.guardada) { f.armas.solta = null; f.armas.guardada = window.MARCIAL_NUCLEO.itemArma('katana'); } if (s !== semE) { semE = s; pinta(); } }
    if (w === 'anda') { if (v > .8 && P.est === 'chao') conta(dt * 2); } else if (w === 'corre') { if (v > 6 && P.est === 'chao') conta(dt * 2.4); } else if (w === 'duplo') { if (P.du && !cur.duF) { cur.duF = 1; conta(); } if (!P.du) cur.duF = 0; } else if (w === 'saca') { if (f.armas.mao) conta(); } else if (w === 'combo') { if (f.est === 'ataque' && f.g === 'kCinco') conta(); } else if (w === 'trava') { if (M.S.alvo) conta(); } else if (w === 'mana') { if (P.mp >= MX() * .7) conta(); } else if (w === 'vence') { if (npc && (npc.f.est === 'morto' || npc.morreu)) conta(); }
    if (cur.ev === 'estancou' && !f.sangra.some(s => s.grave)) ar.sangrar(f, 'bracoE', true, .4); };
  U.tecla = (k) => { if (!U.on) return false; if (k === 'Backspace') { J.X.teclas.Backspace = 1; if (!(tPula > 0)) tPula = 1e-3; return true; } return false; };
  U.passa = () => { tf = 1e-3; }; U.st = () => ({ i, n, t: cur?.t, tf, npc });
})();
