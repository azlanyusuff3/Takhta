"""Step 0: Azlan's cut-outs in art/nds/comfy become the small N07 sheets that `npm run nds:art` reads. python tools/lukisan/0-susun.py"""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).parent))
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from sel import ICONS, YARD, SRC, FIELD_HORIZON, cell
OUT = SRC.parent / 'source'
def small(im, w):
    a = np.asarray(im.resize((w, w), Image.Resampling.BOX)).copy(); solid = a[..., 3] > 110; q = Image.fromarray(a[..., :3]).quantize(16, dither=Image.Dither.NONE) if not solid.any() else None
    pts = Image.fromarray(a[solid][:, :3][None]).quantize(16, dither=Image.Dither.NONE).convert('RGB'); a[solid, :3] = np.asarray(pts)[0]; a[..., 3] = solid * 255; a[~solid] = 0; return a
for name, rows, w, k in (('N07-icons', ICONS, 32, 8), ('N07-yard', YARD, 64, 4)):
    s = np.vstack([np.hstack([small(cell(n), w) for n in r]) for r in rows]); Image.fromarray(s).resize((w * 4 * k, w * 4 * k), 0).save(OUT / f'{name}.png', optimize=True)
f = Image.open(SRC / 'padang.webp').convert('RGB'); d = round((FIELD_HORIZON - 160) / 384 * f.height); f = np.asarray(f); f = np.vstack([f[d:], f[-d:][::-1]]); f = np.asarray(Image.fromarray(f).resize((256, 384), Image.Resampling.BOX).quantize(100, dither=Image.Dither.NONE).convert('RGB')).copy(); f[0] = np.median(f[0], 0); Image.fromarray(f).resize((1024, 1536), 0).save(OUT / 'N07-battle-field.png', optimize=True)
import penjaga
def flat(im):
    a = np.asarray(im.resize((128, 128), Image.Resampling.BOX)).copy(); solid = a[..., 3] > 110; a[solid, :3] = np.asarray(Image.fromarray(a[solid][:, :3][None]).quantize(28, dither=Image.Dither.NONE).convert('RGB'))[0]; a[..., 3] = solid * 255; a[~solid] = 0; return a
s = np.vstack([np.hstack([flat(penjaga.cell(n)) for n in r]) for r in penjaga.ROWS]); Image.fromarray(s).resize((1536, 1024), 0).save(OUT / 'N08-guardian.png', optimize=True)
print('written; now npm run nds:art')
