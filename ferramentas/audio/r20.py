# sons de voo e de golpe que passa rente ao ouvido (versão 20): só gravações reais, mesma mesa dos outros
# ELD_AUDIO=pasta das gravações python3 faz.py saida r20
from mesa import *
def l(*a,**k):return(a,k)
def m(*C,**k):return lambda:mix(*[L(*a,**q) for a,q in C],**k)
R={}
R['voo_sobe']=m(l('mg_push',on=1,g=-4,hp=60),l('wh_swirl',on=1,g=-2,r=1.15,b=1.6,fo=1,ar=6),l('wh_fast',ev=2,g=-3,r=.9,ar=4),l('sb_low10',on=1,g=-3,r=1,b=1,fo=.7),l('wh_act',ev=2,g=-3,r=.85),l('am_hurr',a=30,b=32,g=-9,hp=300,fi=.05,fo=1.7),sat=1.4,sala_=(.8,.05),dur=1.9,fim=.9)
R['voo_vira']=m(l('wh_air',on=1,g=-1,r=1.05,hp=90,ar=5),l('wh_cor',on=1,g=-4,r=1.2,b=.9,fo=.5,hp=90,ar=5),l('wh_cloth',ev=0,g=-9,b=.6,fo=.3),sat=1.2,dur=.95,fim=.4)
R['voo_freia']=m(l('wh_swirl',on=1,g=-2,r=.9,b=1.4,fo=.9,ar=7),l('wh_cloth',ev=1,g=-5),l('am_hurr',a=33,b=34.6,g=-6,hp=250,fi=.03,fo=1.3),l('wh_act',ev=4,g=-6,r=.7),sat=1.3,dur=1.5,fim=.7)
R['voo_esq']=m(l('wh_fast',ev=2,g=-1,r=1),l('wh_whip',a=.35,b=1,g=-6,r=1.1,fo=.4),l('wh_cloth',ev=2,g=-7,b=.5,fo=.2),l('wh_air',on=1,g=-5,r=1.35,b=.7,fo=.4),sat=1.4,dur=.75,fim=.3)
for i,(e,r) in enumerate(((1,1.25),(3,1.12),(4,1.4))):
    s='' if not i else str(i+1)
    # lâmina: estalo de ar curtíssimo e o fio cantando
    R['passa_lamina'+s]=m(l('wh_fast',ev=e,g=0,r=r,ar=5),l('fo_arrow',on=1,g=-3,r=1.05+.12*i,b=.35,fo=.2,hp=500),l('sw_shing',on=1,g=-13,hp=3200,b=.45,fo=.35,at=.03,r=1+.07*i),sat=1.5,dur=.5,fim=.22)
    # magia: ronco do fogo passando, tom que cai
    R['passa_magia'+s]=m(l('wh_dop',on=1,g=-1,r=1.75+.2*i,b=.75,fo=.4),l('wh_fire',on=1,g=-3,r=1.2+.1*i,b=.6,fo=.35),l('wh_fast',ev=e,g=-5,r=.95+.05*i),sat=1.5,dur=.7,fim=.3)
R['voo_rasga']=lambda:laco('am_hurr',30,10,x=2,hp=320,ar=9,r=1.45,pico=-3,extra=(('am_wdes',4,-6,500,0,1.6),))
