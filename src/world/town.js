// A settlement of one's own: where it can stand, what fits where, and what it holds. Used by commands, stewards and world making alike.
// No event handlers here, because world.js itself needs this file.
import { START_TICK, TPS } from '../core/clock.js';
import { dist } from '../core/math.js';
import { hash, roll } from '../core/rng.js';
import { BUILDINGS } from '../data/village.js';
import { ITEMS } from '../data/items.js';
import { ANCESTRIES, CLASSES, DEFAULT_LOOK, LOOK, TRAITS } from '../data/people.js';
import { CLAIM, DEEDS, EMBUN, JOBS, NAMES, ROAD, SEATS, SEAT_ROOM, STORE, WORKS } from '../data/town.js';
import { xpFor } from '../data/combat.js';
import { body, novice, rested } from '../sim/body.js';
import { schedule } from '../sim/events.js';
import { finishOrder } from '../sim/movement.js';
import { cross } from '../sim/places.js';
import { bandsIn, bridgeAt, laneDistance, shore, spawnPoint, streamAt } from './gen.js';
import { hamletOf } from './hamlet.js';
import { dungeonsOf } from './dungeons.js';
import { lairsNear } from './lairs.js';
import { CAVE_SLOT } from './dungeons.js';
import { Land, ROOM_Y } from './land.js';
import { findPath } from './path.js';
import { strip } from './route.js';
import { addItem, newId } from './world.js';

/* ---- where ---- */
const AROUND = Array.from({ length: 12 }, (_, i) => [[1, 0], [.87, .5], [.5, .87], [0, 1], [-.5, .87], [-.87, .5], [-1, 0], [-.87, -.5], [-.5, -.87], [0, -1], [.5, -.87], [.87, -.5]][i]);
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
export const townOf = (w, person) => Object.values(w.land).find(L => L.owner === person) || null;
export const housesOf = (w, L) => Object.values(w.places).filter(p => p.town === L.id);
export const folkOf = (w, L) => Object.values(w.people).filter(p => p.town === L.id);
export const spansOf = (w, L) => Object.values(w.spans).filter(s => s.town === L.id);
export const stewardOf = (w, L) => folkOf(w, L).find(p => p.job === 'steward') || null;
/** Everything under way here, oldest first: { site, id, kind, ... } */
export const sitesOf = (w, L) => [...housesOf(w, L).filter(p => p.site || p.up).map(p => ({ at: p, work: p.site || p.up })), ...spansOf(w, L).filter(s => s.site).map(s => ({ at: s, span: true, work: s.site }))].sort((a, b) => +a.at.id.slice(1) - +b.at.id.slice(1));

