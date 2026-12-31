"""Step 2 of the painted look: draws every small picture smoothly at three times its size and packs them.
python tools/lukisan/2-lukis.py <folder of step 1> <RealESRGAN_x4plus_anime_6B.pth>     needs torch, spandrel, scipy, pillow
Model: github.com/xinntao/Real-ESRGAN (BSD-3-Clause), release v0.2.2.4. It is only used here, never shipped."""
import json, sys, math, hashlib, re
from pathlib import Path
import numpy as np, torch
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
from spandrel import ModelLoader
sys.path.insert(0, str(Path(__file__).parent)); import sel, penjaga
IN, ROOT = Path(sys.argv[1]), Path(__file__).resolve().parents[2]; OUT = ROOT / 'assets/halus'; Z = 3; L = json.loads((IN / 'senarai.json').read_text()); NET = ModelLoader().load_from_file(sys.argv[2]).eval().model
torch.set_grad_enabled(False)

def net(rgb, tile=160, pad=12):
    """Four times larger, in pieces that overlap so no seam shows."""
    H, W = rgb.shape[:2]; q = np.pad(rgb, ((pad, pad), (pad, pad), (0, 0)), mode='edge'); o = np.zeros((H * 4, W * 4, 3), np.uint8)
    for y in range(0, H, tile):
        for x in range(0, W, tile):
            h, w = min(tile, H - y), min(tile, W - x); a = torch.from_numpy(q[y:y + h + 2 * pad, x:x + w + 2 * pad].copy()).float().permute(2, 0, 1)[None] / 255; r = (NET(a)[0].permute(1, 2, 0).clamp(0, 1).numpy() * 255).round().astype(np.uint8); o[y * 4:(y + h) * 4, x * 4:(x + w) * 4] = r[pad * 4:(pad + h) * 4, pad * 4:(pad + w) * 4]
    # The model likes strong colours. Broad colour comes from the original, only the drawing from the model.
    f = lambda v, s: np.stack([nd.gaussian_filter(v[..., i].astype(np.float32), s, mode='nearest') for i in range(3)], -1); want = np.asarray(Image.fromarray(np.clip(f(rgb, 1.6), 0, 255).astype(np.uint8)).resize((W * 4, H * 4), Image.Resampling.BICUBIC)).astype(np.float32)
    return np.clip(o + (want - f(o, 6.6)) * .85, 0, 255).astype(np.uint8)

def solid(a):
    m = a[..., 3] > 127
    if m.all(): return a[..., :3]
    iy, ix = nd.distance_transform_edt(~m, return_distances=False, return_indices=True); return a[iy, ix, :3]

def epx(m):
    """Twice as large with stairs turned into slopes; m: the outline as 0 and 1."""
    p = np.pad(m, 1); U, D, l, R = p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]; o = np.repeat(np.repeat(m, 2, 0), 2, 1); ok = (U != D) & (l != R)
    for y, x, c, v in ((0, 0, U == l, U), (0, 1, U == R, U), (1, 0, D == l, D), (1, 1, D == R, D)): k = o[y::2, x::2]; k[ok & c] = v[ok & c]
    return o

def edge(a, k):
    """The outline at k times the size, soft by about one real pixel."""
    m = (a[..., 3] > 127).astype(np.uint8); b = epx(epx(m)).astype(float); f = nd.gaussian_filter(np.pad(b, 8), 1.5)[8:-8, 8:-8]; im = Image.fromarray((np.clip((f - .5) * 3.2 + .5, 0, 1) * 255).astype(np.uint8)); return im.resize((a.shape[1] * k, a.shape[0] * k), Image.Resampling.LANCZOS)

