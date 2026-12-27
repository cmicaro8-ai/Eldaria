# escreve Eldaria/audio/CREDITOS.txt a partir do que cada som realmente usou
import json,os,collections
A=os.path.dirname(os.path.abspath(__file__)); u=json.load(open(A+'/usados.json')); f=json.load(open(A+'/fontes.json'))
usa=collections.defaultdict(set)
for n,L in u.items():
    for x in L: usa[x].add(n)
son=[x for x in usa if not x.startswith('oga:')]
B=collections.defaultdict(list)
for x in son: B[(f[x]['ano'],f[x]['arquivo'].split('/')[0])].append((f[x]['arquivo'].split('/')[-1],sorted(usa[x])))
o=[]; p=o.append
p('''ELDÁRIA 13 · CRÉDITOS E LICENÇAS DO ÁUDIO

Todo o banco de áudio da versão 12 foi trocado. Nada foi retirado de anime, de jogo comercial ou dos vídeos
enviados: os vídeos serviram para medir volume, grave, brilho e ritmo, e os sons foram montados do zero
com gravações licenciadas.

1. EFEITOS E AMBIENTES: GameAudioGDC (Sonniss)
   Gravações profissionais dos pacotes gratuitos que a Sonniss publica na época da GDC.
   Licença: uso livre em projetos, inclusive comerciais, sem obrigação de atribuição. Não é permitido
   revender ou redistribuir as gravações avulsas nem usá-las para treinar inteligência artificial.
   Página: https://sonniss.com/gameaudiogdc
   Neste jogo elas aparecem cortadas, somadas e mixadas em outros sons. Não extraia os bancos para
   distribuir como biblioteca de sons.

2. EFEITOS E MÚSICAS: OpenGameArt (todos CC0 1.0, atribuição por cortesia)
   Weapons and Apparel SFX Library, Jan Schupke (vehiclemusic.eu): choques e lâminas
   10 impact/shield blocks, StarNinjas: defesa. opengameart.org/content/10-impactshield-blocks
   Wood crack, hit, destruction, independent.nu ljudbank: madeira
   Different steps on wood, stone, leaves, gravel and mud, qubodup: passos
   42 snow and gravel footsteps, gravação de Corsica_S, edição de Iwan Gabovitch: passos na neve
   Water splash and sand footsteps (autor não informado na página): água e areia
   Epic Boss Battle, Juhani Junkala (publicada por KaadmY): tema de batalha
   Determined Pursuit, Tozan: tema de duelo
   Medieval: Exploration, -Ryu-: tema de exploração
   Hot Springs Town, caesura: tema da noite

3. VOZES EM JAPONÊS
   Geradas para este jogo com Style-Bert-VITS2 e modelos de voz publicados no AivisHub (hub.aivis-project.com).
   Os textos das invocações e das falas foram escritos para o Eldária.
   Modelos: 澤原 玄二郎 e 阿井田 茂 (khirio), Lux (Lami), みちのくあいり (kozukata_gakuen),
   凛音エル (kokuren), ろてじん 長老ボイス (Rotejin).
   Licença dos modelos: ACML 1.0 (Aivis Common Model License). Permite usar o áudio gerado, inclusive em
   jogos. O crédito é opcional. É proibido usar as vozes para se passar por pessoas.
   Nenhuma voz imita dublador ou personagem existente.

4. FERRAMENTAS
   Receita de cada som: ferramentas/audio, no código-fonte. Codificação: Ogg Vorbis (ffmpeg).

LISTA DAS GRAVAÇÕES DA SONNISS QUE ENTRARAM NA MIXAGEM
''')
for (a,b),L in sorted(B.items()):
    p(f'[GDC {a}] {b}')
    for n,q in sorted(L): p('   '+n.rsplit('.',1)[0]+'  ->  '+', '.join(q[:6])+(f' e mais {len(q)-6}' if len(q)>6 else ''))
open(A+'/../../Eldaria/audio/CREDITOS.txt','w').write('\n'.join(o)+'\n'); print(len(son),'gravações',len(o),'linhas')
