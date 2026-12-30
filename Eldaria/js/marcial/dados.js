// ELDÁRIA · combate marcial · DEFINIÇÕES
// Tudo o que é número fica aqui. Nova arma, armadura ou golpe = nova entrada de dados, sem código novo.
(function (raiz) {
  const D = raiz.MARCIAL_DADOS = {};

  // ---------- categorias de arma (todas prontas para receber armas; só as marcadas têm arma jogável hoje)
  D.CATEGORIAS = {
    punhos:     { nome: 'Combate corporal',  vel: 1,    estab: .55, vigor: .8,  mob: 1,    defesa: .55, dist: .0,  corte: 0 },
    curta:      { nome: 'Espada curta',      vel: 1.16, estab: .8,  vigor: .85, mob: 1.02, defesa: .8,  corte: 1 },
    longa:      { nome: 'Espada longa',      vel: 1,    estab: 1,   vigor: 1,   mob: .97,  defesa: 1,   corte: 1 },
    sabre:      { nome: 'Sabre',             vel: 1.1,  estab: .85, vigor: .92, mob: 1,    defesa: .85, corte: 1.1 },
    katana:     { nome: 'Katana',            vel: 1.08, estab: .88, vigor: .95, mob: .99,  defesa: .9,  corte: 1.2 },
    pesada:     { nome: 'Espada pesada',     vel: .84,  estab: 1.4, vigor: 1.3, mob: .9,   defesa: 1.2, corte: 1.15 },
    duasMaos:   { nome: 'Espada de duas mãos', vel: .8, estab: 1.5, vigor: 1.4, mob: .88,  defesa: 1.25, corte: 1.2, duasMaos: 1 },
    duplas:     { nome: 'Espadas duplas',    vel: 1.2,  estab: .7,  vigor: 1.05, mob: 1,   defesa: .7,  corte: 1 },
    magica:     { nome: 'Lâmina mágica',     vel: 1.05, estab: .9,  vigor: .9,  mob: 1,    defesa: .9,  corte: 1.05 },
    elemental:  { nome: 'Espada elemental',  vel: 1,    estab: 1,   vigor: 1,   mob: .97,  defesa: 1,   corte: 1.05 }
  };

  const combK = ['kUm', 'kDois', 'kTres', 'kQuatro', 'kCinco'], combL = ['corteA', 'corteB', 'corteC'], combP = ['pesadoA', 'pesadoB', 'pesadoC'], combS = ['jab', 'cruzado', 'gancho'];
  D.ARMAS = {
    punhos: { id: 'punhos', nome: 'Punhos', categoria: 'punhos', modelo: null, material: 'carne', peso: 0, alcance: 0, dano: 6.4, durabilidade: 0, estabilidade: 30, resistConfronto: 0, elementos: ['fogo'], encantos: [], combo: combS, carregado: 'socoPesado', aereo: 'martelo', avanco: 'cruzadoAvanco', riposte: 'contraSoco', requisitos: {}, escala: { forca: 1 }, raridade: 0 },
    katana: { id: 'katana', nome: 'Katana Brasa Rubra', categoria: 'katana', modelo: 'katana', material: 'aco', peso: 1.1, alcance: 1.02, dano: 6, durabilidade: 420, estabilidade: 95, resistConfronto: 1, elementos: ['fogo'], encantos: [], combo: combK, carregado: null, auto: 1, sobe: 'kSobe', aereo: 'kQueda', avanco: 'kAvanco', riposte: 'kResposta', tecnicas: ['meiaLua', 'coluna', 'chuva', 'sol'], requisitos: {}, escala: { destreza: 1 }, raridade: 2, guarda: 'cintura' },
    noite: { id: 'noite', nome: 'Presa da Noite', categoria: 'katana', modelo: 'noite', material: 'acoNegro', peso: 1.25, alcance: 1.08, dano: 7.4, durabilidade: 620, estabilidade: 110, resistConfronto: 1.2, elementos: ['fogo'], encantos: [], combo: combK, carregado: null, auto: 1, sobe: 'kSobe', aereo: 'kQueda', avanco: 'kAvanco', riposte: 'kResposta', tecnicas: ['meiaLua', 'coluna', 'chuva', 'sol'], requisitos: {}, escala: { destreza: 1 }, raridade: 4, guarda: 'cintura' },
    aldermark: { id: 'aldermark', nome: 'Lâmina de Valtherion', categoria: 'longa', modelo: 'longa', material: 'aco', peso: 1.4, alcance: .95, dano: 14, durabilidade: 220, estabilidade: 100, resistConfronto: 1, elementos: ['fogo'], encantos: [], combo: combL, carregado: 'fendente', aereo: 'mergulho', avanco: 'corteAvanco', riposte: 'estocada', requisitos: {}, escala: { forca: .6, destreza: .4 }, raridade: 1, guarda: 'cintura' },
    colosso: { id: 'colosso', nome: 'Montante do Colosso', categoria: 'duasMaos', modelo: 'montante', material: 'acoNegro', peso: 3.6, alcance: 1.32, dano: 27, durabilidade: 320, estabilidade: 150, resistConfronto: 1.35, elementos: ['fogo'], encantos: [], combo: combP, carregado: 'ceifa', aereo: 'mergulho', avanco: 'corteAvanco', riposte: 'estocada', requisitos: {}, escala: { forca: 1 }, raridade: 2, guarda: 'costas' }
  };
  // armas dos monstros: mesma esgrima da katana (disputa de lâminas, aparo, técnicas), com outro peso
  { const ar = (id, nome, dano, alcance, x) => { D.ARMAS[id] = { ...D.ARMAS.katana, id, nome, modelo: id, dano, alcance, raridade: 1, durabilidade: 900, monstro: 1, ...x }; };
    ar('cutelo', 'Cutelo goblin', 5, .8); ar('osso', 'Lâmina de osso', 6, 1.02); ar('machado', 'Machado orc', 8, 1.05, { peso: 2.4, estabilidade: 120 }); ar('infernal', 'Lâmina infernal', 7.4, 1.12, { material: 'acoNegro', resistConfronto: 1.15 }); ar('foice', 'Foice tumular', 8, 1.15); ar('clava', 'Clava de tronco', 9, 1.1, { peso: 3, estabilidade: 140 }); ar('pedra', 'Bloco rúnico', 10, 1.2, { peso: 3.6, estabilidade: 160, resistConfronto: 1.3 }); ar('garra', 'Garras', 6, .7); ar('lanca', 'Lança', 7, 1.35); }
  D.MATERIAIS = { carne: { desgaste: 0, som: 'soco' }, aco: { desgaste: 1, som: 'metal' }, acoNegro: { desgaste: .8, som: 'metalGrave' }, runico: { desgaste: .6, som: 'metal' } };
  // desgaste da lâmina por contato
  D.DESGASTE = { confronto: 2.2, bloqueio: 1.4, aparo: .5, armadura: 1.6, carne: .25, madeira: .8, pedra: 4, metal: 5, elemental: .4, tecnica: 1 };

  // ---------- golpes. mapa: [tempo real, tempo do clipe]; janelas: trechos em que a lâmina fere (tempo real)
  // corte: horizontal | vertical | diagonal | estocada | contusao
  // golpes de katana: o arco é calculado (rot = inclinação do plano; a0 -> a1 = ângulos da lâmina; giro = volta do corpo; pe = pé da frente)
  // area: alcance e abertura; ima: até onde o passo busca o alvo; prende: tempo preso; joga: empurrão que derruba; lanca: velocidade para cima
  const k = (nome, j0, j1, enc, fim, arco, o) => ({ nome, mapa: [[0, 0], [fim, fim]], janelas: [[j0, j1]], enc: (enc - j1) / (fim - j1), arco, area: { r: 2.5, cone: 1.15 }, ima: 2.6, passo: .5, corte: 'diagonal', postura: 11, vigor: 3, prende: .56, dano: 1, ...o });
  D.GOLPES = {
    kUm: k('Corte de ombro', .09, .16, .26, .52, { alt: 0.08, rot: -.75, a0: -2.5, a1: 1.7, pe: 1, lean: .16, fundo: .05 }),
    kDois: k('Corte de volta', .09, .16, .25, .52, { alt: -0.06, rot: -.5, a0: 2.4, a1: -1.9, pe: -1, lean: -.2, fundo: .1 }),
    kTres: k('Linha do horizonte', .09, .16, .26, .54, { alt: 0.26, rot: .12, a0: -2.4, a1: 2, pe: 1, giro: 1, fundo: .08 }, { corte: 'horizontal', dano: 1.05 }),
    kQuatro: k('Queda da lâmina', .11, .18, .29, .56, { rot: -1.5, a0: -2.6, a1: 1.2, pe: -1, salto: .42, fundo: .16 }, { corte: 'vertical', dano: 1.15, postura: 13, prende: .66 }),
    kCinco: k('Roda de brasa', .15, .27, .5, .74, { alt: -0.12, rot: -.12, a0: -2.4, a1: 1.8, giro: 2, pe: 1, lean: .22, fundo: .2 }, { corte: 'horizontal', forte: 1, dano: 1.7, postura: 20, vigor: 6, joga: 3.6, area: { r: 3, cone: 1.9 } }),
    kSobe: k('Lâmina ascendente', .13, .22, .4, .62, { rot: 1.45, a0: -1.8, a1: 2.3, pe: 1, salto: .7, giro: 1 }, { corte: 'vertical', forte: 1, dano: 1.4, postura: 16, vigor: 6, lanca: 7.2 }),
    kQueda: k('Meteoro', .14, .32, .44, .7, { rot: -1.5, a0: -2.5, a1: 1.2, pe: 1 }, { corte: 'vertical', forte: 1, aereo: 1, dano: 1.8, postura: 24, vigor: 8, joga: 1.6, baixo: 1, area: { r: 3.1, cone: 3.2 } }),
    kAvanco: k('Corte relâmpago', .05, .14, .24, .5, { alt: -0.02, rot: -.2, a0: -2.2, a1: 1.7, pe: 1 }, { corte: 'horizontal', dano: 1.5, postura: 16, vigor: 0, area: { r: 2.8, cone: 1.4 } }),
    kResposta: k('Resposta', .07, .15, .26, .5, { alt: 0.12, rot: .55, a0: -2.1, a1: 1.8, pe: 1 }, { dano: 2, postura: 26, vigor: 2, prende: .6, area: { r: 2.8, cone: 1.3 }, ima: 3.4 }),
    // técnicas (teclas 1 a 4)
    // segunda: forma que sai se a mesma tecla for apertada de novo. salto: altura; vira: cambalhota; lean: corpo deitado; fundo: base baixa; passa: atravessa o alvo
    kVitoria: k('Corte da vitória', .12, .24, .4, .68, { rot: -.55, a0: -2.6, a1: 2, giro: 1, pe: 1, lean: .2, fundo: .14 }, { forte: 1, dano: 2.4, postura: 34, vigor: 0, joga: 4.6, area: { r: 3.6, cone: 1.7 }, ima: 3.8 }),
    meiaLua: k('Meia-lua de Brasa', .2, .34, .5, .78, { alt: -0.08, rot: -.3, a0: -2.7, a1: 2, giro: 2, pe: 1, lean: .34, fundo: .24 }, { segunda: 'anelMeioDia', tec: 1, rec: 5, corte: 'horizontal', forte: 1, dano: 2.6, postura: 30, vigor: 8, joga: 4.4, area: { r: 4.6, cone: 1.5 }, ima: 3.4 }),
    coluna: k('Coluna Ascendente', .18, .34, .52, .8, { rot: 1.5, a0: -2, a1: 2.6, pe: 1, salto: 1.5, giro: 1, fundo: .26 }, { segunda: 'rodaPoente', tec: 2, rec: 7, corte: 'vertical', forte: 1, dano: 2.2, postura: 26, vigor: 10, lanca: 9, area: { r: 3.6, cone: 1.2 }, ima: 4 }),
    chuva: k('Chuva de Cortes', .14, .3, .4, 1.5, { rot: -.7, a0: -2.2, a1: 1.6, pe: 1, serie: [[-.7, -2.4, 1.8, { lean: .2, fundo: .1 }], [.5, 2.2, -1.9, { lean: -.25, fundo: .16 }], [.1, -2.4, 1.9, { giro: 1, fundo: .2 }], [-.9, 2.2, -1.9, { lean: -.3, salto: .25 }], [1.3, -2, 2, { salto: .45 }], [-.4, 2.3, -2, { giro: -1, lean: .2 }], [-1.5, -2.6, 1.3, { salto: 1.1, vira: 1, fundo: .24 }]] }, { segunda: 'miragem', tec: 3, rec: 10, janelas: [.14, .28, .42, .56, .7, .84, 1.06].map((t, i) => [t, t + (i > 5 ? .12 : .09)]), dano: .95, postura: 9, vigor: 14, prende: .5, joga: 4, soNoFim: 1, area: { r: 3.5, cone: 1.5 }, ima: 4 }),
    sol: k('Sol Partido', .5, .72, .95, 1.35, { rot: -1.2, a0: -2.8, a1: 1.6, giro: 1, pe: 1, salto: 1.7, fundo: .3 }, { segunda: 'dozeSois', tec: 4, rec: 14, corte: 'vertical', forte: 1, dano: 6, postura: 60, vigor: 12, fluxo: 40, joga: 6, firme: 1, area: { r: 5.6, cone: 1.5 }, ima: 7.5 }),
    // segundas formas: a mesma tecla de novo, enquanto a primeira ainda corre
    anelMeioDia: k('Anel do Meio-Dia', .12, .3, .3, .98, { rot: .1, a0: -3.1, a1: 3.1, pe: 1, serie: [[.12, -3.1, 3.1, { giro: 2, salto: .9, lean: .3 }], [-.28, -3.1, 3.1, { giro: 2, salto: .5, lean: -.36, fundo: .16 }]] }, { tec: 5, janelas: [[.12, .3], [.46, .66]], corte: 'horizontal', forte: 1, dano: 1.7, postura: 20, vigor: 6, joga: 4.6, soNoFim: 1, area: { r: 4, cone: 3.2 }, ima: 4.6 }),
    rodaPoente: k('Roda do Poente', .2, .42, .5, .9, { rot: -1.5, a0: -3.6, a1: 1.6, pe: 1, salto: 1.9, vira: 2, fundo: .34 }, { tec: 6, corte: 'vertical', forte: 1, dano: 3, postura: 36, vigor: 8, joga: 3.2, baixo: 1, area: { r: 3.8, cone: 1.8 }, ima: 5.5 }),
    miragem: k('Passos da Miragem', .1, .2, .3, 1.02, { rot: -.2, a0: -2.4, a1: 1.8, pe: 1, serie: [[-.15, -2.4, 1.9, { lean: .4, fundo: .28 }], [.6, 2.3, -2, { giro: -1, lean: -.3, fundo: .2 }], [-.5, -2.6, 2, { giro: 1, lean: .3, fundo: .26 }]] }, { tec: 7, janelas: [[.1, .2], [.34, .45], [.6, .74]], passa: 1, forte: 1, dano: 1.5, postura: 16, vigor: 8, prende: .6, joga: 4.2, soNoFim: 1, area: { r: 3.6, cone: 3.2 }, ima: 6.5 }),
    dozeSois: k('Dança dos Doze Sóis', .16, .3, .4, 2.62, { rot: -.7, a0: -2.2, a1: 1.6, pe: 1, serie: [[-.7, -2.4, 1.8, { fundo: .1 }], [.5, 2.2, -1.9, { lean: -.25, fundo: .16 }], [.05, -3, 3, { giro: 1, fundo: .2 }], [1.4, -2, 2.2, { salto: .8 }], [-1.5, -2.6, 1.4, { salto: .8, vira: 1 }], [-.3, 2.3, -2, { giro: -1, lean: -.3, fundo: .24 }], [.8, -2.3, 2, { lean: .3 }], [-.9, 2.3, -2, { lean: -.3 }], [.1, -3, 3, { giro: 2, salto: .7, lean: .25 }], [-.2, 3, -3, { giro: -2, lean: -.3, fundo: .2 }], [1.5, -2, 2.4, { salto: 1.2, giro: 1 }], [-1.4, -3.4, 1.6, { salto: 2.1, vira: 1, fundo: .36 }]] }, { tec: 8, janelas: [.16, .32, .48, .66, .84, 1.02, 1.17, 1.32, 1.48, 1.68, 1.9, 2.2].map((t, i) => [t, t + (i > 10 ? .16 : .1)]), dano: 1.1, postura: 8, vigor: 10, fluxo: 40, prende: .6, joga: 6, soNoFim: 1, firme: 1, area: { r: 4.4, cone: 2.2 }, ima: 5.5 }),
    execFura: k('Execução', .3, .42, .7, .72, { rot: -1.5, a0: -.5, a1: .12, fura: 1, pe: 1 }), execCranio: k('Execução', .3, .42, .7, 1.03, { rot: .1, a0: -2.3, a1: 1.9, pe: -1 }), execPescoco: k('Execução', .3, .42, .7, 1.03, { rot: -.28, a0: -2.4, a1: 1.8, pe: -1 }), execMeio: k('Execução', .3, .42, .7, 1.03, { rot: -.15, a0: -2.5, a1: 1.8, fundo: .12, pe: -1 }), execVertical: k('Execução', .3, .42, .7, 1.03, { rot: -1.52, a0: -2.4, a1: 1.35, fundo: .1, pe: -1 }),
    corteA: { nome: 'Corte ascendente', clipe: 'Corte_A', traj: 'Sword_Regular_A', mapa: [[0, 0], [.19, .2], [.31, .31], [.64, 1]], janelas: [[.19, .31]], dano: 1, postura: 14, vigor: 7, passo: .55, corte: 'diagonal', enc: .4 },
    corteB: { nome: 'Corte de volta', clipe: 'Corte_B', traj: 'Sword_Regular_B', mapa: [[0, 0], [.18, .2], [.3, .32], [.64, 1.1]], janelas: [[.18, .3]], dano: 1.05, postura: 15, vigor: 7, passo: .5, corte: 'horizontal', enc: .42 },
    corteC: { nome: 'Giro duplo', clipe: 'Sword_Regular_C', mapa: [[0, 0], [.1, .04], [.24, .2], [.46, .57], [.6, .74], [1.06, 1.55]], janelas: [[.1, .24], [.47, .6]], dano: .85, postura: 14, vigor: 11, passo: .9, corte: 'diagonal', enc: .78 },
    fendente: { nome: 'Fendente', clipe: 'Sword_Attack', segura: [[0, 0], [.3, .33]], mapa: [[0, .33], [.09, .37], [.24, .5], [.78, 1.3]], janelas: [[.09, .24]], dano: 2.1, postura: 38, vigor: 16, passo: .8, corte: 'vertical', forte: 1, enc: .5 },
    mergulho: { nome: 'Mergulho', clipe: 'Sword_Heavy_Combo', mapa: [[0, 2.3], [.16, 2.53], [.32, 2.66], [.85, 3.9]], janelas: [[.16, .34]], dano: 1.7, postura: 30, vigor: 13, passo: .7, corte: 'vertical', forte: 1, aereo: 1, enc: .6 },
    corteAvanco: { nome: 'Corte relâmpago', clipe: 'Sword_Dash', mapa: [[0, .2], [.09, .27], [.21, .38], [.7, 1.45]], janelas: [[.08, .21]], dano: 1.15, postura: 18, vigor: 0, passo: .5, corte: 'horizontal', enc: .4 },
    estocada: { nome: 'Estocada de resposta', clipe: 'Punch_Cross', mapa: [[0, .1], [.1, .19], [.24, .34], [.6, .98]], janelas: [[.09, .25]], dano: 1.8, postura: 30, vigor: 9, passo: .9, corte: 'estocada', enc: .4, frente: 1 },
    pesadoA: { nome: 'Varrida', clipe: 'Sword_Heavy_Combo', mapa: [[0, 0], [.32, .4], [.48, .56], [.86, .8]], janelas: [[.33, .48]], dano: 1, postura: 26, vigor: 8, passo: .7, corte: 'horizontal', forte: 1, enc: .58 },
    pesadoB: { nome: 'Varrida alta', clipe: 'Sword_Heavy_Combo', mapa: [[0, .8], [.28, 1.1], [.43, 1.24], [.82, 1.62]], janelas: [[.28, .43]], dano: 1.05, postura: 26, vigor: 8, passo: .6, corte: 'diagonal', forte: 1, enc: .56 },
    pesadoC: { nome: 'Queda do colosso', clipe: 'Sword_Heavy_Combo', mapa: [[0, 2.2], [.34, 2.53], [.5, 2.66], [1.2, 4.1]], janelas: [[.34, .5]], dano: 1.5, postura: 40, vigor: 12, passo: .9, corte: 'vertical', forte: 1, enc: .85 },
    ceifa: { nome: 'Ceifa giratória', clipe: 'Sword_Heavy_Combo', segura: [[0, 1.36], [.34, 1.68]], mapa: [[0, 1.68], [.1, 1.74], [.34, 1.93], [.95, 2.15]], janelas: [[.09, .33]], dano: 2, postura: 48, vigor: 18, passo: .9, corte: 'horizontal', forte: 1, enc: .7 },
    jab: { nome: 'Jab', clipe: 'Punch_Jab', mao: 'e', mapa: [[0, 0], [.11, .13], [.2, .24], [.42, .8]], janelas: [[.1, .2]], dano: 1, postura: 8, vigor: 4, passo: .45, corte: 'contusao', enc: .26 },
    cruzado: { nome: 'Cruzado', clipe: 'Punch_Cross', mao: 'd', mapa: [[0, 0], [.13, .17], [.23, .3], [.5, .95]], janelas: [[.12, .24]], dano: 1.2, postura: 11, vigor: 5, passo: .5, corte: 'contusao', enc: .3 },
    gancho: { nome: 'Gancho', raio: .26, clipe: 'Gancho', traj: 'Melee_Hook', mao: 'd', mapa: [[0, 0], [.19, .2], [.31, .32], [.68, 1]], janelas: [[.19, .31]], dano: 1.7, postura: 20, vigor: 8, passo: .55, corte: 'contusao', enc: .45 },
    socoPesado: { nome: 'Punho do dragão', raio: .26, clipe: 'Gancho', traj: 'Melee_Hook', mao: 'd', segura: [[0, 0], [.26, .15]], mapa: [[0, .15], [.09, .21], [.2, .32], [.66, 1]], janelas: [[.08, .2]], dano: 3, postura: 42, vigor: 14, passo: 1, corte: 'contusao', forte: 1, enc: .45 },
    martelo: { nome: 'Martelo', clipe: 'OverhandThrow', mao: 'd', mapa: [[0, .18], [.12, .29], [.26, .44], [.7, 1.2]], janelas: [[.12, .28]], dano: 2, postura: 26, vigor: 9, passo: .5, corte: 'contusao', aereo: 1, forte: 1, enc: .5 },
    cruzadoAvanco: { nome: 'Punho relâmpago', clipe: 'Punch_Cross', mao: 'd', mapa: [[0, .1], [.08, .18], [.2, .32], [.52, .95]], janelas: [[.07, .2]], dano: 1.6, postura: 18, vigor: 0, passo: .5, corte: 'contusao', enc: .32 },
    contraSoco: { nome: 'Contragolpe', raio: .26, clipe: 'Gancho', traj: 'Melee_Hook', mao: 'd', mapa: [[0, .12], [.09, .21], [.2, .32], [.56, 1]], janelas: [[.08, .2]], dano: 2.4, postura: 32, vigor: 6, passo: .8, corte: 'contusao', enc: .36 }
  };

  // ---------- corpo. segmentos = volumes simplificados presos ao esqueleto; slot = peça de armadura que cobre
  const seg = (a, b, r, slot, corta) => ({ a, b, r, slot, corta });
  D.REGIOES = {
    cabeca:  { nome: 'Cabeça',         max: 40, mult: 1.7, segs: [seg('Head', 'topo', .125, 'elmo', 'neck_01')] },
    pescoco: { nome: 'Pescoço',        max: 18, mult: 1.8, segs: [seg('neck_01', 'Head', .062, 'elmo', 'neck_01')] },
    torso:   { nome: 'Torso',          max: 90, mult: 1,   segs: [seg('pelvis', 'spine_02', .155, 'peitoral', 'spine_01'), seg('spine_02', 'neck_01', .175, 'peitoral', 'spine_02')] },
    bracoE:  { nome: 'Braço esquerdo', max: 34, mult: .75, membro: 1, segs: [seg('upperarm_l', 'lowerarm_l', .068, 'ombreiras', 'upperarm_l'), seg('lowerarm_l', 'hand_l', .055, 'bracadeiras', 'lowerarm_l')] },
    bracoD:  { nome: 'Braço direito',  max: 34, mult: .75, membro: 1, segs: [seg('upperarm_r', 'lowerarm_r', .068, 'ombreiras', 'upperarm_r'), seg('lowerarm_r', 'hand_r', .055, 'bracadeiras', 'lowerarm_r')] },
    maoE:    { nome: 'Mão esquerda',   max: 16, mult: .5,  membro: 1, segs: [seg('hand_l', 'middle_01_l', .055, 'luvas', 'hand_l')] },
    maoD:    { nome: 'Mão direita',    max: 16, mult: .5,  membro: 1, segs: [seg('hand_r', 'middle_01_r', .055, 'luvas', 'hand_r')] },
    pernaE:  { nome: 'Perna esquerda', max: 44, mult: .8,  membro: 1, segs: [seg('thigh_l', 'calf_l', .095, 'perneiras', 'thigh_l'), seg('calf_l', 'foot_l', .07, 'perneiras', 'calf_l')] },
    pernaD:  { nome: 'Perna direita',  max: 44, mult: .8,  membro: 1, segs: [seg('thigh_r', 'calf_r', .095, 'perneiras', 'thigh_r'), seg('calf_r', 'foot_r', .07, 'perneiras', 'calf_r')] },
    peE:     { nome: 'Pé esquerdo',    max: 18, mult: .5,  membro: 1, segs: [seg('foot_l', 'ball_l', .06, 'botas', 'foot_l')] },
    peD:     { nome: 'Pé direito',     max: 18, mult: .5,  membro: 1, segs: [seg('foot_r', 'ball_r', .06, 'botas', 'foot_r')] }
  };
  D.FILHOS = { bracoE: ['maoE'], bracoD: ['maoD'], pernaE: ['peE'], pernaD: ['peD'], cabeca: [], pescoco: ['cabeca'], torso: [] };
  D.ESTADOS = [['normal', 'Normal', .75], ['comprometido', 'Comprometido', .5], ['enfraquecido', 'Enfraquecido', .25], ['critico', 'Crítico', 1e-4], ['incapacitado', 'Incapacitado', -1]];
  D.CORPO_LIMITE = { reabre: .45 };

  // ---------- armaduras
  D.SLOTS = { elmo: { nome: 'Elmo', regioes: ['cabeca', 'pescoco'] }, peitoral: { nome: 'Peitoral', regioes: ['torso'] }, ombreiras: { nome: 'Ombreiras', regioes: ['bracoE', 'bracoD'] }, bracadeiras: { nome: 'Braçadeiras', regioes: ['bracoE', 'bracoD'] }, luvas: { nome: 'Luvas', regioes: ['maoE', 'maoD'] }, perneiras: { nome: 'Perneiras', regioes: ['pernaE', 'pernaD'] }, botas: { nome: 'Botas', regioes: ['peE', 'peD'] } };
  // int: integridade; fis: fração do golpe absorvida; elem: resistência por elemento; peso: penalidade de movimento e vigor
  D.ARMADURAS = {
    nenhuma: { id: 'nenhuma', nome: 'Sem armadura', mob: 1.05, vigor: .92, conjura: 1.06, vazia: 1 },
    leve:    { id: 'leve',   nome: 'Couro',   material: 'couro', aberta: 1, int: 26, fis: .32, elem: { fogo: .12, gelo: .2, fisico: 0 }, peso: .4, cobertura: .92, cor: 0x7a4e2c },
    media:   { id: 'media',  nome: 'Malha reforçada', material: 'malha', int: 48, fis: .48, elem: { fogo: .2, gelo: .1, fisico: 0 }, peso: 1, cobertura: .96, cor: 0x7d8790 },
    pesada:  { id: 'pesada', nome: 'Placas',  material: 'placas', int: 84, fis: .62, elem: { fogo: .25, gelo: .05, fisico: 0 }, peso: 2, cobertura: 1, cor: 0xaab4bf },
    magica:  { id: 'magica', nome: 'Vestes rúnicas', material: 'runico', int: 40, fis: .28, elem: { fogo: .55, gelo: .55, fisico: 0 }, peso: .3, cobertura: .95, cor: 0x5a48a8, conjura: 1.1 },
    imperial:{ id: 'imperial', nome: 'Armadura do Sol Partido', material: 'imperial', int: 260, fis: .8, sela: 1, elem: { fogo: .65, gelo: .55, fisico: .3 }, peso: .9, cobertura: 1, cor: 0x8a1c14, conjura: 1.02 },
    negra:   { id: 'negra',  nome: 'Aço da Noite', material: 'negro', int: 110, fis: .6, elem: { fogo: .4, gelo: .3, fisico: 0 }, peso: 1.1, cobertura: 1, cor: 0x1c1a24, conjura: 1 }
  };
  // aberta: a peça de tronco deixa a barriga exposta e o elmo não cobre a garganta
  // conjuntos: armadura por partes; o que não aparece aqui fica sem proteção e pode ser cortado
  D.CONJUNTOS = {
    trapos: { bracadeiras: 'leve' }, couro: { peitoral: 'leve', bracadeiras: 'leve' }, patrulha: { elmo: 'leve', peitoral: 'leve', perneiras: 'leve' }, soldado: { elmo: 'media', peitoral: 'media' }, guarda: { ombreiras: 'media', bracadeiras: 'media', perneiras: 'media' },
    capitao: { elmo: 'pesada', peitoral: 'pesada', ombreiras: 'pesada', perneiras: 'media' }, culto: { peitoral: 'magica' }, guardiao: { elmo: 'pesada', peitoral: 'pesada', ombreiras: 'pesada', bracadeiras: 'pesada', perneiras: 'pesada', botas: 'pesada' },
    lanceiro: { elmo: 'media', peitoral: 'media', ombreiras: 'media', perneiras: 'media' }, runico: { elmo: 'leve', peitoral: 'magica', ombreiras: 'magica', perneiras: 'magica' }, elite: { elmo: 'negra', peitoral: 'negra', ombreiras: 'negra', perneiras: 'pesada', bracadeiras: 'pesada' }, senhor: { elmo: 'negra', peitoral: 'negra', ombreiras: 'negra', bracadeiras: 'negra', luvas: 'negra', perneiras: 'negra', botas: 'negra' }
  };
  D.FATOR_SLOT = { elmo: .8, peitoral: 1.5, ombreiras: .8, bracadeiras: .7, luvas: .5, perneiras: 1, botas: .7 };
  D.CONSERVA = [['intacto', 'Intacto', .85, 1], ['usado', 'Usado', .6, .92], ['danificado', 'Danificado', .3, .72], ['severo', 'Severamente danificado', 1e-4, .45], ['inutil', 'Inutilizado', -1, 0]];

  // ---------- domínio (curva com retorno decrescente e teto)
  D.DOMINIO = ['Iniciante', 'Aprendiz', 'Experiente', 'Especialista', 'Mestre', 'Grão-mestre', 'Transcendental'];
  D.curva = (n, k = 2.6) => (1 - Math.exp(-n / k)) / (1 - Math.exp(-6 / k));
  // nível de 1 a 10. Um clicador muito rápido (8 por segundo) no nível 1 vale o mesmo que alguém do nível 10 só segurando o botão
  D.NIVEL = { max: 10, cliques: 8, teto: 14, vel: .11, velNpc: .03 };
  D.forcaNivel = (n) => (Math.min(10, Math.max(1, n)) - 1) / 9 * D.NIVEL.cliques; D.dominioDoNivel = (n) => Math.round((Math.min(10, Math.max(1, n)) - 1) * 6 / 9);
  D.escalaDominio = (n) => { const c = D.curva(n); return { prep: 1 - .1 * c, recup: 1 - .26 * c, vigor: 1 - .24 * c, estab: 1 + .32 * c, defesa: 1 + .22 * c, parry: 1 + .3 * c, enc: 1 - .3 * c, dano: 1 + .14 * c, infusao: 1 - .25 * c }; };

  // ---------- regras gerais e perfis
  D.REGRAS = {
    vigor: { max: 100, volta: 20, espera: .75 }, postura: { max: 100, volta: 15, espera: 1.8 }, fluxo: { max: 100, golpe: 8, aparo: 15, esquiva: 20, resposta: 12, confronto: 10, cai: 2, espera: 9 },
    buffer: .26, segura: .2, cargaMax: 1.1,
    // defesa no ritmo do combo: folga em segundos do nível 1 ao 10, quanto do intervalo entre os golpes separa um clique do outro, custo de vigor e quantas seguidas quebram o combo
    ritmo: { folga: [.07, .2], passo: .55, custo: 1.8, quebra: 3 },
    defesa: { cone: 1.35, aparo: .2, aparoDecai: .5, vigorBase: 5, vigorDano: .5, manter: 3.5, reduz: .86, perto: .33 },
    dash: { dur: .2, dist: 5.8, vigor: 6, rec: 1.1, inv: [0, .17], recup: .05, perfeita: .2, cargas: 2 },
    escapa: { vigor: 24, rec: 5 }, choque: { dur: .17, empurra: .8 },
    queda: { g: 20, chao: .5, levanta: .4, rola: .2 }, executa: { alc: 2.7, vida: .22, fura: .42, vira: .72, fim: 1.75, chefe: .35 },
    avanco: { alc: 22, livre: 14, cone: .5, vigor: 10, rec: 3, dur: [.26, .58], aviso: .07, curva: 3, lateral: 1.25, zig: 3, fim: 1.7, perde: 26 },
    riposte: { janela: .75 }, finta: { vigor: 6, volta: .16, rec: .5 },
    confronto: { modo: 'debate', chance: .55, dura: 2.7, batidas: [.3, .15], empurra: .08, distDebate: 3.5, recDebate: 7, tolerancia: .34, angulo: 1.05, distMax: 2.6, trocas: 7, batida: .74, batidaMin: .54, alvo: .62, bom: .17, otimo: .065, afoba: .55, vigor: 5, separa: 1.1, rec: 1.4 },
    quebra: { dur: 1.25, volta: 45, imune: 3 }, desarme: { dur: 6, imune: 8 },
    atordoa: { leve: .26, forte: .5, imune: 1.1, seq: 3 },
    sangra: { leve: .55, leveDur: 10, grave: 4.6, teto: 8, estanca: 2.1, cauteriza: 1.2, vigor: 12 },
    infusao: { fogo: { mana: 9, golpe: 4, dano: .28, armadura: .25, cor: 0xff7a28 } },
    ressonancia: { gasta: 9, dano: .12, vigor: .8, enc: .8 },
    corpo: { volta: .5, voltaEspera: 10 }, compMax: .12, raio: .36, golpeIgual: .8,
    // letalidade: 'brutal' decepa ao primeiro corte limpo em membro sem proteção; 'progressiva' exige o membro já enfraquecido; 'nenhuma' desliga
    letalidade: 'brutal'
  };
  D.PERFIS = { pve: { dano: 1, controle: 1, letalidade: 'progressiva' }, aberto: { dano: .8, controle: .75, letalidade: 'brutal' }, duelo: { dano: .8, controle: .7, letalidade: 'progressiva' }, competitivo: { dano: .7, controle: .6, letalidade: 'nenhuma' } };
  // profundidade de corte necessária por segmento (força do golpe: dano x fio x limpeza)
  D.CORTE = { neck_01: 15, Head: 24, spine_01: 32, spine_02: 36, upperarm: 11, lowerarm: 9, hand: 7, thigh: 19, calf: 14, foot: 11, parcial: .55, arco: 2.8, tronco: 1.55, abre: .4, soma: .7 };
  // corte real: a força do golpe é gasta em cada parte atravessada, na ordem em que a lâmina passa.
  // arco: ganho da katana; tronco: custo extra para rachar o tronco ao comprido; abre: fundura que expõe as vísceras; soma: quanto do corte anterior conta no seguinte
  D.MAGIA = { vaporiza: 26, estilhaca: 42, corpo: 95, congela: 1, queima: 3.2 };

  // ---------- relação entre elementos (encantamento contra encantamento e contra armadura)
  D.OPOSICAO = { fogo: { gelo: 1.3, agua: .7, vento: 1.1, terra: .9 }, agua: { fogo: 1.3, raio: .7 }, gelo: { vento: 1.1, fogo: .75 }, terra: { raio: 1.3, vento: .8 }, vento: { terra: 1.2 }, raio: { agua: 1.4, terra: .6 }, luz: { sombra: 1.3 }, sombra: { luz: 1.3 } };

  // ---------- quem pode interromper o quê (estado:fase -> ações)
  const T = 'ataque defesa dash avanco magia finta estanca saca tecnica'.split(' ');
  D.CANCELA = {
    livre: T, 'ataque:prep': ['finta', 'dash'], 'ataque:ativo': [], 'ataque:recup': ['dash', 'avanco', 'magia', 'defesa', 'ataque', 'tecnica'], carga: ['finta', 'dash', 'defesa'], defesa: ['ataque', 'dash', 'avanco', 'magia', 'saca', 'tecnica'], dash: [], 'dash:recup': ['ataque', 'defesa', 'magia', 'avanco', 'dash', 'tecnica'], impulso: [], 'impulso:carga': ['dash'], 'impulso:fim': ['magia', 'defesa', 'dash', 'ataque', 'tecnica'], avanco: [], 'avanco:fim': ['magia', 'defesa', 'dash', 'ataque', 'tecnica'],
    confronto: ['ataque', 'defesa', 'dash', 'finta', 'magia'], atordoado: [], quebra: [], // quem está apanhando só volta a agir quando a sequência acaba
     aparado: [], caido: ['dash'], voa: [], levanta: ['dash'], executa: [], executado: [], estanca: ['dash', 'defesa'], saca: ['dash', 'defesa'], 'saca:fim': T, magia: ['dash', 'defesa'], morto: []
  };
  if (typeof module !== 'undefined') module.exports = D;
})(typeof window !== 'undefined' ? window : globalThis);
