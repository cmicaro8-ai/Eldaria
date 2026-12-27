from pacote import *
old=json.load(open(S+'/ref/jp/index.json')) if os.path.exists(S+'/ref/jp/index.json') else {}
os.makedirs('ogg',exist_ok=True);N=sorted(os.path.basename(f)[:-4] for f in glob.glob('o/*.wav'))
print(type(old),list(old.items())[:2] if isinstance(old,dict) else 0);print(os.listdir(S+'/ref/jpw')[:5])
OW={}
def mede(n):
    sr,x=le(f'o/{n}.wav');g=grupo(n);larg=np.std(x[:,0]-x[:,1])/(np.std(x[:,0]+x[:,1])+1e-9)
    q=4 if g in('natureza','musica') else 5 if g!='camadas' else 4.5
    codifica(f'o/{n}.wav',q,1 if larg<.13 else 2,f'ogg/{n}.ogg')
    return n,g,len(x)/sr,forca(x,sr),abs(x).max()
with ThreadPoolExecutor(2) as p:R=list(p.map(mede,N))
json.dump({n:[g,d,float(f)] for n,g,d,f,_ in R},open('medidas.json','w'))
T={}
for n,g,*_ in R:T.setdefault(g,{})[n]=f'ogg/{n}.ogg'
for g,i in T.items():print(g,len(i),'%.2f MB'%(sum(os.path.getsize(p) for p in i.values())/1e6))
