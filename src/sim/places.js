// Doors, rooms, beds and opening hours.
import { readClock } from '../core/clock.js';
import { dist } from '../core/math.js';
import { BUILDINGS, FURNITURE } from '../data/village.js';
import { outdoors } from '../world/hamlet.js';
import { finishOrder } from './movement.js';

export const hourOf = w => readClock(w.clock.tick).t * 24;
/** Through a door. The body keeps its identity; only its position changes, and leaving always leads to the same building's own doorstep. */
export function cross(w, a, h, into) {
  finishOrder(w, a); a.pose = null; a.moving = false; a.step = 0; if (a.riding) a.riding = null;
  if (!into && h.prev) { Object.assign(a, { x: h.prev.ox + h.prev.kind.gate, y: h.prev.oy + .9, dir: 'SW' }); return; }   // back up through the dungeon
  if (into) Object.assign(a, { x: h.ox + h.kind.door, y: h.oy + h.kind.room[1] - .9, dir: 'NE' }); else Object.assign(a, { x: h.door[0], y: h.door[1], dir: 'SW' });
}
/** Standing on the threshold of a room, going out? */
export const onSill = (h, a) => a.y - h.oy > h.kind.room[1] - .34 && Math.abs(a.x - h.ox - h.kind.door) < .55;
/** A named spot as { x, y, dir, act, sx, sy }: where to stand, and where the body is shown while it sits, works or sleeps. */
export function spotOf(land, h, name) {
  if (!h) { const [x, y, dir] = outdoors(land.world.seed, name); return { x, y, dir }; }
  if (name.startsWith('bed')) { const [, x, y] = bedsOf(h)[+name.slice(3)], f = FURNITURE.bed, X = h.ox + x + f.w / 2; return { x: X, y: h.oy + y + f.d + .4, dir: 'SW', act: 'sleep', sx: X, sy: h.oy + y + .98 }; }
  const s = h.kind.spots[name]; return { x: h.ox + s.at[0], y: h.oy + s.at[1], dir: s.dir, act: s.act };
}
export const bedsOf = h => h.kind.furniture.filter(f => f[0] === 'bed');
export const take = (a, s, more) => { a.dir = s.dir; a.pose = s.act ? { act: s.act, x: s.sx ?? s.x, y: s.sy ?? s.y, ...more } : null; };
/** '' if this person may walk in now, otherwise the reason. */
export function shut(w, h, person) {
  const p = w.people[person], t = hourOf(w), [from, to] = h.kind.hours; if (h.place.site) return 'site'; if (ruled(w, h) === person) return ''; if (h.place.wreck) return 'wrecked'; if (w.breakout && !h.place.town && ['shop', 'smith'].includes(h.place.kind)) return 'barred'; if (p.home === h.id || p.lodge?.place === h.id && p.lodge.until > w.clock.tick) return ''; return t >= from && t < to || h.place.kind === 'guild' && p.guild?.title ? '' : 'shut';
}
/** Which bed this person may use here: their own, or a rented one. */
export function bedFor(w, h, person) { const p = w.people[person]; if (ruled(w, h) === person && w.land[h.place.town].seat === h.id) return 0; return p.home === h.id ? p.bed : p.lodge?.place === h.id && p.lodge.until > w.clock.tick ? p.lodge.bed : -1; }
/** Whose land does this building stand on? */
export const ruled = (w, h) => h.place.town ? w.land[h.place.town].owner : null;
export const actorOf = (w, person) => w.actors[w.people[person]?.actor];
export const near = (a, b, r) => a && b && dist(a.x, a.y, b.x, b.y) <= r;
/** The keeper, if awake and at hand. Rooms are far apart, so distance alone tells who shares one. */
export function serving(w, h) { const k = h.place.keeper && actorOf(w, h.place.keeper); return k && k.pose?.act !== 'sleep' && k.x >= h.ox && k.x < h.ox + h.kind.room[0] && Math.abs(k.y - h.oy) < 20 ? k : null; }
export const kindOf = place => BUILDINGS[place.kind];
