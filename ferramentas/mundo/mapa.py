"""Pinta imagens/mapa.jpg (pergaminho) a partir dos campos do gerador. Uso: python3 mapa.py campos.npz mapa_antigo.jpg
A moldura, a rosa dos ventos, a escala e os bichos do mar vêm da pintura anterior do próprio jogo."""
import sys, json, re, os, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy import ndimage as nd
AQ = os.path.dirname(os.path.abspath(__file__)); EL = os.path.join(AQ, '../../Eldaria'); d = np.load(sys.argv[1]); old = Image.open(sys.argv[2]).convert('RGB'); N = 2200; A, B = .07 * N, .93 * N; rng = np.random.default_rng(7)
t = open(os.path.join(EL, 'dados/mundo.js')).read(); m = json.loads(t[t.index('meta:') + 5:t.rindex('}')]); px = lambda v: A + (v + 2560) / 5120 * (B - A); K = (B - A) / 5120
def campo(a, o=1):
    s = int(round(B - A)); z = np.asarray(Image.fromarray(a.astype(np.float32)).resize((s, s), Image.BICUBIC)); r = np.full((N, N), float(a[0, 0]), np.float32); r[int(A):int(A) + s, int(A):int(A) + s] = z; return r
h, W = campo(d['h']), campo(np.maximum(d['W'], -60)); c1, c2, c4 = [[campo(d[k][i]) for i in range(4)] for k in ('c1', 'c2', 'c4')]
agua = (W > h); mz = nd.binary_opening(np.pad(agua | (h < 0), 60, constant_values=True), iterations=26)[60:-60, 60:-60]; lb, n = nd.label(mz); mar = lb == lb[0, 0]; mar = nd.binary_dilation(mar, iterations=9, mask=agua | (h < 0)); terra = ~mar; rio = agua & terra
n0 = nd.zoom(rng.normal(size=(70, 70)), N / 70, order=1)[:N, :N]; n1 = nd.gaussian_filter(rng.normal(size=(N, N)), 1.2)
papel = np.array([203, 187, 150.]) + (n0 * 3.2 + n1 * 9)[..., None]; img = papel.copy(); mist = lambda im, a, cor, k: im * (1 - np.clip(a, 0, 1)[..., None] * k) + np.array(cor, float) * np.clip(a, 0, 1)[..., None] * k
img = mist(img, mar * 1., (168, 180, 164), .42); L = papel + np.array([22, 18, 6.])
gz, gx = np.gradient(nd.gaussian_filter(h, 3)); luz = np.clip(1 + (-gx * .9 - gz * .7) * .16, .72, 1.18); bl = lambda a, s=7: nd.gaussian_filter(a, s)
for a, c, k in ((c1[0], (138, 150, 92), .5), (c4[1], (96, 124, 84), .5), (c1[3], (222, 190, 104), .6), (c2[0], (112, 122, 84), .7), (c2[1], (118, 100, 92), .75), (c2[2], (126, 74, 112), .6), (c2[3], (240, 240, 236), .85)): L = mist(L, bl(a), c, k)
imp = np.clip((np.linspace(-2560 - A / K, 2560 + A / K, N)[:, None] - 1450) / 500, 0, 1) * np.clip(1.5 - np.abs(np.linspace(-2560 - A / K, 2560 + A / K, N)[None] - 150) / 900, 0, 1); L = mist(L, imp, (110, 44, 42), .5); L = L * luz[..., None]; L = mist(L, rio * 1., (92, 128, 138), .95); img = np.where(terra[..., None], L, img)
di = nd.distance_transform_edt(mar)
for q, k in ((7, .5), (16, .34), (27, .22), (40, .14)): img = mist(img, (np.abs(di - q) < 1.1) * 1., (92, 84, 62), k)
borda = nd.binary_dilation(terra, iterations=2) & mar; img = mist(img, borda * 1., (58, 42, 28), .9); bo = nd.binary_dilation(rio, iterations=1) & terra & ~rio; img = mist(img, bo * 1., (58, 70, 76), .55)
im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)); D = ImageDraw.Draw(im); INK = (52, 36, 24)
amo = lambda f, x, z: f[int(np.clip(px(z), 0, N - 1)), int(np.clip(px(x), 0, N - 1))]
for e in m['estradas']:
    P = [(px(a), px(b)) for a, b in zip(e['x'], e['z'])]
    if e.get('s') == 0: continue
    ac = 0
    for a, b in zip(P, P[1:]):
        ac += np.hypot(b[0] - a[0], b[1] - a[1])
        if ac % 17 < 11: D.line([a, b], fill=(122, 52, 34), width=4)
