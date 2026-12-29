// The land as it is now: generated chunks plus the saved edits.
import { CHUNK, PROPS, BRIDGE, chunkKey, chunkOf, generateChunk, nearestBridge, shore } from './gen.js';
import { dist } from '../core/math.js';
import { BUILDINGS, FURNITURE } from '../data/village.js';
import { CAVE_SLOT, dungeonsOf } from './dungeons.js';
import { findsNear, stands } from './finds.js';
import { FINDS } from '../data/wild.js';

/** Rooms lie side by side in a strip far beyond the walkable land, so people, things, paths and saves need no second kind of place. */
export const ROOM_Y = 1000000, ROOM_X = 32;

/** Streams chunks. Only a cache: dropping any chunk at any time is safe. */
export class Chunks {
  constructor(seed, limit = 160) { this.seed = seed; this.limit = limit; this.map = new Map(); this.made = 0; }
  get(cx, cy) {
    const k = chunkKey(cx, cy); let c = this.map.get(k);
    if (c) { this.map.delete(k); } else { c = generateChunk(this.seed, cx, cy); this.made++; }
    this.map.set(k, c);
    if (this.map.size > this.limit) this.map.delete(this.map.keys().next().value);
    return c;
  }
}

export const editsAt = (w, x, y) => w.edits[chunkKey(chunkOf(x), chunkOf(y))];
export function editsFor(w, x, y) { const k = chunkKey(chunkOf(x), chunkOf(y)); return w.edits[k] ||= { gone: {}, cairns: {} }; }
/** Drops an edit record that no longer differs from the generated land. */
export function tidyEdits(w, x, y) { const k = chunkKey(chunkOf(x), chunkOf(y)), e = w.edits[k]; if (e && !Object.keys(e.gone).length && !Object.keys(e.cairns).length) delete w.edits[k]; }

