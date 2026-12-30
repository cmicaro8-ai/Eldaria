// ELDÁRIA · VIDA NA FLORESTA (níveis 1 a 10) · SÓ DADOS. Tudo o que é número, nome ou regra de progressão mora aqui;
// a lógica está em sobrevive.js, as telas em sobrevive_tela.js e o treino em tutorial.js. Mudar o equilíbrio = mudar este arquivo.
window.SOBREVIVE_DADOS = (function () {
  const D = {};
  // ---------- experiência. XP[n] = quanto falta do nível n para o n+1. Fora da tabela vale a fórmula
  D.NIVEL_MAX = 10;
  D.XP = { 1: 500, 2: 600, 3: 900, 4: 1400, 5: 2100, 6: 2900, 7: 3900, 8: 5100, 9: 6500 };
  D.xpPara = (n) => D.XP[n] || 500 + 100 * (n - 1) * (n - 1);
  D.pontos = (n) => 10 * (n - 1); // recebidos ao chegar no nível n
  // repetir a mesma caça rende menos: a partir da 6ª do mesmo tipo em pouco tempo, e quando o inimigo já é fraco demais
  D.REPETE = { livres: 6, queda: .15, minimo: .25, recupera: 75 }; // recupera = segundos para "esquecer" uma caça
  D.FRACO = { folga: 2, queda: .22, minimo: .1 }; // por nível acima da folga
  D.FORTE = { ganho: .06, teto: 1.3 }; // vencer alguém acima do próprio nível paga um pouco mais

  // ---------- atributos. teto(n) = quanto cada um pode crescer no nível n; custo(k) = preço do próximo aumento
  D.teto = (n) => 2 * n; D.custo = (k) => k + 1;
  const p = (x) => (x > 0 ? '+' : '') + Math.round(x * 100) + '%';
  D.ATRIB = {
    forca: { nome: 'Força', desc: 'Golpes mais pesados, que ferem e desequilibram mais.', dano: (k) => .05 * k, impacto: (k) => .035 * k, folego: (k) => .012 * k, mostra: (k, A) => [['Dano físico', p(A.dano(k))], ['Desequilíbrio', p(A.impacto(k))], ['Fôlego gasto ao bater', '-' + Math.round(A.folego(k) * 100) + '%']] },
    vitalidade: { nome: 'Vitalidade', desc: 'Mais vida e um corpo que se refaz melhor.', vida: (k) => 8 * k, cura: (k) => .06 * k, sangue: (k) => .02 * k, mostra: (k, A, B) => [['Vida máxima', B.vida + A.vida(k)], ['Recuperação de vida', (B.cura + A.cura(k)).toFixed(1) + '/s'], ['Perda por sangramento', '-' + Math.round(A.sangue(k) * 100) + '%']] },
    mana: { nome: 'Mana', desc: 'Mais energia para a magia, que volta mais rápido. Só vale depois do despertar, no nível 5.', mana: (k) => 9 * k, volta: (k) => .12 * k, mostra: (k, A, B) => [['Mana máxima', B.mana + A.mana(k)], ['Recuperação de mana', (B.volta + A.volta(k)).toFixed(1) + '/s']] },
    agilidade: { nome: 'Agilidade', desc: 'Corpo mais leve: andar, atacar e esquivar. Tem limite.', anda: (k) => Math.min(.14, .007 * k), ataque: (k) => Math.min(.16, .008 * k), dash: (k) => Math.min(.24, .012 * k), folego: (k) => Math.min(.3, .015 * k), mostra: (k, A) => [['Velocidade', '+' + (A.anda(k) * 100).toFixed(1).replace('.', ',') + '%'], ['Velocidade de ataque', p(A.ataque(k))], ['Espera do dash', '-' + Math.round(A.dash(k) * 100) + '%'], ['Volta do vigor', p(A.folego(k))]] },
    defesa: { nome: 'Defesa', desc: 'O corpo aprende a receber o golpe e continuar de pé.', reduz: (k) => Math.min(.36, .018 * k), firme: (k) => Math.min(.4, .02 * k), mostra: (k, A) => [['Dano recebido', '-' + Math.round(A.reduz(k) * 100) + '%'], ['Postura perdida', '-' + Math.round(A.firme(k) * 100) + '%']] },
    espada: { nome: 'Técnica de Espada', desc: 'Precisão do corte. Alguns movimentos só podem ser aprendidos com ela.', dano: (k) => .025 * k, certeiro: (k) => .02 + .008 * k, mostra: (k, A) => [['Dano com a espada', p(A.dano(k))], ['Chance de golpe certeiro', Math.round(A.certeiro(k) * 100) + '%']] },
    elemental: { nome: 'Controle Elemental', desc: 'Magia mais forte, mais barata e com efeito mais longo.', nivel: 5, trava: 'Desperta com o elemento, no nível 5', dano: (k) => .045 * k, custo: (k) => Math.min(.24, .012 * k), dura: (k) => .02 * k, mostra: (k, A) => [['Dano mágico', p(A.dano(k))], ['Custo de mana', '-' + Math.round(A.custo(k) * 100) + '%'], ['Duração dos efeitos', p(A.dura(k))]] }
  };
  D.BASE = { vida: 100, mana: 50, cura: .8, volta: 1.6 }; // corpo de nível 1, sem nenhum ponto

  // ---------- equipamento: o que a caça e os goblins deixam vira couro no corpo e fio na lâmina
  D.EQUIP = {
    couro: { nome: 'Couro no traje', desc: 'Tiras de couro por baixo da roupa.', mat: 'couro', custo: [4, 8, 14], nivel: [1, 4, 7], reduz: .05, mostra: (n) => 'Dano recebido -' + n * 5 + '%' },
    fio: { nome: 'Fio da espada', desc: 'Aço bom dos goblins, batido e afiado no fio da lâmina.', mat: 'aco', custo: [3, 6, 10, 15], nivel: [2, 4, 6, 8], dano: .06, mostra: (n) => 'Dano com a espada +' + n * 6 + '%' }
  };
  D.MAT = { carne: 'Carne', couro: 'Couro', aco: 'Aço' };
  D.CARNE = { cura: 45, espera: 12 };

  // ---------- inimigos. esp = corpo e golpes (js/mundo/bestiario.js e povos.js); o resto é só desta região.
  // hp no nível de cima da faixa 'nv[0]'; cresce 'cresce' por nível. kD = força do golpe. def = parte do dano que ele não sente
  D.INIMIGOS = {
    coelho: { nome: 'Coelho', nv: [1, 1], hp: 16, xp: 8, def: 0, vel: 6, ve: 6, tipo: 'manso', deixa: { carne: [1, .7] } },
    ovelha: { esp: 'svOvelha', nome: 'Ovelha', nv: [1, 2], hp: 46, cresce: .12, xp: 15, def: 0, vel: 5, ve: 7, tipo: 'manso', deixa: { carne: [1, 1], couro: [1, .5] } },
    porco: { esp: 'svPorco', nome: 'Porco selvagem', nv: [1, 3], hp: 62, cresce: .12, xp: 20, def: .04, vel: 4.8, ve: 6, tipo: 'reage', kD: .5, deixa: { carne: [2, 1], couro: [1, .35] } },
    javali: { esp: 'javali', nome: 'Javali', nv: [2, 5], hp: 105, cresce: .12, xp: 25, def: .1, vel: 6, ve: 10, tipo: 'territorio', kD: .62, deixa: { carne: [2, 1], couro: [1, .8] } },
    urso: { esp: 'urso', nome: 'Urso', nv: [7, 9], hp: 400, cresce: .1, xp: 200, def: .16, vel: 5.4, ve: 13, tipo: 'agressivo', kD: .72, deixa: { carne: [4, 1], couro: [4, 1] } },
    goblin: { esp: 'goblin', nome: 'Goblin fraco', nv: [2, 4], hp: 82, cresce: .13, xp: 30, def: .02, vel: 4.3, ve: 15, tipo: 'agressivo', kD: .85, dominio: 0, deixa: { aco: [1, .55] } },
    arqueiro: { esp: 'goblinA', nome: 'Goblin arqueiro', nv: [3, 6], hp: 70, cresce: .13, xp: 38, def: 0, vel: 4.2, ve: 20, tipo: 'agressivo', kD: .75, dominio: 0, deixa: { aco: [1, .6] } },
    guerreiro: { esp: 'svGuerreiro', nome: 'Goblin guerreiro', nv: [4, 7], hp: 150, cresce: .13, xp: 55, def: .1, vel: 4.6, ve: 17, tipo: 'agressivo', kD: 1.1, dominio: 1, deixa: { aco: [2, .8] } },
    veterano: { esp: 'svVeterano', nome: 'Goblin veterano', nv: [7, 10], hp: 270, cresce: .12, xp: 90, def: .18, vel: 4.8, ve: 18, tipo: 'agressivo', kD: 1.45, dominio: 2, deixa: { aco: [3, 1], couro: [1, .4] } }
  };
  // onde vivem (posição na floresta), quantos, e de quanto em quanto tempo o lugar volta a ter vida. min = nível em que passam a aparecer
  D.LUGARES = [
    { id: 'pasto', p: [82, 96], r: 9, L: { ovelha: 3 }, volta: 110 }, { id: 'clareira', p: [101, 30], r: 9, L: { coelho: 3 }, volta: 90 }, { id: 'riacho', p: [146, 22], r: 8, L: { porco: 2 }, volta: 110 },
    { id: 'trilhaS', p: [20, 118], r: 9, L: { coelho: 2, ovelha: 1 }, volta: 100 }, { id: 'brejo', p: [150, 128], r: 8, L: { porco: 2 }, volta: 120 }, { id: 'leste', p: [58, 24], r: 8, L: { javali: 1 }, volta: 130 },
    { id: 'raizes', p: [132, -34], r: 9, L: { javali: 2 }, volta: 150 }, { id: 'bichos', p: [-14, 112], r: 8, L: { goblin: 2 }, volta: 140 }, { id: 'encontro', p: [58, -14], r: 8, L: { goblin: 2 }, volta: 140 },
    { id: 'pedras', p: [4, -6], r: 8, L: { goblin: 2, arqueiro: 1 }, volta: 160, min: 2 }, { id: 'norte', p: [38, -92], r: 9, L: { guerreiro: 1, goblin: 2 }, volta: 180, min: 3 }, { id: 'oeste', p: [-70, 146], r: 9, L: { javali: 2 }, volta: 150, min: 3 },
    { id: 'ruina', p: [-34, -146], r: 9, L: { guerreiro: 2, arqueiro: 1 }, volta: 190, min: 5 }, { id: 'campo', p: [-104, -112], r: 13, L: { veterano: 1, guerreiro: 2, arqueiro: 1 }, volta: 220, min: 6 }, { id: 'vigia', p: [-148, 10], r: 9, L: { veterano: 1, arqueiro: 1 }, volta: 200, min: 6 },
    { id: 'fundo', p: [-148, -60], r: 8, L: { veterano: 2 }, volta: 220, min: 7 }, { id: 'toca', p: [146, -112], r: 6, L: { urso: 1 }, volta: 300, min: 4 }
  ];
  // a mata do oeste só se abre no nível 6; a floresta inteira só deixa sair no 10
  D.LIMITE = { oeste: -58, nivelOeste: 6, nivelSaida: 10 };

  // ---------- técnicas do corpo. Cada nível tem requisito (nivel, uso, atributo), preço e o que muda de verdade
  D.FISICAS = {
    espada: { nome: 'Técnica de espada', usa: 'Acertar golpes com a espada', N: [
      { txt: 'Dois cortes simples em sequência.', combo: 2, vel: -.1 },
      { nivel: 2, uso: 40, pt: 3, txt: 'Terceiro corte na sequência.', combo: 3, vel: -.06 },
      { nivel: 3, uso: 110, pt: 5, at: ['espada', 3], txt: 'Quarto golpe, a Queda da lâmina, e cortes mais rápidos.', combo: 4, vel: -.02 },
      { nivel: 5, uso: 230, pt: 8, at: ['espada', 5], txt: 'Sequência completa e a técnica Meia-lua (tecla 1).', combo: 9, vel: .02, tec: 1 },
      { nivel: 7, uso: 420, pt: 12, at: ['espada', 8], txt: 'Coluna Ascendente (tecla 2) e golpes mais rápidos.', combo: 9, vel: .06, tec: 2 },
      { nivel: 9, uso: 700, pt: 16, at: ['espada', 11], txt: 'Chuva de Cortes (tecla 3).', combo: 9, vel: .1, tec: 3 } ] },
    dash: { nome: 'Dash', usa: 'Usar o dash durante uma luta', N: [
      { txt: 'Curto, um de cada vez, com espera longa.', dist: 3.8, rec: 2.2, cargas: 1, vigor: 15 },
      { nivel: 2, uso: 20, pt: 3, txt: 'Vai mais longe e cansa menos.', dist: 4.4, rec: 1.85, cargas: 1, vigor: 13 },
      { nivel: 4, uso: 60, pt: 6, at: ['agilidade', 4], txt: 'Dois dashes seguidos.', dist: 4.8, rec: 1.7, cargas: 2, vigor: 11 },
      { nivel: 6, uso: 130, pt: 9, at: ['agilidade', 7], txt: 'Recupera mais rápido.', dist: 5.3, rec: 1.4, cargas: 2, vigor: 9 },
      { nivel: 8, uso: 240, pt: 13, at: ['agilidade', 10], txt: 'Movimento de mestre: longo, leve e pronto de novo quase na hora.', dist: 5.8, rec: 1.15, cargas: 2, vigor: 7 } ] },
    defesa: { nome: 'Defesa com a espada', usa: 'Bloquear ou aparar golpes', N: [
      { txt: 'Segura parte do golpe. O tempo do aparo é curto.', aparo: .13, reduz: .68 },
      { nivel: 2, uso: 15, pt: 3, txt: 'Bloqueio mais firme.', aparo: .145, reduz: .74 },
      { nivel: 4, uso: 50, pt: 6, at: ['defesa', 4], txt: 'Mais tempo para aparar.', aparo: .165, reduz: .79 },
      { nivel: 6, uso: 110, pt: 9, at: ['defesa', 7], txt: 'Quase nada passa pela guarda.', aparo: .185, reduz: .83 },
      { nivel: 8, uso: 200, pt: 13, at: ['defesa', 10], txt: 'Guarda perfeita.', aparo: .2, reduz: .87 } ] },
    impulso: { nome: 'Impulso (E)', usa: 'Alcançar um inimigo com o impulso', N: [
      { txt: 'Avanço curto até o inimigo.', rec: 7, alc: 9, pot: .25 },
      { nivel: 3, uso: 15, pt: 4, txt: 'Mais alcance e menos espera.', rec: 5.8, alc: 12, pot: .45 },
      { nivel: 6, uso: 45, pt: 8, at: ['agilidade', 5], txt: 'Segurar a tecla carrega bem mais força.', rec: 4.6, alc: 16, pot: .7 },
      { nivel: 9, uso: 100, pt: 14, at: ['agilidade', 9], txt: 'Carga completa.', rec: 3.6, alc: 20, pot: 1 } ] },
    salto: { nome: 'Pulo duplo', usa: '', N: [
      { txt: 'Ainda não aprendido.', on: 0 },
      { nivel: 7, uso: 0, pt: 12, at: ['agilidade', 7], txt: 'Um segundo pulo no ar.', on: 1 } ] }
  };

  // ---------- magias. Cada elemento tem a própria árvore, da mais simples à mais forte.
  // base = quanto da força original a magia tem no nível 1 da habilidade; sobe = o que cada evolução melhora (só o que combina com ela).
  // abre = nível do personagem e preço para aprender. mana = custo real em relação à barra desta fase
  const M = (id, abre, sobe, o = {}) => ({ id, abre, sobe, max: o.max || 5, dano: o.dano ?? .6, mana: o.mana ?? 1, rec: o.rec ?? 1.3, ...o });
  D.ARVORES = {
    fogo: { nome: 'Fogo', frase: 'Rápido e agressivo. Queima o que toca.', L: [
      M('orbe', [5, 0], { dano: 1, velocidade: 1, mana: 1 }), M('sopro', [5, 10], { dano: 1, alcance: 1, area: 1 }), M('passo', [6, 12], { alcance: 1, recarga: 1 }), M('escudo', [6, 14], { resistencia: 1.5, duracao: 1 }),
      M('lanca', [7, 20], { dano: 1, conjuracao: 1, mana: 1 }, { dano: .55, mana: .8 }), M('laminas', [8, 26], { dano: 1, velocidade: 1 }, { dano: .5, mana: .7 }), M('muralha', [9, 32], { resistencia: 1.5, duracao: 1 }, { mana: .7 }) ] },
    agua: { nome: 'Água', frase: 'Controle e fluidez. Empurra, prende e protege.', L: [
      M('adisparo', [5, 0], { dano: 1, velocidade: 1, mana: 1 }), M('alamina', [5, 10], { dano: 1, area: 1, recarga: 1 }), M('apasso', [6, 12], { alcance: 1, recarga: 1 }), M('aveu', [6, 14], { resistencia: 1.5, duracao: 1 }, { mana: .8 }),
      M('alanca', [7, 20], { dano: 1, alcance: 1, mana: 1 }, { dano: .55, mana: .75 }), M('aprisao', [8, 26], { duracao: 1.5, recarga: 1 }, { mana: .75 }), M('aredemoinho', [9, 32], { dano: 1, area: 1, duracao: 1 }, { dano: .5, mana: .7 }) ] },
    terra: { nome: 'Terra', frase: 'Peso e firmeza. Bate de perto e aguenta mais.', L: [
      M('tprojetil', [5, 0], { dano: 1, velocidade: 1, mana: 1 }), M('tpunho', [5, 10], { dano: 1, area: 1, recarga: 1 }), M('tpele', [6, 12], { resistencia: 1.5, duracao: 1 }, { mana: .8 }), M('tespinho', [6, 14], { dano: 1, alcance: 1 }),
      M('tmartelo', [7, 20], { dano: 1, area: 1, conjuracao: 1 }, { dano: .55, mana: .75 }), M('tmuralha', [8, 26], { resistencia: 1.5, duracao: 1 }, { mana: .7 }), M('tprisao', [9, 32], { duracao: 1.5, dano: 1 }, { dano: .5, mana: .75 }) ] },
    vento: { nome: 'Vento', frase: 'Velocidade e distância. Barato e difícil de alcançar.', L: [
      M('vcorte', [5, 0], { dano: 1, velocidade: 1, recarga: 1 }), M('vprojetil', [5, 10], { dano: 1, velocidade: 1, mana: 1 }), M('vpasso', [6, 12], { alcance: 1, recarga: 1 }), M('vbarreira', [6, 14], { resistencia: 1.5, duracao: 1 }, { mana: .85 }),
      M('vlaminas', [7, 20], { dano: 1, velocidade: 1, mana: 1 }, { dano: .5, mana: .75 }), M('vexplosao', [8, 26], { dano: 1, area: 1 }, { dano: .55, mana: .75 }), M('vtornado', [9, 32], { dano: 1, duracao: 1, area: 1 }, { dano: .5, mana: .7 }) ] }
  };
  // evoluir a habilidade: domínio pelo uso + nível do personagem + pontos. [domínio, nível, pontos]
  // magias de apoio: não ferem direto, então o domínio vem de lançá-las com um inimigo por perto
  D.APOIO = new Set(['passo', 'escudo', 'muralha', 'apasso', 'aveu', 'aredemoinho', 'tpele', 'tmuralha', 'vpasso', 'vbarreira', 'vtornado']);
  D.EVOLUI = [null, [0, 5, 0], [30, 5, 5], [80, 6, 8], [170, 8, 12], [320, 9, 18]];
  D.ROT = { dano: 'Dano', velocidade: 'Velocidade', mana: 'Custo de mana', alcance: 'Alcance', area: 'Área', recarga: 'Recarga', resistencia: 'Resistência', duracao: 'Duração', conjuracao: 'Tempo de conjuração' };

  // ---------- tarefas da vida na mata: pagam uma vez só e nunca voltam
  D.TAREFAS = [
    { id: 'carne', nv: 1, txt: 'Consiga comida: 4 carnes', de: 'carne', n: 4, xp: 120 }, { id: 'treino', nv: 1, txt: 'Acerte 30 golpes de espada', de: 'golpe', n: 30, xp: 100 }, { id: 'couro', nv: 1, txt: 'Reforce o traje com couro, no baú da cabana', de: 'eq_couro', n: 1, xp: 140 },
    { id: 'javali', nv: 2, txt: 'Vença 3 javalis', de: 'javali', n: 3, xp: 180 }, { id: 'goblin1', nv: 2, txt: 'Vença 5 goblins fracos', de: 'goblin', n: 5, xp: 240 }, { id: 'aparo', nv: 3, txt: 'Apare 5 golpes no tempo certo', de: 'aparo', n: 5, xp: 260 },
    { id: 'fio', nv: 3, txt: 'Afie a espada com aço dos goblins, no baú da cabana', de: 'eq_fio', n: 1, xp: 300 }, { id: 'guerreiro', nv: 4, txt: 'Vença 4 goblins guerreiros', de: 'guerreiro', n: 4, xp: 520 }, { id: 'elemento', nv: 5, txt: 'Leia o livro de magia na cabana', de: 'elemento', n: 1, xp: 300 },
    { id: 'magia', nv: 5, txt: 'Acerte 25 magias', de: 'magia', n: 25, xp: 650 }, { id: 'oeste', nv: 6, txt: 'Explore a mata do oeste', de: 'oeste', n: 1, xp: 500 }, { id: 'veterano', nv: 7, txt: 'Vença 4 goblins veteranos', de: 'veterano', n: 4, xp: 1300 },
    { id: 'urso', nv: 7, txt: 'Vença o urso da toca', de: 'urso', n: 1, xp: 1400 }, { id: 'evolui', nv: 8, txt: 'Leve uma habilidade ao nível 4', de: 'hab4', n: 1, xp: 1700 }, { id: 'campo', nv: 9, txt: 'Limpe o velho acampamento', de: 'l_campo', n: 1, xp: 2300 }
  ];
  return D;
})();
