import json
LE={"mare":"ひいろの、大潮！","fenda":"かみゃく、断裂！","estrela":"こうせい、落とし！"}
PRE={"mare":["大地よ、赤く染まれ。","炎よ、波となれ。","すべてを、飲み込め！"],"fenda":["地の底で、燃えろ！"],"estrela":["赤き星よ、落ちてこい！"]}
V={"hero":("2e1f",("close",1.),("close-shout",2.)),"frio":("3dab",("ノーマル",1.),("ノーマル",1.)),"bravo":("47e5",("Heavy",1.),("Shout",2.)),"mage":("1b28",("標準",1.),("怒り",1.6))}
A=[]
for v,(m,c,g) in V.items():
    L=[]
    for s,t in LE.items():L.append(dict(id=f"{v}_{s}",modelo=m,texto=t,estilo=g[0],peso=g[1],len=1.08,into=1.25,sdp=.35))
    for s,P in PRE.items():
        for i,t in enumerate(P):
            e=g if '！' in t else c;L.append(dict(id=f"{v}_pre{'' if i==0 else i+1}_{s}",modelo=m,texto=t,estilo=e[0],peso=e[1],len=1.0 if '！' in t else 1.06,into=1.15))
    json.dump(L,open(f'n17_{v}.json','w'));A+=L
json.dump(A,open('n17.json','w'));print(len(A))
