import { hash, seedOf } from '../core/rng.js';
import { START_TICK } from '../core/clock.js';
import { spawnPoint } from './gen.js';
import { Land } from './land.js';
import { CLASSES, DEFAULT_HERO, ORIGINS } from '../data/people.js';
import { settle } from './settle.js';
import { openEmbun, startToil } from './town.js';
import { openDungeons, openGuild } from '../sim/quests.js';
import { body, novice, rested } from '../sim/body.js';

export const SAVE_VERSION = 9;

/** The one authoritative world. Plain JSON only: no classes, functions, DOM or
 *  images, and nothing here depends on which view is open. Adventure and
 *  Kingdom both read this object and change it only through sim/commands.js. */
export function createWorld({ name = 'Takhta', seed = 'takhta', hero = {}, id = 'w-' + seed } = {}) {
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
    items: {},                 // every object, each with exactly one place
    places: {},                // buildings; each has a room, a till and perhaps a keeper
    tasks: {},                 // paid work somebody has agreed to do, with the pay set aside
    quests: {},                // work on the guild's board, with the pay set aside, and who has taken it
    trial: null,               // a promotion trial under way
    dungeons: {},              // pressure, cleared rooms and opened chests of each dungeon
    breakout: null,            // creatures that have come out and stand at the hamlet
    pets: {},                  // creatures that live with the player: who they are, wherever their body is
    plots: {},                 // tilled ground
    lairs: {},                 // creatures' dens near which somebody has been: how many are left, when they return
    shots: {},                 // arrows, spells and marked ground still on their way
    duel: null,                // a friendly bout under way
    land: {},                  // settlements: whose they are, their seat, roads, banner and standing orders
    finds: {},                 // what happened at camps, ruins, shrines and to people by the road
    journey: { n: 0 },         // the step of the story
    spans: {},                 // bridges people have built
    factions: {},              // realms, guilds, parties (batches 05, 06, 10)
    orders: {},                // what an actor has been told to do, by whom
    events: [],                // scheduled work, sorted by tick then id
    edits: {},                 // differences from the generated land, by chunk key
    views: { mode: 'adventure', bookmarks: { adventure: { x: 0, y: 0, zoom: 0, follow: true }, kingdom: null }, pick: '' },
  };
  const o = { ...DEFAULT_HERO, ...hero }, s = spawnPoint(w.seed), person = newId(w, 'p'), actor = newId(w, 'a');
  w.people[person] = { id: person, name: String(o.name).slice(0, 24), actor, ancestry: o.ancestry, origin: o.origin, cls: o.cls, trait: o.trait, talent: o.talent, look: { ...o.look }, rank: 'F', gold: ORIGINS[o.origin].gold, known: {}, did: {}, ...novice() };
  w.actors[actor] = body(s.x, s.y, { id: actor, person, dir: 'NE' });
  w.player = { person, actor };
  Object.assign(w.views.bookmarks.adventure, { x: s.x, y: s.y });
  const at = settle(w), kit = CLASSES[o.cls], common = o.origin === 'commoner', student = o.origin === 'student';
  if (student) { const h = w.places[at.academy], p = w.people[person]; p.home = h.id; p.bed = 1; p.lessons = 3; }
  if (common) { const p = w.people[person]; p.home = at.cottage_3; p.bed = 2; }
  if (common || student) { const h = w.places[common ? at.cottage_3 : at.academy]; Object.assign(w.actors[actor], { x: h.x + h.w / 2, y: h.y + h.d + .7, dir: 'SW' }); Object.assign(w.views.bookmarks.adventure, { x: h.x + h.w / 2, y: h.y + h.d + .7 }); }
  for (const [kind, slot, dye] of [[common || student ? 'shirt_linen' : 'tunic_worn', 'torso', o.look.dye], ['trousers_patched', 'legs'], ['boots_worn', 'boots'], ...(common ? [] : [[kit.main, 'main'], ...(kit.off ? [[kit.off, 'off']] : [])])]) addItem(w, kind, { person, slot }, 1, dye);
  addItem(w, 'bread', { person }, 2); scatter(w, s, FINDS); openGuild(w); openDungeons(w); openEmbun(w); startToil(w); if (o.origin === 'chief') chiefStart(w); rested(w, w.actors[actor]); return w;
}
/** A chief begins in front of the hall of Embun, which already looks to them. */
function chiefStart(w) { const L = Object.values(w.land)[0], h = w.places[L.seat], a = playerActor(w); L.owner = a.person; Object.assign(a, { x: h.x + h.w / 2, y: h.y + h.d + .7, dir: 'SW' }); Object.assign(w.views.bookmarks.adventure, { x: a.x, y: a.y }); }
/** Lost belongings along the first stretch of road. */
const FINDS = ['boots_travel', 'cloak_moss', 'pack_canvas', 'buckler', 'hood_leaf', 'gloves_hide', 'cloak_teal', 'ring_brass', 'potion_red', 'coins'];
export function scatter(w, near, kinds) {
  const land = new Land(w); kinds.forEach((kind, i) => { for (let t = 0; t < 60; t++) { const x = near.x + (hash(w.seed, i, t, 71) - .5) * (9 + i * 1.6), y = near.y + (hash(w.seed, i, t, 72) - .35) * (8 + i * 1.3); if (land.free(x, y, .4) && !land.onBridge(x, y)) { addItem(w, kind, { x, y }, kind === 'coins' ? 7 : 1); return; } } });
}
export function addItem(w, kind, at, n = 1, dye) { const id = newId(w, 'i'); w.items[id] = { id, kind, n, at }; if (dye !== undefined) w.items[id].dye = dye; return id; }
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
