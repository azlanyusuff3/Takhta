"""The grounds of the 3D world, seen straight from above, from the first game's paintings (art/source).
node -e "import('./src/nds/maps.js').then(m=>require('fs').writeFileSync('/tmp/maps.json',JSON.stringify(m.MAPS)))" && python3 tools/dunia/tanah.py"""
import json, os
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as blur, map_coordinates as at
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'))
S, OUT, K, PAD = 'art/source/', 'assets/dunia/', 50, 6
MAPS = json.load(open('/tmp/maps.json')); rng = np.random.default_rng(7)
def seamless(t, m):
    """Blends the far edges into the near ones, so the picture can be laid side by side."""
    h, w = t.shape[0] - m, t.shape[1] - m; o = t[:h, :w].copy(); k = np.linspace(0, 1, m)[:, None, None]; o[:m] = t[h:h + m, :w] * (1 - k) + o[:m] * k; k = k.transpose(1, 0, 2); right = t[:h, w:w + m].copy(); o[:, :m] = right * (1 - k) + o[:, :m] * k; return o
def tex(f, k): i = Image.open(S + f + '.png').convert('RGB'); return seamless(np.array(i.resize((int(i.width * k), int(i.height * k)), Image.LANCZOS)).astype(float), 40)
def tile(t, X, Y): return t[Y.astype(int) % t.shape[0], X.astype(int) % t.shape[1]]
def noise(shape, s): n = blur(rng.standard_normal(shape), s); return n / n.std()
GRASS = [.95, .97, .95]
meadow = tex('01/meadow', .36) * GRASS
def ground(name):
    R = MAPS[name]['rows']; h, w = len(R), len(R[0]); pw, ph = (w + 2 * PAD) * K, (h + 2 * PAD) * K; Y, X = np.mgrid[0:ph, 0:pw].astype(float); u, v = X / K - PAD, Y / K - PAD
    R = [list(r) for r in R]
    for o in MAPS[name].get('houses', []): R[o['y'] + o['h'] - 1][o['x'] + o['door']] = 'p'
    fill = {'i': 'p', 'u': 'q' if name == 'seri' else 'p'}; R = [[fill.get(t, t) for t in r] for r in R]
    get = lambda i, j: R[min(max(j, 0), h - 1)][min(max(i, 0), w - 1)]; N, p = 8, PAD + 2; raw = lambda s: np.repeat(np.repeat(np.array([[get(i, j) in s for i in range(-p, w + p)] for j in range(-p, h + p)], float), N, 0), N, 1)
    look = lambda F: at(F, [(v + p) * N - .5, (u + p) * N - .5], order=1, mode='nearest')
    wob = noise((ph // 2 + 1, pw // 2 + 1), 5).repeat(2, 0).repeat(2, 1)[:ph, :pw] * .085; fine = rng.standard_normal((ph, pw)) * .03
    soft = lambda s, r=2.6, e=.1, th=.5: np.clip((look(blur(raw(s), r)) + wob + fine - th) / e + .5, 0, 1)[..., None]
    c = tile(meadow, X, Y); plain = c.copy(); shade = look(blur(raw('#'), 7)); c = c * (1 - .14 * np.clip(shade, 0, 1))[..., None]
    def lay(c, m, t, rim=.84): edge = 4 * m * (1 - m); return (c * (1 - m) + t * m) * (1 - (1 - rim) * edge)
    sand = tile(tex('01/meadow_02', .36), X, Y)
    c = lay(c, soft('pq=x' if name == 'seri' else 'p=x', 4.6, .1, .42), sand * [.98, .95, .9]); c = lay(c, soft('q', 4.5, .1, .46), tile(tex('08/road', .34), X, Y))
    fur = .82 + .18 * np.cos(v * 2 * np.pi * 3); c = lay(c, soft('v', 1.8), sand * [.60, .50, .44] * fur[..., None], .7)
    bank = soft('~=x', 6, .2); c = lay(c, bank, sand * [.74, .66, .56], .9); deep = np.clip((look(blur(raw('~=x'), 6)) - .55) / .3, 0, 1)[..., None]; c = c * (1 - deep) + (sand * [.25, .42, .40]) * deep
    edge = np.clip((np.minimum(np.minimum(u + PAD, w + PAD - u), np.minimum(v + PAD, h + PAD - v)) - .3) / 2.5, 0, 1)[..., None]; keep = (bank > .02) | (soft('p=x', 3) > .02); edge = np.where(keep, 1, edge); c = c * edge + plain * (1 - edge)
    im = Image.fromarray(np.clip(c, 0, 255).astype('uint8')); im.save(f'{OUT}tanah-{name}.webp', quality=82, method=6); print(name, im.size, os.path.getsize(f'{OUT}tanah-{name}.webp') // 1024, 'KB')
for n, M in MAPS.items():
    if 'in' not in M: ground(n)
Image.fromarray(np.clip(meadow, 0, 255).astype('uint8')).save(OUT + 'rumput.webp', quality=84, method=6); print('rumput', meadow.shape, 'px; tiles across:', meadow.shape[1] / K, meadow.shape[0] / K)
