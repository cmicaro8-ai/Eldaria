# mesa de mixagem: junta camadas de gravações reais em um clipe
import os,glob,json,subprocess,numpy as np,scipy.io.wavfile as w,scipy.signal as sg
from functools import lru_cache
# ELD_AUDIO = pasta de trabalho com as gravações baixadas
S=os.environ.get('ELD_AUDIO',os.getcwd());SR=48000
USADOS={}
@lru_cache(12)
def fonte(n):
    if n.startswith('oga:'):
        p=S+'/og/'+n[4:]
        x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','2','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2)
    else:
        x=w.read(f'{S}/son/w/{n}.wav')[1]
    return np.nan_to_num(x).astype(np.float32)
def filtro(x,tipo,f,ord=2):
    return sg.sosfilt(sg.butter(ord,np.clip(f,10,23500),tipo,fs=SR,output='sos'),x,axis=0).astype(np.float32)
def eventos(x,lim=-30,vao=.16):
    m=abs(x).max(1);h=480;n=len(m)//h;e=m[:n*h].reshape(n,h).max(1);on=np.where(e>e.max()*10**(lim/20))[0]
    if not len(on):return[(0,len(x))]
    c=np.split(on,np.where(np.diff(on)>vao*100)[0]+1);return[(max(0,q[0]*h-240),min(len(x),(q[-1]+int(vao*100))*h)) for q in c]
def ataque(x,lim=-20):
    m=abs(x).max(1);i=np.argmax(m>m.max()*10**(lim/20));return max(0,i-96)
def prateleira(x,f,db):  # realce de agudos ou graves
    if db==0:return x
    g=10**(db/20)
    return x+(g-1)*filtro(x,'high' if f>0 else 'low',abs(f),1)
def L(n,a=0,b=None,g=0,r=1,at=0,hp=0,lp=0,rev=0,fi=.002,fo=.08,ev=None,on=0,lar=1,ar=0,gv=0,lim=-30,vao=.16):
    """camada: fonte n, trecho a-b (s), ganho dB, r tom, at instante, on alinha no ataque, ev escolhe o evento, ar/gv realce agudo/grave"""
    x=fonte(n);USADOS.setdefault(n,0);USADOS[n]+=1
    if ev is not None:
        E=eventos(x,lim,vao);i,j=E[ev%len(E)];x=x[i:j]
    x=x[int(a*SR):None if b is None else int(b*SR)].copy()
    pk=abs(x).max()+1e-9;x/=pk
    if rev:x=x[::-1]
    if r!=1:
        n2=max(8,int(len(x)/r))
        if r>1:x=filtro(x,'low',22000/r,4)
        x=np.stack([np.interp(np.linspace(0,len(x)-1,n2),np.arange(len(x)),x[:,c]) for c in(0,1)],1).astype(np.float32)
    if on:x=x[ataque(x):]
    if hp:x=filtro(x,'high',hp)
    if lp:x=filtro(x,'low',lp)
    if ar:x=prateleira(x,5500,ar)
    if gv:x=prateleira(x,-110,gv)
    if lar!=1:
        m=x.mean(1,keepdims=True);x=m+(x-m)*lar
    x=x/(abs(x).max()+1e-9)
    k=min(int(fi*SR),len(x));x[:k]*=np.linspace(0,1,k)[:,None]**.7 if k else 1
    k=min(int(fo*SR),len(x))
    if k:x[-k:]*=(np.cos(np.linspace(0,np.pi,k))*.5+.5)[:,None]**1.3
    return at,x*10**(g/20)
def sala(x,t=1.2,mist=.15,lp=7000,hp=140,pre=.02):  # reverberação curta por ruído decaindo
    rng=np.random.default_rng(5);n=int(t*SR);ir=rng.standard_normal((n,2)).astype(np.float32)*np.exp(-6.9*np.arange(n)/n)[:,None]
    ir=filtro(filtro(ir,'low',lp),'high',hp);ir/=np.sqrt((ir**2).sum(0))
    y=np.stack([sg.fftconvolve(x[:,c],ir[:,c]) for c in(0,1)],1);p=int(pre*SR)
    o=np.zeros((len(x)+n+p,2),np.float32);o[:len(x)]=x;o[p:p+len(y)]+=y*mist*2.2;return o
def mix(*C,pico=-.6,sat=0,sala_=None,fim=.12,dur=None,larg=1,env=None):
    n=max(int(a*SR)+len(x) for a,x in C);o=np.zeros((n,2),np.float32)
    for a,x in C:i=int(a*SR);o[i:i+len(x)]+=x
    if sala_:o=sala(o,*sala_) if isinstance(sala_,tuple) else sala(o,sala_)
    if dur:o=o[:int(dur*SR)]
    o=filtro(o,'high',22)
    if sat:
        o/=abs(o).max();o=np.tanh(o*sat)/np.tanh(sat)
    if larg!=1:m=o.mean(1,keepdims=True);o=m+(o-m)*larg
    # corta silêncio no fim e apaga até zero, sem corte seco
    m=abs(o).max(1);k=np.where(m>m.max()*10**(-54/20))[0];o=o[:min(len(o),k[-1]+int(.03*SR))]
    k=min(int(fim*SR),len(o)//2);o[-k:]*=(np.cos(np.linspace(0,np.pi,k))*.5+.5)[:,None]
    return o*(10**(pico/20)/abs(o).max())
def laco(n,a=0,d=12,x=2,g=0,hp=0,lp=0,r=1,extra=(),pico=-3,ar=0,gv=0):  # trecho que emenda sem estalo
    T=d+x
    o=np.zeros((int(T*SR),2),np.float32)
    for q in ((n,a,g,hp,lp,r),)+tuple(extra):
        _,y=L(q[0],q[1],q[1]+T*q[5]+.05,g=q[2],hp=q[3],lp=q[4],r=q[5],fi=0,fo=0,ar=ar,gv=gv)
        rep=y
        while len(rep)<len(o):
            k=int(min(1.5*SR,len(y)//3));f=np.linspace(0,1,k)[:,None]
            rep=np.concatenate([rep[:-k],rep[-k:]*np.sqrt(1-f)+y[:k]*np.sqrt(f),y[k:]])
        o+=rep[:len(o)]
    D=int(d*SR);k=len(o)-D;f=np.linspace(0,1,k)[:,None]
    y=o[:D].copy();y[:k]=o[:k]*np.sqrt(f)+o[D:]*np.sqrt(1-f)
    return y*(10**(pico/20)/abs(y).max())
def banda(x):
    m=x.mean(1);F=abs(np.fft.rfft(m))**2;fr=np.fft.rfftfreq(len(m),1/SR);t=F.sum()
    return[10*np.log10(F[(fr>=a)&(fr<b)].sum()/t+1e-9) for a,b in((20,60),(60,120),(120,300),(300,1000),(1000,3000),(3000,8000),(8000,14000),(14000,22000))]
