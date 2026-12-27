# acrescenta as falas das três magias novas aos bancos de voz e ao índice, sem refazer o resto
import sys,os,json,re
sys.path.insert(0,'/home/user/eldaria_src/ferramentas/audio')
from pacote import *
import pvoz
D='/home/user/eldaria_src/Eldaria/dados/';L=pvoz.L
VG={"ひいろの、大潮！":"iionooio","かみゃく、断裂！":"aauaneu","こうせい、落とし！":"ooeiooi","大地よ、赤く染まれ。":"aiioaauoae","炎よ、波となれ。":"onoooaioae","すべてを、飲み込め！":"ueeooioe","地の底で、燃えろ！":"iooeoeo","赤き星よ、落ちてこい！":"aaioiooieoi".replace(' ','')}
def boca(x,t):
    v=VG[t];h=1920;e=np.array([np.sqrt((x[k:k+h]**2).mean()) for k in range(0,len(x),h)]);e/=e.max()+1e-9
    on=np.where(e>.12)[0];s=''
    for k,q in enumerate(e):
        if q<=.12:s+='0n';continue
        j=min(len(v)-1,int(np.searchsorted(on,k)/len(on)*len(v)));s+=f'{min(9,int(q**.7*9.9))}{v[j]}'
    return s
I={};P={}
for i in L:
    r=pvoz.trata(i);assert r,i
    _,d,f,x=r;v=i.split('_')[0];alvo=-11.5 if '_pre' not in i else -13
    I[i]=['voz_'+v,round(d,3),round(float(np.clip(10**((alvo-f)/20),.3,1.5)),3),boca(x,L[i]['texto'])];P.setdefault(v,{})[i]=f'voz/{i}.ogg';print(i,I[i][1:3])
J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
for v,q in P.items():
    f=D+f'som_voz_{v}.js';t=open(f).read();assert t.endswith('"});\n') and f'"{v}_mare"' not in t
    t=t[:-4]+''.join(',\n'+json.dumps(k)+':"'+base64.b64encode(open(p,'rb').read()).decode()+'"' for k,p in q.items())+'});\n';open(f,'w').write(t);print(f,len(t))
f=D+'som_indice.js';t=open(f).read();assert t.count('index:{')==1 and t.count('versos:{')==1 and t.count('magias:{')==1
VS={"mare":[["大地よ、赤く染まれ。","Terra, tinja-se de vermelho."],["炎よ、波となれ。","Chamas, tornem-se onda."],["すべてを、飲み込め！","Engula tudo!"]],"fenda":[["地の底で、燃えろ！","Queime no fundo da terra!"]],"estrela":[["赤き星よ、落ちてこい！","Estrela vermelha, caia!"]]}
MG={"mare":["mana_ini","sopro_fogo","explode_g2","rajada","coluna_fim","carga_max"],"fenda":["selo_traca","explode_m2","explode_g2","quebra_pedra","carga_max"],"estrela":["mana_ini","suga","rajada","explode_g2","entulho","chao_treme","carga_max"]}
idx=json.loads(t[t.index('index:{')+6:t.index(',\nversos:')])
for k in MG:MG[k]=[n for n in MG[k] if n in idx or print('sem som',n)]
t=t.replace('index:{','index:'+J(I)[:-1]+',').replace('versos:{','versos:'+J(VS)[:-1]+',').replace('magias:{','magias:'+J(MG)[:-1]+',');open(f,'w').write(t)