/* ---- what fits ---- */
const meet = (a, b, m = 0) => a[0] < b[2] + m && b[0] < a[2] + m && a[1] < b[3] + m && b[1] < a[3] + m;
const rect = p => [p.x, p.y, p.x + p.w, p.y + p.d], step = r => [r[0], r[3], r[2], r[3] + 1.6];
/** The ground kept free for the seat, so it can grow into a palace. front: the middle of its doorstep line. */
export const seatRoom = p => { const [w, d] = SEAT_ROOM, fx = p.x + p.w / 2, fy = p.y + p.d; return [fx - w / 2, fy - d, fx + w / 2, fy]; };
/** '' if this can stand here, otherwise the reason. Tests the way to every door as well. */
export function misfit(w, land, L, kind, x, y, quick) {
  const [W, D] = kind === 'camp' ? SEAT_ROOM : BUILDINGS[kind].size, r = [x, y, x + W, y + D], seed = w.seed; if (!Number.isInteger(x) || !Number.isInteger(y)) return 'beyond';
  const pts = []; for (let i = 0; i <= W; i++) for (let j = 0; j <= D + 1; j++) pts.push([x + i, y + j]);
  if (L && pts.some(p => dist(...p, L.x, L.y) > L.r)) return 'beyond'; if (pts.some(p => shore(seed, ...p) < .8)) return 'wet'; if (pts.some(p => laneDistance(seed, ...p) < 1.3)) return 'on_lane';
  for (const h of land.houses) { const q = h.place.id === L?.seat ? seatRoom(h.place) : rect(h.place); if (meet(r, q, 1) || meet(step(r), q) || meet(r, step(q))) return 'crowded'; }
  if (land.mouths.some(m => meet(r, [m.x0, m.y0, m.x1, m.y1 + 2], 2)) || Object.values(w.spans).some(s => meet(r, [s.x - 1, s.y - 4, s.x + 1, s.y + 4], .6))) return 'crowded';
  if (Object.values(w.plots).some(p => p.x > r[0] - .6 && p.x < r[2] + .6 && p.y > r[1] - .6 && p.y < r[3] + .6)) return 'on_field'; if (L) for (let i = 0; i < W; i++) for (let j = 0; j < D; j++) if (L.roads[(x + i) + ',' + (y + j)]) return 'on_road';
  if (quick || !L) return ''; const from = land.house(L.seat).door, doors = land.houses.filter(h => h.place.town === L.id && h.place.id !== L.seat).map(h => h.door); doors.push([x + W / 2, y + D + .55]);
  land.houses.push({ id: '?', place: { id: '?', kind, town: L.id, slot: -1, x, y, w: W, d: D }, kind: BUILDINGS[kind], x0: r[0], y0: r[1], x1: r[2], y1: r[3], door: doors.at(-1), ox: -1e6, oy: ROOM_Y }); const shut = doors.some(d => { const e = findPath(land, ...from, ...d, 1600).at(-1) || from; return dist(...e, ...d) > .5; }); land.houses.pop(); return shut ? 'no_way' : '';
}
/** The best free place for a building, near the seat: for stewards and new villages. */
export function goodSpot(w, land, L, kind) {
  const [W, D] = BUILDINGS[kind].size, s = w.places[L.seat], cx = s.x + s.w / 2, cy = s.y + s.d + 2.5, all = []; for (let y = Math.floor(L.y - L.r); y < L.y + L.r; y++) for (let x = Math.floor(L.x - L.r); x < L.x + L.r; x++) { const d = dist(x + W / 2, y + D + .5, cx, cy); if (d > 5 && d < L.r) all.push([d + hash(w.seed, x, y, 811) * 1.5, x, y]); }
  all.sort((a, b) => a[0] - b[0]); for (const [, x, y] of all) if (!misfit(w, land, L, kind, x, y, true) && !misfit(w, land, L, kind, x, y)) return [x, y]; return null;
}
/** The tiles of a road: along one side first, then the other. */
export function roadLine(x0, y0, x1, y1) { const out = [], sx = Math.sign(x1 - x0), sy = Math.sign(y1 - y0); let x = x0, y = y0; out.push([x, y]); while (x !== x1) { x += sx; out.push([x, y]); } while (y !== y1) { y += sy; out.push([x, y]); } return out; }
export function roadPlan(w, land, L, tiles) {
  const fresh = tiles.filter(([x, y]) => !L.roads[x + ',' + y]); if (!fresh.length) return { why: 'nothing', cost: 0, fresh }; const cost = Math.ceil(fresh.length / ROAD.tiles); if (tiles.length > ROAD.most) return { why: 'too_long', cost, fresh };
  for (const [x, y] of fresh) { const c = [x + .5, y + .5]; if (dist(...c, L.x, L.y) > L.r) return { why: 'beyond', cost, fresh }; if (shore(w.seed, ...c) < .7) return { why: 'wet', cost, fresh }; if (land.houses.some(h => c[0] > h.x0 && c[0] < h.x1 && c[1] > h.y0 && c[1] < h.y1) || Object.values(w.plots).some(p => dist(p.x, p.y, ...c) < .8)) return { why: 'crowded', cost, fresh }; }
  return { why: stored(w, L, 'stone') < cost ? 'no_goods' : '', cost, fresh };
}
/** Where a bridge near this point would stand, and whether it can. */
export function spanPlan(w, land, L, px, py) {
  const seed = w.seed; let k = 0, bd = 99; for (const q of bandsIn(py - 9, py + 9)) { const d = Math.abs(streamAt(seed, q, px).y - py); if (d < bd) { bd = d; k = q; } } const x = Math.round(px), y = Math.round(streamAt(seed, k, x).y - .5) + .5, s = { x, y }, b = bridgeAt(seed, k, Math.floor(x / 40));
  const why = bd > 5 ? 'no_stream' : dist(x, y, L.x, L.y) > L.r + 4 ? 'beyond' : Math.abs(b.x - x) < 4 || Object.values(w.spans).some(o => Math.abs(o.x - x) < 4 && Math.abs(o.y - y) < 6) ? 'crowded' : [-1, 0, 1].some(u => shore(seed, x + u, y - 2.5) < .2 || shore(seed, x + u, y + 2.5) < .2) ? 'bad_bank' : [-3.4, 3.4].some(v => !land.free(x, y + v)) ? 'crowded' : ''; return { ...s, why };
}

