// npm run art: turns art/source/NN/*.png into game files.
// Checks each image against src/data/manifest.js, removes a flat #FF00FF key if
// there is no alpha, reports anything off, writes assets/art/*.webp and
// src/data/art-ready.js. Never writes to art/source.
import fs from 'node:fs/promises'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { chromium } from './pw.mjs'; import { ROOT } from './serve.mjs'; import { ART } from '../src/data/manifest.js'; import { TRIM } from '../src/data/parts.js';
const KEEP = { texture: 1, sheet: .5, sprite: .75, walk: 1, stand: .5, parts: 1, picture: 1 };   // runtime size compared with the source

export async function importArt({ src = path.join(ROOT, 'art/source'), out = path.join(ROOT, 'assets/art'), ready = path.join(ROOT, 'src/data/art-ready.js') } = {}) {
  const files = {}; for (const d of (await fs.readdir(src).catch(() => [])).sort()) for (const f of await fs.readdir(path.join(src, d)).catch(() => [])) if (f.endsWith('.png')) files[f.slice(0, -4)] = path.join(src, d, f);
  const b = await chromium.launch(), p = await b.newPage(), report = [], done = {}; await fs.mkdir(out, { recursive: true });
  for (const a of ART) {
    if (!files[a.id]) { report.push([a.id, 'missing']); continue; } if (a.kind === 'reference') { report.push([a.id, 'reference only']); continue; }
    const r = await p.evaluate(process, { a, trim: TRIM, k: KEEP[a.kind], src: 'data:image/png;base64,' + (await fs.readFile(files[a.id])).toString('base64') });
    if (r.stop) { report.push([a.id, 'REJECTED: ' + r.stop]); continue; }
    await fs.writeFile(path.join(out, a.id + '.webp'), Buffer.from(r.url.split(',')[1], 'base64')); done[a.id] = { k: KEEP[a.kind] }; report.push([a.id, r.warn.length ? 'imported, CHECK: ' + r.warn.join('; ') : 'imported']);
  }
  await b.close(); for (const f of await fs.readdir(out)) if (f.endsWith('.webp') && !done[f.slice(0, -5)]) await fs.rm(path.join(out, f));
  for (const id in files) if (id !== 'app_icon' && !ART.some(a => a.id === id)) report.push([id, 'IGNORED: not in the manifest']);
  await fs.writeFile(ready, `// Written by tools/art.mjs. Lists the art that has been imported; the rest uses placeholders.\nexport const READY = ${JSON.stringify(done)};\n`); return report;
}
/* runs in the page */
async function process({ a, trim, k, src }) {
  const im = new Image(); im.src = src; await im.decode(); const [W, H] = a.size, warn = [];
  if (im.width !== W || im.height !== H) return { stop: `size is ${im.width}x${im.height}, needs ${W}x${H}` };
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const D = g.getImageData(0, 0, W, H), d = D.data, A = (x, y) => d[(y * W + x) * 4 + 3];
  if (a.kind === 'picture') return { url: (g.canvas.toDataURL('image/webp', .86)), warn };
  if (a.kind === 'texture') {
    for (let i = 3; i < d.length; i += 4) if (d[i] < 250) return { stop: 'a texture must be fully opaque' };
    const at = (x, y) => (y * W + x) * 4, step = (f, n) => { let s = 0; for (let i = 0; i < n; i++) { const [p, q] = f(i); for (let j = 0; j < 3; j++) s += Math.abs(d[p + j] - d[q + j]); } return s / n / 3; };
    const sx = step(i => [at(W - 1, i), at(0, i)], H), nx = step(i => [at(W >> 1, i), at((W >> 1) + 1, i)], H), sy = step(i => [at(i, H - 1), at(i, 0)], W), ny = step(i => [at(i, H >> 1), at(i, (H >> 1) + 1)], W);
    if (sx > nx * 2 + 4 || sy > ny * 2 + 4) warn.push(`edges may not tile (step ${sx.toFixed(1)} across, ${sy.toFixed(1)} down)`);
  } else {
    const corners = [[2, 2], [W - 3, 2], [2, H - 3], [W - 3, H - 3]];
    if (corners.every(([x, y]) => A(x, y) > 250)) {
      if (!corners.every(([x, y]) => { const i = (y * W + x) * 4; return d[i] > 215 && d[i + 1] < 60 && d[i + 2] > 215; })) return { stop: 'background is neither transparent nor flat #FF00FF' };
      for (let i = 0; i < d.length; i += 4) { const m = Math.min(d[i], d[i + 2]) - d[i + 1]; if (m <= 40) continue; const al = Math.max(0, 1 - (m - 40) / 175); d[i + 3] = al * 255; if (al > .02) { const cut = Math.max(0, m - 20); d[i] = Math.max(0, d[i] - cut); d[i + 2] = Math.max(0, d[i + 2] - cut); } }
      warn.push('magenta key removed: look at the edges');
    }
    const n = a.cell || 0, boxes = []; if (n) for (let y = 0; y < H; y += n) for (let x = 0; x < W; x += n) boxes.push([x, y, n, n]); else boxes.push([0, 0, W, H]);
    boxes.forEach(([X, Y, w, h], i) => {
      let x0 = w, x1 = -1, y0 = h, y1 = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (A(X + x, Y + y) > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      const part = a.kind === 'parts' ? a.cells[i] : null, name = part ? `cell ${i + 1} (${part.name})` : n ? `cell ${i + 1}` : 'image'; if (x1 < 0) { if (!part?.empty) warn.push(name + ' is empty'); return; } const m = part ? 3 : n === 256 ? 4 : n ? 24 : 20; if (x0 < m || y0 < m || x1 > w - m || y1 > h - m) warn.push(name + ' is too close to its edge');
      if (part) { if (part.a[0] < x0 - 80 || part.a[0] > x1 + 80 || part.a[1] < y0 - 80 || part.a[1] > y1 + 95) warn.push(name + ' is not near its joint'); } else if (a.id !== 'bridge' && a.id !== 'bridge_02') { const off = y1 - a.anchor[1], ok = a.kind === 'walk' ? 14 : a.kind === 'stand' ? 28 : 45; if (Math.abs(off) > ok) warn.push(`${name} lowest pixel is ${Math.abs(off)} px ${off > 0 ? 'below' : 'above'} the anchor line`); }
    });
    // parts that the game colours: bring the lit areas up to nearly white, so a skin tone or dye keeps its brightness
    if (a.kind === 'parts') for (const tint of new Set(a.cells.map(q => q.tint).filter(Boolean))) {
      const own = a.cells.map((q, i) => q.tint === tint ? boxes[i] : null).filter(Boolean), H2 = new Uint32Array(256); let n2 = 0; const each = f => { for (const [X, Y, w, h] of own) for (let y = Y; y < Y + h; y++) for (let x = X; x < X + w; x++) { const i = (y * W + x) * 4; if (d[i + 3] > 200) f(i); } };
      each(i => { H2[d[i + 1]]++; n2++; }); let top = 255, sum = 0; while (top > 1 && (sum += H2[top]) < n2 * .12) top--; const gain = Math.min(1.6, Math.max(1, 246 / top)); if (gain > 1.01) each(i => { for (let j = 0; j < 3; j++) d[i + j] = Math.min(255, d[i + j] * gain); });
    }
    g.putImageData(D, 0, 0);
    if (a.kind === 'parts') a.cells.forEach((q, i) => { const T = trim[q.name], [X, Y, w, h] = boxes[i]; if (!T) return; g.save(); g.beginPath(); g.rect(X, Y, w, h); g.clip(); g.translate(X, Y); g.globalCompositeOperation = 'destination-out';
      for (const poly of T.cut || []) { g.beginPath(); poly.forEach((p, n) => n ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.lineJoin = 'round'; g.fill(); } if (T.fade) { const f = g.createLinearGradient(0, T.fade[0], 0, T.fade[1]); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, '#000'); g.fillStyle = f; g.fillRect(0, T.fade[0], w, h); } g.restore(); });
  }
  const o = document.createElement('canvas'); o.width = W * k; o.height = H * k; const q = o.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, o.width, o.height); return { url: o.toDataURL('image/webp', .92), warn };
}
if (globalThis.process.argv[1] === fileURLToPath(import.meta.url)) { for (const [id, s] of await importArt()) console.log(id.padEnd(20), s); console.log('Now run: npm run build'); }
