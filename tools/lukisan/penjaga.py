"""The guardian of the bridge: six poses from the one picture Azlan made in ComfyUI (art/nds/comfy/penjaga.png). Used by 0-susun.py for the small sheet and by 2-lukis.py and 3-penjaga.py for the fine one."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
SRC = Path(__file__).resolve().parents[2] / 'art/nds/comfy/penjaga.png'
ROWS = [['idle1', 'idle2', 'hurt'], ['high', 'strike', 'sit']]; SIDE, FEET, K, TALL = 128, (64, 119), 6, 88  # small pixels; K times larger while working
EYES = ((267, 273, 21, 26), (428, 262, 23, 24)); FULL, TOP, MID, SEAT = 736, 1002, 368, 868  # places below are in the 736 pixel wide picture: height, middle, where he sits when asleep
ARMS = (((0, 575), (76, 556), (125, 522), (205, 540), (236, 576), (178, 690), (165, 900), (0, 900)), (130, 540), -128), (((530, 535), (610, 522), (668, 540), (736, 585), (736, 900), (583, 900), (578, 690), (556, 618)), (625, 540), 128)

def body(eyes='open', arms='down'):
    """The picture on a wide canvas (margin 200), eyes shut or glowing, forearms hanging or thrown up."""
    M, im = 200, Image.open(SRC).convert('RGBA'); z = im.width / (FULL * 1.0); f = Image.new('RGBA', (FULL + 2 * M, round(im.height / z) + 2 * M)); f.paste(im.resize((FULL, round(im.height / z)), Image.Resampling.LANCZOS), (M, M)); d = ImageDraw.Draw(f)
    if eyes == 'shut':
        for x, y, w, h in EYES:
            lid = Image.new('L', f.size); ImageDraw.Draw(lid).ellipse((x + M - w * 1.35, y + M - h * 1.25, x + M + w * 1.35, y + M + h * 1.25), fill=255); f.paste((150, 141, 132, 255), (0, 0), lid.filter(ImageFilter.GaussianBlur(3))); d.arc((x + M - w * 1.2, y + M - h, x + M + w * 1.2, y + M + h * .7), 15, 165, fill='#241a1c', width=13)
    if eyes == 'hot':
        for x, y, w, h in EYES: g = Image.new('RGBA', f.size, (255, 170, 50, 0)); m = Image.new('L', f.size); ImageDraw.Draw(m).ellipse((x + M - w * 1.1, y + M - h * 1.1, x + M + w * 1.1, y + M + h * 1.1), fill=230); g.putalpha(m.filter(ImageFilter.GaussianBlur(11))); f.alpha_composite(g); d.ellipse((x + M - w * .62, y + M - h * .6, x + M + w * .62, y + M + h * .6), fill='#fff0b0')
    if arms == 'up':
        up = []
        for pts, (px, py), turn in ARMS:
            m = Image.new('L', f.size); ImageDraw.Draw(m).polygon([(x + M, y + M) for x, y in pts], fill=255); n = m.copy(); ImageDraw.Draw(n).ellipse((px + M - 50, py + M - 50, px + M + 50, py + M + 50), fill=255); arm = Image.new('RGBA', f.size); arm.paste(f, (0, 0), n); f.paste((0, 0, 0, 0), (0, 0), m);  # a round elbow
            up.append(arm.rotate(turn, Image.Resampling.BICUBIC, center=(px + M, py + M)))
        for a in up: f.alpha_composite(a)
    if arms == 'up':  # no crumbs left where the arms were
        from scipy import ndimage as nd
        a = np.asarray(f).copy(); L, n = nd.label(a[..., 3] > 60); big = 1 + int(np.argmax(nd.sum(L > 0, L, range(1, n + 1)))); a[..., 3][(L != big) & (L > 0)] = 0; f = Image.fromarray(a)
    return f, M

def cell(name, k=K):
    """One pose, k times the small size, feet on row 119 of 128."""
    f, M = body({'hurt': 'shut', 'sit': 'shut', 'high': 'hot', 'strike': 'hot'}.get(name, 'open'), 'up' if name == 'high' else 'down')
    base = np.where(np.asarray(f)[..., 3].max(1) > 128)[0].max() + 1; wide, tall, lean = {'idle2': (1.015, .97, 0), 'hurt': (1.02, .95, .09), 'high': (.97, 1.0, .03), 'strike': (1.1, .86, -.16)}.get(name, (1, 1, 0))
    if name == 'sit':  # legs drawn in, hands on the ground
        a = np.asarray(f).copy(); base = M + SEAT; a[base:] = 0; a[M + 845:, M + 165:M + 583][a[M + 845:, M + 165:M + 583, :3].astype(int)[..., 0] - a[M + 845:, M + 165:M + 583, :3].astype(int)[..., 2] < 40] = 0; f = Image.fromarray(a)
    s = TALL * k / TOP; X, Y = FEET[0] * k, (FEET[1] + 1) * k; cx = M + MID
    # output pixel to picture pixel: upright stretch, then leaning over the feet
    return inked(f.resize(f.size).transform((SIDE * k, SIDE * k), Image.Transform.AFFINE, (1 / (s * wide), lean / (s * wide), cx - (X + lean * Y) / (s * wide), 0, 1 / (s * tall), base - Y / (s * tall)), Image.Resampling.BICUBIC), k)
def inked(c, k):
    """A darker, heavier line round him, like everybody else's."""
    a = np.asarray(c)[..., 3] / 255.; r = .55 * k; from scipy.ndimage import distance_transform_edt as far
    m = Image.fromarray((np.clip(r - far(a < .5) + .5, 0, 1) * 255).astype('u1')); o = Image.new('RGBA', c.size, (43, 29, 26, 0)); o.putalpha(m); o.alpha_composite(c); return o
def fine(name, z): return cell(name, K * 2).resize((SIDE * z, SIDE * z), Image.Resampling.LANCZOS)
def badge(z): return fine('idle1', z).crop((39 * z, 29 * z, 89 * z, 79 * z)).resize((30 * z, 30 * z), Image.Resampling.LANCZOS)
