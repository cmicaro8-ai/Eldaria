# Eldária • Áudio

Abra index.html e clique para entrar. É no clique que o navegador libera o som. Tudo toca dos arquivos da própria pasta, sem internet e sem servidor.

## Como ouvir rápido

1. Tecla 2 e botão esquerdo segurado: a Lança da Ascensão carrega. O personagem recita os versos enquanto a carga cresce e grita o nome do poder ao soltar.
2. Pausa → Vozes e volumes → **Voz das invocações**: Jovem · intensa, Jovem · calma e confiante, Guerreiro · grave, Maga · feminina.
3. No mesmo lugar, **Grave (explosões e impactos)** regula o peso das batidas. Com caixa pequena de notebook, use fone para sentir o grave.
4. Pausa → Magia: tremor, cinemática e **Reduzir clarões**, que também desliga o quadro preto e branco dos impactos.

## O que há no banco

1364 clipes em 51 pacotes: 762 falas em japonês e 602 efeitos, camadas de ambiente e músicas.

- **Espada:** 10 choques, 8 cortes, 8 passagens de lâmina, trava de lâminas, aparo, saque, guarda, rajada de avanço e golpe de técnica.
- **Explosão em camadas:** estalo, corpo, grave abaixo de 60 Hz, pedras caindo e eco distante. São cinco tamanhos, escolhidos pela força do poder. A distância atrasa e escurece o som.
- **Poder grande:** o ar é sugado, o som some por um terço de segundo e só então vem o golpe.
- **Música:** 32 temas, um para cada lugar e situação (lista abaixo). Depois de um tema calmo vem um tempo de silêncio, só com o som do lugar. Luta corta na hora, e o tema do lugar volta de onde parou.
- **Lugares:** 13 leitos contínuos (mata do rei demônio, castelo, masmorra, caverna, neve, porto, pântano, cinzas, cemitério, catedral, taverna, ferraria e moscas) e sons soltos que chegam de longe ou pelas costas: gritos, choro, riso, sussurros, correntes, corvos, corujas e feras.
- **Criaturas:** 25 espécies com voz própria para chamar, atacar, sentir dor e morrer. Vaca, cabra, ovelha, porco, galinha, cavalo, veado, raposa e lobo também fazem som.
- **Corpo:** com pouca vida o coração bate e o mundo fica abafado. Debaixo d'água também abafa.
- **Vozes:** cada voz recita versos próprios em cada magia e tem gritos de ataque, esquiva, aparo, dano, começo e fim de luta. Moradoras e idosos têm vozes próprias.

## Como funciona

- dados/som_indice.js traz a tabela dos clipes. Os outros dados/som_*.js trazem os sons (Ogg Opus nos efeitos e na música, Ogg Vorbis nas falas) e só são lidos quando fazem falta. O jogo guarda até 170 MB de som já aberto e solta o que não usa.
- Nenhum som é interrompido para dar lugar a outro. Quando há sons demais, os novos e menos importantes é que não entram.
- js/maestro.js escolhe o tema, o leito do lugar, os sons soltos e as vozes das criaturas. Cada música é um arquivo aberto só enquanto toca.
- O mixer fica no começo da parte de áudio de js/jogo.js. js/marcial/combate.js e js/npc/som.js só pedem os sons.
- Receitas de mixagem, textos das falas e geração dos pacotes: ferramentas/audio, no código-fonte.
- Fontes e licenças: audio/CREDITOS.txt.

## O que foi conferido

Volume, grave, brilho e silêncio no fim de cada clipe foram medidos por programa e comparados com os vídeos de referência. testes/maestro.js visita 18 lugares e simula luta, chefe, pouca vida, morte e amanhecer, e confere o tema de cada um. A pronúncia de parte das falas passou por transcrição automática. Nenhuma pessoa ouviu o resultado antes da entrega: o equilíbrio de volumes ainda depende do seu ouvido.

## Que música toca onde

