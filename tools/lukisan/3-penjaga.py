"""Only the guardian changed: writes his poses into a sheet of their own and points src/nds/fine.js to it, without the model and without drawing everything again.
python tools/lukisan/3-penjaga.py     after 0-susun.py and npm run nds:art. A later full run of 2-lukis.py takes him in by itself."""
import hashlib, json, re, sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).parent))
from PIL import Image
import penjaga
ROOT = Path(__file__).resolve().parents[2]; F = ROOT / 'src/nds/fine.js'; head, body = F.read_text().split('export const FINE = '); D = json.loads(body.rstrip().rstrip(';')); NAME = 'penjaga.webp'
if NAME not in D['files']: D['files'].append(NAME)
n, z, w = D['files'].index(NAME), 3, penjaga.SIDE * 3; o = Image.new('RGBA', (w * 3 + 94, w * 2)); D['at'] = {k: v for k, v in D['at'].items() if not re.match('guard|athings guardian', k)}
for j, r in enumerate(penjaga.ROWS):
    for i, name in enumerate(r): o.paste(penjaga.fine(name, z), (i * w, j * w)); D['at'][f'athings guardian{j}{i}'] = [n, i * w, j * w, w, w]
o.paste(penjaga.badge(z), (w * 3 + 4, 0)); D['at']['bpenjaga'] = [n, w * 3 + 4, 0, 90, 90]; o.save(ROOT / 'assets/halus' / NAME, quality=88, alpha_quality=95, method=6)
D['from'] = hashlib.sha256(b''.join(p.name.encode() + p.read_bytes() for p in sorted((ROOT / 'assets/nds').glob('*.png')))).hexdigest()[:16]
F.write_text(head + 'export const FINE = ' + json.dumps(D, separators=(',', ':')) + ';\n'); print('guardian drawn')
