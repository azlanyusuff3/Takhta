// Where the dungeons are and how their rooms lie: a pure function of the seed. Only what has been cleared and opened is saved.
import { dist } from '../core/math.js';
import { hash } from '../core/rng.js';
import { DUNGEONS } from '../data/dungeon.js';
import { laneDistance, shore, spawnPoint } from './gen.js';
import { hamletGround, hamletOf } from './hamlet.js';
import { firstLair } from './lairs.js';

let last = null;
/** { key, x, y (middle of the entrance), rooms: [{ room: [w, d], door, gate, furniture, chest }] } */
export function dungeonsOf(seed) {
  if (last?.seed === seed) return last.list; const h = hamletOf(seed), f = firstLair(seed), s = spawnPoint(seed), list = [];
  DUNGEONS.forEach((D, n) => { let at = null; for (let t = 0; t < 400 && !at; t++) { const u = hash(seed, n, t, 601) * 2 - 1, v = hash(seed, n, t, 602) * 2 - 1, l = Math.sqrt(u * u + v * v); if (l < .2 || l > 1) continue; const far = D.far + (t >> 3) * .8, x = Math.round(h.cx + u / l * far), y = Math.round(h.cy + v / l * far); if ([[0, 0], [2, 1.5], [-2, 1.5], [2, -1.5], [-2, -1.5], [0, 3]].some(([a, b]) => shore(seed, x + a, y + b) < 2.5 || laneDistance(seed, x + a, y + b) < 2 || hamletGround(seed, x + a, y + b)) || dist(x, y, f.x, f.y) < 15 || dist(x, y, s.x, s.y) < 24) continue; at = { x, y }; } if (at) list.push({ ...D, ...at, n, plan: Array.from({ length: D.rooms }, (_, i) => room(seed, n, i, D.rooms)) }); });
  last = { seed, list }; return list;
}
function room(seed, n, i, all) {
  const r = k => hash(seed, n * 16 + i, k, 611), end = i === all - 1, W = 9 + Math.floor(r(1) * 3) + (end ? 1 : 0), D = 7 + Math.floor(r(2) * 2) + (end ? 1 : 0), door = 2.5 + Math.floor(r(3) * (W - 4)), gate = end ? null : 2.5 + Math.floor(r(4) * (W - 4)), furniture = [];
  for (let t = 0; t < 14 && furniture.length < 3; t++) { const x = 2 + Math.floor(r(10 + t) * (W - 4)), y = 2 + Math.floor(r(30 + t) * (D - 4)); if (furniture.every(q => dist(x, y, q[1], q[2]) > 2.4)) furniture.push([r(50 + t) < .6 ? 'pillar' : 'crystal', x, y]); }
  const chest = end || i % 2 === 1; if (chest) furniture.push(['chest', gate !== null && gate < W / 2 ? W - 1.6 : .5, .3]); return { room: [W, D], door, gate, furniture, chest, end };
}
export const CAVE_SLOT = 1000;