| Lugar ou momento | Tema |
|---|---|
| Tela de título e chegada | A Dragon's Lullaby |
| Campos e estradas | Path Through The Mountains, Balefire |
| Noite | Sonata ao Luar, 1º movimento (Beethoven) |
| Capital | Passage of Time |
| Vilas | Heavy Heart |
| Vilas à noite e casas | Sonata Patética, 2º movimento (Beethoven) |
| Taverna | Midnight Tale |
| Catedral e capelas | Soul Searcher |
| Ferrobrasa e ferrarias | Song Of The Forge |
| Sylvandria e Astralis | Sanctum |
| Litoral | The Great Sea |
| Neve | The Long Dark |
| Floresta | Penumbra |
| Mata do rei demônio | Incantation |
| Terras amaldiçoadas | Maleficus |
| Terras do rei demônio | March of Midnight |
| Dentro do castelo dele | The Summoning |
| Masmorras e cavernas | Anabasis I, Descent |
| Ruínas e vulcão | Memories of Stone |
| No céu | Ride The Wind |
| Tempestade | Sonata Patética, 1º movimento (Beethoven) |
| Amanhecer | Peer Gynt, Amanhecer (Grieg) |
| Cemitério | Peer Gynt, Morte de Aase (Grieg) |
| Duelo de espada | Sonata ao Luar, 3º movimento (Beethoven) |
| Luta contra vários | Juggernaut |
| Luta contra feras | Fate and Fortune |
| Chefe | Goliath |
| Rei demônio | Eyes In The Void |
| Vitória grande | Abertura Egmont, final (Beethoven) |
| Derrota | Marcha fúnebre da Eroica (Beethoven) |

## Nomes dos poderes

| Poder | Japonês | Romanização |
|---|---|---|
| Orbe Ígneo | 火炎球 | Kaenkyū |
| Lança da Ascensão | 昇炎槍 | Shōensō |
| Arsenal Celestial | 天炎剣陣 | Tenen Kenjin |
| Julgamento Solar | 太陽の審判 | Taiyō no Shinpan |
| Aniquilação Celestial | 天界殲滅 | Tenkai Senmetsu |
| Gênese do Sol Negro | 黒き太陽の創世 | Kuroki Taiyō no Sōsei |
| Escudo Ígneo | 炎の盾 | Honō no Tate |
| Passo das Brasas | 炎歩 | Enpo |
| Sopro Incandescente | 熱風 | Neppū |
| Muralha do Guardião Flamejante | 炎の壁 | Honō no Kabe |
| Correntes de Hefesto | ヘファイストスの鎖 | Hefaisutosu no Kusari |
| Dança das Lâminas Carmesins | 紅刃乱舞 | Kōjin Ranbu |
| Égide da Fênix | 鳳凰の盾 | Hōō no Tate |
| Vórtice do Inferno Carmesim | 紅蓮の渦 | Guren no Uzu |
| Espelho das Chamas | 炎の鏡 | Honō no Kagami |
| Transposição das Cinzas | 灰となれ | Hai to Nare |
| Coração Incandescente | 灼熱の心臓 | Shakunetsu no Shinzō |
| Selo Carmesim | 紅の封印 | Kurenai no Fūin |
| Chama da Purificação | 浄化の炎 | Jōka no Honō |
| Santuário do Sol Eterno | 永遠なる太陽の聖域、展開 | Eien naru Taiyō no Seiiki, Tenkai |
| Ascensão da Fênix Primordial | 原初の鳳凰、舞い上がれ | Gensho no Hōō, Maiagare |
| Maré Escarlate | 緋色の大潮 | Hiiro no Ōshio |
| Fenda Vulcânica | 火脈断裂 | Kamyaku Danretsu |
| Estrela Rubra | 紅星落とし | Kōsei Otoshi |

## Versos da conjuração

