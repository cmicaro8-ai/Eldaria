from mesa import *
R={}
def cl(*C,**k):return lambda:mix(*C,**k)
class Z:  # adia o carregamento
    def __getattr__(s,n):raise AttributeError
def l(*a,**k):return('L',a,k)
def m(*C,**k):
    def f():return mix(*[L(*c[1],**c[2]) for c in C],**k)
    return f
K='oga:armas/x/sfx/sword-knife-clash-%02d.wav'
# ---------- katana: choque (estalo agudo + corpo de metal + soco grave + brilho curto)
choq=[(1,'sw_mhit4',None,'sw_parry',1.0),(4,'sw_hit2',None,'im_016',1.06),(9,'sw_holly',None,'sw_parry',.92),(18,'sw_multi',0,'im_016',1.12),(7,'sw_mach',0,'ex_short19',.97),(41,'sw_mhit4',None,'im_004',1.12),(27,'sw_mach',1,'sw_parry',1.1),(5,'sw_hit2',None,'ex_short19',.9),(32,'sw_mach',2,'im_016',1.0),(6,'sw_multi',1,'sw_parry',.86)]
for i,(k,b,e,s,r) in enumerate(choq):
    R[f'kchoq{i}']=m(l(K%k,g=-1.5,r=r,on=1,b=2.2,fo=.9,ar=2),l(b,ev=e,on=1,g=-2,r=r*.98,fo=.12,hp=70),l(s,on=1,g=-3.5,b=.5,lp=1800,r=1.05,fo=.3),l('sw_kn4',on=1,g=-6,hp=1500),l('sb_low10',on=1,g=-9,b=.45,r=1.25,fo=.3),l('sw_ringout',on=1,g=-15,r=r*1.03,b=1.1,fo=.7),sat=1.7,sala_=(.55,.07),dur=1.7,fim=.5)
# ---------- corte (ar rasgando + lâmina fina + cauda)
for i in range(8):
    r=[1,1.12,.92,1.2,.86,1.05,1.3,.96][i]
    R[f'kgume{i}']=m(l('sw_cuts',ev=i%6,g=-2,r=r,fo=.2),l('wh_fast',ev=i%5,g=-3,r=r*1.05,at=.02,fo=.1),l('sw_slide',g=-12,r=r*1.5,at=.03,fo=.3,hp=2500),l('wh_whip',a=.35,b=1.2,g=-7,r=1.25*r,fo=.4,gv=3),l('sw_kswing17',g=-6,at=.06,r=r),sat=1.4,sala_=(.45,.08),fim=.2)
for i in range(8):
    r=[1,1.1,.9,1.2,.84,1.04,1.28,.95][i];f=['wh_swirl','wh_rod','wh_tr','wh_whip','wh_swirl','wh_wp','wh_rod','wh_cloth'][i]
    R[f'kvento{i}']=m(l('wh_act',ev=i%6,g=-5,r=r),l(f,g=-1.5,r=r*1.25,fo=.2),l('sw_kswing4',g=-6,r=r),l('wh_fast',ev=(i+2)%5,g=-8,at=.03,r=r*1.1),sat=1.25,fim=.12,dur=.9)
# ---------- arrancada: estouro de ar, sucção e rastro
for i,(a,b,r) in enumerate([('mg_wshort','wh_swirl',1.35),('mg_airwh','wh_dop',1.5),('mg_wblast','wh_tr',1.15),('mg_push','wh_swirl',1.25)]):
    R['arranque'+('' if i==0 else str(i+1))]=m(l(a,on=1,g=-1,r=r,b=1.6,fo=.5),l(b,g=-4,r=1.3+.08*i,fo=.25),l('sb_low10',on=1,g=-3,r=1.3,b=.5,fo=.3),l('wh_cloth',g=-7,r=1.2),l('ex_short19',on=1,g=-9,r=1.25,b=.4,fo=.25),sat=1.5,sala_=(.5,.06),dur=1.5,fim=.3)