/* ---- the store ---- */
export const stored = (w, L, kind) => Object.values(w.items).reduce((n, i) => n + (i.at.place === L.seat && i.kind === kind ? i.n : 0), 0);
export const affords = (w, L, W) => Object.entries(W.need).every(([k, n]) => stored(w, L, k) >= n) && w.places[L.seat].gold >= (W.gold || 0);
/** Puts goods into the store, up to what it holds. Returns how many went in. */
export function putIn(w, L, kind, n, most = STORE) {
  const max = ITEMS[kind].stack || 1, room = Math.max(0, most - stored(w, L, kind)); let left = n = Math.min(n, room); while (left > 0) { const pile = max > 1 && Object.values(w.items).find(i => i.at.place === L.seat && i.kind === kind && i.n < max), t = Math.min(left, pile ? max - pile.n : max); if (pile) pile.n += t; else addItem(w, kind, { place: L.seat }, t); left -= t; } return n;
}
export function takeOut(w, L, need) { for (const [k, want] of Object.entries(need)) { let n = want; for (const i of Object.values(w.items)) { if (!n) break; if (i.at.place !== L.seat || i.kind !== k) continue; const t = Math.min(n, i.n); i.n -= t; n -= t; if (!i.n) delete w.items[i.id]; } } }
export function pay(w, L, W) { takeOut(w, L, W.need); w.places[L.seat].gold -= W.gold || 0; }

