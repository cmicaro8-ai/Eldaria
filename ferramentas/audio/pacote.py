# codifica em Ogg Vorbis, mede o volume e grava os bancos do jogo
import sys,os,json,base64,subprocess,glob,numpy as np,scipy.io.wavfile as w,scipy.signal as sg
from concurrent.futures import ThreadPoolExecutor
# ELD_AUDIO = pasta de trabalho (gravações e vozes); ELD_DADOS = pasta dados/ do jogo
S=os.environ.get('ELD_AUDIO',os.getcwd());D=os.path.join(os.environ.get('ELD_DADOS',os.path.join(S,'dados')),'')
def forca(x,sr):  # volume percebido: maior janela de 0,4 s, com peso de ouvido
    m=x if x.ndim==1 else x.mean(1)
    y=sg.sosfilt(sg.butter(2,70,'high',fs=sr,output='sos'),m);y=y+.58*sg.sosfilt(sg.butter(1,1500,'high',fs=sr,output='sos'),y)
    n=int(.4*sr);
    if len(y)<n:y=np.pad(y,(0,n-len(y)))
    c=np.cumsum(np.r_[0,y**2]);r=(c[n:]-c[:-n])/n;return 10*np.log10(r[::max(1,sr//50)].max()+1e-12)
def le(f):
    sr,x=w.read(f);return sr,x.astype(np.float32)/32768
def grupo(n):
    if n in('duelo','explora','noite','batalha'):return'musica'
    if n in'fogo carga mana_carga ressoa sol coluna negro_ceu negro_coroa negro_onda escudo vortice santuario'.split():return'camadas'
    if n in'arvores vento passaros grilos rio mar chuva tempestade voo cachoeira multidao'.split():return'natureza'
    import r1,r3
    return'luta' if n in r1.R or n.startswith('passo_') and n!='passo_brasas' or n in('ui','negar','roupa','salto','pouso','pouso_forte','rolar') else'mundo' if n in r3.R else'magia'
def codifica(f,q,ac,o):
    subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-ac',str(ac),'-ar','48000','-c:a','libvorbis','-q:a',str(q),'-map_metadata','-1',o],check=True)
def grava(nome,itens):  # itens: {id:caminho ogg}
    s='ELD_SOM.poe('+json.dumps(nome)+',{'+',\n'.join(json.dumps(k)+':"'+base64.b64encode(open(p,'rb').read()).decode()+'"' for k,p in sorted(itens.items()))+'});\n'
    open(D+'som_'+nome+'.js','w').write(s);return len(s)