sitios = [(230, 2060, 130)] + [(v['x'], v['z'], 70 + v.get('r', 40)) for v in m['vilas']] + [(v['x'], v['z'], 90) for v in m['marcos'] if 'x' in v and v['k'] != 'local']; livre = lambda x, z, e=0: all(abs(x - a) > r + e or abs(z - b) > r + e for a, b, r in sitios); S = []
for _ in range(9000):
    x, z = rng.uniform(-2450, 2450, 2); H = amo(h, x, z)
    if not amo(terra, x, z) or amo(rio, x, z): continue
    if H > 85 and livre(x, z, 20) and all((x - a) ** 2 + (z - b) ** 2 > (52 + H * .12) ** 2 for a, b, k, _ in S if k == 'm'): S.append((x, z, 'm', H))
    elif H < 110 and livre(x, z, -25) and rng.random() < max(amo(c1[0], x, z), amo(c4[1], x, z), amo(c2[2], x, z) * .8) and all((x - a) ** 2 + (z - b) ** 2 > 44 ** 2 for a, b, k, _ in S[-900:]): S.append((x, z, 't', H))
def monte(x, y, H, neve):
    q = 15 + H * .13; w = q * .72; to = (x + rng.uniform(-3, 3), y - q); D.polygon([(x - w, y), to, (x + w, y)], fill=(236, 230, 214) if neve else (206, 192, 160)); D.polygon([to, (x + w, y), (x + w * .12, y)], fill=(178, 166, 146)); D.line([(x - w, y), to, (x + w, y)], fill=INK, width=2)
    for k in range(3): D.line([(to[0] + 2 + k * 3, to[1] + 8 + k * 6), (x + w * (.2 + k * .22), y - 2)], fill=(96, 78, 60), width=1)
def arvore(x, y, sm): c = (112, 62, 104) if sm else (86, 108, 62); D.line([(x, y), (x, y - 6)], fill=INK, width=2); D.polygon([(x - 6, y - 5), (x, y - 20), (x + 6, y - 5)], fill=c, outline=INK)
def casa(x, y, s=1, c=(168, 48, 34)): D.rectangle([x - 8 * s, y - 8 * s, x + 8 * s, y], fill=(238, 224, 188), outline=INK); D.polygon([(x - 11 * s, y - 8 * s), (x, y - 18 * s), (x + 11 * s, y - 8 * s)], fill=c, outline=INK); D.rectangle([x - 2, y - 5 * s, x + 2, y], fill=INK)
def torre(x, y, s=1, c=(168, 48, 34), p=(238, 224, 188)): D.rectangle([x - 6 * s, y - 34 * s, x + 6 * s, y], fill=p, outline=INK, width=2); D.polygon([(x - 9 * s, y - 34 * s), (x, y - 52 * s), (x + 9 * s, y - 34 * s)], fill=c, outline=INK); D.rectangle([x - 2, y - 24 * s, x + 2, y - 16 * s], fill=INK)
def castelo(x, y, s=1, c=(168, 48, 34), p=(238, 224, 188)):
    for a, k in ((-26, .8), (26, .8), (-13, 1.05), (13, 1.05)): torre(x + a * s, y, s * k, c, p)
    torre(x, y - 8 * s, s * 1.35, c, p); D.rectangle([x - 32 * s, y - 20 * s, x + 32 * s, y], fill=p, outline=INK, width=2)
    for k in range(-3, 4): D.rectangle([x + k * 9 * s - 3 * s, y - 25 * s, x + k * 9 * s + 3 * s, y - 19 * s], fill=p, outline=INK)
    D.pieslice([x - 7 * s, y - 15 * s, x + 7 * s, y + 9 * s], 180, 360, fill=INK)
for v in m['vilas']: S.append((v['x'], v['z'], 'v', v))
for v in m['marcos']:
    if 'x' in v: S.append((v['x'], v['z'], 'k', v))