# ---------- faces. Every painted eye is two pixels wide and three high: dark, with one light and one brown pixel on the side it looks to.
def eyes(a):
    """[x, y, side it looks to, pixels to clear, skin] of every eye."""
    c = a[..., :3].astype(int); lum = c.sum(-1) / 3; H, W = lum.shape; dark, brown = lum < 50, (lum > 60) & (lum < 78); skin = (lum > 125) & (c[..., 0] - c[..., 2] > 45); found = []
    for y in range(1, H - 1):
        for x in range(1, W - 1):
            if lum[y, x] < 215 or a[y, x, 3] < 128: continue
            for s in (1, -1):
                if dark[y, x - s] and (brown[y + 1, x] or dark[y - 1, x] and dark[y - 1, x - s] and dark[y + 1, x - s] and lum[y + 1, x] < 120) and (skin[y, x + s] or skin[y + 1, x + s]): found.append((x, y, s)); break
    out = []
    for x, y, s in found:
        for e in out:
            if abs(e[0][0] - x) < 3 and abs(e[0][1] - y) < 3: e.append((x, y, s)); break
        else: out.append([(x, y, s)])
    r = []
    for e in out:
        x, y = np.mean([q[0] for q in e]), np.mean([q[1] for q in e]); s = e[0][2]; X, Y = e[0][:2]; near = [c[v, u] for v in range(Y - 1, Y + 3) for u in range(max(0, X - 3), min(W, X + 4)) if skin[v, u]]; clear = [(u, v) for q in e for u in (q[0], q[0] - q[2], q[0] - 2 * q[2] * (len(e) > 1)) for v in range(q[1] - 1, q[1] + 2) if 0 <= u < W and (lum[v, u] < 78 or lum[v, u] > 214 or (u, v) == (q[0], q[1] + 1))]; r.append((x, y, s, clear, np.median(near, 0)))
    return r

def person(a, k=8):
    """k times the size: skin first, eyes on top."""
    a = a.copy(); E = eyes(a)
    for x, y, s, clear, skin in E:
        for u, v in clear: a[v, u, :3] = skin
    smile = None
    if len(E) == 2 and abs(E[0][1] - E[1][1]) < 1 and 4 < abs(E[0][0] - E[1][0]) < 11:  # seen from the front: a small smile, unless there is a beard
        mx, my = (E[0][0] + E[1][0]) / 2, round(E[0][1]) + 3; box = a[my, int(mx) - 1:int(mx) + 3, :3].astype(int)
        if (box.sum(-1) > 390).all(): a[my, int(mx) - 1:int(mx) + 3, :3] = E[0][4]; smile = (mx + .5, my + .2)
    b = Image.fromarray(solid(a)); t = b.resize((b.width * 2, b.height * 2), 0).filter(ImageFilter.GaussianBlur(.7)); o = Image.fromarray(net(np.asarray(t)))
    hi = o.resize((o.width * 3, o.height * 3), Image.Resampling.BICUBIC); d = ImageDraw.Draw(hi); m = 24
    if smile: X, Y = smile[0] * m, smile[1] * m; d.arc((X - 1.15 * m, Y - 1.1 * m, X + 1.15 * m, Y + .75 * m), 35, 145, fill='#8a4636', width=9)
    for x, y, s, *_ in E:
        cx, cy = (x + .5 - s * .5) * m, (y + .5) * m; el = lambda X, Y, rx, ry, c: d.ellipse((X - rx * m, Y - ry * m, X + rx * m, Y + ry * m), fill=c)
        el(cx, cy, .98, 1.55, '#2a1a1c'); el(cx + s * .12 * m, cy + .72 * m, .58, .62, '#6e4636'); el(cx + s * .34 * m, cy - .55 * m, .42, .5, '#fffaf0'); el(cx - s * .32 * m, cy + .62 * m, .2, .22, '#e9cdb4')
    o = hi.resize((b.width * k, b.height * k), Image.Resampling.LANCZOS); o.putalpha(edge(a, k)); return o

