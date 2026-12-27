import sys,os,time,importlib,json
from multiprocessing import Pool
from mesa import *
Rs={}
for a in sys.argv[2:]:
    if os.path.exists(a+'.py'):Rs.update(importlib.import_module(a).R)
def um(n):
    USADOS.clear()
    try:x=Rs[n]()
    except Exception as e:return n,None,repr(e)[:160],[]
    w.write(f'{sys.argv[1]}/{n}.wav',SR,np.clip(x*32767,-32768,32767).astype(np.int16))
    rms=20*np.log10(np.sqrt((x[:SR]**2).mean())+1e-9)
    return n,len(x)/SR,' '.join('%4.0f'%v for v in banda(x))+' rms %.0f larg %.2f fim %.0f'%(rms,np.std(x[:,0]-x[:,1])/(np.std(x[:,0]+x[:,1])+1e-9),20*np.log10(abs(x[-240:]).max()+1e-7)),list(USADOS)
if __name__=='__main__':
    os.makedirs(sys.argv[1],exist_ok=True);t=time.time();N=[n for n in Rs if not os.environ.get('SO') or n in os.environ['SO'].split(',')]
    U=json.load(open('usados.json')) if os.path.exists('usados.json') else {}
    with Pool(int(os.environ.get('NP','2'))) as p:
        for n,d,s,u in p.imap_unordered(um,N):
            print('%-14s %s %s'%(n,'%.2f'%d if d else 'ERRO',s),flush=True)
            if d:U[n]=u
    json.dump(U,open('usados.json','w'));print(len(N),'%.0fs'%(time.time()-t))
