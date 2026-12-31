"""The guardian of the bridge: six poses from the one picture Azlan made in ComfyUI (art/nds/comfy/penjaga.png). Used by 0-susun.py for the small sheet and by 2-lukis.py and 3-penjaga.py for the fine one."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
SRC = Path(__file__).resolve().parents[2] / 'art/nds/comfy/penjaga.png'
ROWS = [['idle1', 'idle2', 'hurt'], ['high', 'strike', 'sit']]; SIDE, FEET, K, TALL = 128, (64, 119), 6, 86  # small pixels; K times larger while working
EYES = ((178, 341, 27, 19), (469, 334, 36, 23)); FULL = 940  # places below are in the 940 pixel wide picture
ARMS = (((0, 440), (140, 440), (146, 490), (190, 610), (188, 850), (0, 850)), (88, 440), -152), (((742, 450), (940, 450), (940, 860), (690, 860), (692, 690), (748, 625), (752, 540)), (802, 450), 150)

def body(eyes='open', arms='down'):
    """The picture on a wide canvas (margin 200), eyes shut or glowing, forearms hanging or thrown up."""
    M, im = 200, Image.open(SRC).convert('RGBA'); z = im.width / (FULL * 1.0); f = Image.new('RGBA', (FULL + 2 * M, round(im.height / z) + 2 * M)); f.paste(im.resize((FULL, round(im.height / z)), Image.Resampling.LANCZOS), (M, M)); d = ImageDraw.Draw(f)
    if eyes == 'shut':
        for x, y, w, h in EYES:
            lid = Image.new('L', f.size); ImageDraw.Draw(lid).ellipse((x + M - w, y + M - h, x + M + w, y + M + h), fill=255); f.paste((112, 105, 96, 255), (0, 0), lid.filter(ImageFilter.GaussianBlur(4))); d.arc((x + M - w, y + M - h, x + M + w, y + M + h * .7), 15, 165, fill='#241a1c', width=8)
    if eyes == 'hot':
        for x, y, w, h in EYES: g = Image.new('RGBA', f.size, (255, 170, 50, 0)); m = Image.new('L', f.size); ImageDraw.Draw(m).ellipse((x + M - w * 1.1, y + M - h * 1.1, x + M + w * 1.1, y + M + h * 1.1), fill=230); g.putalpha(m.filter(ImageFilter.GaussianBlur(11))); f.alpha_composite(g); d.ellipse((x + M - w * .62, y + M - h * .6, x + M + w * .62, y + M + h * .6), fill='#fff0b0')
    if arms == 'up':
        up = []
        for pts, (px, py), turn in ARMS:
            m = Image.new('L', f.size); ImageDraw.Draw(m).polygon([(x + M, y + M) for x, y in pts], fill=255); n = m.copy(); ImageDraw.Draw(n).ellipse((px + M - 50, py + M - 50, px + M + 50, py + M + 50), fill=255); arm = Image.new('RGBA', f.size); arm.paste(f, (0, 0), n); f.paste((0, 0, 0, 0), (0, 0), m);  # a round elbow
            up.append(arm.rotate(turn, Image.Resampling.BICUBIC, center=(px + M, py + M)))
        for a in up: f.alpha_composite(a)
    return f, M

def cell(name, k=K):
    """One pose, k times the small size, feet on row 119 of 128."""
    f, M = body({'hurt': 'shut', 'sit': 'shut', 'high': 'hot', 'strike': 'hot'}.get(name, 'open'), 'up' if name == 'high' else 'down')
    base = np.where(np.asarray(f)[..., 3].max(1) > 128)[0].max() + 1; wide, tall, lean = {'idle2': (1.015, .97, 0), 'hurt': (1.02, .95, .09), 'high': (.97, 1.0, .03), 'strike': (1.1, .86, -.16)}.get(name, (1, 1, 0))
    if name == 'sit':  # legs drawn in, hands on the ground
        a = np.asarray(f).copy(); base = M + 795; a[base:] = 0; f = Image.fromarray(a)
    s = TALL * k / 925; X, Y = FEET[0] * k, (FEET[1] + 1) * k; cx = M + 455
    # output pixel to picture pixel: upright stretch, then leaning over the feet
    return f.resize(f.size).transform((SIDE * k, SIDE * k), Image.Transform.AFFINE, (1 / (s * wide), lean / (s * wide), cx - (X + lean * Y) / (s * wide), 0, 1 / (s * tall), base - Y / (s * tall)), Image.Resampling.BICUBIC)
def fine(name, z): return cell(name, K * 2).resize((SIDE * z, SIDE * z), Image.Resampling.LANCZOS)
def badge(z): return fine('idle1', z).crop((26 * z, 34 * z, 86 * z, 94 * z)).resize((30 * z, 30 * z), Image.Resampling.LANCZOS)
