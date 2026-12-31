"""Isometric trial: brings the first game's paintings (art/source, art/lukis) down to the sizes the game draws, and paints each map's ground.
node -e "import('./src/nds/maps.js').then(m=>require('fs').writeFileSync('/tmp/maps.json',JSON.stringify(m.MAPS)))" && python3 tools/iso/bake.py"""
import json, os
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter as blur, map_coordinates as at
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'))
S, OUT, Q, HW, HH = 'art/source/', 'assets/iso/', 2.5, 28, 14
MAPS = json.load(open('/tmp/maps.json')); rng = np.random.default_rng(7)
def clean(im):
    a = np.array(im.convert('RGBA')).astype(float); a[(a[..., 0] > 200) & (a[..., 1] < 90) & (a[..., 2] > 200), 3] = 0; a[..., 3] = np.clip((a[..., 3] - 60) * 255 / 160, 0, 255); return Image.fromarray(a.astype('uint8'))

# people: the traveller in other colours, part by part
PART = dict(scarf=20, shirt=80, pants=100, boots=140, vest=160, hair=180)
WHO = dict(kau={}, teo=dict(hair='#c08a3e', shirt='#3f6f9a', vest='#4f6d86', scarf='#e0c070', pants='#5a4a3c'), liora=dict(hair='#a83e2a', shirt='#efe3c8', vest='#2f7a58', scarf='#e8d9a8', pants='#345046'),
 nessa=dict(hair='#6a2f4a', shirt='#8a4a7a', vest='#4a3a6a', scarf='#d8a0c0', pants='#3a3450'), pip=dict(hair='#e2b84a', shirt='#e8e0cc', vest='#3f72b0', scarf='#c0503a', pants='#6a5238'),
 maelis=dict(hair='#cfd4e2', shirt='#d8c8e8', vest='#8a3a78', scarf='#ead9f0', pants='#5a2f58'), rosa=dict(hair='#7a4a2a', shirt='#f0e6d2', vest='#b0443a', scarf='#f0e0b8', pants='#7a3a34'),
 mira=dict(hair='#2f2a3a', shirt='#f0dca0', vest='#c98a2e', scarf='#3f8a80', pants='#4a5a50'), oswin=dict(hair='#dcd8d0', shirt='#c8b890', vest='#8a6a3a', scarf='#7a9a5a', pants='#5a4c38'),
 hilda=dict(hair='#7f93b0', shirt='#c0c8d8', vest='#54607c', scarf='#a03a3a', pants='#3e4454'), borin=dict(hair='#d0622a', shirt='#8a8074', vest='#6a4a34', scarf='#4a4a4a', pants='#4a3c34'),
 bront=dict(hair='#4a3626', shirt='#6a7a8a', vest='#8a3a30', scarf='#d8b050', pants='#4a4a54'), edric=dict(hair='#7078a8', shirt='#cfc0e6', vest='#5f3f94', scarf='#d8c060', pants='#40305e'), salma=dict(hair='#3a241c', shirt='#e6d2b0', vest='#3a7a78', scarf='#e08a4a', pants='#5c4a3e'))
