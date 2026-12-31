"""Guides for the painter (art/lukis/panduan): exact grids with the hero as measure. python3 tools/lukis/panduan.py"""
import os, numpy as np
from PIL import Image, ImageDraw, ImageFont
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'))
W = Image.open('art/lukis/hero/traveller_walk.webp').convert('RGBA'); S = Image.open('art/lukis/hero/traveller_walk_02.webp').convert('RGBA')
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
except OSError: font = ImageFont.load_default()
box = lambda q: q.getchannel('A').point(lambda v: 255 * (v > 90)).getbbox()
def man(row, f): # row 0 front left, 3 back left; f 0 stand, then step, pass, step
    q = S.crop((row % 2 * 384, row // 2 * 384, row % 2 * 384 + 384, row // 2 * 384 + 384)) if not f else W.crop(((f - 1) * 256, row * 256, f * 256, row * 256 + 256)); q = q.crop(box(q)); h = 204; return q.resize((round(q.width * h / q.height), h), Image.LANCZOS)
def grid(name, size, cols, rows, words, put=None, foot=.94):
    im = Image.new('RGBA', size, (236, 232, 222, 255)); d = ImageDraw.Draw(im); w, h = size[0] / cols, size[1] / rows
    for j in range(rows):
        for i in range(cols):
            x, y = i * w, j * h; d.rectangle((x + w * .05, y + h * .05, x + w * .95, y + h * foot), outline=(80, 130, 210, 255), width=2); d.line((x + w * .05, y + h * foot, x + w * .95, y + h * foot), fill=(214, 60, 50, 255), width=3)
            q = put and put(i, j)
            if q: q = q.copy(); q.putalpha(q.getchannel('A').point(lambda v: v * 5 // 9)); im.alpha_composite(q, (round(x + w / 2 - q.width / 2), round(y + h * foot - q.height)))
            d.text((x + w * .06, y + h * .06), words(i, j), fill=(60, 40, 30, 255), font=font)
            d.rectangle((x, y, x + w - 1, y + h - 1), outline=(120, 110, 100, 255))
    im.convert('RGB').save(f'art/lukis/panduan/{name}.png', optimize=True)
C = ['stand', 'left foot fwd', 'passing', 'right foot fwd']; R = ['A front-left', 'A back-left', 'B front-left', 'B back-left']
grid('orang', (1024, 1024), 4, 4, lambda i, j: f'{R[j]}\n{C[i]}', lambda i, j: man([0, 3][j % 2], i))
def face(i, j): q = S.crop((120, 40, 264, 184)); return q.resize((225, 225), Image.LANCZOS)
grid('muka', (1024, 1024), 4, 4, lambda i, j: f'{j * 4 + i + 1}', face, 1)
def fit(q, w): return q.resize((w, round(q.height * w / q.width)), Image.LANCZOS)
B = [['idle1', 'idle2', 'guard', 'hurt'], ['attack1', 'attack2', 'attack3', 'attack4'], ['skill1', 'skill2', 'skill3', 'skill4'], ['weak', 'down', 'win1', 'win2']]
def fighter(flip):
    def f(i, j): q = man(0 if flip else 1, 0); return q.resize((round(q.width * .82), round(q.height * .82)), Image.LANCZOS)
    return f
grid('lawan-kawan', (1024, 1024), 4, 4, lambda i, j: B[j][i], fighter(0)); G = [['idle1', 'idle2', 'guard', 'hurt'], ['attack1', 'attack2', 'attack3', 'attack4'], ['throw1', 'throw2', 'throw3', 'throw4'], ['scared', 'down', 'happy', 'eating']]
grid('lawan-musuh', (1024, 1024), 4, 4, lambda i, j: G[j][i], fighter(1))
g = Image.open('art/nds/comfy/penjaga.png').convert('RGBA'); g = g.crop(box(g)); g = g.resize((round(g.width * 380 / g.height), 380))
grid('penjaga', (1536, 1024), 3, 2, lambda i, j: [['idle1', 'idle2', 'hurt'], ['arms high', 'strike', 'sitting asleep']][j][i], lambda i, j: g)
def beast(i, j): return None
grid('haiwan', (1024, 1024), 4, 4, lambda i, j: f'animal {j + 1}\n' + ['front-left, stand', 'front-left, step', 'back-left, stand', 'back-left, step'][i])
grid('benda-16', (1024, 1024), 4, 4, lambda i, j: f'{j * 4 + i + 1}'); grid('benda-6', (1536, 1024), 3, 2, lambda i, j: f'{j * 3 + i + 1}')
def home(i, j): q = Image.open('art/source/03/cottage.png').convert('RGBA'); q = q.crop(box(q)); return fit(q, 660)
grid('rumah', (1536, 1024), 2, 1, lambda i, j: 'AB'[i], home, .86)
