import { DT } from '../core/clock.js';
import { dist } from '../core/math.js';
import { pace } from './person.js';
import { cross, onSill } from './places.js';
import { getUp } from './village.js';
import { slowed } from './battle.js';
import { DELVE } from './dungeon.js';
import { PETS } from '../data/craft.js';
import { follows } from './bond.js';
import { ROAD } from '../data/town.js';

export const WALK = 2.6;          // tiles per second
// cos and sin of 0, 25, 50 and 75 degrees, written out so every browser agrees
const TURN = [[1, 0], [.90630779, .42261826], [.90630779, -.42261826], [.64278761, .76604444], [.64278761, -.76604444], [.25881905, .96592583], [.25881905, -.96592583]];

/** Which of the four painted facings suits a move. SE and SW face the viewer. */
export function facing(dx, dy, old) {
  const right = dx - dy, down = dx + dy;
  if (right * right + down * down < 1e-9) return old;
  const r = Math.abs(right) < 1e-3 ? old.endsWith('E') : right > 0, s = Math.abs(down) < 1e-3 ? old.startsWith('S') : down > 0;
  return (s ? 'S' : 'N') + (r ? 'E' : 'W');
}

/** Moves a body, sliding along whatever is in the way. Returns the distance covered. */
export function moveBody(land, a, dx, dy) {
  const len = Math.sqrt(dx * dx + dy * dy); if (len < 1e-9) return 0;
  for (const [c, s] of TURN) {
    const mx = (dx * c - dy * s) * c, my = (dx * s + dy * c) * c;   // slower the harder it has to turn
    if (land.free(a.x + mx, a.y + my)) { a.x += mx; a.y += my; a.dir = facing(dx, dy, a.dir); return len * c; }
  }
  a.dir = facing(dx, dy, a.dir); return 0;
}

export function finishOrder(w, a) { if (a.order) { delete w.orders[a.order]; a.order = null; } }

export function movement(w, sim) {
  for (const id in w.actors) {
    const a = w.actors[id], s = sim.steer[id]; let went = 0; if (a.beast || a.move || id !== w.player.actor && follows(w, a.person) || a.pose?.act === 'down' || a.foe && (id === w.player.actor ? a.auto && !s && !a.order : true)) continue; if (!s && !a.order) { a.moving = false; a.step = 0; continue; }
    if (a.pose) getUp(w, a, sim);
    const v = WALK * DT * (sim.pace[a.person] ??= pace(w, a.person)) * slowed(w, a) * (a.riding ? PETS.speed : 1) * (sim.land.road(a.x, a.y) ? ROAD.pace : 1);
    if (s) { if (a.order) finishOrder(w, a); went = moveBody(sim.land, a, s.x * v, s.y * v); }
    else if (a.order) went = follow(w, sim, a, w.orders[a.order], v);
    const h = went && sim.land.inside(a.x, a.y); if (h?.cave && id === w.player.actor && h.kind.gate !== null && a.y - h.oy < .34 && Math.abs(a.x - h.ox - h.kind.gate) < .55) { if (DELVE.deeper(sim, { actor: id }).ok) continue; } if (h && onSill(h, a)) { const o = w.orders[a.order]; if (s || !o || o.goal !== undefined || o.i >= o.path.length - 1) { cross(w, a, h, false); continue; } }
    a.moving = went > .004; a.step = a.moving ? a.step + went : 0;
  }
}
function follow(w, sim, a, o, v) {
  if (o.kind !== 'move') return 0;
  let left = v, went = 0;
  while (left > 1e-6 && o.i < o.path.length) {
    const [tx, ty] = o.path[o.i], d = dist(a.x, a.y, tx, ty);
    if (d < .02) { o.i++; continue; }
    const m = Math.min(d, left), g = moveBody(sim.land, a, (tx - a.x) / d * m, (ty - a.y) / d * m); went += g; left -= m;
    if (g < m * .5 && ++o.stuck > 30) { finishOrder(w, a); return went; }
    if (g < m * .95) break;
  }
  if (o.i >= o.path.length) { finishOrder(w, a); const h = o.door && sim.land.house(o.door); if (h && dist(a.x, a.y, ...h.door) < .6) { cross(w, a, h, true); return 0; } }
  return went;
}
