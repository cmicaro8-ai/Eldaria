# sons do Impulso (tecla E): mesmas gravações e mesma mesa das magias e dos impactos; perfil medido nos vídeos de referência
# ELD_AUDIO=pasta das gravações python3 faz.py saida r18
from mesa import *
def l(*a,**k):return(a,k)
def m(*C,**k):return lambda:mix(*[L(*a,**q) for a,q in C],**k)
R={}
# carga: 5 s subindo sem parar, do ronco ao grito de energia
def carga():
    T=5.2;n=int(T*SR);u=np.linspace(0,1,n)[:,None]
    def cam(s,a,r,g,**k):
        _,x=L(s,a,a+T*r+.05,g=g,r=r,fi=.05,fo=.1,**k);y=np.zeros((n,2),np.float32);x=x[:n];y[:len(x)]=x;return y
    o=cam('sb_quake',12,1,-10,lp=220)*(.25+.75*u)+cam('en_drone',3,1.1,-7,hp=70)*(.15+.85*u**1.2)+cam('fi_rumble',4,1.1,-7,hp=90)*(.3+.7*u)
    o+=cam('mg_airamb',1,1.25,-2,hp=400)*(.15+.85*u)+cam('en_charge',0,1,1,hp=150)*(.3+.7*u)+cam('mg_ecast',0,.8,-1,hp=900,ar=5)*(.1+.9*u**1.5)+cam('mg_eloop',0,1.2,-7,hp=1500)*u**1.4
    o+=cam('am_hurr',30,1.3,-3,hp=350)*u**1.6
    x=o*(1.1-.1*u);x=np.tanh(x/abs(x).max()*1.7)/np.tanh(1.7);x=filtro(x,'high',24);k=int(.02*SR);x[-k:]*=np.linspace(1,0,k)[:,None];return x*.9
R['imp_carga']=carga
# degrau da carga: pulso grave com brilho em cima
R['imp_pulso']=m(l('im_006',on=1,g=-2,b=1.6,fo=1),l('sb_low10',on=1,g=-1,r=.95),l('mg_push',on=1,g=-4),l('mg_eshort',on=1,g=-10,b=1.2,fo=.6,hp=900),sat=1.6,sala_=(1,.07),dur=1.8,fim=.6)
# sumiço: estalo de ar, zunido agudo e o corte passando (toque e carga pequena também usam)
R['imp_some']=m(l('an_swcut',on=1,g=-1,r=1.25,ar=6),l('wh_fast',ev=1,g=-3,r=1.15),l('mg_wshort',on=1,g=-2,r=1.3,b=1.2,fo=.5),l('wh_whip',a=.35,b=1.3,g=-4,r=1.35,at=.02,fo=.4),l('sb_low10',on=1,g=-5,r=1.2,b=.6,fo=.35),l('sw_shing',on=1,g=-7,hp=2500,b=1,fo=.6),l('sw_cuts',ev=1,g=-1,r=1.1,hp=1200,ar=4,fo=.2),l('ex_short19',on=1,g=-6,r=1.15,b=.5,fo=.3),sat=1.7,sala_=(.7,.08),dur=1.5,fim=.5)
# barreira do som: estalo duplo, pancada funda, ar rasgando e trovão rolando
def boom(r,g,tr,dur,sat,cauda):
    return m(l('ex_crack',on=1,g=-3,r=r,b=1.2,fo=.6,hp=120),l('an_boom',on=1,g=-3,r=r,ar=7),l('mg_eimp',on=1,g=-6,hp=1500,ar=5,b=2,fo=1.4),l('ex_nt',on=1,g=-1,r=r*.95,ar=8),l('ex_nt',on=1,g=-2,r=r*1.08,at=.085,hp=60,ar=8),l('sb_low10',on=1,g=1,r=r*.85),l('im_h18',on=1,g=g,r=r,at=.02,b=5.5,lp=400,fo=3),l('im_006',on=1,g=-3,r=r*.9,b=3,fo=2),
        l('mg_airimp',on=1,g=-6,at=.03,fo=1),l('en_blast',on=1,g=-11,at=.05,b=2.5,fo=1.5),*([l('th_big',on=1,g=tr,at=.16,r=.95,fo=3)] if cauda else []),l('ex_db38',on=1,g=tr-1,at=.3,r=.9,fo=3),sat=sat,sala_=(1.9,.1),dur=dur,fim=dur*.45)
R['imp_boom1']=boom(1.12,-4,-8,3.2,1.9,0)
R['imp_boom2']=boom(.94,-1,-5,6.2,2.3,1)
# voo: vento rasgando, passa e afina para o grave
R['imp_voo']=m(l('wh_dop',on=1,g=-2,r=1.2,b=2.2,fo=1.4),l('en_plasma',on=1,ar=5,g=-4,r=1.1,fo=1),l('wh_air',on=1,g=-4,r=1.2),l('wh_cor5',on=1,g=-7,b=1.6,fo=1.2),sat=1.4,sala_=(.8,.06),dur=2.2,fim=.9)
# golpe da chegada: lâmina brilhante, soco de anime e estouro curto embaixo
R['imp_golpe']=m(l('sw_layer',on=1,ar=4,g=-1,b=1.4,fo=.7),l('an_swcut',on=1,g=0,ar=6),l('fo_blade14',on=1,g=-5,b=.45,fo=.25),l('an_punch',on=1,g=-1,at=.03),l('an_npunch',on=1,g=-4,b=.8,fo=.4,at=.03),l('ex_nt',on=1,g=-3,at=.03),l('sb_low10',on=1,g=0,at=.03,r=.95),l('im_006',on=1,g=-3,at=.03,b=2.6,fo=1.8),l('sw_ringout',on=1,g=-14,b=1.6,fo=1),sat=2,sala_=(1.2,.09),dur=2.8,fim=1.2)
