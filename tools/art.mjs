// npm run art: turns art/source/NN/*.png into game files.
// Checks each image against src/data/manifest.js, removes a flat #FF00FF key if
// there is no alpha, reports anything off, writes assets/art/*.webp and
// src/data/art-ready.js. Never writes to art/source.
import fs from 'node:fs/promises'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { chromium } from './pw.mjs'; import { ROOT } from './serve.mjs'; import { ART } from '../src/data/manifest.js'; import { TRIM } from '../src/data/parts.js'; import { pose } from '../src/data/rig.js';
const KEEP = { texture: 1, sheet: .5, sprite: .75, walk: 1, stand: .75, parts: 1, picture: 1 };   // runtime size compared with the source

export async function importArt({ src = path.join(ROOT, 'art/source'), out = path.join(ROOT, 'assets/art'), ready = path.join(ROOT, 'src/data/art-ready.js') } = {}) {
  const files = {}; for (const d of (await fs.readdir(src).catch(() => [])).sort()) for (const f of await fs.readdir(path.join(src, d)).catch(() => [])) if (f.endsWith('.png')) files[f.slice(0, -4)] = path.join(src, d, f);
  const b = await chromium.launch(), p = await b.newPage(), report = [], done = {}; await fs.mkdir(out, { recursive: true });
  for (const a of ART) {
    if (!files[a.id]) { report.push([a.id, 'missing']); continue; } if (a.kind === 'reference' || a.spare) { report.push([a.id, 'reference only']); continue; }
    const r = await p.evaluate(process, { a, rig: a.kind === 'walk' || a.kind === 'stand' ? a.rows.flatMap(d => (a.kind === 'walk' ? [0, 1, 2, 3] : ['stand']).map(f => { const p = pose(d, f); return [p.right.hand, p.left.hand]; })) : null, trim: TRIM, k: KEEP[a.kind], src: 'data:image/png;base64,' + (await fs.readFile(files[a.id])).toString('base64') });
    if (r.stop) { report.push([a.id, 'REJECTED: ' + r.stop]); continue; }
    await fs.writeFile(path.join(out, a.id + '.webp'), Buffer.from(r.url.split(',')[1], 'base64')); done[a.id] = { k: KEEP[a.kind] }; 
    if (r.labels) { await fs.writeFile(path.join(out, a.id + '.labels.png'), Buffer.from(r.labels.split(',')[1], 'base64')); done[a.id].bodies = r.bodies; }
    report.push([a.id, r.warn.length ? 'imported, CHECK: ' + r.warn.join('; ') : 'imported']);
  }
  await b.close(); for (const f of await fs.readdir(out)) if (/\.(webp|labels\.png)$/.test(f) && !done[f.replace(/\..*/, '')]) await fs.rm(path.join(out, f));
  for (const id in files) if (id !== 'app_icon' && !ART.some(a => a.id === id)) report.push([id, 'IGNORED: not in the manifest']);
  await fs.writeFile(ready, `// Written by tools/art.mjs. Lists the art that has been imported; the rest uses placeholders.\nexport const READY = ${JSON.stringify(done)};\n`); return report;
}
/* runs in the page */
async function process({ a, rig, trim, k, src }) {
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
  // Whole painted people: note which pixels are skin, tunic, vest and so on, so the game can recolour them,
  // and where the neck and hands are, so heads, cloaks and weapons can be added.
  let labels, bodies; if (rig) {
    const n = a.cell, u = n / 256, L = new Uint8Array(W * H), G = g.getImageData(0, 0, W, H).data; bodies = [];
    for (let c = 0; c < rig.length; c++) {
      const cx = c % (W / n) * n, cy = Math.floor(c / (W / n)) * n, at = (x, y) => (cy + y) * W + cx + x, soft = (x, y) => { let r = 0, gg = 0, b = 0, w = 0, q = Math.round(2 * u); for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) { if (x + i < 0 || y + j < 0 || x + i >= n || y + j >= n) continue; const p = at(x + i, y + j) * 4; if (G[p + 3] < 100) continue; r += G[p]; gg += G[p + 1]; b += G[p + 2]; w++; } return w ? [r / w, gg / w, b / w] : [0, 0, 0]; };
      let sx = 0, sy = 0, sn = 0, top = 0; for (let y = 0; y < n && !top; y++) for (let x = 0; x < n; x++) if (G[at(x, y) * 4 + 3] > 100) { top = y / u; break; } const low = top + 107;   // hem of the tunic
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const p = at(x, y), [r, gg, b, al] = [0, 1, 2, 3].map(j => G[p * 4 + j]); if (al < 60) continue; const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), d = mx - mn || 1, s = d / (mx || 1), v = mx / 255, h = ((mx === r ? ((gg - b) / d) % 6 : mx === gg ? (b - r) / d + 2 : (r - gg) / d + 4) * 60 + 360) % 360, Y = y / u; let l;
        if ((h < 17 || h > 345) && s > .48 && v > .3 && Y > 58 && Y < 112) { l = 1; if (v > .45) { sx += x; sy += y; sn++; } }
        else if (h > 12 && h < 40 && s > .33 && s < .52 && v > .87 && Y < 172) l = 2; else if (s <= .33 && v > .55 && Y > 95 && Y < 150) l = 3; else if (Y > 160 && s < .34 && v > .55) l = 6;
        else { const [R, , B] = soft(x, y); l = Y > 184 ? (R - B > 22 ? 7 : R - B > 9 && v > .3 ? 6 : 5) : Y > 68 && Y < low ? (R - B < 15 ? 4 : 8) : R - B > 24 && Y < 172 ? 8 : 5; } L[p] = l;
      }
      sx /= sn || 1; sy /= sn || 1; const seen = new Uint8Array(n * n), stack = []; for (let y = 0; y < sy && !stack.length; y++) for (let x = 0; x < n; x++) if (G[at(x, y) * 4 + 3] > 60) { stack.push([x, y]); break; }
      while (stack.length) { const [x, y] = stack.pop(); if (x < 0 || y < 0 || x >= n || y > sy - 3 * u || y > sy - 15 * u && Math.abs(x - sx) > 13 * u || seen[y * n + x] || G[at(x, y) * 4 + 3] < 8 || L[at(x, y)] === 1) continue; seen[y * n + x] = 1; const p = at(x, y); L[p] = L[p] === 2 ? 10 : 9; stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
      for (let y = 0; y < sy - 14 * u; y++) for (let x = 0; x < n; x++) { const p = at(x, y); if (L[p] !== 10) L[p] = 9; }
      // shaded skin next to lit skin is skin too
      for (let pass = 0; pass < Math.round(5 * u); pass++) { const add = []; for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) { const p = at(x, y), t = L[p]; if (t !== 3 && t !== 8 && t !== 5 || !(L[p - 1] === 2 || L[p + 1] === 2 || L[p - W] === 2 || L[p + W] === 2)) continue; const [r, gg, b] = [0, 1, 2].map(j => G[p * 4 + j]), mx = Math.max(r, gg, b), s = (mx - Math.min(r, gg, b)) / (mx || 1), h = ((gg - b) / (r - Math.min(gg, b) || 1)) * 60; if (r === mx && h > 9 && h < 38 && s > .34 && s < .55 && mx > 160) add.push(p); } for (const p of add) L[p] = 2; }
      const spots = new Uint8Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (L[at(x, y)] === 2 && !spots[y * n + x]) { const q = [[x, y]], all = []; spots[y * n + x] = 1; while (q.length) { const [i, j] = q.pop(); all.push(at(i, j)); for (const [a1, b1] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = i + a1, Y2 = j + b1; if (X >= 0 && Y2 >= 0 && X < n && Y2 < n && !spots[Y2 * n + X] && L[at(X, Y2)] === 2) { spots[Y2 * n + X] = 1; q.push([X, Y2]); } } } if (all.length < 9 * u * u) for (const p of all) L[p] = 8; }
      const hand = ([hx, hy]) => { let X = 0, Yy = 0, m = 0; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (L[at(x, y)] === 2 && y / u > hy - 12 && Math.hypot(x / u - hx, y / u - hy) < 24) { X += x; Yy += y; m++; } return m > 12 * u * u ? [X / m / u, Yy / m / u] : [hx, hy]; };
      const small = v => v.map(q => Math.round(q * 10) / 10); bodies.push({ neck: small([sx / u, sy / u]), right: small(hand(rig[c][0])), left: small(hand(rig[c][1])) });
    }
    const m = document.createElement('canvas'); m.width = W * k; m.height = H * k; const M = m.getContext('2d'), I = M.createImageData(m.width, m.height); for (let y = 0; y < m.height; y++) for (let x = 0; x < m.width; x++) { const i = (y * m.width + x) * 4, l = L[Math.floor(y / k) * W + Math.floor(x / k)]; I.data[i] = I.data[i + 1] = I.data[i + 2] = l * 20; I.data[i + 3] = 255; } M.putImageData(I, 0, 0); labels = m.toDataURL('image/png');
  }
  const o = document.createElement('canvas'); o.width = W * k; o.height = H * k; const q = o.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, o.width, o.height); return { url: o.toDataURL('image/webp', .92), warn, labels, bodies };
}
if (globalThis.process.argv[1] === fileURLToPath(import.meta.url)) { for (const [id, s] of await importArt()) console.log(id.padEnd(20), s); console.log('Now run: npm run build'); }