S.append((230, 2060, 'k', {'k': 'covil', 'id': 'noxarath'})); S.append((455, 60, 'k', {'k': 'rio', 'id': 'ribeira'}))
for x, z, k, o in sorted(S, key=lambda s: s[1]):
    X, Y = px(x), px(z)
    if k == 'm': monte(X, Y, min(o, 300), amo(c2[3], x, z) > .35 or o > 190)
    elif k == 't': arvore(X, Y, amo(c2[2], x, z) > .4)
    elif k == 'v':
        if o['k'] == 'capital': castelo(X, Y + 22, 1.35)
        elif o['k'] in ('castelo', 'gotico'): castelo(X, Y + 16, .9, (44, 70, 130) if o['k'] == 'castelo' else (92, 52, 130))
        else:
            vz = o['id'] in ('semnome', 'cinzal', 'cinzalta')
            for a, b in ((-15, 2), (13, 0), (0, 11)) if not o.get('t') else ((-8, 4), (9, 7)): casa(X + a, Y + b, .95 if not o.get('t') else .8, (112, 104, 96) if vz else (70, 118, 66) if o['id'] == 'folha' else (168, 48, 34))
    else:
        t = o['k']
        if t == 'torre': torre(X, Y + 10, .8)
        elif t == 'rio': castelo(X, Y + 16, .75, (120, 112, 160))
        elif t == 'covil': castelo(X, Y + 20, 1.25, (128, 18, 22), (74, 58, 62))
        elif t == 'masmorra': D.pieslice([X - 15, Y - 15, X + 15, Y + 15], 180, 360, fill=(120, 108, 92), outline=INK, width=2); D.pieslice([X - 8, Y - 8, X + 8, Y + 9], 180, 360, fill=(18, 12, 10))
        elif t == 'menir':
            for a in (-12, 0, 12): D.rectangle([X + a - 4, Y - 14 - (a == 0) * 5, X + a + 4, Y + 2], fill=(160, 164, 156), outline=INK)
        elif t in ('ruina', 'colosso'):
            for a, q in ((-12, 14), (0, 20), (11, 9)): D.rectangle([X + a - 4, Y - q, X + a + 4, Y], fill=(202, 194, 170), outline=INK)
        elif t == 'cratera': [D.polygon([(X + a - 7, Y + 4), (X + a, Y - 24 - (a == 0) * 10), (X + a + 7, Y + 4)], fill=(196, 104, 150), outline=INK) for a in (-12, 12, 0)]
        elif o['id'] == 'vulcao': D.polygon([(X - 62, Y + 24), (X - 20, Y - 48), (X + 20, Y - 48), (X + 62, Y + 24)], fill=(108, 86, 80), outline=INK); D.polygon([(X - 20, Y - 48), (X - 6, Y - 14), (X + 3, Y - 30), (X + 12, Y - 4), (X + 20, Y - 48)], fill=(214, 84, 28)); [D.ellipse([X - 16 + a, Y - 70 - b, X + 14 + a, Y - 46 - b], fill=(136, 126, 116), outline=(96, 84, 76)) for a, b in ((0, 0), (12, 16), (26, 32))]
def fonte(f, s):
    return ImageFont.truetype(os.path.join(EL, 'fontes', f + '.woff2'), s)
def nome(t, x, z, s, cor, ang=0, f='marcellus'):
    F = fonte(f, s); w, hh = int(F.getlength(t)) + 30, int(s * 1.7); c = Image.new('L', (w, hh), 0); ImageDraw.Draw(c).text((15, 4), t, font=F, fill=255); c = c.rotate(ang, expand=True, resample=Image.BICUBIC); halo = c.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(3)).point(lambda v: int(v * .72)); p = (int(px(x) - c.width / 2), int(px(z) - c.height / 2)); im.paste((226, 212, 176), p, halo); im.paste(cor, p, c)
for t, x, z, s, c, a in (('CAMPOS DE LÚMEN', 520, 830, 34, (96, 70, 28), 0), ('REINO DE VALDORIA', 60, 235, 38, (122, 30, 24), 0), ('TERRITÓRIOS DOS AVENTUREIROS', -1010, 40, 30, (80, 62, 36), 8), ('REINO DE ARKANDOR', -40, -1130, 40, (40, 56, 96), 0), ('TERRAS SELVAGENS', -1560, 960, 32, (70, 60, 44), -10), ('FLORESTA DAS SOMBRAS', -60, 1560, 30, (74, 30, 78), 0), ('IMPÉRIO DEMONÍACO', 230, 2200, 36, (128, 16, 18), 0), ('Floresta Élfica', 1650, 260, 30, (40, 84, 52), 0), ('Pântano Venenoso', -1500, 1400, 26, (66, 74, 40), 0), ('Montanha Negra', 900, -1940, 28, (44, 36, 40), 0)): nome(t, x, z, s, c, a)
# o nome das cidades é escrito pelo jogo, conforme o jogador as descobre
nome('Ribeira', 470, 118, 28, (96, 70, 28))
nome('Eldoria', -1960, -2330, 92, (96, 26, 20), 0, 'titulo')
# recortes do mapa anterior: rosa dos ventos, escala, serpente, barcos; só onde agora é mar
def cola(c, p):
    r = old.crop(c); w, q = r.size; k = Image.new('L', r.size, 0); ImageDraw.Draw(k).rectangle([14, 14, w - 14, q - 14], fill=255); im.paste(r, p, k.filter(ImageFilter.GaussianBlur(9)))
cola((1850, 160, 2110, 440), (1850, 160)); cola((320, 1910, 430, 2025), (110, 1905)); cola((1990, 1250, 2080, 1345), (1990, 1960))
# moldura
a = np.asarray(im).astype(float); o = np.asarray(old).astype(float); yy, xx = np.mgrid[:N, :N]; b = np.minimum(np.minimum(xx, yy), np.minimum(N - 1 - xx, N - 1 - yy)); k = np.clip((96 - b) / 6, 0, 1)[..., None]; vin = np.clip(1.02 - np.clip(230 - b, 0, 230) / 230 * .16, 0, 1.02)[..., None]; a = a * vin * (1 - k) + o * k
Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(os.path.join(EL, 'imagens/mapa.jpg'), quality=int(sys.argv[3]) if len(sys.argv) > 3 else 82, optimize=True, progressive=True); print(os.path.getsize(os.path.join(EL, 'imagens/mapa.jpg')))
