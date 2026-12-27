import json,re
NOME={"orbe":"火炎球","lanca":"昇炎槍","arsenal":"天炎剣陣","juizo":"太陽の審判","eterno":"天界殲滅","genese":"黒き太陽の創世","escudo":"炎の盾","passo":"炎歩","sopro":"熱風","muralha":"炎の壁","correntes":"ヘパイストスの鎖","laminas":"紅刃乱舞","egide":"鳳凰の盾","vortice":"紅蓮の渦","espelho":"炎の鏡","cinzas":"灰となれ","coracao":"灼熱の心臓","selo":"紅の封印","purifica":"浄化の炎","santuario":"永遠なる太陽の聖域、展開","fenix":"原初の鳳凰、舞い上がれ"}
# leitura dada ao sintetizador quando o kanji é raro
LE={"orbe":"かえんきゅう！","lanca":"しょうえんそう！","arsenal":"てんえん、けんじん！","juizo":"太陽の、審判！","eterno":"天界、殲滅！","genese":"黒き太陽の、創世！","escudo":"炎の盾！","passo":"えんぽ！","sopro":"ねっぷう！","muralha":"炎の壁！","correntes":"ヘパイストスの、鎖！","laminas":"こうじん、乱舞！","egide":"鳳凰の盾！","vortice":"ぐれんの渦！","espelho":"炎の鏡！","cinzas":"灰となれ！","coracao":"灼熱の心臓！","selo":"くれないの、封印！","purifica":"浄化の炎！","santuario":"永遠なる太陽の聖域、展開！","fenix":"原初の鳳凰、舞い上がれ！"}
PRE={"orbe":[["炎よ！","Chamas!"]],
"lanca":[["貫け、炎の槍よ。","Perfure, lança de fogo."],["もっと、高く！","Mais alto!"],["天まで、届け！","Alcance os céus!"]],
"arsenal":[["剣よ、我が声に集え。","Espadas, atendam à minha voz."],["十の刃、百の刃。","Dez lâminas, cem lâminas."],["逃げ場は、ないぞ。","Não há para onde fugir."]],
"juizo":[["太陽よ、その瞳を開け。","Sol, abra os seus olhos."],["罪も影も、すべて照らせ。","Ilumine todo pecado e toda sombra."],["これが、裁きの光だ。","Esta é a luz do julgamento."]],
"eterno":[["天よ、扉を開け。","Céus, abram as portas."],["星を焦がし、夜を焼き尽くせ。","Queime as estrelas e consuma a noite."],["もう、誰にも止められない。","Ninguém mais pode deter isto."]],
"genese":[["光よ、沈め。","Luz, afunde."],["闇を喰らい、無から生まれろ。","Devore a escuridão e nasça do nada."],["見せてやるよ。本当の、終わりを。","Vou te mostrar o verdadeiro fim."]],
"escudo":[["守れ、炎よ！","Proteja-me, fogo!"]],"passo":[["灯れ！","Acenda!"]],"sopro":[["燃え尽きろ！","Vire cinzas!"]],
"muralha":[["炎よ、立ち上がれ！","Chamas, levantem-se!"]],"correntes":[["鎖よ、縛り上げろ！","Correntes, prendam-no!"]],
"laminas":[["舞え、紅の刃！","Dancem, lâminas carmesins!"]],"egide":[["翼よ、守り抜け！","Asas, protejam até o fim!"]],
"vortice":[["渦を巻け、紅蓮！","Gire, inferno carmesim!"]],"espelho":[["その力、返してやる。","Vou devolver esse poder."]],
"cinzas":[["灰よ、風に乗れ。","Cinzas, sigam o vento."]],"coracao":[["鼓動よ、燃え上がれ！","Coração, incendeie-se!"]],
"selo":[["逃がさない。封じる！","Não vai escapar. Eu selo você!"]],"purifica":[["清らかなる火よ。","Ó fogo puro."]],
"santuario":[["永遠の光よ、ここに。","Luz eterna, venha até aqui."],["誰も、ここには踏み込めない。","Ninguém pode pisar aqui."]],
"fenix":[["灰の底から、目を覚ませ。","Desperte do fundo das cinzas."],["千年の炎を、その翼に。","Mil anos de fogo nessas asas."]]}
ACT={"ataque":"はっ！","ataque2":"せいっ！","ataque3":"そこだ！","ataque4":"もらった！","ataque5":"遅い！","dash":"ふっ！","dash2":"こっちだ！","dash3":"行くぞ！","aparo":"甘い！","aparo2":"見えてるよ。","defesa":"くっ！","forca":"うおおおっ！","golpe":"おらあっ！","respira":"ふう。","mana":"力が、みなぎる！","foco":"見切った。","pulo":"はっ！","dano":"ぐあっ！","dano2":"うっ！","dano3":"くそっ！","vence":"終わりだ。","vence2":"まだ、やるかい？","comeca":"さあ、始めようか。","finaliza":"これで、終わりだ！","cai":"まだ、だ。","grande":"消し飛べ！"}
PT={"ataque3":"Aí!","ataque4":"Te peguei!","ataque5":"Lento!","dash2":"Por aqui!","dash3":"Lá vou eu!","aparo":"Fraco!","aparo2":"Eu estou vendo.","mana":"O poder transborda!","foco":"Já li você.","dano3":"Droga!","vence":"Acabou.","vence2":"Ainda quer continuar?","comeca":"Bem, vamos começar?","finaliza":"Isto acaba agora!","cai":"Ainda... não.","grande":"Desapareça!"}
FEMACT={"golpe":"たあっ！","forca":"はあああっ！","vence2":"まだ、やるの？","comeca":"さあ、始めましょう。","dano":"きゃあっ！","dano3":"しまった！","ataque4":"もらった！","aparo2":"見えているわ。","dash3":"行くわよ！","vence":"終わりよ。","finaliza":"これで、終わりよ！","defesa":"くっ！"}
FEMPRE={("juizo",2):"これが、裁きの光よ。",("genese",2):"見せてあげる。本当の、終わりを。",("arsenal",2):"逃げ場は、ないわ。",("espelho",0):"その力、返してあげる。"}
FEMNPC={"ataque":"敵が来たわ！","esbarraB":"ちょっと、気をつけてよ！","render":"降参するわ！","alto":"そこで止まりなさい！","vence":"やった、勝ったわ！","olaAmigo":"また会えてうれしいわ。","trabalho":"仕事に戻るわ。","interesse":"何かご用？","saudacao":"旅の人かしら？","favor":"お願いがあるの。","resposta":"まあ、いつも通りよ。","paz":"もう大丈夫よ。","bravo":"許さないわ！","estranho":"何かしら？","fim":"終わったわね。","comida":"お腹がすいたわ。","comida2":"私もよ。","mago":"魔法を学びたいの？","sim":"わかったわ。","lutar":"さあ、来なさい！"}
src=open('/home/user/eldaria_src/Eldaria/dados/falas_jp.js').read();NPC=json.loads(src[src.index('{'):src.rindex('}')+1])
GRITO={"fugir","ajuda","render","perdao","alto","proteger","lutar","ataque","vence","chama","cuidado","reporta","curar","urgente","fogo","acorda","atacado","bravo","coragem","magia","voo","olha","esbarraB","admira"}
VOZ={"hero":dict(m="2e1f",calmo=("close",1.),grito=("close-shout",2.),leve=("ノーマル",1.)),
"frio":dict(m="3dab",calmo=("ノーマル",1.),grito=("ノーマル",1.),leve=("ノーマル",1.)),
"bravo":dict(m="47e5",calmo=("Heavy",1.),grito=("Shout",2.),leve=("Mid",1.)),
"mage":dict(m="1b28",calmo=("標準",1.),grito=("怒り",1.6),leve=("標準",1.),fem=1)}
NV={"m1":dict(m="47e5",n=("Mid",1.),g=("Shout",1.5)),"m2":dict(m="3dab",n=("ノーマル",1.),g=("ノーマル",1.)),"v1":dict(m="696c",n=("ノーマル",1.),g=("ノーマル",1.)),"f1":dict(m="f501",n=("Happy",.7),g=("Fear",1.2),fem=1),"f2":dict(m="1b28",n=("喜び",.6),g=("驚き",1.),fem=1)}
def lista():
    L=[]
    def add(i,m,t,e,**k):L.append(dict(id=i,modelo=m,texto=t,estilo=e[0],peso=e[1],**k))
    for v,q in VOZ.items():
        fem=q.get('fem')
        for s,t in LE.items():
            gr=s in("eterno","genese","juizo","fenix","santuario")
            add(f"{v}_{s}",q['m'],t,q['grito'],len=1.12 if gr else 1.02,into=1.25,sdp=.35)
        for s,Ls in PRE.items():
            for i,(jp,_) in enumerate(Ls):
                t=FEMPRE.get((s,i),jp) if fem else jp
                add(f"{v}_pre{'' if i==0 else i+1}_{s}",q['m'],t,q['grito'] if '！' in t else q['calmo'],len=1.0 if '！' in t else 1.06,into=1.15)
        for s,t in ACT.items():
            t=FEMACT.get(s,t) if fem else t
            add(f"{v}_act_{s}",q['m'],t,q['grito'] if '！' in t else q['calmo'],len=1.0,into=1.2)
    for v,q in NV.items():
        for s,(jp,_) in NPC.items():
            t=FEMNPC.get(s,jp) if q.get('fem') else jp
            add(f"npc_{v}_{s}",q['m'],t,q['g'] if s in GRITO else q['n'],len=1.0,into=1.1)
    return L
if __name__=='__main__':
    L=lista();print(len(L));M={}
    for q in L:M.setdefault(q['modelo'],[]).append(q)
    print({k:len(v) for k,v in M.items()})
    G=[M['2e1f']+M['f501'],M['47e5'],M['1b28'],M['3dab']+M['696c']]
    G=[M['2e1f']+M['f501']+M['696c'],M['47e5']+M['3dab'][:len(M['3dab'])//2],M['1b28']+M['3dab'][len(M['3dab'])//2:]]
    for i,g in enumerate(G):json.dump(g,open(f'v{i}.json','w'));print(len(g))