def thing(a, k): o = Image.fromarray(net(solid(a))).resize((a.shape[1] * k, a.shape[0] * k), Image.Resampling.LANCZOS); o.putalpha(edge(a, k)); return o
def calm(a, k, b=.7): t = Image.fromarray(solid(a)); t = t.resize((t.width * 2, t.height * 2), 0).filter(ImageFilter.GaussianBlur(b)); o = Image.fromarray(net(np.asarray(t))).resize((a.shape[1] * k, a.shape[0] * k), Image.Resampling.LANCZOS); o.putalpha(edge(a, k)); return o

def grass(key):
    """Tall grass in blades that taper and bend; the same row always has the same blades."""
    q = re.match(r'gr(\d)(-?\d)', key); row, lean = int(q[1]), int(q[2]); R = np.random.RandomState(40 + row); S = 12; im = Image.new('RGBA', (36 * S, 20 * S)); d = ImageDraw.Draw(im); C = ['#4c7a34', '#5a8c3b', '#6b9f45', '#7fb350']
    for n in range(26):
        back = n < 11; x = 1.5 + R.rand() * 33; h = (15 + R.rand() * 4.5) if back else (9 + R.rand() * 7); w = 1.0 + R.rand() * .55; b = (R.rand() - .5) * 5 + lean * h / 11; c = C[R.randint(0, 2) if back else R.randint(1, 4)]; L, M, T = [], [], []
        for i in range(13): u = i / 12; cx = x + b * u * u; cy = 20 - h * u; e = w * (1 - u) ** .7; L.append(((cx - e) * S, cy * S)); T.append(((cx + e) * S, cy * S)); M.append(((cx - e * .25) * S, cy * S))
        d.polygon(L + T[::-1], fill=c, outline='#35592a', width=3); d.line(M[1:9], fill='#a5cf6b' if not back else '#6b9f45', width=4)
    return im.resize((36 * Z, 20 * Z), Image.Resampling.LANCZOS)

def portrait(key):
    who = key[1:]; p = f'p{who}down0'
    if p not in L: return None
    a = load(p); big = person(a, 6); ys = np.where((a[..., 3] > 127).any(1))[0]; top = max(0, ys[0] - 2); small = load(key); up, low = small[0, 0, :3], small[-1, 0, :3]; bg = np.linspace(up, low, 180).astype(np.uint8); o = Image.fromarray(np.repeat(bg[:, None], 180, 1)).convert('RGBA'); f = big.crop((6, top * 6, 186, top * 6 + 180)); o.alpha_composite(f); return o

def load(k): return np.asarray(Image.open(IN / L[k]['f']).convert('RGBA'))
def own(k):
    """Azlan's own picture for this key, cut exactly as the game cuts the small one."""
    v = L[k]; fit = lambda c, box, kk, z: c.crop(tuple(round(b * kk) for b in box)).resize((v['w'] * z, v['h'] * z), Image.Resampling.LANCZOS)
    if k == 'bpenjaga': return penjaga.badge(Z)
    if m := re.fullmatch(r'athings guardian(\d)(\d)', k): return penjaga.fine(penjaga.ROWS[int(m[1])][int(m[2])], Z)
    if m := re.fullmatch(r'athings icons(\d)(\d)', k): return fit(sel.cell(sel.ICONS[int(m[1])][int(m[2])]), (0, 0, 32, 32), sel.IK, 6)
    if m := re.fullmatch(r'hen(left|right)(\d)(\d)(true|false)', k): name, flip = 'hen' + ('Brown' if m[3] == '1' else 'White') + ('Peck' if m[4] == 'true' else str(int(m[2]) + 1)), m[1] == 'left'
    elif m := re.fullmatch(r'cat(\d)', k): name, flip = f'cat{int(m[1]) + 1}', False
    elif k[0] == 't' and k[1:] in sel.ALL:  # the game trims these to what is visible
        i = [(r, c) for r in range(4) for c in range(4) if sel.YARD[r][c] == k[1:]][0]; s = np.asarray(Image.open(ROOT / 'assets/nds/N07-yard.png').convert('RGBA').crop((i[1] * 64, i[0] * 64, i[1] * 64 + 64, i[0] * 64 + 64))); ys, xs = np.where(s[..., 3] > 0); return fit(sel.cell(k[1:]), (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1), sel.YK, Z)
    else: return None
    o = fit(sel.cell(name), (17, 37, 47, 63), sel.YK, Z); return o.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if flip else o

