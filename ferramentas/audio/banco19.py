# vozes de dor e de súplica dos inimigos (versão 19): trata, nivela e acrescenta aos bancos npc_*. uso: ELD_AUDIO=pasta ELD_DADOS=.../dados python3 banco19.py
import sys,os,json,re
from pacote import *
import pvoz
pvoz.V=S+'/aivis/v19/'
for k in('m1','m2','f1','f2'):
    for q in json.load(open(f'{S}/aivis/n19_{k}.json')):pvoz.L[q['id']]=q
g=D+'som_indice.js';ix=open(g).read();I=json.loads(ix[ix.index('index:{')+6:ix.index(',\nversos:')])
for k in('m1','m2','f1','f2'):
    f=D+f'som_npc_{k}.js';t=open(f).read()
    for i in [i for i in pvoz.L if i.startswith(f'npc_{k}_dor_')]:
        r=pvoz.trata(i);assert r,i
        _,d,v,x=r;c=i.split('_')[-1][0];alvo={'x':-14,'d':-16,'s':-18.5,'g':-20,'m':-19}[c]
        I[i]=[f'npc_{k}',round(d,3),round(float(np.clip(10**((alvo-v)/20),.2,1.5)),3)]
        b=base64.b64encode(open(f'voz/{i}.ogg','rb').read()).decode();t=re.sub(',\n"'+i+'":"[^"]+"','',t);assert t.endswith('"});\n');t=t[:-4]+',\n'+json.dumps(i)+':"'+b+'"});\n';print(i,I[i][1:],'%.1f'%v)
    open(f,'w').write(t)
ix=ix[:ix.index('index:{')+6]+json.dumps(I,ensure_ascii=False,separators=(',',':'))+ix[ix.index(',\nversos:'):];open(g,'w').write(ix)
