# uso: voz.py lista.json saida/   lista=[{id,modelo,texto,estilo,peso,len,sdp,noise,noise_w,pitch,into,seed}]
import sys,json,struct,base64,io,os,numpy as np,torch,scipy.io.wavfile as w
from pathlib import Path
from style_bert_vits2.nlp import bert_models
from style_bert_vits2.constants import Languages
from style_bert_vits2.tts_model import TTSModel
from style_bert_vits2.models.hyper_parameters import HyperParameters
from loguru import logger; logger.remove()
torch.set_num_threads(int(os.environ.get('TH','2')))
bert_models.load_model(Languages.JP,'bert');bert_models.load_tokenizer(Languages.JP,'bert')
import style_bert_vits2.models.infer as INF, time
_o=INF.extract_bert_feature;_c={}
def _f(text,word2ph,*a,**k):
    q=(text,tuple(word2ph))
    if q not in _c:
        if len(_c)>400:_c.clear()
        _c[q]=_o(text,word2ph,*a,**k)
    return _c[q]
INF.extract_bert_feature=_f
A={f[:4]:'m/'+f for f in os.listdir('m')};M={}
def modelo(k):
    if k in M:return M[k]
    f=open(A[k],'rb');n=struct.unpack('<Q',f.read(8))[0];m=json.loads(f.read(n))['__metadata__'];f.close()
    s=np.load(io.BytesIO(base64.b64decode(m['aivm_style_vectors'])),allow_pickle=False)
    p=Path('m/'+k+'.safetensors')
    if not p.exists(): os.symlink(os.path.abspath(A[k]),p)
    M.clear();M[k]=TTSModel(p,HyperParameters.model_validate(json.loads(m['aivm_hyper_parameters'])),s,'cpu');return M[k]
L=json.load(open(sys.argv[1]));O=sys.argv[2];os.makedirs(O,exist_ok=True)
for q in L:
    if os.path.exists(f"{O}/{q['id']}.wav"):continue
    t=modelo(q['modelo']);torch.manual_seed(q.get('seed',1))
    t0=time.time()
    sr,x=t.infer(q['texto'],style=q.get('estilo','ノーマル'),style_weight=q.get('peso',1.),length=q.get('len',1.),sdp_ratio=q.get('sdp',.3),noise=q.get('noise',.6),noise_w=q.get('noise_w',.8),intonation_scale=q.get('into',1.),pitch_scale=q.get('pitch',1.))
    print(q['id'],'%.1f'%(time.time()-t0),flush=True)
    w.write(f"{O}/{q['id']}.wav",sr,x)
