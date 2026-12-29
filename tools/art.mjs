// npm run art: turns art/source/NN/*.png into game files.
// Checks each image against src/data/manifest.js, removes a flat #FF00FF key if
// there is no alpha, reports anything off, writes assets/art/*.webp and
// src/data/art-ready.js. Never writes to art/source.
import fs from 'node:fs/promises'; import path from 'node:path'; import { crc32 } from 'node:zlib'; import { fileURLToPath } from 'node:url'; import { chromium } from './pw.mjs'; import { ROOT } from './serve.mjs'; import { ART } from '../src/data/manifest.js';
const KEEP = { texture: 1, sheet: .5, sprite: .75, picture: 1 };   // runtime size compared with the source

/* A browser shows a damaged PNG as far as it can read it, so half a picture would slip through. */
export function broken(b) {
  for (let p = 8; p + 12 <= b.length;) { const n = b.readUInt32BE(p), end = p + 12 + n; if (end > b.length || crc32(b.subarray(p + 4, end - 4)) !== b.readUInt32BE(end - 4)) return true; if (b.toString('latin1', p + 4, p + 8) === 'IEND') return false; p = end; }
  return true;
}

export async function importArt({ src = path.join(ROOT, 'art/source'), out = path.join(ROOT, 'assets/art'), ready = path.join(ROOT, 'src/data/art-ready.js') } = {}) {
  const files = {}; for (const d of (await fs.readdir(src).catch(() => [])).sort()) for (const f of await fs.readdir(path.join(src, d)).catch(() => [])) if (f.endsWith('.png')) files[f.slice(0, -4)] = path.join(src, d, f);
  const b = await chromium.launch(), p = await b.newPage(), report = [], done = {}; await fs.mkdir(out, { recursive: true });
  for (const a of ART) {
    if (!files[a.id]) { report.push([a.id, 'missing']); continue; } if (a.kind === 'reference') { report.push([a.id, 'reference only']); continue; }
    const png = await fs.readFile(files[a.id]); if (broken(png)) { report.push([a.id, 'REJECTED: the file is damaged, upload it again']); continue; }
    const r = await p.evaluate(process, { a, k: KEEP[a.kind], src: 'data:image/png;base64,' + png.toString('base64') });
    if (r.stop) { report.push([a.id, 'REJECTED: ' + r.stop]); continue; }
    await fs.writeFile(path.join(out, a.id + '.webp'), Buffer.from(r.url.split(',')[1], 'base64')); done[a.id] = { k: KEEP[a.kind] }; 
    report.push([a.id, r.warn.length ? 'imported, CHECK: ' + r.warn.join('; ') : 'imported']);
  }
  await b.close(); for (const f of await fs.readdir(out)) if (/\.(webp|png)$/.test(f) && !done[f.replace(/\..*/, '')]) await fs.rm(path.join(out, f));
  for (const id in files) if (id !== 'app_icon' && !ART.some(a => a.id === id)) report.push([id, 'IGNORED: not in the manifest']);
  await fs.writeFile(ready, `// Written by tools/art.mjs. Lists the art that has been imported; the rest uses placeholders.\nexport const READY = ${JSON.stringify(done)};\n`); return report;
}
/* runs in the page */
async function process({ a, k, src }) {
  const im = new Image(); im.src = src; await im.decode(); const [W, H] = a.size, warn = []; let stop = '';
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
    // some paintings come with a pale, nearly solid mist behind them: below haze[0] nothing is kept, above haze[1] everything
    if (a.pale && A(2, 2) < 250) {   // mist as dense as the painting itself: follow it in from the edges of each cell, stopping at the outline
      const n = a.cell, low = i => Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]), gone = new Uint8Array(W * H), todo = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x % n < 3 || y % n < 3 || x % n > n - 4 || y % n > n - 4) { gone[y * W + x] = 1; todo.push(y * W + x); }
      while (todo.length) { const i = todo.pop(), x = i % W, y = i / W | 0; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + u, Y = y + v, j = Y * W + X; if (X < 0 || Y < 0 || X >= W || Y >= H || gone[j] || low(j) < a.pale) continue; gone[j] = 1; todo.push(j); } }
      for (let i = 0; i < W * H; i++) if (gone[i]) d[i * 4 + 3] = 0; for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) { const i = y * W + x; if (gone[i] || !(gone[i - 1] || gone[i + 1] || gone[i - W] || gone[i + W] || gone[i - 2] || gone[i + 2] || gone[i - 2 * W] || gone[i + 2 * W])) continue; d[i * 4 + 3] *= Math.max(0, Math.min(1, (a.pale + 6 - low(i)) / 70)); }
    }
    if (a.haze) { const [lo, hi] = a.haze; for (let i = 3; i < d.length; i += 4) d[i] = Math.max(0, Math.min(1, (d[i] - lo) / (hi - lo))) * 255; const n = a.cell; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x % n < 4 || y % n < 4 || x % n > n - 5 || y % n > n - 5) d[(y * W + x) * 4 + 3] = 0; }
    for (let i = 3; i < d.length; i += 4) if (d[i] < 8) d[i] = 0;   // dust that nobody can see
    const n = a.cell || 0, boxes = []; if (n) for (let y = 0; y < H; y += n) for (let x = 0; x < W; x += n) boxes.push([x, y, n, n]); else boxes.push([0, 0, W, H]);
    boxes.forEach(([X, Y, w, h], i) => {
      let x0 = w, x1 = -1, y0 = h, y1 = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (A(X + x, Y + y) > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      const name = n ? `cell ${i + 1}` : 'image'; if (a.house && x0 < 3 && x1 > w - 4) { stop = 'it fills the whole width, so it is not a free-standing building'; return; } if (x1 < 0) { warn.push(name + ' is empty'); return; } const m = n ? 24 : 20; if (x0 < m || y0 < m || x1 > w - m || y1 > h - m) warn.push(name + ' is too close to its edge');
      if (!['bridge', 'bridge_02', 'heraldry'].includes(a.id)) { const off = Math.round(y1 - (a.cells?.[i]?.y ? a.cells[i].y + 114 : a.anchor[1]) - (a.house ? (a.footprint[0] + a.footprint[1]) * 16 / a.scale : 0)), ok = 45; if (!a.id.startsWith('interiors_') && Math.abs(off) > ok) warn.push(`${name} lowest pixel is ${Math.abs(off)} px ${off > 0 ? 'below' : 'above'} the anchor line`); }
    });
    if (stop) return { stop }; g.putImageData(D, 0, 0);
  }
  const o = document.createElement('canvas'); o.width = W * k; o.height = H * k; const q = o.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, o.width, o.height); return { url: o.toDataURL('image/webp', .92), warn };
}
if (globalThis.process.argv[1] === fileURLToPath(import.meta.url)) { for (const [id, s] of await importArt()) console.log(id.padEnd(20), s); console.log('Now run: npm run build'); }
