from mesa import *
from r1 import l,m
from r2 import c
R={}
P='oga:passos2/x/';N='oga:passos3/x/Corsica_S-Walking_in_Snow/Corsica_S-Walking_on_snow_covered_gravel_%s.flac';W='oga:madeira/x/wood_impact/';B='oga:armas/x/sfx/boots-leather-step-%02d.wav';AR='oga:armas/x/sfx/'
sola=lambda i,g=-8:l(B%(i%4+1),on=1,g=g,b=.35,fo=.2)
baixo=lambda g=-9,r=1.5:l('sw_kswing17',on=1,g=g,r=r)
def p(*a):return m(*a,sat=1.2,fim=.08,dur=.6)
for i in range(4):
    r=[1,1.07,.94,1.12][i];k='' if i==0 else str(i+1)
    R['passo_grama'+k]=p(l(P+f'leaves0{i%2+1}.ogg',on=1,g=-1,r=r),sola(i,-9),baixo())
    R['passo_folha'+k]=p(l(P+f'leaves0{(i+1)%2+1}.ogg',on=1,g=0,r=r*.95,ar=2),l('fo_snap',ev=i%4,g=-13,r=1.3),baixo(-12))
    R['passo_pedra'+k]=p(l(P+'stone01.ogg',on=1,g=-2,r=r),sola(i,-3),l(P+'gravel.ogg',ev=0,on=1,b=.18,g=-14,r=r),baixo(-9))
    R['passo_madeira'+k]=p(l(P+f'wood0{i%3+1}.ogg',on=1,g=-1,r=r,ar=3),sola(i,-6),baixo(-10))
    R['passo_neve'+k]=p(l(N%['04','07','11','15'][i],on=1,g=0,b=.5,fo=.15,r=r),baixo(-12))
    R['passo_areia'+k]=p(l('oga:passos5/sand.mp3',ev=[0,2,3,7][i],g=0,b=.42,fo=.15,r=r,ar=2),baixo(-11))
    R['passo_agua'+k]=p(l('fo_bath',ev=[2,3,4,6][i],a=0,b=.5,g=-2,fo=.25,r=r),l('fo_dive',ev=0,g=-6,r=r*1.2),baixo(-12))
