import json,pyopenjtalk
L=json.load(open('todas.json'));json.dump({q['texto']:''.join(p for p in pyopenjtalk.g2p(q['texto']).split() if p in 'aiueoAIUEON').replace('N','n') or 'a' for q in L},open('../mix/vogais.json','w'))
