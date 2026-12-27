#!/usr/bin/env python3
"""Gera o continente de Eldoria: relevo, rios, estradas, biomas e lugares -> Eldaria/dados/mundo.js
uso: python3 gera.py [mundo_antigo.js]   (o antigo empresta só o terreno talhado sob os três castelos)
Precisa de numpy e scipy. Mesma semente, mesmo mundo."""
import sys, os, re, json, zlib, base64, math
import numpy as np
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
AQUI = os.path.dirname(os.path.abspath(__file__)); SAI = os.path.join(AQUI, '../../Eldaria/dados/mundo.js')
N, C, HALF = 1025, 5.0, 2560.0
rng = np.random.default_rng(2100)
ax = np.arange(N) * C - HALF
X, Z = np.meshgrid(ax, ax)
def suave(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def ruido(cel, sem):  # ruido de valor, cel = tamanho da celula em metros
    r = np.random.default_rng(sem); n = int(5120 / cel) + 5; g = r.random((n, n)) * 2 - 1
    u = (X + HALF) / cel + 1; v = (Z + HALF) / cel + 1
    return nd.map_coordinates(g, [v, u], order=3, mode='nearest')
def fbm(cel, sem, oit=4, g=.5):
    s, a, t = 0, 1, 0
    for i in range(oit): s = s + a * ruido(cel / 2 ** i, sem + i * 7); t += a; a *= g
    return s / t
def crista(cel, sem, oit=5):
    s, a, t, w = 0, 1, 0, 1
    for i in range(oit):
        n = (1 - np.abs(ruido(cel / 2 ** i, sem + i * 11) * 1.5)).clip(0, 1) ** 2; s = s + a * n * w; w = n.clip(0, 1); t += a; a *= .5
    return s / t
def dist(x, z): return np.hypot(X - x, Z - z)
def amostra(A, x, z): return nd.map_coordinates(A, [[(np.asarray(z) + HALF) / C], [(np.asarray(x) + HALF) / C]] if np.ndim(x) == 0 else [(np.asarray(z) + HALF) / C, (np.asarray(x) + HALF) / C], order=1, mode='nearest')
def em(A, x, z): return float(amostra(A, np.array([x]), np.array([z]))[0])
WX = fbm(420, 5, 3) * 90; WZ = fbm(420, 6, 3) * 90
def zona(x, z, r, borda=90, sx=1, sz=1):  # mancha de bioma com borda ondulada
    return 1 - suave(-borda, borda, np.hypot((X + WX - x) / sx, (Z + WZ - z) / sz) - r)

# ------------------------------------------------------------------ lugares
V = [  # id, nome, legenda, tipo, t, x, z, r, altura (None = a do terreno)
 ('aldermark', 'Valtherion', 'Capital do Reino de Valdoria', 'capital', None, 0, 40, 235, None),
 ('norvhald', 'Frostheim', 'A cidade gelada e a sua fortaleza', 'castelo', None, -250, -1720, 150, None),
 ('sombravale', 'Astralis', 'Cidade dos magos', 'gotico', None, 1480, -820, 130, None),
 ('corvo', 'Pedra Baixa', 'A cidade dos que ficaram de fora', 'vila', None, -640, 160, 88, None),
 ('moinho', 'Vila dos Campos', 'Campos de Lúmen, onde tudo começa', 'vila', None, 430, 640, 95, None),
 ('pedra', 'Ferrobrasa', 'Cidade dos ferreiros', 'vila', None, 780, -1010, 90, None),
 ('folha', 'Sylvandria', 'Cidade élfica sob a Árvore Ancestral', 'vila', None, 1490, 110, 88, None),
 ('lamento', 'Vila do Lago', 'Palafitas do Lago dos Espíritos', 'palafita', None, 1010, 470, 62, None),
 ('porto', 'Maré Dourada', 'O grande porto do oeste', 'porto', None, -1975, 330, 95, 5),
 ('cinzal', 'Vila Amaldiçoada', 'Ninguém daqui dorme de verdade', 'vila', None, 420, 1420, 70, None),
 ('neve', 'Vila dos Caçadores', 'Peles, arcos e silêncio', 'vila', None, -960, -1070, 72, None),
 ('vigia', 'Vila Fronteiriça', 'Depois daqui começa o Império', 'vila', None, -330, 1210, 60, None),
 ('toco', 'Vila da Madeira', 'Serrarias da Floresta Profunda', 'aldeia', 'madeira', -960, -380, 44, None),
 ('veio', 'Vila dos Anões', 'Portas baixas, minas fundas', 'aldeia', 'mina', 1120, -1370, 42, None),
 ('la', 'Lã Branca', 'Pastores do planalto', 'aldeia', 'pastor', 330, -640, 44, None),
 ('rede', 'Rede Seca', 'Pescadores do norte', 'aldeia', 'pesca', -2010, -380, 40, 5),
 ('monte', 'Mosteiro Celestial', 'Os monges guardam o alto', 'aldeia', 'religiosa', -1620, -1120, 42, None),
 ('vaelm', 'Observatório', 'Os que medem as estrelas', 'aldeia', 'magica', 1590, -430, 40, None),
 ('semnome', 'Vila Abandonada', 'As mesas ainda estão postas', 'aldeia', 'abandonada', 880, 980, 44, None),
 ('geada', 'Vila das Termas', 'Água quente no meio da neve', 'aldeia', 'neve', 330, -1290, 42, None),
 ('juncal', 'Juncal', 'Casas sobre a lama', 'palafita', 'palafita', -1430, 1190, 42, 1.5),
 ('marcos', 'Quatro Marcos', 'Posto de troca na encruzilhada', 'aldeia', 'posto', -70, 660, 44, None),
 ('luz', 'Vila das Ervas', 'Chás, unguentos e segredos', 'aldeia', 'isolada', -560, 770, 44, None),
 ('trigal', 'Fazendas de Lúmen', 'Lavouras até onde a vista alcança', 'aldeia', 'lavoura', 740, 700, 46, None),
 ('barranco', 'Barranco', 'Pescadores do sul', 'aldeia', 'pesca', -1930, 860, 40, 5),
 ('cinzalta', 'Cinza Alta', 'Ninguém voltou para buscar as coisas', 'aldeia', 'abandonada', 1180, 1560, 40, None)]
PX = dict((v[0], (v[5], v[6])) for v in V)
M = [  # id, nome, legenda, tipo, x, z, r, extras
 ('torre0', 'Torre do Arquimago', 'A mais alta de Astralis', 'torre', 1720, -1010, 17, {}),
 ('torre1', 'Torre do Vento Norte', 'Um mirante no gelo', 'torre', -760, -1500, 17, {}),
 ('torre2', 'Torre Violeta', 'A janela de cima nunca apaga', 'torre', 860, 1700, 17, {}),
 ('torre3', 'Torre do Eremita', 'Morada de um mago antigo', 'torre', -1870, 1130, 17, {}),
 ('menir0', 'Círculo de Aeth', 'As pedras ainda zumbem', 'menir', -330, -430, 20, {}),
 ('menir1', 'Círculo das Estrelas', 'As pedras ainda zumbem', 'menir', 1120, -560, 20, {}),
 ('menir2', 'Círculo do Brejo', 'As pedras ainda zumbem', 'menir', -1720, 1480, 20, {}),
 ('menir3', 'Círculo de Lúmen', 'As pedras ainda zumbem', 'menir', 200, 960, 20, {}),
 ('colosso', 'Colosso Caído', 'O último gigante do desfiladeiro', 'colosso', -1330, 330, 34, {}),
 ('abadia', 'Abadia do Corvo', 'Os sinos tocam sem ninguém', 'ruina', -1420, -560, 30, {}),
 ('forte', 'Forte Partido', 'Última defesa da velha fronteira', 'ruina', -880, 1480, 32, {}),
 ('mas0', 'Caverna dos Goblins', 'Masmorra · nível 1 a 8', 'masmorra', 640, 900, 20, {'nv': 1}),
 ('mas1', 'Ninho das Aranhas', 'Masmorra · nível 5 a 15', 'masmorra', -250, 900, 20, {'nv': 5}),
 ('mas2', 'Cripta Esquecida', 'Masmorra · nível 12 a 22', 'masmorra', 1090, 1090, 20, {'nv': 12}),
 ('mas3', 'Templo das Armadilhas', 'Masmorra · nível 20 a 32', 'masmorra', -960, 650, 20, {'nv': 20}),
 ('mas4', 'Fornalha Infernal', 'Masmorra · nível 30 a 45', 'masmorra', 1480, 1010, 20, {'nv': 30}),
 ('mas5', 'Castelo dos Vampiros', 'Masmorra · nível 40 a 58', 'masmorra', -1330, -1420, 20, {'nv': 40}),
 ('mas6', 'Templo Submerso', 'Masmorra · nível 52 a 68', 'masmorra', -1830, 600, 20, {'nv': 52}),
 ('mas7', 'Abismo Sem Fundo', 'Masmorra · nível 65 a 82', 'masmorra', -1180, 1700, 20, {'nv': 65}),
 ('mas8', 'Catedral dos Demônios', 'Masmorra · nível 78 a 92', 'masmorra', -420, 1810, 20, {'nv': 78}),
 ('aqueduto', 'Aqueduto Quebrado', 'Levava água de Valtherion às minas', 'aqueduto', 480, -330, 60, {'pts': [[270, -230], [690, -430]]}),
 ('cratera', 'Caverna dos Cristais', 'Uma estrela caiu aqui, e a pedra cantou', 'cratera', 1930, -640, 150, {}),
 # lugares selvagens: sem construção própria, servem de região, de ninho e de chefe de mundo
 ('florverde', 'Floresta Verde', 'Nível 1 a 12', 'local', -200, 800, 12, {'raio': 150}),
 ('florprof', 'Floresta Profunda', 'Nível 10 a 30', 'local', -1100, -200, 12, {'raio': 170}),
 ('florelfa', 'Floresta Élfica', 'Nível 20 a 45', 'local', 1700, 330, 12, {'raio': 170}),
 ('florcorr', 'Floresta Corrompida', 'Nível 40 a 70', 'local', 90, 1330, 12, {'raio': 130}),
 ('florsomb', 'Floresta das Sombras Eternas', 'Nível 70 a 90', 'local', 150, 1600, 12, {'raio': 150}),
 ('uivos', 'Ravina dos Uivos', 'Aqui caça o Lobo Alfa', 'local', 150, 1120, 12, {'raio': 90}),
 ('gigantes', 'Desfiladeiro dos Gigantes', 'Nível 25 a 45', 'local', -1230, 60, 12, {'raio': 110}),
 ('vulcao', 'Vulcão Carmesim', 'Ninho do Dragão de Fogo', 'local', 1780, 1330, 12, {'raio': 200}),
 ('pantano', 'Pântano Venenoso', 'Nível 25 a 50', 'local', -1500, 1330, 12, {'raio': 200}),
 ('lagoesp', 'Lago dos Espíritos', 'Luzes andam sobre a água', 'local', 1250, 520, 12, {'raio': 150}),
 ('celeste', 'Montanha Celestial', 'Nível 60 a 90', 'local', -1500, -1650, 12, {'raio': 190}),
 ('negra', 'Montanha Negra', 'Dizem que ela respira', 'local', 900, -1840, 12, {'raio': 190}),
 ('sangue', 'Planície do Sangue', 'Nível 80 a 100', 'local', -80, 1800, 12, {'raio': 130}),
 ('generais', 'Fortaleza dos Generais', 'Quatro estandartes, quatro nomes', 'local', 560, 1880, 12, {'raio': 90})]
MP = dict((m[0], (m[4], m[5])) for m in M)
COV = (230, 2060)

# ------------------------------------------------------------------ costa
ang = np.arctan2(X, -Z); ch = np.maximum(np.abs(X) / 2230, np.abs(Z) / 2260)
rad = (np.abs(X / 2230) ** 3.4 + np.abs(Z / 2270) ** 3.4) ** (1 / 3.4)
costa = (1 - rad) * 2230 + fbm(760, 21, 5) * 330 * suave(0, .22, np.abs(rad - 1.0) + .12) + ruido(150, 27) * 34 - 40   # metros para dentro da terra
costa += 150 * np.exp(-(dist(-2250, 330) / 330) ** 2) * -1.1            # baía do porto
for x, z, r in [(-2380, -60, 120), (-2330, 620, 95), (-2390, 1040, 110), (2380, 210, 100), (-2270, -900, 90)]: costa = np.maximum(costa, (r - np.hypot(X - x, Z - z) + ruido(70, 33) * 26))  # ilhas
# ------------------------------------------------------------------ relevo base
col = fbm(700, 40, 5); fino = fbm(170, 44, 4)
h = 11 + 32 * suave(0, 900, costa) + col * 26 + fino * 9
# colinas, vales e lombadas: o interior não tem mais planície lisa
R3 = crista(470, 33, 4); R4 = crista(210, 37, 4); vale = crista(980, 35, 3)
dentro = suave(120, 420, costa); h += dentro * (84 * R3 ** 1.5 + 16 * R4 - 24 * suave(.45, .85, vale) - 8)
# degraus de pedra: patamares com paredões, em manchas
deg = suave(.05, .4, fbm(560, 51, 3)); st = 17.; q_ = (h + fbm(210, 53, 3) * 9) / st; pat = (np.floor(q_) + suave(.62, .98, q_ - np.floor(q_))) * st; h = h * (1 - deg * .85) + pat * deg * .85
leste = suave(700, 1500, X); h += leste * 10
norte = suave(-900, -1500, Z + WZ * 1.4 + 60 * np.sin(X / 260))
R1 = crista(620, 60, 6); R2 = crista(300, 80, 5)
mont = norte * (60 + 300 * R1 ** 1.15 + 70 * R2)
def serra(x, z, r, alt, sx=1, sz=1, b=200): return zona(x, z, r, b, sx, sz) * (alt * .25 + alt * (.75 * R1 + .5 * R2))
for a in [(-1760, -760, 210, 200, 1, 1.7), (-1290, 120, 150, 150, 1.4, 1), (1960, -1250, 190, 230, 1, 1.5), (2010, 420, 90, 90, 1, 2.2), (1250, -1650, 200, 180, 1.4, 1), (-1220, 1760, 130, 110, 1.5, 1), (1330, 1900, 260, 220, 1.9, .8), (-330, 2090, 120, 170, 2.6, .7),
  # serras do interior, com mata nas encostas: a de Valtherion fica logo atrás do castelo
  (-170, -430, 117, 332, 1.9, .75, 130), (-660, -640, 123, 262, 1.3, 1, 130), (640, 170, 106, 210, 1, 1.5, 120), (1200, -270, 112, 245, 1, 1.5, 120), (-790, 1050, 100, 210, 1.5, 1, 120), (610, 1150, 100, 192, 1.4, .8, 110), (-1830, -60, 112, 245, 1, 1.4, 120), (480, -880, 100, 227, 1.2, 1, 110), (-60, 960, 78, 148, 1.5, .8, 100), (1290, 1300, 89, 192, 1, 1.3, 100), (-1330, 860, 89, 175, 1.3, 1, 110)]: mont = np.maximum(mont, serra(*a))
h += mont * suave(0, 260, costa)
for x, z, r, a in [(-1500, -1650, 270, 210), (900, -1840, 250, 190)]: h += a * (1 - suave(0, 1, dist(x, z) / r)) ** 1.0
# vulcão com cratera de lava
d = dist(1780, 1330) + ruido(120, 90) * 16; cone = 285 * (1 - suave(0, 1, d / 520)) ** 1.35 + 14 * R2 * suave(560, 160, d); h = np.maximum(h, 0) + cone; h = np.where(d < 95, np.minimum(h, 250 - (95 - d) * 1.0), h)
# mar
escarpa = 28 + 95 * suave(-.25, .3, ruido(330, 57)); escarpa = np.where(dist(-1975, 330) < 420, 150, escarpa)
fundo = np.where(costa > 0, h * suave(0, 1, costa / escarpa) + 1.0 * suave(0, 25, costa), np.maximum(-34, costa * .16))
h = np.where(costa > 0, np.maximum(fundo, .4 * suave(0, 12, costa)), fundo)
# pântano: chão ao nível da água, com poças
pant = zona(-1520, 1330, 330, 120); h = h * (1 - pant) + (1.1 + fbm(90, 95, 3) * 3.4) * pant
# lago dos espíritos e lagos menores
LAG = [['Lago dos Espíritos', 1250, 540, 185, 0], ['Lago do Espelho Negro', -470, -960, 90, 0], ['Tarn da Lua', 700, -1560, 62, 0]]
# planícies suaves onde a gente vive
calmo = np.maximum.reduce([zona(430, 690, 230, 170), zona(0, 40, 270, 90), zona(740, 700, 110, 90) * .8, zona(1500, 80, 150, 120) * .6, zona(0, 1760, 330, 120, 1.6, .7) * .85])
liso = nd.gaussian_filter(h, 16); h = h * (1 - .72 * calmo) + (liso * .55 + 28 * .45) * .72 * calmo * suave(0, 200, costa) + h * .72 * calmo * (1 - suave(0, 200, costa))

# pitões e mesas: torres de pedra soltas na paisagem, longe das vilas e dos caminhos marcados
ocup = [(v[5], v[6], v[7] * 1.9 + 60) for v in V] + [(m_[4], m_[5], m_[6] + 80) for m_ in M] + [(230, 2060, 260), (300, 40, 260)]; rp = np.random.default_rng(2222); PIT = []
for _ in range(1600):
    x, z = rp.uniform(-2050, 2050, 2); r = rp.uniform(16, 46)
    if len(PIT) >= 74 or em(costa, x, z) < 160 or em(calmo, x, z) > .3 or em(pant, x, z) > .1 or any(math.hypot(a - x, b - z) < c + r for a, b, c in ocup) or any(math.hypot(a - x, b - z) < 120 for a, b, c in PIT): continue
    PIT.append((x, z, r)); d = dist(x, z) + ruido(34, 700 + len(PIT)) * r * .34 + ruido(15, 900 + len(PIT)) * r * .22; alt_ = r * rp.uniform(.75, 1.35); h += alt_ * (.72 * suave(r * 1.25, r * .82, d) + .28 * suave(r * 2.6, r * .6, d))
# erosão térmica leve: tira degraus impossíveis e deixa taludes
def talude(h, n, lim):
    for _ in range(n):
        for dx, dz in ((1, 0), (0, 1), (1, 1), (1, -1)):
            L = lim * math.hypot(dx, dz); o = np.roll(h, (-dz, -dx), (0, 1)); df = h - o; m = np.where(df > L, df - L, np.where(df < -L, df + L, 0)) * .24; m[-1, :] = 0; m[:, -1] = 0; m[0, :] = 0; h = h - m; h = h + np.roll(m, (dz, dx), (0, 1))
    return h
# império: chão rasgado por lâminas de pedra preta
sul = suave(1450, 1700, Z + WZ) * suave(-1020, -760, X + WX * 1.3); h += sul * suave(0, 200, costa) * 24 * crista(150, 58, 4) ** 1.6 * (1 - .75 * zona(0, 1800, 260, 90, 1.7, .6))
h = talude(h, 26, 8.2); suav = nd.gaussian_filter(h, 2.2)
for l in LAG: l[4] = round(float(np.percentile(suav[dist(l[1], l[2]) < l[3] * 1.15], 12)) - 1.5, 2)

# ------------------------------------------------------------------ rios: pontos de controle, meandro, água sempre descendo
def curva(P, amp, sem, passo=9):
    P = np.array(P, float); s = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; n = int(s[-1] / passo); t = np.linspace(0, s[-1], n)
    from scipy.interpolate import PchipInterpolator as I
    x, z = I(s, P[:, 0])(t), I(s, P[:, 1])(t); r = np.random.default_rng(sem); k = nd.gaussian_filter1d(r.normal(size=n), 9); k /= np.abs(k).max() + 1e-6
    dx, dz = np.gradient(x), np.gradient(z); l = np.hypot(dx, dz); e = np.minimum(1, np.minimum(np.arange(n), np.arange(n)[::-1]) / 14)
    return x + dz / l * k * amp * e, z - dx / l * k * amp * e
RIOS = [  # nome, pontos, largura (meia) ini/fim, nível final (None = segue o terreno até o outro rio)
 ('Rio Aldren', [(40, -1500), (60, -1180), (110, -900), (90, -560), (262, -250), (292, 40), (246, 320), (-60, 420), (-420, 400), (-820, 430), (-1180, 560), (-1560, 520), (-1880, 470), (-2140, 440), (-2330, 430)], 7, 26, 0),
 ('Rio Corvo', [(1010, -1500), (960, -1180), (930, -850), (900, -520), (950, -200), (1080, 100), (1190, 360), (1250, 540)], 6, 14, None),
 ('Rio Espelho', [(1250, 540), (1420, 640), (1640, 690), (1870, 610), (2110, 640), (2350, 650)], 14, 20, 0),
 ('Rio Morvhen', [(-1290, -330), (-1500, -160), (-1620, 60), (-1560, 300), (-1590, 500)], 6, 13, None),
 ('Rio Negro', [(-560, 1420), (-840, 1290), (-1150, 1230), (-1520, 1330), (-1760, 1420), (-2060, 1390), (-2330, 1410)], 6, 17, 0),
 ('Rio do Sangue', [(1330, 1240), (1040, 1330), (780, 1500), (640, 1700), (760, 1990), (820, 2180), (840, 2350)], 6, 18, 0),
 ('Riacho do Moleiro', [(560, 330), (610, 480), (560, 600), (330, 800), (120, 760), (-10, 560), (-60, 425)], 3.2, 5, None),
 ('Riacho das Pedras', [(-420, -850), (-520, -600), (-500, -330), (-420, -100), (-430, 160), (-420, 395)], 3.2, 5.2, None),
 ('Riacho Fundo', [(-820, -650), (-800, -450), (-760, -230), (-830, 30), (-860, 250), (-830, 425)], 3.2, 5, None),
 ('Riacho Gelado', [(700, -1560), (840, -1420), (985, -1290)], 3.4, 5, None),
 ('Riacho da Lebre', [(-560, 1000), (-660, 900), (-720, 700), (-690, 560), (-760, 432)], 3.2, 5, None),
 ('Riacho Élfico', [(1880, -150), (1700, -20), (1640, 210), (1560, 420), (1420, 632)], 3.4, 5.4, None)]
rios = []; Rd = np.full((N, N), 1e9); Ry = np.full((N, N), -1000.); Rw = np.zeros((N, N))
def nivel_agua(x, z):  # nível de um rio já feito perto do ponto
    b = None
    for r in rios:
        d = np.hypot(np.array(r['x']) - x, np.array(r['z']) - z); i = int(d.argmin())
        if d[i] < 60 and (b is None or d[i] < b[0]): b = (d[i], r['y'][i])
    for l in LAG:
        if math.hypot(l[1] - x, l[2] - z) < l[3] + 40: b = (0, l[4])
    return b[1] if b else None
for k, (nm, P, w0, w1, fim) in enumerate(RIOS):
    x, z = curva(P, 26 if 'Riacho' in nm else 34, 300 + k); g = amostra(suav, x, z)
    y = np.minimum.accumulate(g) - 1.0
    f = nivel_agua(x[-1], z[-1]) if fim is None else fim
    ini = nivel_agua(x[0], z[0]) if nm in ('Rio Espelho', 'Riacho Gelado', 'Riacho das Pedras') else None
    if ini is not None: g = np.minimum(g, ini + 1)
    if f is None: f = y[-1]
    if ini is not None: y = np.minimum(y, ini)
    y = np.maximum(y, f); y = np.minimum.accumulate(nd.gaussian_filter1d(y, 3, mode='nearest')); 
    if ini is not None: y[0] = ini
    n = len(x); w = w0 + (w1 - w0) * (np.arange(n) / n) ** .8
    if nm == 'Rio Aldren':  # a enseada do porto de Valtherion
        d = np.hypot(x - 292, z - 40); w = w + 24 * np.exp(-(d / 95) ** 4); PORTO = float(y[int(d.argmin())])
    q = []; i = 3
    while i < n - 7:  # cachoeiras onde a água despenca
        if y[i] - y[i + 5] > 13 and em(suav, x[i], z[i]) > 5: q.append([round(float(x[i + 2]), 1), round(float(z[i + 2]), 1), round(float(y[i]), 2), round(float(y[i + 5]), 2)]); i += 7
        else: i += 1
    rios.append(dict(n=nm, x=[round(float(v), 1) for v in x], z=[round(float(v), 1) for v in z], y=[round(float(v), 2) for v in y], w=[round(float(v), 1) for v in w], quedas=q[:6]))
    # carimba a menor distância à margem em cada célula
    for i in range(n):
        R = w[i] + 72; a0, a1 = [int(np.clip((v + HALF) / C, 0, N - 1)) for v in (x[i] - R, x[i] + R)]; b0, b1 = [int(np.clip((v + HALF) / C, 0, N - 1)) for v in (z[i] - R, z[i] + R)]
        s = np.s_[b0:b1 + 1, a0:a1 + 1]; dd = np.hypot(X[s] - x[i], Z[s] - z[i]) - w[i]; m = dd < Rd[s]; Rd[s] = np.where(m, dd, Rd[s]); Ry[s] = np.where(m, y[i], Ry[s]); Rw[s] = np.where(m, w[i], Rw[s])
Ry = np.where(Rd < 1e8, Ry, -1000)
# Ribeira de Valtherion: a água do porto chega até o cais de arcos do castelo e abre uma bacia no meio da vila
AGUA = PORTO; TOPO = AGUA + 9.4   # nível do rio e do adro do castelo
def abre_agua(D):
    global Rd, Ry, Rw
    m = D < Rd; Rd = np.where(m, D, Rd); Ry = np.where(m & (D < 80), AGUA, Ry); Rw = np.where(m & (D < 80), 38, Rw)
abre_agua(np.where(X > 300, np.maximum(X - 360, np.maximum(-46 - Z, Z - 112)), 1e9)); abre_agua(dist(303, -165) - 36)
def cava_rios(h):
    m = (Rd < 70) & (costa > 12); leito = Ry - np.clip(.9 + (-Rd) * .16, .5, 3.6); mar = suave(0, 45, Rd)
    margem = Ry + 1.1 + .05 * np.maximum(Rd, 0)      # margem sempre um pouco acima da água
    alvo = np.where(Rd < 0, leito, np.where(Rd < 7, leito + (margem - leito) * suave(0, 7, Rd), margem + (h - margem) * suave(7, 70, Rd)))
    return np.where(m, alvo, h)
def cava_lagos(h):
    for n, x, z, r, y in LAG:
        d = dist(x, z) + ruido(110, 97) * r * .13; f = y - 6.5 * suave(r, r * .35, d) - .4; b = y + 1.2; t = suave(r - 6, r + 7, d)
        dentro = f + (b - f) * t; fora = np.where(d < r + 60, b + (h - b) * suave(r + 7, r + 60, d), h); riom = Rd < 9
        h = np.where((d < r + 7) & ~(riom & (d > r - 3)), np.where(riom, np.minimum(dentro, h), dentro), np.where(riom, h, fora))
    return h
h = cava_rios(h); h = cava_lagos(h)

# ------------------------------------------------------------------ ravinas e desfiladeiro
def corte(h, P, larg, fundo, sem, borda=16):
    x, z = curva(P, 16, sem, 5); d = np.full((N, N), 1e9)
    for a, b in zip(x, z): d = np.minimum(d, dist(a, b))
    e = np.minimum(1, 1); t = suave(larg + borda, larg, d + ruido(40, sem) * 4); m = (Rd > 30)
    base = nd.gaussian_filter(h, 10) - fundo
    return np.where(m, h * (1 - t) + np.maximum(np.minimum(h, base), 2.5) * t, h)
h = corte(h, [(-10, 1080), (90, 1130), (170, 1120), (290, 1160)], 9, 21, 401)
h = corte(h, [(-1090, -20), (-1190, 40), (-1290, 60), (-1360, 170), (-1340, 290)], 17, 46, 402, 26)
h = corte(h, [(330, 1690), (390, 1760), (360, 1840), (420, 1900)], 8, 20, 403)

# ------------------------------------------------------------------ chão das cidades e dos marcos
antigo = None
if len(sys.argv) > 1:
    t = open(sys.argv[1], encoding='utf8').read(); b = zlib.decompress(base64.b64decode(re.search(r'[{,]"?h"?:"([^"]+)"', t).group(1))); q = np.frombuffer(b, np.uint8).astype(np.int64); q = (q[:N * N] << 8 | q[N * N:]).reshape(N, N); ha = (np.cumsum(q, 1) & 65535) * 700 / 65535 - 64
    np.save(os.path.join(AQUI, 'castelos.npy'), np.stack([np.pad(nd.map_coordinates(ha, [(Z[:141, :141] - Z[70, 70] + z + HALF) / C, (X[:141, :141] - X[70, 70] + x + HALF) / C], order=1), 0) - y for x, z, y in ((-20, 560, 30), (420, -1500, 150), (1480, 360, 40.12))]).astype(np.float32))
P0 = np.load(os.path.join(AQUI, 'castelos.npy'))
vilas = []
for i, (id, n, s, k, t, x, z, r, y) in enumerate(V):
    d = dist(x, z); seco = suave(8, 40, Rd)
    if y is None: y = round(max(6., em(nd.gaussian_filter(h, 9), x, z)), 2)
    if i == 0: y = round(PORTO + 7.5, 2)   # a cidade olha o rio de cima; o cais fica rente à água
    if id == 'lamento': y = LAG[0][4] + 1.7
    if i < 3:  # terreno talhado sob os castelos
        R = (232, 150, 150)[i]; p = np.full((N, N), 0.); j0, i0 = int((z + HALF) / C) - 70, int((x + HALF) / C) - 70; s0 = np.s_[max(j0, 0):j0 + 141, max(i0, 0):i0 + 141]; p[s0] = np.maximum(P0[i], -.6) if i == 0 else P0[i]
        if i == 0: dc = dist(-6, -92); q_ = p / 36; pe = 36 * suave(.2, .72, q_); ks = suave(-.55, .1, (Z + 92) / np.maximum(dc, 1)); p = np.where((dc < 118) & (p > 0), p * ks + pe * (1 - ks), p)   # encosta ao sul, paredão nos outros lados
        m = (1 - suave(R, R * 1.55, d)) * np.maximum(seco, d < R * .85)
        h = h * (1 - m) + (y + p * (1 - suave(R * .95, R * 1.2, d))) * m
    else:
        m = (1 - suave(r * .95, r * 1.75, d)) * seco; base = nd.gaussian_filter(h, 14); alvo = y + np.clip((base - em(base, x, z)) * .28, -5, 5) * suave(8, r, d) + fino * .5
        if k == 'palafita': alvo = np.where(d < r * 1.1, np.minimum(alvo, y + .4), alvo) + fbm(60, 99, 2) * .5
        h = h * (1 - m) + alvo * m
    if i == 0:  # a Ribeira: vila nas duas margens, adro do castelo e a serra com mata atrás dele
        am = 1 - suave(.8, 1.12, np.hypot((X - 268) / 135, (Z + 182) / 122)); am = am * suave(226, 244, dist(0, 40)); q_ = AGUA + 3.7 + .035 * np.clip(Rd - 25, 0, 80) + fino * .4; h = np.where(Rd > 3.5, h * (1 - am) + q_ * am, np.where(am > .4, np.minimum(h, AGUA - 1.4), h))
        dx_, dz_ = np.maximum(np.abs(X - 440) - 76, 0), np.maximum(np.abs(Z - 35) - 84, 0); ad = 1 - suave(0, 46, np.where(X < 364, np.hypot((364 - X) * 9, dz_), np.hypot(dx_, dz_))); h = np.where(Rd > 1, h * (1 - ad) + TOPO * ad, h); h = np.where((X > 300) & (X < 361) & (np.abs(Z - 33) < 76) & (Rd < 1), np.minimum(h, AGUA - 2.4), h)
        se = suave(516, 548, X) * suave(860, 740, X) * suave(300, 190, np.abs(Z - 40)); al = TOPO + nd.gaussian_filter(np.clip(h - TOPO, 0, 400), 5) * .52 + 34 * suave(530, 640, X) * (.6 + .6 * R2); h = h * (1 - se) + al * se   # serra atrás do castelo: íngreme, mas com mata até em cima
    if i == 0:  # cais: um degrau reto entre a muralha e o rio
        cais = (Rd > .5) & (Rd < 26) & (d < 330) & (X > 180) & (X < 312) & (np.abs(Z - 40) < 128); q_ = Ry + 1.7 + (y - Ry - 1.7) * suave(15, 25, Rd); b_ = suave(150, 118, np.abs(Z - 40)); h = np.where(cais, h * (1 - b_) + q_ * b_, h)
    v = dict(id=id, n=n, s=s, k=k, x=x, z=z, r=r)
    if t: v['t'] = t
    if i == 0: v.update(cx=-6, cz=-92, cy=y + 36)
    if i in (1, 2): v.update(cx=x, cz=z, cy=y + 34)
    vilas.append(v)
marcos = []
for id, n, s, k, x, z, r, ex in M:
    d = dist(x, z)
    if k == 'torre': alvo = em(h, x, z) + (26 if em(h, x, z) < 120 else 8); m = 1 - suave(14, 70, d); h = h * (1 - m) + alvo * m
    elif k in ('menir', 'ruina', 'colosso'): m = 1 - suave(r, r * 1.9, d); h = h * (1 - m) + (em(nd.gaussian_filter(h, 5), x, z)) * m
    elif k == 'cratera': m = 1 - suave(0, r * 1.25, d); h = h - 34 * m + 13 * np.exp(-((d - r * .98) / 26) ** 2)
    elif k == 'masmorra':  # clareira com um morro atrás; a porta olha para o lado da cidade mais próxima
        q = min((v for v in V), key=lambda v: math.hypot(v[5] - x, v[6] - z)); a = math.atan2(q[5] - x, q[6] - z); u = (X - x) * math.sin(a) + (Z - z) * math.cos(a); l = np.abs((X - x) * math.cos(a) - (Z - z) * math.sin(a)); b = max(em(nd.gaussian_filter(h, 4), x, z), 3.5)
        m = 1 - suave(20, 46, d); morro = 13 * suave(-2, -13, u) * (1 - suave(10, 22, l)) * (1 - suave(24, 40, -u)); h = h * (1 - m) + (b + np.clip(-u, -8, 8) * .02) * m + morro
    marcos.append(dict(id=id, n=n, s=s, k=k, x=x, z=z, r=r, **ex))
d = dist(*COV); base = max(em(nd.gaussian_filter(h, 12), *COV), 40) + 16; m = 1 - suave(66, 190, d); h = h * (1 - m) + base * m   # o castelo de Noxarath fica no alto
d = dist(*MP['generais']); m = 1 - suave(55, 110, d); h = h * (1 - m) + em(nd.gaussian_filter(h, 10), *MP['generais']) * m

# ------------------------------------------------------------------ estradas: caminho mais barato no relevo
mar = nd.binary_dilation((h < 1.2) & (costa < 40), iterations=4)
g2 = slice(None, None, 2); hh = nd.gaussian_filter(h, 1.5)[g2, g2]; NN = hh.shape[0]; rd = Rd[g2, g2]; idx = np.arange(NN * NN).reshape(NN, NN)
lago = np.zeros((N, N), bool)
for l in LAG: lago |= dist(l[1], l[2]) < l[3] + 14
proib = (mar | lago)[g2, g2]; torres = np.zeros((N, N), bool)
for m_ in marcos:
    if m_['k'] not in ('local', 'aqueduto'): torres |= dist(m_['x'], m_['z']) < m_['r'] + 8
castelo_ = (dist(-6, -92) < 74) | ((np.abs(X - 440) < 96) & (np.abs(Z - 35) < 100))
ex = np.where(proib, 60, 0) + np.where((torres | castelo_)[g2, g2], 25, 0) + np.where(rd < 5, 5.5, 0) + np.where((rd >= 5) & (rd < 16), .8, 0) + pant[g2, g2] * .4
custo = np.ones((NN, NN))
def dijk(orig, ja):
    I, J, W = [], [], []
    for dx, dz in ((1, 0), (0, 1), (1, 1), (1, -1), (2, 1), (1, 2), (2, -1), (1, -2)):
        a = np.s_[max(0, -dz):NN - max(0, dz), 0:NN - dx]; b = np.s_[max(0, dz):NN + min(0, dz), dx:NN]; L = math.hypot(dx, dz) * 10; sl = np.abs(hh[a] - hh[b]) / L
        w = L * (1 + (sl * 6.5) ** 2 + (ex[a] + ex[b]) / 2) * np.where((ja[a] > 0) & (ja[b] > 0), .45, 1); I.append(idx[a].ravel()); J.append(idx[b].ravel()); W.append(w.ravel())
    I, J, W = map(np.concatenate, (I, J, W)); G = coo_matrix((W, (I, J)), shape=(NN * NN,) * 2).tocsr(); return dijkstra(G, directed=False, indices=orig, return_predecessors=True)
cel = lambda x, z: int(round((z + HALF) / 10)) * NN + int(round((x + HALF) / 10))
E = [('aldermark', 'corvo', 0), ('aldermark', 'moinho', 0), ('aldermark', 'marcos', 0), ('aldermark', 'pedra', 0), ('corvo', 'porto', 0), ('pedra', 'sombravale', 0), ('pedra', 'norvhald', 0), ('sombravale', 'folha', 0), ('folha', 'lamento', 0), ('lamento', 'moinho', 0), ('marcos', 'vigia', 0), ('vigia', 'cinzal', 0), ('cinzal', 'covil', 0), ('toco', 'neve', 0), ('corvo', 'toco', 0), ('neve', 'norvhald', 0), ('marcos', 'moinho', 1),
 ('la', 'aldermark', 1), ('trigal', 'moinho', 1), ('luz', 'marcos', 1), ('luz', 'corvo', 1), ('veio', 'pedra', 1), ('geada', 'norvhald', 1), ('monte', 'neve', 1), ('vaelm', 'sombravale', 1), ('rede', 'porto', 1), ('barranco', 'porto', 1), ('juncal', 'barranco', 1), ('juncal', 'vigia', 1), ('semnome', 'moinho', 1), ('cinzalta', 'cinzal', 1), ('semnome', 'cinzalta', 1)]
PX['covil'] = COV; ja = np.zeros((NN, NN)); bruto = []
TR = [('mas0', 'moinho'), ('mas1', 'marcos'), ('mas2', 'semnome'), ('mas3', 'luz'), ('mas4', 'semnome'), ('mas5', 'monte'), ('mas6', 'porto'), ('mas7', 'vigia'), ('mas8', 'vigia'), ('generais', 'covil'), ('forte', 'vigia'), ('abadia', 'toco'), ('colosso', 'corvo')]
def caminho(a, b):
    D, P = dijk(cel(*a), ja); p = []; k = cel(*b)
    while k >= 0: p.append(k); k = P[k]
    p = np.array(p[::-1]); x, z = (p % NN) * 10. - HALF, (p // NN) * 10. - HALF; ja[(p // NN), (p % NN)] = 1
    x[0], z[0] = a; x[-1], z[-1] = b; s = np.r_[0, np.cumsum(np.hypot(np.diff(x), np.diff(z)))]; n = max(6, int(s[-1] / 8)); t = np.linspace(0, s[-1], n); x, z = np.interp(t, s, x), np.interp(t, s, z); k = 2.6
    fx, fz = nd.gaussian_filter1d(x, k, mode='nearest'), nd.gaussian_filter1d(z, k, mode='nearest'); fx[0], fz[0] = a; fx[-1], fz[-1] = b; return fx, fz
tudo = [(a, b, t, caminho(PX[a], PX[b])) for a, b, t in E] + [(a, b, 2, caminho(MP[a], PX[b])) for a, b in TR]
estr, trilha, pontes = [], [], []; via = np.zeros((N, N)); peso = np.zeros((N, N)); soma = np.zeros((N, N))
hs = nd.gaussian_filter(h, 1.6); prox = np.full((N, N), 1e9)
def tem_ponte(x, z): return any(math.hypot((p['x0'] + p['x1']) / 2 - x, (p['z0'] + p['z1']) / 2 - z) < 34 for p in pontes)
for a, b, t, (x, z) in tudo:
    y = nd.gaussian_filter1d(amostra(hs, x, z), 3, mode='nearest'); q_ = np.abs(np.subtract.outer(np.arange(len(x)), np.arange(len(x)))) * 8 * .22; y = ((y[None] + q_).min(1) + (y[None] - q_).max(1)) / 2; w = amostra(Rd, x, z); n = len(x); molh = w < 2.5; i = 0
    riacho = amostra(Rw, x, z)
    while i < n:  # pontes sobre a água
        if not molh[i]: i += 1; continue
        j = i
        while j < n - 1 and molh[j]: j += 1
        if 1 < i and j < n - 1:
            a0, b0 = i - 1, j; mx, mz = (x[a0] + x[b0]) / 2, (z[a0] + z[b0]) / 2; ag = max(em(Ry, x[k], z[k]) for k in range(i, j)); y0, y1 = max(em(hs, x[a0], z[a0]), ag + 1.7), max(em(hs, x[b0], z[b0]), ag + 1.7)
            if not tem_ponte(mx, mz) and math.hypot(x[a0] - x[b0], z[a0] - z[b0]) < 150: pontes.append(dict(x0=float(x[a0]), z0=float(z[a0]), x1=float(x[b0]), z1=float(z[b0]), y0=y0, y1=y1, top=max(y0, y1, ag + 2.8)))
            for k in range(a0, b0 + 1): u = (k - a0) / max(1, b0 - a0); y[k] = y0 + (y1 - y0) * u + 1.2 * math.sin(u * math.pi)
        i = j + 1
    larg = 3.6 if t == 0 else 2.7 if t == 1 else 1.9
    for i in range(n):
        if molh[i]: continue
        R = 24; a0, a1 = [int(np.clip((v + HALF) / C, 0, N - 1)) for v in (x[i] - R, x[i] + R)]; b0, b1 = [int(np.clip((v + HALF) / C, 0, N - 1)) for v in (z[i] - R, z[i] + R)]; s = np.s_[b0:b1 + 1, a0:a1 + 1]
        dd = np.hypot(X[s] - x[i], Z[s] - z[i]); p = np.exp(-(dd / 6.5) ** 2); peso[s] += p; soma[s] += p * y[i]; prox[s] = np.minimum(prox[s], dd + (3.6 - larg))
    (estr if t < 2 else trilha).append(dict(a=a, b=b, x=x, z=z, y=y, t=1 if t else 0))
m = np.where(prox < 1e8, 1 - suave(5, 21, prox), 0) * (1 - (dist(0, 40) < 236) * .0); m = m * suave(1, 7, Rd); m[dist(-6, -92) < 60] = 0
h = np.where(peso > 1e-6, h * (1 - m) + soma / np.maximum(peso, 1e-9) * m, h)
for p in pontes:  # cabeceiras no nível do tabuleiro
    for e in '01': d = dist(p['x' + e], p['z' + e]); q = (1 - suave(5, 15, d)) * (Rd > .5); h = h * (1 - q) + p['y' + e] * q
for v in vilas: v['y'] = round(em(h, v['x'], v['z']), 3)
for m_ in marcos: m_['y'] = round(em(h, m_['x'], m_['z']), 3)

# ------------------------------------------------------------------ água
W = np.full((N, N), -1000.)
W[(costa < 60) | ((h < 0) & (costa < 160)) | (pant > .5)] = 0
m = (Rd < 11) & (Ry > -900) & (costa > 5); W = np.where(m, np.maximum(W, Ry), W)
for n, x, z, r, y in LAG: d = dist(x, z); W = np.where((d < r * 1.18) & (h < y + 1.6), y, W)
lagos = [dict(n=n, x=x, z=z, r=r, y=y) for n, x, z, r, y in LAG]
molhado = (W > h + .02)

# ------------------------------------------------------------------ mapas de controle
gx, gz = np.gradient(h, C)[1], np.gradient(h, C)[0]; dec = np.hypot(gx, gz); vegr = fbm(240, 130, 3); terra = (~molhado) & (h > 2.2)
longe_v = np.ones((N, N))
for v in V: longe_v = np.minimum(longe_v, suave(v[7] * (.95 if v[7] < 200 else 1.05), v[7] * 1.45, dist(v[5], v[6])))
for m_ in marcos:
    if m_['k'] not in ('local', 'aqueduto', 'cratera'): longe_v = np.minimum(longe_v, suave(m_['r'], m_['r'] + 16, dist(m_['x'], m_['z'])))
rib_ = np.minimum(suave(.86, 1.05, np.hypot((X - 268) / 135, (Z + 182) / 122)), suave(-4, 10, np.maximum(np.abs(X - 440) - 80, np.abs(Z - 35) - 88))); longe_v = np.minimum(np.where((X > 200) & (np.abs(Z) < 420) & (X < 760), np.maximum(longe_v, suave(236, 256, dist(0, 40))), longe_v), rib_); longe_v = np.minimum(longe_v, suave(64, 110, dist(*COV))); estrada = 1 - suave(1.6, 5.4, prox); livre = longe_v * suave(6, 13, prox) * suave(3, 9, Rd) * suave(1.05, .62, dec) * terra
neve = np.clip(np.maximum(suave(-1050, -1330, Z + WZ * .9) , suave(150, 215, h + vegr * 24) * (Z < 200)), 0, 1)
sombras = np.maximum(zona(170, 1610, 300, 100, 1.3, .8), zona(90, 1330, 210, 80, 1.3, .8) * .8)
cinza = np.maximum.reduce([zona(1700, 1330, 470, 150), sul, zona(1180, 1560, 200, 90)]) ; cinza *= 1 - .75 * sombras
corr = np.clip(np.maximum.reduce([sombras, zona(-60, 1800, 420, 130, 1.5, .8) * .8, zona(230, 2060, 260, 100), zona(1900, -640, 190, 80) * .75, zona(860, 1700, 130, 60)]), 0, 1)
flor = np.clip(np.maximum.reduce([zona(-210, 810, 250, 80, 1.2, .8), zona(-1090, -230, 330, 120), zona(1660, 260, 380, 110, 1, 1.15), sombras, zona(-1000, 760, 250, 100), zona(-800, -900, 280, 130, 1.4, .8) * .8, zona(300, -1000, 270, 120) * .6, suave(26, 70, mont) * .8 * (1 - neve * .5), zona(1100, -950, 330, 150) * .45, pant * .5, suave(.12, .5, vegr) * .75 * (1 - calmo * .8)]), 0, 1)
flor = np.maximum(flor, np.maximum.reduce([zona(640, 40, 170, 60, 1, 1.5), zona(440, -230, 110, 45), zona(480, -110, 95, 40), zona(390, -330, 110, 40), zona(150, -350, 90, 40), zona(425, 215, 85, 45), zona(330, 235, 50, 30), zona(170, -290, 70, 30) * .8]) * 1.1)   # mata em volta da Ribeira
flor = np.where(neve > .5, flor * suave(270, 190, h), flor) * (1 - cinza * .82) * suave(.0, .3, 1 - (dist(1780, 1330) < 330)) * livre
escura = np.clip(np.maximum(zona(-1090, -230, 300, 110), sombras), 0, 1) * livre
lav = np.maximum.reduce([zona(430, 700, 300, 90, 1.5, 1), zona(740, 700, 200, 60), zona(0, 330, 250, 60, 1.6, .6), zona(-560, 770, 90, 40) * .8])
quadro = (ruido(74, 140) + ruido(46, 141) * .7 > .05); campo = nd.gaussian_filter((quadro & (lav > .55) & (dec < .16)).astype(float), .7) * livre * suave(9, 14, prox)
flor *= 1 - np.clip(campo * 2, 0, 1); flor *= 1 - .85 * calmo * (1 - np.maximum(zona(-210, 810, 250, 80, 1.2, .8), 0)) * (Z < 1000)
c1 = [np.clip(flor * 1.25, 0, 1) * terra, estrada, np.zeros((N, N)), campo]
for x, z, r in ((0, 40, 40), (-1975, 330, 22), (1480, -820, 60), (-250, -1720, 60)): c1[2] = np.maximum(c1[2], (1 - suave(r * .8, r, dist(x, z))) * .9)
dc = dist(-6, -92); c1[2] = np.maximum(c1[2], suave(-1, 1, Rd) * suave(17, 12, Rd) * (dist(0, 40) < 325) * (X > 180) * (np.abs(Z - 40) < 112) * .8); c1[2] = np.maximum(c1[2], (1 - suave(205, 216, dist(0, 40))) * suave(96, 112, dc) * np.clip(.52 + .5 * ruido(17, 145) + .25 * ruido(60, 146), .12, .85))   # chão batido e calçado entre as casas da capital
c1[2] = np.maximum(c1[2], (1 - suave(-6, 2, np.maximum(np.abs(X - 440) - 78, np.abs(Z - 35) - 82))) * .8 * (Rd > 0)); c1[2] = np.maximum(c1[2], (1 - suave(.7, .95, np.hypot((X - 268) / 135, (Z + 182) / 122))) * suave(236, 246, dist(0, 40)) * np.clip(.45 + .5 * ruido(15, 147), .1, .8) * (Rd > 0))
c2 = [pant * (h < 9), cinza * terra, corr * (h > .5), neve * terra]
def horiz(sg):
    o = np.zeros((N, N)); d = 10
    while d < 900: s = np.roll(h, -sg * int(d / C), 1); o = np.maximum(o, (s - h) / d); d *= 1.22
    return np.clip(o / 2, 0, 1)
ao = np.clip(.86 + (h - nd.gaussian_filter(h, 7)) * .028 + (h - nd.gaussian_filter(h, 2.5)) * .03, .35, 1)
areia = np.maximum(suave(5.2, 2.2, h) * suave(170, 90, costa) * (dec < .5), suave(9, 2, Rd) * .55 * (Rd > -2) * (dec < .6)) * (1 - pant)
c3 = [horiz(1), horiz(-1), ao, areia]
ley = [('menir0', 'torre1'), ('menir0', 'menir3'), ('menir0', 'menir1'), ('menir1', 'torre0'), ('menir1', 'cratera'), ('menir2', 'torre3'), ('menir2', 'menir3'), ('menir3', 'torre2'), ('torre0', 'cratera')]
lin = np.zeros((N, N))
for a, b in ley:
    (x0, z0), (x1, z1) = MP[a], MP[b]; u = np.clip(((X - x0) * (x1 - x0) + (Z - z0) * (z1 - z0)) / ((x1 - x0) ** 2 + (z1 - z0) ** 2), 0, 1); lin = np.maximum(lin, 1 - suave(0, 7, np.hypot(X - x0 - u * (x1 - x0), Z - z0 - u * (z1 - z0))))
leito = np.clip(np.maximum.reduce([suave(3, -1, Rd), molhado.astype(float), (costa < 0).astype(float)]), 0, 1)
c4 = [flor, escura, lin * .8 * (1 - leito), leito]

# ------------------------------------------------------------------ grava
def z64(b): return base64.b64encode(zlib.compress(b, 9)).decode()
def alt(A):
    v = np.where(A < -900, 0, np.clip(np.round((A + 64) * 65535 / 700), 1, 65535)).astype(np.int64); d = np.diff(v, axis=1, prepend=0) & 65535; return z64((d >> 8).astype(np.uint8).tobytes() + (d & 255).astype(np.uint8).tobytes())
def ctl(L, passo=1): return z64(b''.join((np.round(np.clip(c, 0, 1) * 255 / passo) * passo).clip(0, 255).astype(np.uint8).tobytes() for c in L))
hq = np.round(h * 24) / 24
r1 = lambda L: [round(float(v), 1) for v in L]
meta = dict(versao=22, rios=rios, lagos=lagos, vilas=vilas, estradas=[dict(a=e['a'], b=e['b'], x=r1(e['x']), z=r1(e['z']), y=[round(float(v), 2) for v in e['y']], t=e['t']) for e in estr], pontes=pontes, marcos=marcos, ley=ley, trilhas=[dict(a=e['a'], b=e['b'], x=r1(e['x']), z=r1(e['z'])) for e in trilha])
if __name__ == '__main__':
    D = dict(h=alt(hq), w=alt(W), c1=ctl(c1, 5), c2=ctl(c2, 5), c3=ctl(c3, 5), c4=ctl(c4, 5))
    with open(SAI, 'w', encoding='utf8') as f: f.write('// Relevo, rios, estradas e biomas de Eldoria (gerado por ferramentas/mundo/gera.py; não edite à mão)\nwindow.DADOS=window.DADOS||{};DADOS.mundo={' + ','.join(f'{k}:"{v}"' for k, v in D.items()) + ',meta:' + json.dumps(meta, ensure_ascii=False, separators=(',', ':')) + '};\n')
    np.savez_compressed(os.environ.get('CAMPOS', '/tmp/campos.npz'), h=h, W=W, c1=c1, c2=c2, c3=c3, c4=c4, costa=costa)
    print('bytes', os.path.getsize(SAI), 'altura', h.min().round(1), h.max().round(1), 'terra', round(float(terra.mean()), 3), 'pontes', len(pontes), 'quedas', [len(r['quedas']) for r in rios])
    for v in vilas: print(v['id'], v['y'], 'desnível', round(float(np.ptp(h[dist(v['x'], v['z']) < v['r'] * .9])), 1), 'água', round(float(molhado[dist(v['x'], v['z']) < v['r']].mean()), 3))
    for e in estr: s = np.abs(np.diff(e['y'])) / 8; print(e['a'], e['b'], len(e['x']) * 8, 'm, rampa', round(float(s.max()), 2))
