// Where creatures live: a pure function of the seed. Only what has been beaten is saved.
import { dist } from '../core/math.js';
import { hash, noise2 } from '../core/rng.js';
import { bridgeAt, laneDistance, shore, spawnPoint } from './gen.js';
import { hamletGround, hamletOf } from './hamlet.js';

const CELL = 24;
/** The first field: a few weak slimes just over the first bridge, for everybody's first fight. */
export function firstLair(seed) {
  const b = bridgeAt(seed, 0, 0); let best = null, low = 9;
  for (let i = 0; i < 120; i++) { const x = b.x + (i % 2 ? 1 : -1) * (5 + (i >> 1) % 6 * 2.5), y = b.y0 - 13 - Math.floor(i / 12) * 2; if (shore(seed, x, y) < 3 || laneDistance(seed, x, y) < 3) continue; let n = 0; for (const [u, v] of OPEN) n = Math.max(n, noise2(seed, (x + u) / 11, (y + v) / 11, 5)); n += i * .0008; if (n < low) { low = n; best = { x, y }; } if (n < .42) break; }   // open grass, so everybody is easy to see
  return { key: 'first', x: best?.x ?? b.x - 6, y: best?.y ?? b.y0 - 14, kind: 'slime', n: 3, lv: 1 };
}
const OPEN = [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3], [3, 3]];
const GRAND = ['thornhorn', 'ironjaw'];   // big ones live alone or in pairs
/** About half of all dens belong to creatures that keep to one sort of land; '' leaves the den to the common three. */
function other(seed, i, j, x, y, far, wood) {
  const r = hash(seed, i, j, 304), k = hash(seed, i, j, 305); if (r > (far < 42 ? .4 : .58)) return ''; if (shore(seed, x, y) < 7) return 'bubbleback'; if (far < 42) return wood || k < .6 ? 'sporecap' : 'bubbleback';
  if (far > 125 && k > .68) return wood ? 'thornhorn' : 'ironjaw'; return wood ? ['mossfang', 'lantern_wisp', 'sporecap'][Math.floor(k / .68 * 3) % 3] : ['cloudray', 'ember_mite', 'bubbleback'][Math.floor(k / .68 * 3) % 3];
}
function inCell(seed, i, j) {
  if (hash(seed, i, j, 301) > .62) return null; const h = hamletOf(seed), f = firstLair(seed), s = spawnPoint(seed);
  for (let t = 0; t < 5; t++) {
    const x = (i + .15 + .7 * hash(seed, i, j, 310 + t)) * CELL, y = (j + .15 + .7 * hash(seed, i, j, 320 + t)) * CELL; if (shore(seed, x, y) < 3 || laneDistance(seed, x, y) < 2.6 || hamletGround(seed, x, y)) continue;
    const out = Math.max(h.x0 - x, x - h.x1, h.y0 - y, y - h.y1); if (out < 13 || dist(x, y, f.x, f.y) < 16 || dist(x, y, s.x, s.y) < 24) continue;   // quiet where new travellers begin
    const far = dist(x, y, h.cx, h.cy), wood = noise2(seed, x / 11, y / 11, 5) > .5, r = hash(seed, i, j, 302), kind = far < 42 ? 'slime' : wood ? (r < .6 ? 'wolf' : 'goblin') : r < .4 ? 'slime' : r < .8 ? 'goblin' : 'wolf';
    const kin = other(seed, i, j, x, y, far, wood) || kind;
    return { key: i + ',' + j, x, y, kind: kin, n: GRAND.includes(kin) ? 1 + Math.floor(hash(seed, i, j, 303) * 2) : ['slime', 'sporecap', 'bubbleback'].includes(kin) ? 2 + Math.floor(r * 3) : 2 + Math.floor(hash(seed, i, j, 303) * 2.4), lv: Math.min(30, 1 + Math.floor(Math.max(0, far - 30) / 32)) };
  } return null;
}
export function lairsNear(seed, x, y, R) {
  const out = [], f = firstLair(seed); if (dist(x, y, f.x, f.y) <= R) out.push(f);
  for (let j = Math.floor((y - R) / CELL); j <= Math.floor((y + R) / CELL); j++) for (let i = Math.floor((x - R) / CELL); i <= Math.floor((x + R) / CELL); i++) { const l = inCell(seed, i, j); if (l && dist(x, y, l.x, l.y) <= R) out.push(l); } return out;
}
