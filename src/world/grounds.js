// Ground that is spoken for from the start: the village of Embun and the plots with a deed. A pure function of the seed.
import { dist } from '../core/math.js';
import { hash } from '../core/rng.js';
import { CLAIM, DEEDS, EMBUN } from '../data/town.js';
import { laneDistance, shore, spawnPoint } from './gen.js';
import { hamletOf } from './hamlet.js';
import { dungeonsOf } from './dungeons.js';
import { lairsNear } from './lairs.js';

export const AROUND = Array.from({ length: 12 }, (_, i) => [[1, 0], [.87, .5], [.5, .87], [0, 1], [-.5, .87], [-.87, .5], [-1, 0], [-.87, -.5], [-.5, -.87], [0, -1], [.5, -.87], [.87, -.5]][i]);
const dry = (seed, x, y, r) => shore(seed, x, y) > 1.5 && AROUND.every(([u, v]) => shore(seed, x + u * r, y + v * r) > 1.2 && shore(seed, x + u * r / 2, y + v * r / 2) > 1.2);
let last = null;
/** Ground that is known from the start: the village of Embun and three plots with a deed. A pure function of the seed. */
export function grounds(seed) {
  if (last?.seed === seed) return last; const h = hamletOf(seed), s = spawnPoint(seed), taken = [], find = (far, salt, river) => {
    for (let t = 0; t < 4500; t++) { const loose = t > 2200 ? 1 : 0; const u = hash(seed, salt, t, 801) * 2 - 1, v = hash(seed, salt, t, 802) * 2 - 1, l = Math.sqrt(u * u + v * v); if (l < .2 || l > 1) continue; const d = far + t % 2200 * .05, x = Math.round(h.cx + u / l * d) + .5, y = Math.round(h.cy + v / l * d);
      if (dist(x, y, h.cx, h.cy) < 42 || dist(x, y, s.x, s.y) < 34 || !dry(seed, x, y, 10 - loose * 3) || laneDistance(seed, x, y) < 5 - loose * 2 || taken.some(q => dist(x, y, q.x, q.y) < CLAIM * 2 + 2) || dungeonsOf(seed).some(D => dist(x, y, D.x, D.y) < CLAIM + 3) || !Array.from({ length: 72 }, (_, i) => [x - 4 + i % 9, y - 7 + (i / 9 | 0) * 1.1]).every(p => laneDistance(seed, ...p) >= 1.3 && shore(seed, ...p) >= .8) || !loose && lairsNear(seed, x, y, 12).length) continue;
      if (river && !loose && shore(seed, x, y) > 16) continue; const q = { x, y }; taken.push(q); return q; } const q = { x: Math.round(h.cx + far + salt * 40) + .5, y: 24 }; taken.push(q); return q; };
  const embun = { ...EMBUN, ...find(EMBUN.far, 1, true) }; return last = { seed, embun, deeds: DEEDS.map((D, i) => ({ ...D, ...find(D.far, 2 + i, i === 0) })) };
}