R.update({
'pouso':m(l('fo_headb',ev=0,on=1,g=-3),sola(0,-2),l('rk_soil',on=1,g=-6,b=.7,fo=.4),l('fo_cloth',g=-9),sat=1.6,fim=.2,dur=.9),
'pouso_forte':m(l('im_006',on=1,g=-2,b=1.8,fo=1.1),l('rk_soil',on=1,g=-2),l('rk_dirt',g=-7,b=2.4,fo=1),l('sb_low10',on=1,g=-2),sat=1.9,fim=.6,dur=2.6),
'salto':m(l('fo_cloth',g=-2),sola(1,-4),l('wh_act',ev=1,g=-10),fim=.15,dur=.6),'rolar':m(l('fo_cloth',g=-2),l('fo_leather',a=1,b=1.9,g=-4,fo=.3),l('rk_soil',a=.2,b=.9,g=-10,fo=.3),fim=.2,dur=1),
'roupa':m(l('fo_clothm',g=0),fim=.15),
'porta':m(l('fo_dopen',on=1,g=-1),l('fo_speak',ev=0,g=-9,b=.9,fo=.4),fim=.2,dur=1.2),'fecha':m(l('fo_dclose',on=1,g=0),l('fo_headb',ev=1,on=1,g=-9),fim=.2),
'quebra_gelo':m(l('fo_glassv',on=1,b=1,g=-2,fo=.4,r=.9),l('mg_iceblk',a=.8,b=2,g=-3,fo=.7),l('rk_brick',on=1,g=-7),fim=.4,sat=1.3),
'quebra_vidro':m(l('fo_glass',on=1,g=-1,fo=.8),l('fo_glassd',ev=0,g=-8,at=.2,fo=.8),fim=.5,dur=2.4),
'quebra_metal':m(l('sw_crash199',on=1,g=-2,fo=1.2),l('fo_chain10',on=1,g=-4,b=1,fo=.5),l('sw_drop',ev=1,g=-7,at=.25),l('fo_headb',ev=1,on=1,g=-5),sat=1.5,fim=.6,dur=2.4),
'quebra_madeira':m(l('fo_woodp',on=1,g=-2),l('fo_woodd',g=-4,at=.03),l(W+'crack07.mp3.flac',on=1,g=-3),l('fo_woodbr',ev=1,a=.3,b=2.2,g=-5,fo=1),l('fo_headb',ev=0,on=1,g=-5),sat=1.5,fim=.5,dur=2.2),
'quebra_pedra':m(l('rk_hit',on=1,g=-2),l('rk_brick',on=1,g=-3),l('rk_drop',ev=0,g=-5,at=.08),l('fo_headb',ev=3,on=1,g=-3),l('sb_low10',on=1,g=-7),sat=1.6,fim=.5,dur=2),
'quebra_terra':m(l('rk_soil',on=1,g=-1),l('rk_dirt',g=-6,b=1.8,fo=.9),l('fo_headb',ev=2,on=1,g=-4),sat=1.5,fim=.5,dur=2),
'gota':m(l('fo_ubub2',ev=1,b=.25,g=0,r=1.6,fo=.15),sala_=(1.2,.3),fim=.6,dur=1.4),
'trovao':m(l('th_strike',on=1,b=10,g=-1,fo=5),l('th_deep',b=10,g=-3,fo=5),l('th_clap',on=1,b=8,g=-5,fo=4),sat=1.4,sala_=(2.5,.08),fim=3,dur=10),
'trovao2':m(l('th_boom',a=5.9,b=16,g=-1,fo=5),l('th_mid',g=-4,fo=2),l('th_deep',a=.2,b=9,g=-4,fo=5),sat=1.3,sala_=(2.5,.1),fim=3,dur=10),
'corvo':m(l('fo_raven',ev=3,g=0),l('fo_raven',ev=4,g=-3,at=.7),hp_=None) if 0 else m(l('fo_raven',a=4.6,b=6.2,g=0,hp=250,fi=.05,fo=.3),sala_=(1.2,.12),fim=.5),
'corvo2':m(l('fo_crow',a=5,b=6.4,g=0,hp=250,fi=.05,fo=.3),sala_=(1.2,.12),fim=.5),
'coruja':m(l('fo_owl',a=8.4,b=12.4,g=0,hp=180,lp=5000,fi=.5,fo=1),sala_=(1.5,.1),fim=.6),
'uivo':m(l('fo_wolf',a=20,b=26,g=0,hp=200,lp=6500,fi=.6,fo=1.6),sala_=(2,.12),fim=1),
'cavalo':m(l('fo_horse',ev=0,g=0,hp=200,fo=.3),fim=.3),'cavalo2':m(l('fo_snort',ev=0,g=0,fo=.3),fim=.3),
'galo':m(l('fo_rooster',a=1.7,b=3.7,g=0,hp=250,lp=9000,fi=.03,fo=.4),fim=.4),
'cao':m(l('fo_dog',a=3.4,b=5.4,g=0,hp=70,fi=.02,fo=.4),fim=.3),'gato':m(l('fo_cat',a=.2,g=0,hp=200,fo=.2),fim=.2),'gato2':m(l('fo_cat2',ev=0,g=0,hp=200,fo=.2),fim=.2),
'porco':m(l('fo_pig',g=0,fo=.2),fim=.2),'ovelha':m(l('fo_goat',g=0,r=.92,hp=120,fo=.1),fim=.12),
'carro':m(l('fo_cart',a=1,b=3.8,g=0,fi=.3,fo=.8),fim=.5),'serra':m(l('fo_saw',a=8.9,b=11,g=0,fi=.05,fo=.4),fim=.3),
'livro':m(l('fo_page',g=0),l('fo_bookop',ev=1,g=-8),fim=.2),'sino':m(l('fo_bell10',on=1,g=0,fo=.6),l('fo_bell10',on=1,r=.5,g=-5,fo=1.4),sala_=(2.4,.15),fim=1.2),
'pesca':m(l('fo_bath',ev=4,g=-2),l('wh_act',ev=3,g=-8),fim=.3),'garrafa':m(l('fo_cork',on=1,g=0),l('fo_bath',ev=2,g=-10,at=.25,r=1.5),fim=.2),
'arco':m(l('fo_bow',on=1,g=0),l('fo_arrow',a=.2,b=1.2,g=-9,fo=.5),fim=.3,dur=1.2),'flecha':m(l('fo_xbow',on=1,g=0),l(W+'impactwood05.mp3.flac',on=1,g=-4),fim=.3,dur=1.1),
'desaba':m(l('fo_wood7',b=7,g=-2,fo=2.5),l('rk_tumble',g=-2,fo=1.5),l('fo_mine',a=7,b=13,g=-3,fo=2.5),l('rk_sky',a=2,b=8,g=-5,fo=2.5),l('fo_woodbr',ev=2,g=-5,at=.4),l('im_big6',on=1,g=-5,b=4,fo=2),sat=1.7,sala_=(1.6,.07),fim=1.8,dur=7.5),
'agua':m(l('fo_dive',ev=2,on=1,g=0,b=1.9,fo=.9),sat=1.2,fim=.5),'agua2':m(l('oga:passos5/s2.wav',ev=0,g=-2,on=1,fo=.4),l('fo_dive',ev=1,g=-3),fim=.4),
'moeda':m(l('fo_coin',on=1,g=0),fim=.2),'martelo':m(l('fo_anvil1',on=1,g=-3),l('sw_anvil',ev=0,on=1,g=-2),l('fo_hk15',on=1,g=-10),fim=.2),'martelo2':m(l('sw_anvil',ev=1,on=1,g=-1),l('fo_hammer',ev=4,g=-5),l('fo_hk1',on=1,g=-10),fim=.2),
'martelada':m(l('fo_carp',ev=5,g=0),l(W+'impactwood01.mp3.flac',on=1,g=-7),fim=.15),
'arvore_cai':m(l('fo_wood13',g=-2,fo=1),l('fo_wood7',b=8.5,g=-2,at=1.2,fo=3),l('fo_woodbr',ev=0,g=-6,at=.5),sat=1.4,sala_=(1.4,.06),fim=1.6,dur=8),
'tronco_chao':m(l('fo_wood7',on=1,b=3.4,g=-1,fo=1.6),l('im_006',on=1,g=-4,b=2,fo=1.2),l('rk_soil',on=1,g=-4),l('fo_woodp',on=1,g=-7),sat=1.6,fim=.9,dur=3.4),
'vapor':m(l('fi_steam',g=0,fo=1.2),l('fi_ign',b=2,g=-9,fo=1),fim=.6,dur=3.2),
'ui':m(l('fo_xbow',on=1,b=.1,g=-9,fo=.07),l('fo_page',on=1,b=.12,g=-4,r=1.3,fo=.08),l('sw_ringout',on=1,b=.35,g=-12,r=1.5,fo=.3),fim=.1),
'negar':m(l('im_016',on=1,g=-2,b=.3,fo=.2,r=1.4),l('fo_hk15',on=1,g=-8),fim=.1),
# natureza (laços)
'arvores':c('am_wtree',3,24,6,pico=-4),'vento':c('am_wgrass',4,22,6,extra=(('am_wdes',5,-6,0,0,1),),pico=-4),
'passaros':c('am_bird2',4,28,6,hp=300,pico=-4),'grilos':c('am_crick2',3,20,5,extra=(('am_crick',5,-7,1500,0,1),),pico=-6),
'rio':c('am_stream',3,18,4,extra=(('am_river',3,-4,0,0,1),),pico=-4),'mar':c('am_sea',2,30,8,pico=-3),
'chuva':c('am_rain',.5,14,4,pico=-3),'tempestade':c('am_storm',4,26,8,extra=(('am_wmtn',5,-5,0,0,1),('am_hurr',5,-5,0,0,1)),pico=-3),
'voo':c('am_wmtn',8,16,5,extra=(('am_wdes',4,-3,0,0,1.4),('wh_shave',.8,-9,0,0,.8)),pico=-3,ar=3),
'cachoeira':c('am_fall',4,18,5,extra=(('am_fall2',3,-2,0,0,1),('fi_rumble',5,-9,0,0,1)),pico=-3),
'multidao':c('am_crowdb',4,20,6,hp=120,pico=-4),
})
def musica(a,ini=0,fim=None,g=0,gv=0):
    def f():
        x=fonte('oga:mus/'+a);USADOS['oga:mus/'+a]=1
        x=x[int(ini*SR):None if fim is None else int(fim*SR)].copy();x/=abs(x).max()
        if gv:x=prateleira(x,-90,gv)
        return x*.89/abs(x).max()
    return f
R.update({'duelo':musica('boss.wav'),'explora':musica('explora.wav'),'noite':musica('spring.flac',0,None),'batalha':musica('pursuit.wav')})
