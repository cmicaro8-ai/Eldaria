# Eldária: guia para quem mexe no projeto

O dono do projeto liberou mudanças em todas as partes do jogo, inclusive sons, músicas e falas. A regra antiga, que reservava o áudio a outra ferramenta, não vale mais.

## O que precisa continuar valendo

- O jogo abre pelo index.html local, sem servidor, instalação ou internet.
- Não pode ficar mais pesado: meça antes e depois.
- Nada de áudio, modelo ou animação extraídos de animes e jogos, nem imitação da voz de dubladores reais. Vídeos servem só como referência.
- Todo recurso novo entra em MANIFESTO-ASSETS.txt com fonte e licença.

## Áudio

- Os sons ficam em dados/som_*.js, e o índice em dados/som_indice.js. Esses arquivos são gerados: não edite à mão.
- O mixer fica em js/jogo.js (objeto A). As falas dos moradores passam por js/npc/som.js.
- AUDIO-JP.md lista os sons e as falas. audio/CREDITOS.txt lista as gravações usadas.
- Falas em japonês, com legenda em português. Nenhum som pode terminar cortado.

## Celular

- Os botões de toque ficam em js/toque.js e css/toque.css. Eles usam o mesmo caminho do teclado e do mouse.
- O aplicativo Android é montado por android/monta.sh, fora desta pasta. A chave de assinatura fica em android/chave.jks: sem ela, uma versão nova não instala por cima da antiga.

## Desempenho

- js/leve.js concentra as otimizações. Leia a parte "VERSÃO 14" de NOTAS-TECNICAS.txt antes de mexer.
- Efeito novo precisa de um exemplo em LEVE.aquece. Não mude o número de luzes durante o jogo.

## iPhone

- A edição de iPhone é gerada por ferramentas/iphone.js a partir desta pasta; não edite a cópia. Os arquivos próprios dela ficam em iphone/.

## Mapa e aventura

- O relevo, as estradas e os lugares saem de ferramentas/mundo/gera.py, e a pintura do mapa, de ferramentas/mundo/mapa.py. Não edite dados/mundo.js à mão.
- js/mundo/ guarda criaturas (feras.js, bestiario.js, monstros.js), masmorras (masmorras.js) e a aventura (eldoria.js).
- Monstro de duas pernas é lutador completo: povos.js (aparência e estilo), seres.js (corpo) e guerreiros.js (ligação com o combate). Feras ficam em monstros.js.
- js/mundo/solares.js tem as 16 casas grandes; js/mundo/ribeira.js tem o castelo do rio, o porto e a vila da Ribeira.
- Vídeo do jogo: ferramentas/filme.js com ferramentas/cenas.json. Teste a pé da Ribeira: testes/ribeira_anda.js.
- js/mundo/cidade.js enche a capital e as vilas, e monta as entradas das masmorras.
- Mudou o mapa? Aumente MAPA em eldoria.js para o jogo recomeçar a posição guardada.