# ---------- socos e carne
for n,(p,e,q,r) in {'soco':('fo_hk1',None,'fo_punch1',1),'soco2':('fo_hk15',None,'fo_headb',1),'soco3':('fo_hk27',None,'fo_punch1',.9),'soco4':('fo_hk2',None,'an_punch',.95)}.items():
    R[n]=m(l(p,on=1,g=-1,r=r),l(q,ev=1 if q=='fo_headb' else None,on=1,g=-2.5,r=r,b=.6,fo=.3),l('im_016',on=1,g=-4.5,b=.5,r=1.15,fo=.35,lp=2500),l('sw_kswing17',g=-10,at=0),l('sb_low10',on=1,g=-6,r=1.35,b=.35,fo=.2),sat=2.1,fim=.2,dur=.8)
R['impacto']=m(l('an_punch',on=1,g=-1),l('an_npunch',on=1,g=-3,b=.7,fo=.3),l('im_006',on=1,g=-3,b=1.5,fo=1),l('fo_hk15',on=1,g=-3),l('sb_low10',on=1,g=-3),sat=2,sala_=(.7,.08),fim=.4,dur=1.7)
R['queda']=m(l('fo_headb',ev=2,on=1,g=-2,r=.85),l('rk_soil',on=1,g=-5,b=.8,fo=.4),l('fo_leather',a=2,b=2.5,g=-10,at=.05),l('fo_cloth',g=-8),sat=1.5,fim=.25,dur=1.1)
R['corta']=m(l('fo_blade1',ev=0,on=1,g=-2),l('sw_knife34',on=1,g=-3),l('fo_splat',ev=0,g=-5,at=.04),l('fo_gore2',ev=0,g=-5,at=.02),l('sw_melee4',on=1,g=-7,b=.4,fo=.25),sat=1.5,fim=.2)
R['corta2']=m(l('fo_blade4',ev=0,on=1,g=-2),l('sw_cuts',ev=3,g=-4),l('fo_splat',ev=2,g=-5,at=.05),l('fo_gore3',on=1,g=-7,b=.7,fo=.3,at=.02),l('fo_punch1',on=1,g=-6),sat=1.5,fim=.2)
R['cortaGrave']=m(l('fo_blade14',on=1,g=-2),l('fo_ripp',on=1,g=-4,b=.9,fo=.4),l('fo_gore4',on=1,g=-3,b=.9,fo=.3),l('sw_melee4',on=1,g=-3,b=.8,fo=.4),l('fo_splat',ev=1,g=-6,at=.12),sat=1.6,fim=.3)
R['ofego']=m(l('an_fwarr',g=0),fim=.1)
R['kguarda']=m(l('sw_sheath',g=-2,b=.8),l('sw_shing',ev=0,g=-9,r=.9),l(K%14,on=1,at=.62,g=-3,fo=.2),fim=.15)
R['ksaca']=m(l('sw_unsh',ev=0,a=.15,b=1.1,g=-4,fo=.2,r=1.3),l('sw_shing',ev=1,at=.28,g=0,fo=.3),l('sw_gleam',b=1.5,at=.42,g=-13,fo=1.1),l('wh_fast',ev=1,at=.3,g=-9),sala_=(.6,.07),fim=.4,dur=2)
R['perfeita']=m(l(K%10,on=1,g=-1,b=2,fo=1),l('sw_parry',on=1,g=-1.5),l('im_chime',on=1,g=-3,b=2.2,fo=1.6),l('sw_gleam',g=-13,b=2,at=.05,fo=1.4),l('sw_mhit4',on=1,g=-4),sat=1.7,sala_=(1.0,.1),dur=2.6,fim=.9)
R['raspa']=m(l('sw_swscr',g=0,b=1.8,fo=.7),l('sw_scr',ev=1,g=-6,at=.05),l(K%26,g=-8),sat=1.3,fim=.4)
R['trava']=m(l('sw_scr',ev=0,g=-3),l('sw_scr',ev=2,g=-3,at=.45,r=.9),l('sw_swscr',a=.1,b=1.6,g=-3,fo=.6,r=.8),l(K%36,on=1,g=-3),l('sb_low10',on=1,g=-6),sat=1.6,fim=.3)
R['brilho']=m(l('sw_gleam',g=-2,b=1.4,fo=.9),l('sw_ringout',on=1,g=-9,b=1,fo=.6,r=1.2),fim=.4)
R['bate']=m(l('sw_shield',ev=1,on=1,g=-1),l('oga:escudo/x/impact.3.ogg',on=1,g=-4),l('im_016',on=1,g=-6,b=.6,fo=.4),sat=1.6,fim=.3)
R['quebraG']=m(l('sw_crash199',on=1,g=-1,b=2,fo=1),l('rk_smash',ev=0,on=1,g=-3),l('sw_metalhit',on=1,g=-5,b=1.4,fo=.8),l('ex_short19',on=1,g=-4),l('fo_glass',on=1,g=-9,b=1.2,fo=.6),sat=1.7,sala_=(.8,.08),fim=.6,dur=2.6)
R['chama']=m(l('fi_orc',on=1,g=0,fo=.5),l('mg_dragon',a=.5,g=-6,fo=.8),l('fi_flamer',a=.8,b=2.4,g=-7,fo=.8,ar=4),sat=1.2,fim=.4,dur=2.4)
R['grito']=m(l('an_warr',g=0),l('fo_cloth',g=-14),fim=.1)
# quadro de impacto: usado no instante em que a imagem vira preto e branco
R['quadro']=m(l('im_006',on=1,g=0),l('sw_parry',on=1,g=-2,ar=4),l('an_boom',on=1,g=-3),l('ex_9',on=1,g=-6,b=1,fo=.6),l('sb_drone',a=.4,b=2.8,g=-7,fi=.05,fo=1.4),sat=2.2,sala_=(1.2,.1),fim=1,dur=3.4)
R['rajada']=m(*[l('sw_cuts',ev=i%6,at=i*.075,g=-5,r=1.1+.05*(i%4)) for i in range(9)],*[l(K%k,on=1,at=i*.09+.03,b=.5,fo=.3,g=-5) for i,k in enumerate((13,15,20,29,33,14,16))],l('wh_shave',b=1.6,g=-9,r=1.6),sat=1.6,sala_=(.5,.06),fim=.3)
R['tecnica']=m(l('mg_surge',on=1,g=-3,b=1.6,fo=.6),l('sw_shing',ev=1,g=-2,at=.08),l('fi_orc',on=1,g=-3,at=.05),l('im_004',on=1,g=-4,b=1.6,fo=.8),l('sb_low10',on=1,g=-4),sat=1.5,sala_=(.8,.08),fim=.5,dur=2.4)
R['duelo_ini']=m(l('im_cht96',a=.8,b=4.2,g=-1,fo=2.2),l('sw_shing',ev=1,at=.9,g=-9),sala_=(1.2,.08),fim=1)
# ---------- explosões (sucção não entra aqui: fica em 'suga')
def ex(corpo,golpe,det,r=1,sub=-3,ca=None,dur=None,sat=1.9,s=(1.2,.08),rg=-7):
    c=[l(corpo,on=1,g=-1,r=r,fo=1.2),l(golpe,on=1,g=-2,fo=.6),l('sb_low10',on=1,g=sub,r=.95*r),l('sw_crash199',on=1,g=-17,lp=6000,b=1.5,fo=1)]
    for i,d in enumerate(det):c.append(l(d,at=.16+.22*i,g=rg-1.5*i,fo=.8,ar=2))
    if ca:c+=ca
    return m(*c,sat=sat,sala_=s,dur=dur,fim=1.1 if (dur or 9)>3 else .5)