| Poder | Verso | Tradução |
|---|---|---|
| Orbe Ígneo | 炎よ！ | Chamas! |
| Lança da Ascensão | 貫け、炎の槍よ。 | Perfure, lança de fogo. |
|  | もっと、高く！ | Mais alto! |
|  | 天まで、届け！ | Alcance os céus! |
| Arsenal Celestial | 剣よ、我が声に集え。 | Espadas, atendam à minha voz. |
|  | 十の刃、百の刃。 | Dez lâminas, cem lâminas. |
|  | 逃げ場は、ないぞ。 | Não há para onde fugir. |
| Julgamento Solar | 太陽よ、その瞳を開け。 | Sol, abra os seus olhos. |
|  | 罪も影も、すべて照らせ。 | Ilumine todo pecado e toda sombra. |
|  | これが、裁きの光だ。 | Esta é a luz do julgamento. |
| Aniquilação Celestial | 天よ、扉を開け。 | Céus, abram as portas. |
|  | 星を焦がし、夜を焼き尽くせ。 | Queime as estrelas e consuma a noite. |
|  | もう、誰にも止められない。 | Ninguém mais pode deter isto. |
| Gênese do Sol Negro | 光よ、沈め。 | Luz, afunde. |
|  | 闇を喰らい、無から生まれろ。 | Devore a escuridão e nasça do nada. |
|  | 見せてやるよ。本当の、終わりを。 | Vou te mostrar o verdadeiro fim. |
| Escudo Ígneo | 守れ、炎よ！ | Proteja-me, fogo! |
| Passo das Brasas | 灯れ！ | Acenda! |
| Sopro Incandescente | 燃え尽きろ！ | Vire cinzas! |
| Muralha do Guardião Flamejante | 炎よ、立ち上がれ！ | Chamas, levantem-se! |
| Correntes de Hefesto | 鎖よ、縛り上げろ！ | Correntes, prendam-no! |
| Dança das Lâminas Carmesins | 舞え、紅の刃！ | Dancem, lâminas carmesins! |
| Égide da Fênix | 翼よ、守り抜け！ | Asas, protejam até o fim! |
| Vórtice do Inferno Carmesim | 渦を巻け、紅蓮！ | Gire, inferno carmesim! |
| Espelho das Chamas | その力、返してやる。 | Vou devolver esse poder. |
| Transposição das Cinzas | 灰よ、風に乗れ。 | Cinzas, sigam o vento. |
| Coração Incandescente | 鼓動よ、燃え上がれ！ | Coração, incendeie-se! |
| Selo Carmesim | 逃がさない。封じる！ | Não vai escapar. Eu selo você! |
| Chama da Purificação | 清らかなる火よ。 | Ó fogo puro. |
| Santuário do Sol Eterno | 永遠の光よ、ここに。 | Luz eterna, venha até aqui. |
|  | 誰も、ここには踏み込めない。 | Ninguém pode pisar aqui. |
| Ascensão da Fênix Primordial | 灰の底から、目を覚ませ。 | Desperte do fundo das cinzas. |
|  | 千年の炎を、その翼に。 | Mil anos de fogo nessas asas. |

## Falas de luta

| Momento | Japonês | Tradução |
|---|---|---|
| Ataque | そこだ！ | Aí! |
| Ataque | もらった！ | Te peguei! |
| Ataque | 遅い！ | Lento! |
| Esquiva | こっちだ！ | Por aqui! |
| Esquiva | 行くぞ！ | Lá vou eu! |
| Aparo | 甘い！ | Fraco! |
| Aparo | 見えてるよ。 | Eu estou vendo. |
| Mana cheia | 力が、みなぎる！ | O poder transborda! |
| Foco | 見切った。 | Já li você. |
| Dano | くそっ！ | Droga! |
| Vitória | 終わりだ。 | Acabou. |
| Vitória | まだ、やるかい？ | Ainda quer continuar? |
| Começo da luta | さあ、始めようか。 | Bem, vamos começar? |
| Execução | これで、終わりだ！ | Isto acaba agora! |
| Queda | まだ、だ。 | Ainda... não. |
| Técnica final | 消し飛べ！ | Desapareça! |
