from pacote import *
old=json.load(open(S+'/ref/jp/index.json'));M=json.load(open('medidas.json'));B={}
def bk(k):
    if k not in B:
        f=next(p for p in glob.glob(S+'/ref/jp/'+k+'.*') if not p.endswith('json'))
        x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','24000','-f','f32le','-'],capture_output=True).stdout,np.float32);B[k]=x
    return B[k]
V={}
for n,(k,s,d) in old.items():
    x=bk(k)[int(s*24000):int((s+d)*24000)]
    if len(x)>200:V[n]=forca(x,24000)
json.dump(V,open('antigo.json','w'))
print('vozes antigas',np.mean([V[n] for n in V if n.startswith('hero_')]),np.mean([V[n] for n in V if n.startswith('npc_')]))
for g in('luta','magia','mundo','natureza','camadas','musica'):
    print(g,' '.join('%s:%+.0f'%(n,M[n][2]-V[n]) for n in M if M[n][0]==g and n in V))
    print('  sem par:',' '.join('%s:%.0f'%(n,M[n][2]) for n in M if M[n][0]==g and n not in V))
print('faltam:',[n for n in V if n not in M and not n.startswith(('hero_','mage_','npc_'))])
