# acrescenta (ou troca) os sons de r18.py no banco de luta e no índice, sem refazer o resto. uso: ELD_DADOS=.../dados python3 banco18.py pasta_dos_wav
import sys,re;from pacote import *
W=sys.argv[1];f=D+'som_luta.js';t=open(f).read();g=D+'som_indice.js';ix=open(g).read()
I=json.loads(ix[ix.index('index:{')+6:ix.index(',\nversos:')])
def vol(n): # volume percebido de um som que já está no jogo, com o ganho do índice
    p,d,k=I[n][:3];b=re.search('"'+n+'":"([^"]+)"',open(D+'som_'+p+'.js').read()).group(1);o='/tmp/_v.ogg';open(o,'wb').write(base64.b64decode(b));subprocess.run(['ffmpeg','-v','error','-y','-i',o,'/tmp/_v.wav'],check=True);sr,x=le('/tmp/_v.wav');return forca(x,sr)+20*np.log10(k)
for n in('explode_g','explode_m','airburst','arranque','impacto','carga_max','rajada'):print(n,'%.1f'%vol(n))
ALVO={'imp_carga':-12.5,'imp_pulso':-13,'imp_some':-11.5,'imp_boom1':-9.5,'imp_boom2':-8.5,'imp_voo':-13,'imp_golpe':-8.5}
for n,a in ALVO.items():
    p=f'{W}/{n}.wav';codifica(p,5,2,f'{W}/{n}.ogg');sr,x=le(p);b=base64.b64encode(open(f'{W}/{n}.ogg','rb').read()).decode()
    t=re.sub(',\n"'+n+'":"[^"]+"','',t);assert t.endswith('"});\n');t=t[:-4]+',\n'+json.dumps(n)+':"'+b+'"});\n'
    I[n]=['luta',round(len(x)/sr,3),round(float(np.clip(10**((a-forca(x,sr))/20),.06,1.5)),3)];print(n,I[n],len(b))
open(f,'w').write(t);ix=ix[:ix.index('index:{')+6]+json.dumps(I,ensure_ascii=False,separators=(',',':'))+ix[ix.index(',\nversos:'):];open(g,'w').write(ix)