R['explode_p']=ex('ex_short19','an_boom',['rk_hit'],1.05,-4,dur=2.2,s=(.6,.06),rg=-9)
R['explode_p2']=ex('ex_nt','an_punch',['rk_brick'],1.08,-4,dur=2.2,s=(.6,.06),rg=-10)
R['explode_p3']=ex('ex_9','im_016',['fi_orc'],1.0,-3,dur=2.3,s=(.6,.06),rg=-7)
R['explode_m']=ex('ex_l7','ex_9',['rk_dirt','rk_slide'],1,-3,dur=5)
R['explode_m2']=ex('ex_sci4','ex_short19',['rk_soil','rk_tumble'],.95,-3,ca=[l('mg_wexp',on=1,g=-4,fo=1)],dur=5)
R['explode_m3']=ex('ex_l8','mg_wblast',['rk_scree'],1,-3,dur=5.2,rg=-11)
big=lambda *x:[l('im_006',on=1,g=-3),l('sb_drone',a=.3,g=-5,fi=.05,fo=1.4,r=.8),*x]
R['explode_g']=ex('ex_e8','ex_med',['rk_dirt','rk_tumble','rk_slide'],1,-2,ca=big(l('th_big',on=1,g=-6,at=.25,fo=3)),dur=9.5,s=(2,.1),sat=2.1)
R['explode_g2']=ex('ex_plh','ex_l7',['rk_stream','rk_scree'],.9,-2,ca=big(l('mg_eimp',on=1,g=-5,fo=3)),dur=9,s=(2,.1),sat=2.1)
R['explode_x']=ex('ex_e8','ex_9',['rk_tumble','rk_stream','rk_sky'],.8,-1,ca=big(l('ex_wz',a=2.6,b=8,on=0,g=-3,r=.8,fo=3),l('im_thun',on=1,g=-4,at=.3,r=.85,fo=5),l('th_deep',b=11,at=.7,g=-3,fo=6),l('sb_volc',a=5,b=13,at=.6,g=-9,fi=.8,fo=5)),dur=15,s=(3,.12),sat=2.3)
R['explode_longe']=m(l('ex_how',on=1,g=-3,fo=2),l('th_deep',b=8,g=-2,fo=5),l('ex_far',on=1,g=-8),l('sb_low10',on=1,g=-4,r=.8),sat=1.3,sala_=(2.5,.12),fim=2,dur=9)
R['suga']=m(l('ex_nt',rev=1,g=-3,r=.8,fi=.5,fo=.005),l('mg_airbrk',a=0,b=2,rev=1,g=-5,fi=.8,fo=.005),l('wh_rise',g=-7,at=.55,fo=.01),l('sb_drone',a=0,b=1.6,g=-7,fi=.8,fo=.02),fim=.012,sat=1.3)
R['zumbido']=m(l('sw_gleam',g=0,r=.62,fi=.4,fo=2.5),l('sw_ringout',on=1,g=-6,r=.7,fi=.2,fo=2),l('sb_drone',g=-3,fi=.3,fo=1.5),sala_=(2.5,.2),fim=2,dur=6)
R['entulho']=m(l('rk_dirt',g=-1,fo=1),l('rk_scree',a=1,b=6,g=-7,at=.3,fo=2),l('rk_tumble',g=-3,at=.2,fo=1.5),l('fo_wood13',a=2,g=-10,at=.6,fo=1),fim=1.2)
R['entulho2']=m(l('rk_stream',g=-2,b=7,fo=3),l('rk_slide',g=-4,at=.5,fo=1.5),l('rk_crumb',g=-9,at=1,fo=1.5),fim=1.5)
R['rachadura']=m(l('rk_evo',ev=0,g=-1,on=1,r=.8),l('im_big6',on=1,g=-2,b=3,fo=2),l('rk_door',a=.2,b=3,g=-5,fo=1.5),l('rk_smash',ev=1,g=-5,at=.1),l('rk_hit',g=-6,at=.35),sat=1.7,sala_=(1.2,.08),fim=1)
R['chao_treme']=m(l('sb_quake',a=4,b=9.5,g=-1,fi=.15,fo=2.5),l('rk_sky',a=2,b=7,g=-7,fi=.2,fo=2.5),l('sb_volc',a=9,b=14,g=-7,fi=.2,fo=2),sat=1.3,fim=1.8)
R['airburst']=m(l('mg_wblast',on=1,g=-1),l('mg_airimp',on=1,g=-3,fo=1),l('wh_cor',a=.9,b=2.9,g=-6,at=.05,fo=.9),l('sb_low10',on=1,g=-3),l('ex_far',on=1,g=-9,b=2,fo=1),sat=1.6,sala_=(1.2,.08),fim=.8,dur=3.4)
R['wave']=m(l('wh_air',g=-1,r=.75,fo=1),l('mg_wlow',g=-4,at=.2,r=.8,fo=1.5),l('im_cht214',a=.5,b=6,g=-4,fo=3),l('th_big',on=1,g=-9,b=6,fo=3),sat=1.3,sala_=(1.8,.1),fim=1.8)
