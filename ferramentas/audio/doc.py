# escreve Eldaria/AUDIO-JP.md com as falas que estão no banco
import re,json,os,importlib.util
A=os.path.dirname(os.path.abspath(__file__));E=A+'/../../Eldaria/'
s=importlib.util.spec_from_file_location('falas',A+'/falas.py');F=importlib.util.module_from_spec(s);s.loader.exec_module(F)
j=open(E+'js/jogo.js').read();i=j.index('var VOZES = {');V=dict((m[0],m[1:]) for m in re.findall(r'^\s+(\w+): \{ pt: "([^"]+)", jp: "([^"]+)", rom: "([^"]+)"',j[i:i+9000],re.M))
x=open(E+'dados/som_indice.js').read();idx={k:float(d) for k,d in re.findall(r'"?(\w+)"?:\["\w+",([\d.]+)',x)};files=len([f for f in os.listdir(E+'dados') if f.startswith('som_') and f!='som_indice.js'])
vz=[k for k in idx if re.match('(hero|frio|bravo|mage|npc)_',k)]
o=f'''# Eldária 13 • Áudio

Abra index.html e clique para entrar. É no clique que o navegador libera o som. Tudo toca dos arquivos da própria pasta, sem internet e sem servidor.

## Como ouvir rápido

1. Tecla 2 e botão esquerdo segurado: a Lança da Ascensão carrega. O personagem recita os versos enquanto a carga cresce e grita o nome do poder ao soltar.
2. Pausa → Vozes e volumes → **Voz das invocações**: Jovem · intensa, Jovem · calma e confiante, Guerreiro · grave, Maga · feminina.
3. No mesmo lugar, **Grave (explosões e impactos)** regula o peso das batidas. Com caixa pequena de notebook, use fone para sentir o grave.
4. Pausa → Magia: tremor, cinemática e **Reduzir clarões**, que também desliga o quadro preto e branco dos impactos.

## O que há no banco

{len(idx)} clipes em {files} pacotes: {len(vz)} falas em japonês e {len(idx)-len(vz)} efeitos, camadas de ambiente e músicas.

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
'''
o+=''.join(f'| {a} | {b} | {c} |\n' for a,b,c in V.values())
o+='\n## Versos da conjuração\n\n| Poder | Verso | Tradução |\n|---|---|---|\n'
for k,L in F.PRE.items():
    for q,(a,b) in enumerate(L): o+=f'| {V[k][0] if q==0 else ""} | {a} | {b} |\n'
o+='\n## Falas de luta\n\n| Momento | Japonês | Tradução |\n|---|---|---|\n'
M=dict(ataque='Ataque',dash='Esquiva',aparo='Aparo',mana='Mana cheia',foco='Foco',dano='Dano',vence='Vitória',comeca='Começo da luta',finaliza='Execução',cai='Queda',grande='Técnica final')
for k,b in F.PT.items(): o+=f'| {M.get(re.sub("[0-9]","",k),k)} | {F.ACT[k]} | {b} |\n'
open(E+'AUDIO-JP.md','w').write(o);print(len(idx),files,len(vz),len(V))