CW, CH, FOOT = 64, 74, 68   # one cell, in the game's small pixels; feet at the middle, 68 down
def people():
    src = [(Image.open(f'art/lukis/hero/{n}.webp').convert('RGBA'), np.array(Image.open(f'art/lukis/hero/{n}.labels.png').convert('RGB'))[..., 0], c) for n, c in (('traveller_walk', 256), ('traveller_walk_02', 384))]
    new = painted()
    for who, cells in new.items(): own(who, cells); WHO.setdefault(who, {})
    for who, pal in WHO.items():
        if who in new: continue
        sheet = Image.new('RGBA', (int(CW * Q) * 5, int(CH * Q) * 4))
        for (im, lab, c) in src:
            a = np.array(im).astype(float)
            for p, col in pal.items():
                m = lab == PART[p]; r, gg, b = a[..., 0], a[..., 1], a[..., 2]; m = m & ((r - gg > 42) & (gg < 125) if p == 'scarf' else ~((r > 150) & (r - b > 35)) if p == 'hair' else True); t = np.array([int(col[i:i + 2], 16) for i in (1, 3, 5)], float); L = a[..., :3] @ [.3, .59, .11]; k = L / L[m & (a[..., 3] > 200)].mean(); new = np.clip(t * np.clip(k, 0, 1.9)[..., None] ** .85, 0, 255); a[..., :3] = np.where(m[..., None], new, a[..., :3])
            im = Image.fromarray(a.astype('uint8')); body = 60 * Q / (206 if c == 256 else 306)
            for r in range(4):
                for f in range(4 if c == 256 else 1):
                    x, y = (f * 256, r * 256) if c == 256 else (r % 2 * 384, r // 2 * 384); q = im.crop((x, y, x + c, y + c)); bb = q.getchannel('A').point(lambda v: 255 * (v > 90)).getbbox()
                    w = round(c * body); q = q.resize((w, w), Image.LANCZOS); al = np.array(im.crop((x, y, x + c, y + c)))[..., 3] > 90; mid = np.where(al[:c // 2].any(0))[0].mean() * body
                    col = f if c == 256 else 4; sheet.alpha_composite(q.crop((0, 0, w, w)), (0, 0)) if 0 else paste(sheet, q, int(CW * Q) * col + int(CW * Q / 2 - mid), int(CH * Q) * r + int(FOOT * Q - bb[3] * body))
        sheet.save(f'{OUT}orang-{who}.webp', quality=88, method=6)
# people painted for this look: two on a sheet (art/lukis/PERMINTAAN.md)
FOLK = json.load(open('art/lukis/senarai.json'))
def painted():
    """Who has a sheet of their own: id -> [front cells, back cells], both looking left: stand, step, pass, step."""
    got = {}
    for n, pair in FOLK['orang'].items():
        f = f'art/lukis/source/{n}.png'
        if not os.path.exists(f): continue
        im = clean(Image.open(f)); w, h = im.width / 4, im.height / 4
        for i, who in enumerate(pair): got[who] = [[im.crop((round(c * w), round((i * 2 + r) * h), round(c * w + w), round((i * 2 + r) * h + h))) for c in range(4)] for r in range(2)]
    return got
def own(who, cells):
    box = lambda q: q.getchannel('A').point(lambda v: 255 * (v > 90)).getbbox(); k = FOLK['tinggi'].get(who, 60) * Q / max(box(q)[3] - box(q)[1] for q in (cells[0][0], cells[1][0])); w, h = int(CW * Q), int(CH * Q); sheet = Image.new('RGBA', (w * 5, h * 4))
    for look, rows in ((0, (0, 1)), (1, (3, 2))):
        for c, q in enumerate(cells[look]):
            q = q.resize((round(q.width * k), round(q.height * k)), Image.LANCZOS); b = box(q); a = np.array(q)[b[1]:b[1] + int(14 * Q), :, 3] > 90; mid = np.where(a.any(0))[0].mean(); one = Image.new('RGBA', (w, h)); one.paste(q, (round(w / 2 - mid), int(FOOT * Q) - b[3]))
            for row, im in zip(rows, (one, one.transpose(Image.FLIP_LEFT_RIGHT))): sheet.paste(im, (w * [4, 0, 1, 2][c], h * row))
    sheet.save(f'{OUT}orang-{who}.webp', quality=88, method=6)
def recolour(im, lab, pal):
    a = np.array(im).astype(float)
    for p, col in pal.items():
        r, gg, b = a[..., 0], a[..., 1], a[..., 2]; m = lab == PART[p]; m = m & ((r - gg > 42) & (gg < 125) if p == 'scarf' else ~((r > 150) & (r - b > 35)) if p == 'hair' else True); t = np.array([int(col[i:i + 2], 16) for i in (1, 3, 5)], float); L = a[..., :3] @ [.3, .59, .11]; k = L / L[m & (a[..., 3] > 200)].mean()
        a[..., :3] = np.where(m[..., None], np.clip(t * np.clip(k, 0, 1.9)[..., None] ** .85, 0, 255), a[..., :3])
    return Image.fromarray(a.astype('uint8'))
# fights and faces, larger. Until the battle sheets are painted (art/lukis) the walking ones serve.
BIG = 252   # height of a man in the fight sheet
def fights():
    walk, stand = [(Image.open(f'art/lukis/hero/{n}.webp').convert('RGBA'), np.array(Image.open(f'art/lukis/hero/{n}.labels.png').convert('RGB'))[..., 0]) for n in ('traveller_walk', 'traveller_walk_02')]
    spot, items, faces = {}, [], []
    for who in WHO:
        s = recolour(*stand, WHO[who]); q = s.crop((130, 46, 256, 172)).resize((160, 160), Image.LANCZOS); faces.append(q)
        if who not in ('kau', 'teo', 'nessa'): continue
        w = recolour(*walk, WHO[who])
        for i, (im, box, k) in enumerate([(s, (384, 0, 768, 384), BIG / 306)] + [(w, (f * 256, 256, f * 256 + 256, 512), BIG / 206) for f in range(4)]):
            q = im.crop(box); q = q.resize((round(q.width * k), round(q.height * k)), Image.LANCZOS); bb = q.getchannel('A').point(lambda v: 255 * (v > 90)).getbbox(); top = np.array(q)[bb[1]:bb[1] + 60, :, 3] > 90; mid = np.where(top.any(0))[0].mean(); q = q.crop(bb); items.append((f'{who}{i}', q, mid - bb[0]))
    for n, f, i, w in (('goblin0', 'goblin', 0, 190), ('goblin1', 'goblin', 1, 190), ('goblin2', 'goblin', 2, 230), ('slime0', 'slime', 0, 200), ('slime1', 'slime', 1, 224), ('slime2', 'slime', 2, 236)):
        q = cell('04/' + f, 3, 2, i); q = q.resize((w, round(q.height * w / q.width)), Image.LANCZOS); items.append((n, q, w / 2))
    for n, i, h in (('sword', 0, 150), ('staff', 4, 170), ('bow', 5, 150)):
        q = cell('02/starter_gear', 3, 2, i); q = q.resize((round(q.width * h / q.height), h), Image.LANCZOS); items.append((n, q, q.width / 2))
    x = y = row = 0
    for n, q, mid in items:
        if x + q.width > 1800: x, y, row = 0, y + row + 3, 0
        spot[n] = [x, y, q.width, q.height, round(float(mid))]; x += q.width + 3; row = max(row, q.height)
    y += row + 3; W = 1800; per = W // 163; sheet = Image.new('RGBA', (W, y + -(-len(faces) // per) * 163))
    for n, q, _ in items: sheet.paste(q, tuple(spot[n][:2]))
    for i, q in enumerate(faces): spot['muka-' + list(WHO)[i]] = [i % per * 163, y + i // per * 163, 160, 160]; sheet.paste(q, tuple(spot['muka-' + list(WHO)[i]][:2]))
    sheet.save(OUT + 'lawan.webp', quality=90, method=6); return spot
def paste(sheet, q, x, y):
    L = Image.new('RGBA', sheet.size); L.paste(q, (x, y)); sheet.alpha_composite(L)

# things: name: file, crop of a grid cell (columns, rows, index), width in small pixels
def cell(f, cols=1, rows=1, i=0):
    im = clean(Image.open(S + f + '.png')); w, h = im.width // cols, im.height // rows; q = im.crop((i % cols * w, i // cols * h, i % cols * w + w, i // cols * h + h)); return q.crop(q.getchannel('A').point(lambda v: 255 * (v > 90)).getbbox())
T = dict(inn=('03/inn', 1, 1, 0, 0), guild=('03/guild', 1, 1, 0, 0), shop=('03/shop', 1, 1, 0, 0), smith=('03/smith', 1, 1, 0, 0), cottage=('03/cottage', 1, 1, 0, 0),
 tree1=('01/woodland', 1, 1, 0, 112), tree2=('01/woodland_02', 1, 1, 0, 118), bush=('01/woodland_03', 3, 2, 0, 40), rock1=('01/woodland_03', 3, 2, 2, 38), rock2=('01/woodland_03', 3, 2, 3, 32), log=('01/woodland_03', 3, 2, 4, 44),
 flower1=('01/meadow_03', 3, 2, 0, 24), flower2=('01/meadow_03', 3, 2, 1, 24), tuft=('01/meadow_03', 3, 2, 2, 26), tall=('01/meadow_03', 3, 2, 3, 30), clover=('01/meadow_03', 3, 2, 4, 24), shroom=('01/meadow_03', 3, 2, 5, 16),
 reed=('01/river_bank_02', 3, 2, 1, 20), stones=('01/river_bank_02', 3, 2, 3, 30), lily=('01/river_bank_02', 3, 2, 4, 28), bed=('03/interiors_02', 3, 2, 0, 66), table=('03/interiors_02', 3, 2, 2, 54), block=('03/interiors_02', 3, 2, 3, 57), chest=('03/interiors_02', 3, 2, 4, 36), hearth=('03/interiors_02', 3, 2, 5, 58),
 shelf=('03/interiors_03', 3, 2, 1, 46), barrel=('03/interiors_03', 3, 2, 2, 26), crate=('03/interiors_03', 3, 2, 3, 34), board=('05/interiors_04', 3, 2, 0, 50), chestopen=('06/interiors_05', 3, 2, 2, 38), carrot=('07/field_kit', 3, 3, 6, 26), sprout=('07/field_kit', 3, 3, 4, 28), wheat=('07/field_kit', 3, 3, 8, 26), ore=('07/field_kit', 3, 3, 0, 34),
 sack1=('07/goods_02', 3, 3, 2, 30), sack2=('07/goods_02', 3, 3, 3, 30),
 slime0=('04/slime', 3, 2, 0, 32), slime1=('04/slime', 3, 2, 1, 36), slime2=('04/slime', 3, 2, 2, 38), slimeb0=('04/slime', 3, 2, 3, 32), slimeb1=('04/slime', 3, 2, 4, 36), slimeb2=('04/slime', 3, 2, 5, 38), goblin=('04/goblin', 3, 2, 0, 40), goblinb=('04/goblin', 3, 2, 3, 40))
# where the front wall starts and the near corner is, in the paintings (left foot, near foot), and the door
HOUSE = {}
def things():
    items = []
    for n, (f, c, r, i, w) in T.items():
        q = cell(f, c, r, i)
        if not w: # house: size it by its front wall
            a = np.array(q)[..., 3] > 128; H, W = a.shape; low = np.array([np.where(a[:, x])[0].max() if a[:, x].any() else 0 for x in range(W)]); near = int(np.where(low >= low.max() - 1)[0].mean()); left = next(x for x in range(W) if low[x] > low[near] - (near - x) * .5 - 12 and x > 5); k = {'inn': 7, 'guild': 7.6, 'shop': 5, 'smith': 6, 'cottage': 5}[n] * HW / (near - left); w = round(W * k); HOUSE[n] = [near * k, low[near] * k]
        k = w * Q / q.width; items.append((n, q.resize((round(w * Q), max(1, round(q.height * k))), Image.LANCZOS)))
    items.sort(key=lambda t: -t[1].height); W, x, y, row, spot = 2000, 0, 0, 0, {}
    for n, q in items:
        if x + q.width > W: x, y, row = 0, y + row + 3, 0
        spot[n] = [x, y, q.width, q.height]; x += q.width + 3; row = max(row, q.height)
    sheet = Image.new('RGBA', (W, y + row))
    for n, q in items: sheet.paste(q, tuple(spot[n][:2]))
    sheet.save(OUT + 'benda.webp', quality=88, method=6); return spot

# grounds
PAD, G = 5, 1.75
tex = lambda f, k: np.array((lambda i: i.resize((int(i.width * k), int(i.height * k)), Image.LANCZOS))(Image.open(S + f + '.png').convert('RGB'))).astype(float)
def tile(t, X, Y): return t[(Y.astype(int)) % t.shape[0], X.astype(int) % t.shape[1]]
def noise(shape, s): n = blur(rng.standard_normal(shape), s); return n / n.std()
def ground(name):
    M = MAPS[name]; R = M['rows']; h, w = len(R), len(R[0]); inside = 'in' in M; pad = 3 if inside else PAD; W, H = (w + h + 2 * pad * 2) * HW, (w + h + 2 * pad * 2) * HH; pw, ph = int(W * G), int(H * G); Y, X = np.mgrid[0:ph, 0:pw].astype(float)
    x, y = X / G - (h + 2 * pad) * HW, Y / G - 0; u, v = (x / HW + y / HH) / 2 - pad, (y / HH - x / HW) / 2 - pad
    get = lambda i, j: R[min(max(j, 0), h - 1)][min(max(i, 0), w - 1)] if not inside else (R[j][i] if 0 <= i < w and 0 <= j < h else ' ')
    N, p = 8, pad + 2; raw = lambda s: np.repeat(np.repeat(np.array([[get(i, j) in s for i in range(-p, w + p)] for j in range(-p, h + p)], float), N, 0), N, 1)
    look = lambda F, du=0, dv=0: at(F, [(v + dv + p) * N - .5, (u + du + p) * N - .5], order=1, mode='nearest')
    if inside: return room(name, R, w, h, X, Y, u, v, pw, ph, look, raw)
    wob = noise((ph // 2 + 1, pw // 2 + 1), 5).repeat(2, 0).repeat(2, 1)[:ph, :pw] * .075; fine = rng.standard_normal((ph, pw)) * .03
    soft = lambda s, r=2.2, e=.09: np.clip((look(blur(raw(s), r)) + wob + fine - .5) / e + .5, 0, 1)[..., None]
    c = tile(tex('01/meadow', .42), X, Y); big = noise((ph // 8 + 1, pw // 8 + 1), 12).repeat(8, 0).repeat(8, 1)[:ph, :pw]; c = c * (1 + .035 * blur(big, 6))[..., None] * [.93, .95, .95]
    shade = look(blur(raw('#'), 7)); c *= (1 - .2 * np.clip(shade, 0, 1))[..., None]
    def lay(c, m, t, rim=.8):
        edge = 4 * m * (1 - m); return (c * (1 - m) + t * m) * (1 - (1 - rim) * edge)
    road = tex('08/road', .3); iso = lambda t: tile(t, u * HW * 1.15 * G + 9999, v * HW * 1.15 * G + 9999)
    c = lay(c, soft('ps' if name == 'seri' else 'p', 2.6), tile(tex('01/meadow_02', .4), X, Y) * [.98, .95, .9]); c = lay(c, soft('ql', 2.2), iso(road))
    fur = .82 + .18 * np.cos(v * 2 * np.pi * 3); c = lay(c, soft('v', 1.6), tile(tex('01/meadow_02', .4), X, Y) * [.60, .50, .44] * fur[..., None], .7)
    wet = look(blur(raw('~=x'), 2.4)) + wob * .6; m = np.clip((wet - .5) / .05 + .5, 0, 1); d = int(9 * G); up = np.vstack([np.repeat(m[:1], d, 0), m[:-d]]); bank = np.clip(m - up, 0, 1)[..., None]; m = m[..., None]
    sea = tile(tex('01/river_bank', .45), X, Y); deep = np.clip((wet - .5) * 1.6, 0, 1)[..., None]; sea = sea * (.92 + .1 * (1 - deep)) + (1 - deep) * [14, 26, 20]; c = lay(c, m, sea, .7); c = c * (1 - bank) + np.array([122, 92, 62]) * (.85 + .25 * rng.random((ph, pw, 1)) * .5) * bank
    foam = np.clip(1 - np.abs(wet - .62) / .03, 0, 1)[..., None] * .35 * m * (1 - bank); c = c * (1 - foam) + 235 * foam
    for ch, along in (('=', 'u'), ('x', 'u')):
        cells = [(i, j) for j in range(h) for i in range(w) if R[j][i] == ch]
        if not cells: continue
        a0, a1 = min(i for i, _ in cells) - .35, max(i for i, _ in cells) + 1.35; b0, b1 = min(j for _, j in cells) - .02, max(j for _, j in cells) + 1.02
        on = ((u > a0) & (u < a1) & (v > b0) & (v < b1))[..., None]; side = np.vstack([np.zeros((int(8 * G), pw, 1), bool), on[:-int(8 * G)]]) & ~on; k = u * 4.2
        if ch == '=': q = np.floor(k); t = np.array([176, 120, 66]) * (.88 + .2 * (np.sin(q * 12.9) * 43758 % 1))[..., None] * (1 - .45 * (k % 1 > .9))[..., None] * (.96 + .06 * np.sin(v * 40 + q * 3))[..., None]; under = np.array([96, 60, 36])
        else: t = iso(tex('06/interiors_06', .34)) * [1.35, 1.27, 1.1]; under = np.array([104, 98, 92])
        low = np.roll(on, int(16 * G), 0) & ~on & ~side; c = np.where(low, c * .72, c); c = np.where(side, under * (.9 + .1 * rng.random((ph, pw, 1))), c); c = np.where(on, t, c)
        rail = on & (((v < b0 + .1) | (v > b1 - .1))[..., None]); c = np.where(rail, t * (.8 if ch == '=' else 1.12), c)
    save(name, c, None); return pad
def save(name, c, a):
    c = np.clip(c, 0, 255).astype('uint8'); im = Image.fromarray(c if a is None else np.dstack([c, a])); im.save(f'{OUT}tanah-{name}.webp', quality=80, method=6); print(name, im.size, os.path.getsize(f'{OUT}tanah-{name}.webp') // 1024, 'KB')
def room(name, R, w, h, X, Y, u, v, pw, ph, look, raw):
    c = np.zeros((ph, pw, 3)); a = np.zeros((ph, pw), bool); mat = R[-1].index('M'); inn = (u > 1) & (u < w - 1) & (v > 1) & (v < h - 1); door = (u > mat) & (u < mat + 1) & (v >= h - 1) & (v < h - .15)
    t = tile(tex('03/interiors', .4375), X, Y) * [.92, .88, .85]; c = np.where((inn | door)[..., None], t, c); a |= inn | door
    near = np.minimum(u - 1, v - 1); c *= np.where(inn, .72 + .28 * np.clip(near / .9, 0, 1), 1)[..., None]
    rug = look(raw('R'), 0, 0) > .5; r0 = [(i, j) for j in range(h) for i in range(w) if R[j][i] == 'R']
    if r0:
        i0, i1, j0, j1 = min(i for i, _ in r0), max(i for i, _ in r0) + 1, min(j for _, j in r0), max(j for _, j in r0) + 1; e = np.minimum(np.minimum(u - i0, i1 - u), np.minimum(v - j0, j1 - v)); weave = 1 + .06 * np.sin(u * 60) * np.sin(v * 60)
        c = np.where((e > .04)[..., None], np.array([150, 58, 48]) * weave[..., None], c); c = np.where(((e > .16) & (e < .26))[..., None], np.array([222, 184, 104]) * weave[..., None], c)
    c = np.where(door[..., None] & (np.abs(u - mat - .5) < .4)[..., None], np.array([122, 88, 58]) * (1 + .1 * np.sin(v * 70))[..., None], c)
    # the two far walls stand on the lines v = 1 and u = 1
    pad = 3; x = X / G - (h + 2 * pad) * HW; y = Y / G - 2 * pad * HH; HI = 82
    def wall(s, foot, lo, hi, light):
        nonlocal c, a
        z = foot - y; on = (s >= lo) & (s <= hi) & (z >= 0) & (z <= HI); q = np.array([232, 216, 186]) * light * (1 + .03 * blur(rng.standard_normal((ph, pw)), 3) / .1)[..., None]; k = (s - lo) % 2; beam = (z < 7) | (z > HI - 7) | (k < .16) | (np.abs(z - 34) < 2.6) | (s > hi - .14); q = np.where(beam[..., None], np.array([116, 74, 44]) * light * (1 + .1 * np.sin(z * 1.7 + s * 5))[..., None], q); q *= (.86 + .14 * np.clip(z / 20, 0, 1))[..., None]; c = np.where(on[..., None], q, c); a |= on
    s1 = x / HW + 1; wall(s1, (s1 + 1) * HH, 1, w - 1, .97); s2 = 1 - x / HW; wall(s2, (s2 + 1) * HH, 1, h - 1, .80)
    m = np.clip(blur(a.astype(float), .8) * 255, 0, 255); save(name, blur(c, (0, 0, 0)), m.astype('uint8')); return pad
import sys
if 'cepat' in sys.argv: # everything but the grounds
    old = json.loads(open('src/nds/isodata.js').read().split('ISO = ')[1].rstrip(';\n')); ground = lambda n: old['pad'][n]
people(); fight = fights(); spot = things(); pads = {n: ground(n) for n in MAPS}
json_ = lambda o: json.dumps(o, separators=(',', ':'))
open('src/nds/isodata.js', 'w').write(f"// Written by tools/iso/bake.py.\nexport const ISO = {json_(dict(fight=fight, q=Q, g=G, cell=[CW, CH, FOOT], who=list(WHO), at=spot, house={k: [round(a, 1) for a in v] for k, v in HOUSE.items()}, pad=pads))};\n"); print(HOUSE)
