import sys;from mesa import *
for n in sys.argv[1:]:
    E=eventos(fonte(n));print(n,len(E),' '.join('%.1f+%.2f'%(a/SR,(b-a)/SR) for a,b in E[:16]))
