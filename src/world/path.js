// A* over tile centres, then straightened. Bounded, so a tap can never hang the game.
import { dist } from '../core/math.js';

export function findPath(land, sx, sy, gx, gy, limit = 5000) {
  if (land.free(gx, gy, .24) && dist(sx, sy, gx, gy) < 40 && land.lineFree(sx, sy, gx, gy)) return [[gx, gy]];
  const tx = Math.floor(gx), ty = Math.floor(gy), x0 = Math.floor(sx), y0 = Math.floor(sy), key = (x, y) => x + ',' + y;
  const c = v => v + .5, open = [], seen = new Map(), freeC = new Map();
  const ok = (x, y) => { const k = key(x, y); let v = freeC.get(k); if (v === undefined) freeC.set(k, v = land.free(c(x), c(y), .24)); return v; };
  const H = (x, y) => { const a = Math.abs(x - tx), b = Math.abs(y - ty); return Math.max(a, b) + .4142 * Math.min(a, b); };
  const push = n => { let i = open.push(n) - 1; while (i) { const p = (i - 1) >> 1; if (less(open[p], open[i])) break;[open[p], open[i]] = [open[i], open[p]]; i = p; } };
  const pop = () => { const r = open[0], l = open.pop(); if (open.length) { open[0] = l; let i = 0; for (; ;) { let m = i, a = 2 * i + 1; if (a < open.length && less(open[a], open[m])) m = a; if (a + 1 < open.length && less(open[a + 1], open[m])) m = a + 1; if (m === i) break;[open[m], open[i]] = [open[i], open[m]]; i = m; } } return r; };
  // a seat or a corner may be free while the middle of its tile is not: then any neighbour with a clear line will do
  const tight = !ok(tx, ty) && land.free(gx, gy, .22), there = (x, y) => tight ? Math.abs(x - tx) <= 1 && Math.abs(y - ty) <= 1 && land.lineFree(c(x), c(y), gx, gy, .22) : x === tx && y === ty;
  let n = 0, best = null, order = 0, done = false;
  const add = (x, y, g, from) => { const k = key(x, y), o = seen.get(k); if (o && o.g <= g) return; const h = H(x, y), node = { x, y, g, h, f: g + h, from, o: order++, dead: false }; if (o) o.dead = true; seen.set(k, node); push(node); if (!best || h < best.h || h === best.h && g < best.g) best = node; };
  // Start from any neighbouring tile centre that can be reached in a straight line.
  for (let y = y0 - 1; y <= y0 + 1; y++) for (let x = x0 - 1; x <= x0 + 1; x++) if (ok(x, y) && land.lineFree(sx, sy, c(x), c(y), .2)) add(x, y, dist(sx, sy, c(x), c(y)), null);
  while (open.length && n++ < limit) {
    const p = pop(); if (p.dead) continue; if (there(p.x, p.y)) { best = p; done = true; break; }
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue; const x = p.x + dx, y = p.y + dy; if (!ok(x, y)) continue;
      if (dx && dy && (!ok(p.x + dx, p.y) || !ok(p.x, p.y + dy))) continue;
      if (!land.free(c(p.x) + dx / 2, c(p.y) + dy / 2, .24)) continue;
      add(x, y, p.g + (dx && dy ? 1.4142 : 1), p);
    }
  }
  if (!best) return [];
  const pts = []; for (let p = best; p; p = p.from) pts.push([c(p.x), c(p.y)]); pts.reverse();
  const end = pts[pts.length - 1]; if (done && (tight || land.free(gx, gy, .24) && land.lineFree(...end, gx, gy))) pts.push([gx, gy]);
  const out = []; let from = [sx, sy], i = 0;
  while (i < pts.length) { let j = i; while (j + 1 < pts.length && j - i < 24 && land.lineFree(...from, ...pts[j + 1])) j++; out.push(pts[j]); from = pts[j]; i = j + 1; }
  return dist(sx, sy, ...out[out.length - 1]) < .05 ? [] : out;
}
const less = (a, b) => a.f < b.f || a.f === b.f && a.o <= b.o;
