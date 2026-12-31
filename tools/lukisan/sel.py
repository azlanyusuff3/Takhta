"""Azlan's own pictures (made in ComfyUI, cut out in art/nds/comfy) set into the cells of the N07 sheets. Used by 0-susun.py for the small sheets and by 2-lukis.py for the fine ones, so both always sit in the same place."""
from pathlib import Path
import numpy as np
from PIL import Image
SRC = Path(__file__).resolve().parents[2] / 'art/nds/comfy'; L = Image.Resampling.LANCZOS
ICONS = [['ubat', 'roti', 'gel', 'coin'], ['bell', 'serpih', 'key', 'letter'], ['herb', 'fish', 'torch', 'rope'], ['bijih', 'badge', 'madu', 'blueUbat']]
YARD = [['fenceLeft', 'fenceMid', 'fenceRight', 'crop1'], ['crop2', 'crop3', 'grass1', 'grass2'], ['henWhite1', 'henWhite2', 'henBrown1', 'henBrown2'], ['cat1', 'cat2', 'henWhitePeck', 'henBrownPeck']]
ALL = {n for l in ICONS + YARD for n in l}; IK, YK = 8, 8  # how many times larger than the game's small pixels
BOX = {'crop1': ('crop1', 23, 17), 'crop2': ('crop2', 24, 22), 'crop3': ('crop3', 26, 22), 'grass1': ('rumput1', 36, 19), 'grass2': ('rumput2', 36, 19), 'cat': ('cat', 25, 23), 'hen': ('hen-tegak', 21, 20), 'peck': ('hen-tunduk', 21, 20)}
FIELD_HORIZON = 169  # row, of 384, where the painted trees meet the grass
get = lambda n: Image.open(SRC / (n + '.png')).convert('RGBA')

def brown(im):
    a = np.asarray(im).astype(float); c = a[..., :3]; lum = c @ [.3, .59, .11]; tone = np.hypot(.8 * (c[..., 0] - c[..., 1]), .55 * (.5 * (c[..., 0] + c[..., 1]) - c[..., 2])); m = (np.clip((46 - tone) / 16, 0, 1) * np.clip((lum - 70) / 50, 0, 1))[..., None]; a[..., :3] = c * (1 - m) + np.array([226, 146, 74]) * (lum / 255)[..., None] * m; return Image.fromarray(a.clip(0, 255).astype(np.uint8))

def cell(name):
    """One cell, large. Icons 32 x 32, everything else 64 x 64 with the feet on row 60."""
    if any(name in r for r in ICONS):
        im, o = get(name), Image.new('RGBA', (32 * IK, 32 * IK)); s = 27 * IK / max(im.size); im = im.resize((round(im.width * s), round(im.height * s)), L); o.paste(im, ((o.width - im.width) // 2, (o.height - im.height) // 2)); return o
    K = YK; o = Image.new('RGBA', (64 * K, 64 * K)); foot = 61 * K
    if name.startswith('fence'):
        im = get('pagar').resize((32 * K, 24 * K), L); a = np.asarray(im).copy(); tall = (a[..., 3] > 128).sum(0); post = np.where(tall > tall.max() * .85)[0]
        if name == 'fenceLeft': a[:, :post.min() - 2] = 0
        if name == 'fenceRight': a[:, post.max() + 3:] = 0
        o.paste(Image.fromarray(a), (16 * K, foot - 24 * K)); return o
    kind = 'peck' if 'Peck' in name else 'hen' if name.startswith('hen') else 'cat' if name.startswith('cat') else name; src, w, h = BOX[kind]; im = get(src); s = min(w * K / im.width, h * K / im.height); im = im.resize((round(im.width * s), round(im.height * s)), L)
    if name == 'cat2':  # the tail swings
        a = np.asarray(im); H, W = a.shape[:2]; b = a.copy(); cut = int(W * .645); b[:int(H * .84), cut:] = 0
        for y in range(int(H * .84)): d = int((H * .84 - y) * .16); row = a[y, cut:]; x = cut - d; dst = b[y, max(0, x):x + len(row)]; part = row[max(0, -x):]; m = part[:, 3] > 0; dst[m] = part[m]
        im = Image.fromarray(b)
    if name in ('henWhite2', 'henBrown2'):  # the other step: legs closer, body a touch lower
        a = np.asarray(im); H, W = a.shape[:2]; k = int(H * .84); legs = Image.fromarray(a[k:]).resize((round(W * .82), H - k), L); b = Image.new('RGBA', (W, H)); b.paste(legs, (round(W * .13), k), legs); body = a.copy(); body[k + K // 2:] = 0; b.alpha_composite(Image.fromarray(body), (0, K // 2)); im = b
    if 'Brown' in name: im = brown(im)
    o.paste(im, ((o.width - im.width) // 2, foot - im.height)); return o

def field(side=420, horizon=.44, k=3):
    """The place to fight in, as the game wants it: square, the trees standing on the line at .44 of its height."""
    im = Image.open(SRC / 'padang.webp').convert('RGB'); s = side * k / im.width; im = im.resize((side * k, round(im.height * s)), L); y = round(FIELD_HORIZON / 384 * im.height - horizon * side * k); return im.crop((0, y, side * k, y + side * k))
def night(im): a = np.asarray(im).astype(float) * [.36, .41, .70]; return Image.fromarray(a.clip(0, 255).astype(np.uint8))
