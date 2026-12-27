# Transforma as texturas fotográficas (CC0) em pintura: filtro de Kuwahara com borda repetida, cor mais limpa e relevo suavizado.
import re,json,base64,io,sys,numpy as np
from PIL import Image
from scipy.ndimage import uniform_filter,gaussian_filter
p=sys.argv[1]; s=open(p).read(); i=s.index('DADOS.tex=')+10; cab=s[:i]; corpo=s[i:].rstrip().rstrip(';')
k=re.findall(r'(chao|chaoN|casa|casaN):\[(.*?)\]',corpo,re.S)
def abre(b): return np.asarray(Image.open(io.BytesIO(base64.b64decode(b))).convert('RGB')).astype(np.float32)/255
def fecha(a,q): o=io.BytesIO(); Image.fromarray((np.clip(a,0,1)*255+.5).astype('uint8')).save(o,'JPEG',quality=q,subsampling=0); return base64.b64encode(o.getvalue()).decode()
def kuw(a,r):
    l=a@np.array([.3,.59,.11],np.float32); m=np.stack([uniform_filter(a[...,c],r+1,mode='wrap') for c in range(3)],-1); v=uniform_filter(l*l,r+1,mode='wrap')-uniform_filter(l,r+1,mode='wrap')**2
    h=(r+1)//2; M=[];V=[]
    for dy in(-h,h):
        for dx in(-h,h): M.append(np.roll(m,(dy,dx),(0,1))); V.append(np.roll(v,(dy,dx),(0,1)))
    V=np.maximum(np.stack(V),0); w=1/(1e-5+V)**4; w/=w.sum(0); return (np.stack(M)*w[...,None]).sum(0)
def pinta(a,rs):
    n=a.shape[0]; b=np.stack([gaussian_filter(a[...,c],1.1*n/1024,mode='wrap') for c in range(3)],-1)
    for r in rs: b=kuw(b,max(2,int(r*n/1024)))
    g=np.stack([gaussian_filter(b[...,c],n/14,mode='wrap') for c in range(3)],-1); b=g+(b-g)*.92; l=(b@np.array([.3,.59,.11],np.float32))[...,None]; return l+(b-l)*1.28
def faz(nome,txt):
    L=re.findall(r'"([^"]+)"',txt); o=[]
    for b in L:
        a=abre(b)
        if nome=='chao': a=pinta(a,(14,9,6))*1.15
        elif nome=='casa': a=pinta(a,(6,4))*1.06
        else: d=np.stack([gaussian_filter(a[...,c],(5 if nome=='chaoN' else 2)*a.shape[0]/512,mode='wrap') for c in range(3)],-1); a=np.array([.5,.5,1.])+(d-np.array([.5,.5,1.]))*(.75 if nome=='chaoN' else .85)
        o.append(fecha(a,88 if 'N' not in nome else 85))
    return '%s:[%s]'%(nome,','.join('"%s"'%x for x in o))
from multiprocessing import Pool
if __name__=='__main__':
    with Pool(4) as P: R=P.starmap(faz,k)
    for (n,t),r in zip(k,R): corpo=corpo.replace('%s:[%s]'%(n,t),r,1)
    open(sys.argv[2],'w').write(cab.replace('(Poly Haven, CC0)','(Poly Haven, CC0, repintadas)')+corpo+';'); print(len(s),len(corpo))
