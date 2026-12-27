# junta tudo: bancos por pacote e índice (pacote, duração, ganho, boca)
from pacote import *
import pvoz;from pvoz import falas,L,V
M=json.load(open('medidas.json'));OLD=json.load(open('antigo.json'));I={}
REL={'luta':2.5,'magia':2.5,'mundo':1,'natureza':1,'camadas':2,'musica':0}
ESP={'explode_g':3.5,'explode_m':3.5,'explode_p':3,'impacto':3,'kchoq':3,'sino':0,'grito':-2,'ui':-1,'negar':0,'moinho':-1,'passo_':1.5}
FIX={'explode_x':-7.5,'explode_longe':-15,'entulho':-17,'quadro':-9.5,'suga':-13,'zumbido':-16,'rachadura':-12,'pouso_forte':-12,'rajada':-12,'tecnica':-12,'trava':-12,'duelo_ini':-16,'flecha':-16,'multidao':-22,'batalha':None}
import re
for n,(g,d,f) in M.items():
    b=n if n in OLD else re.sub(r'\d+$','',n)
    b=b if b in OLD else {'kchoq':'kchoq0','kgume':'kgume0','kvento':'kvento0'}.get(b,b)
    if b in('kchoq0','kchoq1','kchoq2','kchoq3','kchoq4','kchoq5'):alvo=-12.5
    elif b.startswith('kgume'):alvo=-14.5
    elif b.startswith('kvento'):alvo=-17
    elif n in FIX and FIX[n] is not None:alvo=FIX[n]
    elif b in FIX and FIX[b] is not None:alvo=FIX[b]
    elif n=='batalha':alvo=OLD['duelo']
    elif b in OLD:alvo=OLD[b]+next((v for k,v in ESP.items() if b.startswith(k)),REL[g])
    else:alvo=-14;print('sem referência',n)
    I[n]=[g,round(d,3),round(float(np.clip(10**((alvo-f)/20),.06,1.5)),3)]
P={}
for n in I:P.setdefault(I[n][0],{})[n]=f'ogg/{n}.ogg'
# boca: 25 quadros por segundo, energia 0-9 e vogal
VO=json.load(open('vogais.json')) if os.path.exists('vogais.json') else {}
def boca(x,t):
    v=VO.get(t) or 'a';h=1920;e=np.array([np.sqrt((x[k:k+h]**2).mean()) for k in range(0,len(x),h)]);e/=e.max()+1e-9
    on=np.where(e>.12)[0];s=''
    for k,q in enumerate(e):
        if q<=.12:s+='0n';continue
        j=min(len(v)-1,int(np.searchsorted(on,k)/len(on)*len(v)));s+=f'{min(9,int(q**.7*9.9))}{v[j].lower()}'
    return s
falta=0
for i in L:
    r=pvoz.trata(i)
    if not r:falta+=1;continue
    _,d,f,x=r;npc=i.startswith('npc_');pk='npc_'+i.split('_')[1] if npc else 'voz_'+i.split('_')[0]
    alvo=-14.5 if npc else -11.5 if '_act_' in i or '_pre' not in i else -13
    I[i]=[pk,round(d,3),round(float(np.clip(10**((alvo-f)/20),.3,1.5)),3)]+([] if npc else [boca(x,L[i]['texto'])])
    P.setdefault(pk,{})[i]=f'voz/{i}.ogg'
MAG={'orbe':'orbe_conj orbe_solta explode_p chama','lanca':'carga_max lanca_solta lanca_forte explode_m circulo1 circulo2','arsenal':'espada_forma espada_voa lamina_voa explode_p carga_max','juizo':'max_solar raio_sol coluna_ini coluna_fim sol coluna circulo_grande explode_g suga quadro','eterno':'max_aeternum coluna_ini coluna_fim coluna sol circulo_grande explode_g explode_x suga quadro','genese':'max_obscurus negro_solta negro_pulso negro_fim negro_ceu negro_coroa negro_onda silencio cristal_ceu circulo_grande explode_x suga quadro','escudo':'escudo_ergue escudo_baixa barreira_bate barreira_rompe escudo','passo':'passo_brasas chama','sopro':'sopro_fogo fogo','muralha':'muro_ergue muro_firma fogo','correntes':'corrente_corre corrente_prende','laminas':'lamina_forma lamina_voa lamina_corta','egide':'domo_abre barreira_bate barreira_rompe escudo','vortice':'vortice_solta vortice','espelho':'espelho_abre espelho_reflete','cinzas':'cinza_mira cinza_sai cinza_chega','coracao':'coracao_pulsa coracao_abre','selo':'selo_traca selo_acorda selo_estoura','purifica':'purifica restaura','santuario':'santuario_abre santuario','fenix':'fenix_canto fenix_asa fenix_mergulho fenix_onda explode_g'}
for k,v in MAG.items():
    for n in v.split():assert n in I,n
VS={k:[[jp,pt]+([falas.FEMPRE[(k,j)]] if (k,j) in falas.FEMPRE else []) for j,(jp,pt) in enumerate(v)] for k,v in falas.PRE.items()}
FR={k:[falas.ACT[k],pt]+([falas.FEMACT[k]] if k in falas.FEMACT else []) for k,pt in falas.PT.items()}
J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
open(D+'som_indice.js','w').write('// Índice dos sons: {nome:[pacote, duração em s, ganho, boca]}. Gerado por ferramentas/audio/monta.py\nwindow.ELD_SOM={files:{},poe(p,o){this.files[p]=o;},\nindex:'+J(I)+',\nversos:'+J(VS)+',\nfrases:'+J(FR)+',\nmagias:'+J({k:v.split() for k,v in MAG.items()})+'};\n')
T=0
for p,i in P.items():z=grava(p,i);T+=z;print(p,len(i),'%.2f MB'%(z/1e6))
print('total %.1f MB, falas que faltam %d'%(T/1e6,falta))
