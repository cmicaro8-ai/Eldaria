# monta o vídeo das cenas filmadas (ferramentas/filme.js) com títulos, legendas e música do próprio jogo
# uso: python3 monta_filme.py quadros musica saida.mp4 [referencia.mp4 comparacao.mp4]
import sys, os, shutil, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFont
Q, MUS, OUT = sys.argv[1:4]; REF = sys.argv[4:6]; W, H = 1280, 720; F = os.path.join(os.path.dirname(__file__), '../Eldaria/fontes/')
T = [3.9, 7.6, 11.4, 15.1, 18.9, 22.6, 26.3, 30.1, 35.7, 39.5, 43.2, 48.8, 52.7, 56.4, 60, 63.9, 67.6, 75]
LEG = {6: 'CASTELO DO RIO', 7: 'ADEGA DO CASTELO', 8: 'SALÃO DE BANQUETES', 9: 'VILA DA RIBEIRA', 10: 'CASAS NOVAS', 11: 'TAVERNA POR DENTRO', 14: 'QUARTOS', 16: 'SALÃO DA ESCADARIA'}
tmp = tempfile.mkdtemp(); run = lambda a: subprocess.run(['ffmpeg', '-v', 'error', '-y', '-nostdin'] + a, check=True)
ENC = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', '24']
def escreve(d, txt, y, s, esp, x=None):
    f = ImageFont.truetype(F + 'marcellus.woff2', s); w = sum(f.getlength(c) + esp for c in txt) - esp; x = (W - w) / 2 if x is None else x
    for c in txt: d.text((x, y), c, font=f, fill=(245, 240, 228, 255)); x += f.getlength(c) + esp
def cartao(nome, linhas, dur):
    im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im)
    for t, y, s, e in linhas: escreve(d, t, y, s, e)
    im.save(f'{tmp}/{nome}.png'); run(['-loop', '1', '-t', str(dur), '-i', f'{tmp}/{nome}.png', '-vf', f'fade=in:st=0.3:d=0.9,fade=out:st={dur - .7}:d=0.6', *ENC, f'{tmp}/{nome}.mp4'])
def cena(i):
    dur = (round(T[i] * 24) - round(T[i - 1] * 24)) / 24; ov = f'{tmp}/l{i}.png'; im = Image.new('RGBA', (W, H)); 
    if i in LEG: 
        d = ImageDraw.Draw(im); escreve(d, LEG[i], 612, 30, 9, 128)
    im.save(ov); fades = ',fade=in:d=0.5' if i == 1 else ',fade=in:d=0.9' if i == 8 else ',fade=out:st=%.2f:d=1' % (dur - 1) if i == 17 else ''
    n = sum(f.startswith(f'c{i:02d}_') for f in os.listdir(Q)); run(['-framerate', f'{(n - 2) / dur:.4f}', '-i', f'{Q}/c{i:02d}_%04d.jpg', '-loop', '1', '-i', ov, '-filter_complex', f'[0]scale={W}:{H}:flags=lanczos,minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,unsharp=5:5:0.4,tpad=stop_mode=clone:stop=-1{fades}[a];[1]fade=in:st=0.4:d=0.6:alpha=1[b];[a][b]overlay', '-t', f'{dur:.4f}', *ENC, f'{tmp}/s{i:02d}.mp4'])
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{tmp}/s{i:02d}.mp4'])); assert abs(d - dur) < .03, (i, d, dur)
with ThreadPoolExecutor(4) as ex: list(ex.map(cena, range(1, 18)))
cartao('ini', [('ELDÁRIA', 300, 64, 22), ('RIBEIRA DE VALTHERION', 392, 24, 10)], 94 / 24); cartao('fim', [('ELDÁRIA', 310, 64, 22), ('FILMADO DENTRO DO JOGO', 400, 20, 8)], 5)
open(f'{tmp}/l.txt', 'w').write(''.join(f"file '{tmp}/{n}.mp4'\n" for n in ['ini'] + [f's{i:02d}' for i in range(1, 18)] + ['fim']))
run(['-f', 'concat', '-safe', '0', '-i', f'{tmp}/l.txt', '-c', 'copy', f'{tmp}/mudo.mp4']); D = 80
run(['-i', f'{tmp}/mudo.mp4', '-stream_loop', '2', '-i', MUS, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-af', f'afade=in:d=1.5,afade=out:st={D - 3.5}:d=3.4', '-t', str(D), '-movflags', '+faststart', OUT])
if REF:
    im = Image.new('RGBA', (1920, 620), (0, 0, 0, 0)); d = ImageDraw.Draw(im); escreve(d, 'O VÍDEO QUE VOCÊ MANDOU', 14, 26, 4, 250); escreve(d, 'ELDÁRIA 23', 14, 26, 4, 1340); im.save(f'{tmp}/c.png')
    run(['-i', REF[0], '-i', OUT, '-loop', '1', '-i', f'{tmp}/c.png', '-filter_complex', '[0:v]scale=960:540,setsar=1,fps=24[a];[1:v]scale=960:540,setsar=1[b];[a][b]hstack,pad=1920:620:0:64[c];[c][2]overlay', '-map', '1:a', '-t', '76', *ENC, '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', REF[1]])
shutil.rmtree(tmp)
