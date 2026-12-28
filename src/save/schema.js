import { SAVE_VERSION, checksum } from '../world/world.js';
import { SPEEDS } from '../core/clock.js';
import { HANDLERS } from '../sim/events.js';
import '../sim/nature.js';

/** MIGRATIONS[n] turns a version n world into version n + 1. Never edit an old one. */
export const MIGRATIONS = {};
export class SaveError extends Error { constructor(code, detail = '') { super(code + (detail ? ': ' + detail : '')); this.code = code; } }

export function migrate(world, to = SAVE_VERSION, steps = MIGRATIONS) {
  if (!isObj(world) || !Number.isInteger(world.v)) throw new SaveError('damaged', 'no version');
  if (world.v > to) throw new SaveError('newer', world.v);
  while (world.v < to) { const f = steps[world.v]; if (!f) throw new SaveError('damaged', 'no migration from ' + world.v); const v = world.v; world = f(world); world.v = v + 1; }
  return world;
}

const isObj = o => !!o && typeof o === 'object' && !Array.isArray(o), num = n => typeof n === 'number' && Number.isFinite(n);
const pos = o => num(o.x) && num(o.y) && Math.abs(o.x) < 1e7 && Math.abs(o.y) < 1e7, tick = n => Number.isInteger(n) && n >= 0;
/** Returns '' when sound, or the first thing wrong. Also checks that every reference resolves. */
export function problem(w) {
  if (!isObj(w) || w.v !== SAVE_VERSION) return 'version';
  if (typeof w.id !== 'string' || !w.id) return 'id';
  if (!Number.isInteger(w.seed) || w.seed < 0 || typeof w.seedText !== 'string' || typeof w.name !== 'string') return 'seed';
  if (!isObj(w.clock) || !tick(w.clock.tick) || !SPEEDS.includes(w.clock.speed) || typeof w.clock.paused !== 'boolean') return 'clock';
  if (!Number.isInteger(w.nextId) || w.nextId < 1) return 'nextId';
  for (const k of ['rolls', 'people', 'actors', 'land', 'factions', 'orders', 'edits', 'player', 'views']) if (!isObj(w[k])) return k;
  if (!Object.values(w.rolls).every(tick)) return 'rolls';
  const ids = new Set(), use = id => { const n = +String(id).slice(1); if (ids.has(id) || !Number.isInteger(n) || n < 1 || n >= w.nextId) return false; ids.add(id); return true; };
  for (const store of ['people', 'actors', 'land', 'factions', 'orders']) for (const id in w[store]) if (!isObj(w[store][id]) || w[store][id].id !== id || !use(id)) return `${store} ${id}`;
  for (const p of Object.values(w.people)) if (typeof p.name !== 'string' || p.actor && !w.actors[p.actor]) return `person ${p.id}`;
  for (const a of Object.values(w.actors)) if (!pos(a) || !w.people[a.person] || !['SW', 'SE', 'NE', 'NW'].includes(a.dir) || !num(a.step) || typeof a.look !== 'string' || a.order && w.orders[a.order]?.actor !== a.id) return `actor ${a.id}`;
  for (const o of Object.values(w.orders)) if (w.actors[o.actor]?.order !== o.id || o.kind !== 'move' || !Array.isArray(o.path) || !o.path.every(p => Array.isArray(p) && p.length === 2 && p.every(num)) || !tick(o.i) || !tick(o.stuck)) return `order ${o.id}`;
  if (!w.people[w.player.person] || !w.actors[w.player.actor] || w.people[w.player.person].actor !== w.player.actor) return 'player';
  if (!Array.isArray(w.events)) return 'events'; let at = 0;
  for (const e of w.events) { if (!isObj(e) || !tick(e.at) || e.at < at || e.at <= w.clock.tick || !Object.hasOwn(HANDLERS, e.type) || !isObj(e.data) || !use(e.id)) return `event ${e && e.id}`; at = e.at; }
  const due = new Set(w.events.map(e => e.id));
  for (const k in w.edits) {
    const e = w.edits[k]; if (!/^-?\d+,-?\d+$/.test(k) || !isObj(e) || !isObj(e.gone) || !isObj(e.cairns)) return `edits ${k}`;
    for (const p in e.gone) if (!due.has(e.gone[p])) return `edits ${k}`;
    for (const id in e.cairns) if (!isObj(e.cairns[id]) || e.cairns[id].id !== id || e.cairns[id].kind !== 'cairn' || !pos(e.cairns[id]) || !use(id)) return `cairn ${id}`;
  }
  const cam = c => isObj(c) && pos(c) && num(c.zoom) && c.zoom >= 0 && typeof c.follow === 'boolean', b = w.views.bookmarks;
  if (!['adventure', 'kingdom'].includes(w.views.mode) || !isObj(b) || !cam(b.adventure) || b.kingdom !== null && !cam(b.kingdom)) return 'views';
  return '';
}

/** Text form used by slots, backups and exported files alike. */
export function pack(world, now = Date.now()) {
  const why = problem(world); if (why) throw new SaveError('damaged', why);
  return JSON.stringify({ app: 'takhta', format: 1, savedAt: now, sum: checksum(world), world });
}
export function unpack(text) {
  let f; try { f = JSON.parse(text); } catch { throw new SaveError('damaged', 'not JSON'); }
  if (!isObj(f) || f.app !== 'takhta' || !isObj(f.world)) throw new SaveError('foreign');
  if (f.format > 1 || f.world.v > SAVE_VERSION) throw new SaveError('newer');
  if (checksum(f.world) !== f.sum) throw new SaveError('damaged', 'checksum');
  const world = migrate(f.world), why = problem(world); if (why) throw new SaveError('damaged', why);
  return { world, savedAt: num(f.savedAt) ? f.savedAt : 0 };
}