/* ---- houses and people ---- */
export function addHouse(w, L, kind, x, y, hours = 0) {
  const used = new Set(Object.values(w.places).map(p => p.slot)); let slot = 0; while (used.has(slot)) slot++; if (slot >= CAVE_SLOT) return null; const id = newId(w, 'h'), [W, D] = BUILDINGS[kind].size;
  w.places[id] = { id, key: 'v' + id, kind, x, y, w: W, d: D, slot, gold: 0, town: L.id, ...(hours ? { site: { done: 0, need: hours } } : {}) }; return w.places[id];
}
/** Whoever or whatever stands where a wall now is steps aside. */
export function stepAside(w, land) { const move = o => { if (land.free(o.x, o.y)) return; for (let r = .4; r < 12; r += .4) for (const [u, v] of AROUND) { const x = o.x + u * r, y = o.y + v * r; if (land.free(x, y) && !land.onBridge(x, y)) { o.x = x; o.y = y; return; } } }; for (const a of Object.values(w.actors)) if (a.y < ROOM_Y - 8) { const x = a.x, y = a.y; move(a); if ((a.x !== x || a.y !== y) && a.order) finishOrder(w, a); } for (const i of Object.values(w.items)) if (i.at.x !== undefined && i.at.y < ROOM_Y - 8) move(i.at); }
/** Everybody inside goes out by the door. */
export function empty(w, land, h) { const list = Object.values(w.actors).filter(a => land.inside(a.x, a.y) === h); for (const a of list) cross(w, a, h, false); return list; }
export function freeBed(w, L) { for (const h of housesOf(w, L)) { if (h.site) continue; const n = BUILDINGS[h.kind].furniture.filter(f => f[0] === 'bed').length; for (let b = h.id === L.seat ? 1 : 0; b < n; b++) if (!Object.values(w.people).some(p => p.home === h.id && p.bed === b)) return { home: h.id, bed: b }; } return null; }
/** Somebody new, with a face and clothes of their own. */
export function settler(w, L, job = 'idle') {
  const at = freeBed(w, L); if (!at) return null; const r = n => Math.floor(roll(w, 'folk') * n), pick = o => Object.keys(o)[r(Object.keys(o).length)], sex = r(2), used = new Set(Object.values(w.people).map(p => p.name)), names = NAMES[sex].filter(n => !used.has(n)), person = newId(w, 'p'), actor = newId(w, 'a'), h = w.places[at.home], look = { ...DEFAULT_LOOK }; for (const k in LOOK) look[k] = r(LOOK[k]); look.body = sex; look.skin = Math.min(look.skin, 6); look.tint = Math.min(look.tint, 6);
  w.people[person] = { id: person, town: L.id, job, name: names.length ? names[r(names.length)] : NAMES[sex][r(NAMES[sex].length)] + ' ' + (2 + r(8)), actor, ancestry: pick(ANCESTRIES), origin: 'commoner', cls: pick(CLASSES), trait: pick(TRAITS), talent: 'crafting', look, rank: 'F', gold: 5, ...at, ...novice({ xp: xpFor(1 + r(4)) }) };
  w.actors[actor] = rested(w, body(h.x + h.w / 2 + (roll(w, 'folk') - .5) * .6, h.y + h.d + .7, { id: actor, person })); addItem(w, sex ? 'dress_linen' : 'shirt_linen', { person, slot: 'torso' }, 1, look.dye); addItem(w, 'trousers_patched', { person, slot: 'legs' }); addItem(w, 'boots_worn', { person, slot: 'boots' }); return w.people[person];
}
/** A claim with its first tent or hall. (x, y) is the middle of the doorstep line. */
export function claim(w, { x, y, name, owner = null, by, arms, kind = 'camp' }) {
  const id = newId(w, 'l'), L = w.land[id] = { id, kind: 'town', name, owner, by, x, y: y + 1, r: CLAIM, since: w.clock.tick, arms: arms || { a: 0, b: 6, div: 0, sign: 0 }, seat: '', roads: {}, rule: { hands: true, homes: true, keep: 10 }, log: [] }, [W, D] = BUILDINGS[kind].size; L.seat = addHouse(w, L, kind, x - W / 2, y - D).id;
  for (const l of lairsNear(w.seed, L.x, L.y, CLAIM + 2)) { const D2 = w.lairs[l.key]; if (!D2 || Object.values(w.quests).some(q => q.lair === l.key)) continue; for (const a of D2.out) delete w.actors[a]; delete w.lairs[l.key]; } return L;   // creatures at the edge move on
}
/** Embun: a small village by the water with nobody to lead it. For new worlds, and once for older saves. */
export function openEmbun(w) {
  if (Object.values(w.land).some(L => L.by === 'embun')) return; const g = grounds(w.seed).embun, L = claim(w, { x: g.x, y: g.y - 1, name: g.name, by: 'embun', arms: { a: 3, b: 6, div: 2, sign: 6 }, kind: 'hall' }), land = new Land(w); stepAside(w, land);
  for (let i = 0; i < 3; i++) { const at = goodSpot(w, land, L, 'cottage'); if (!at) break; addHouse(w, L, 'cottage', ...at); land.survey(); } stepAside(w, land);
  const s = w.places[L.seat], fx = Math.floor(s.x + s.w / 2), fy = s.y + s.d; for (const h of housesOf(w, L)) if (h.id !== L.seat) { const p = roadPlan(w, land, L, roadLine(fx, fy + 1, Math.floor(h.x + h.w / 2), h.y + h.d)); if (p.why === '' || p.why === 'no_goods') for (const [x, y] of p.fresh) L.roads[x + ',' + y] = 1; }
  for (const job of ['steward', 'watch', 'watch', 'builder', 'builder', 'wood', 'wood', 'stone', 'farmer', 'farmer']) settler(w, L, job); for (const [k, n] of [['wood', 24], ['stone', 16], ['iron_bar', 2], ['bread', 8]]) putIn(w, L, k, n); s.gold = 30;
}
/** The hour strikes for builders everywhere: one event for the whole world, from the first day on. */
export const startToil = w => { if (!w.events.some(e => e.type === 'toil')) schedule(w, 100 - w.clock.tick % 100 || 100, 'toil', {}); };

/* ---- work ---- */
/** Hours of work on something under way. Returns true when that finished it. */
export function workOn(w, sim, id, hours) {
  const p = w.places[id] || w.spans[id], W = p && (p.site || p.up); if (!W) return false; W.done = Math.min(W.need, W.done + hours); if (W.done < W.need) return false; const L = w.land[p.town], land = sim.land;
  if (p.site) delete p.site; else { const h = land.house(id), out = empty(w, land, h), to = p.up.to, [W2, D2] = BUILDINGS[to].size; delete p.up; Object.assign(p, { kind: to, x: p.x + p.w / 2 - W2 / 2, y: p.y + p.d - D2, w: W2, d: D2 }); land.survey(); for (const a of out) { a.x = land.house(id).door[0]; a.y = land.house(id).door[1]; } }
  land.survey(); stepAside(w, land); note(w, L, 'built', { k: p.kind || 'span' }); if (L.owner === w.player.person) sim.news.push({ key: 'built', place: p.kind || 'span' }); return true;
}
/** What happened here, newest first. */
export function note(w, L, k, more = {}) { L.log.unshift({ d: Math.floor(w.clock.tick / 2400) + 1, e: k, ...more }); L.log.length = Math.min(8, L.log.length); }
