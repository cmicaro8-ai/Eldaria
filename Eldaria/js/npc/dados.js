// ELDÁRIA · moradores · DADOS: tudo o que se ajusta sem mexer na lógica (ofícios, atributos, emoções, necessidades, bens, leis)
(function (raiz) {
  const D = raiz.NPC_DADOS = {};
  D.HORA = 75; // segundos reais por hora do mundo (o relógio do jogo)
  D.ANDA = 1.25; // passo normal, m/s
  D.PER = ['coragem', 'medo', 'agressividade', 'inteligencia', 'empatia', 'lealdade', 'honestidade', 'ambicao', 'curiosidade', 'paciencia', 'impulsividade', 'autocontrole', 'sociabilidade', 'generosidade', 'desconfianca', 'disciplina', 'orgulho', 'companheirismo', 'independencia', 'sobrevivencia', 'respeito'];
  D.PERN = ['Coragem', 'Medo', 'Agressividade', 'Inteligência', 'Empatia', 'Lealdade', 'Honestidade', 'Ambição', 'Curiosidade', 'Paciência', 'Impulsividade', 'Autocontrole', 'Sociabilidade', 'Generosidade', 'Desconfiança', 'Disciplina', 'Orgulho', 'Companheirismo', 'Independência', 'Sobrevivência', 'Respeito às autoridades'];
  // emoção: [nome, meia-vida em horas do mundo]
  D.EMO = { felicidade: ['Felicidade', 3], tristeza: ['Tristeza', 14], raiva: ['Raiva', 1.6], medo: ['Medo', .8], panico: ['Pânico', .22], ansiedade: ['Ansiedade', 3], confianca: ['Confiança', 5], esperanca: ['Esperança', 6], gratidao: ['Gratidão', 8], surpresa: ['Surpresa', .08], curiosidade: ['Curiosidade', .5], frustracao: ['Frustração', 2], cansaco: ['Cansaço', 2], alivio: ['Alívio', 1], desconfianca: ['Desconfiança', 5], admiracao: ['Admiração', 3] };
  D.EMOK = Object.keys(D.EMO);
  // necessidade: 0 = satisfeita, 100 = urgente; [nome, quanto sobe por hora]
  D.NEC = { fome: ['Fome', 6], sede: ['Sede', 7], sono: ['Sono', 5.2], energia: ['Cansaço físico', 2.4], saude: ['Saúde', 0], seguranca: ['Segurança', 0], conforto: ['Conforto', 1.6], social: ['Companhia', 3], lazer: ['Lazer', 2.6], abrigo: ['Abrigo', 0], temperatura: ['Frio e chuva', 0], dinheiro: ['Dinheiro', 0] };
  D.NECK = Object.keys(D.NEC);
  // bens: [nome, preço de equilíbrio, reserva desejada por morador]
  D.BENS = { comida: ['Comida', 2, 6], lenha: ['Lenha', 1.5, 1.2], minerio: ['Minério', 3, .5], ferramenta: ['Ferramentas', 9, .25], pano: ['Pano', 6, .3], remedio: ['Remédio', 8, .3], pedra: ['Pedra', 2, .4] };
  // lugares do mundo que servem de posto de trabalho ou de descanso. Cada um é um modelo que o mapa já tem.
  D.LUGARES = {
    horta: /^(horta\d|espantalho)$/, lenha: /^(cepo|lenha|toras)$/, minerio: /^(minerio|carvao|vagonete)$/, pesca: /^(rede|bote|defumador)$/, banca: /^banca\d$/, poco: /^(poco|fonte|cocho)$/, banco: /^(banco|mesaFora)$/, treino: /^(treino|alvo|bonecos)$/, forja: /^ferraria$/, bicho: /^(galinheiro|chiqueiro|estabulo|feno|la)$/, roupa: /^(varal|tina|tear)$/, fogo: /^fogueira$/, reza: /^(capela|santuario|altar|cruz)$/, estudo: /^(biblio|quadro|estatua)$/, carga: /^(carroca|bau|celeiro)$/, jardim: /^jardim$/
  };
  // ofício: n nome; t traje; h turno; l onde trabalha; p pose; g ganho por hora; faz/usa bens por hora; luta 0 a 1; m magia; arma, armadura; ar = ao ar livre
  const O = D.OFICIOS = {
    lavrador: { n: 'lavrador', h: [6, 16], l: ['horta'], p: 'Farm_Harvest', faz: { comida: 5.2 }, ar: 1, luta: .12, desg: 1 },
    pescador: { n: 'pescador', h: [5, 14], l: ['pesca'], p: 'Farm_Harvest', faz: { comida: 5.2 }, ar: 1, luta: .15 },
    pastor: { n: 'pastor', h: [6, 17], l: ['bicho'], p: 'Idle_FoldArms_Loop', faz: { comida: 3.4, pano: .15 }, ar: 1, luta: .2 },
    tratador: { n: 'tratador', h: [6, 16], l: ['bicho'], p: 'Farm_Harvest', faz: { comida: 2.6 }, ar: 1, luta: .1 },
    moleiro: { n: 'moleiro', h: [6, 15], l: ['carga'], p: 'Walk_Carry_Loop', faz: { comida: 5 }, luta: .1 },
    padeiro: { n: 'padeiro', h: [4, 13], l: ['carga'], p: 'Interact', faz: { comida: 5.5 }, usa: { lenha: .3 }, luta: .08 },
    cozinheiro: { n: 'cozinheiro', h: [8, 20], l: ['carga'], p: 'Interact', faz: { comida: 3 }, usa: { lenha: .3 }, luta: .08 },
    lenhador: { n: 'lenhador', h: [7, 16], l: ['lenha'], p: 'TreeChopping_Loop', faz: { lenha: 2.2 }, ar: 1, luta: .35, desg: 1 },
    mineiro: { n: 'mineiro', h: [7, 16], l: ['minerio'], p: 'TreeChopping_Loop', faz: { minerio: 1.1, pedra: .8 }, luta: .3, desg: 1 },
    ferreiro: { n: 'ferreiro', h: [7, 18], l: ['forja'], p: 'TreeChopping_Loop', faz: { ferramenta: .55 }, usa: { minerio: .9, lenha: .5 }, luta: .4, loja: 1 },
    alfaiate: { n: 'costura', h: [8, 17], l: ['roupa'], p: 'Interact', faz: { pano: .7 }, luta: .06 },
    botica: { n: 'boticário', h: [8, 18], l: ['jardim'], p: 'Interact', faz: { remedio: .7 }, luta: .08, cura: 1, loja: 1 },
    curandeiro: { n: 'curandeiro', t: 'botica', h: [8, 18], l: ['jardim', 'horta'], p: 'Farm_Harvest', faz: { remedio: .5 }, luta: .1, cura: 1, m: .5 },
    mercador: { n: 'comércio', h: [8, 18], l: ['banca', 'carga'], p: 'Idle_Talking_Loop', luta: .12, loja: 1 },
    taverneiro: { n: 'taverneiro', h: [10, 24], l: ['banco'], p: 'Idle_Talking_Loop', luta: .2, loja: 1, folga: 3 },
    bardo: { n: 'música', h: [14, 23], l: ['fogo', 'banco'], p: 'Idle_Talking_Loop', luta: .1 },
    cliente: { n: 'telhadista', h: [7, 15], l: ['carga', 'lenha'], p: 'Fixing_Kneeling', luta: .2, obra: 1 },
    construtor: { n: 'construção', t: 'mineiro', h: [7, 16], l: ['lenha', 'carga'], p: 'Fixing_Kneeling', faz: { pedra: .5 }, luta: .28, obra: 1, ar: 1 },
    estudioso: { n: 'estudos', h: [9, 18], l: ['estudo', 'banco'], p: 'Sitting_Idle_Loop', luta: .08, m: .35 },
    mago: { n: 'magia', h: [9, 18], l: ['treino', 'reza', 'estudo'], p: 'Spell_Simple_Idle_Loop', luta: .6, m: 1, arma: 'punhos', armadura: 'nenhuma', treina: 1 },
    monge: { n: 'mosteiro', h: [5, 16], l: ['reza', 'horta'], p: 'Idle_FoldArms_Loop', faz: { comida: 1.4, remedio: .1 }, luta: .15, cura: .5 },
    guarda: { n: 'guarda', h: [6, 18], l: ['ronda'], p: 'Idle_Loop', luta: .8, arma: 'katana', armadura: 'guarda', lei: 1, ar: 1, treina: 1 },
    cavaleiro: { n: 'cavalaria', h: [7, 18], l: ['ronda'], p: 'Idle_Loop', luta: .95, arma: 'katana', armadura: 'capitao', lei: 1, treina: 1 },
    guerreiro: { n: 'espada', t: 'cavaleiro', h: [8, 17], l: ['treino'], p: 'treina', luta: .85, arma: 'katana', armadura: 'couro', treina: 1, ar: 1 },
    cacador: { n: 'caça', t: 'viajante', h: [5, 13], l: ['fogo', 'lenha'], p: 'Interact', faz: { comida: 3.6, pano: .1 }, luta: .5, arma: 'katana', armadura: 'trapos', ar: 1 },
    aventureiro: { n: 'aventura', t: 'viajante', h: [9, 17], l: ['treino', 'fogo'], p: 'treina', luta: .7, arma: 'katana', armadura: 'patrulha', treina: 1, ar: 1 },
    mensageiro: { n: 'recados', t: 'viajante', h: [7, 17], l: ['banca', 'banco', 'poco'], p: 'Idle_Talking_Loop', luta: .2, recado: 1, ar: 1 },
    lavadeira: { n: 'lavagem de roupa', t: 'morador', h: [7, 15], l: ['roupa', 'poco'], p: 'Farm_Harvest', faz: { pano: .25 }, luta: .08, ar: 1 },
    aguadeiro: { n: 'água', t: 'morador', h: [6, 14], l: ['poco'], p: 'Interact', luta: .1, ar: 1 },
    nobre: { n: 'nobreza', h: [10, 17], l: ['estudo', 'banco', 'jardim'], p: 'Idle_Talking_Loop', luta: .15 },
    convidado: { n: 'nobreza', t: 'nobre', h: [0, 24], l: ['banco'], p: 'Sitting_Idle_Loop', luta: .15, fica: 90 }, // o banquete do castelo do rio não para
    governante: { n: 'governo', t: 'nobre', h: [8, 17], l: ['estudo', 'banco'], p: 'Idle_FoldArms_Loop', luta: .2, governa: 1 },
    rei: { n: 'coroa', h: [9, 12], l: ['estudo'], p: 'Sitting_Idle_Loop', luta: .4, governa: 1 }, rainha: { n: 'coroa', h: [9, 18], l: ['estudo'], p: 'Idle_FoldArms_Loop', luta: .3, governa: 1 },
    jardineiro: { n: 'jardim', h: [7, 15], l: ['jardim', 'horta'], p: 'Farm_Harvest', faz: { remedio: .15 }, ar: 1, luta: .08 },
    viajante: { n: 'estrada', h: [7, 18], l: ['fogo'], p: 'Idle_Loop', luta: .3, estrada: 1 }, carroceiro: { n: 'transporte', h: [5, 20], l: ['carga'], p: 'Driving_Loop', luta: .15, estrada: 1 }
  };
  // quem era só "morador" ganha um ofício conforme a terra em que vive: [ofício, peso]
  const base = [['lavrador', 3], ['construtor', 1], ['lavadeira', 1], ['aguadeiro', .6], ['curandeiro', .5], ['guerreiro', .5], ['mensageiro', .4], ['cacador', .8], ['aventureiro', .3]];
  D.VOCACAO = { capital: [['lavrador', 4.5], ['padeiro', 1.3], ['cozinheiro', .6], ['construtor', 1.2], ['lavadeira', 1], ['aguadeiro', .7], ['curandeiro', .5], ['guerreiro', 1], ['mensageiro', .5], ['alfaiate', .6], ['lenhador', .7], ['ferreiro', .2], ['aventureiro', .5], ['mercador', .4]], serra: [['pastor', 2.5], ...base], lavoura: [['lavrador', 4], ...base], mina: [['mineiro', 2], ...base], mata: [['lenhador', 2], ['cacador', 1], ...base], brejo: [['pescador', 4], ...base], mar: [['pescador', 4], ...base], norte: [['lenhador', 1.4], ['cacador', 2], ...base], cinza: [['estudioso', .5], ['mineiro', 1], ...base], monte: [['monge', 1], ...base], sombra: [['mago', .8], ...base], posto: [['mercador', .6], ['cacador', 1], ...base], geral: base };
  D.FACCOES = { coroa: 'Coroa de Valdoria', povo: 'Povo das vilas', guilda: 'Guilda dos mercadores', magos: 'Círculo dos magos', fe: 'Ordem do Corvo', estrada: 'Gente da estrada' };
  D.FACDE = { rei: 'coroa', rainha: 'coroa', governante: 'coroa', guarda: 'coroa', cavaleiro: 'coroa', nobre: 'coroa', convidado: 'coroa', mercador: 'guilda', carroceiro: 'guilda', mensageiro: 'guilda', mago: 'magos', estudioso: 'magos', monge: 'fe', viajante: 'estrada', bardo: 'estrada', aventureiro: 'estrada' };
  // relações entre facções, de -1 a 1 (só pares que importam)
  D.FACREL = { 'coroa|guilda': .4, 'coroa|magos': -.1, 'coroa|fe': .3, 'coroa|povo': .2, 'guilda|povo': .1, 'magos|fe': -.2, 'fe|povo': .5, 'estrada|guilda': .2 };
  D.SOBRENOMES = ['Alverne', 'Barreto', 'Corvino', 'Dantas', 'Esteves', 'Falcão', 'Guerra', 'Hortelão', 'Ilhéu', 'Jardim', 'Leitão', 'Machado', 'Neves', 'Oliva', 'Pedreira', 'Quental', 'Ribas', 'Serrano', 'Tavares', 'Urze', 'Valadão', 'Ximenes', 'Zarco', 'Brandão', 'Castanho', 'Ferraz', 'Lobato', 'Moleiro', 'Pinho', 'Salgueiro', 'Teixo', 'Vilar', 'Carvalho', 'Freixo', 'Matoso', 'Penedo', 'Rosal', 'Sobral', 'Torres', 'Vinhal'];
  // leis: gravidade, multa. "bravo" muda por território
  D.CRIMES = { agressao: ['Agressão', 2, 40], morte: ['Morte de morador', 6, 260], destruicao: ['Destruição de casas', 3, 90], ameaca: ['Ameaça com arma', 1, 10], roubo: ['Roubo', 2, 35] };
  D.LEIS = { capital: 1.3, norte: 1.1, sombra: .6, brejo: .7, posto: .9 };
  D.NIVEIS = [[25, 75], [75, 150]]; // níveis 0→1→2 de simulação, em metros
  raiz.NPC_DADOS = D; if (typeof module !== 'undefined') module.exports = D; void O;
})(typeof window !== 'undefined' ? window : globalThis);
