# Eldária 13 • Áudio

Abra index.html e clique para entrar. É no clique que o navegador libera o som. Tudo toca dos arquivos da própria pasta, sem internet e sem servidor.

## Como ouvir rápido

1. Tecla 2 e botão esquerdo segurado: a Lança da Ascensão carrega. O personagem recita os versos enquanto a carga cresce e grita o nome do poder ao soltar.
2. Pausa → Vozes e volumes → **Voz das invocações**: Jovem · intensa, Jovem · calma e confiante, Guerreiro · grave, Maga · feminina.
3. No mesmo lugar, **Grave (explosões e impactos)** regula o peso das batidas. Com caixa pequena de notebook, use fone para sentir o grave.
4. Pausa → Magia: tremor, cinemática e **Reduzir clarões**, que também desliga o quadro preto e branco dos impactos.

## O que há no banco

927 clipes em 15 pacotes: 670 falas em japonês e 257 efeitos, camadas de ambiente e músicas.

- **Espada:** 10 choques, 8 cortes, 8 passagens de lâmina, trava de lâminas, aparo, saque, guarda, rajada de avanço e golpe de técnica.
- **Explosão em camadas:** estalo, corpo, grave abaixo de 60 Hz, pedras caindo e eco distante. São cinco tamanhos, escolhidos pela força do poder. A distância atrasa e escurece o som.
- **Poder grande:** o ar é sugado, o som some por um terço de segundo e só então vem o golpe.
- **Vozes:** cada voz recita versos próprios em cada magia e tem gritos de ataque, esquiva, aparo, dano, começo e fim de luta. Moradoras e idosos têm vozes próprias.

## Como funciona

- dados/som_indice.js traz a tabela dos clipes. Os outros dados/som_*.js trazem os sons em Ogg Vorbis e só são lidos quando fazem falta. O jogo guarda até 170 MB de som já aberto e solta o que não usa.
- Nenhum som é interrompido para dar lugar a outro. Quando há sons demais, os novos e menos importantes é que não entram.
- O mixer fica no começo da parte de áudio de js/jogo.js. js/marcial/combate.js e js/npc/som.js só pedem os sons.
- Receitas de mixagem, textos das falas e geração dos pacotes: ferramentas/audio, no código-fonte.
- Fontes e licenças: audio/CREDITOS.txt.

## O que foi conferido

Volume, grave, brilho e silêncio no fim de cada clipe foram medidos por programa e comparados com os vídeos de referência. A pronúncia de parte das falas passou por transcrição automática. Nenhuma pessoa ouviu o resultado antes da entrega: o equilíbrio de volumes ainda depende do seu ouvido.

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
