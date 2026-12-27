# trata cada fala: limpa chiado, dá corpo e brilho, nivela, tira silêncio das pontas; gera a boca
from pacote import *
sys.path.insert(0,S+'/aivis');import falas
V=S+'/aivis/v/';os.makedirs('vz',exist_ok=True);os.makedirs('voz',exist_ok=True)
RUIDO={'2e1f':10,'47e5':8,'1b28':6,'3dab':4,'f501':5,'696c':6}
PRES={'2e1f':(3.5,2,2),'47e5':(2.5,5,4),'1b28':(1,3.5,3),'3dab':(3,2.5,3),'f501':(1.5,4.5,4.5),'696c':(2,4,2)}  # corpo 160 Hz, presença 3,2 kHz, ar 9 kHz
L={q['id']:q for q in json.load(open(S+'/aivis/todas.json'))}
def trata(i):
    q=L[i];f=V+i+'.wav';o=f'vz/{i}.wav'
    if not os.path.exists(f):return None
    if not(os.path.exists(o) and os.path.getmtime(o)>os.path.getmtime(f)):
        c,p,a=PRES[q['modelo']];g=170 if q['modelo'] in('2e1f','47e5','3dab','696c') else 260
        npc=i.startswith('npc_')
        af=f"highpass=f=75,afftdn=nr={RUIDO[q['modelo']]}:nf=-42,equalizer=f={g}:t=q:w=0.8:g={c},equalizer=f=420:t=q:w=1:g=-2,equalizer=f=3200:t=q:w=0.9:g={p},highshelf=f=8500:g={a},acompressor=threshold=-20dB:ratio=3:attack=6:release=90:makeup=2,alimiter=limit=0.94:level=1,aresample=48000"
        subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-ac','1','-af',af,'-c:a','pcm_s16le','vz/t_'+i+'.wav'],check=True)
        sr,x=le('vz/t_'+i+'.wav');os.remove('vz/t_'+i+'.wav')
        h=480;e=np.array([abs(x[k:k+h]).max() for k in range(0,len(x),h)]);on=np.where(e>e.max()*10**(-34/20))[0]
        a0=max(0,on[0]*h-int(.02*sr));b0=min(len(x),(on[-1]+1)*h+int(.13*sr));x=x[a0:b0]
        k=int(.008*sr);x[:k]*=np.linspace(0,1,k);k=min(int(.11*sr),len(x)//4);x[-k:]*=np.cos(np.linspace(0,np.pi,k))*.5+.5
        x*=.93/abs(x).max();w.write(o,sr,(x*32767).astype(np.int16))
        codifica(o,4,1,f'voz/{i}.ogg')
    sr,x=le(o);return i,len(x)/sr,forca(x,sr),x
if __name__=='__main__':
    P=int(sys.argv[1]);N=int(sys.argv[2]);ids=[i for k,i in enumerate(L) if k%N==P]
    for i in ids:trata(i)
