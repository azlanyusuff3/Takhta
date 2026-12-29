// Ground is painted once into square screen-space tiles, then only copied.
import { isoX, isoY, tileBounds } from './iso.js';
import { PROPS, bandsIn, bridgeAt, laneX, streamAt } from '../world/gen.js';
import { hamletOf } from '../world/hamlet.js';
import { noise2 } from '../core/rng.js';
import { sprite, texture } from './assets.js';

const PX = 512, LODS = [.25, .5, 1, 1.5, 2, 3];
export class Ground {
  constructor(land) { this.land = land; this.map = new Map(); this.baked = 0; }
  clear() { this.map.clear(); }
  /** Copies visible tiles into g, which is already in logical pixels. Returns true if some are still to be painted. */
  draw(g, view, px, budget = 2) {
    if (this.paved !== this.land.paved) { this.paved = this.land.paved; this.map.clear(); }
    const s = LODS.find(l => l >= px * .8) || 3, size = PX / s, m = 150 / px * Math.min(2, px), [x0, y0, x1, y1] = [view[0] - m, view[1] - m, view[2] + m, view[3] + m];   // a margin, so ground is ready before it scrolls in
    let left = false, seen = 0;
    const todo = [], mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    for (let j = Math.floor(y0 / size); j * size < y1; j++) for (let i = Math.floor(x0 / size); i * size < x1; i++) { todo.push([i, j, Math.abs((i + .5) * size - mx) + Math.abs((j + .5) * size - my)]); seen++; }
    todo.sort((a, b) => a[2] - b[2]); const over = .6 / px;   // hides hairlines between copies
    if (budget < 99) budget = todo.filter(([i, j]) => !this.map.has(`${s}/${i}/${j}`)).length > 4 ? 2 : 1;   // one at a time while walking
    for (const [i, j] of todo) {
      const k = `${s}/${i}/${j}`; let c = this.map.get(k);
      if (!c && budget-- > 0) { c = this.bake(i * size, j * size, size, s); this.baked++; } else if (c) this.map.delete(k);
      if (!c) { left = true; g.fillStyle = '#a9bd5b'; g.fillRect(i * size, j * size, size + over, size + over); continue; }
      this.map.set(k, c); g.drawImage(c, i * size, j * size, size + over, size + over);
    }
    const keep = Math.max(24, Math.ceil(seen * 1.8)); while (this.map.size > keep) this.map.delete(this.map.keys().next().value);
    return left;
  }
  bake(X, Y, size, s) {
    const c = document.createElement('canvas'); c.width = c.height = PX; const g = c.getContext('2d', { alpha: false }), seed = this.land.world.seed;
    g.scale(s, s); g.translate(-X, -Y); g.lineJoin = 'round';
    const paint = (id, flat) => { const t = texture(id); if (!t) return flat; const p = g.createPattern(t.image, 'repeat'); p.setTransform(new DOMMatrix().scale(t.scale)); return p; };
    g.fillStyle = paint('meadow', '#a9bd5b'); g.fillRect(X, Y, size, size);
    const [x0, y0, x1, y1] = tileBounds(X, Y, X + size, Y + size);
    // broad, soft planes of light and shade
    for (let ty = Math.floor(y0 / 3) * 3 - 3; ty < y1 + 3; ty += 3) for (let tx = Math.floor(x0 / 3) * 3 - 3; tx < x1 + 3; tx += 3) {
      const n = noise2(seed, tx / 9, ty / 9, 21), v = noise2(seed, tx / 11, ty / 11, 5), a = v > .55 ? .13 : n > .62 ? .08 : 0, b = n < .36 && !a ? .16 : 0;
      if (a || b) { g.fillStyle = a ? `rgba(70,95,50,${a})` : `rgba(226,222,130,${b})`; g.save(); g.translate(isoX(tx, ty), isoY(tx, ty)); g.scale(1, .5); const f = g.createRadialGradient(0, 0, 60, 0, 0, 290), c = g.fillStyle; f.addColorStop(0, c); f.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); g.fillStyle = f; g.fillRect(-290, -290, 580, 580); g.restore(); }
    }
    // lanes, then banks and water over them
    const ribbon = (pts, half) => { g.beginPath(); pts.forEach(([x, y, dx, dy], i) => g[i ? 'lineTo' : 'moveTo'](isoX(x + dx * half, y + dy * half), isoY(x + dx * half, y + dy * half))); for (let i = pts.length; i--;) { const [x, y, dx, dy] = pts[i]; g.lineTo(isoX(x - dx * half, y - dy * half), isoY(x - dx * half, y - dy * half)); } g.closePath(); };
    const bands = bandsIn(y0, y1);
    for (const k of [bands[0] - 1, ...bands]) for (let j = Math.floor((x0 - 2) / 40); j <= Math.floor((x1 + 2) / 40); j++) {
      const a = bridgeAt(seed, k, j).y, b = bridgeAt(seed, k + 1, j).y, pts = [];
      for (let y = Math.max(a, Math.floor(y0) - 3); y <= Math.min(b, y1 + 3); y += .5) pts.push([laneX(seed, k, j, y), y, 1, 0]);
      if (pts.length < 2) continue; ribbon(pts, .92); g.fillStyle = 'rgba(168,140,82,.42)'; g.fill(); ribbon(pts, .72); g.fillStyle = paint('meadow_02', '#d9bd8b'); g.fill();
    }
    { const t = hamletOf(seed); if (this.land.houses.length && x1 > t.x0 && x0 < t.x1 && y1 > t.y0 && y0 < t.y1) for (const [w, col] of [[.92, 'rgba(168,140,82,.42)'], [.74, paint('meadow_02', '#d9bd8b')]]) for (const p of t.paths) { ribbon([[p.x0 - .3, p.y, 0, 1], [p.x1 + .3, p.y, 0, 1]], w * .85); g.fillStyle = col; g.fill(); } }
    // roads people have laid: every tile meets its neighbours
    for (const L of Object.values(this.land.world.land)) { const here = Object.keys(L.roads).map(k => k.split(',').map(Number)).filter(([x, y]) => x > x0 - 2 && x < x1 + 1 && y > y0 - 2 && y < y1 + 1); if (!here.length) continue; const has = (x, y) => L.roads[x + ',' + y];
      for (const [m, col] of [[.02, 'rgba(120,96,58,.6)'], [.1, paint('road', '#cbb894')]]) { g.fillStyle = col; for (const [x, y] of here) { const a = x + (has(x - 1, y) ? -.01 : m), b = x + 1 - (has(x + 1, y) ? -.01 : m), c = y + (has(x, y - 1) ? -.01 : m), d = y + 1 - (has(x, y + 1) ? -.01 : m); g.beginPath(); for (const [u, v] of [[a, c], [b, c], [b, d], [a, d]]) g.lineTo(isoX(u, v), isoY(u, v)); g.closePath(); g.fill(); } }
      if (!texture('road')) { g.strokeStyle = 'rgba(110,88,56,.4)'; g.lineWidth = 1.6; for (const [x, y] of here) for (const [u, v] of [[.3, .3], [.7, .55], [.35, .75]]) { g.beginPath(); g.ellipse(isoX(x + u, y + v), isoY(x + u, y + v), 13, 6.5, 0, 0, 7); g.stroke(); } } }
    for (const k of bands) {
      const pts = []; for (let x = Math.floor(x0) - 2; x <= x1 + 2; x += .1) { const r = streamAt(seed, k, x); pts.push([x, r.y, 0, 1, r.h]); }
      const strip = more => { g.beginPath(); pts.forEach(([x, y, , , h], i) => g[i ? 'lineTo' : 'moveTo'](isoX(x, y - h - more), isoY(x, y - h - more))); for (let i = pts.length; i--;) { const [x, y, , , h] = pts[i]; g.lineTo(isoX(x, y + h + more), isoY(x, y + h + more)); } g.closePath(); };
      for (const [w, a] of [[.42, .1], [.34, .14], [.26, .2]]) { strip(w); g.fillStyle = `rgba(92,84,38,${a})`; g.fill(); }
      strip(.13); g.fillStyle = paint('meadow_02', '#9a7a52'); g.fill(); g.fillStyle = 'rgba(84,54,30,.34)'; g.fill();
      strip(0); g.fillStyle = paint('river_bank', '#4fb0ad'); g.fill(); g.save(); g.clip();
      strip(0); for (const [w, c] of [[26, 'rgba(18,84,92,.16)'], [13, 'rgba(18,84,92,.2)'], [5, 'rgba(220,245,236,.42)']]) { g.lineWidth = w; g.strokeStyle = c; g.stroke(); }
      g.restore();
    }
    for (const p of this.land.props(x0 - 1.5, y0 - 1.5, x1 + 1.5, y1 + 1.5).sort((a, b) => a.x + a.y - b.x - b.y)) if (PROPS[p.kind]?.flat) {
      const q = sprite(p.kind, s), x = isoX(p.x, p.y), y = isoY(p.x, p.y); g.drawImage(q.image, q.sx, q.sy, q.sw, q.sh, x + q.x, y + q.y, q.w, q.h);
    }
    return c;
  }
}
