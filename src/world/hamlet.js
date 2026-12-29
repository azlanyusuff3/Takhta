// Where the first hamlet stands: a pure function of the seed, like the rest of the land.
// Buildings line the lane south of the first bridge, with their doors facing down-left (+y).
import { BUILDINGS, HAMLET } from '../data/village.js';
import { bridgeAt, laneX } from './gen.js';

const FRONT = [3, 10, 18]; let last = null;
export function hamletOf(seed) {
  if (last?.seed === seed) return last; const top = Math.max(10, Math.ceil(bridgeAt(seed, 0, 0).y1 + 5.5)),   // clear of the stream, however it bends
     lane = y => laneX(seed, 0, 0, y), plots = [], edge = {};
  for (const [key, kind, row, side] of HAMLET) {
    const [w, d] = BUILDINGS[kind].size, front = top + FRONT[row], e = row + ',' + side; let near = lane(front + 1.5); for (let y = front - 5; y <= front + 2; y += .5) near = side < 0 ? Math.min(near, lane(y)) : Math.max(near, lane(y));
    const from = edge[e] ?? (side < 0 ? Math.floor(near - 1.4) : Math.ceil(near + 1.4)), x = side < 0 ? from - w : from; edge[e] = side < 0 ? x - 2 : x + w + 2; plots.push({ key, kind, x, y: front - d, w, d });
  }
  const paths = FRONT.map((f, r) => { const y = top + f + .95, xs = plots.filter(p => p.y + p.d === top + f).map(p => p.x + p.w / 2); return { y, x0: Math.min(lane(y), ...xs), x1: Math.max(lane(y), ...xs) }; });
  return last = { seed, plots, paths, x0: Math.min(...plots.map(p => p.x)) - 2, x1: Math.max(...plots.map(p => p.x + p.w)) + 2, y0: top - 1, y1: top + FRONT[2] + 2.5, cx: lane(top + 9), cy: top + 9 };
}
/** What may grow here? 'none' on paths and under walls, 'low' in the rest of the hamlet, '' outside. */
export function hamletGround(seed, x, y) {
  const h = hamletOf(seed); if (x < h.x0 || x > h.x1 || y < h.y0 || y > h.y1) return '';
  if (h.paths.some(p => Math.abs(y - p.y) < 1.1 && x > p.x0 - 1 && x < p.x1 + 1) || h.plots.some(p => x > p.x - .7 && x < p.x + p.w + .7 && y > p.y - .7 && y < p.y + p.d + 1.4)) return 'none'; return 'low';
}
/** Places outside that people go to, as [x, y, dir]. */
export function outdoors(seed, spot) {
  const h = hamletOf(seed), b = bridgeAt(seed, 0, 0), at = k => h.plots.find(p => p.key === k), g = at('guild'), c = at('cottage_1'), f = at('cottage_3');
  return { front: [g.x + g.w / 2 + 1, g.y + g.d + .8, 'SW'], garden: [c.x + .7, c.y + c.d + 1, 'SW'], field: [f.x + f.w + 1.6, f.y + f.d - 1, 'SE'], pasture: [f.x + f.w + 4.5, f.y + f.d + 1.6, 'SW'], bank: [b.x + 3, b.y1 + 1.3, 'NE'], yard: [g.x + .7, g.y + g.d + 1, 'SE'], trail: [laneX(seed, 0, 0, h.y0 + .6), h.y0 + .6, 'NE'], lane: [laneX(seed, 0, 0, h.y0 + 12.5), h.y0 + 12.5, 'SW'] }[spot];
}
