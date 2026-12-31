"""Checks what the painter delivered (art/lukis/source). python3 tools/lukis/semak.py [folder]"""
import glob, os, sys, numpy as np
from PIL import Image
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')); bad = 0
GRID = dict(W=(4, 4), F=(4, 4), B=(4, 4), H=(2, 1), T=(4, 4), A=(4, 4)); SPECIAL = dict(B06=(3, 2), T02=(3, 2))
for f in sorted(glob.glob((sys.argv[1] if len(sys.argv) > 1 else 'art/lukis/source') + '/*.png')):
    n = os.path.basename(f)[:-4]; im = Image.open(f); say = []; w, h = im.size
    if n[0] == 'L': say += [] if abs(w / h - 2 / 3) < .02 else ['not 2 : 3']; print(n, im.size, 'ok' if not say else say); bad += bool(say); continue
    cols, rows = SPECIAL.get(n) or GRID.get(n[0], (4, 4)); want = 1 if (cols, rows) == (4, 4) else 1.5
    if abs(w / h - want) > .02: say.append(f'shape {w}x{h}')
    a = np.array(im.convert('RGBA')); key = (a[..., 0] > 225) & (a[..., 1] < 60) & (a[..., 2] > 225); on = (a[..., 3] > 90) & ~key
    if on[:4, :4].any(): say.append('background is not transparent')
    else:
        feet = []
        for j in range(rows):
            line = []
            for i in range(cols):
                q = on[round(j * h / rows):round((j + 1) * h / rows), round(i * w / cols):round((i + 1) * w / cols)]
                if q.mean() < .01: say.append(f'cell {j + 1},{i + 1} empty'); continue
                if n[0] != 'F' and max(q[:, 0].sum(), q[:, -1].sum(), q[0].sum(), q[-1].sum()) > 5: say.append(f'cell {j + 1},{i + 1} touches its edge')
                line.append(np.where(q.any(1))[0].max() / q.shape[0])
            if n[0] in 'WA' and line and max(line) - min(line) > .05: say.append(f'row {j + 1}: feet differ by {(max(line) - min(line)) * 100:.0f}%')
    print(n, im.size, 'ok' if not say else '; '.join(say)); bad += bool(say)
sys.exit(bad > 0)