done, lands = {}, []; only = sys.argv[3] if len(sys.argv) > 3 else ''
OUT.mkdir(parents=True, exist_ok=True)
for k, v in L.items():
    if only and not re.search(only, k): continue
    a = load(k); kind = v['kind']
    if k.startswith('tanah-'): 
        g = Image.fromarray(net(a[..., :3])).resize((v['w'] * Z, v['h'] * Z), Image.Resampling.LANCZOS).convert('RGBA')
        for n, x, y in v.get('crops') or []: c = sel.cell(n).resize((64 * Z, 64 * Z), Image.Resampling.LANCZOS); g.alpha_composite(c, ((x - 32) * Z, (y - 60) * Z))
        g.convert('RGB').save(OUT / f'{k}.webp', quality=82, method=6); lands.append(k); print(k, flush=True); continue
    if k in ('padang0', 'padang1'): f = sel.field(); done[k] = (sel.night(f) if k[-1] == '1' else f).convert('RGBA'); continue
    if mine := own(k): done[k] = mine; continue
    if k.startswith('abattle slime'):  # a stray light bar at the foot of the sheet's slime
        a = a.copy(); c = a[..., :3].astype(int).sum(-1) / 3
        for y in range(46, 62):
            for x in range(2, 34):
                if a[y, x, 3] > 127 and c[y, x] > 175: a[y, x, :3] = a[y, 40, :3]
    if kind == 'orang': o = person(a, Z)
    elif kind == 'muka': o = portrait(k) or calm(a, Z)
    elif kind == 'lencana': o = (portrait('f' + k[1:]) or Image.new('RGBA', (1, 1))).resize((90, 90), Image.Resampling.LANCZOS) if f'p{k[1:]}down0' in L else calm(a, Z)
    elif kind == 'rumput': o = grass(k)
    elif kind in ('raksasa', 'haiwan'): o = calm(a, Z)
    else: o = thing(a, Z)
    done[k] = o.convert('RGBA')
# pack: rows of similar height, sheets of at most 2048
G, at, files = 4, {}, []; order = sorted(done, key=lambda k: (-done[k].height, k)); sheet = None
def close():
    if sheet: files.append(f'lukisan-{len(files)}.webp'); used = min(2048, y + row); s = np.asarray(sheet.crop((0, 0, 2048, used))).copy(); Image.fromarray(s).save(OUT / files[-1], quality=88, alpha_quality=95, method=6)
x = y = row = 0
for k in order:
    im = done[k]
    if x + im.width > 2048: x, y, row = 0, y + row, 0
    if sheet is None or y + im.height > 2048: close(); sheet = Image.new('RGBA', (2048, 2048)); x = y = row = 0
    sheet.paste(im, (x, y)); at[k] = [len(files), x, y, im.width, im.height]; x += im.width + G; row = max(row, im.height + G)
close()
if not only:
    sig = hashlib.sha256(b''.join(p.name.encode() + p.read_bytes() for p in sorted((ROOT / 'assets/nds').glob('*.png')))).hexdigest()[:16]
    (ROOT / 'src/nds/fine.js').write_text('// Written by tools/lukisan/2-lukis.py. Where each painted picture lies: [sheet, x, y, width, height]. from: the small sheets they were drawn from.\nexport const FINE = ' + json.dumps({'from': sig, 'files': files, 'lands': lands, 'at': at}, separators=(',', ':')) + ';\n')
print(len(done), 'pictures,', files, sum(f.stat().st_size for f in OUT.iterdir()) // 1024, 'KB')
