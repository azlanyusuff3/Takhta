// The day of a resident. Where someone should be follows from the clock alone, so nothing can be missed or done twice:
// near the player they walk there; far away they are simply put there.
import { DAY_TICKS } from '../core/clock.js';
import { dist } from '../core/math.js';
import { RESIDENT } from '../data/village.js';
import { findPath } from '../world/path.js';
import { hamletOf } from '../world/hamlet.js';
import { newId, playerActor } from '../world/world.js';
import { finishOrder } from './movement.js';
import { cross, spotOf } from './places.js';
import { errand } from './quests.js';
import { follows } from './bond.js';

const EVERY = 20, FAR = 60;
export function planOf(who, tick) { const h = tick % DAY_TICKS / DAY_TICKS * 24, l = RESIDENT[who].plan; let r = l[0]; for (const p of l) if (p[0] <= h) r = p; return r; }
export function routine(w, sim) {
  const k = w.clock.tick % EVERY, land = sim.land, me = playerActor(w), room = land.inside(me.x, me.y), at = room ? { x: room.x0, y: room.y0 } : me, town = hamletOf(w.seed), far = dist(at.x, at.y, town.cx, town.cy) > FAR;
  for (const id in w.people) {
    const p = w.people[id]; if (!p.who || +id.slice(1) % EVERY !== k || follows(w, id)) continue; const a = w.actors[p.actor]; if (a.foe || a.move || a.pose?.until !== undefined) continue; const job = errand(w, sim, p, a); if (job === true) { a.moving = false; continue; } const [, key, name] = job || planOf(p.who, w.clock.tick), h = key && land.houses.find(q => q.place.key === key), to = spotOf(land, h, name), goal = (key || '') + '/' + name; attend(w, land, a, h || null, to, goal, far); } }
/** Sends a body to where it should be: on foot near the player, at once far away. */
export function attend(w, land, a, h, to, goal, far) {
    const here = land.inside(a.x, a.y);
    if (far) { finishOrder(w, a); a.x = to.x; a.y = to.y; a.moving = false; pose(a, to); return; }
    const o = w.orders[a.order]; if (o) { if (o.goal === goal) return; finishOrder(w, a); }
    if (here === (h || null)) { if (dist(a.x, a.y, to.x, to.y) < .12) pose(a, to); else walk(w, land, a, to.x, to.y, goal) || Object.assign(a, { x: to.x, y: to.y }); }
    else if (here) walk(w, land, a, here.ox + here.kind.door, here.oy + here.kind.room[1] - .27, goal) || cross(w, a, here, false);
    else walk(w, land, a, ...h.door, goal, h.id) || cross(w, a, h, true);
}
const pose = (a, s) => { if (!s.act) a.pose = null; else if (a.pose?.act !== s.act) a.pose = { act: s.act, x: s.sx ?? s.x, y: s.sy ?? s.y }; a.dir = s.dir; };
/** False if there is no way, or nothing left to walk. */
function walk(w, land, a, x, y, goal, door) {
  const path = findPath(land, a.x, a.y, x, y); if (!path.length) return false; const id = newId(w, 'o'); a.pose = null;
  w.orders[id] = { id, kind: 'move', actor: a.id, by: a.person, path, i: 0, stuck: 0, goal }; if (door) w.orders[id].door = door; a.order = id; return true;
}
