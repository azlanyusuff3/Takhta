import { seedOf } from '../core/rng.js';
import { START_TICK } from '../core/clock.js';
import { spawnPoint } from './gen.js';

export const SAVE_VERSION = 1;

/** The one authoritative world. Plain JSON only: no classes, functions, DOM or
 *  images, and nothing here depends on which view is open. Adventure and
 *  Kingdom both read this object and change it only through sim/commands.js. */
export function createWorld({ name = 'Takhta', seed = 'takhta', playerName = 'Pengembara', id = 'w-' + seed } = {}) {
  const w = {
    v: SAVE_VERSION,
    id: String(id),            // tells two worlds apart, even with the same name and seed
    name: String(name).slice(0, 40), seedText: String(seed), seed: seedOf(seed),
    clock: { tick: START_TICK, speed: 1, paused: false },
    nextId: 1,
    rolls: {},                 // counters of the named random streams
    player: { person: '', actor: '' },
    people: {},                // who someone is: survives travel, death, change of view
    actors: {},                // a body in the world; points to its person
    land: {},                  // claims and deeds (batch 08)
    factions: {},              // realms, guilds, parties (batches 05, 06, 10)
    orders: {},                // what an actor has been told to do, by whom
    events: [],                // scheduled work, sorted by tick then id
    edits: {},                 // differences from the generated land, by chunk key
    views: { mode: 'adventure', bookmarks: { adventure: { x: 0, y: 0, zoom: 0, follow: true }, kingdom: null } },
  };
  const s = spawnPoint(w.seed), person = newId(w, 'p'), actor = newId(w, 'a');
  w.people[person] = { id: person, name: String(playerName).slice(0, 24), actor };
  w.actors[actor] = { id: actor, person, look: 'traveller', x: s.x, y: s.y, dir: 'NE', step: 0, moving: false, order: null };
  w.player = { person, actor };
  Object.assign(w.views.bookmarks.adventure, { x: s.x, y: s.y });
  return w;
}
/** IDs are never reused, in any store. */
export const newId = (w, prefix) => prefix + w.nextId++;
export const playerActor = w => w.actors[w.player.actor];

/** Stable text form (sorted keys), used for checksums and determinism tests. */
export function canonical(v) {
  if (Array.isArray(v)) return '[' + v.map(canonical).join(',') + ']';
  if (v && typeof v === 'object') return '{' + Object.keys(v).sort().filter(k => v[k] !== undefined).map(k => JSON.stringify(k) + ':' + canonical(v[k])).join(',') + '}';
  return JSON.stringify(v);
}
export const checksum = v => seedOf(canonical(v)).toString(16).padStart(8, '0');
/** Everything except the camera and pace: must be identical whatever view was used. */
export function simHash(w) { const { views, clock, ...rest } = w; return checksum({ ...rest, tick: clock.tick }); }