export class Land {
  constructor(world, chunks = new Chunks(world.seed)) { this.world = world; this.chunks = chunks; this.mouths = []; this.caves = []; this.survey();
    for (const D of world.dungeons ? dungeonsOf(world.seed) : []) { const door = [D.x, D.y + 1.55]; this.mouths.push({ id: D.key, key: D.key, dungeon: D, place: { kind: 'cave_mouth', key: D.key }, x0: D.x - 1.5, x1: D.x + 1.5, y0: D.y - 1, y1: D.y + 1, door });
      D.plan.forEach((r, n) => { const slot = CAVE_SLOT + D.n * 8 + n; this.caves.push({ id: `${D.key}:${n}`, key: D.key, n, cave: true, end: r.end, chest: r.chest, dungeon: D, place: { kind: 'cave', key: D.key, slot }, kind: r, door, ox: slot * ROOM_X, oy: ROOM_Y, prev: this.caves.at(-1)?.key === D.key ? this.caves.at(-1) : null }); }); } }
  /** Call when a building is added, moved or removed. */
  survey() { this.found = null; this.houses = Object.values(this.world.places || {}).map(p => ({ id: p.id, place: p, kind: BUILDINGS[p.kind], x0: p.x, y0: p.y, x1: p.x + p.w, y1: p.y + p.d, door: [p.x + p.w / 2, p.y + p.d + .55], ox: p.slot * ROOM_X, oy: ROOM_Y })); }
  /** Call after a road or a bridge changes: the ground is painted again. */
  repaved() { this.paved = (this.paved || 0) + 1; }
  road(x, y) { const k = Math.floor(x) + ',' + Math.floor(y); for (const id in this.world.land) if (this.world.land[id].roads[k]) return true; return false; }
  /** The bridge at hand: one that people have built, or else the nearest old one. */
  bridge(x, y) { for (const id in this.world.spans) { const s = this.world.spans[id]; if (!s.site && x > s.x - 2 && x < s.x + 2 && y > s.y - 3.5 && y < s.y + 3.5) return { id, x: s.x, y: s.y, x0: s.x - 1, x1: s.x + 1, y0: s.y - BRIDGE.l / 2, y1: s.y + BRIDGE.l / 2 }; } return nearestBridge(this.world.seed, x, y); }
  house(id) { return this.houses.find(h => h.id === id); }
  /** The building whose room holds this point, or null outside. */
  inside(x, y) { if (y < ROOM_Y - 8) return null; const slot = Math.floor(x / ROOM_X); return slot >= CAVE_SLOT ? this.caves.find(h => h.place.slot === slot) || null : this.houses.find(h => h.place.slot === slot && h.kind.room) || null; }
  /** Things found along the way in this chunk, and what grows where they stand or would hide them. survey() forgets it, for when somebody claims or tills land. */
  wild(cx, cy) {
    const w = this.world, k = chunkKey(cx, cy); this.found ||= new Map(); let l = this.found.get(k); if (l) return l; if (this.found.size > 500) this.found.clear();
    const m = CHUNK / 2, near = findsNear(w.seed, cx * CHUNK + m, cy * CHUNK + m, m * 1.5 + 5).filter(f => stands(w, f)); l = { parts: near.flatMap(f => f.parts).filter(p => chunkOf(p.x) === cx && chunkOf(p.y) === cy), hide: new Set(near.length ? this.chunks.get(cx, cy).props.filter(p => (PROPS[p.kind].r || PROPS[p.kind].gather) && near.some(f => dist(p.x, p.y, f.x, f.y) < FINDS[f.kind].r || p.kind.startsWith('oak') && dist(p.x, p.y, f.x + 2.4, f.y + 2.4) < FINDS[f.kind].r + 1)).map(p => p.id) : []) }; this.found.set(k, l); return l;
  }
  /** Standing props and cairns in a tile rectangle. */
  props(x0, y0, x1, y1) {
    const out = [], w = this.world; if (y1 > ROOM_Y - 8) return out;
    for (let cy = chunkOf(y0); cy <= chunkOf(y1); cy++) for (let cx = chunkOf(x0); cx <= chunkOf(x1); cx++) {
      const e = w.edits[chunkKey(cx, cy)], wild = this.wild(cx, cy);
      for (const p of wild.parts) if (p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1 && !this.blocked(p)) out.push(e && e.gone[p.id] ? { ...p, gone: true } : p.kind === 'chest' && w.finds?.[p.find]?.open !== undefined ? { ...p, kind: 'chest_open' } : p);
      for (const p of this.chunks.get(cx, cy).props) if (p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1 && !(wild.hide.size && wild.hide.has(p.id))) !this.blocked(p) && out.push(e && e.gone[p.id] ? { ...p, gone: true } : p);
      if (e) for (const id in e.cairns) { const c = e.cairns[id]; if (c.x >= x0 && c.x <= x1 && c.y >= y0 && c.y <= y1) out.push(c); }
    }
    return out;
  }
  /** Nothing grows in front of a dungeon, under a new house or on a road. */
  blocked(p) { for (const m of this.mouths) if (p.x > m.x0 - .8 && p.x < m.x1 + .8 && p.y > m.y0 - .8 && p.y < m.y1 + 2) return true;
    for (const h of this.houses) if (h.place.town && p.x > h.x0 - .7 && p.x < h.x1 + .7 && p.y > h.y0 - .7 && p.y < h.y1 + 1.6) return true; for (const id in this.world.spans) { const s = this.world.spans[id]; if (Math.abs(p.x - s.x) < 1.6 && Math.abs(p.y - s.y) < 4) return true; } return this.road(p.x, p.y); }
  /** Can a body of radius r stand here? Water, bridge rails and solid props all block. */
  free(x, y, r = .22) {
    if (y > ROOM_Y - 8) return this.roomFree(x, y, r);
    for (const h of this.mouths) if (x > h.x0 - r && x < h.x1 + r && y > h.y0 - r && y < h.y1 + r) return false;
    for (const h of this.houses) if (x > h.x0 - r && x < h.x1 + r && y > h.y0 - r && y < h.y1 + r) return false;
    const { seed } = this.world, b = this.bridge(x, y), onSpan = y > b.y0 - r && y < b.y1 + r;
    if (onSpan && (Math.abs(x - b.x0) < r || Math.abs(x - b.x1) < r)) return false;         // rails
    const deck = x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1;
    if (!deck) for (const [ox, oy] of RING) if (shore(seed, x + ox * r, y + oy * r) < .12) {  // .12: feet stay off the lip
      const px = x + ox * r, py = y + oy * r; if (!(px > b.x0 && px < b.x1 && py > b.y0 && py < b.y1)) return false;
    }
    if (!deck) for (const p of this.props(x - 1, y - 1, x + 1, y + 1)) { const R = p.gone ? 0 : (PROPS[p.kind] || CAIRN).r; if (R && dist(x, y, p.x, p.y) < R + r) return false; }
    return true;
  }
  roomFree(x, y, r) {
    const h = this.inside(x, y); if (!h) return false; const lx = x - h.ox, ly = y - h.oy, [W, D] = h.kind.room, door = Math.abs(lx - h.kind.door) < .6 - r; if (lx < r || lx > W - r || ly < (h.cave && h.kind.gate !== null && Math.abs(lx - h.kind.gate) < .6 - r ? .05 : r) || ly > (door ? D - .02 : D - r)) return false;
    for (const [k, fx, fy] of h.kind.furniture) { const f = FURNITURE[k]; if (f.solid && lx > fx - r && lx < fx + f.w + r && ly > fy - r && ly < fy + f.d + r) return false; } return true;
  }
  lineFree(ax, ay, bx, by, r = .24) {
    const n = Math.ceil(dist(ax, ay, bx, by) / .15); for (let i = 0; i <= n; i++) { const t = n ? i / n : 0; if (!this.free(ax + (bx - ax) * t, ay + (by - ay) * t, r)) return false; } return true;
  }
  onBridge(x, y) { if (y > ROOM_Y - 8) return null; const b = this.bridge(x, y); return x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1 ? b : null; }
}
const CAIRN = { r: 0 }, S = .7071067811865476, RING = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [S, S], [S, -S], [-S, S], [-S, -S]];
export { CHUNK, BRIDGE };
